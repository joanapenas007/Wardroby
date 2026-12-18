import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Search } from 'lucide-react';
import { LUXURY_EASE, LUXURY_SPRING } from './BlurReveal';
import { IntroBooth } from './IntroBooth';
import type { AppTab, ThemeMode } from '../types/wardrobe';

interface IntroSplashProps {
  theme: ThemeMode;
  onEnter: (tab?: AppTab) => void;
}

/* ───────────────────────── helpers ───────────────────────── */

const SEARCH_PHRASES = ['wardroby', 'outfit de hoje', 'casaco preto', 'look de sábado', 'fit cute'];

function useTypewriter(phrases: string[], active: boolean): string {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!active) return;
    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timer: number;

    const tick = () => {
      const phrase = phrases[phraseIdx];
      if (!deleting) {
        charIdx += 1;
        setText(phrase.slice(0, charIdx));
        if (charIdx === phrase.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1500);
          return;
        }
        timer = window.setTimeout(tick, 75 + Math.random() * 60);
      } else {
        charIdx -= 1;
        setText(phrase.slice(0, charIdx));
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          timer = window.setTimeout(tick, 380);
          return;
        }
        timer = window.setTimeout(tick, 34);
      }
    };
    timer = window.setTimeout(tick, 900);
    return () => window.clearTimeout(timer);
  }, [phrases, active]);
  return text;
}

/* ───────────────────────── data ───────────────────────── */

const WINDOWS = [
  {
    id: 'w1',
    title: 'Photo · 01',
    src: '/assets/aistudio/_-26_e3099f86.jpg',
    style: { left: '1%', top: '1%' } as React.CSSProperties,
    rotate: -4,
    delay: 0.2,
    fromX: -60,
    floatS: 5.2,
  },
  {
    id: 'w2',
    title: 'Photo · 02',
    src: '/assets/aistudio/_-25_bb2866a2.jpg',
    style: { left: '27%', bottom: '0%' } as React.CSSProperties,
    rotate: 3,
    delay: 0.38,
    fromX: 0,
    floatS: 6.1,
  },
  {
    id: 'w3',
    title: 'Photo · 03',
    src: '/assets/aistudio/_-24_b0b9dacd.jpg',
    style: { right: '1%', top: '9%' } as React.CSSProperties,
    rotate: -2,
    delay: 0.56,
    fromX: 70,
    floatS: 5.6,
  },
];

const MENU_ITEMS: Array<{ label: string; tab: AppTab; bold?: boolean }> = [
  { label: 'Abrir calendário', tab: 'calendar' },
  { label: 'Abrir armário', tab: 'wardrobe' },
  { label: 'Combinar looks', tab: 'wheel' },
  { label: 'Inspirações', tab: 'inspirations' },
  { label: 'Entrar', tab: 'home', bold: true },
];

const SHEET_LINES = [
  'quer partilhar contigo',
  'tens a certeza?',
  'o teu armário vai ficar triste',
  'ok… última hipótese',
];

/* ───────────────────────── small pieces ───────────────────────── */

const FolderIcon: React.FC<{ label: string; delay: number; onClick: () => void }> = ({
  label,
  delay,
  onClick,
}) => (
  <motion.button
    type="button"
    initial={{ opacity: 0, y: -16, scale: 0.8, filter: 'blur(8px)' }}
    animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
    transition={{ ...LUXURY_SPRING, delay }}
    whileHover={{ y: -3, scale: 1.06 }}
    whileTap={{ scale: 0.88, rotate: -4 }}
    onClick={onClick}
    className="flex cursor-pointer flex-col items-center gap-1"
  >
    <span className="relative block h-[34px] w-[46px]">
      <span className="absolute left-0 top-0 h-[9px] w-[20px] rounded-t-[5px] bg-[#44B4F2]" />
      <span className="absolute inset-x-0 bottom-0 top-[5px] rounded-[6px] bg-gradient-to-b from-[#7AD0FF] to-[#3AA8EE] shadow-[0_4px_10px_rgba(30,120,200,0.35),inset_0_1px_0_rgba(255,255,255,0.55)]" />
    </span>
    <span className="rounded bg-white/85 px-1.5 py-[3px] text-[9px] font-semibold leading-none text-zinc-800 shadow-sm">{label}</span>
  </motion.button>
);

