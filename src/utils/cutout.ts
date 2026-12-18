export interface CutoutPoint {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
}

export interface CutoutOptions {
  sensitivity?: number; // 1..100, default 52
  bbox?: [number, number, number, number]; // [ymin, xmin, ymax, xmax] 0..1000
  polygon?: Array<[number, number]>; // [[y, x], ...] 0..1000
  extraSeeds?: CutoutPoint[];
  trim?: boolean;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('File read error'));
    reader.readAsDataURL(file);
  });
}

export async function fileToResizedDataUrl(file: File, maxDim = 960, quality = 0.88): Promise<string> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      try {
        const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
        const w = Math.max(1, Math.round(bitmap.width * scale));
        const h = Math.max(1, Math.round(bitmap.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(bitmap, 0, 0, w, h);
          return canvas.toDataURL('image/jpeg', quality);
        }
      } finally {
        bitmap.close();
      }
    } catch {
      // Fall through to Image() decoder
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    let img: HTMLImageElement;
    try {
      img = await loadImageElement(objectUrl);
    } catch {
      const dataUrl = await readFileAsDataUrl(file);
      img = await loadImageElement(dataUrl);
    }
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Separates chroma and luminance difference so shadows on walls/floors are
 * forgiven while hue differences along garment edges are strictly respected.
 */
function chromaLumDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const l1 = 0.299 * r1 + 0.587 * g1 + 0.114 * b1;
  const l2 = 0.299 * r2 + 0.587 * g2 + 0.114 * b2;
  const dl = Math.abs(l1 - l2);

  // Chromatic components (opponent channels)
  const rg1 = r1 - g1;
  const yb1 = 0.5 * (r1 + g1) - b1;
  const rg2 = r2 - g2;
  const yb2 = 0.5 * (r2 + g2) - b2;

  const dChroma = Math.hypot(rg1 - rg2, yb1 - yb2);
  return dChroma * 1.15 + dl * 0.45;
}

function quantizePalette(
  samples: Array<[number, number, number]>,
  maxClusters = 14
): Array<[number, number, number]> {
  if (samples.length === 0) return [];
  const clusters: Array<{ r: number; g: number; b: number; count: number }> = [];
  const mergeDist = 26;

  for (let i = 0; i < samples.length; i++) {
    const [r, g, b] = samples[i];
    let matched = false;
    for (let c = 0; c < clusters.length; c++) {
      const cl = clusters[c];
      if (chromaLumDistance(r, g, b, cl.r, cl.g, cl.b) < mergeDist) {
        const n = cl.count + 1;
        cl.r = (cl.r * cl.count + r) / n;
        cl.g = (cl.g * cl.count + g) / n;
        cl.b = (cl.b * cl.count + b) / n;
        cl.count = n;
        matched = true;
        break;
      }
    }
    if (!matched && clusters.length < maxClusters * 2) {
      clusters.push({ r, g, b, count: 1 });
    }
  }

  clusters.sort((a, b) => b.count - a.count);
  return clusters.slice(0, maxClusters).map((c) => [c.r, c.g, c.b]);
}

function minPaletteDistance(
  r: number,
  g: number,
  b: number,
  palette: Array<[number, number, number]>
): number {
  let best = Infinity;
  for (let i = 0; i < palette.length; i++) {
    const p = palette[i];
    const d = chromaLumDistance(r, g, b, p[0], p[1], p[2]);
    if (d < best) best = d;
    if (best < 6) return best;
  }
  return best;
}

