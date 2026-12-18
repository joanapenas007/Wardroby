import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Folder, Search } from 'lucide-react';
import { BlurText, LUXURY_EASE, LUXURY_SPRING } from './BlurReveal';
import { BrandLogo } from './BrandLogo';
import type { AppTab, ThemeMode } from '../types/wardrobe';

interface IntroSplashProps {
  theme: ThemeMode;
  onEnter: (tab?: AppTab) => void;
}

const COLLAGE_PHOTOS = [
  {
    id: 'p1',
    title: 'Photo · 01',
    src: '/assets/aistudio/_-26_e3099f86.jpg',
    alt: 'Editorial look 01',
    initial: { opacity: 0, y: -26, x: -20, rotate: -7, scale: 0.92, filter: 'blur(10px)' },
    restRotate: -3.5,
    delay: 0.14,
    posClass: 'left-1 sm:left-10 top-2 w-[54%] sm:w-[44%] aspect-[3/4]',
  },
  {
    id: 'p2',
    title: 'Photo · 02',
    src: '/assets/aistudio/_-25_bb2866a2.jpg',
    alt: 'Editorial look 02',
    initial: { opacity: 0, y: 34, x: -12, rotate: 5, scale: 0.92, filter: 'blur(10px)' },
    restRotate: 2.5,
    delay: 0.26,
    posClass: 'left-[14%] sm:left-[24%] bottom-2 w-[54%] sm:w-[44%] aspect-[3/4]',
  },
  {
    id: 'p3',
    title: 'Photo · 03',
    src: '/assets/aistudio/_-24_b0b9dacd.jpg',
    alt: 'Editorial look 03',
    initial: { opacity: 0, y: 20, x: 28, rotate: 8, scale: 0.92, filter: 'blur(10px)' },
    restRotate: -2,
    delay: 0.36,
    posClass: 'right-1 sm:right-8 top-10 w-[52%] sm:w-[42%] aspect-[3/4]',
  },
];