const MacCursor: React.FC = () => {
  const reduced = useReducedMotion();
  if (reduced) return null;
  // positions are % of the stage; the cursor wanders, "clicks" the folder, a window, the search pill
  const left = ['92%', '84%', '84%', '48%', '48%', '30%', '30%', '92%'];
  const top = ['72%', '14%', '14%', '60%', '60%', '5.5%', '5.5%', '72%'];
  const scale = [1, 1, 0.8, 1, 0.8, 1, 0.8, 1];
  return (
    <motion.svg
      aria-hidden="true"
      width="22"
      height="26"
      viewBox="0 0 22 26"
      initial={{ opacity: 0, left: '92%', top: '72%' }}
      animate={{ opacity: [0, 1, 1, 1, 1, 1, 1, 1], left, top, scale }}
      transition={{
        delay: 3.6,
        duration: 11,
        ease: 'easeInOut',
        times: [0, 0.16, 0.2, 0.42, 0.46, 0.68, 0.72, 1],
        repeat: Infinity,
        repeatDelay: 1.5,
      }}
      className="pointer-events-none absolute z-[70] drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]"
    >
      <path d="M2 2 L2 20 L7 15.6 L10.4 23 L13.4 21.7 L10.2 14.4 L17 14.2 Z" fill="#fff" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
    </motion.svg>
  );
};

/* ───────────────────────── desktop scene ───────────────────────── */

interface DesktopSceneProps {
  theme: ThemeMode;
  onEnter: (tab?: AppTab) => void;
}

