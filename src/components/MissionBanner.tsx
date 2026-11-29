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
  image?: string;
  imageAlt?: string;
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
  proTip,
  onHint,
}) => {
  const [showProTip, setShowProTip] = useState(false);
  const doneSteps = steps.filter((s) => s.done).length;
  const activeStepIdx = steps.findIndex((s) => !s.done);

  return (
    <section className="rounded-2xl border-2 border-slate-300/90 bg-white text-[#0f172a] shadow-md transition-all overflow-hidden">
      {/* Top Banner Header: Track Badge + Title + Goal + Utilities */}
      <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0 space-y-2">
          {/* Badge & Progress Counter */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span
              className="px-2.5 py-1 rounded-md text-white font-extrabold tracking-wide uppercase text-[11px] shadow-xs"
              style={{ backgroundColor: accentColor }}
            >
              {stepLabel}
            </span>
            <span className="px-2.5 py-1 rounded-md font-mono-tabular font-bold text-xs bg-slate-100 text-slate-700 border border-slate-300">
              Выполнено действий: {doneSteps} из {steps.length}
            </span>
          </div>

          {/* Action Title */}
          <h1 className="font-display font-extrabold text-lg sm:text-xl md:text-2xl leading-snug tracking-tight text-slate-900 text-balance">
            {title}
          </h1>

          {/* Goal / Instruction Prompt */}
          <p className="text-sm sm:text-[15px] font-medium leading-relaxed text-slate-700 max-w-4xl">
            {goal}
          </p>
        </div>

        {/* Buttons: Reference & Hint */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-center">
          {proTip && (
            <button
              type="button"
              onClick={() => setShowProTip((v) => !v)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 border-2 transition-all shadow-xs ${
                showProTip
                  ? 'bg-sky-100 border-sky-400 text-sky-950 font-black ring-2 ring-sky-300/40'
                  : 'bg-sky-50/80 hover:bg-sky-100 border-sky-300 text-sky-900'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0 text-sky-700" />
              <span>Справка: {proTip.term}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onHint}
            className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 border-2 border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 transition-all shadow-xs"
          >
            <HelpCircle className="w-4 h-4 shrink-0 text-slate-600" />
            <span>Подсказка</span>
          </button>
        </div>
      </div>

      {/* Expandable Pro-Term Reference Drawer */}
      {proTip && showProTip && (
        <div className="px-5 py-3.5 border-t-2 border-sky-200 bg-sky-50/90 text-sky-950 text-xs sm:text-sm leading-relaxed flex items-start gap-3 animate-card-in">
          <BookOpen className="w-5 h-5 shrink-0 mt-0.5 text-sky-700" />
          <div>
            <strong className="font-extrabold text-sky-900 uppercase tracking-wider text-[11px] block mb-0.5">
              Справочный материал: {proTip.term}
            </strong>
            <span className="font-medium text-slate-800">{proTip.text}</span>
          </div>
        </div>
      )}

      {/* Visual Checklist Strip: Clear Step Progression (1 -> 2 -> 3) */}
      <div className="px-4 sm:px-5 py-3 border-t-2 border-slate-200 bg-slate-100/70 grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {steps.map((st, idx) => {
          const isCurrent = idx === activeStepIdx;
          return (
            <div
              key={st.text}
              className={`flex items-center gap-2.5 text-xs sm:text-[13px] leading-snug rounded-xl p-2.5 border-2 transition-all ${
                st.done
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-extrabold shadow-xs'
                  : isCurrent
                    ? 'border-[#135c75] bg-white text-slate-900 font-extrabold ring-2 ring-[#135c75]/25 shadow-xs'
                    : 'border-slate-300 bg-white text-slate-700 font-bold'
              }`}
            >
              {/* Number/Check Badge */}
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono-tabular font-extrabold text-xs shrink-0 transition-colors ${
                  st.done
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isCurrent
                      ? 'text-white shadow-xs'
                      : 'bg-slate-200 text-slate-700 font-black'
                }`}
                style={
                  !st.done && isCurrent
                    ? { backgroundColor: accentColor }
                    : undefined
                }
              >
                {st.done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
              </span>

              {/* Step text */}
              <span className={`flex-1 ${st.done ? 'line-through text-emerald-800 opacity-90' : ''}`}>
                {st.text}
              </span>

              {/* Indicator Arrow for active step */}
              {isCurrent && !st.done && (
                <span
                  className="w-2 h-2 rounded-full animate-ping shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
