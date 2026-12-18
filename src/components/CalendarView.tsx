import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Layers,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  PALETTE_SWATCHES,
  SELECTABLE_TONES,
  type DailyOutfit,
  type GarmentItem,
  type PaletteTone,
} from '../types/wardrobe';
import { fileToResizedDataUrl } from '../utils/cutout';
import { BlurText, LUXURY_EASE } from './BlurReveal';
import { CameraCaptureModal } from './CameraCaptureModal';

interface CalendarViewProps {
  outfits: Record<string, DailyOutfit>;
  garments: GarmentItem[];
  autoOpenDateKey?: string | null;
  onClearAutoOpenDate?: () => void;
  onSaveOutfit: (outfit: DailyOutfit) => void;
  onDeleteOutfit: (dateKey: string) => void;
  onOpenWheelForDate: (dateKey: string) => void;
}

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

const WEEKDAYS_PT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const TONE_OPTIONS: PaletteTone[] = SELECTABLE_TONES;

function toDateKey(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  outfits,
  garments,
  autoOpenDateKey,
  onClearAutoOpenDate,
  onSaveOutfit,
  onDeleteOutfit,
  onOpenWheelForDate,
}) => {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  // Sheet draft state
  const [draftImage, setDraftImage] = useState<string | undefined>(undefined);
  const [draftPieceIds, setDraftPieceIds] = useState<string[] | undefined>(undefined);
  const [draftCaption, setDraftCaption] = useState('');
  const [draftTone, setDraftTone] = useState<PaletteTone>('cream');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const galleryInputRef = useRef<HTMLInputElement>(null);

  const todayKey = toDateKey(now.getFullYear(), now.getMonth(), now.getDate());

  const garmentMap = useMemo(() => {
    const map = new Map<string, GarmentItem>();
    for (const g of garments) map.set(g.id, g);
    return map;
  }, [garments]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateKey: string | null }> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, dateKey: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, dateKey: toDateKey(viewYear, viewMonth, d) });
    }
    const trailing = (7 - (cells.length % 7)) % 7;
    for (let i = 0; i < trailing; i++) {
      cells.push({ day: null, dateKey: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthStats = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
    let count = 0;
    for (const k of Object.keys(outfits)) {
      if (k.startsWith(prefix)) count++;
    }
    return count;
  }, [outfits, viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const openDayModal = (dateKey: string) => {
    const existing = outfits[dateKey];
    if (existing) {
      setDraftImage(existing.imageDataUrl);
      setDraftPieceIds(existing.pieceIds);
      setDraftCaption(existing.caption ?? '');
      setDraftTone(existing.tone);
    } else {
      setDraftImage(undefined);
      setDraftPieceIds(undefined);
      setDraftCaption('');
      // Cycle nicely through the -16 palette defaults based on day number
      const dayNum = Number(dateKey.split('-')[2] || 1);
      const defaults: PaletteTone[] = ['cream', 'pink', 'silver', 'ink'];
      setDraftTone(defaults[dayNum % defaults.length]);
    }
    setSelectedDateKey(dateKey);
  };

  useEffect(() => {
    if (autoOpenDateKey) {
      openDayModal(autoOpenDateKey);
      onClearAutoOpenDate?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenDateKey]);

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError(null);
    setIsProcessingPhoto(true);
    try {
      const dataUrl = await fileToResizedDataUrl(file, 960, 0.88);
      setDraftImage(dataUrl);
      setDraftPieceIds(undefined);
    } catch {
      setPhotoError('Não foi possível abrir essa fotografia. Tenta outra imagem.');
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleConfirmSave = () => {
    if (!selectedDateKey) return;
    if (!draftImage && (!draftPieceIds || draftPieceIds.length === 0) && !draftCaption.trim()) {
      setSelectedDateKey(null);
      return;
    }
    onSaveOutfit({
      dateKey: selectedDateKey,
      imageDataUrl: draftImage,
      pieceIds: draftPieceIds,
      caption: draftCaption.trim() || undefined,
      tone: draftTone,
      updatedAt: Date.now(),
    });
    setSelectedDateKey(null);
  };

  const formatReadableDate = (dateKey: string) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    return `${d} de ${MONTH_NAMES_PT[m - 1]} ${y}`;
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 pb-32">
      {/* Header inspired by image -8 */}
      <div className="flex items-end justify-between gap-4 mb-5 sm:mb-7">
        <div className="min-w-0">
          <div className="flex items-baseline gap-3 flex-wrap">
            <motion.h1
              key={`${viewYear}-${viewMonth}`}
              initial={{ opacity: 0, y: 10, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.62, ease: LUXURY_EASE }}
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-[#FAF8F5] leading-none will-change-[transform,opacity,filter]"
            >
              {MONTH_NAMES_PT[viewMonth]}
            </motion.h1>
            <BlurText
              delay={0.08}
              duration={0.65}
              blur={8}
              as="span"
              className="font-script ink-bleed text-5xl sm:text-6xl text-zinc-600 dark:text-[#F4CEDB] leading-none select-none"
            >
              {viewYear}
            </BlurText>
          </div>
          <BlurText
            delay={0.14}
            duration={0.65}
            blur={8}
            as="p"
            className="mt-1.5 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 font-medium"
          >
            Diário de Outfits · <span className="tabular-nums">{monthStats}</span>{' '}
            {monthStats === 1 ? 'registo' : 'registos'}
          </BlurText>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Mês anterior"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-black/5 dark:bg-white/10 text-zinc-800 dark:text-[#FFF3D6] hover:bg-black/10 dark:hover:bg-white/15 transition-colors active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Próximo mês"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-black/5 dark:bg-white/10 text-zinc-800 dark:text-[#FFF3D6] hover:bg-black/10 dark:hover:bg-white/15 transition-colors active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Weekday Row */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 mb-2">
        {WEEKDAYS_PT.map((wd, idx) => (
          <div
            key={idx}
            className="text-center text-xs sm:text-sm font-semibold tracking-wide text-zinc-500 dark:text-zinc-400 py-1"
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Calendar Grid matching -8 tall pill/rounded rectangle aesthetic */}
      <motion.div
        key={`grid-${viewYear}-${viewMonth}`}
        initial={{ opacity: 0, filter: 'blur(6px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.48, ease: LUXURY_EASE }}
        className="grid grid-cols-7 gap-1.5 sm:gap-2.5"
      >
        {calendarCells.map((cell, idx) => {
          if (!cell.day || !cell.dateKey) {
            return (
              <div
                key={`empty-${idx}`}
                aria-hidden="true"
                className="aspect-[3/5.2] sm:aspect-[3/4.4] rounded-2xl bg-zinc-900/[0.04] dark:bg-[#1A1A1D]/70"
              />
            );
          }

          const entry = outfits[cell.dateKey];
          const isToday = cell.dateKey === todayKey;
          const swatch = entry ? PALETTE_SWATCHES[entry.tone] : null;
          const resolvedPieces = (entry?.pieceIds ?? [])
            .map((id) => garmentMap.get(id))
            .filter((g): g is GarmentItem => Boolean(g));

          const hasVisual = Boolean(entry?.imageDataUrl || resolvedPieces.length > 0);

          return (
            <motion.button
              key={cell.dateKey}
              type="button"
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.52,
                ease: LUXURY_EASE,
                delay: Math.min(((idx % 7) + Math.floor(idx / 7)) * 0.015, 0.25),
              }}
              whileHover={{ y: -3, scale: 1.02, transition: { duration: 0.28, ease: LUXURY_EASE } }}
              whileTap={{ scale: 0.96 }}
              onClick={() => openDayModal(cell.dateKey!)}
              style={
                entry && swatch
                  ? { backgroundColor: swatch.bg, color: swatch.text }
                  : undefined
              }
              className={`group relative aspect-[3/5.2] sm:aspect-[3/4.4] rounded-2xl overflow-hidden flex flex-col items-center p-1 sm:p-2 transition-shadow cursor-pointer text-center ${
                entry
                  ? 'shadow-sm border border-black/10 dark:border-white/10'
                  : 'bg-[#E9E7E3] dark:bg-[#1E1E22] text-zinc-500 dark:text-zinc-400 hover:bg-[#DFDDD8] dark:hover:bg-[#27272C]'
              } ${isToday ? 'ring-2 ring-zinc-950 dark:ring-[#F4CEDB] ring-offset-2 ring-offset-[#F6F5F3] dark:ring-offset-[#0B0B0D]' : ''}`}
            >
              {/* Day Number */}
              <span
                className={`tabular-nums text-[11px] sm:text-sm font-bold leading-none mt-0.5 ${
                  isToday && !entry ? 'text-zinc-950 dark:text-[#F4CEDB]' : ''
                }`}
              >
                {cell.day}
              </span>

              {/* Optional 1-line caption like -8 */}
              {entry?.caption && (
                <span
                  style={swatch ? { color: swatch.mutedText } : undefined}
                  className="mt-1 text-[8px] sm:text-[11px] font-medium leading-[1.15] line-clamp-2 px-0.5 break-words"
                >
                  {entry.caption}
                </span>
              )}

              {/* Visual Outfit Area */}
              {entry?.imageDataUrl ? (
                <div className="mt-1.5 w-full flex-1 min-h-0 rounded-xl overflow-hidden bg-black/5">
                  <img
                    src={entry.imageDataUrl}
                    alt={`Outfit dia ${cell.day}`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : resolvedPieces.length > 0 ? (
                <div className="mt-1 w-full flex-1 min-h-0 flex flex-col items-center justify-end gap-0.5 pb-0.5">
                  {resolvedPieces.slice(0, 3).map((piece) => (
                    <img
                      key={piece.id}
                      src={piece.imageDataUrl}
                      alt={piece.name}
                      className="max-h-[34%] max-w-[92%] object-contain drop-shadow-sm"
                      referrerPolicy="no-referrer"
                    />
                  ))}
                </div>
              ) : !hasVisual && isToday ? (
                <div className="mt-auto mb-2 flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#F4CEDB] text-zinc-950">
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              ) : null}
            </motion.button>
          );
        })}
      </motion.div>

      {/* Hidden input for Gallery */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoSelected}
      />

      <CameraCaptureModal
        isOpen={isCameraOpen}
        title="Look do dia"
        subtitle={selectedDateKey ? formatReadableDate(selectedDateKey) : 'Fotografar outfit'}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => {
          setPhotoError(null);
          setDraftImage(dataUrl);
          setDraftPieceIds(undefined);
        }}
      />

      {/* Day Detail Bottom Sheet */}
      <AnimatePresence>
        {selectedDateKey && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
            onClick={() => setSelectedDateKey(null)}
          >
            <motion.div
              initial={{ y: '100%', opacity: 0.5, filter: 'blur(6px)' }}
              animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              exit={{ y: '100%', opacity: 0, filter: 'blur(6px)' }}
              transition={{ duration: 0.42, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#141417] border-t sm:border border-black/10 dark:border-white/10 p-5 pb-safe max-h-[90dvh] overflow-y-auto shadow-2xl"
            >
              {/* Drag handle */}
              <div className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700 mx-auto mb-3 sm:hidden" />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <BlurText
                    delay={0.04}
                    duration={0.55}
                    blur={8}
                    as="span"
                    className="font-script ink-bleed text-4xl text-zinc-600 dark:text-[#F4CEDB] block leading-none"
                  >
                    Look do dia
                  </BlurText>
                  <BlurText
                    delay={0.08}
                    duration={0.62}
                    blur={10}
                    as="h2"
                    className="text-xl font-bold tracking-tight text-zinc-950 dark:text-[#FAF8F5] mt-0.5"
                  >
                    {formatReadableDate(selectedDateKey)}
                  </BlurText>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDateKey(null)}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-200 cursor-pointer"
                  aria-label="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Preview Box */}
              <div
                style={{ backgroundColor: PALETTE_SWATCHES[draftTone].bg }}
                className="mt-4 rounded-2xl p-4 min-h-[210px] flex flex-col items-center justify-center relative overflow-hidden border border-black/10 dark:border-white/10"
              >
                {isProcessingPhoto ? (
                  <p
                    style={{ color: PALETTE_SWATCHES[draftTone].text }}
                    className="text-sm font-medium"
                  >
                    A preparar fotografia…
                  </p>
                ) : draftImage ? (
                  <img
                    src={draftImage}
                    alt="Pré-visualização do outfit"
                    className="max-h-64 rounded-xl object-contain shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                ) : draftPieceIds && draftPieceIds.length > 0 ? (
                  <div className="flex flex-wrap items-center justify-center gap-3 py-2">
                    {draftPieceIds.map((id) => {
                      const g = garmentMap.get(id);
                      if (!g) return null;
                      return (
                        <img
                          key={id}
                          src={g.imageDataUrl}
                          alt={g.name}
                          className="h-24 w-24 object-contain drop-shadow"
                          referrerPolicy="no-referrer"
                        />
                      );
                    })}
                  </div>
                ) : (
                  <div
                    style={{ color: PALETTE_SWATCHES[draftTone].mutedText }}
                    className="text-center py-6"
                  >
                    <p className="text-sm font-semibold">Sem outfit registado</p>
                    <p className="text-xs mt-1">
                      Tira uma foto hoje ou monta um look com as tuas peças.
                    </p>
                  </div>
                )}
              </div>

              {/* Capture / Compose Actions */}
              {photoError && (
                <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
                  {photoError}
                </p>
              )}
              <div className="grid grid-cols-3 gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-2xl bg-[#F4CEDB] text-zinc-950 px-2 py-2 text-xs font-semibold active:scale-95 transition-transform cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Câmara</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-2xl bg-black/5 dark:bg-white/10 text-zinc-900 dark:text-[#FAF8F5] px-2 py-2 text-xs font-semibold active:scale-95 transition-transform cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Galeria</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const key = selectedDateKey;
                    setSelectedDateKey(null);
                    onOpenWheelForDate(key);
                  }}
                  className="min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-2xl bg-zinc-950 dark:bg-white/15 text-[#FAF8F5] px-2 py-2 text-xs font-semibold active:scale-95 transition-transform cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                  <span>Armário</span>
                </button>
              </div>

              {/* Caption Input */}
              <div className="mt-4">
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Nota breve ou ocasião
                </label>
                <input
                  type="text"
                  maxLength={36}
                  value={draftCaption}
                  onChange={(e) => setDraftCaption(e.target.value)}
                  placeholder="Ex: 09:00 · Trabalho"
                  className="w-full min-h-[44px] rounded-xl bg-black/5 dark:bg-white/10 px-3.5 text-sm text-zinc-950 dark:text-[#FAF8F5] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#D9789B] dark:focus:ring-[#F4CEDB]"
                />
              </div>

              {/* Palette Tone Selector (-16 colors) */}
              <div className="mt-4">
                <span className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-2">
                  Cor do cartão
                </span>
                <div className="flex items-center gap-2.5">
                  {TONE_OPTIONS.map((tone) => {
                    const sw = PALETTE_SWATCHES[tone];
                    const active = draftTone === tone;
                    return (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setDraftTone(tone)}
                        aria-label={sw.label}
                        style={{ backgroundColor: sw.swatch }}
                        className={`w-10 h-10 rounded-full border border-black/15 dark:border-white/20 transition-transform cursor-pointer ${
                          active
                            ? 'scale-110 ring-2 ring-zinc-950 dark:ring-[#F4CEDB] ring-offset-2 ring-offset-white dark:ring-offset-[#141417]'
                            : 'hover:scale-105'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="mt-6 flex items-center gap-2.5">
                {outfits[selectedDateKey] && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteOutfit(selectedDateKey);
                      setSelectedDateKey(null);
                    }}
                    aria-label="Apagar outfit do dia"
                    className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleConfirmSave}
                  className="flex-1 min-h-[48px] rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] text-white dark:text-zinc-950 text-sm font-bold tracking-tight active:scale-[0.98] transition-transform cursor-pointer"
                >
                  Guardar no Calendário
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
