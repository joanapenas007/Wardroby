import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { LUXURY_EASE } from './BlurReveal';

interface IntroBoothProps {
  onDone: () => void;
}

const FRAMES = [
  { id: 'f1', src: '/assets/aistudio/_-26_e3099f86.jpg', alt: 'Look 01' },
  { id: 'f2', src: '/assets/aistudio/_-25_bb2866a2.jpg', alt: 'Look 02' },
  { id: 'f3', src: '/assets/aistudio/_-24_b0b9dacd.jpg', alt: 'Look 03' },
  { id: 'f4', src: '', alt: 'wardroby' },
];

/** Jerky "printer" feed: the strip comes out of the slot in stops. */
const PRINT_Y = ['-100%', '-74%', '-74%', '-46%', '-46%', '-18%', '-18%', '0%'];
const PRINT_TIMES = [0, 0.16, 0.26, 0.46, 0.56, 0.78, 0.86, 1];
const PRINT_SECONDS = 2.6;

const AUTO_ADVANCE_MS = 6200;

/**
 * Scene 1 — a steel photo-booth dispenser prints a strip of 4 outfit shots.
 * Pull the strip down (or tap it) to continue; it also moves on by itself.
 */
export const IntroBooth: React.FC<IntroBoothProps> = ({ onDone }) => {
  const touched = useRef(false);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  };

  useEffect(() => {
    try {
      navigator.vibrate?.([10, 60, 10, 60, 10, 60, 10]);
    } catch {
      /* ignore */
    }
    const t = window.setTimeout(() => {
      if (!touched.current) finish();
    }, AUTO_ADVANCE_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: 30, filter: 'blur(14px)' }}
      transition={{ duration: 0.5, ease: LUXURY_EASE }}
      className="absolute inset-0 steel-panel flex flex-col items-center overflow-hidden"
    >
      {/* skip */}
      <button
        type="button"
        onClick={finish}
        className="eyebrow absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-20 text-zinc-600 dark:text-zinc-400 cursor-pointer"
      >
        saltar →
      </button>

      {/* Sign plate */}
      <motion.div
        initial={{ opacity: 0, y: -24, rotate: -2, filter: 'blur(10px)' }}
        animate={{ opacity: 1, y: 0, rotate: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.9, ease: LUXURY_EASE, delay: 0.1 }}
        className="relative mt-[max(3.2rem,9dvh)] w-[58%] max-w-[250px] steel-panel rounded-[3px] px-4 pt-4 pb-3 text-center shadow-[0_10px_26px_rgba(0,0,0,0.22),inset_0_0_0_1px_rgba(255,255,255,0.45)]"
      >
        {['left-1.5 top-1.5', 'right-1.5 top-1.5', 'left-1.5 bottom-1.5', 'right-1.5 bottom-1.5'].map((pos) => (
          <span key={pos} className={`absolute ${pos} h-1 w-1 rounded-full bg-black/35`} />
        ))}
        <p className="font-script ink-bleed text-[2.35rem] leading-none text-zinc-900 dark:text-[#FAF8F5]">
          wardroby
        </p>
        <p className="eyebrow mt-3 text-zinc-800 dark:text-zinc-200">Outfits</p>
        <p className="eyebrow mt-0.5 text-zinc-700 dark:text-zinc-300">delivered here</p>
        <p className="eyebrow mt-0.5 text-zinc-700 dark:text-zinc-300">in 4 seconds</p>
        <motion.span
          animate={{ y: [0, 4, 0] }}
          transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
          className="mt-2 inline-block text-zinc-900 dark:text-[#F4CEDB]"
        >
          <ArrowDown className="h-5 w-5" strokeWidth={2.6} />
        </motion.span>
      </motion.div>

      {/* Slot bezel */}
      <motion.div
        initial={{ opacity: 0, scaleX: 0.9 }}
        animate={{
          opacity: 1,
          scaleX: 1,
          x: [0, -0.8, 0.8, -0.6, 0.6, 0],
        }}
        transition={{
          opacity: { duration: 0.6, delay: 0.3 },
          scaleX: { duration: 0.8, ease: LUXURY_EASE, delay: 0.3 },
          x: { duration: PRINT_SECONDS, delay: 0.9, ease: 'linear' },
        }}
        className="relative z-10 mt-7 w-[88%] max-w-[420px] rounded-[30px] steel-panel p-3 shadow-[0_8px_22px_rgba(0,0,0,0.25),inset_0_0_0_2px_rgba(255,255,255,0.55)]"
      >
        <div className="h-14 rounded-[20px] bg-[#0B0B0C] shadow-[inset_0_6px_14px_rgba(0,0,0,0.9)]">
          <motion.div
            initial={{ opacity: 0.2 }}
            animate={{ opacity: [0.2, 1, 0.2, 1, 0.2] }}
            transition={{ duration: PRINT_SECONDS, delay: 0.9 }}
            className="mx-auto mt-[22px] h-[3px] w-1/2 rounded-full bg-[#F4CEDB] shadow-[0_0_10px_#F4CEDB]"
          />
        </div>
      </motion.div>

      {/* Strip comes out of the slot */}
      <div className="relative -mt-8 w-full flex-1 min-h-0 overflow-hidden pt-9">
        <motion.div
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.7 }}
          onDragStart={() => {
            touched.current = true;
          }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 70 || info.velocity.y > 600) finish();
          }}
          onTap={() => {
            touched.current = true;
            finish();
          }}
          initial={{ y: '-100%' }}
          animate={{ y: PRINT_Y }}
          transition={{ duration: PRINT_SECONDS, delay: 0.9, times: PRINT_TIMES, ease: 'easeOut' }}
          style={{ width: 'min(62%, 30dvh)' }}
          className="booth-paper mx-auto cursor-grab rounded-[2px] p-[7px] pb-5 active:cursor-grabbing touch-none"
        >
          <div className="grid grid-cols-2 gap-[5px]">
            {FRAMES.map((f, idx) => (
              <div key={f.id} className="relative aspect-[3/4] overflow-hidden bg-zinc-300">
                {f.src ? (
                  <motion.img
                    src={f.src}
                    alt={f.alt}
                    draggable={false}
                    initial={{ filter: 'sepia(1) brightness(1.7) saturate(0) blur(6px)', opacity: 0.2 }}
                    animate={{ filter: 'sepia(0.22) brightness(1) saturate(0.95) blur(0px)', opacity: 1 }}
                    transition={{ duration: 1.7, delay: 1.4 + idx * 0.45, ease: LUXURY_EASE }}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1.2, delay: 2.9 }}
                    className="flex h-full w-full items-center justify-center bg-[#F4CEDB]"
                  >
                    <span className="font-script ink-bleed -rotate-6 text-[1.6rem] leading-none text-zinc-900">
                      wardroby
                    </span>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
          <p className="eyebrow mt-2 text-center text-[8px] text-zinc-500">drop · 01</p>
        </motion.div>

        {/* Hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.45, 1] }}
          transition={{ delay: 3.6, duration: 1.6 }}
          className="eyebrow pointer-events-none absolute inset-x-0 bottom-[max(1.4rem,env(safe-area-inset-bottom))] text-center text-zinc-700 dark:text-zinc-300"
        >
          puxa a tira ↓
        </motion.p>
      </div>
    </motion.div>
  );
};
