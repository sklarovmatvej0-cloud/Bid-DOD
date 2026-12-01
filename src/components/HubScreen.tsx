import React, { useState } from 'react';
import { HeroSection } from '../landing/HeroSection';
import { HowToPlaySection } from '../landing/HowToPlaySection';
import { TracksSection } from '../landing/TracksSection';
import { CosmicBackdrop } from '../landing/CosmicBackdrop';
import '../landing/landing.css';
import {
  ArrowRight,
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
  const [selectedProgramId, setSelectedProgramId] = useState<string>(DEPARTMENT_PROGRAMS[0].id);
  const [detailTab, setDetailTab] = useState<'study' | 'career' | 'admission'>('study');
  const [selectedDegreeLevel, setSelectedDegreeLevel] = useState<'spo'|'bachelor'|'master'|'asp'>('spo');
  const activeProgram =
    DEPARTMENT_PROGRAMS.find((p) => p.id === selectedProgramId) ?? DEPARTMENT_PROGRAMS[0];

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

  const renderProgramDetails = () => (
    <div className="bid-acc-detail overflow-hidden rounded-[18px]">
      <div className="bid-acc-summary p-5">
        <div className="flex flex-wrap gap-2"><span className="bid-acc-code">{activeProgram.code}</span><span className="bid-acc-level">{activeProgram.level}</span>{activeProgram.isNew && <span className="bid-acc-new">НОВЫЙ ПРОФИЛЬ</span>}</div>
        <h3 className="mt-3 font-display text-[18px] font-extrabold">{activeProgram.title}</h3>
        <p className="mt-1 text-[13px] font-bold text-[#4c5f7c]">{activeProgram.profile}</p>
        <p className="mt-3 text-[14px] leading-[1.65]">{activeProgram.summary}</p>
      </div>
      <div className="bid-acc-inner p-4 sm:p-5">
        <div className="bid-acc-tabs flex flex-wrap gap-2" role="tablist" aria-label="Информация о программе">
          <button type="button" role="tab" aria-selected={detailTab === 'study'} onClick={() => setDetailTab('study')} className={`bid-acc-tab bid-acc-tab--study ${detailTab==='study'?'active':''}`}><BookOpen className="w-4 h-4"/> Чему научат</button>
          <button type="button" role="tab" aria-selected={detailTab === 'career'} onClick={() => setDetailTab('career')} className={`bid-acc-tab bid-acc-tab--career ${detailTab==='career'?'active':''}`}><Briefcase className="w-4 h-4"/> Кем и где работать</button>
          <button type="button" role="tab" aria-selected={detailTab === 'admission'} onClick={() => setDetailTab('admission')} className={`bid-acc-tab bid-acc-tab--admission ${detailTab==='admission'?'active':''}`}><GraduationCap className="w-4 h-4"/> Поступление и практика</button>
        </div>
        <div className={`bid-acc-panel bid-acc-panel--${detailTab} mt-3 rounded-xl p-4 sm:p-5`} role="tabpanel">
          {detailTab==='study' && <><h4 className="bid-acc-subhead">Чему научат</h4><ul className="bid-acc-list mt-3 grid gap-3 md:grid-cols-2">{activeProgram.whatYouLearn.map(item=><li key={item} className="flex gap-2"><Check className="w-4 h-4 shrink-0 mt-1"/>{item}</li>)}</ul></>}
          {detailTab==='career' && <div className="grid gap-5 md:grid-cols-2"><div><h4 className="bid-acc-subhead">Кем можно работать</h4><ul className="bid-acc-list mt-3 space-y-3">{activeProgram.careers.map(item=><li key={item} className="flex gap-2"><ArrowRight className="w-4 h-4 shrink-0 mt-1"/>{item}</li>)}</ul></div><div><h4 className="bid-acc-subhead">Где можно работать</h4><ul className="bid-acc-list mt-3 space-y-3">{activeProgram.whereToWork.map(item=><li key={item} className="flex gap-2"><MapPin className="w-4 h-4 shrink-0 mt-1"/>{item}</li>)}</ul></div></div>}
          {detailTab==='admission' && <dl className="bid-acc-facts grid gap-5 md:grid-cols-3"><div><dt>Вступительные испытания</dt><dd>{activeProgram.exams}</dd></div><div><dt>Форма и срок обучения</dt><dd>{activeProgram.duration}</dd></div><div><dt>Практика</dt><dd>{activeProgram.practice}</dd></div></dl>}
        </div>
        {activeProgram.linkedWorkshop && <div className="mt-4 flex justify-end"><button type="button" className="bid-academy-play inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-bold" onClick={()=>onNavigate({view:'workshop',workshop:activeProgram.linkedWorkshop!,task:getNextTaskIdx(activeProgram.linkedWorkshop!)})}>Попробовать проф-трек <ArrowRight className="w-4 h-4"/></button></div>}
      </div>
    </div>
  );

  return (
    <div id="hub-top" className="relative isolate h-full overflow-y-auto desk-scroll bg-[#080726] text-white"><CosmicBackdrop />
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


        <section id="hub-programs" className="bid-academy relative z-10 mx-auto w-full max-w-[1220px] px-4 pb-14 pt-8 sm:px-6 lg:px-8 scroll-mt-20">
          <div className="bid-levels-shell overflow-hidden rounded-[26px]">
            <div className="bid-levels-heading px-5 py-5 sm:px-7">
              <h2 className="font-display font-extrabold text-[19px] leading-snug sm:text-[24px]">Направления подготовки кафедры библиотечно-информационной деятельности</h2>
            </div>

            {/* Step 1: a distinct educational-level chooser. */}
            <div className="bid-levels-main p-4 sm:p-6">
              <div className="bid-levels-grid grid grid-cols-2 gap-3 lg:grid-cols-4" role="group" aria-label="Уровень образования">
                {([
                  {key:'spo',label:'СПО',subtitle:'Среднее профессиональное образование',Icon:BookOpen},
                  {key:'bachelor',label:'Бакалавриат',subtitle:'Высшее образование',Icon:GraduationCap},
                  {key:'master',label:'Магистратура',subtitle:'Продолжение образования',Icon:Compass},
                  {key:'asp',label:'Аспирантура',subtitle:'Научная подготовка',Icon:FlaskConical},
                ] as const).map(level => {
                  const active=selectedDegreeLevel===level.key;
                  const count=DEPARTMENT_PROGRAMS.filter(program => level.key==='spo'?program.id==='spo-bid':level.key==='bachelor'?program.id==='bak-bid-base'||program.id==='bak-bid'||program.id==='bak-pub':level.key==='master'?program.id==='mag-bid':program.id==='asp-bid').length;
                  const DegreeIcon=level.Icon;
                  return <button type="button" key={level.key} aria-pressed={active} onClick={()=>{
                    if(!active){
                      setSelectedDegreeLevel(level.key);
                      setSelectedProgramId(level.key==='spo'?'spo-bid':level.key==='bachelor'?'bak-bid-base':level.key==='master'?'mag-bid':'asp-bid');
                      setDetailTab('study');
                    }
                  }} className={`bid-level-card bid-level-card--${level.key} ${active?'is-active':''} relative flex min-h-[130px] flex-col items-start rounded-[18px] p-4 text-left`}>
                    <span className="bid-level-card-top flex w-full items-start justify-between gap-2"><DegreeIcon className="h-7 w-7"/><span className="bid-level-count">{count}</span></span>
                    <span className="mt-4 font-display text-[15px] font-extrabold leading-tight sm:text-[17px]">{level.label}</span>
                    <span className="bid-level-subtitle mt-1 text-[11px] leading-[1.45] sm:text-[12px]">{level.subtitle}</span>
                  </button>
                })}
              </div>

              {/* Step 2: only programs belonging to the chosen level. */}
              <div className="bid-program-level-results mt-5 rounded-[19px]">
                <div className="bid-program-level-heading flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
                  <h3 className="font-display text-[14px] font-extrabold sm:text-[16px]">
                    {selectedDegreeLevel==='spo'?'Программы СПО':selectedDegreeLevel==='bachelor'?'Программы бакалавриата':selectedDegreeLevel==='master'?'Программы магистратуры':'Программы аспирантуры'}
                  </h3>
                </div>
                <div className="bid-program-level-content p-3 sm:p-4">
                  <div className="bid-program-options grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {DEPARTMENT_PROGRAMS.filter(prog=>selectedDegreeLevel==='spo'?prog.id==='spo-bid':selectedDegreeLevel==='bachelor'?['bak-bid-base','bak-bid','bak-pub'].includes(prog.id):selectedDegreeLevel==='master'?prog.id==='mag-bid':prog.id==='asp-bid').map(prog=>{
                      const active=prog.id===activeProgram.id;
                      const PIcon=prog.id==='bak-pub'?BookOpen:prog.id==='bak-bid'?Sparkles:prog.id==='asp-bid'?FlaskConical:prog.id==='mag-bid'?Compass:GraduationCap;
                      return <button type="button" key={prog.id} aria-pressed={active} onClick={()=>{setSelectedProgramId(prog.id);setDetailTab('study');}} className={`bid-program-tile bid-program-tile--${prog.id} ${active?'is-selected':''} flex min-h-[122px] flex-col items-start gap-2 rounded-[15px] p-4 text-left`}>
                        <span className="flex w-full items-center justify-between gap-2"><span className="bid-program-tile-icon flex h-9 w-9 items-center justify-center rounded-lg"><PIcon className="h-5 w-5"/></span><span className="font-mono-tabular text-[12px] font-bold">{prog.code}</span></span>
                        <span className="font-display text-[13px] font-extrabold leading-snug sm:text-[14px]">{prog.id==='spo-bid'||prog.id==='bak-bid-base'?'Библиотечно-информационная деятельность':prog.id==='bak-bid'?'Креативный менеджмент в библиотечно-информационной деятельности':prog.id==='bak-pub'?'Издательское дело':prog.id==='mag-bid'?'Библиотечно-информационная деятельность':'Библиотековедение, библиографоведение и книговедение'}</span>
                        <span className="bid-program-tile-action mt-auto flex items-center gap-1 text-[11px] font-bold">{active?'Выбрана':'Подробнее'}<ArrowRight className="h-3.5 w-3.5"/></span>
                      </button>;
                    })}
                  </div>

                  {/* Step 3: complete original details in the same level panel. */}
                  <div className="bid-program-detail-inplace mt-4" aria-live="polite">
                    {renderProgramDetails()}
                  </div>
                </div>
              </div>
            </div>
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
    </div>
  );
};
