import React from 'react';
import { Layers, ArrowRight, CheckCircle2 } from 'lucide-react';
import { TRACKS, type TrackDefinition, type TrackId } from './tracks';
import { ShieldStarBadgeIcon } from './Icons';

interface TracksSectionProps {
  trackScores: Record<TrackId, number>;
  completedCounts: Record<TrackId, number>;
  onSelectTrack: (trackId: TrackId) => void;
}

const THEME_STYLES: Record<
  TrackDefinition['theme'],
  {
    cardClass: string;
    bodyGradient: string;
    imageFade: string;
    badgeBg: string;
    buttonBg: string;
    glowBar: string;
  }
> = {
  blue: {
    cardClass: 'track-card-blue bg-[#081d5c]',
    bodyGradient: 'from-[#0b2e8a] via-[#092169] to-[#081748]',
    imageFade: 'from-[#0b2e8a] via-[#0b2e8a]/60 to-transparent',
    badgeBg: 'bg-gradient-to-r from-sky-400 to-blue-600 shadow-[0_4px_18px_rgba(56,189,248,0.6)]',
    buttonBg:
      'bg-gradient-to-r from-sky-400 via-cyan-400 to-blue-500 shadow-[0_0_24px_rgba(56,189,248,0.65)] hover:shadow-[0_0_34px_rgba(56,189,248,0.9)]',
    glowBar: 'via-cyan-300',
  },
  magenta: {
    cardClass: 'track-card-magenta bg-[#350d60]',
    bodyGradient: 'from-[#6b1593] via-[#4b1073] to-[#2e0a52]',
    imageFade: 'from-[#6b1593] via-[#6b1593]/60 to-transparent',
    badgeBg: 'bg-gradient-to-r from-violet-500 to-fuchsia-600 shadow-[0_4px_18px_rgba(217,70,239,0.6)]',
    buttonBg:
      'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 shadow-[0_0_24px_rgba(232,121,249,0.65)] hover:shadow-[0_0_34px_rgba(232,121,249,0.9)]',
    glowBar: 'via-fuchsia-300',
  },
  emerald: {
    cardClass: 'track-card-emerald bg-[#053528]',
    bodyGradient: 'from-[#06633d] via-[#054a2f] to-[#043022]',
    imageFade: 'from-[#06633d] via-[#06633d]/60 to-transparent',
    badgeBg: 'bg-gradient-to-r from-emerald-400 to-teal-600 shadow-[0_4px_18px_rgba(52,211,153,0.6)]',
    buttonBg:
      'bg-gradient-to-r from-emerald-400 via-green-400 to-teal-500 shadow-[0_0_24px_rgba(52,211,153,0.65)] hover:shadow-[0_0_34px_rgba(52,211,153,0.9)]',
    glowBar: 'via-emerald-300',
  },
};

export function TracksSection({ trackScores, completedCounts, onSelectTrack }: TracksSectionProps) {
  return (
    <section id="hub-tracks" className="relative z-10 mx-auto max-w-[1220px] px-4 pt-4 pb-9 sm:px-6 lg:px-8 lg:pt-5 lg:pb-12">
      {/* Section Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center gap-3">
          <Layers className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 text-white drop-shadow-[0_0_14px_rgba(255,255,255,0.45)]" />
          <h2 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[34px]">
            Три проф-трека Инфополиса БИД
          </h2>
        </div>
        <p className="mx-auto mt-2.5 max-w-2xl text-sm sm:text-base font-medium text-indigo-100/85">
          Проходи треки в любом порядке. Для получения призов выполни все 12 заданий.
        </p>
      </div>

      {/* 3 Vertical Track Cards Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
        {TRACKS.map((track) => {
          const style = THEME_STYLES[track.theme];
          const score = trackScores[track.id] || 0;
          const doneCount = completedCounts[track.id] || 0;
          const isStarted = doneCount > 0;
          const isCompleted = doneCount >= 4;

          return (
            <article
              key={track.id}
              className={`group relative flex flex-col overflow-hidden rounded-[26px] transition-transform duration-200 hover:-translate-y-1.5 ${style.cardClass}`}
            >
              {/* Top Illustration Area */}
              <div className="relative h-[230px] sm:h-[248px] w-full overflow-hidden">
                <img
                  src={track.image}
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Top-Left Track Number Badge */}
                <div
                  className={`absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold tracking-wide text-white ring-1 ring-white/35 ${style.badgeBg}`}
                >
                  <ShieldStarBadgeIcon className="h-4 w-4 shrink-0" />
                  <span>{track.badge}</span>
                </div>

                {/* Optional Progress Pill (only shown once player has started this track) */}
                {isStarted && (
                  <div className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#0b0a33]/85 px-3 py-1 text-xs font-bold tabular-nums text-white backdrop-blur-md">
                    {isCompleted && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />}
                    <span>
                      {score} / {track.maxPoints} Б
                    </span>
                  </div>
                )}

                {/* Luminous bottom edge fade into colored card body */}
                <div
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t ${style.imageFade}`}
                  aria-hidden="true"
                />
                <div
                  className={`pointer-events-none absolute inset-x-6 bottom-0 h-[2px] bg-gradient-to-r from-transparent ${style.glowBar} to-transparent opacity-80`}
                  aria-hidden="true"
                />
              </div>

              {/* Card Body */}
              <div className={`flex flex-1 flex-col justify-between bg-gradient-to-b ${style.bodyGradient} px-6 pt-4 pb-6`}>
                <div>
                  <h3 className="font-[var(--font-display)] text-[21px] sm:text-[22px] font-extrabold leading-[1.2] text-white">
                    {track.title}
                  </h3>
                  <p className="mt-3 text-[14px] sm:text-[14.5px] leading-[1.6] text-white/85 text-justify">
                    {track.description}
                  </p>
                </div>

                {/* Bottom CTA Button */}
                <div className="mt-6 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectTrack(track.id)}
                    className={`flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-extrabold text-white ring-1 ring-white/45 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${style.buttonBg}`}
                  >
                    <span>{isCompleted ? 'Повторить трек' : isStarted ? 'Продолжить трек' : 'Перейти к треку'}</span>
                    <ArrowRight className="h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
