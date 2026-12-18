import React from 'react';
import { motion } from 'framer-motion';
import { LUXURY_EASE } from './BlurReveal';

export type DoorsPhase = 'hidden' | 'closing' | 'opening';

interface ElevatorDoorsProps {
  phase: DoorsPhase;
  floorLabel?: string;
  onClosed: () => void;
  onOpened: () => void;
}

/**
 * Brushed-steel lift doors used as the page transition between the intro and the app.
 * closing: doors slide shut over the intro → onClosed (swap the screen behind) →
 * opening: doors slide apart and reveal the app.
 */
export const ElevatorDoors: React.FC<ElevatorDoorsProps> = ({
  phase,
  floorLabel = '1',
  onClosed,
  onOpened,
}) => {
  if (phase === 'hidden') return null;

  const closing = phase === 'closing';
  const duration = closing ? 0.72 : 1.05;

  const panelBase =
    'steel-panel absolute top-0 bottom-0 w-1/2 overflow-hidden will-change-transform';

  return (
    <div className="fixed inset-0 z-[80] pointer-events-auto overflow-hidden" aria-hidden="true">
      {/* Left door */}
      <motion.div
        key={`l-${phase}`}
        initial={{ x: closing ? '-101%' : '0%' }}
        animate={{ x: closing ? '0%' : '-101%' }}
        transition={{ duration, ease: closing ? [0.7, 0, 0.3, 1] : LUXURY_EASE, delay: closing ? 0 : 0.12 }}
        onAnimationComplete={() => (closing ? onClosed() : onOpened())}
        className={`${panelBase} left-0 shadow-[inset_-10px_0_18px_rgba(0,0,0,0.22)]`}
      >
        <div className="absolute inset-y-0 right-0 w-px bg-black/50" />
        <div className="absolute inset-y-0 right-[3px] w-px bg-white/50" />
        <Sheen closing={closing} />
      </motion.div>

      {/* Right door */}
      <motion.div
        key={`r-${phase}`}
        initial={{ x: closing ? '101%' : '0%' }}
        animate={{ x: closing ? '0%' : '101%' }}
        transition={{ duration, ease: closing ? [0.7, 0, 0.3, 1] : LUXURY_EASE, delay: closing ? 0 : 0.12 }}
        className={`${panelBase} right-0 shadow-[inset_10px_0_18px_rgba(0,0,0,0.22)]`}
      >
        <div className="absolute inset-y-0 left-0 w-px bg-black/50" />
        <div className="absolute inset-y-0 left-[3px] w-px bg-white/50" />
        <Sheen closing={closing} />
      </motion.div>

      {/* Floor indicator — only visible while the doors are shut */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: closing ? 1 : 0, y: 0 }}
        transition={{ duration: 0.3, delay: closing ? 0.55 : 0 }}
        className="absolute top-[11%] left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-md bg-[#0A0A0B] px-3 py-1.5 shadow-lg ring-1 ring-white/10"
      >
        <span
          className="text-[10px] leading-none text-[#F4CEDB]"
          style={{ animation: 'ding-pulse 0.7s ease-in-out infinite' }}
        >
          ▲
        </span>
        <span className="font-mono text-sm font-bold tracking-widest text-[#F4CEDB] tabular-nums">
          {floorLabel}
        </span>
      </motion.div>
    </div>
  );
};

const Sheen: React.FC<{ closing: boolean }> = ({ closing }) => (
  <motion.div
    initial={{ x: closing ? '-120%' : '0%' }}
    animate={{ x: closing ? '120%' : '120%' }}
    transition={{ duration: 0.9, ease: 'easeInOut', delay: 0.1 }}
    className="pointer-events-none absolute inset-y-0 -left-1/4 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
  />
);
