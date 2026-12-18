import React from 'react';

/** Vintage film grain + soft vignette, laid over the whole app. */
export const FilmGrain: React.FC = () => (
  <>
    <div className="film-grain" aria-hidden="true" />
    <div className="vignette" aria-hidden="true" />
  </>
);

/** SVG filters used by CSS classes (.ink-rough). Render once, near the app root. */
export const InkDefs: React.FC = () => (
  <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true" focusable="false">
    <defs>
      {/* Ink-blot edges: wobble the outline, soften, then re-sharpen the alpha so edges look bled into paper */}
      <filter id="ink-rough" x="-5%" y="-10%" width="110%" height="120%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="7" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="wobble" />
        <feGaussianBlur in="wobble" stdDeviation="0.55" result="soft" />
        <feComponentTransfer in="soft">
          <feFuncA type="table" tableValues="0 0 0.35 1 1" />
        </feComponentTransfer>
      </filter>
    </defs>
  </svg>
);
