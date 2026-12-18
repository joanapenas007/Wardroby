import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  Eraser,
  Eye,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_SINGULAR,
  type GarmentCategory,
  type GarmentItem,
} from '../types/wardrobe';
import {
  fileToResizedDataUrl,
  removeGarmentBackground,
  type CutoutPoint,
} from '../utils/cutout';
import { BlurText, LUXURY_EASE, LUXURY_SPRING } from './BlurReveal';
import { CameraCaptureModal } from './CameraCaptureModal';

interface WardrobeViewProps {
  garments: GarmentItem[];
  onAddGarment: (item: GarmentItem) => void;
  onAddMultipleGarments: (items: GarmentItem[]) => void;
  onDeleteGarment: (id: string) => void;
}

const FILTER_TABS: Array<{ id: 'all' | GarmentCategory; label: string }> = [
  { id: 'all', label: 'Tudo' },
  { id: 'outerwear', label: 'Casacos' },
  { id: 'top', label: 'Cima' },
  { id: 'bottom', label: 'Baixo' },
  { id: 'shoes', label: 'Calçado' },
  { id: 'accessory', label: 'Acessórios' },
];

const CATEGORIES: GarmentCategory[] = ['top', 'bottom', 'shoes', 'outerwear', 'accessory'];

function createSvgGarmentDataUrl(svgBody: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" fill="none">${svgBody}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildStarterGarments(): GarmentItem[] {
  const now = Date.now();
  return [
    {
      id: `demo-top-${now}`,
      name: 'Camisola Oversized',
      category: 'top',
      colorHex: '#FAF8F5',
      createdAt: now,
      imageDataUrl: createSvgGarmentDataUrl(
        `<path d="M72 44L40 66L28 112L58 122L64 92V196H176V92L182 122L212 112L200 66L168 44C156 58 140 64 120 64C100 64 84 58 72 44Z" fill="#FAF8F5" stroke="#18181B" stroke-width="4" stroke-linejoin="round"/>`
      ),
    },
    {
      id: `demo-bottom-${now}`,
      name: 'Calças Largas',
      category: 'bottom',
      colorHex: '#18181B',
      createdAt: now + 1,
      imageDataUrl: createSvgGarmentDataUrl(
        `<path d="M68 34H172L186 206H136L120 110L104 206H54L68 34Z" fill="#18181B" stroke="#09090B" stroke-width="3" stroke-linejoin="round"/><path d="M72 52H168" stroke="#F4CEDB" stroke-width="3" stroke-dasharray="6 6"/>`
      ),
    },
    {
      id: `demo-shoes-${now}`,
      name: 'Ténis Retro',
      category: 'shoes',
      colorHex: '#F4CEDB',
      createdAt: now + 2,
      imageDataUrl: createSvgGarmentDataUrl(
        `<path d="M36 146C36 130 48 118 68 116L96 90C106 96 122 104 146 106L188 124C202 130 208 142 204 156H36V146Z" fill="#F4CEDB" stroke="#18181B" stroke-width="3.5" stroke-linejoin="round"/><rect x="34" y="154" width="172" height="16" rx="7" fill="#FAF8F5" stroke="#18181B" stroke-width="3"/>`
      ),
    },
    {
      id: `demo-outer-${now}`,
      name: 'Blazer Prata',
      category: 'outerwear',
      colorHex: '#E3E2E0',
      createdAt: now + 3,
      imageDataUrl: createSvgGarmentDataUrl(
        `<path d="M74 36L36 58L22 152L52 158L64 96V202H114V112L120 100L126 112V202H176V96L188 158L218 152L204 58L166 36L120 82L74 36Z" fill="#E3E2E0" stroke="#18181B" stroke-width="3.5" stroke-linejoin="round"/>`
      ),
    },
  ];
}

