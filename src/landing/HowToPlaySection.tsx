import React from 'react';
import { Gamepad2, Gift, ChevronsRight } from 'lucide-react';
import { TargetCursorIcon, CoinsStackIcon } from './Icons';

interface HowToPlaySectionProps {
  onScrollToTracks: () => void;
  onOpenPrizes: () => void;
}

export function HowToPlaySection({ onScrollToTracks, onOpenPrizes }: HowToPlaySectionProps) {
  return (
    <section className="relative z-10 mx-auto max-w-[1220px] px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
      {/* Section Heading with Glowing Side Lines */}
      <div className="flex items-center justify-center gap-4 sm:gap-6">
        <span
          className="hidden h-[2px] w-20 sm:block md:w-36 rounded-full bg-gradient-to-r from-transparent via-fuchsia-500/80 to-pink-300 shadow-[0_0_12px_rgba(232,121,249,0.8)]"
          aria-hidden="true"
        />
        <div className="flex items-center gap-3">
          <Gamepad2 className="h-8 w-8 sm:h-9 sm:w-9 text-fuchsia-400 drop-shadow-[0_0_16px_rgba(232,121,249,0.85)]" />
          <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Как играть?
          </h2>
        </div>
        <span
          className="hidden h-[2px] w-20 sm:block md:w-36 rounded-full bg-gradient-to-l from-transparent via-cyan-500/80 to-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
          aria-hidden="true"
        />
      </div>

      {/* 3 Step Cards + Double Chevron Connectors */}
      <div className="mt-5 flex flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-3">
        {/* Step 1 */}
        <button
          type="button"
          onClick={onScrollToTracks}
          className="neon-step-card group flex-1 rounded-[22px] p-5 sm:p-6 text-left backdrop-blur-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_0_28px_rgba(168,85,247,0.45)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-700 shadow-[0_0_22px_rgba(139,92,246,0.65)] ring-1 ring-purple-300/50">
              <TargetCursorIcon className="h-9 w-9" />
            </div>
            <div>
              <h3 className="font-[var(--font-display)] text-[17px] font-extrabold leading-snug text-white">
                1. Пройди три проф-трека
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-indigo-100/85 text-justify">
                Выполни задания всех трёх направлений, чтобы пройти игру до конца.
              </p>
            </div>
          </div>
        </button>

        {/* Connector 1 */}
        <div className="hidden lg:flex shrink-0 items-center justify-center text-fuchsia-400/90" aria-hidden="true">
          <ChevronsRight className="h-7 w-7 drop-shadow-[0_0_12px_rgba(232,121,249,0.85)]" />
        </div>

        {/* Step 2 */}
        <button
          type="button"
          onClick={onScrollToTracks}
          className="neon-step-card group flex-1 rounded-[22px] p-5 sm:p-6 text-left backdrop-blur-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_0_28px_rgba(245,158,11,0.38)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/25 via-orange-500/20 to-indigo-900/60 shadow-[0_0_22px_rgba(251,191,36,0.4)] ring-1 ring-amber-300/45">
              <CoinsStackIcon className="h-10 w-10" />
            </div>
            <div>
              <h3 className="font-[var(--font-display)] text-[17px] font-extrabold leading-snug text-white">
                2. Зарабатывай библики
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-indigo-100/85 text-justify">
                За выполнение заданий получай библики. Чем меньше ошибок и подсказок, тем больше награда.
              </p>
            </div>
          </div>
        </button>

        {/* Connector 2 */}
        <div className="hidden lg:flex shrink-0 items-center justify-center text-fuchsia-400/90" aria-hidden="true">
          <ChevronsRight className="h-7 w-7 drop-shadow-[0_0_12px_rgba(232,121,249,0.85)]" />
        </div>

        {/* Step 3 */}
        <button
          type="button"
          onClick={onOpenPrizes}
          className="neon-step-card group flex-1 rounded-[22px] p-5 sm:p-6 text-left backdrop-blur-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_0_28px_rgba(244,63,94,0.45)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 via-pink-600 to-fuchsia-700 shadow-[0_0_22px_rgba(244,63,94,0.65)] ring-1 ring-pink-300/50">
              <Gift className="h-7 w-7 text-white" />
            </div>
            <div>
              <h3 className="font-[var(--font-display)] text-[17px] font-extrabold leading-snug text-white">
                3. Обменивай на призы
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-indigo-100/85 text-justify">
                После прохождения всех заданий обменяй заработанные библики на призы на площадке кафедры БИД.
              </p>
            </div>
          </div>
        </button>
      </div>
    </section>
  );
}
