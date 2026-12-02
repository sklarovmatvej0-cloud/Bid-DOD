import React, { useState } from 'react';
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
  const [showScrollTop, setShowScrollTop] = useState(false);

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

  const renderProgramDetails = (program: (typeof DEPARTMENT_PROGRAMS)[number]) => (
    <div className="bid-profile-detail" aria-live="polite">
      <div className="bid-profile-intro">
        <p className="bid-profile-name">{program.title}</p>
        <p className="bid-profile-subtitle">{program.profile}</p>
        <p className="bid-profile-description">{program.summary}</p>
      </div>
      <div className="bid-profile-info-grid">
        <section className="bid-profile-info bid-profile-info--learn">
          <h4><BookOpen className="w-[18px] h-[18px] shrink-0" /> Чему научат</h4>
          <ul>{program.whatYouLearn.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className="bid-profile-info bid-profile-info--career">
          <h4><Briefcase className="w-[18px] h-[18px] shrink-0" /> Профессиональные возможности</h4>
          <div className="bid-profile-info-label">Кем можно работать</div>
          <ul>{program.careers.map(item => <li key={item}>{item}</li>)}</ul>
          <div className="bid-profile-info-label mt-4">Где можно работать</div>
          <ul>{program.whereToWork.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className="bid-profile-info bid-profile-info--admission">
          <h4><GraduationCap className="w-[18px] h-[18px] shrink-0" /> Поступление и практика</h4>
          <dl>
            <dt>Вступительные испытания</dt><dd>{program.exams}</dd>
            <dt>Форма и срок обучения</dt><dd>{program.duration}</dd>
            <dt>Где проходит практика</dt><dd>{program.practice}</dd>
          </dl>
        </section>
      </div>
      {program.linkedWorkshop && (
        <div className="bid-profile-actions">
          <button type="button" className="bid-profile-play" onClick={()=>onNavigate({view:'workshop',workshop:program.linkedWorkshop!,task:getNextTaskIdx(program.linkedWorkshop!)})}>
            Попробовать профессию в игре <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      )}
    </div>
  );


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
                      <button type="button" className="bid-education-select" aria-expanded={expanded} aria-controls={`bid-education-panel-${program.id}`} onClick={()=>setSelectedProgramId(expanded?null:program.id)}>
                        <span className="bid-education-program-copy flex-1 min-w-0">
                          <span className="bid-education-program-code">{program.code}</span>
                          <span className="bid-education-program-name">{name}</span>
                          {program.isNew && <span className="bid-education-new-profile">Новый профиль</span>}
                        </span>
                        <span className="bid-education-toggle"><ArrowRight className="h-[18px] w-[18px]" /></span>
                      </button>
                      {expanded && <div id={`bid-education-panel-${program.id}`} className="bid-education-reveal">{renderProgramDetails(program)}</div>}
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
    </div>
  );
};