export const WardrobeView: React.FC<WardrobeViewProps> = ({
  garments,
  onAddGarment,
  onAddMultipleGarments,
  onDeleteGarment,
}) => {
  const [filter, setFilter] = useState<'all' | GarmentCategory>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inspectItem, setInspectItem] = useState<GarmentItem | null>(null);

  // Add piece editor state
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [cutoutImage, setCutoutImage] = useState<string | null>(null);
  const [removeBgEnabled, setRemoveBgEnabled] = useState(true);
  const [showOriginalCompare, setShowOriginalCompare] = useState(false);
  const [sensitivity, setSensitivity] = useState(54);
  const [aiBbox, setAiBbox] = useState<[number, number, number, number] | undefined>(undefined);
  const [aiPolygon, setAiPolygon] = useState<Array<[number, number]> | undefined>(undefined);
  const [extraSeeds, setExtraSeeds] = useState<CutoutPoint[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<GarmentCategory>('bottom');
  const [colorHex, setColorHex] = useState<string | undefined>(undefined);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isCutting, setIsCutting] = useState(false);
  const [magicWandMode, setMagicWandMode] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const galleryRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return garments;
    return garments.filter((g) => g.category === filter);
  }, [garments, filter]);

  // Re-run client cutout cleanly whenever rawImage, sensitivity, bbox, polygon, or extraSeeds change
  useEffect(() => {
    if (!rawImage || !removeBgEnabled) {
      setCutoutImage(rawImage);
      return;
    }
    let cancelled = false;
    setIsCutting(true);
    const timer = window.setTimeout(() => {
      removeGarmentBackground(rawImage, {
        sensitivity,
        bbox: aiBbox,
        polygon: aiPolygon,
        extraSeeds,
        trim: true,
      })
        .then((res) => {
          if (!cancelled) setCutoutImage(res);
        })
        .finally(() => {
          if (!cancelled) setIsCutting(false);
        });
    }, 50);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [rawImage, removeBgEnabled, sensitivity, aiBbox, aiPolygon, extraSeeds]);

  const resetModal = () => {
    setRawImage(null);
    setCutoutImage(null);
    setRemoveBgEnabled(true);
    setShowOriginalCompare(false);
    setSensitivity(54);
    setAiBbox(undefined);
    setAiPolygon(undefined);
    setExtraSeeds([]);
    setName('');
    setCategory('bottom');
    setColorHex(undefined);
    setIsAnalyzing(false);
    setIsCutting(false);
    setMagicWandMode(false);
    setPhotoError(null);
  };

  const handleOpenAdd = () => {
    resetModal();
    setIsModalOpen(true);
  };

  const processGarmentDataUrl = async (resized: string) => {
    setPhotoError(null);
    setExtraSeeds([]);
    setAiBbox(undefined);
    setAiPolygon(undefined);
    setRawImage(resized);
    setCutoutImage(resized);

    // Call Gemini Vision in background to auto-identify garment name, category, bbox & silhouette polygon
    setIsAnalyzing(true);
    try {
      const resp = await fetch('/api/analyze-garment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: resized, mimeType: 'image/jpeg' }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          name?: string;
          category?: GarmentCategory;
          colorHex?: string;
          bbox?: [number, number, number, number];
          polygon?: Array<[number, number]>;
        };
        if (data.name) setName(data.name);
        if (data.category && CATEGORIES.includes(data.category)) setCategory(data.category);
        if (data.colorHex) setColorHex(data.colorHex);
        if (Array.isArray(data.bbox) && data.bbox.length === 4) {
          setAiBbox(data.bbox);
        }
        if (Array.isArray(data.polygon) && data.polygon.length >= 3) {
          setAiPolygon(data.polygon);
        }
      }
    } catch {
      // Offline or unavailable: enhanced local cutout still runs automatically
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const resized = await fileToResizedDataUrl(file, 900, 0.9);
      await processGarmentDataUrl(resized);
    } catch {
      setPhotoError('Não foi possível processar esta fotografia. Tenta outra imagem.');
    }
  };

  const handlePreviewTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!magicWandMode || !rawImage) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setExtraSeeds((prev) => [...prev, { x, y }]);
  };

  const handleSavePiece = () => {
    const finalImg = removeBgEnabled ? cutoutImage : rawImage;
    if (!finalImg) return;
    onAddGarment({
      id: `piece-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim() || CATEGORY_SINGULAR[category],
      category,
      imageDataUrl: finalImg,
      colorHex,
      createdAt: Date.now(),
    });
    setIsModalOpen(false);
    resetModal();
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 pb-32">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <BlurText
              delay={0.02}
              duration={0.68}
              blur={12}
              as="h1"
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-[#FAF8F5] leading-none"
            >
              Armário
            </BlurText>
            <BlurText
              delay={0.1}
              duration={0.68}
              blur={8}
              as="span"
              className="font-script ink-bleed text-4xl sm:text-6xl text-zinc-600 dark:text-[#F4CEDB] leading-none"
            >
              arquivo
            </BlurText>
          </div>
          <BlurText
            delay={0.16}
            duration={0.65}
            blur={8}
            as="p"
            className="mt-1.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-medium"
          >
            <span className="tabular-nums">{garments.length}</span>{' '}
            {garments.length === 1 ? 'peça catalogada' : 'peças catalogadas'}
          </BlurText>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.025 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleOpenAdd}
          className="min-h-[44px] flex items-center gap-1.5 rounded-2xl bg-[#F4CEDB] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-zinc-950 shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Adicionar Peça</span>
        </motion.button>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-4">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`relative min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'text-[#FAF8F5] dark:text-zinc-950'
                  : 'bg-black/5 dark:bg-white/10 text-zinc-600 dark:text-zinc-300 hover:bg-black/10 dark:hover:bg-white/15'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="wardrobe-filter-bg"
                  transition={LUXURY_SPRING}
                  className="absolute inset-0 rounded-xl bg-zinc-950 dark:bg-[#F4CEDB]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ISIMO-Inspired Brushed Steel Tray + Clear Acrylic Specimen Sleeves */}
      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.6, ease: LUXURY_EASE }}
          className="mt-4 rounded-3xl tilda-metal-board border border-black/10 dark:border-white/10 p-8 text-center"
        >
          <h2 className="text-lg font-bold text-zinc-950 dark:text-[#FAF8F5]">
            {garments.length === 0 ? 'O teu arquivo está vazio' : 'Sem peças nesta categoria'}
          </h2>
          <p className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300 max-w-md mx-auto">
            Fotografa uma peça de roupa — recortamos o fundo automaticamente e guardamos em fichas
            de estúdio prontas a combinar.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleOpenAdd}
              className="min-h-[44px] flex items-center gap-2 rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] dark:text-zinc-950 active:scale-95 transition-transform cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Fotografar Peça</span>
            </button>
            {garments.length === 0 && (
              <button
                type="button"
                onClick={() => onAddMultipleGarments(buildStarterGarments())}
                className="min-h-[44px] rounded-2xl bg-white/75 dark:bg-black/35 border border-black/15 dark:border-white/15 px-4 py-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-white transition-colors cursor-pointer"
              >
                Carregar peças de exemplo
              </button>
            )}
          </div>
        </motion.div>
      ) : (
        <div className="rounded-[28px] tilda-metal-board border border-black/12 dark:border-white/12 p-3 sm:p-5 shadow-inner">
          {/* Brushed Tray Micro-Header */}
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase text-zinc-600 dark:text-zinc-400 px-1 pb-3 mb-3 border-b border-black/10 dark:border-white/10">
            <span>WARDROBY ARCHIVE</span>
            <span className="tabular-nums">
              DROP · {String(filtered.length).padStart(2, '0')}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filtered.map((item, idx) => {
              const code = String(idx + 1).padStart(2, '0');
              return (
                <motion.div
                  key={item.id}
                  layout
                  layoutId={`garment-card-${item.id}`}
                  initial={{ opacity: 0, y: 18, scale: 0.96, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  whileHover={{
                    y: -5,
                    rotate: idx % 2 === 0 ? -0.8 : 0.8,
                    transition: { duration: 0.32, ease: LUXURY_EASE },
                  }}
                  whileTap={{ scale: 0.96 }}
                  transition={{
                    duration: 0.58,
                    ease: LUXURY_EASE,
                    delay: Math.min(idx * 0.045, 0.28),
                  }}
                  onClick={() => setInspectItem(item)}
                  className="group relative rounded-2xl acrylic-sleeve border border-white/75 dark:border-white/15 p-3 pt-4 flex flex-col cursor-pointer will-change-[transform,opacity,filter]"
                >
                  {/* Acrylic Lanyard Ring Eyelet */}
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-2 flex items-center justify-center w-6 h-2.5 rounded-full bg-black/10 dark:bg-black/50 border border-white/60 dark:border-white/20 shadow-inner"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500/70 dark:bg-zinc-300/60" />
                  </div>

                  {/* Specimen Top Spec */}
                  <div className="flex items-center justify-between text-[10px] font-bold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
                    <span className="tabular-nums">{code}-WD</span>
                    <span>{CATEGORY_SINGULAR[item.category]}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteGarment(item.id);
                    }}
                    aria-label={`Remover ${item.name}`}
                    className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-white/70 dark:bg-black/45 text-zinc-600 dark:text-zinc-300 hover:text-red-500 opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Cutout Specimen Image */}
                  <div className="aspect-square w-full flex items-center justify-center p-2 my-1">
                    <img
                      src={item.imageDataUrl}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.22)] transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Specimen Footer Label */}
                  <div className="mt-1 pt-2 border-t border-black/[0.08] dark:border-white/[0.1] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-zinc-950 dark:text-[#FAF8F5] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {CATEGORY_LABELS[item.category]}
                      </p>
                    </div>
                    {item.colorHex && (
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: item.colorHex }}
                        className="w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/25 shrink-0"
                      />
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <CameraCaptureModal
        isOpen={isCameraOpen}
        title="Fotografar Peça"
        subtitle="Coloca a peça numa superfície contrastante para recortar o fundo"
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => {
          void processGarmentDataUrl(dataUrl);
        }}
      />

      {/* Specimen Inspect Lightbox */}
      <AnimatePresence>
        {inspectItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            onClick={() => setInspectItem(null)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-md sm:p-4"
          >
            <motion.div
              layoutId={`garment-card-${inspectItem.id}`}
              transition={LUXURY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#FAF8F5] dark:bg-[#16161A] border-t sm:border border-black/15 dark:border-white/15 p-5 pb-safe shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    FICHA · {CATEGORY_SINGULAR[inspectItem.category]}
                  </span>
                  <h2 className="text-xl font-extrabold text-zinc-950 dark:text-[#FAF8F5]">
                    {inspectItem.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectItem(null)}
                  aria-label="Fechar ficha"
                  className="min-w-[44px] min-h-[44px] rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-2xl tilda-metal-board border border-black/10 dark:border-white/10 h-64 flex items-center justify-center p-5">
                <img
                  src={inspectItem.imageDataUrl}
                  alt={inspectItem.name}
                  className="max-h-full max-w-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)]"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="mt-4 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteGarment(inspectItem.id);
                    setInspectItem(null);
                  }}
                  className="min-h-[46px] px-4 rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Apagar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInspectItem(null)}
                  className="flex-1 min-h-[46px] rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] text-[#FAF8F5] dark:text-zinc-950 text-sm font-bold cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Garment + Background Removal Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm sm:p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ y: '100%', opacity: 0.5, filter: 'blur(6px)' }}
              animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              exit={{ y: '100%', opacity: 0, filter: 'blur(6px)' }}
              transition={{ duration: 0.42, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#141417] border-t sm:border border-black/10 dark:border-white/10 p-5 pb-safe max-h-[92dvh] overflow-y-auto shadow-2xl"
            >
              <div className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700 mx-auto mb-3 sm:hidden" />

              <div className="flex items-center justify-between">
                <div>
                  <BlurText
                    delay={0.04}
                    duration={0.55}
                    blur={8}
                    as="span"
                    className="font-script ink-bleed text-4xl text-zinc-600 dark:text-[#F4CEDB] block leading-none"
                  >
                    Nova peça
                  </BlurText>
                  <BlurText
                    delay={0.08}
                    duration={0.62}
                    blur={10}
                    as="h2"
                    className="text-xl font-bold tracking-tight text-zinc-950 dark:text-[#FAF8F5]"
                  >
                    Recorte de Armário
                  </BlurText>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {photoError && (
                <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
                  {photoError}
                </p>
              )}

              {!rawImage ? (
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCameraOpen(true)}
                    className="min-h-[132px] rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] text-[#FAF8F5] dark:text-zinc-950 flex flex-col items-center justify-center gap-2.5 p-4 active:scale-95 transition-transform cursor-pointer"
                  >
                    <Camera className="w-7 h-7" />
                    <span className="text-sm font-semibold">Tirar Foto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => galleryRef.current?.click()}
                    className="min-h-[132px] rounded-2xl tilda-silver-card text-zinc-950 dark:text-[#FAF8F5] flex flex-col items-center justify-center gap-2.5 p-4 active:scale-95 transition-transform cursor-pointer border border-black/10 dark:border-white/10"
                  >
                    <ImageIcon className="w-7 h-7" />
                    <span className="text-sm font-semibold">Escolher da Galeria</span>
                  </button>
                </div>
              ) : (
                <>
                  {/* Cutout Preview Canvas */}
                  <div
                    onClick={handlePreviewTap}
                    className={`mt-4 relative rounded-2xl cutout-checker border border-black/10 dark:border-white/10 h-60 flex items-center justify-center overflow-hidden p-3 ${
                      magicWandMode ? 'cursor-crosshair ring-2 ring-[#F4CEDB]' : ''
                    }`}
                  >
                    {(showOriginalCompare ? rawImage : cutoutImage) && (
                      <img
                        src={showOriginalCompare ? rawImage : cutoutImage || rawImage}
                        alt="Pré-visualização do recorte"
                        className="max-h-full max-w-full object-contain drop-shadow-md select-none"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowOriginalCompare((v) => !v);
                      }}
                      aria-label="Comparar original"
                      className={`absolute top-2.5 right-2.5 min-h-[34px] px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 backdrop-blur-md transition-colors cursor-pointer ${
                        showOriginalCompare
                          ? 'bg-[#F4CEDB] text-zinc-950'
                          : 'bg-black/55 text-white'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{showOriginalCompare ? 'Original' : 'Recorte'}</span>
                    </button>

                    {(isAnalyzing || isCutting) && (
                      <>
                        <motion.div
                          initial={{ y: '-100%' }}
                          animate={{ y: '200%' }}
                          transition={{ repeat: Infinity, duration: 1.25, ease: 'easeInOut' }}
                          className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-[#F4CEDB]/45 to-transparent"
                        />
                        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-xl bg-zinc-950/85 text-[#FAF8F5] px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap">
                          <Sparkles className="w-3.5 h-3.5 text-[#F4CEDB]" />
                          <span>{isAnalyzing ? 'A recortar com IA…' : 'A remover fundo…'}</span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Background Removal Controls */}
                  <div className="mt-4 space-y-3 rounded-2xl bg-black/[0.04] dark:bg-white/[0.05] p-3.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setRemoveBgEnabled((v) => !v)}
                        className={`min-h-[40px] flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          removeBgEnabled
                            ? 'bg-[#F4CEDB] text-zinc-950'
                            : 'bg-black/10 dark:bg-white/10 text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        <Eraser className="w-4 h-4" />
                        <span>{removeBgEnabled ? 'Fundo Removido' : 'Foto Original'}</span>
                      </button>

                      {removeBgEnabled && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setMagicWandMode((v) => !v)}
                            className={`min-h-[40px] flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              magicWandMode
                                ? 'bg-zinc-950 text-[#FAF8F5] dark:bg-[#F4CEDB] dark:text-zinc-950'
                                : 'bg-black/10 dark:bg-white/10 text-zinc-800 dark:text-zinc-200'
                            }`}
                          >
                            <Wand2 className="w-3.5 h-3.5" />
                            <span>{magicWandMode ? 'Toca no fundo' : 'Limpar zona'}</span>
                          </button>
                          {extraSeeds.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setExtraSeeds([])}
                              aria-label="Repor toques"
                              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-black/10 dark:bg-white/10 text-zinc-700 dark:text-zinc-200 cursor-pointer"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {removeBgEnabled && (
                      <div>
                        <div className="flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                          <span>Força do recorte</span>
                          <span className="tabular-nums">{sensitivity}%</span>
                        </div>
                        <input
                          type="range"
                          min={16}
                          max={92}
                          value={sensitivity}
                          onChange={(e) => setSensitivity(Number(e.target.value))}
                          className="w-full accent-zinc-950 dark:accent-[#F4CEDB] cursor-pointer"
                        />
                      </div>
                    )}
                  </div>

                  {/* Piece Details */}
                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                        Nome da peça
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex: Calças de ganga"
                        className="w-full min-h-[44px] rounded-xl bg-black/5 dark:bg-white/10 px-3.5 text-sm text-zinc-950 dark:text-[#FAF8F5] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#D9789B] dark:focus:ring-[#F4CEDB]"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Categoria
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setCategory(cat)}
                            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                              category === cat
                                ? 'bg-zinc-950 text-[#FAF8F5] dark:bg-[#F4CEDB] dark:text-zinc-950'
                                : 'bg-black/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-300'
                            }`}
                          >
                            {CATEGORY_SINGULAR[cat]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Save / Swap Photo */}
                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => galleryRef.current?.click()}
                      className="min-h-[48px] px-4 rounded-2xl bg-black/5 dark:bg-white/10 text-zinc-800 dark:text-zinc-200 text-xs font-semibold cursor-pointer"
                    >
                      Trocar foto
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePiece}
                      className="flex-1 min-h-[48px] rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] text-white dark:text-zinc-950 text-sm font-bold active:scale-[0.98] transition-transform cursor-pointer"
                    >
                      Guardar no Armário
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
