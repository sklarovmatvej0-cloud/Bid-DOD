import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Gamepad2,
  ArrowRight,
  Layers,
  CheckSquare,
  BookCopy,
  PenTool,
  Users,
  CalendarHeart,
} from 'lucide-react';
import { MASCOT_IMAGE, MAX_BIBLIKS, TOTAL_TASKS } from './tracks';
import { BiblikOutlineBadge, SparkleFourPointIcon } from './Icons';
import { HeroParticles3D } from './HeroParticles3D';

interface HeroSectionProps {
  onStartGame: () => void;
  onOpenPrizes: () => void;
}

export function HeroSection({ onStartGame, onOpenPrizes }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [spinCount, setSpinCount] = useState(0);

  return (
    <section className="relative z-10 mx-auto max-w-[1220px] px-4 pt-4 pb-5 sm:px-6 lg:px-8 lg:pt-6 lg:pb-6">
      <HeroParticles3D reducedMotion={Boolean(prefersReducedMotion)} />
      <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-7">
        {/* LEFT COLUMN: Animated Right-Facing 3D Mascot + Non-Clickable Floating Neon Icons */}
        <div className="relative mx-auto flex w-full max-w-[460px] items-center justify-center lg:col-span-5 lg:max-w-none">
          {/* Pulsing ambient radial halo behind mascot */}
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    opacity: [0.65, 1, 0.65],
                    scale: [0.96, 1.06, 0.96],
                  }
            }
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-x-6 top-8 bottom-6 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.32)_0%,rgba(192,38,211,0.24)_48%,transparent_75%)] blur-2xl"
            aria-hidden="true"
          />

          {/* Holographic ground shimmer synced with mascot levitation */}
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    opacity: [0.45, 0.9, 0.45],
                    scaleX: [0.92, 1.05, 0.92],
                  }
            }
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute bottom-[10%] left-1/2 h-10 w-64 -translate-x-1/2 rounded-full bg-cyan-400/35 blur-xl"
            aria-hidden="true"
          />

          {/* Mascot Container */}
          <div
            className="relative flex aspect-[3/4] w-full max-w-[430px] items-center justify-center sm:aspect-[4/4.7]"
            style={{ perspective: '950px' }}
          >
            {/* Slowly rotating glowing orbit ring behind mascot */}
            <motion.div
              animate={prefersReducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute inset-6 sm:inset-8 rounded-full border border-dashed border-cyan-300/30 shadow-[0_0_32px_rgba(56,189,248,0.16)]"
              aria-hidden="true"
            />

            {/* Lively animated Mascot (3D turn, bounce, playful tilt; click for 360° spin!) */}
            <motion.button
              type="button"
              onClick={() => setSpinCount((c) => c + 1)}
              aria-label="Анимированный маскот Инфополиса БИД"
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      y: [0, -14, -4, -12, 0],
                      rotateZ: [-2.2, 2.4, -1.6, 2.0, -2.2],
                      scale: [1, 1.03, 0.995, 1.025, 1],
                    }
              }
              transition={{
                duration: 4.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.06, y: -12 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              className="h-full w-full cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 rounded-3xl will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : spinCount > 0
                      ? { rotateY: spinCount * 360 }
                      : { rotateY: [-9, 9, -9] }
                }
                transition={
                  spinCount > 0
                    ? { duration: 0.85, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 5.4, repeat: Infinity, ease: 'easeInOut' }
                }
                className="h-full w-full will-change-transform"
              >
                <img
                  src={MASCOT_IMAGE}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  alt="Маскот игры Инфополис БИД — весёлый персонаж в наушниках с буквой Б, красном худи БИД и с книгой в руках"
                  referrerPolicy="no-referrer"
                  className="mascot-blend h-full w-full object-contain drop-shadow-[0_14px_38px_rgba(34,211,238,0.32)] select-none"
                />
              </motion.div>
            </motion.button>

            {/* Decorative Non-Clickable Floating Neon Tile 1: Top-Left (Cyan Books) */}
            <div
              aria-hidden="true"
              style={{ ['--tile-rot' as string]: '-12deg', animationDelay: '0s' }}
              className="animate-float-tile pointer-events-none select-none absolute left-2 top-[7%] sm:left-3 flex h-[68px] w-[68px] sm:h-[78px] sm:w-[78px] items-center justify-center rounded-[20px] border-2 border-cyan-300/90 bg-gradient-to-br from-sky-400/90 via-blue-500/85 to-indigo-600/90 shadow-[0_0_26px_rgba(56,189,248,0.75),inset_0_1px_4px_rgba(255,255,255,0.65)]"
            >
              <BookCopy className="h-8 w-8 sm:h-9 sm:w-9 text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.5)]" />
            </div>

            {/* Decorative Non-Clickable Floating Neon Tile 2: Top-Right (Purple Pen) */}
            <div
              aria-hidden="true"
              style={{ ['--tile-rot' as string]: '13deg', animationDelay: '0.8s' }}
              className="animate-float-tile pointer-events-none select-none absolute right-2 top-[6%] sm:right-3 flex h-[68px] w-[68px] sm:h-[78px] sm:w-[78px] items-center justify-center rounded-[20px] border-2 border-fuchsia-300/90 bg-gradient-to-br from-fuchsia-500/90 via-purple-600/85 to-indigo-700/90 shadow-[0_0_26px_rgba(217,70,239,0.75),inset_0_1px_4px_rgba(255,255,255,0.65)]"
            >
              <PenTool className="h-8 w-8 sm:h-9 sm:w-9 text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.5)]" />
            </div>

            {/* Decorative Non-Clickable Floating Neon Tile 3: Bottom-Left (Emerald Users) */}
            <div
              aria-hidden="true"
              style={{ ['--tile-rot' as string]: '-11deg', animationDelay: '1.4s' }}
              className="animate-float-tile pointer-events-none select-none absolute left-2 bottom-[22%] sm:left-3 flex h-[68px] w-[68px] sm:h-[78px] sm:w-[78px] items-center justify-center rounded-[20px] border-2 border-emerald-300/90 bg-gradient-to-br from-emerald-400/90 via-teal-500/85 to-emerald-700/90 shadow-[0_0_26px_rgba(52,211,153,0.75),inset_0_1px_4px_rgba(255,255,255,0.65)]"
            >
              <Users className="h-8 w-8 sm:h-9 sm:w-9 text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.5)]" />
            </div>

            {/* Decorative Non-Clickable Floating Neon Tile 4: Bottom-Right (Coral Calendar) */}
            <div
              aria-hidden="true"
              style={{ ['--tile-rot' as string]: '12deg', animationDelay: '2s' }}
              className="animate-float-tile pointer-events-none select-none absolute right-2 bottom-[22%] sm:right-3 flex h-[68px] w-[68px] sm:h-[78px] sm:w-[78px] items-center justify-center rounded-[20px] border-2 border-rose-300/90 bg-gradient-to-br from-pink-500/90 via-rose-500/85 to-orange-500/85 shadow-[0_0_26px_rgba(244,63,94,0.75),inset_0_1px_4px_rgba(255,255,255,0.65)]"
            >
              <CalendarHeart className="h-8 w-8 sm:h-9 sm:w-9 text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.5)]" />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Neon Hero Info Card + 3 Stat Boxes */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {/* Hero Glass Neon Card */}
          <div className="neon-hero-card rounded-[28px] p-6 sm:p-8 lg:p-9 backdrop-blur-xl">
            {/* Department Kicker */}
            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.09em] text-sky-200/95">
              <SparkleFourPointIcon className="h-4 w-4 shrink-0 text-cyan-300" />
              <span>КАФЕДРА БИБЛИОТЕЧНО-ИНФОРМАЦИОННОЙ ДЕЯТЕЛЬНОСТИ</span>
            </div>

            {/* Hero Main Display Title */}
            <h1 className="mt-2.5 font-[var(--font-display)] text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[56px]">
              Инфополис{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-400 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(56,189,248,0.45)]">
                БИД
              </span>
            </h1>

            {/* Pink/Magenta Gradient Tagline Banner */}
            <div className="mt-4 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500/90 px-5 py-3 shadow-[0_8px_28px_rgba(236,72,153,0.4)] ring-1 ring-pink-200/40">
              <p className="text-[15px] sm:text-[17px] font-bold leading-snug text-white">
                Информация управляет миром. А кто управляет информацией?
              </p>
            </div>

            {/* Welcome Description */}
            <div className="mt-5 space-y-2 text-[15px] sm:text-[16px] leading-[1.65] text-indigo-100/90">
              <p className="font-bold text-white">
                Добро пожаловать в «Инфополис БИД»!
              </p>
              <p className="text-justify">
                Здесь тебя ждёт знакомство с тремя направлениями подготовки кафедры:
                библиотечно-информационной деятельностью, издательским делом и креативным менеджментом.
                Попробуй себя в разных профессиональных ролях и узнай, что скрывается за каждой!
              </p>
            </div>

            {/* Primary CTA Button */}
            <div className="mt-7 flex justify-center sm:justify-start">
              <button
                type="button"
                onClick={onStartGame}
                className="group relative inline-flex w-full sm:w-auto sm:min-w-[320px] items-center justify-center gap-3 rounded-full bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 px-8 py-4 text-lg font-extrabold text-white shadow-[0_0_32px_rgba(236,72,153,0.65),inset_0_1px_1px_rgba(255,255,255,0.55)] ring-1 ring-pink-200/60 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_42px_rgba(236,72,153,0.85)] active:translate-y-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <Gamepad2 className="h-6 w-6 shrink-0" />
                <span>Начать игру</span>
                <ArrowRight className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          {/* 3 Stat Tiles Row beneath Hero Card */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="neon-stat-card flex items-center gap-2.5 sm:gap-3.5 rounded-2xl px-3.5 py-3.5 sm:px-5 sm:py-4 backdrop-blur-md">
              <Layers className="h-6 w-6 sm:h-7 sm:w-7 shrink-0 text-indigo-100" />
              <div className="min-w-0 leading-tight">
                <div className="font-[var(--font-display)] text-xl sm:text-2xl font-black tabular-nums text-white">
                  3
                </div>
                <div className="truncate text-[11px] sm:text-xs font-medium text-indigo-200/85">проф-трека</div>
              </div>
            </div>

            <div className="neon-stat-card flex items-center gap-2.5 sm:gap-3.5 rounded-2xl px-3.5 py-3.5 sm:px-5 sm:py-4 backdrop-blur-md">
              <CheckSquare className="h-6 w-6 sm:h-7 sm:w-7 shrink-0 text-indigo-100" />
              <div className="min-w-0 leading-tight">
                <div className="font-[var(--font-display)] text-xl sm:text-2xl font-black tabular-nums text-white">
                  {TOTAL_TASKS}
                </div>
                <div className="truncate text-[11px] sm:text-xs font-medium text-indigo-200/85">заданий</div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenPrizes}
              className="neon-stat-card flex items-center gap-2.5 sm:gap-3.5 rounded-2xl px-3.5 py-3.5 sm:px-5 sm:py-4 text-left backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <BiblikOutlineBadge className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
              <div className="min-w-0 leading-tight">
                <div className="font-[var(--font-display)] text-xl sm:text-2xl font-black tabular-nums text-white">
                  {MAX_BIBLIKS}
                </div>
                <div className="truncate text-[11px] sm:text-xs font-medium text-indigo-200/85">макс. библиков</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
