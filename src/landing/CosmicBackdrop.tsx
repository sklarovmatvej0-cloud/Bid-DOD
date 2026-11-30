import React from 'react';

export function CosmicBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Deep midnight cosmic navy base */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_50%_0%,#161458_0%,#0b0a33_46%,#06051e_100%)]" />

      {/* Top-left electric blue & magenta glow behind mascot */}
      <div className="absolute -left-24 top-12 h-[540px] w-[540px] rounded-full bg-blue-600/20 blur-[130px]" />
      <div className="absolute left-[14%] top-[240px] h-[380px] w-[380px] rounded-full bg-fuchsia-600/20 blur-[120px]" />

      {/* Top-right cyan glow behind hero card */}
      <div className="absolute -right-24 top-20 h-[480px] w-[480px] rounded-full bg-cyan-500/16 blur-[130px]" />

      {/* Mid-page vibrant magenta / purple aura */}
      <div className="absolute left-1/2 top-[620px] h-[360px] w-[900px] -translate-x-1/2 rounded-full bg-indigo-600/16 blur-[140px]" />

      {/* Bottom emerald + magenta track glows */}
      <div className="absolute -left-20 bottom-20 h-[420px] w-[420px] rounded-full bg-blue-600/18 blur-[130px]" />
      <div className="absolute left-1/2 bottom-10 h-[380px] w-[420px] -translate-x-1/2 rounded-full bg-fuchsia-600/16 blur-[130px]" />
      <div className="absolute -right-20 bottom-20 h-[420px] w-[420px] rounded-full bg-emerald-500/15 blur-[130px]" />

      {/* Sweeping neon light ribbons matching the mockup */}
      <svg
        viewBox="0 0 1440 1800"
        fill="none"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-75"
      >
        <defs>
          <linearGradient id="ribbonHero" x1="0" y1="0" x2="1440" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="22%" stopColor="#A855F7" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#E879F9" stopOpacity="0.7" />
            <stop offset="80%" stopColor="#38BDF8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ribbonMid" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
            <stop offset="25%" stopColor="#3B82F6" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#D946EF" stopOpacity="0.65" />
            <stop offset="85%" stopColor="#38BDF8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ribbonBottom" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C026D3" stopOpacity="0" />
            <stop offset="30%" stopColor="#8B5CF6" stopOpacity="0.55" />
            <stop offset="65%" stopColor="#22D3EE" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </linearGradient>
          <filter id="neonBlur" x="-10%" y="-40%" width="120%" height="180%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {/* Ribbon 1 — below hero */}
        <path
          d="M-60 560 C 260 440, 560 660, 940 530 C 1180 450, 1340 490, 1500 545"
          stroke="url(#ribbonHero)"
          strokeWidth="6"
          filter="url(#neonBlur)"
        />
        <path
          d="M-60 560 C 260 440, 560 660, 940 530 C 1180 450, 1340 490, 1500 545"
          stroke="url(#ribbonHero)"
          strokeWidth="2"
        />

        {/* Ribbon 2 — between How to Play and Tracks */}
        <path
          d="M-60 935 C 320 820, 660 970, 1020 885 C 1220 838, 1360 885, 1500 945"
          stroke="url(#ribbonMid)"
          strokeWidth="7"
          filter="url(#neonBlur)"
        />
        <path
          d="M-60 935 C 320 820, 660 970, 1020 885 C 1220 838, 1360 885, 1500 945"
          stroke="url(#ribbonMid)"
          strokeWidth="2"
        />

        {/* Ribbon 3 — bottom sweeping wave */}
        <path
          d="M-60 1660 C 310 1545, 720 1730, 1110 1615 C 1280 1565, 1390 1595, 1500 1640"
          stroke="url(#ribbonBottom)"
          strokeWidth="8"
          filter="url(#neonBlur)"
        />
        <path
          d="M-60 1660 C 310 1545, 720 1730, 1110 1615 C 1280 1565, 1390 1595, 1500 1640"
          stroke="url(#ribbonBottom)"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