export const IntroSplash: React.FC<IntroSplashProps> = ({ theme, onEnter }) => {
  const [frontId, setFrontId] = useState<string>('p2');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16, scale: 1.02, filter: 'blur(14px)' }}
      transition={{ duration: 0.55, ease: LUXURY_EASE }}
      className={`fixed inset-0 z-50 overflow-y-auto overflow-x-hidden will-change-[transform,opacity,filter] ${
        theme === 'dark' ? 'dot-journal-dark text-[#FAF8F5]' : 'dot-journal-light text-zinc-950'
      }`}
    >
      <div className="min-h-[100dvh] max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10 flex flex-col justify-between gap-6">
        {/* Top Row: Brand + macOS Spotlight Search + Blue Folder */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <BrandLogo size="lg" animated />
            <BlurText
              as="p"
              delay={0.18}
              duration={0.75}
              blur={12}
              className="mt-1 font-sloop text-2xl sm:text-3xl leading-none"
            >
              <span className="text-zinc-600 dark:text-[#F4CEDB]">o teu arquivo visual</span>
            </BlurText>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 18, scale: 0.96, filter: 'blur(8px)' }}
            animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.65, ease: LUXURY_EASE, delay: 0.2 }}
            className="flex items-center gap-3"
          >
            {/* Blue Finder Folder Accent */}
            <motion.button
              type="button"
              whileHover={{ y: -3, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={LUXURY_SPRING}
              onClick={() => onEnter('inspirations')}
              className="hidden sm:flex flex-col items-center gap-1 cursor-pointer"
            >
              <div className="w-12 h-10 rounded-lg bg-[#5AC8FA] shadow-md flex items-center justify-center border-t border-white/40">
                <Folder className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                post ideas
              </span>
            </motion.button>

            {/* macOS Blue-ring Search Pill */}
            <button
              type="button"
              onClick={() => onEnter('home')}
              className="flex items-center gap-2 rounded-xl bg-white/95 dark:bg-[#18181B]/95 border-2 border-[#3B82F6] px-3.5 py-2 shadow-sm text-sm text-zinc-800 dark:text-[#FAF8F5] cursor-pointer"
            >
              <Search className="w-4 h-4 text-zinc-500" />
              <span className="font-medium">wardroby</span>
              <span className="w-0.5 h-4 bg-[#3B82F6] animate-pulse" />
            </button>
          </motion.div>
        </div>

        {/* Center: Collage of 3 macOS Preview Windows + AirDrop Card */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center my-auto py-1 sm:py-2">
          {/* Overlapping Preview Photo Windows */}
          <div className="lg:col-span-7 relative h-[300px] sm:h-[450px] flex items-center justify-center">
            {COLLAGE_PHOTOS.map((photo, idx) => {
              const isFront = frontId === photo.id;
              return (
                <motion.div
                  key={photo.id}
                  initial={photo.initial}
                  animate={{
                    opacity: 1,
                    y: isFront ? -6 : 0,
                    x: 0,
                    rotate: isFront ? 0 : photo.restRotate,
                    scale: isFront ? 1.025 : 1,
                    filter: 'blur(0px)',
                    zIndex: isFront ? 30 : 10 + idx,
                  }}
                  whileHover={{ y: -8, scale: 1.035, rotate: 0 }}
                  transition={{
                    duration: 0.78,
                    ease: LUXURY_EASE,
                    delay: photo.delay,
                  }}
                  onMouseEnter={() => setFrontId(photo.id)}
                  onClick={() => setFrontId(photo.id)}
                  className={`absolute ${photo.posClass} rounded-lg overflow-hidden bg-white dark:bg-[#18181B] border border-black/15 dark:border-white/15 shadow-2xl flex flex-col cursor-pointer will-change-[transform,opacity,filter]`}
                >
                  {/* Minimal macOS Preview Top Bar */}
                  <div className="h-6 px-2.5 flex items-center justify-between bg-zinc-100 dark:bg-[#232328] border-b border-black/10 dark:border-white/10 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                      <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                      <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                    </div>
                    <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                      {photo.title}
                    </span>
                    <span className="text-[9px] text-zinc-400 hidden sm:inline">Preview</span>
                  </div>
                  <div className="flex-1 min-h-0 overflow-hidden bg-zinc-200 dark:bg-zinc-900">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right: AirDrop-Style Entry Card */}
          <motion.div
            initial={{ opacity: 0, x: 24, y: 12, scale: 0.96, filter: 'blur(10px)' }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.78, ease: LUXURY_EASE, delay: 0.38 }}
            className="lg:col-span-5 will-change-[transform,opacity,filter]"
          >
            <div className="rounded-2xl overflow-hidden bg-white/95 dark:bg-[#19191D]/95 backdrop-blur-xl border border-black/12 dark:border-white/12 shadow-2xl">
              <div className="px-5 pt-5 pb-3 text-center">
                <BlurText delay={0.46} duration={0.65} blur={8} as="p" className="text-sm font-bold text-zinc-950 dark:text-[#FAF8F5]">
                  AirDrop · wardroby<span className="text-[#D9789B] dark:text-[#F4CEDB]">.</span>
                </BlurText>
                <BlurText delay={0.54} duration={0.7} blur={8} as="p" className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Diário de outfits, armário sem fundo e inspirações.
                </BlurText>
              </div>

              <div className="px-4 pb-4">
                <div className="relative h-44 rounded-xl overflow-hidden bg-[#F4CEDB] flex items-center justify-center p-4">
                  <div className="text-center text-zinc-950">
                    <BlurText
                      delay={0.58}
                      duration={0.85}
                      blur={14}
                      as="span"
                      className="font-sloop text-5xl block leading-none"
                    >
                      Bem-vinda
                    </BlurText>
                    <BlurText
                      delay={0.66}
                      duration={0.72}
                      blur={8}
                      as="p"
                      className="mt-2 text-xs font-semibold tracking-wide uppercase text-zinc-800"
                    >
                      Outfits · Armário · Feed
                    </BlurText>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 border-t border-black/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => onEnter('calendar')}
                  className="min-h-[50px] text-sm font-medium text-[#3B82F6] hover:bg-black/5 dark:hover:bg-white/5 transition-colors border-r border-black/10 dark:border-white/10 cursor-pointer"
                >
                  Calendário
                </button>
                <button
                  type="button"
                  onClick={() => onEnter('home')}
                  className="min-h-[50px] flex items-center justify-center gap-1.5 text-sm font-bold text-zinc-950 dark:text-[#F4CEDB] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <span>Entrar</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Minimal Footer */}
        <motion.div
          initial={{ opacity: 0, filter: 'blur(6px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.7, ease: LUXURY_EASE, delay: 0.6 }}
          className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 border-t border-black/10 dark:border-white/10 pt-3"
        >
          <span>Toca numa janela ou entra no teu espaço</span>
          <button
            type="button"
            onClick={() => onEnter('home')}
            className="font-semibold text-zinc-950 dark:text-[#FAF8F5] hover:underline cursor-pointer"
          >
            Abrir início →
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
};
