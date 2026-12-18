import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LUXURY_EASE } from './BlurReveal';

interface BrandLogoProps {
  size?: 'sm' | 'lg';
  animated?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'sm', animated = true }) => {
  const isLg = size === 'lg';
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={
        animated
          ? prefersReduced
            ? { opacity: 0 }
            : { opacity: 0, y: 10, filter: 'blur(12px)' }
          : false
      }
      animate={
        prefersReduced
          ? { opacity: 1 }
          : { opacity: 1, y: 0, filter: 'blur(0px)' }
      }
      transition={{ duration: 0.68, ease: LUXURY_EASE }}
      className="inline-flex items-baseline select-none will-change-[transform,opacity,filter]"
    >
      <span
        className={`font-script ink-bleed text-[#111113] dark:text-[#FAF8F5] leading-[1.1] ${
          isLg ? 'text-6xl sm:text-7xl' : 'text-3xl sm:text-4xl'
        }`}
      >
        wardroby<span className="text-[#D9789B] dark:text-[#F4CEDB]">.</span>
      </span>
    </motion.div>
  );
};
