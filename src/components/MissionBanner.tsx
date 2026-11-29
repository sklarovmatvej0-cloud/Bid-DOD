import React, { useState } from 'react';
import { BookOpen, CheckCircle2, HelpCircle } from 'lucide-react';

export interface MissionStep {
  text: string;
  done: boolean;
}

export interface MissionProTip {
  term: string;
  text: string;
}

interface MissionBannerProps {
  image: string;
  imageAlt: string;
  stepLabel: string;
  title: string;
  goal: string;
  steps: MissionStep[];
  resultPreview?: string;
  accentColor: string;
  dark?: boolean;
  proTip?: MissionProTip;
  onHint: () => void;
}

export const MissionBanner: React.FC<MissionBannerProps> = ({
  stepLabel,
  title,
  goal,
  steps,
  accentColor,
  dark = false,
  proTip,
  onHint,
}) => {
  const [showProTip, setShowProTip] = useState(false);
  const doneSteps = steps.filter((s) => s.done).length;
  const activeStepIdx = steps.findIndex((s) => !s.done);

  return (
    <section
      className={`rounded-xl border transition-colors ${
        dark
          ? 'bg-[#0f2238] border-white/12 text-white'
          : 'bg-white border-slate-200/90 text-[#13294b]'
      }`}
    >
      {/* Compact Top Row: Title + Unboxed Metadata + Functional Utility Actions */}
      <div className="px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div
            className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium ${
              dark ? 'text-sky-300/85' : 'text-slate-500'
            }`}
          >
            <span style={{ color: dark ? '#7dd3fc' : accentColor }} className="font-semibold">
              {stepLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              Выполнено {doneSteps} из {steps.length}
            </span>
          </div>
          <h1 className="font-display font-bold text-base sm:text-lg leading-snug text-balance">
            {title}
          </h1>
          <p
            className={`text-xs sm:text-[13px] leading-relaxed max-w-4xl ${
              dark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {goal}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
          {proTip && (
            <button
              type="button"
              onClick={() => setShowProTip((v) => !v)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 ${
                showProTip
                  ? dark
                    ? 'bg-amber-400/20 border-amber-300/40 text-amber-200'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                  : dark
                    ? 'bg-white/6 hover:bg-white/12 border-white/12 text-slate-200'
                    : 'bg-[#fbf9f5] hover:bg-amber-50/70 border-stone-200 text-stone-700'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Справка: {proTip.term}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onHint}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 ${
              dark
                ? 'bg-white/6 hover:bg-white/12 border-white/12 text-sky-200'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-[#13294b]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Подсказка</span>
          </button>
        </div>
      </div>

      {/* Expandable Pro-Term Reference Drawer */}
      {proTip && showProTip && (
        <div
          className={`px-4 py-2.5 border-t text-xs leading-relaxed flex items-start gap-2.5 ${
            dark
              ? 'bg-amber-500/10 border-white/10 text-amber-100'
              : 'bg-[#fbf8f0] border-stone-200 text-stone-800'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0 mt-0.5 opacity-80" />
          <div>
            <span className="font-bold">{proTip.term}. </span>
            <span>{proTip.text}</span>
          </div>
        </div>
      )}

      {/* Compact Single-Row Action Checklist Strip */}
      <div
        className={`px-4 py-2.5 border-t grid grid-cols-1 md:grid-cols-3 gap-2 ${
          dark ? 'border-white/10 bg-black/15' : 'border-slate-100 bg-[#f8fafc]'
        }`}
      >
        {steps.map((st, idx) => {
          const isCurrent = idx === activeStepIdx;
          return (
            <div
              key={st.text}
              className={`flex items-start gap-2 text-xs leading-snug rounded-lg px-2.5 py-1.5 transition-colors ${
                st.done
                  ? dark
                    ? 'text-emerald-300 bg-emerald-500/10'
                    : 'text-emerald-800 bg-emerald-50/80'
                  : isCurrent
                    ? dark
                      ? 'text-white bg-white/8 font-medium'
                      : 'text-[#13294b] bg-white border border-slate-200/90 font-medium'
                    : dark
                      ? 'text-slate-400'
                      : 'text-slate-500'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center font-mono-tabular font-bold text-[11px] shrink-0 mt-0.5 ${
                  st.done
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                      ? 'text-white'
                      : dark
                        ? 'bg-white/10 text-slate-300'
                        : 'bg-slate-200 text-slate-600'
                }`}
                style={
                  !st.done && isCurrent
                    ? { backgroundColor: dark ? '#0284c7' : accentColor }
                    : undefined
                }
              >
                {st.done ? <CheckCircle2 className="w-3 h-3" /> : idx + 1}
              </span>
              <span className={st.done ? 'line-through opacity-80' : ''}>{st.text}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
