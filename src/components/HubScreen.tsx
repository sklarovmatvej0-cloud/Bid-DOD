import React, { useEffect, useState } from 'react';
import { HeroSection } from '../landing/HeroSection';
import { HowToPlaySection } from '../landing/HowToPlaySection';
import { TracksSection } from '../landing/TracksSection';
import { CosmicBackdrop } from '../landing/CosmicBackdrop';
import '../landing/landing.css';
import {
  ArrowRight,
  ArrowUp,
  Award,
  Gamepad2,
  Gift,
  Layers3,
  BookOpen,
  Box,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  FlaskConical,
  GraduationCap,
  MapPin,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { MEDIA } from '../game/assets';
import {
  DEPARTMENT_PROGRAMS,
  DEPARTMENT_RESEARCH_HIGHLIGHTS,
  WORKSHOPS,
} from '../game/knigogradData';
import { KnigogradSave, ScreenRoute, WorkshopId } from '../game/knigogradTypes';
import { BiblikCoin } from './TopBar';

interface HubScreenProps {
  save: KnigogradSave;
  totalBibliks: number;
  completedTasks: number;
  onNavigate: (route: ScreenRoute) => void;
  onSwitchTo3D?: () => void;
}

const WORKSHOP_CARDS: Record<WorkshopId, { img: string; summary: string }> = {
  1: { img: MEDIA.sceneLibraryDesk, summary: 'Попробуй себя в роли библиотечного специалиста: поработай с книжным фондом, электронным каталогом и создай виртуальную книжную выставку.' },
  2: { img: MEDIA.sceneEditorDesk, summary: 'Загляни за кулисы издательского дела! Почувствуй себя частью редакционной команды и узнай, что стоит за созданием книг, журналов и других изданий.' },
  3: { img: MEDIA.sceneSmmFestival, summary: 'Креативные идеи и необычные форматы! Узнай, как устроена творческая и организационная работа в современной библиотеке, и попробуй себя в роли креативного менеджера.' },
};

export const HubScreen: React.FC<HubScreenProps> = ({
  save,
  totalBibliks,
  completedTasks,
  onNavigate,
  onSwitchTo3D,
}) => {
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [activeProgramTab, setActiveProgramTab] = useState<'learn' | 'career' | 'admission'>('learn');
  const [showScrollTop, setShowScrollTop] = useState(false);

  const selectedProgram = DEPARTMENT_PROGRAMS.find((p) => p.id === selectedProgramId) ?? null;

  useEffect(() => {
    if (!selectedProgramId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProgramId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProgramId]);

  const getTasksProgress = (wId: WorkshopId) => {
    if (wId === 1) return save.w1;
    if (wId === 2) return save.w2;
    return save.w3;
  };

  const getNextTaskIdx = (wId: WorkshopId): number => {
    const arr = getTasksProgress(wId);
    const idx = arr.findIndex((t) => !t.completed);
    return idx === -1 ? 0 : idx;
  };


  return (
    <div
      id="hub-top"
      onScroll={(e) => setShowScrollTop(e.currentTarget.scrollTop > 320)}
      className="relative isolate h-full overflow-y-auto desk-scroll bg-[#080726] text-white"
    ><CosmicBackdrop />
      <div className="relative z-10 w-full animate-card-in">
        <div className="relative z-10">
          <HeroSection onStartGame={onSwitchTo3D ?? (() => onNavigate({ view: 'workshop', workshop: 1, task: getNextTaskIdx(1) }))} onOpenPrizes={() => document.getElementById('hub-tracks')?.scrollIntoView({ behavior: 'smooth' })} />
          <HowToPlaySection onScrollToTracks={() => document.getElementById('hub-tracks')?.scrollIntoView({ behavior: 'smooth' })} onOpenPrizes={() => document.getElementById('hub-tracks')?.scrollIntoView({ behavior: 'smooth' })} />
          <TracksSection
            trackScores={{ library: save.w1.reduce((a,t)=>a+t.bibliks,0), publishing: save.w2.reduce((a,t)=>a+t.bibliks,0), management: save.w3.reduce((a,t)=>a+t.bibliks,0) }}
            completedCounts={{ library: save.w1.filter(t=>t.completed).length, publishing: save.w2.filter(t=>t.completed).length, management: save.w3.filter(t=>t.completed).length }}
            onSelectTrack={(track) => { const wId: WorkshopId = track === 'library' ? 1 : track === 'publishing' ? 2 : 3; onNavigate({ view: 'workshop', workshop: wId, task: getNextTaskIdx(wId) }); }}
          />
        </div>


        <section id="hub-programs" className="bid-education relative z-10 mx-auto w-full max-w-[1220px] px-4 pb-14 pt-9 sm:px-6 lg:px-8 scroll-mt-20">
          <h2 className="bid-education-title font-display">Направления подготовки кафедры библиотечно-информационной деятельности</h2>
          <div className="bid-education-sections">
            {([
              {key:'spo',label:'Среднее профессиональное образование',Icon:BookOpen,items:DEPARTMENT_PROGRAMS.filter(item=>item.id==='spo-bid')},
              {key:'bachelor',label:'Бакалавриат',Icon:GraduationCap,items:DEPARTMENT_PROGRAMS.filter(item=>['bak-bid-base','bak-bid','bak-pub'].includes(item.id))},
              {key:'master',label:'Магистратура',Icon:Compass,items:DEPARTMENT_PROGRAMS.filter(item=>item.id==='mag-bid')},
              {key:'asp',label:'Аспирантура',Icon:FlaskConical,items:DEPARTMENT_PROGRAMS.filter(item=>item.id==='asp-bid')},
            ] as const).map(level=>{
              const LevelIcon=level.Icon;
              return <div key={level.key} className={`bid-education-level bid-education-level--${level.key}`}>
                <div className="bid-education-level-heading">
                  <LevelIcon className="h-[21px] w-[21px] shrink-0" />
                  <h3>{level.label}</h3>
                </div>
                <div className="bid-education-programs">
                  {level.items.map(program=>{
                    const expanded=selectedProgramId===program.id;
                    const name=program.id==='bak-bid'?'Креативный менеджмент в библиотечно-информационной деятельности':program.title;
                    return <div key={program.id} className={`bid-education-row ${expanded?'is-expanded':''}`}>
                      <button
                        type="button"
                        className="bid-education-select"
                        aria-expanded={expanded}
                        onClick={()=>{
                          setActiveProgramTab('learn');
                          setSelectedProgramId(program.id);
                        }}
                      >
                        <span className="bid-education-program-copy flex-1 min-w-0">
                          <span className="bid-education-program-code">{program.code}</span>
                          <span className="bid-education-program-name">{name}</span>
                          {program.isNew && <span className="bid-education-new-profile">Новый профиль</span>}
                        </span>
                        <span className="bid-education-toggle"><ArrowRight className="h-[18px] w-[18px]" /></span>
                      </button>
                    </div>;
                  })}
                </div>
              </div>;
            })}
          </div>
          {/* Distinct editorial science section: varied layouts, readable dark-on-light text. */}
          <section aria-labelledby="bid-research-title" className="bid-academy-research mt-9 overflow-hidden rounded-[28px]">
            <div className="bid-academy-research-heading px-5 py-7 sm:px-8">
              <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#5eead4]"><FlaskConical className="h-5 w-5" /> НАУКА И ПРАКТИКА</div>
              <h2 id="bid-research-title" className="mt-3 font-display text-xl font-extrabold sm:text-[28px]">Научная и практическая база кафедры</h2>
              <p className="mt-2 text-[15px] text-slate-200">Исследования, профессиональные конференции и практическая подготовка.</p>
            </div>
            <div className="bid-academy-research-content grid grid-cols-1 gap-4 p-4 sm:p-6 md:grid-cols-2">
              {DEPARTMENT_RESEARCH_HIGHLIGHTS.map((item, idx) => {
                const titles=['Лаборатория и база практики','Научная школа кафедры','Всероссийский форум','Конференция молодых учёных'];
                const researchIcons=[BookOpen,FlaskConical,Award,Users];
                const Icon=researchIcons[idx] ?? BookOpen;
                return (
                  <article key={item} className={`bid-academy-research-item bid-academy-research-item--${idx} relative flex gap-4 rounded-[19px] p-5`}>
                    <div className="bid-academy-research-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"><Icon className="h-6 w-6" /></div>
                    <div>
                      <h3 className="font-display text-[15px] font-extrabold leading-snug">{titles[idx]}</h3>
                      <p className="mt-3 text-[15px] leading-[1.6]">{item}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </section>
      </div>

      {showScrollTop && (
        <button
          type="button"
          onClick={() => document.getElementById('hub-top')?.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Вернуться наверх страницы"
          title="Наверх"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-1.5 rounded-full border border-cyan-300/60 bg-[#131d52]/92 px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_0_24px_rgba(56,189,248,0.45)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-[#1e2d78] cursor-pointer"
        >
          <ArrowUp className="h-4 w-4 text-cyan-300" />
          <span>Наверх</span>
        </button>
      )}

      {/* Program Details Modal (Calm warm-gray card with 3 readable tabs) */}
      {selectedProgram && (
        <div
          className="fixed inset-0 z-50 bg-[#05081f]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          onClick={() => setSelectedProgramId(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedProgram.title}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-3xl bg-[#eef2f7] text-[#1e293b] shadow-2xl border border-slate-300/80 animate-card-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 sm:px-7 pt-5 pb-4 bg-[#e4eaf2] border-b border-slate-300/70 flex items-start justify-between gap-3 shrink-0">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1e3a8a] text-white text-xs font-extrabold">
                    {selectedProgram.level}
                  </span>
                  <span className="font-mono-tabular text-xs font-extrabold text-[#334155]">
                    {selectedProgram.code}
                  </span>
                  {selectedProgram.isNew && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white text-[11px] font-extrabold">
                      Новый профиль
                    </span>
                  )}
                </div>
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0f172a] leading-snug">
                  {selectedProgram.id === 'bak-bid'
                    ? 'Креативный менеджмент в библиотечно-информационной деятельности'
                    : selectedProgram.title}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-[#475569]">
                  {selectedProgram.profile}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProgramId(null)}
                aria-label="Закрыть карточку направления"
                className="w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#334155] flex items-center justify-center shrink-0 border border-slate-300/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Summary + 3 Tabs */}
            <div className="px-5 sm:px-7 pt-4 pb-2 space-y-3.5 shrink-0">
              <p className="text-sm leading-relaxed text-[#334155]">
                {selectedProgram.summary}
              </p>

              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#dfe6f0]">
                {(
                  [
                    ['learn', 'Чему научат', BookOpen],
                    ['career', 'Кем работать', Briefcase],
                    ['admission', 'Поступление', GraduationCap],
                  ] as const
                ).map(([tabId, label, Icon]) => {
                  const active = activeProgramTab === tabId;
                  return (
                    <button
                      key={tabId}
                      type="button"
                      onClick={() => setActiveProgramTab(tabId)}
                      className={`min-h-[38px] px-2 sm:px-3 rounded-xl text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-[#1e3a8a] shadow-xs'
                          : 'text-[#475569] hover:text-[#0f172a]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab Content (Scrollable, airy, easy to read) */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-4">
              {activeProgramTab === 'learn' && (
                <div className="rounded-2xl bg-[#f7f9fc] border border-slate-200 p-4 sm:p-5 space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#1e3a8a]">
                    Ключевые навыки и дисциплины
                  </div>
                  <ul className="space-y-2.5 text-[14px] sm:text-[15px] leading-relaxed text-[#1e293b]">
                    {selectedProgram.whatYouLearn.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#0284c7] shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeProgramTab === 'career' && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-[#f7f9fc] border border-slate-200 p-4 sm:p-5 space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#6d28d9]">
                      Кем можно работать
                    </div>
                    <ul className="space-y-2 text-[14px] sm:text-[15px] leading-relaxed text-[#1e293b]">
                      {selectedProgram.careers.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#7c3aed] shrink-0 mt-1" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-[#f7f9fc] border border-slate-200 p-4 sm:p-5 space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e]">
                      Где можно работать
                    </div>
                    <ul className="space-y-2 text-[14px] sm:text-[15px] leading-relaxed text-[#1e293b]">
                      {selectedProgram.whereToWork.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <MapPin className="w-4 h-4 text-[#0d9488] shrink-0 mt-1" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeProgramTab === 'admission' && (
                <div className="rounded-2xl bg-[#f7f9fc] border border-slate-200 p-4 sm:p-5 space-y-4">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e]">
                      Вступительные испытания
                    </div>
                    <div className="mt-1 text-[15px] font-bold text-[#0f172a] leading-relaxed">
                      {selectedProgram.exams}
                    </div>
                  </div>
                  <div className="border-t border-slate-200 pt-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#1e3a8a]">
                      Форма и срок обучения
                    </div>
                    <div className="mt-1 text-[15px] font-bold text-[#0f172a] leading-relaxed">
                      {selectedProgram.duration}
                    </div>
                  </div>
                  <div className="border-t border-slate-200 pt-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#6d28d9]">
                      Где проходит практика
                    </div>
                    <div className="mt-1 text-[15px] font-medium text-[#1e293b] leading-relaxed">
                      {selectedProgram.practice}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-7 py-4 bg-[#e4eaf2] border-t border-slate-300/70 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedProgramId(null)}
                className="min-h-[40px] px-4 rounded-xl bg-white hover:bg-slate-50 text-[#334155] text-xs sm:text-sm font-bold border border-slate-300/80 cursor-pointer"
              >
                Закрыть
              </button>
              {selectedProgram.linkedWorkshop && (
                <button
                  type="button"
                  onClick={() => {
                    const wId = selectedProgram.linkedWorkshop!;
                    setSelectedProgramId(null);
                    onNavigate({
                      view: 'workshop',
                      workshop: wId,
                      task: getNextTaskIdx(wId),
                    });
                  }}
                  className="min-h-[40px] px-5 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#4f46e5] hover:brightness-110 text-white text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <span>Попробовать профессию в игре</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
