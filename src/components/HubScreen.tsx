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
          <div className="bid-academy-detail overflow-hidden rounded-[22px]">
            <div className="bid-academy-detail-heading px-5 py-6 sm:px-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="bid-academy-detail-code font-mono-tabular">{activeProgram.code}</span>
                <span className="bid-academy-detail-level">{activeProgram.level}</span>
                {activeProgram.isNew && <span className="bid-academy-new">НОВЫЙ ПРОФИЛЬ</span>}
              </div>
              <h3 className="mt-4 font-display text-xl font-extrabold leading-snug sm:text-[25px]">{activeProgram.title}</h3>
              <p className="mt-1 text-[15px] font-semibold text-[#475569]">{activeProgram.profile}</p>
              <p className="mt-3 max-w-[920px] text-[15px] leading-[1.7] text-[#334155]">{activeProgram.summary}</p>
            </div>
            <div className="bid-academy-tabbar flex flex-wrap gap-2 px-4 py-3 sm:px-8" role="tablist" aria-label="Информация о программе">
              <button type="button" role="tab" aria-selected={detailTab === 'study'} onClick={() => setDetailTab('study')} className={`bid-academy-tab ${detailTab === 'study' ? 'active' : ''}`}><BookOpen className="h-4 w-4" /> Чему научат</button>
              <button type="button" role="tab" aria-selected={detailTab === 'career'} onClick={() => setDetailTab('career')} className={`bid-academy-tab ${detailTab === 'career' ? 'active' : ''}`}><Briefcase className="h-4 w-4" /> Кем и где работать</button>
              <button type="button" role="tab" aria-selected={detailTab === 'admission'} onClick={() => setDetailTab('admission')} className={`bid-academy-tab ${detailTab === 'admission' ? 'active' : ''}`}><GraduationCap className="h-4 w-4" /> Поступление и практика</button>
            </div>
            <div className="bid-academy-tabcontent min-h-[195px] px-5 py-5 sm:px-8" role="tabpanel">
              {detailTab === 'study' && (
                <ul className="bid-academy-readable-list grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2">
                  {activeProgram.whatYouLearn.map((item) => <li key={item} className="flex items-start gap-3"><Check className="mt-1 h-5 w-5 shrink-0 text-[#0284c7]" /><span>{item}</span></li>)}
                </ul>
              )}
              {detailTab === 'career' && (
                <div className="grid gap-6 md:grid-cols-2">
                  <div><h4 className="bid-academy-field-label mb-3">Профессиональные роли</h4><ul className="bid-academy-readable-list space-y-3">{activeProgram.careers.map(item=><li key={item} className="flex gap-2.5"><ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#b453bf]" /><span>{item}</span></li>)}</ul></div>
                  <div><h4 className="bid-academy-field-label mb-3">Возможные места работы</h4><ul className="bid-academy-readable-list space-y-3">{activeProgram.whereToWork.map(item=><li key={item} className="flex gap-2.5"><MapPin className="mt-1 h-4 w-4 shrink-0 text-[#0284c7]" /><span>{item}</span></li>)}</ul></div>
                </div>
              )}
              {detailTab === 'admission' && (
                <dl className="bid-academy-facts grid gap-5 md:grid-cols-3">
                  <div><dt>Вступительные испытания</dt><dd>{activeProgram.exams}</dd></div>
                  <div><dt>Форма и срок обучения</dt><dd>{activeProgram.duration}</dd></div>
                  <div><dt>Практика</dt><dd>{activeProgram.practice}</dd></div>
                </dl>
              )}
            </div>
            {activeProgram.linkedWorkshop && (
              <div className="bid-academy-detail-footer flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
                <p className="text-sm font-semibold">Хочешь попробовать профессию на практике?</p>
                <button type="button" onClick={() => onNavigate({ view: 'workshop', workshop: activeProgram.linkedWorkshop!, task: getNextTaskIdx(activeProgram.linkedWorkshop!) })} className="bid-academy-play inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold">Перейти к проф-треку <ArrowRight className="h-4 w-4" /></button>
              </div>
            )}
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


        {/* Degree options and their descriptions share the same viewport on desktop. */}
        <section id="hub-programs" className="bid-academy relative z-10 mx-auto w-full max-w-[1220px] px-4 pb-14 pt-8 sm:px-6 lg:px-8 scroll-mt-20">
          <div className="bid-academy-shell overflow-hidden rounded-[30px]">
            <div className="bid-academy-header px-5 pt-8 pb-7 text-center sm:px-9">
              <div className="bid-academy-eyebrow inline-flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                <span>Образовательные программы кафедры БИД</span>
              </div>
              <h2 className="bid-academy-title mt-3 font-display font-extrabold">
                Направления подготовки кафедры библиотечно-информационной деятельности
              </h2>
              <p className="bid-academy-intro mx-auto mt-3 max-w-[730px]">
                Выбери интересующее направление. Подробная информация сразу появится справа, а на телефоне раскроется под выбранной программой.
              </p>
            </div>

            <div className="bid-academy-layout grid gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(285px,0.82fr)_minmax(0,1.65fr)]">
              <div className="bid-academy-program-list flex flex-col gap-2.5" aria-label="Выбор образовательной программы">
                {DEPARTMENT_PROGRAMS.map((prog) => {
                  const active = prog.id === activeProgram.id;
                  const group = prog.level.toLowerCase().includes('бакалавриат') ? 'bachelor' : prog.id === 'spo-bid' ? 'college' : prog.id === 'mag-bid' ? 'master' : 'research';
                  const shortTitle = prog.id === 'spo-bid' || prog.id === 'bak-bid-base' ? 'Библиотечно-информационная деятельность'
                    : prog.id === 'bak-bid' ? 'Креативный менеджмент в БИД'
                    : prog.id === 'bak-pub' ? 'Издательское дело'
                    : prog.id === 'mag-bid' ? 'Управление библиотечно-информационной деятельностью'
                    : 'Библиотековедение, библиографоведение и книговедение';
                  const Icon = prog.id === 'bak-pub' ? BookOpen : prog.id === 'bak-bid' ? Sparkles : prog.id === 'mag-bid' ? Compass : prog.id === 'asp-bid' ? FlaskConical : prog.id === 'spo-bid' ? GraduationCap : Layers3;
                  return (
                    <div className="bid-academy-program-entry" key={prog.id}>
                      <button
                        type="button"
                        aria-pressed={active}
                        aria-expanded={active}
                        onClick={() => {setSelectedProgramId(prog.id);setDetailTab('study');}}
                        className={`bid-academy-program bid-academy-program--${group} ${active ? 'is-selected' : ''} relative flex w-full flex-col items-start rounded-[16px] px-4 py-3.5 text-left`}
                      >
                        <span className="bid-academy-program-top flex w-full items-center gap-3">
                          <span className="bid-academy-program-icon inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"><Icon className="h-5 w-5" /></span>
                          <span className="bid-academy-program-main min-w-0 flex-1">
                            <span className="bid-academy-program-name block font-display text-[13px] font-extrabold leading-[1.4]">{shortTitle}</span>
                            <span className="bid-academy-program-level mt-1 block text-[11px] font-semibold">{prog.level}{prog.isNew ? ' · Новый профиль' : ''}</span>
                          </span>
                          <span className="bid-academy-program-code shrink-0 self-start rounded-md px-2 py-1 font-mono-tabular text-[10px] font-bold">{prog.code}</span>
                        </span>
                        <span className="bid-academy-program-action mt-2 flex items-center gap-1 self-end text-[11px] font-bold">{active ? 'Открыта программа' : 'Показать программу'} <ArrowRight className="h-3.5 w-3.5" /></span>
                      </button>
                      {active && <div className="bid-program-details-mobile mt-2">{renderProgramDetails()}</div>}
                    </div>
                  );
                })}
              </div>
              <div className="bid-program-details-desktop min-w-0 self-start" aria-live="polite">
                {renderProgramDetails()}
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
