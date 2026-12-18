import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Lock,
  Shuffle,
  Unlock,
  X,
} from 'lucide-react';
import {
  CATEGORY_SINGULAR,
  PALETTE_SWATCHES,
  SELECTABLE_TONES,
  type DailyOutfit,
  type GarmentCategory,
  type GarmentItem,
  type PaletteTone,
} from '../types/wardrobe';
import { BlurText, LUXURY_EASE, LUXURY_SPRING } from './BlurReveal';

interface OutfitWheelViewProps {
  garments: GarmentItem[];
  targetDateKey: string | null;
  onClearTargetDate: () => void;
  onSaveOutfitToCalendar: (outfit: DailyOutfit) => void;
  onGoToWardrobe: () => void;
}

const SLOTS: Array<{ category: GarmentCategory; optional: boolean }> = [
  { category: 'outerwear', optional: true },
  { category: 'top', optional: false },
  { category: 'bottom', optional: false },
  { category: 'shoes', optional: false },
  { category: 'accessory', optional: true },
];

const TONE_OPTIONS: PaletteTone[] = SELECTABLE_TONES;

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export const OutfitWheelView: React.FC<OutfitWheelViewProps> = ({
  garments,
  targetDateKey,
  onClearTargetDate,
  onSaveOutfitToCalendar,
  onGoToWardrobe,
}) => {
  const grouped = useMemo(() => {
    const map: Record<GarmentCategory, GarmentItem[]> = {
      outerwear: [],
      top: [],
      bottom: [],
      shoes: [],
      accessory: [],
    };
    for (const g of garments) {
      map[g.category].push(g);
    }
    return map;
  }, [garments]);

  const [indices, setIndices] = useState<Record<GarmentCategory, number>>({
    outerwear: 0,
    top: 0,
    bottom: 0,
    shoes: 0,
    accessory: 0,
  });

  const [directions, setDirections] = useState<Record<GarmentCategory, number>>({
    outerwear: 1,
    top: 1,
    bottom: 1,
    shoes: 1,
    accessory: 1,
  });

  const [enabledSlots, setEnabledSlots] = useState<Record<GarmentCategory, boolean>>({
    outerwear: true,
    top: true,
    bottom: true,
    shoes: true,
    accessory: false,
  });

  const [lockedSlots, setLockedSlots] = useState<Record<GarmentCategory, boolean>>({
    outerwear: false,
    top: false,
    bottom: false,
    shoes: false,
    accessory: false,
  });

  const [spinCount, setSpinCount] = useState(0);
  const [stripLayout, setStripLayout] = useState<'stack' | 'booth'>('booth');
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveDate, setSaveDate] = useState(targetDateKey || todayIso());
  const [saveCaption, setSaveCaption] = useState('');
  const [saveTone, setSaveTone] = useState<PaletteTone>('cream');

  const stepSlot = (cat: GarmentCategory, delta: number) => {
    const list = grouped[cat];
    if (list.length === 0) return;
    setDirections((d) => ({ ...d, [cat]: delta }));
    setIndices((prev) => {
      const next = (prev[cat] + delta + list.length) % list.length;
      return { ...prev, [cat]: next };
    });
  };

  const handleSpinWheel = () => {
    setSpinCount((c) => c + 1);
    setDirections({
      outerwear: 1,
      top: 1,
      bottom: 1,
      shoes: 1,
      accessory: 1,
    });
    setIndices((prev) => {
      const next = { ...prev };
      for (const slot of SLOTS) {
        const cat = slot.category;
        const list = grouped[cat];
        if (!lockedSlots[cat] && list.length > 1) {
          let candidate = Math.floor(Math.random() * list.length);
          if (candidate === prev[cat]) {
            candidate = (candidate + 1) % list.length;
          }
          next[cat] = candidate;
        }
      }
      return next;
    });
  };

  const selectedPieces = useMemo(() => {
    const pieces: GarmentItem[] = [];
    for (const slot of SLOTS) {
      const cat = slot.category;
      if (!enabledSlots[cat]) continue;
      const list = grouped[cat];
      if (list.length === 0) continue;
      const item = list[indices[cat] % list.length];
      if (item) pieces.push(item);
    }
    return pieces;
  }, [enabledSlots, grouped, indices]);

  const handleOpenSave = () => {
    setSaveDate(targetDateKey || todayIso());
    setSaveOpen(true);
  };

  const handleConfirmSave = () => {
    if (selectedPieces.length === 0) return;
    onSaveOutfitToCalendar({
      dateKey: saveDate,
      pieceIds: selectedPieces.map((p) => p.id),
      caption: saveCaption.trim() || undefined,
      tone: saveTone,
      updatedAt: Date.now(),
    });
    setSaveOpen(false);
    setSaveCaption('');
    onClearTargetDate();
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 pb-32">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <BlurText
              delay={0.02}
              duration={0.68}
              blur={12}
              as="h1"
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-[#FAF8F5] leading-none"
            >
              Combinar
            </BlurText>
            <BlurText
              delay={0.1}
              duration={0.68}
              blur={8}
              as="span"
              className="font-script ink-bleed text-4xl sm:text-6xl text-zinc-600 dark:text-[#F4CEDB] leading-none"
            >
              looks
            </BlurText>
          </div>
          <BlurText
            delay={0.16}
            duration={0.65}
            blur={8}
            as="p"
            className="mt-1.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-medium"
          >
            {targetDateKey
              ? `A montar outfit para ${targetDateKey}`
              : 'Combina peças do teu armário com um toque'}
          </BlurText>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.025 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleSpinWheel}
          disabled={garments.length === 0}
          className="min-h-[44px] flex items-center gap-2 rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FAF8F5] dark:text-zinc-950 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <motion.span
            animate={{ rotate: spinCount * 180 }}
            transition={LUXURY_SPRING}
            className="inline-flex"
          >
            <Shuffle className="w-4 h-4" />
          </motion.span>
          <span>Misturar Look</span>
        </motion.button>
      </div>

      {garments.length === 0 ? (
        <div className="rounded-3xl tilda-metal-board border border-black/10 dark:border-white/10 p-8 text-center">
          <h2 className="text-lg font-bold text-zinc-950 dark:text-[#FAF8F5]">
            Adiciona peças primeiro
          </h2>
          <p className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300 max-w-md mx-auto">
            Para combinar e imprimir tiras de outfit, fotografa as tuas roupas no Armário.
          </p>
          <button
            type="button"
            onClick={onGoToWardrobe}
            className="mt-5 min-h-[44px] rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] dark:text-zinc-950 active:scale-95 transition-transform cursor-pointer"
          >
            Ir para o Armário
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Templify Photo-Booth Brushed Steel Dispenser & Emerging Look Strip */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <div className="rounded-[28px] tilda-metal-board border border-black/12 dark:border-white/15 p-4 sm:p-5 shadow-md">
              {/* Engraved Steel Plaque */}
              <div className="mx-auto max-w-[230px] rounded-xl tilda-silver-card border border-black/15 dark:border-white/15 px-4 py-2.5 text-center shadow-sm">
                <p className="text-[11px] font-extrabold tracking-tight text-zinc-950 dark:text-[#FAF8F5]">
                  wardroby<span className="text-[#D9789B] dark:text-[#F4CEDB]">.</span> studio
                </p>
                <p className="mt-0.5 text-[9px] font-bold tracking-[0.14em] uppercase text-zinc-600 dark:text-zinc-400">
                  LOOK IMPRESSO NA HORA
                </p>
                <ArrowDown className="w-3.5 h-3.5 mx-auto mt-1 text-zinc-800 dark:text-[#F4CEDB]" />
              </div>

              {/* Recessed Metallic Dispenser Slot */}
              <div className="mt-3 rounded-2xl bg-gradient-to-b from-black/15 to-white/25 dark:from-black/50 dark:to-white/5 p-1.5 shadow-inner">
                <div className="h-4 rounded-xl bg-zinc-950 shadow-[inset_0_3px_8px_rgba(0,0,0,0.9)] border border-white/10" />
              </div>

              {/* Emerging Photo-Booth Strip clipped cleanly to slot */}
              <div className="-mt-2 px-2 sm:px-3 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`strip-${spinCount}`}
                    initial={{ y: -56, opacity: 0.25, filter: 'blur(6px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    exit={{ y: 18, opacity: 0, filter: 'blur(4px)' }}
                    transition={{ duration: 0.58, ease: LUXURY_EASE }}
                    className="rounded-b-2xl bg-[#FAF8F5] dark:bg-[#17171B] border border-t-0 border-black/12 dark:border-white/12 shadow-[0_14px_30px_rgba(0,0,0,0.16)] p-3.5 sm:p-4 will-change-[transform,opacity,filter]"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 mb-3 border-b border-black/8 dark:border-white/10">
                      <span className="font-script ink-bleed text-4xl text-zinc-700 dark:text-[#F4CEDB] leading-none">
                        look strip
                      </span>
                      <div className="flex items-center gap-1 rounded-lg bg-black/5 dark:bg-white/10 p-0.5 text-[10px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setStripLayout('booth')}
                          className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                            stripLayout === 'booth'
                              ? 'bg-zinc-950 text-[#FAF8F5] dark:bg-[#F4CEDB] dark:text-zinc-950'
                              : 'text-zinc-500 dark:text-zinc-300'
                          }`}
                        >
                          Cabine
                        </button>
                        <button
                          type="button"
                          onClick={() => setStripLayout('stack')}
                          className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                            stripLayout === 'stack'
                              ? 'bg-zinc-950 text-[#FAF8F5] dark:bg-[#F4CEDB] dark:text-zinc-950'
                              : 'text-zinc-500 dark:text-zinc-300'
                          }`}
                        >
                          Empilhado
                        </button>
                      </div>
                    </div>

                    {selectedPieces.length === 0 ? (
                      <div className="min-h-[210px] flex items-center justify-center text-sm text-zinc-500">
                        Ativa pelo menos uma categoria
                      </div>
                    ) : stripLayout === 'booth' ? (
                      <div className="grid grid-cols-2 gap-2">
                        {selectedPieces.slice(0, 4).map((piece, pIdx) => (
                          <motion.div
                            key={`${piece.id}-${pIdx}`}
                            layout
                            initial={{ opacity: 0, scale: 0.94, filter: 'blur(6px)' }}
                            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                            transition={{
                              duration: 0.48,
                              delay: pIdx * 0.05,
                              ease: LUXURY_EASE,
                            }}
                            className="aspect-square rounded-xl bg-[#EAE8E4] dark:bg-[#222228] p-2 flex flex-col items-center justify-center border border-black/5 dark:border-white/10"
                          >
                            <img
                              src={piece.imageDataUrl}
                              alt={piece.name}
                              className="max-h-[82%] max-w-[88%] object-contain drop-shadow-md"
                              referrerPolicy="no-referrer"
                            />
                            <span className="mt-1 text-[9px] font-bold tracking-wide uppercase text-zinc-500 dark:text-zinc-400 truncate max-w-full">
                              {CATEGORY_SINGULAR[piece.category]}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="min-h-[230px] flex flex-col items-center justify-center gap-1.5 py-2 rounded-2xl bg-[#F4CEDB]/45 dark:bg-white/[0.04]">
                        {selectedPieces.map((piece) => (
                          <motion.div
                            key={piece.id}
                            layout
                            initial={{ opacity: 0, scale: 0.94, filter: 'blur(6px)' }}
                            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                            transition={{ duration: 0.42, ease: LUXURY_EASE }}
                            className="flex flex-col items-center"
                          >
                            <img
                              src={piece.imageDataUrl}
                              alt={piece.name}
                              className="max-h-22 sm:max-h-24 max-w-[170px] object-contain drop-shadow-md"
                              referrerPolicy="no-referrer"
                            />
                          </motion.div>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 pt-2.5 border-t border-dashed border-black/15 dark:border-white/15 flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
                      <span>{selectedPieces.length} peças no look</span>
                      <span>wardroby. drop</span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={handleOpenSave}
                disabled={selectedPieces.length === 0}
                className="mt-4 w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] text-[#FAF8F5] dark:text-zinc-950 text-sm font-bold active:scale-[0.98] transition-transform disabled:opacity-40 cursor-pointer shadow-sm"
              >
                <CalendarPlus className="w-4 h-4" />
                <span>Guardar no Calendário</span>
              </button>
            </div>
          </div>

          {/* Right: Tactile Slot Carousels */}
          <div className="lg:col-span-7 space-y-2.5">
            {SLOTS.map((slot) => {
              const cat = slot.category;
              const list = grouped[cat];
              const isActive = enabledSlots[cat];
              const isLocked = lockedSlots[cat];
              const current = list.length > 0 ? list[indices[cat] % list.length] : null;
              const dir = directions[cat];

              return (
                <div
                  key={cat}
                  className={`rounded-2xl border p-3 sm:p-4 transition-colors ${
                    isActive
                      ? 'bg-white/90 dark:bg-[#161619]/90 border-black/10 dark:border-white/10 shadow-sm'
                      : 'bg-black/[0.03] dark:bg-white/[0.03] border-black/5 dark:border-white/5 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-bold text-zinc-950 dark:text-[#FAF8F5]">
                        {CATEGORY_SINGULAR[cat]}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                        {list.length > 0 ? `${(indices[cat] % list.length) + 1}/${list.length}` : '0'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {list.length > 0 && isActive && (
                        <button
                          type="button"
                          onClick={() =>
                            setLockedSlots((prev) => ({ ...prev, [cat]: !prev[cat] }))
                          }
                          aria-label={isLocked ? 'Desbloquear peça' : 'Fixar peça'}
                          className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                            isLocked
                              ? 'bg-[#F4CEDB] text-zinc-950'
                              : 'bg-black/5 dark:bg-white/10 text-zinc-600 dark:text-zinc-300'
                          }`}
                        >
                          {isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                        </button>
                      )}
                      {slot.optional && (
                        <button
                          type="button"
                          onClick={() =>
                            setEnabledSlots((prev) => ({ ...prev, [cat]: !prev[cat] }))
                          }
                          className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-zinc-950 text-[#FAF8F5] dark:bg-[#F4CEDB] dark:text-zinc-950'
                              : 'bg-black/5 dark:bg-white/10 text-zinc-600 dark:text-zinc-300'
                          }`}
                        >
                          {isActive ? 'Ativo' : 'Incluir'}
                        </button>
                      )}
                    </div>
                  </div>

                  {isActive && (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => stepSlot(cat, -1)}
                        disabled={list.length <= 1}
                        aria-label={`Peça anterior de ${CATEGORY_SINGULAR[cat]}`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-black/5 dark:bg-white/10 text-zinc-800 dark:text-[#FAF8F5] disabled:opacity-30 active:scale-90 transition-transform cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>

                      <div
                        className="flex-1 h-22 relative overflow-hidden flex items-center justify-center"
                        style={{ perspective: 600 }}
                      >
                        {current ? (
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.div
                              key={current.id}
                              initial={{
                                opacity: 0,
                                x: dir * 36,
                                rotateY: dir * 16,
                                scale: 0.94,
                                filter: 'blur(6px)',
                              }}
                              animate={{
                                opacity: 1,
                                x: 0,
                                rotateY: 0,
                                scale: 1,
                                filter: 'blur(0px)',
                              }}
                              exit={{
                                opacity: 0,
                                x: dir * -36,
                                rotateY: dir * -16,
                                scale: 0.94,
                                filter: 'blur(6px)',
                              }}
                              transition={LUXURY_SPRING}
                              drag="x"
                              dragConstraints={{ left: 0, right: 0 }}
                              dragElastic={0.25}
                              onDragEnd={(_, info) => {
                                if (info.offset.x < -36) stepSlot(cat, 1);
                                else if (info.offset.x > 36) stepSlot(cat, -1);
                              }}
                              className="flex items-center gap-3 cursor-grab active:cursor-grabbing select-none"
                            >
                              <img
                                src={current.imageDataUrl}
                                alt={current.name}
                                className="h-18 w-18 object-contain drop-shadow"
                                referrerPolicy="no-referrer"
                              />
                              <span className="text-sm font-semibold text-zinc-900 dark:text-[#FAF8F5] max-w-[130px] truncate">
                                {current.name}
                              </span>
                            </motion.div>
                          </AnimatePresence>
                        ) : (
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            Sem peças em {CATEGORY_SINGULAR[cat]}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => stepSlot(cat, 1)}
                        disabled={list.length <= 1}
                        aria-label={`Próxima peça de ${CATEGORY_SINGULAR[cat]}`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-black/5 dark:bg-white/10 text-zinc-800 dark:text-[#FAF8F5] disabled:opacity-30 active:scale-90 transition-transform cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Save Look to Calendar Modal */}
      <AnimatePresence>
        {saveOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
            onClick={() => setSaveOpen(false)}
          >
            <motion.div
              initial={{ y: '100%', opacity: 0.5, filter: 'blur(6px)' }}
              animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              exit={{ y: '100%', opacity: 0, filter: 'blur(6px)' }}
              transition={{ duration: 0.42, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#141417] p-5 pb-safe border-t sm:border border-black/10 dark:border-white/10 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <BlurText
                  delay={0.04}
                  duration={0.55}
                  blur={8}
                  as="h2"
                  className="text-lg font-bold text-zinc-950 dark:text-[#FAF8F5]"
                >
                  Guardar Look no Calendário
                </BlurText>
                <button
                  type="button"
                  onClick={() => setSaveOpen(false)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                    Dia
                  </label>
                  <input
                    type="date"
                    value={saveDate}
                    onChange={(e) => setSaveDate(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-black/5 dark:bg-white/10 px-3.5 text-sm text-zinc-950 dark:text-[#FAF8F5] focus:outline-none focus:ring-2 focus:ring-[#D9789B] dark:focus:ring-[#F4CEDB]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                    Nota breve
                  </label>
                  <input
                    type="text"
                    maxLength={36}
                    value={saveCaption}
                    onChange={(e) => setSaveCaption(e.target.value)}
                    placeholder="Ex: Look casual · Sexta"
                    className="w-full min-h-[44px] rounded-xl bg-black/5 dark:bg-white/10 px-3.5 text-sm text-zinc-950 dark:text-[#FAF8F5] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#D9789B] dark:focus:ring-[#F4CEDB]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-2">
                    Cor do cartão
                  </span>
                  <div className="flex items-center gap-2.5">
                    {TONE_OPTIONS.map((tone) => {
                      const sw = PALETTE_SWATCHES[tone];
                      const active = saveTone === tone;
                      return (
                        <button
                          key={tone}
                          type="button"
                          onClick={() => setSaveTone(tone)}
                          aria-label={sw.label}
                          style={{ backgroundColor: sw.swatch }}
                          className={`w-10 h-10 rounded-full border border-black/15 dark:border-white/20 transition-transform cursor-pointer ${
                            active
                              ? 'scale-110 ring-2 ring-zinc-950 dark:ring-[#F4CEDB] ring-offset-2 ring-offset-white dark:ring-offset-[#141417]'
                              : ''
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleConfirmSave}
                className="mt-6 w-full min-h-[48px] rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] text-[#FAF8F5] dark:text-zinc-950 text-sm font-bold active:scale-[0.98] transition-transform cursor-pointer"
              >
                Confirmar e Ver no Calendário
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
