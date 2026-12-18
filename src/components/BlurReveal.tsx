import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;
export const LUXURY_SPRING = {
  type: 'spring' as const,
  stiffness: 240,
  damping: 32,
  mass: 0.9,
};

interface BlurTextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  blur?: number;
  byWord?: boolean;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
}

export const BlurText: React.FC<BlurTextProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.68,
  y = 10,
  blur = 12,
  byWord = false,
  as = 'div',
}) => {
  const prefersReduced = useReducedMotion();

  if (byWord && typeof children === 'string') {
    const words = children.split(' ');
    const Wrapper = motion[as];

    if (prefersReduced) {
      return (
        <Wrapper
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, delay }}
          className={className}
        >
          {children}
        </Wrapper>
      );
    }

    return (
      <Wrapper
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.048,
              delayChildren: delay,
            },
          },
        }}
        className={className}
      >
        {words.map((word, idx) => (
          <motion.span
            key={`${word}-${idx}`}
            variants={{
              hidden: {
                opacity: 0,
                y,
                filter: `blur(${blur}px)`,
              },
              visible: {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: {
                  duration,
                  ease: LUXURY_EASE,
                },
              },
            }}
            className="inline-block will-change-[transform,opacity,filter]"
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        ))}
      </Wrapper>
    );
  }

  const Tag = motion[as];

  return (
    <Tag
      initial={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, y, filter: `blur(${blur}px)` }
      }
      animate={
        prefersReduced
          ? { opacity: 1 }
          : { opacity: 1, y: 0, filter: 'blur(0px)' }
      }
      transition={{
        duration: prefersReduced ? 0.22 : duration,
        delay,
        ease: LUXURY_EASE,
      }}
      className={`will-change-[transform,opacity,filter] ${className}`}
    >
      {children}
    </Tag>
  );
};
