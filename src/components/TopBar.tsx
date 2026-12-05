import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Award, BookOpen, Box, RotateCcw } from 'lucide-react';
import { KnigogradSave, ScreenRoute } from '../game/knigogradTypes';
import { WORKSHOPS } from '../game/knigogradData';
import { AnimatedNumber } from './VisualEffects';

interface TopBarProps {
  route: ScreenRoute;
  hubMode?: '3d' | '2d';
  save: KnigogradSave;
  totalBibliks: number;
  completedTasks: number;
  muted: boolean;
  onNavigate: (next: ScreenRoute) => void;
  onReturnToMainHub?: () => void;
  onGo3DHub?: () => void;
  onOpenResults?: () => void;
  onToggleMute: () => void;
  onResetProgress?: () => void;
}

export const BiblikCoin: React.FC<{ size?: 'sm' | 'md' | 'lg'; pulse?: boolean }> = ({
  size = 'sm',
  pulse = false,
}) => {
  const dims =
    size === 'lg'
      ? 'w-9 h-9 text-base border-2'
      : size === 'md'
        ? 'w-7 h-7 text-xs border-2'
        : 'w-6 h-6 text-[11px] border';

  return (
    <span
      className={`${dims} ${
        pulse ? 'animate-coin-pulse' : ''
      } inline-flex shrink-0 items-center justify-center rounded-full bg-[#0284c7] border-[#7dd3fc] text-white font-display font-extrabold shadow-xs select-none`}
      style={{ background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 50%, #135c75 100%)' }}
      aria-hidden="true"
    >
      Б
    </span>
  );
};

export const TopBar: React.FC<TopBarProps> = ({
  route,
  hubMode = '2d',
  totalBibliks,
  completedTasks,
  onNavigate,
  onReturnToMainHub,
  onGo3DHub,
  onOpenResults,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [biblikGain, setBiblikGain] = useState<number | null>(null);
  const [coinPulse, setCoinPulse] = useState(false);
  const prevBibliksRef = useRef(totalBibliks);

  useEffect(() => {
    const diff = totalBibliks - prevBibliksRef.current;
    if (diff > 0) {
      setBiblikGain(diff);
      setCoinPulse(true);
      const t1 = window.setTimeout(() => setCoinPulse(false), 750);
      const t2 = window.setTimeout(() => setBiblikGain(null), 1550);
      prevBibliksRef.current = totalBibliks;
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
    prevBibliksRef.current = totalBibliks;
  }, [totalBibliks]);

  const activeWorkshopMeta =
    route.view === 'workshop' || route.view === 'showcase'
      ? WORKSHOPS.find((w) => w.id === route.workshop)
      : null;

  const progressPct = Math.round((completedTasks / 12) * 100);
  const showBackToMain = route.view !== 'hub' || hubMode === '3d';
  const handleGoMain = () => {
    if (onReturnToMainHub) {
      onReturnToMainHub();
    } else {
      onNavigate({ view: 'hub' });
    }
    window.setTimeout(() => {
      document.getElementById('hub-top')?.scrollTo({ top: 0, behavior: 'smooth' });
    }, 40);
  };

  return (
    <header className="relative shrink-0 min-h-16 bg-[#101b45] text-white border-b border-[#8da9ff]/25 px-3 sm:px-5 flex items-center justify-between gap-2 z-30 shadow-[0_3px_15px_rgba(0,0,0,.2)]">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Official institutional identities: BGIIK lyre first, SKIBD second. */}
        <button
          type="button"
          onClick={handleGoMain}
          className="flex items-center gap-2 sm:gap-3 text-left group min-h-[50px] rounded-xl hover:bg-white/8 transition-colors px-1 sm:px-2 min-w-0 cursor-pointer"
          title="Вернуться на главную страницу Инфополиса"
        >
          <img
            src={`${import.meta.env.BASE_URL}brand-logos.svg`}
            alt="Лира БГИИК и логотип СКИБД"
            className="w-[75px] h-[45px] sm:w-[98px] sm:h-[54px] xl:w-[106px] xl:h-[58px] shrink-0 object-contain"
          />
          <span className="flex flex-col leading-tight min-w-0 border-l border-cyan-300/50 pl-2 sm:pl-3">
            <span className="font-display font-extrabold text-sm sm:text-base xl:text-lg tracking-tight text-white whitespace-nowrap">
              СКИБД
            </span>
            <span className="hidden min-[460px]:block text-[9px] xl:text-[10px] font-semibold tracking-normal text-indigo-100/85 whitespace-nowrap">
              ИНФОПОЛИС БИД · Интерактивная игра · Кафедра БИД
            </span>
          </span>
        </button>

        {/* Homepage anchors link to existing scrollable sections. */}
        {route.view === 'hub' && hubMode === '2d' && (
          <nav aria-label="Навигация по главной странице" className="hidden xl:flex items-center gap-1 ml-2">
            <button type="button" onClick={() => document.getElementById('hub-top')?.scrollTo({ top: 0, behavior: 'smooth' })} className="px-3 py-2 rounded-full bg-[#4e48b7] hover:bg-[#655fe1] text-xs font-bold whitespace-nowrap">Главная</button>
            <button type="button" onClick={() => document.getElementById('hub-tracks')?.scrollIntoView({ behavior: 'smooth' })} className="px-3 py-2 rounded-full hover:bg-white/10 text-xs whitespace-nowrap">Проф-треки</button>
            {onGo3DHub && <button type="button" onClick={onGo3DHub} className="px-3 py-2 rounded-full hover:bg-white/10 text-xs whitespace-nowrap">3D-тур</button>}
            <button type="button" onClick={() => document.getElementById('hub-programs')?.scrollIntoView({ behavior: 'smooth' })} className="px-3 py-2 rounded-full hover:bg-white/10 text-xs whitespace-nowrap">О кафедре</button>
          </nav>
        )}
        <div className={route.view === 'hub' && hubMode === '2d' ? 'xl:hidden' : ''}>
        {/* 3D-тур button — placed immediately after the brand */}
        {onGo3DHub && (
          route.view === 'hub' && hubMode === '3d' ? (
            <button
              type="button"
              onClick={handleGoMain}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 sm:px-3.5 rounded-xl bg-white/12 hover:bg-white/20 active:scale-[0.98] text-xs sm:text-sm font-display font-extrabold text-white transition-all whitespace-nowrap shrink-0 shadow-xs cursor-pointer border border-white/20"
              title="Перейти в режим 2D-карты"
            >
              <span>← В 2D-карту</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onGo3DHub}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 sm:px-3.5 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#135c75] hover:from-[#0369a1] hover:to-[#0f485c] active:scale-[0.98] text-xs sm:text-sm font-display font-extrabold text-white transition-all whitespace-nowrap shrink-0 shadow-sm cursor-pointer border border-[#7dd3fc]/40"
              title="Открыть интерактивный 3D-тур по залам Инфополиса"
            >
              <Box className="w-4 h-4 shrink-0 text-[#ffd66b]" />
              <span>3D-тур</span>
            </button>
          )
        )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Live Biblik Counter Badge (clickable to open ResultsView) */}
        <button
          type="button"
          onClick={() => onOpenResults?.()}
          title="Открыть страницу результатов, диаграмму и купон на приз"
          className={`relative hidden sm:inline-flex items-center gap-2 min-h-[40px] px-3 rounded-xl border transition-all cursor-pointer ${
            route.view === 'results'
              ? 'bg-[#0284c7]/45 border-[#7dd3fc] shadow-[0_0_16px_rgba(56,189,248,0.4)]'
              : 'bg-white/10 hover:bg-white/18 border-[#7dd3fc]/30'
          }`}
        >
          <BiblikCoin size="sm" pulse={coinPulse} />
          <div className="flex items-baseline gap-1 font-mono-tabular">
            <AnimatedNumber
              value={totalBibliks}
              className="text-sm font-extrabold text-[#7dd3fc]"
            />
            <span className="text-[11px] font-semibold text-white/60">/ 36</span>
          </div>
          <span className="hidden lg:inline text-[11px] font-bold text-white/80 pl-1 border-l border-white/15">
            Итоги
          </span>
          {biblikGain !== null && (
            <span
              key={`gain-${totalBibliks}`}
              className="pointer-events-none absolute -bottom-7 right-1 px-2 py-0.5 rounded-lg bg-[#0284c7] text-white font-mono-tabular text-xs font-extrabold shadow-lg animate-biblik-float"
            >
              +{biblikGain} Б
            </span>
          )}
        </button>

        

        {/* Quick Reset for Computer Lab Turnover */}
        {onResetProgress && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setConfirmReset((v) => !v)}
              title="Начать игру заново для нового участника"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-white/8 hover:bg-white/16 border border-white/15 text-xs font-bold text-white/85 hover:text-white transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#7dd3fc]" />
              <span className="hidden md:inline">Новый игрок</span>
            </button>

            {confirmReset && (
              <div
                className="absolute right-0 top-12 w-64 rounded-2xl bg-white text-[#13294b] p-3.5 shadow-2xl border border-[#13294b]/15 z-50 space-y-2.5 animate-card-in"
                role="dialog"
                aria-label="Сброс прогресса для нового игрока"
              >
                <div className="text-xs font-extrabold leading-snug">
                  Сбросить текущий прогресс и начать для нового участника?
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetProgress();
                    }}
                    className="flex-1 min-h-[34px] px-3 rounded-lg bg-[#c41e2e] hover:bg-[#a91826] text-white text-xs font-extrabold transition-colors"
                  >
                    Сбросить
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[34px] px-3 rounded-lg bg-[#eef2f8] hover:bg-[#dfe7f4] text-[#13294b] text-xs font-bold transition-colors"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Subtle Overall Progress Strip */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/10 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-[#38bdf8] via-[#2dd4bf] to-[#4ade80] transition-all duration-500 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </header>
  );
};
