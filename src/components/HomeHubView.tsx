import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  Layers,
  Plus,
  RotateCcw,
  Shirt,
} from 'lucide-react';
import { BlurText, LUXURY_EASE, LUXURY_SPRING } from './BlurReveal';
import { BrandLogo } from './BrandLogo';
import { IdBadge } from './IdBadge';
import {
  PALETTE_SWATCHES,
  type AppTab,
  type DailyOutfit,
  type GarmentItem,
  type InspirationItem,
} from '../types/wardrobe';

interface HomeHubViewProps {
  outfits: Record<string, DailyOutfit>;
  garments: GarmentItem[];
  inspirations: InspirationItem[];
  onNavigate: (tab: AppTab) => void;
  onQuickAddToday: () => void;
  onReplayIntro: () => void;
}

const WEEKDAY_NAMES_PT = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.085,
      delayChildren: 0.06,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.985, filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.68,
      ease: LUXURY_EASE,
    },
  },
};

export const HomeHubView: React.FC<HomeHubViewProps> = ({
  outfits,
  garments,
  inspirations,
  onNavigate,
  onQuickAddToday,
  onReplayIntro,
}) => {
  const now = new Date();
  const todayKey = getTodayKey();
  const todayOutfit = outfits[todayKey];
  const totalOutfits = Object.keys(outfits).length;

  const todayLabel = `${WEEKDAY_NAMES_PT[now.getDay()]}, ${now.getDate()} de ${
    MONTH_NAMES_PT[now.getMonth()]
  }`;

  const todayPieces = (todayOutfit?.pieceIds ?? [])
    .map((id) => garments.find((g) => g.id === id))
    .filter((g): g is GarmentItem => Boolean(g));

  const todaySwatch = todayOutfit ? PALETTE_SWATCHES[todayOutfit.tone] : null;

  const latestOutfitPhoto = Object.values(outfits)
    .filter((o) => o.imageDataUrl)
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey))[0]?.imageDataUrl;
  const badgePhoto = latestOutfitPhoto ?? inspirations[0]?.imageDataUrl;

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-4 pb-32">
      {/* Tilda Editorial Hero Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8 pb-5 border-b border-black/10 dark:border-white/10">
        <div>
          <BrandLogo size="lg" animated />
          <div className="mt-2 flex items-center gap-3 flex-wrap">
            <BlurText
              as="p"
              delay={0.12}
              duration={0.65}
              blur={8}
              className="text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400"
            >
              {todayLabel}
            </BlurText>
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-[#F4CEDB] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Ver abertura</span>
            </button>
          </div>
        </div>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.62, delay: 0.16, ease: LUXURY_EASE }}
          whileHover={{ scale: 1.025, y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={onQuickAddToday}
          className="min-h-[46px] self-start sm:self-auto flex items-center gap-2 rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] px-5 py-2.5 text-sm font-bold text-[#FAF8F5] dark:text-zinc-950 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{todayOutfit ? 'Ver Outfit de Hoje' : 'Registar Look de Hoje'}</span>
        </motion.button>
      </section>

      {/* Main Clean 4-Card Editorial Hub (Tilda Monochrome + Silver + Blush Pink) */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-4"
      >
        {/* 01. CALENDÁRIO — Warm Editorial Paper Card */}
        <motion.button
          type="button"
          variants={cardVariants}
          whileHover={{ y: -4, transition: { duration: 0.35, ease: LUXURY_EASE } }}
          whileTap={{ scale: 0.985, transition: LUXURY_SPRING }}
          onClick={() => onNavigate('calendar')}
          style={
            todaySwatch
              ? { backgroundColor: todaySwatch.bg, color: todaySwatch.text }
              : undefined
          }
          className={`group lg:col-span-7 relative rounded-3xl p-5 sm:p-6 text-left overflow-hidden min-h-[210px] sm:min-h-[240px] flex flex-col justify-between shadow-sm cursor-pointer border border-black/10 dark:border-white/10 will-change-[transform,opacity,filter] ${
            !todaySwatch ? 'bg-[#FAF8F5] dark:bg-[#17171A] text-zinc-950 dark:text-[#FAF8F5]' : ''
          }`}
        >
          {/* Subtle Blush Pink Tilda Starburst */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -right-6 -bottom-6 w-36 h-36 opacity-45 dark:opacity-20"
          >
            <path
              d="M60 4 L71 42 L110 28 L82 58 L116 82 L76 78 L82 116 L60 84 L38 116 L44 78 L4 82 L38 58 L10 28 L49 42 Z"
              fill="#F4CEDB"
            />
          </svg>

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold tabular-nums opacity-55">01.</span>
                <BlurText delay={0.14} duration={0.68} blur={8} as="span" className="font-script ink-bleed text-5xl leading-none opacity-85">
                  diário visual
                </BlurText>
              </div>
              <BlurText delay={0.18} duration={0.7} blur={12} as="h2" className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
                Calendário
              </BlurText>
              <BlurText delay={0.24} duration={0.65} blur={8} as="p" className="mt-1 text-xs sm:text-sm opacity-70 font-medium">
                <span className="tabular-nums">{totalOutfits}</span>{' '}
                {totalOutfits === 1 ? 'dia registado' : 'dias registados'}
              </BlurText>
            </div>

            <span className="w-11 h-11 rounded-2xl bg-black/[0.06] dark:bg-white/10 flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5" />
            </span>
          </div>

          <div className="relative mt-4 flex items-end justify-between gap-3">
            {todayOutfit?.imageDataUrl ? (
              <div className="flex items-center gap-3">
                <div className="p-1 bg-white rounded-xl shadow-sm rotate-[-2deg]">
                  <img
                    src={todayOutfit.imageDataUrl}
                    alt="Outfit de hoje"
                    className="w-14 h-[72px] rounded-lg object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-xs font-semibold">
                  <p>Hoje</p>
                  {todayOutfit.caption && (
                    <p className="opacity-70 mt-0.5 line-clamp-1">{todayOutfit.caption}</p>
                  )}
                </div>
              </div>
            ) : todayPieces.length > 0 ? (
              <div className="flex items-center gap-2">
                {todayPieces.slice(0, 3).map((p, idx) => (
                  <motion.img
                    key={p.id}
                    src={p.imageDataUrl}
                    alt={p.name}
                    animate={{ y: [0, idx % 2 === 0 ? -3 : 3, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 3.8 + idx * 0.4,
                      ease: 'easeInOut',
                    }}
                    className="h-16 w-16 object-contain drop-shadow"
                    referrerPolicy="no-referrer"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-1.5 w-44 opacity-85">
                {[0, 1, 2, 3, 4, 5, 6].map((slot) => (
                  <div
                    key={slot}
                    className={`h-9 rounded-lg ${
                      slot === now.getDay()
                        ? 'bg-[#F4CEDB] border border-black/15'
                        : 'bg-black/10 dark:bg-white/10'
                    }`}
                  />
                ))}
              </div>
            )}

            <span className="inline-flex items-center gap-1 text-xs font-bold tracking-tight">
              <span>Abrir</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </motion.button>

        {/* 02. ARMÁRIO — Brushed Silver Card */}
        <motion.button
          type="button"
          variants={cardVariants}
          whileHover={{ y: -4, transition: { duration: 0.35, ease: LUXURY_EASE } }}
          whileTap={{ scale: 0.985, transition: LUXURY_SPRING }}
          onClick={() => onNavigate('wardrobe')}
          className="group lg:col-span-5 relative rounded-3xl tilda-silver-card text-zinc-950 dark:text-[#FAF8F5] p-5 sm:p-6 text-left overflow-hidden min-h-[210px] sm:min-h-[240px] flex flex-col justify-between shadow-sm cursor-pointer border border-black/10 dark:border-white/10 will-change-[transform,opacity,filter]"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold tabular-nums opacity-55">02.</span>
                <BlurText delay={0.22} duration={0.68} blur={8} as="span" className="font-script ink-bleed text-5xl leading-none opacity-85">
                  recorte limpo
                </BlurText>
              </div>
              <BlurText delay={0.26} duration={0.7} blur={12} as="h2" className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
                Armário
              </BlurText>
              <BlurText delay={0.32} duration={0.65} blur={8} as="p" className="mt-1 text-xs sm:text-sm opacity-70 font-medium">
                <span className="tabular-nums">{garments.length}</span>{' '}
                {garments.length === 1 ? 'peça digitalizada' : 'peças digitalizadas'}
              </BlurText>
            </div>

            <span className="w-11 h-11 rounded-2xl bg-black/[0.06] dark:bg-white/10 flex items-center justify-center shrink-0">
              <Shirt className="w-5 h-5" />
            </span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            {garments.length > 0 ? (
              <div className="flex items-center -space-x-2">
                {garments.slice(0, 3).map((g, idx) => (
                  <motion.div
                    key={g.id}
                    animate={{ y: [0, -4, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 3.4 + idx * 0.45,
                      ease: 'easeInOut',
                    }}
                    className="w-14 h-14 rounded-2xl bg-white/70 dark:bg-black/30 backdrop-blur-sm p-1.5 flex items-center justify-center border border-black/10 dark:border-white/10"
                  >
                    <img
                      src={g.imageDataUrl}
                      alt={g.name}
                      className="max-h-full max-w-full object-contain drop-shadow"
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-xs opacity-70 max-w-[190px]">
                Tira foto às tuas peças e remove o fundo num toque.
              </p>
            )}

            <span className="inline-flex items-center gap-1 text-xs font-bold tracking-tight">
              <span>Abrir</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </motion.button>

        {/* 03. COMBINAR LOOKS — Studio Ink Card */}
        <motion.button
          type="button"
          variants={cardVariants}
          whileHover={{ y: -4, transition: { duration: 0.35, ease: LUXURY_EASE } }}
          whileTap={{ scale: 0.985, transition: LUXURY_SPRING }}
          onClick={() => onNavigate('wheel')}
          className="group lg:col-span-6 relative rounded-3xl bg-[#141417] dark:bg-[#1C1C21] text-[#FAF8F5] p-5 sm:p-6 text-left overflow-hidden min-h-[184px] flex flex-col justify-between shadow-sm cursor-pointer border border-white/10 will-change-[transform,opacity,filter]"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold tabular-nums text-[#F4CEDB]/70">
                  03.
                </span>
                <BlurText delay={0.3} duration={0.68} blur={8} as="span" className="font-script ink-bleed text-5xl text-[#F4CEDB] leading-none">
                  misturar & criar
                </BlurText>
              </div>
              <BlurText delay={0.34} duration={0.7} blur={12} as="h2" className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
                Combinar Looks
              </BlurText>
              <BlurText delay={0.4} duration={0.65} blur={8} as="p" className="mt-1 text-xs sm:text-sm text-[#FAF8F5]/75 font-medium">
                Cria outfits com as peças que já tens
              </BlurText>
            </div>

            <motion.span
              animate={{ rotate: [0, 6, -6, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
              className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0"
            >
              <Layers className="w-5 h-5" />
            </motion.span>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs font-medium text-[#FAF8F5]/70">
              Desliza camadas ou baralha ao acaso
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold tracking-tight text-[#F4CEDB]">
              <span>Combinar</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </motion.button>

        {/* 04. INSPIRAÇÕES — Blush Pink Card */}
        <motion.button
          type="button"
          variants={cardVariants}
          whileHover={{ y: -4, transition: { duration: 0.35, ease: LUXURY_EASE } }}
          whileTap={{ scale: 0.985, transition: LUXURY_SPRING }}
          onClick={() => onNavigate('inspirations')}
          className="group lg:col-span-6 relative rounded-3xl bg-[#F4CEDB] text-zinc-950 p-5 sm:p-6 text-left overflow-hidden min-h-[184px] flex flex-col justify-between shadow-sm cursor-pointer border border-black/10 will-change-[transform,opacity,filter]"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold tabular-nums opacity-60">04.</span>
                <BlurText delay={0.38} duration={0.68} blur={8} as="span" className="font-script ink-bleed text-5xl leading-none opacity-85">
                  pinterest feed
                </BlurText>
              </div>
              <BlurText delay={0.42} duration={0.7} blur={12} as="h2" className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
                Inspirações
              </BlurText>
              <BlurText delay={0.48} duration={0.65} blur={8} as="p" className="mt-1 text-xs sm:text-sm text-zinc-900/75 font-medium">
                <span className="tabular-nums">{inspirations.length}</span>{' '}
                {inspirations.length === 1 ? 'pin guardado' : 'pins guardados'}
              </BlurText>
            </div>

            <span className="w-11 h-11 rounded-2xl bg-black/10 flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5" />
            </span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            {inspirations.length > 0 ? (
              <div className="flex items-center gap-1.5">
                {inspirations.slice(0, 3).map((insp, idx) => (
                  <motion.div
                    key={insp.id}
                    style={{ rotate: idx === 0 ? -4 : idx === 2 ? 4 : 0 }}
                    whileHover={{ scale: 1.07, rotate: 0, transition: { duration: 0.3, ease: LUXURY_EASE } }}
                    className="p-0.5 bg-white rounded-xl shadow-sm"
                  >
                    <img
                      src={insp.imageDataUrl}
                      alt={insp.note || 'Inspiração'}
                      className="w-11 h-[52px] rounded-lg object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </motion.div>
                ))}
              </div>
            ) : (
              <span className="text-xs font-medium text-zinc-900/75">
                Guarda looks de referência para rever mais tarde
              </span>
            )}

            <span className="inline-flex items-center gap-1 text-xs font-bold tracking-tight">
              <span>Explorar</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </motion.button>
      </motion.div>

      {/* Easter egg: ID badge hanging at the bottom of the hub */}
      <IdBadge
        outfits={totalOutfits}
        garments={garments.length}
        inspirations={inspirations.length}
        photoUrl={badgePhoto}
      />
    </div>
  );
};
