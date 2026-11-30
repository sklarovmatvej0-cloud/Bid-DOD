import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CalendarDays,
  Edit3,
  Gamepad2,
  Gift,
  Layers3,
  LibraryBig,
  UsersRound,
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
} from 'lucide-react';
import { MEDIA } from '../game/assets';
import { mascot3D } from '../assets/mascot3D';
import { trackTriptych3D } from '../assets/trackTriptych3D';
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
    <div className="h-full overflow-y-auto desk-scroll bg-[#0a133f] text-white px-3 sm:px-6 lg:px-8 py-5 sm:py-7" style={{ backgroundImage: 'radial-gradient(ellipse at -5% 13%, rgba(79,35,221,.5), transparent 34%), radial-gradient(ellipse at 105% 15%, rgba(0,214,254,.35), transparent 38%), radial-gradient(ellipse at 53% 75%, rgba(149,42,235,.22), transparent 37%), linear-gradient(155deg,#111744 0%,#09143d 40%,#101540 80%,#09163f 100%)' }}>
      <div className="max-w-[1080px] mx-auto space-y-7 sm:space-y-9 animate-card-in">
        {/* Main hero: approved mascot-left, text-right composition */}
        <section className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-2 lg:gap-4 min-h-[400px] py-1">
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[295px] sm:min-h-[390px]">
            <div className="absolute inset-0 rounded-full bg-[#7647fd]/25 blur-[70px] pointer-events-none" />
            <div className="absolute bottom-4 w-[77%] h-11 rounded-[100%] border-[3px] border-[#7be7ff]/85 shadow-[0_0_32px_rgba(80,194,255,.85),0_0_65px_rgba(155,57,255,.55)]" />
            <div className="absolute top-5 left-2 sm:left-4 w-16 h-16 rounded-2xl bg-sky-500/30 border border-cyan-300/80 shadow-[0_0_25px_rgba(6,182,212,.7)] -rotate-12 flex items-center justify-center" aria-hidden="true"><LibraryBig className="w-9 h-9 text-white" /></div>
            <div className="absolute top-8 right-1 w-16 h-16 rounded-2xl bg-fuchsia-500/30 border border-fuchsia-300/80 shadow-[0_0_25px_rgba(217,70,239,.7)] rotate-12 flex items-center justify-center" aria-hidden="true"><Edit3 className="w-9 h-9 text-white" /></div>
            <div className="absolute bottom-16 left-0 w-14 h-14 rounded-2xl bg-teal-500/30 border border-teal-300/70 shadow-[0_0_25px_rgba(45,212,191,.5)] -rotate-12 flex items-center justify-center" aria-hidden="true"><UsersRound className="w-8 h-8 text-white" /></div>
            <div className="absolute bottom-16 right-1 w-14 h-14 rounded-2xl bg-pink-500/30 border border-pink-300/80 shadow-[0_0_25px_rgba(244,114,182,.6)] rotate-12 flex items-center justify-center" aria-hidden="true"><CalendarDays className="w-8 h-8 text-white" /></div>
            <img src={mascot3D} alt="Персонаж Инфополиса БИД" className="relative z-10 w-[90%] max-w-[435px] max-h-[445px] object-contain drop-shadow-[0_23px_36px_rgba(49,117,255,.5)] animate-hero-float" />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-[30px] border border-[#68d8ff]/80 bg-gradient-to-br from-[#1b2b65]/95 via-[#172b59]/95 to-[#0d537e]/85 backdrop-blur-md shadow-[0_0_32px_rgba(15,199,254,.35),inset_0_0_24px_rgba(90,168,255,.1)] p-5 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-wider uppercase text-[#b6eaff]"><Sparkles className="w-4 h-4 shrink-0" /> Кафедра библиотечно-информационной деятельности</div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-5xl leading-tight">Инфополис <span className="text-[#82d6ff]">БИД</span></h1>
              <p className="inline-block max-w-full rounded-xl px-3 py-2 bg-gradient-to-r from-[#e44693] via-[#d72e77] to-[#a52a99] shadow-[0_0_20px_rgba(224,51,127,.3)] text-white font-display font-bold text-sm sm:text-base">Информация управляет миром. А кто управляет информацией?</p>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">Добро пожаловать в «Инфополис БИД»! Здесь тебя ждёт знакомство с тремя направлениями подготовки кафедры: библиотечно-информационной деятельностью, издательским делом и креативным менеджментом. Попробуй себя в разных профессиональных ролях и узнай, что скрывается за каждой из них!</p>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button type="button" onClick={onSwitchTo3D ?? (() => onNavigate({ view: 'workshop', workshop: 1, task: getNextTaskIdx(1) }))} className="min-h-[52px] flex-1 rounded-2xl px-5 bg-gradient-to-r from-[#ef5094] to-[#cf215b] text-white font-display font-extrabold text-sm sm:text-base shadow-lg hover:brightness-110 transition-all inline-flex items-center justify-center gap-2"><ArrowRight className="w-5 h-5" /> Начать игру</button>
                
              </div>
            </div>
            {onSwitchTo3D && (
              <button type="button" onClick={onSwitchTo3D} className="group relative w-full overflow-hidden rounded-2xl border border-[#87d9ff]/55 bg-[#182c58] text-left shadow-lg transition-transform hover:-translate-y-0.5">
                <img src={MEDIA.studioRoom} alt="Залы виртуального 3D-мира «Инфополис БИД»" referrerPolicy="no-referrer" className="w-full h-40 sm:h-44 object-cover opacity-80 transition-transform group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-[#101b43] via-[#101b43]/40 to-transparent" aria-hidden="true" />
                <span className="absolute top-3 left-3 rounded-xl bg-[#db377f] px-3 py-1 text-[10px] font-bold uppercase tracking-wider">Интерактивный 3D-режим</span>
                <span className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                  <span className="space-y-1">
                    <span className="block font-display text-sm sm:text-base font-extrabold text-white">Исследуй 3D-мир «Инфополиса БИД»</span>
                    <span className="block text-xs text-white/85">Холл · Библиотека · Редакция и типография · Зал «Библионочи»</span>
                  </span>
                  <span className="shrink-0 rounded-xl bg-[#2389d5] px-3 py-2 text-sm font-bold text-white">Открыть 3D-тур →</span>
                </span>
              </button>
            )}
            <div className="grid grid-cols-3 gap-2.5">
              {[['3', 'проф-трека'], ['12', 'заданий'], ['36', 'макс. библиков']].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-[#a5beff]/25 bg-[#273968]/75 backdrop-blur-sm py-3 px-1 text-center shadow-lg">
                  <div className="font-display font-extrabold text-xl sm:text-2xl text-white">{value}</div>
                  <div className="text-[10px] sm:text-xs text-white/85">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="font-display flex items-center justify-center gap-3 text-center font-extrabold text-2xl sm:text-3xl"><Gamepad2 className="w-8 h-8 text-[#ff91e6] drop-shadow-[0_0_10px_rgba(255,87,217,.65)]" /> Как играть?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-3xl border border-[#ae75ff]/75 bg-gradient-to-br from-[#352466] to-[#173967] p-5 sm:p-6 shadow-[0_0_20px_rgba(184,75,255,.22)]">
              <Compass className="w-9 h-9 text-[#d3b1ff] mb-3 drop-shadow-[0_0_9px_rgba(210,176,255,.85)]" />
              <h3 className="font-display font-bold text-base mb-2">1. Пройди три проф-трека</h3>
              <p className="text-sm text-white/85 leading-relaxed">Выполни все задания каждого проф-трека и пройди игру до конца.</p>
            </div>
            <div className="rounded-3xl border border-[#8da4ff]/75 bg-gradient-to-br from-[#36255e] to-[#18376a] p-5 sm:p-6 shadow-[0_0_20px_rgba(112,114,255,.22)]">
              <Award className="w-9 h-9 text-[#ffa7cd] mb-3 drop-shadow-[0_0_9px_rgba(255,166,205,.85)]" />
              <h3 className="font-display font-bold text-base mb-2">2. Зарабатывай библики</h3>
              <p className="text-sm text-white/85 leading-relaxed">За выполнение заданий получай игровую валюту — библики. Чем меньше ошибок и подсказок, тем больше библиков!</p>
            </div>
            <div className="rounded-3xl border border-[#bca3ff]/75 bg-gradient-to-br from-[#39275b] to-[#183761] p-5 sm:p-6 shadow-[0_0_20px_rgba(185,112,255,.22)]">
              <Gift className="w-9 h-9 text-[#f9a5c5] mb-3 drop-shadow-[0_0_9px_rgba(249,165,197,.85)]" />
              <h3 className="font-display font-bold text-base mb-2">3. Обменивай библики на призы</h3>
              <p className="text-sm text-white/85 leading-relaxed">После прохождения всех заданий обменяй заработанные библики на призы на площадке кафедры БИД.</p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="text-center space-y-2">
            <h2 className="font-display font-extrabold flex items-center justify-center gap-3 text-xl sm:text-3xl"><Layers3 className="w-7 h-7 text-[#dbb9ff]" /> Три проф-трека Инфополиса БИД</h2>
            <p className="text-white/75 text-sm">Проходи их в любом порядке. Для получения призов выполни все 12 заданий.</p>
          </div>
          {completedTasks > 0 && <button type="button" onClick={() => onNavigate({ view: 'results' })} className="text-[#b2e9ff] font-bold text-sm inline-flex items-center gap-2 hover:underline"><BiblikCoin size="sm" /> Посмотреть итоги ({completedTasks} из 12 · {totalBibliks} Б) <ArrowRight className="w-4 h-4" /></button>}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {WORKSHOPS.map((ws) => {
              const prog = getTasksProgress(ws.id);
              const doneCount = prog.filter((t) => t.completed).length;
              const wsBibliks = prog.reduce((sum, t) => sum + t.bibliks, 0);
              const nextTaskIdx = getNextTaskIdx(ws.id);
              const card = WORKSHOP_CARDS[ws.id];
              const theme = ws.id === 1 ? { border: '#56c9ff', bg: '#0a3268', btn: '#269be8' } : ws.id === 2 ? { border: '#f37aff', bg: '#45215d', btn: '#d34f9f' } : { border: '#69eeb3', bg: '#124c4e', btn: '#24bd79' };
              return (
                <article key={ws.id} className="rounded-[28px] overflow-hidden border flex flex-col shadow-[0_10px_35px_rgba(0,0,0,.3)] transition-transform hover:-translate-y-1" style={{ borderColor: theme.border, backgroundColor: theme.bg }}>
                  <div className="relative h-48 sm:h-52 overflow-hidden">
                    <div role="img" aria-label={ws.title} className="absolute inset-0 w-full h-full" style={{ backgroundImage: `url("${trackTriptych3D}")`, backgroundSize: '300% 100%', backgroundPosition: ws.id === 1 ? '0% 50%' : ws.id === 2 ? '50% 50%' : '100% 50%', backgroundRepeat: 'no-repeat' }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#10183d] via-[#10183d]/30 to-transparent" />
                    <span className="absolute top-3 left-3 bg-[#214080]/85 border border-white/30 rounded-full px-3 py-1 text-xs font-bold">Проф-трек 0{ws.id}</span>
                    <span className="absolute bottom-3 right-3 text-xs font-bold text-white/90">{doneCount} из 4 · {wsBibliks} Б</span>
                  </div>
                  <div className="flex-1 p-4 sm:p-5 space-y-3">
                    <h3 className="font-display text-base sm:text-lg font-extrabold leading-snug">{ws.id === 1 ? 'Библиотечно-информационная деятельность' : ws.id === 2 ? 'Издательское дело' : 'Креативный менеджмент в библиотечно-информационной деятельности'}</h3>
                    <p className="text-sm text-white/90 leading-relaxed">{card.summary}</p>
                  </div>
                  <div className="px-4 sm:px-5 pb-5 flex flex-col gap-2">
                    <button type="button" onClick={() => onNavigate({ view: 'workshop', workshop: ws.id, task: nextTaskIdx })} className="min-h-[48px] rounded-2xl px-3 inline-flex items-center justify-center gap-2 font-display font-bold text-xs sm:text-sm text-white hover:brightness-110 transition-all shadow-[0_8px_18px_rgba(0,0,0,.25)]" style={{ backgroundColor: theme.btn }}>{doneCount === 0 ? 'Начать проф-трек' : doneCount === 4 ? 'Пройти ещё раз' : 'Продолжить проф-трек'} <ArrowRight className="w-4 h-4" /></button>
                    {doneCount === 4 && <button type="button" onClick={() => onNavigate({ view: 'showcase', workshop: ws.id })} className="text-white/90 text-xs inline-flex items-center justify-center gap-1"><CheckCircle2 className="w-4 h-4" /> Посмотреть итог</button>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. Interactive Educational Programs Navigator + Full-Width Research & Practice Base */}
        <section className="bg-white rounded-3xl p-5 sm:p-7 border border-[#13294b]/12 shadow-md space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#13294b]/10 pb-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#c41e2e] inline-flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4" />
                <span>Образовательные программы кафедры БИД</span>
              </div>
              <h2 className="font-display font-extrabold text-lg sm:text-2xl text-[#13294b] mt-0.5">
                Направления подготовки кафедры библиотечно-информационной деятельности
              </h2>
            </div>
          </div>

          {/* 6 Program Tabs (СПО БИД, Базовое ВО БИД, Профиль Креативный менеджмент в БИД, Издательское дело, Магистратура, Аспирантура) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5">
            {DEPARTMENT_PROGRAMS.map((prog) => {
              const active = prog.id === activeProgram.id;
              return (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => setSelectedProgramId(prog.id)}
                  className={`p-3 rounded-2xl text-left border-2 transition-all flex flex-col justify-between gap-1.5 ${
                    active
                      ? 'bg-[#13294b] text-white border-[#13294b] shadow-sm'
                      : 'bg-[#f6f8fc] hover:bg-[#e9effa] text-[#13294b] border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-mono-tabular text-[11px] font-extrabold px-2 py-0.5 rounded-md ${
                        active ? 'bg-[#0284c7] text-white' : 'bg-white text-[#135c75]'
                      }`}
                    >
                      {prog.code}
                    </span>
                    {prog.isNew ? (
                      <span className="px-1.5 py-0.5 rounded bg-[#c41e2e] text-white font-mono-tabular text-[9px] font-extrabold uppercase">
                        ПРОФИЛЬ NEW!
                      </span>
                    ) : (
                      <span
                        className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                          active ? 'bg-white/15 text-[#7dd3fc]' : 'bg-[#13294b]/8 text-[#13294b]/70'
                        }`}
                      >
                        {prog.id === 'spo-bid'
                          ? 'СПО'
                          : prog.id === 'bak-bid-base' || prog.id === 'bak-pub'
                            ? 'Бакалавриат'
                            : prog.id === 'mag-bid'
                              ? 'Магистратура'
                              : 'Аспирантура'}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-extrabold leading-snug line-clamp-2">
                      {prog.id === 'spo-bid' || prog.id === 'bak-bid-base'
                        ? 'Библиотечно-информационная деятельность'
                        : prog.id === 'bak-bid'
                          ? 'Креативный менеджмент в библиотечно-информационной деятельности'
                          : prog.id === 'bak-pub'
                            ? 'Издательское дело'
                            : prog.id === 'mag-bid'
                              ? 'Управление БИД'
                              : 'Библиотековедение и книговедение'}
                    </div>
                    <div
                      className={`text-[10px] mt-0.5 truncate ${
                        active ? 'text-white/75' : 'text-[#13294b]/65'
                      }`}
                    >
                      {prog.duration}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Program Detailed Card */}
          <div className="rounded-2xl bg-[#f6f8fc] border border-[#13294b]/10 p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-lg text-white font-mono-tabular text-xs font-extrabold"
                    style={{ backgroundColor: activeProgram.accentHex }}
                  >
                    {activeProgram.code}
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#135c75]">
                    {activeProgram.level}
                  </span>
                  {activeProgram.isNew && (
                    <span className="px-2 py-0.5 rounded-lg bg-[#c41e2e] text-white text-[11px] font-extrabold">
                      NEW! Профиль направления 51.03.06 БИД
                    </span>
                  )}
                </div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#13294b]">
                  {activeProgram.title} — {activeProgram.profile}
                </h3>
                <p className="text-xs sm:text-sm text-[#13294b]/80 leading-relaxed">
                  {activeProgram.summary}
                </p>
              </div>

              {activeProgram.linkedWorkshop && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({
                      view: 'workshop',
                      workshop: activeProgram.linkedWorkshop!,
                      task: getNextTaskIdx(activeProgram.linkedWorkshop!),
                    })
                  }
                  className="min-h-[42px] px-4 rounded-xl text-white font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm shrink-0"
                  style={{ backgroundColor: activeProgram.accentHex }}
                >
                  <span>Попробовать в Проф-треке 0{activeProgram.linkedWorkshop}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-white p-4 border border-[#13294b]/8 space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#135c75] inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Чему научат</span>
                </div>
                <ul className="space-y-1.5 text-xs text-[#13294b]">
                  {activeProgram.whatYouLearn.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#157a4f] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-white p-4 border border-[#13294b]/8 space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#c41e2e] inline-flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Кем и где можно работать</span>
                </div>
                <ul className="space-y-1.5 text-xs text-[#13294b]">
                  {activeProgram.careers.map((item) => (
                    <li key={item} className="flex items-start gap-1.5 font-bold">
                      <ArrowRight className="w-3.5 h-3.5 text-[#c41e2e] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-[#13294b]/10 text-[11px] text-[#13294b]/75 space-y-1">
                  {activeProgram.whereToWork.map((place) => (
                    <div key={place} className="flex items-start gap-1">
                      <MapPin className="w-3 h-3 text-[#135c75] shrink-0 mt-0.5" />
                      <span>{place}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-white p-4 border border-[#13294b]/8 space-y-2.5 text-xs text-[#13294b]">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#13294b] inline-flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Поступление и практика</span>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-[#13294b]/60">
                    Вступительные испытания:
                  </div>
                  <div className="font-bold mt-0.5">{activeProgram.exams}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-[#13294b]/60">
                    Форма и срок обучения:
                  </div>
                  <div className="font-bold mt-0.5 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#135c75]" />
                    <span>{activeProgram.duration}</span>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-[#13294b]/60">
                    Где проходит практика:
                  </div>
                  <div className="font-semibold mt-0.5">{activeProgram.practice}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width Styled Block: Научная и практическая база кафедры БИД */}
          <div
            className="rounded-2xl bg-[#13294b] text-white p-5 sm:p-6 space-y-4 border border-white/10 shadow-md"
            style={{ background: 'linear-gradient(135deg, #0f223d 0%, #13294b 55%, #1b3a69 100%)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#7dd3fc]">
                <FlaskConical className="w-4 h-4 shrink-0" />
                <span>Научная и практическая база кафедры БИД БГИИК</span>
              </div>
              <span className="text-xs text-white/75 font-semibold">
                Реальные площадки практики, исследований и всероссийских форумов
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {DEPARTMENT_RESEARCH_HIGHLIGHTS.map((item, idx) => {
                const badges = [
                  'Лаборатория и база практики',
                  'Научная школа кафедры',
                  'Всероссийский форум',
                  'Конференция молодых учёных',
                ];
                return (
                  <div
                    key={item}
                    className="rounded-2xl bg-white/10 hover:bg-white/14 transition-colors border border-white/15 p-4 flex flex-col justify-start gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#38bdf8]/20 border border-[#7dd3fc]/40 text-[#7dd3fc] font-mono-tabular text-[10px] font-extrabold">
                        0{idx + 1} · {badges[idx] ?? 'Наука и практика'}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-white/95 leading-snug">
                      {item}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
