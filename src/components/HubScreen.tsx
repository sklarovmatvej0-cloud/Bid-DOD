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

        {/* Educational program navigator: visual continuation of the neon Infopolis experience. */}
        <section id="hub-programs" className="bid-programs relative z-10 mx-auto w-full max-w-[1220px] px-4 pt-8 pb-12 sm:px-6 lg:px-8 scroll-mt-20">
          <div className="bid-program-selector rounded-[28px] p-5 sm:p-7 lg:p-8">
          <div className="bid-programs-heading text-center">
            <div className="bid-kicker inline-flex items-center gap-2">
              <GraduationCap className="h-5 w-5 shrink-0" />
              <span>КАФЕДРА БИБЛИОТЕЧНО-ИНФОРМАЦИОННОЙ ДЕЯТЕЛЬНОСТИ</span>
            </div>
            <h2 className="bid-programs-title mt-3 font-display font-extrabold">
              Выбери своё направление
            </h2>
            <p className="bid-programs-subtitle mt-3">
              От среднего профессионального образования до аспирантуры. Выбирай программу и знакомься с обучением, практикой и будущей профессией.
            </p>
          </div>

          {/* Six readable selector cards replace the small white administrative tabs. */}
          <div className="bid-program-grid mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DEPARTMENT_PROGRAMS.map((prog) => {
              const active = prog.id === activeProgram.id;
              return (
                <button
                  key={prog.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedProgramId(prog.id)}
                  className={`bid-program-choice group relative overflow-hidden rounded-[22px] p-5 text-left transition-all duration-200 ${active ? 'is-selected' : ''}`}
                  style={{ ['--program-accent' as string]: prog.accentHex }}
                >
                  <span className="bid-program-choice-glow pointer-events-none absolute inset-x-0 top-0 h-[3px]" aria-hidden="true" />
                  <span className="flex items-center justify-between gap-3">
                    <span className="bid-program-code font-mono-tabular text-[12px] font-bold">{prog.code}</span>
                    <span className="bid-program-level text-[11px] font-bold">{prog.level}</span>
                  </span>
                  <span className="bid-program-name mt-4 block text-[16px] sm:text-[17px] font-display font-extrabold leading-snug">
                    {prog.id === 'spo-bid' || prog.id === 'bak-bid-base'
                      ? 'Библиотечно-информационная деятельность'
                      : prog.id === 'bak-bid'
                        ? 'Креативный менеджмент в библиотечно-информационной деятельности'
                        : prog.id === 'bak-pub'
                          ? 'Издательское дело'
                          : prog.id === 'mag-bid'
                            ? 'Управление библиотечно-информационной деятельностью'
                            : 'Библиотековедение и книговедение'}
                  </span>
                  <span className="bid-program-duration mt-3 block text-[12px] leading-relaxed">
                    {prog.duration}
                  </span>
                  {prog.isNew && <span className="bid-program-new absolute right-4 bottom-4 text-[10px] font-extrabold">НОВЫЙ ПРОФИЛЬ</span>}
                </button>
              );
            })}
          </div>

          {/* The selected program expands into a luminous dark information panel. */}
          </div>

          <div className="bid-segment-divider" role="presentation"><span>ВЫБРАННАЯ ПРОГРАММА</span></div>
          <div className="bid-program-detail rounded-[26px] p-5 sm:p-7 lg:p-8">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
              <div className="min-w-0 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="bid-detail-code font-mono-tabular">{activeProgram.code}</span>
                  <span className="bid-detail-level">{activeProgram.level}</span>
                  {activeProgram.isNew && <span className="bid-detail-new">НОВЫЙ ПРОФИЛЬ</span>}
                </div>
                <h3 className="bid-detail-title mt-4 font-display font-extrabold">
                  {activeProgram.title} · {activeProgram.profile}
                </h3>
                <p className="bid-detail-summary mt-3 leading-relaxed">{activeProgram.summary}</p>
              </div>
              {activeProgram.linkedWorkshop && (
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'workshop', workshop: activeProgram.linkedWorkshop!, task: getNextTaskIdx(activeProgram.linkedWorkshop!) })}
                  className="bid-play-track inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-extrabold"
                >
                  Попробовать проф-трек <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="bid-detail-grid mt-7 grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bid-detail-card rounded-[20px] p-5">
                <h4 className="bid-detail-card-heading flex items-center gap-2.5 font-display font-bold">
                  <BookOpen className="w-5 h-5 shrink-0" /> Чему научат
                </h4>
                <ul className="mt-4 space-y-3">
                  {activeProgram.whatYouLearn.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 shrink-0 mt-1 text-cyan-300" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bid-detail-card rounded-[20px] p-5">
                <h4 className="bid-detail-card-heading flex items-center gap-2.5 font-display font-bold">
                  <Briefcase className="w-5 h-5 shrink-0" /> Кем и где можно работать
                </h4>
                <ul className="mt-4 space-y-3">
                  {activeProgram.careers.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <ArrowRight className="w-4 h-4 shrink-0 mt-1 text-fuchsia-300" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="bid-detail-sublist mt-4 pt-4 space-y-2.5">
                  {activeProgram.whereToWork.map((place) => (
                    <div key={place} className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 shrink-0 mt-1 text-fuchsia-300" />
                      <span>{place}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bid-detail-card rounded-[20px] p-5">
                <h4 className="bid-detail-card-heading flex items-center gap-2.5 font-display font-bold">
                  <GraduationCap className="w-5 h-5 shrink-0" /> Поступление и практика
                </h4>
                <dl className="mt-4 space-y-4">
                  <div><dt>Вступительные испытания</dt><dd className="mt-1">{activeProgram.exams}</dd></div>
                  <div><dt>Форма и срок обучения</dt><dd className="mt-1">{activeProgram.duration}</dd></div>
                  <div><dt>Где проходит практика</dt><dd className="mt-1">{activeProgram.practice}</dd></div>
                </dl>
              </div>
            </div>
          </div>

          {/* Four generous science/practice cards without decorative 01–04 numbering. */}
          <div className="bid-segment-divider bid-segment-divider-research" role="presentation"><span>НАУЧНАЯ ДЕЯТЕЛЬНОСТЬ КАФЕДРЫ</span></div>
          <div className="bid-research rounded-[28px] p-5 sm:p-7 lg:p-8">
            <div className="text-center">
              <div className="bid-kicker inline-flex items-center gap-2">
                <FlaskConical className="w-5 h-5 shrink-0" />
                НАУКА И ПРАКТИКА
              </div>
              <h2 className="bid-programs-title mt-3 font-display font-extrabold">Научная и практическая база кафедры</h2>
              <p className="bid-programs-subtitle mt-3">Лаборатория, научная школа и площадки профессионального общения.</p>
            </div>
            <div className="bid-research-grid mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
              {DEPARTMENT_RESEARCH_HIGHLIGHTS.map((item, idx) => {
                const badges = [
                  'Лаборатория и база практики',
                  'Научная школа кафедры',
                  'Всероссийский форум',
                  'Конференция молодых учёных',
                ];
                const icons = [BookOpen, GraduationCap, Award, Users];
                const Icon = icons[idx] ?? FlaskConical;
                return (
                  <article key={item} className="bid-research-card rounded-[22px] p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                      <span className="bid-research-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                        <Icon className="h-6 w-6" />
                      </span>
                      <h3 className="bid-research-label font-display font-extrabold">
                        {badges[idx] ?? 'Наука и практика'}
                      </h3>
                    </div>
                    <p className="bid-research-description mt-4">{item}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
