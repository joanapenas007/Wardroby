import React, { useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { LUXURY_EASE } from './BlurReveal';

interface IdBadgeProps {
  outfits: number;
  garments: number;
  inspirations: number;
  photoUrl?: string;
}

const NAME_KEY = 'wardroby:name';

function readName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

const pad = (n: number) => String(Math.min(n, 999)).padStart(3, '0');

/**
 * ISIMO-style ID badge: acrylic sleeve on a lanyard that swings on its own and can be dragged,
 * with a dog tag showing the user's numbers. The name is editable (saved on this device only).
 */
export const IdBadge: React.FC<IdBadgeProps> = ({ outfits, garments, inspirations, photoUrl }) => {
  const reduced = useReducedMotion();
  const [name, setName] = useState(readName);
  const dragX = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-90, 90], [-14, 14]);

  const saveName = (v: string) => {
    const clean = v.slice(0, 14);
    setName(clean);
    try {
      localStorage.setItem(NAME_KEY, clean);
    } catch {
      /* ignore */
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: -40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, ease: LUXURY_EASE }}
      aria-label="Cartão de identificação"
      className="relative mx-auto mt-10 w-[236px] select-none"
    >
      {/* Lanyard */}
      <div className="mx-auto h-9 w-3.5 bg-[#F4B3C7] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]" />

      {/* Idle sway */}
      <motion.div
        style={{ transformOrigin: 'top center' }}
        animate={reduced ? undefined : { rotate: [2.2, -2.2, 2.2] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Drag it like a pendulum */}
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.55}
          dragSnapToOrigin
          style={{ x: dragX, rotate: dragRotate, transformOrigin: 'top center' }}
          whileTap={{ cursor: 'grabbing' }}
          className="relative cursor-grab"
        >
          {/* metal ring */}
          <div className="absolute -top-3 left-1/2 z-20 h-6 w-6 -translate-x-1/2 rounded-full border-[3px] border-zinc-400 bg-transparent shadow-[0_1px_2px_rgba(0,0,0,0.4)]" />

          {/* Acrylic sleeve */}
          <div className="acrylic-sleeve relative rounded-2xl border border-black/10 p-2.5 pt-5 dark:border-white/15">
            <div className="absolute left-1/2 top-1.5 h-2 w-10 -translate-x-1/2 rounded-full bg-black/10 dark:bg-white/10" />

            {/* paper card */}
            <div className="relative rounded-[6px] bg-[#FBF8F1] px-3 pb-3 pt-3 text-zinc-950 shadow-[0_3px_10px_rgba(0,0,0,0.18)]">
              <div className="flex items-start justify-between">
                <p className="text-[26px] font-extrabold leading-[0.88] tracking-tight">
                  WARD
                  <br />
                  ROBY
                </p>
                <span className="mt-0.5 font-mono text-[9px] tracking-widest text-zinc-600">DROP: 01</span>
              </div>

              <div className="my-2 border-t border-dashed border-zinc-400/70" />
              <p className="eyebrow text-[8px] text-zinc-600">Outfit diary &amp; wardrobe</p>

              {/* photo */}
              <div className="mx-auto mt-2 w-[78%] border border-zinc-300 bg-white p-[3px] shadow-sm">
                <div className="aspect-[4/5] overflow-hidden bg-[#F4CEDB]">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt=""
                      draggable={false}
                      className="vintage-photo h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span className="ink-bleed font-script -rotate-6 text-5xl leading-none text-zinc-900">tu</span>
                    </div>
                  )}
                </div>
              </div>

              {/* fields */}
              <div className="mt-2.5">
                <p className="eyebrow text-[7px] text-zinc-500">Name</p>
                <input
                  value={name}
                  onChange={(e) => saveName(e.target.value)}
                  onPointerDown={(e) => e.stopPropagation()}
                  placeholder="o teu nome"
                  aria-label="O teu nome"
                  maxLength={14}
                  className="font-script ink-bleed w-full border-b border-dashed border-zinc-400/70 bg-transparent text-[1.7rem] leading-[1.15] text-zinc-900 outline-none placeholder:text-zinc-400/80"
                />
                <p className="eyebrow mt-1 text-[7px] text-zinc-500">Occupation</p>
                <p className="font-script ink-bleed border-b border-dashed border-zinc-400/70 text-[1.5rem] leading-[1.15] text-zinc-900">
                  Stylist da casa
                </p>
              </div>

              <div className="mt-2 flex items-end justify-between">
                <p className="text-[7px] font-semibold uppercase leading-tight tracking-wider text-zinc-500">
                  Official identification
                  <br />
                  wardroby
                </p>
                <p className="font-mono text-[19px] font-bold leading-none tracking-[0.06em] text-zinc-900">
                  001-WB
                </p>
              </div>
            </div>
          </div>

          {/* Dog tag */}
          <motion.div
            style={{ transformOrigin: 'top center' }}
            animate={reduced ? undefined : { rotate: [-7, 7, -7] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
            className="absolute -bottom-9 -right-9 z-10 flex flex-col items-center"
          >
            <div className="h-6 w-px border-l-2 border-dotted border-zinc-500" />
            <div className="steel-panel flex h-[104px] w-[50px] flex-col items-center justify-center gap-[1px] rounded-[14px] border border-black/25 py-2 shadow-[0_8px_16px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.7)]">
              {[
                [pad(garments), 'PEÇAS'],
                [pad(outfits), 'LOOKS'],
                [pad(inspirations), 'PINS'],
              ].map(([n, label]) => (
                <p key={label} className="text-center font-mono leading-[1.15] text-zinc-800 dark:text-zinc-100">
                  <span className="block text-[11px] font-bold">{n}</span>
                  <span className="block text-[6.5px] font-semibold tracking-[0.18em]">{label}</span>
                </p>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      <div className="h-14" />
    </motion.section>
  );
};
