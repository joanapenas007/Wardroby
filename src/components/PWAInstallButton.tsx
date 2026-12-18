import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[40px] flex items-center gap-2 rounded-xl bg-zinc-950 dark:bg-[#F4CEDB] px-3.5 py-2 text-xs font-semibold text-white dark:text-zinc-950 transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>Instalar App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[40px] flex items-center gap-1.5 rounded-xl border border-black/15 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-900 dark:text-[#FAF8F5] hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="w-3.5 h-3.5" />
          <span>Ecrã Principal</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#161618] p-6 shadow-2xl border border-black/10 dark:border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-[#FAF8F5]">
                  Instalar no Telemóvel
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-full text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  aria-label="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                1. Toca no ícone <strong>Partilhar</strong> na barra do Safari.<br />
                2. Desliza e escolhe <strong>Adicionar ao Ecrã Principal</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-2xl bg-zinc-950 dark:bg-[#F4CEDB] py-2.5 text-sm font-semibold text-white dark:text-zinc-950 transition-transform active:scale-[0.98]"
              >
                Percebido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