function buildPolygonMask(
  w: number,
  h: number,
  polygon?: Array<[number, number]>,
  bbox?: [number, number, number, number]
): Uint8Array | null {
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mCtx = maskCanvas.getContext('2d', { willReadFrequently: true });
  if (!mCtx) return null;

  mCtx.fillStyle = '#000000';
  mCtx.fillRect(0, 0, w, h);

  let drew = false;
  if (polygon && polygon.length >= 3) {
    mCtx.fillStyle = '#FFFFFF';
    mCtx.beginPath();
    for (let i = 0; i < polygon.length; i++) {
      const [py, px] = polygon[i];
      const x = (px / 1000) * w;
      const y = (py / 1000) * h;
      if (i === 0) mCtx.moveTo(x, y);
      else mCtx.lineTo(x, y);
    }
    mCtx.closePath();
    mCtx.fill();
    // Dilate slightly (~3.5% of image min dimension) so fine edges aren't clipped
    mCtx.lineJoin = 'round';
    mCtx.lineWidth = Math.max(8, Math.round(Math.min(w, h) * 0.04));
    mCtx.strokeStyle = '#FFFFFF';
    mCtx.stroke();
    drew = true;
  } else if (bbox && bbox.length === 4) {
    const [ymin, xmin, ymax, xmax] = bbox;
    if (ymax > ymin && xmax > xmin) {
      const pad = 0.03;
      const x0 = Math.max(0, ((xmin / 1000) - pad) * w);
      const y0 = Math.max(0, ((ymin / 1000) - pad) * h);
      const bw = Math.min(w - x0, ((xmax - xmin) / 1000 + pad * 2) * w);
      const bh = Math.min(h - y0, ((ymax - ymin) / 1000 + pad * 2) * h);
      mCtx.fillStyle = '#FFFFFF';
      mCtx.fillRect(x0, y0, bw, bh);
      drew = true;
    }
  }

  if (!drew) return null;
  const mData = mCtx.getImageData(0, 0, w, h).data;
  const fgMask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    fgMask[i] = mData[i * 4] > 127 ? 1 : 0;
  }
  return fgMask;
}

/**
 * Multi-stage background removal engine:
 * 1. Builds smoothed guide image so floor/fabric textures don't block fill.
 * 2. Applies optional AI contour polygon mask + outside-silhouette background seeding.
 * 3. Clusters background & core foreground palettes in chroma+luminance space.
 * 4. Runs border-seeded flood-fill + interior hole cleanup (between legs/sleeves).
 * 5. Cleans isolated specks and applies smooth 2px anti-aliased edge feathering.
 */
