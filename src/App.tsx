import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  Bookmark,
  CalendarDays,
  Home,
  Layers,
  Moon,
  Shirt,
  Sun,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { LUXURY_EASE, LUXURY_SPRING } from './components/BlurReveal';
import { CalendarView } from './components/CalendarView';
import { ElevatorDoors, type DoorsPhase } from './components/ElevatorDoors';
import { FilmGrain, InkDefs } from './components/GlobalFx';
import { HomeHubView } from './components/HomeHubView';
import { InspirationsView } from './components/InspirationsView';
import { IntroSplash } from './components/IntroSplash';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OutfitWheelView } from './components/OutfitWheelView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { WardrobeView } from './components/WardrobeView';
import type {
  AppTab,
  DailyOutfit,
  GarmentItem,
  InspirationItem,
  ThemeMode,
} from './types/wardrobe';
import {
  loadGarments,
  loadInspirations,
  loadOutfits,
  loadTheme,
  saveGarments,
  saveInspirations,
  saveOutfits,
  saveTheme,
} from './utils/storage';

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'calendar', label: 'Calendário', icon: CalendarDays },
  { id: 'wheel', label: 'Combinar', icon: Layers },
  { id: 'wardrobe', label: 'Armário', icon: Shirt },
  { id: 'inspirations', label: 'Inspirações', icon: Bookmark },
];

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [doors, setDoors] = useState<DoorsPhase>('hidden');
  const pendingTab = useRef<AppTab | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [isLoaded, setIsLoaded] = useState(false);

  const [outfits, setOutfits] = useState<Record<string, DailyOutfit>>({});
  const [garments, setGarments] = useState<GarmentItem[]>([]);
  const [inspirations, setInspirations] = useState<InspirationItem[]>([]);
  const [wheelTargetDate, setWheelTargetDate] = useState<string | null>(null);
  const [calendarAutoOpenDate, setCalendarAutoOpenDate] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0D0B0A' : '#F3EDE2');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    let mounted = true;
    Promise.all([loadOutfits(), loadGarments(), loadInspirations()])
      .then(([savedOutfits, savedGarments, savedInsp]) => {
        if (!mounted) return;
        setOutfits(savedOutfits);
        setGarments(savedGarments);
        setInspirations(savedInsp);
      })
      .finally(() => {
        if (mounted) setIsLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveOutfit = (outfit: DailyOutfit) => {
    setOutfits((prev) => {
      const next = { ...prev, [outfit.dateKey]: outfit };
      void saveOutfits(next);
      return next;
    });
  };

  const handleDeleteOutfit = (dateKey: string) => {
    setOutfits((prev) => {
      const next = { ...prev };
      delete next[dateKey];
      void saveOutfits(next);
      return next;
    });
  };

  const handleAddGarment = (item: GarmentItem) => {
    setGarments((prev) => {
      const next = [item, ...prev];
      void saveGarments(next);
      return next;
    });
  };

  const handleAddMultipleGarments = (items: GarmentItem[]) => {
    setGarments((prev) => {
      const next = [...items, ...prev];
      void saveGarments(next);
      return next;
    });
  };

  const handleDeleteGarment = (id: string) => {
    setGarments((prev) => {
      const next = prev.filter((g) => g.id !== id);
      void saveGarments(next);
      return next;
    });
  };

  const handleAddInspirations = (newItems: InspirationItem[]) => {
    setInspirations((prev) => {
      const next = [...newItems, ...prev];
      void saveInspirations(next);
      return next;
    });
  };

  const handleUpdateInspirationNote = (id: string, note: string) => {
    setInspirations((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, note: note || undefined } : item
      );
      void saveInspirations(next);
      return next;
    });
  };

  const handleToggleFavoriteInspiration = (id: string) => {
    setInspirations((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, favorite: !item.favorite } : item
      );
      void saveInspirations(next);
      return next;
    });
  };

  const handleDeleteInspiration = (id: string) => {
    setInspirations((prev) => {
      const next = prev.filter((item) => item.id !== id);
      void saveInspirations(next);
      return next;
    });
  };

  const handleQuickAddToday = () => {
    setCalendarAutoOpenDate(getTodayKey());
    setActiveTab('calendar');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`min-h-[100dvh] transition-colors duration-200 ${
          theme === 'dark' ? 'dot-journal-dark text-[#FAF8F5]' : 'dot-journal-light text-zinc-950'
        }`}
      >
        {/* Opening Collage Motion Screen */}
        <AnimatePresence>
          {showIntro && (
            <IntroSplash
              theme={theme}
              onEnter={(tab) => {
                // lift doors close over the intro, the screen swaps behind them, then they open on the app
                pendingTab.current = tab;
                setDoors('closing');
              }}
            />
          )}
        </AnimatePresence>

        <ElevatorDoors
          phase={doors}
          onClosed={() => {
            setShowIntro(false);
            if (pendingTab.current) setActiveTab(pendingTab.current);
            pendingTab.current = undefined;
            window.setTimeout(() => setDoors('opening'), 520);
          }}
          onOpened={() => setDoors('hidden')}
        />

        {/* Top Bar: Clean 3-zone header with safe-area padding */}
        <header className="sticky top-0 z-30 pt-safe backdrop-blur-xl bg-[#F3EDE2]/85 dark:bg-[#0D0B0A]/85 border-b border-black/[0.08] dark:border-white/[0.08]">
          <div className="max-w-5xl mx-auto h-13 sm:h-14 px-3.5 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
            {/* Zone 1: Brand Wordmark */}
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              aria-label="Voltar ao início"
              className="whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BrandLogo size="sm" animated={false} />
            </button>

            {/* Zone 2: Desktop Single-Line Navigation */}
            <nav className="hidden md:flex items-center gap-5" aria-label="Navegação principal">
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-zinc-950 dark:text-[#FAF8F5]'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <motion.span
                        layoutId="desktop-nav-underline"
                        transition={LUXURY_SPRING}
                        className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-zinc-950 dark:bg-[#F4CEDB]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Theme Toggle + PWA Install */}
            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton />
              <motion.button
                type="button"
                whileTap={{ rotate: 24, scale: 0.92 }}
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={theme === 'dark' ? 'Mudar para fundo branco' : 'Mudar para fundo preto'}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-black/5 dark:bg-white/10 text-zinc-900 dark:text-[#FAF8F5] hover:bg-black/10 dark:hover:bg-white/15 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-[#F4CEDB]" />
                ) : (
                  <Moon className="w-4 h-4 text-zinc-900" />
                )}
              </motion.button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="relative">
          {!isLoaded ? (
            <div className="max-w-5xl mx-auto px-4 pt-12 text-center text-sm text-zinc-500">
              A abrir o teu arquivo…
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(8px)' }}
                transition={{ duration: 0.38, ease: LUXURY_EASE }}
                className="will-change-[transform,opacity,filter]"
              >
                {activeTab === 'home' && (
                  <HomeHubView
                    outfits={outfits}
                    garments={garments}
                    inspirations={inspirations}
                    onNavigate={(tab) => setActiveTab(tab)}
                    onQuickAddToday={handleQuickAddToday}
                    onReplayIntro={() => setShowIntro(true)}
                  />
                )}

                {activeTab === 'calendar' && (
                  <CalendarView
                    outfits={outfits}
                    garments={garments}
                    autoOpenDateKey={calendarAutoOpenDate}
                    onClearAutoOpenDate={() => setCalendarAutoOpenDate(null)}
                    onSaveOutfit={handleSaveOutfit}
                    onDeleteOutfit={handleDeleteOutfit}
                    onOpenWheelForDate={(dateKey) => {
                      setWheelTargetDate(dateKey);
                      setActiveTab('wheel');
                    }}
                  />
                )}

                {activeTab === 'wheel' && (
                  <OutfitWheelView
                    garments={garments}
                    targetDateKey={wheelTargetDate}
                    onClearTargetDate={() => setWheelTargetDate(null)}
                    onSaveOutfitToCalendar={(outfit) => {
                      handleSaveOutfit(outfit);
                      setActiveTab('calendar');
                    }}
                    onGoToWardrobe={() => setActiveTab('wardrobe')}
                  />
                )}

                {activeTab === 'wardrobe' && (
                  <WardrobeView
                    garments={garments}
                    onAddGarment={handleAddGarment}
                    onAddMultipleGarments={handleAddMultipleGarments}
                    onDeleteGarment={handleDeleteGarment}
                  />
                )}

                {activeTab === 'inspirations' && (
                  <InspirationsView
                    items={inspirations}
                    onAddInspirations={handleAddInspirations}
                    onUpdateNote={handleUpdateInspirationNote}
                    onToggleFavorite={handleToggleFavoriteInspiration}
                    onDeleteInspiration={handleDeleteInspiration}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        {/* Mobile Floating Capsule Dock (Thumb Zone) */}
        <nav
          aria-label="Navegação móvel"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 pointer-events-none px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className="pointer-events-auto max-w-md mx-auto rounded-[28px] bg-white/90 dark:bg-[#16161A]/92 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.12] shadow-[0_12px_36px_rgba(0,0,0,0.16)] p-1.5 grid grid-cols-5 gap-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.86 }}
                  transition={LUXURY_SPRING}
                  onClick={() => {
                    if (item.id !== activeTab) {
                      try {
                        navigator.vibrate?.(8);
                      } catch {
                        /* ignore */
                      }
                    }
                    setActiveTab(item.id);
                  }}
                  className="relative min-h-[50px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 px-1 cursor-pointer"
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-dock-active"
                      transition={LUXURY_SPRING}
                      className="absolute inset-0 rounded-[22px] bg-[#111113] dark:bg-[#F4CEDB] shadow-sm"
                    />
                  )}
                  <motion.span
                    key={active ? `${item.id}-on` : `${item.id}-off`}
                    animate={
                      active
                        ? { scale: [0.8, 1.22, 1.06], rotate: [0, -14, 10, 0], y: -0.5 }
                        : { scale: 1, y: 0, rotate: 0 }
                    }
                    transition={active ? { duration: 0.55, ease: LUXURY_EASE } : LUXURY_SPRING}
                    className="relative z-10"
                  >
                    <Icon
                      className={`w-[18px] h-[18px] transition-colors ${
                        active
                          ? 'text-[#FAF8F5] dark:text-[#111113]'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    />
                  </motion.span>
                  <span
                    className={`relative z-10 text-[10px] font-semibold tracking-tight whitespace-nowrap transition-colors ${
                      active
                        ? 'text-[#FAF8F5] dark:text-[#111113]'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {item.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </nav>

        <OfflineIndicator />
        <InkDefs />
        <FilmGrain />
      </div>
    </MotionConfig>
  );
}