const DesktopScene: React.FC<DesktopSceneProps> = ({ onEnter }) => {
  const collageRef = useRef<HTMLDivElement>(null);
  const sheetControls = useAnimationControls();
  const [frontId, setFrontId] = useState('w2');
  const [declines, setDeclines] = useState(0);
  const [menuIdx, setMenuIdx] = useState(0);
  const [menuAuto, setMenuAuto] = useState(true);
  const typed = useTypewriter(SEARCH_PHRASES, true);
  const reduced = useReducedMotion();

  // gentle parallax for the ghost script
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 18 });
  const sy = useSpring(my, { stiffness: 90, damping: 18 });
  const ghostX = useTransform(sx, [-1, 1], [-18, 18]);
  const ghostY = useTransform(sy, [-1, 1], [-10, 10]);

  useEffect(() => {
    if (!menuAuto) return;
    const t = window.setInterval(() => setMenuIdx((i) => (i + 1) % MENU_ITEMS.length), 1100);
    return () => window.clearInterval(t);
  }, [menuAuto]);

  const decline = () => {
    if (declines >= 3) {
      onEnter('home');
      return;
    }
    setDeclines((d) => d + 1);
    void sheetControls.start({
      x: [0, -12, 12, -9, 9, -4, 0],
      transition: { duration: 0.5, ease: 'easeInOut' },
    });
    try {
      navigator.vibrate?.(20);
    } catch {
      /* ignore */
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
        my.set(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
      className="absolute inset-0 overflow-hidden"
    >
      <div className="relative mx-auto flex h-full w-full max-w-[460px] flex-col overflow-hidden">
        {/* Pink bubblegum band with tiny rotated words */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          transition={{ duration: 0.9, ease: LUXURY_EASE, delay: 0.1 }}
          className="absolute inset-y-0 right-0 w-[24%] bg-[#F4B3C7]"
        >
          {[
            { top: '14%', left: '58%', d: 0 },
            { top: '30%', left: '28%', d: 0.6 },
            { top: '47%', left: '50%', d: 1.1 },
            { top: '49%', left: '56%', d: 1.4 },
            { top: '51%', left: '52%', d: 1.7 },
            { top: '70%', left: '26%', d: 0.3 },
          ].map((w, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 0.85, y: reduced ? 0 : [0, -4, 0] }}
              transition={{
                opacity: { delay: 0.9 + i * 0.12, duration: 0.6 },
                y: { delay: 1 + w.d, duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
              }}
              style={{ top: w.top, left: w.left, writingMode: 'vertical-rl' }}
              className="absolute text-[11px] font-medium tracking-wide text-zinc-900/80"
            >
              wardroby
            </motion.span>
          ))}
        </motion.div>

        {/* Top row: Spotlight + folders */}
        <div className="relative z-50 flex items-start justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <motion.button
            type="button"
            onClick={() => onEnter('home')}
            initial={{ opacity: 0, x: -20, scale: 0.94, filter: 'blur(8px)' }}
            animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.7, ease: LUXURY_EASE, delay: 0.3 }}
            whileTap={{ scale: 0.96 }}
            className="flex h-11 min-w-0 max-w-[62%] flex-1 cursor-pointer items-center gap-2 rounded-xl border-2 border-[#3B82F6] bg-white/95 px-3 shadow-[0_6px_16px_rgba(0,0,0,0.12)] dark:bg-[#18181B]/95"
          >
            <Search className="h-4 w-4 shrink-0 text-zinc-500" />
            <span className="truncate text-sm font-medium text-zinc-800 dark:text-[#FAF8F5]">
              {typed}
              <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-[3px] animate-pulse bg-[#3B82F6]" />
            </span>
          </motion.button>

          <div className="flex items-start gap-3 pr-1">
            <FolderIcon label="post ideas" delay={0.5} onClick={() => onEnter('inspirations')} />
            <FolderIcon label="fit cute" delay={0.62} onClick={() => onEnter('calendar')} />
          </div>
        </div>

        {/* Wordmark — handwritten wipe, ink-blot edges */}
        <div className="relative z-50 px-4 pt-3">
          <motion.div
            initial={{ clipPath: 'inset(-10% 100% -20% -5%)' }}
            animate={{ clipPath: 'inset(-10% -5% -20% -5%)' }}
            transition={{ duration: 1.5, ease: [0.45, 0, 0.2, 1], delay: 0.55 }}
            className="inline-block pb-1 pl-1 pr-6"
          >
            <span className="ink-rough font-script block text-[4.9rem] leading-[0.95] text-zinc-950 dark:text-[#FAF8F5]">
              wardroby
              <span className="text-[#D9789B] dark:text-[#F4CEDB]">.</span>
            </span>
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.5 }}
            className="eyebrow -mt-1 pl-1 text-[9px] text-zinc-600 dark:text-zinc-400"
          >
            Inkblot diary &amp; wardrobe
          </motion.p>
        </div>

        {/* Collage */}
        <div ref={collageRef} className="relative z-30 mx-3 mt-2 min-h-[230px] flex-1">
          {WINDOWS.map((w, idx) => {
            const isFront = frontId === w.id;
            return (
              <motion.div
                key={w.id}
                drag
                dragConstraints={collageRef}
                dragElastic={0.14}
                dragMomentum={false}
                onDragStart={() => setFrontId(w.id)}
                onTap={() => setFrontId(w.id)}
                initial={{ opacity: 0, x: w.fromX, y: -150, rotate: w.rotate * 3, scale: 0.82, filter: 'blur(10px)' }}
                animate={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  rotate: isFront ? 0 : w.rotate,
                  scale: isFront ? 1.03 : 1,
                  filter: 'blur(0px)',
                }}
                whileDrag={{ scale: 1.07, rotate: 0, cursor: 'grabbing' }}
                transition={{ ...LUXURY_SPRING, stiffness: 150, damping: 17, delay: w.delay + 0.7 }}
                style={{ ...w.style, width: 'min(46%, 23dvh)', zIndex: isFront ? 40 : 10 + idx }}
                className="absolute cursor-grab touch-none"
              >
                <motion.div
                  animate={reduced ? undefined : { y: [0, -5, 0] }}
                  transition={{ duration: w.floatS, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.4 }}
                  className="overflow-hidden rounded-lg border border-black/20 bg-white shadow-[0_18px_34px_rgba(40,20,10,0.32)] dark:border-white/15 dark:bg-[#18181B]"
                >
                  <div className="flex h-5 items-center justify-between border-b border-black/10 bg-zinc-100 px-2 dark:border-white/10 dark:bg-[#232328]">
                    <span className="flex gap-[3px]">
                      <i className="h-[6px] w-[6px] rounded-full bg-[#FF5F57]" />
                      <i className="h-[6px] w-[6px] rounded-full bg-[#FEBC2E]" />
                      <i className="h-[6px] w-[6px] rounded-full bg-[#28C840]" />
                    </span>
                    <span className="text-[9px] font-medium text-zinc-500 dark:text-zinc-400">{w.title}</span>
                    <span className="w-6" />
                  </div>
                  <div className="aspect-[4/5] w-full overflow-hidden bg-zinc-200">
                    <img
                      src={w.src}
                      alt=""
                      draggable={false}
                      className="vintage-photo h-full w-full select-none object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </motion.div>
              </motion.div>
            );
          })}

          {/* Context menu — each row is a real shortcut */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...LUXURY_SPRING, delay: 2.1 }}
            style={{ transformOrigin: 'top left' }}
            className="absolute left-[1%] top-[46%] z-[45] w-[43%] max-w-[190px] rounded-xl border border-black/10 bg-white/85 p-1 shadow-[0_14px_30px_rgba(0,0,0,0.25)] backdrop-blur-xl dark:border-white/15 dark:bg-[#222226]/90"
          >
            {MENU_ITEMS.map((item, i) => {
              const active = i === menuIdx;
              return (
                <motion.button
                  key={item.label}
                  type="button"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 2.25 + i * 0.07, duration: 0.35 }}
                  onPointerEnter={() => {
                    setMenuAuto(false);
                    setMenuIdx(i);
                  }}
                  onClick={() => onEnter(item.tab)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-[5px] text-left text-[11px] leading-none transition-colors ${
                    item.bold ? 'font-bold' : 'font-medium'
                  } ${active ? 'bg-[#0A84FF] text-white' : 'text-zinc-800 dark:text-zinc-100'}`}
                >
                  <span>{item.label}</span>
                  {item.tab !== 'home' && <span className="opacity-60">›</span>}
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        {/* Ghost glass script across the collage (ref: bubblegum poster) */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, ease: LUXURY_EASE, delay: 1.4 }}
          style={{ x: ghostX, y: ghostY }}
          className="pointer-events-none absolute -left-[8%] bottom-[28%] z-[55] -rotate-[8deg]"
        >
          <span
            className="font-script block whitespace-nowrap text-[9rem] leading-none"
            style={{
              color: 'rgba(255,255,255,0.14)',
              WebkitTextStroke: '1.4px rgba(236,140,172,0.9)',
              textShadow: '0 0 14px rgba(255,255,255,0.35), 0 2px 18px rgba(217,120,155,0.35)',
            }}
          >
            wardroby
          </span>
        </motion.div>

        {/* Little hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ delay: 2.6, duration: 0.8 }}
          className="eyebrow relative z-50 px-5 py-1.5 text-left text-[8px] text-zinc-600 dark:text-zinc-300"
        >
          arrasta as janelas · toca no menu
        </motion.p>

        {/* AirDrop-style sheet */}
        <div className="relative z-[60] px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))]">
          <motion.div
            initial={{ y: '120%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...LUXURY_SPRING, stiffness: 120, damping: 20, delay: 1.5 }}
          >
            <motion.div
              animate={sheetControls}
              className="overflow-hidden rounded-[24px] border border-black/10 bg-white/88 shadow-[0_20px_50px_rgba(40,20,10,0.35)] backdrop-blur-2xl dark:border-white/12 dark:bg-[#19191D]/92"
            >
              <div className="flex items-center gap-3 px-4 pb-3 pt-4">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] bg-gradient-to-br from-[#F8CBD9] to-[#E58BAA] shadow-inner">
                  <span className="ink-bleed font-script text-[2.1rem] leading-none text-zinc-950">w</span>
                  <motion.span
                    animate={reduced ? undefined : { scale: [1, 1.5], opacity: [0.5, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-[16px] border-2 border-[#F4CEDB]"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-bold leading-tight text-zinc-950 dark:text-[#FAF8F5]">wardroby</p>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={Math.min(declines, SHEET_LINES.length - 1)}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      className="mt-0.5 text-[13px] leading-tight text-zinc-600 dark:text-zinc-400"
                    >
                      {SHEET_LINES[Math.min(declines, SHEET_LINES.length - 1)]}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              <div className="mx-4 mb-3 overflow-hidden rounded-xl bg-[#F4CEDB]">
                <div className="flex items-center justify-between px-4 py-2.5">
                  <span className="ink-bleed font-script text-[2rem] leading-none text-zinc-950">Bem-vinda</span>
                  <span className="eyebrow text-right text-[8px] leading-snug text-zinc-800">
                    outfits
                    <br />
                    armário · feed
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 border-t border-black/10 dark:border-white/10">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97, backgroundColor: 'rgba(0,0,0,0.06)' }}
                  onClick={decline}
                  className="min-h-[52px] cursor-pointer border-r border-black/10 text-[15px] font-medium text-[#0A84FF] dark:border-white/10"
                >
                  {declines >= 3 ? 'ok, aceito' : 'Recusar'}
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97, backgroundColor: 'rgba(0,0,0,0.06)' }}
                  onClick={() => onEnter('home')}
                  className="min-h-[52px] cursor-pointer text-[15px] font-bold text-[#0A84FF]"
                >
                  Aceitar
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </div>

        <MacCursor />
      </div>
    </motion.div>
  );
};

/* ───────────────────────── orchestrator ───────────────────────── */

export const IntroSplash: React.FC<IntroSplashProps> = ({ theme, onEnter }) => {
  const [scene, setScene] = useState<'booth' | 'desktop'>('booth');
  const entered = useRef(false);

  const handleEnter = (tab?: AppTab) => {
    if (entered.current) return;
    entered.current = true;
    onEnter(tab);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0 } }}
      transition={{ duration: 0.5, ease: LUXURY_EASE }}
      className={`fixed inset-0 z-50 overflow-hidden ${
        theme === 'dark' ? 'dot-journal-dark text-[#FAF8F5]' : 'dot-journal-light text-zinc-950'
      }`}
    >
      <AnimatePresence mode="wait">
        {scene === 'booth' ? (
          <IntroBooth key="booth" onDone={() => setScene('desktop')} />
        ) : (
          <DesktopScene key="desktop" theme={theme} onEnter={handleEnter} />
        )}
      </AnimatePresence>
    </motion.div>
  );
};