export async function removeGarmentBackground(
  dataUrl: string,
  options: CutoutOptions = {}
): Promise<string> {
  const sensitivity = options.sensitivity ?? 52;
  const trim = options.trim ?? true;
  const img = await loadImageElement(dataUrl);

  const maxDim = 560;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const total = w * h;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return dataUrl;

  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Build smoothed RGB buffer (5x5 separable box blur) to suppress floor grain / bedsheet noise
  const smoothR = new Uint8Array(total);
  const smoothG = new Uint8Array(total);
  const smoothB = new Uint8Array(total);
  const tempR = new Float32Array(total);
  const tempG = new Float32Array(total);
  const tempB = new Float32Array(total);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let cnt = 0;
      for (let kx = -2; kx <= 2; kx++) {
        const nx = Math.max(0, Math.min(w - 1, x + kx));
        const p = (y * w + nx) * 4;
        sr += data[p];
        sg += data[p + 1];
        sb += data[p + 2];
        cnt++;
      }
      const idx = y * w + x;
      tempR[idx] = sr / cnt;
      tempG[idx] = sg / cnt;
      tempB[idx] = sb / cnt;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let cnt = 0;
      for (let ky = -2; ky <= 2; ky++) {
        const ny = Math.max(0, Math.min(h - 1, y + ky));
        const nIdx = ny * w + x;
        sr += tempR[nIdx];
        sg += tempG[nIdx];
        sb += tempB[nIdx];
        cnt++;
      }
      const idx = y * w + x;
      smoothR[idx] = Math.round(sr / cnt);
      smoothG[idx] = Math.round(sg / cnt);
      smoothB[idx] = Math.round(sb / cnt);
    }
  }

  // Optional AI silhouette mask (1 = potentially garment, 0 = guaranteed background)
  const polyFgMask = buildPolygonMask(w, h, options.polygon, options.bbox);

  // Collect background samples from outer ring + outside polygon
  const bgRawSamples: Array<[number, number, number]> = [];
  const step = Math.max(2, Math.floor(Math.min(w, h) / 36));
  const ring = Math.max(4, Math.round(Math.min(w, h) * 0.03));

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const onOuter = x < ring || x >= w - ring || y < ring || y >= h - ring;
      const outsidePoly = polyFgMask ? polyFgMask[y * w + x] === 0 : false;
      if (onOuter || outsidePoly) {
        const idx = y * w + x;
        bgRawSamples.push([smoothR[idx], smoothG[idx], smoothB[idx]]);
      }
    }
  }

  // Also add user's Magic Wand seed colors
  const magicSeeds: Array<[number, number, number]> = [];
  if (options.extraSeeds) {
    for (const pt of options.extraSeeds) {
      const sx = Math.max(0, Math.min(w - 1, Math.round(pt.x * (w - 1))));
      const sy = Math.max(0, Math.min(h - 1, Math.round(pt.y * (h - 1))));
      const idx = sy * w + sx;
      const col: [number, number, number] = [smoothR[idx], smoothG[idx], smoothB[idx]];
      bgRawSamples.push(col);
      magicSeeds.push(col);
    }
  }

  // Collect foreground core samples (center region of polygon or center 28% of image)
  const fgRawSamples: Array<[number, number, number]> = [];
  const cxMin = Math.floor(w * 0.34);
  const cxMax = Math.ceil(w * 0.66);
  const cyMin = Math.floor(h * 0.30);
  const cyMax = Math.ceil(h * 0.70);
  for (let y = cyMin; y <= cyMax; y += Math.max(2, Math.floor(step / 2))) {
    for (let x = cxMin; x <= cxMax; x += Math.max(2, Math.floor(step / 2))) {
      const idx = y * w + x;
      if (!polyFgMask || polyFgMask[idx] === 1) {
        fgRawSamples.push([smoothR[idx], smoothG[idx], smoothB[idx]]);
      }
    }
  }

  const bgPalette = quantizePalette(bgRawSamples, 14);
  const fgPalette = quantizePalette(fgRawSamples, 10);

  // Thresholds tuned for real bedroom/floor/wall photos (chroma+lum space)
  const normSens = sensitivity / 100; // 0.12 .. 0.88
  const baseThresh = 28 + normSens * 118; // ~89 at default 52
  const stepThresh = 22 + normSens * 68;  // ~57 at default 52

  const bgMask = new Uint8Array(total);
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  const seedIdx = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    bgMask[idx] = 1;
    queue[qTail++] = idx;
  };

  // Seed perimeter
  for (let x = 0; x < w; x++) {
    seedIdx(x);
    seedIdx((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    seedIdx(y * w);
    seedIdx(y * w + (w - 1));
  }

  // Seed outside polygon / bbox
  if (polyFgMask) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (polyFgMask[idx] === 0) {
          visited[idx] = 1;
          bgMask[idx] = 1;
          // Only enqueue boundary pixels adjacent to the polygon interior
          if (
            (x > 0 && polyFgMask[idx - 1] === 1) ||
            (x < w - 1 && polyFgMask[idx + 1] === 1) ||
            (y > 0 && polyFgMask[idx - w] === 1) ||
            (y < h - 1 && polyFgMask[idx + w] === 1)
          ) {
            queue[qTail++] = idx;
          }
        }
      }
    }
  }

  // Seed Magic Wand points
  if (options.extraSeeds) {
    for (const pt of options.extraSeeds) {
      const sx = Math.max(0, Math.min(w - 1, Math.round(pt.x * (w - 1))));
      const sy = Math.max(0, Math.min(h - 1, Math.round(pt.y * (h - 1))));
      seedIdx(sy * w + sx);
    }
  }

  // Pass 1: Border-seeded flood-fill over smoothed chroma+luminance guide
  const dx = [1, -1, 0, 0];
  const dy = [0, 0, 1, -1];

  while (qHead < qTail) {
    const curr = queue[qHead++];
    const cx = curr % w;
    const cy = (curr - cx) / w;
    const cr = smoothR[curr];
    const cg = smoothG[curr];
    const cb = smoothB[curr];

    for (let d = 0; d < 4; d++) {
      const nx = cx + dx[d];
      const ny = cy + dy[d];
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const nIdx = ny * w + nx;
      if (visited[nIdx]) continue;

      const nr = smoothR[nIdx];
      const ng = smoothG[nIdx];
      const nb = smoothB[nIdx];

      const localDiff = chromaLumDistance(cr, cg, cb, nr, ng, nb);
      if (localDiff > stepThresh) continue;

      const dBg = minPaletteDistance(nr, ng, nb, bgPalette);
      const dMagic =
        magicSeeds.length > 0 ? minPaletteDistance(nr, ng, nb, magicSeeds) : Infinity;

      if (dBg <= baseThresh || dMagic <= baseThresh * 0.9) {
        visited[nIdx] = 1;
        bgMask[nIdx] = 1;
        queue[qTail++] = nIdx;
      }
    }
  }

  // Pass 2: Interior background holes (between legs, under sleeves, handbag handles)
  // Any remaining foreground pixel that clearly matches background clusters & NOT core foreground
  const holeThresh = baseThresh * 0.68;
  for (let i = 0; i < total; i++) {
    if (bgMask[i]) continue;
    const r = smoothR[i];
    const g = smoothG[i];
    const b = smoothB[i];
    const dBg = minPaletteDistance(r, g, b, bgPalette);
    const dFg = fgPalette.length > 0 ? minPaletteDistance(r, g, b, fgPalette) : Infinity;

    if (dBg < holeThresh && dBg < dFg * 0.72) {
      bgMask[i] = 1;
    } else if (magicSeeds.length > 0) {
      const dMagic = minPaletteDistance(r, g, b, magicSeeds);
      if (dMagic < holeThresh * 0.95 && dMagic < dFg * 0.78) {
        bgMask[i] = 1;
      }
    }
  }

  // Safety guard: verify at least 4% foreground remains; otherwise soften mask
  let fgCount = 0;
  for (let i = 0; i < total; i++) {
    if (!bgMask[i]) fgCount++;
  }
  if (fgCount < total * 0.035 && polyFgMask) {
    for (let i = 0; i < total; i++) {
      if (polyFgMask[i] === 1) bgMask[i] = 0;
    }
  }

  // Pass 3: Remove tiny isolated foreground speckles & fill tiny 1px pinholes
  const cleaned = new Uint8Array(bgMask);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      let bgNeighbors = 0;
      if (bgMask[idx - 1]) bgNeighbors++;
      if (bgMask[idx + 1]) bgNeighbors++;
      if (bgMask[idx - w]) bgNeighbors++;
      if (bgMask[idx + w]) bgNeighbors++;
      if (!bgMask[idx] && bgNeighbors >= 3) cleaned[idx] = 1;
      else if (bgMask[idx] && bgNeighbors <= 1) cleaned[idx] = 0;
    }
  }

  // Pass 4: Anti-aliased soft alpha boundary (2px feather)
  const alpha = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    alpha[i] = cleaned[i] ? 0 : 255;
  }

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (cleaned[idx]) continue;
      let bgN = 0;
      if (cleaned[idx - 1]) bgN++;
      if (cleaned[idx + 1]) bgN++;
      if (cleaned[idx - w]) bgN++;
      if (cleaned[idx + w]) bgN++;
      if (bgN === 2) alpha[idx] = 115;
      else if (bgN === 1) alpha[idx] = 205;
    }
  }

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const a = alpha[idx];
      data[idx * 4 + 3] = a;
      if (a > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (!trim || maxX <= minX || maxY <= minY) {
    return canvas.toDataURL('image/png');
  }

  const pad = 12;
  const tx = Math.max(0, minX - pad);
  const ty = Math.max(0, minY - pad);
  const tw = Math.min(w - tx, maxX - minX + 1 + pad * 2);
  const th = Math.min(h - ty, maxY - minY + 1 + pad * 2);

  const out = document.createElement('canvas');
  out.width = tw;
  out.height = th;
  const outCtx = out.getContext('2d');
  if (!outCtx) return canvas.toDataURL('image/png');
  outCtx.drawImage(canvas, tx, ty, tw, th, 0, 0, tw, th);
  return out.toDataURL('image/png');
}
