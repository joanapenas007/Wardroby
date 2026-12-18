import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Heart, Plus, Shuffle, Trash2, X } from 'lucide-react';
import type { InspirationItem } from '../types/wardrobe';
import { fileToResizedDataUrl } from '../utils/cutout';
import { BlurText, LUXURY_EASE, LUXURY_SPRING } from './BlurReveal';
import { CameraCaptureModal } from './CameraCaptureModal';

interface InspirationsViewProps {
  items: InspirationItem[];
  onAddInspirations: (newItems: InspirationItem[]) => void;
  onUpdateNote: (id: string, note: string) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteInspiration: (id: string) => void;
}

type InspFilter = 'all' | 'favorites' | 'notes';

const CARD_TILTS = [-1.4, 1.3, -0.7, 1.1];

export const InspirationsView: React.FC<InspirationsViewProps> = ({
  items,
  onAddInspirations,
  onUpdateNote,
  onToggleFavorite,
  onDeleteInspiration,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [filter, setFilter] = useState<InspFilter>('all');
  const [shuffleOrder, setShuffleOrder] = useState<string[] | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  const displayedItems = useMemo(() => {
    let base = items;
    if (filter === 'favorites') {
      base = items.filter((i) => i.favorite);
    } else if (filter === 'notes') {
      base = items.filter((i) => Boolean(i.note && i.note.trim()));
    }
    if (!shuffleOrder) return base;
    const rank = new Map(shuffleOrder.map((id, idx) => [id, idx]));
    return [...base].sort((a, b) => (rank.get(a.id) ?? 9999) - (rank.get(b.id) ?? 9999));
  }, [items, filter, shuffleOrder]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const created: InspirationItem[] = [];
    for (const file of files) {
      const dataUrl = await fileToResizedDataUrl(file, 1080, 0.88);
      created.push({
        id: `insp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        imageDataUrl: dataUrl,
        favorite: false,
        createdAt: Date.now(),
      });
    }
    setShuffleOrder(null);
    onAddInspirations(created);
  };

  const handleShuffle = () => {
    const ids = items.map((i) => i.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffleOrder(ids);
  };

  const openDetail = (item: InspirationItem) => {
    setSelectedId(item.id);
    setNoteDraft(item.note ?? '');
  };

  const filterTabs: Array<{ id: InspFilter; label: string }> = [
    { id: 'all', label: 'Tudo' },
    { id: 'favorites', label: 'Favoritas' },
    { id: 'notes', label: 'Com notas' },
  ];

  const countBadge = String(displayedItems.length).padStart(2, '0');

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
              Inspirações
            </BlurText>
            <BlurText
              delay={0.1}
              duration={0.68}
              blur={8}
              as="span"
              className="font-script ink-bleed text-4xl sm:text-6xl text-zinc-600 dark:text-[#F4CEDB] leading-none"
            >
              mural
            </BlurText>
          </div>
          <BlurText
            delay={0.16}
            duration={0.65}
            blur={8}
            as="p"
            className="mt-1.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-medium"
          >
            <span className="tabular-nums">{items.length}</span>{' '}
            {items.length === 1 ? 'referência guardada' : 'referências guardadas'}
          </BlurText>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {items.length > 1 && (
            <motion.button
              type="button"
              whileTap={{ rotate: 180, scale: 0.94 }}
              transition={LUXURY_SPRING}
              onClick={handleShuffle}
              aria-label="Reordenar mural"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-black/5 dark:bg-white/10 text-zinc-800 dark:text-[#FAF8F5] hover:bg-black/10 dark:hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
            </motion.button>
          )}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsCameraOpen(true)}
            aria-label="Tirar foto de inspiração"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-black/5 dark:bg-white/10 text-zinc-900 dark:text-[#FAF8F5] hover:bg-black/10 dark:hover:bg-white/15 transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.025 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] flex items-center gap-1.5 rounded-2xl bg-[#F4CEDB] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-zinc-950 shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Guardar Foto</span>
          </motion.button>
        </div>
      </div>

      {/* Filter strip */}
      {items.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-4">
          {filterTabs.map((tab) => {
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
                    layoutId="insp-filter-bg"
                    transition={LUXURY_SPRING}
                    className="absolute inset-0 rounded-xl bg-zinc-950 dark:bg-[#F4CEDB]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleUpload}
      />

      <CameraCaptureModal
        isOpen={isCameraOpen}
        title="Nova Inspiração"
        subtitle="Capta um detalhe, textura ou look"
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => {
          setShuffleOrder(null);
          onAddInspirations([
            {
              id: `insp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              imageDataUrl: dataUrl,
              favorite: false,
              createdAt: Date.now(),
            },
          ]);
        }}
      />

      {/* Brushed Steel Magnetic Pinboard (Inspired by "( loved lately 06. )") */}
      {displayedItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.6, ease: LUXURY_EASE }}
          className="mt-4 rounded-[28px] tilda-metal-board border border-black/12 dark:border-white/12 p-8 text-center shadow-inner"
        >
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-[#FAF8F5]">
            ( loved lately <sup className="text-sm font-semibold tabular-nums">00.</sup> )
          </p>
          <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300 max-w-md mx-auto">
            {items.length === 0
              ? 'Guarda fotos de looks que gostaste num mural magnético de metal escovado.'
              : 'Sem referências neste filtro — experimenta outro separador.'}
          </p>
          {items.length === 0 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 min-h-[44px] rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] dark:text-zinc-950 active:scale-95 transition-transform cursor-pointer"
            >
              Adicionar Primeira Inspiração
            </button>
          )}
        </motion.div>
      ) : (
        <div className="rounded-[28px] tilda-metal-board border border-black/12 dark:border-white/12 px-3 py-5 sm:p-6 shadow-inner">
          {/* Iconic "( loved lately XX. )" Editorial Board Banner */}
          <div className="text-center mb-6 px-2">
            <BlurText
              delay={0.08}
              duration={0.75}
              blur={12}
              as="h2"
              className="text-2xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-[#FAF8F5]"
            >
              ( loved lately{' '}
              <sup className="text-sm sm:text-lg font-bold tabular-nums opacity-85">
                {countBadge}.
              </sup>{' '}
              )
            </BlurText>
            <BlurText
              delay={0.18}
              duration={0.68}
              blur={8}
              as="p"
              className="mt-1 text-[11px] sm:text-xs font-medium text-zinc-700 dark:text-zinc-300 max-w-md mx-auto leading-relaxed"
            >
              Toca numa janela presa com íman para ampliar ou anotar ideias para o teu próximo look.
            </BlurText>
          </div>

          {/* Staggered Magnetic macOS Window Feed */}
          <div className="columns-2 sm:columns-3 lg:columns-4 gap-3.5 sm:gap-5 space-y-5 pt-2">
            {displayedItems.map((item, idx) => {
              const num = String(idx + 1).padStart(2, '0');
              const restTilt = CARD_TILTS[idx % CARD_TILTS.length];
              return (
                <motion.div
                  key={item.id}
                  layout
                  layoutId={`pin-card-${item.id}`}
                  initial={{
                    opacity: 0,
                    y: 22,
                    rotate: restTilt * 1.4,
                    scale: 0.96,
                    filter: 'blur(10px)',
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                    rotate: restTilt,
                    scale: 1,
                    filter: 'blur(0px)',
                  }}
                  viewport={{ once: true, amount: 0.08 }}
                  whileHover={{
                    y: -6,
                    rotate: 0,
                    scale: 1.02,
                    transition: { duration: 0.34, ease: LUXURY_EASE },
                  }}
                  whileTap={{ scale: 0.97 }}
                  transition={{
                    duration: 0.68,
                    ease: LUXURY_EASE,
                    delay: (idx % 4) * 0.06,
                  }}
                  className="group relative w-full break-inside-avoid pt-2.5 will-change-[transform,opacity,filter]"
                >
                  {/* Floating Index Number (01., 02.) matching monthly recap */}
                  <span className="absolute top-0 left-0 z-20 text-xs font-bold tabular-nums text-zinc-800 dark:text-[#F4CEDB] select-none">
                    {num}.
                  </span>

                  {/* 3D Glossy Black Circular Magnet */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-30 w-5 h-5 rounded-full bg-gradient-to-br from-zinc-700 via-zinc-950 to-black shadow-[0_4px_10px_rgba(0,0,0,0.45)] ring-1 ring-white/25"
                  />

                  {/* White Minimal macOS Window Card */}
                  <div className="rounded-lg overflow-hidden bg-white dark:bg-[#19191E] border border-black/15 dark:border-white/15 shadow-[0_10px_24px_rgba(0,0,0,0.14)]">
                    {/* Slim 3-dot macOS Bar */}
                    <div className="h-5 px-2.5 flex items-center justify-between border-b border-black/8 dark:border-white/10 bg-zinc-50 dark:bg-[#222228]">
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                      </div>
                      <motion.button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(item.id);
                        }}
                        whileTap={{ scale: 1.35 }}
                        animate={item.favorite ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                        transition={{ duration: 0.28 }}
                        aria-label={item.favorite ? 'Remover dos favoritos' : 'Marcar como favorita'}
                        className={`w-6 h-5 flex items-center justify-center cursor-pointer ${
                          item.favorite
                            ? 'text-[#D9789B] dark:text-[#F4CEDB]'
                            : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-white'
                        }`}
                      >
                        <Heart
                          className="w-3.5 h-3.5"
                          fill={item.favorite ? 'currentColor' : 'none'}
                        />
                      </motion.button>
                    </div>

                    {/* Framed Photo */}
                    <button
                      type="button"
                      onClick={() => openDetail(item)}
                      className="w-full block text-left p-2 sm:p-2.5 cursor-pointer"
                    >
                      <div className="overflow-hidden rounded-sm relative bg-zinc-100 dark:bg-zinc-900">
                        <img
                          src={item.imageDataUrl}
                          alt={item.note || 'Inspiração de estilo'}
                          className="w-full h-auto object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      {item.note && (
                        <p className="mt-2 text-[11px] font-semibold text-zinc-800 dark:text-zinc-200 line-clamp-2 leading-snug">
                          {item.note}
                        </p>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Shared-Element Morph Lightbox Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md sm:p-4"
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              layoutId={`pin-card-${selectedItem.id}`}
              transition={LUXURY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#141417] p-5 pb-safe border-t sm:border border-black/10 dark:border-white/10 max-h-[92dvh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <BlurText
                  delay={0.04}
                  duration={0.55}
                  blur={8}
                  as="span"
                  className="font-script ink-bleed text-4xl text-zinc-600 dark:text-[#F4CEDB] leading-none"
                >
                  Inspiração
                </BlurText>
                <div className="flex items-center gap-1.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 1.25 }}
                    onClick={() => onToggleFavorite(selectedItem.id)}
                    aria-label="Favorita"
                    className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full cursor-pointer ${
                      selectedItem.favorite
                        ? 'bg-[#F4CEDB] text-zinc-950'
                        : 'bg-black/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-200'
                    }`}
                  >
                    <Heart
                      className="w-5 h-5"
                      fill={selectedItem.favorite ? 'currentColor' : 'none'}
                    />
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Fechar"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-200 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden bg-black/5 dark:bg-black/30 max-h-[54dvh] flex items-center justify-center">
                <img
                  src={selectedItem.imageDataUrl}
                  alt={selectedItem.note || 'Inspiração'}
                  className="max-h-[54dvh] w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="mt-4">
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Apontamento
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Ex: Combinar casaco bege com ténis"
                  className="w-full min-h-[44px] rounded-xl bg-black/5 dark:bg-white/10 px-3.5 text-sm text-zinc-950 dark:text-[#FAF8F5] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#D9789B] dark:focus:ring-[#F4CEDB]"
                />
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteInspiration(selectedItem.id);
                    setSelectedId(null);
                  }}
                  aria-label="Remover inspiração"
                  className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateNote(selectedItem.id, noteDraft.trim());
                    setSelectedId(null);
                  }}
                  className="flex-1 min-h-[48px] rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] text-white dark:text-zinc-950 text-sm font-bold cursor-pointer"
                >
                  Guardar Nota
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
