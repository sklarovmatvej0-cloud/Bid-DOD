import React from 'react';

export function BiblikCoinIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <circle cx="14" cy="14" r="12.5" fill="url(#biblikCoinGrad)" stroke="#FFFFFF" strokeWidth="1.5" />
      <text
        x="14"
        y="19.2"
        textAnchor="middle"
        fill="#0D103D"
        fontFamily="Montserrat, sans-serif"
        fontWeight="900"
        fontSize="14.5"
      >
        Б
      </text>
      <defs>
        <linearGradient id="biblikCoinGrad" x1="3" y1="2" x2="25" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DBEAFE" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function BiblikOutlineBadge({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" stroke="#E2E8F0" strokeWidth="2.2" />
      <text
        x="16"
        y="21.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Montserrat, sans-serif"
        fontWeight="800"
        fontSize="16"
      >
        Б
      </text>
    </svg>
  );
}

export function OpenBookMarkIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 7.5C11.8 5.9 8.6 5.4 5.5 6.2C4.9 6.35 4.5 6.9 4.5 7.5V19.6C4.5 20.35 5.2 20.9 5.95 20.75C8.8 20.15 11.75 20.6 14 22.1C16.25 20.6 19.2 20.15 22.05 20.75C22.8 20.9 23.5 20.35 23.5 19.6V7.5C23.5 6.9 23.1 6.35 22.5 6.2C19.4 5.4 16.2 5.9 14 7.5Z"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 7.5V22.1" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function SparkleFourPointIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M10 1.5L12.1 7.9L18.5 10L12.1 12.1L10 18.5L7.9 12.1L1.5 10L7.9 7.9L10 1.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TargetCursorIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="16.5" cy="17" r="11.5" stroke="#E0F2FE" strokeWidth="2.4" />
      <circle cx="16.5" cy="17" r="7" stroke="#A5F3FC" strokeWidth="2.4" />
      <circle cx="16.5" cy="17" r="2.6" fill="#FFFFFF" />
      <path
        d="M19.5 19.5L29.5 23.2L24.8 25.1L23.1 29.8L19.5 19.5Z"
        fill="#FFFFFF"
        stroke="#4C1D95"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CoinsStackIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 38 36" fill="none" className={className} aria-hidden="true">
      {/* Left stack */}
      <ellipse cx="13" cy="26.5" rx="8" ry="3.2" fill="#D97706" stroke="#FEF08A" strokeWidth="1.2" />
      <ellipse cx="13" cy="22.5" rx="8" ry="3.2" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.2" />
      <ellipse cx="13" cy="18.5" rx="8" ry="3.2" fill="#FBBF24" stroke="#FEF9C3" strokeWidth="1.2" />
      {/* Right taller stack */}
      <ellipse cx="25" cy="24.5" rx="8" ry="3.2" fill="#D97706" stroke="#FEF08A" strokeWidth="1.2" />
      <ellipse cx="25" cy="20.5" rx="8" ry="3.2" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.2" />
      <ellipse cx="25" cy="16.5" rx="8" ry="3.2" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.2" />
      <ellipse cx="25" cy="12.5" rx="8" ry="3.2" fill="#FDE047" stroke="#FFFFFF" strokeWidth="1.2" />
    </svg>
  );
}

export function ShieldStarBadgeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M10 2.2L16.4 5.2V10.1C16.4 13.9 13.7 16.9 10 18.1C6.3 16.9 3.6 13.9 3.6 10.1V5.2L10 2.2Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="9.8" r="2.2" fill="currentColor" />
    </svg>
  );
}
