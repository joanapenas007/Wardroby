import type { DailyOutfit, GarmentItem, InspirationItem, ThemeMode } from '../types/wardrobe';

const DB_NAME = 'roda-wardrobe-db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';

const KEY_OUTFITS = 'daily_outfits';
const KEY_GARMENTS = 'garments';
const KEY_INSPIRATIONS = 'inspirations';
const THEME_STORAGE_KEY = 'roda_theme_mode';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result !== undefined ? (req.result as T) : fallback);
      req.onerror = () => resolve(fallback);
    });
  } catch {
    return fallback;
  }
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('Failed to persist data locally:', err);
  }
}

export async function loadOutfits(): Promise<Record<string, DailyOutfit>> {
  return idbGet<Record<string, DailyOutfit>>(KEY_OUTFITS, {});
}

export async function saveOutfits(outfits: Record<string, DailyOutfit>): Promise<void> {
  return idbSet(KEY_OUTFITS, outfits);
}

export async function loadGarments(): Promise<GarmentItem[]> {
  return idbGet<GarmentItem[]>(KEY_GARMENTS, []);
}

export async function saveGarments(garments: GarmentItem[]): Promise<void> {
  return idbSet(KEY_GARMENTS, garments);
}

export async function loadInspirations(): Promise<InspirationItem[]> {
  return idbGet<InspirationItem[]>(KEY_INSPIRATIONS, []);
}

export async function saveInspirations(items: InspirationItem[]): Promise<void> {
  return idbSet(KEY_INSPIRATIONS, items);
}

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // ignore storage errors
  }
}
