export type ThemeMode = 'dark' | 'light';

export type PaletteTone = 'cream' | 'pink' | 'silver' | 'ink' | 'bud' | 'orange' | 'blue' | 'neutral';

export type SelectablePaletteTone = 'cream' | 'pink' | 'silver' | 'ink';

export type GarmentCategory = 'top' | 'bottom' | 'shoes' | 'outerwear' | 'accessory';

export type AppTab = 'home' | 'calendar' | 'wheel' | 'wardrobe' | 'inspirations';

export interface GarmentItem {
  id: string;
  name: string;
  category: GarmentCategory;
  imageDataUrl: string;
  colorHex?: string;
  createdAt: number;
}

export interface DailyOutfit {
  dateKey: string; // YYYY-MM-DD
  imageDataUrl?: string;
  pieceIds?: string[];
  caption?: string;
  timeLabel?: string;
  tone: PaletteTone;
  updatedAt: number;
}

export interface InspirationItem {
  id: string;
  imageDataUrl: string;
  note?: string;
  favorite?: boolean;
  createdAt: number;
}

export const SELECTABLE_TONES: SelectablePaletteTone[] = ['cream', 'pink', 'silver', 'ink'];

export const PALETTE_SWATCHES: Record<
  PaletteTone,
  {
    label: string;
    bg: string;
    text: string;
    mutedText: string;
    swatch: string;
  }
> = {
  cream: {
    label: 'Papel Editorial',
    bg: '#FAF8F5',
    text: '#111113',
    mutedText: 'rgba(17, 17, 19, 0.65)',
    swatch: '#FAF8F5',
  },
  pink: {
    label: 'Rosa Blush',
    bg: '#F4CEDB',
    text: '#111113',
    mutedText: 'rgba(17, 17, 19, 0.68)',
    swatch: '#F4CEDB',
  },
  silver: {
    label: 'Prata Mate',
    bg: '#E3E2E0',
    text: '#111113',
    mutedText: 'rgba(17, 17, 19, 0.65)',
    swatch: '#E3E2E0',
  },
  ink: {
    label: 'Preto Estúdio',
    bg: '#18181B',
    text: '#FAF8F5',
    mutedText: 'rgba(250, 248, 245, 0.68)',
    swatch: '#18181B',
  },
  // Legacy fallback entries for previously saved outfits
  bud: {
    label: 'Rosa Blush',
    bg: '#F4CEDB',
    text: '#111113',
    mutedText: 'rgba(17, 17, 19, 0.68)',
    swatch: '#F4CEDB',
  },
  orange: {
    label: 'Prata Mate',
    bg: '#E3E2E0',
    text: '#111113',
    mutedText: 'rgba(17, 17, 19, 0.65)',
    swatch: '#E3E2E0',
  },
  blue: {
    label: 'Preto Estúdio',
    bg: '#18181B',
    text: '#FAF8F5',
    mutedText: 'rgba(250, 248, 245, 0.68)',
    swatch: '#18181B',
  },
  neutral: {
    label: 'Prata Mate',
    bg: '#E3E2E0',
    text: '#111113',
    mutedText: 'rgba(17, 17, 19, 0.65)',
    swatch: '#E3E2E0',
  },
};

export const CATEGORY_LABELS: Record<GarmentCategory, string> = {
  outerwear: 'Casacos',
  top: 'Cima',
  bottom: 'Baixo',
  shoes: 'Calçado',
  accessory: 'Acessórios',
};

export const CATEGORY_SINGULAR: Record<GarmentCategory, string> = {
  outerwear: 'Casaco',
  top: 'Parte de Cima',
  bottom: 'Parte de Baixo',
  shoes: 'Calçado',
  accessory: 'Acessório',
};
