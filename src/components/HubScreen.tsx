import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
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

const WORKSHOP_CARDS: Record<
  WorkshopId,
  { img: string; roleBadge: string; summary: string }
> = {
  1: {
    img: MEDIA.sceneLibraryDesk,
    roleBadge: 'Трек 01 · Специалист по информационным ресурсам',
    summary:
      'Профессиональный поиск и переработка информации, работа с электронным каталогом и фондом, сверка библиографической записи и создание мультимедийной выставки.',
  },
  2: {
    img: MEDIA.sceneEditorDesk,
    roleBadge: 'Трек 02 · Редактор-издатель',
    summary:
      'Отбор авторских материалов в номер, вёрстка журнальной полосы по модульной сетке, оформление обложки и предпечатная проверка издания перед типографией.',
  },
  3: {
    img: MEDIA.sceneSmmFestival,
    roleBadge: 'Трек 03 · Креативный менеджер проектов',
    summary:
      'Проектирование социокультурных проектов, управление бюджетом гранта и площадками, цифровое продвижение и развитие бренда учреждения культуры.',
  },
};

export const HubScreen: React.FC<HubScreenProps> = ({
  save,
  totalBibliks,
  completedTasks,
  onNavigate,
  onSwitchTo3D,
}) => {
  const [selectedProgramId, setSelectedProgramId] = useState<string>(DEPARTMENT_PROGRAMS[0].id);

  const scrollToTracks = () => {
    const el = document.getElementById('professional-tracks');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };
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
    <div className="h-full overflow-y-auto desk-scroll px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-6xl mx-auto space-y-6 animate-card-in">
        {/* 1. MODERN SBERGRADUATE-STYLE HERO WITH MASCOT («ИНФОПОЛИС БИД») */}
        <section
          className="relative overflow-hidden rounded-3xl bg-[#091527] text-white px-6 py-7 sm:px-8 sm:py-10 shadow-2xl border border-white/15"
          style={{ background: 'linear-gradient(135deg, #071324 0%, #0d1e38 55%, #13395c 100%)' }}
        >
          {/* Animated Ambient Background Glows */}
          <div
            className="pointer-events-none absolute -top-24 -right-16 w-80 h-80 rounded-full bg-[#38bdf8]/25 blur-3xl animate-hero-float"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/4 w-80 h-80 rounded-full bg-[#c41e2e]/25 blur-3xl animate-hero-float"
            style={{ animationDelay: '1.8s' }}
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 7 cols: Punchy Copy & CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#7dd3fc]/30 text-xs sm:text-sm font-extrabold text-[#7dd3fc] tracking-wide">
                  <Sparkles className="w-4 h-4 shrink-0 text-[#ffd66b]" />
                  <span>ИНТЕРАКТИВНЫЙ ПРОФ-КВЕСТ · КАФЕДРА БИД</span>
                </div>
                <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-[38px] leading-tight tracking-tight text-white">
                  Твой старт в мире медиа, книг и креативных проектов
                </h1>
              </div>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
                Попробуй себя в трёх реальных профессиях кафедры БИД: находи редкие издания в фондах,
                верстай молодёжный журнал и запускай фестиваль «Библионочь». Решай кейсы,
                зарабатывай библики и собери своё цифровое портфолио!
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={scrollToTracks}
                  className="min-h-[48px] px-6 rounded-2xl bg-[#c41e2e] hover:bg-[#a21725] active:scale-[0.98] text-white font-display font-extrabold text-sm sm:text-base inline-flex items-center gap-2.5 transition-all shadow-lg cursor-pointer"
                >
                  <span>Выбрать направление</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {onSwitchTo3D && (
                  <button
                    type="button"
                    onClick={onSwitchTo3D}
                    className="min-h-[48px] px-5 rounded-2xl bg-white/12 hover:bg-white/20 active:scale-[0.98] text-white font-display font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-all border border-white/20 cursor-pointer shadow-sm"
                  >
                    <Box className="w-4 h-4 text-[#ffd66b]" />
                    <span>3D-тур по Инфополису</span>
                  </button>
                )}
              </div>

              {/* Quick stats pills */}
              <div className="grid grid-cols-3 gap-2.5 pt-2 max-w-lg">
                <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2 text-center">
                  <div className="font-display font-extrabold text-lg sm:text-xl text-[#7dd3fc] font-mono-tabular">
                    3
                  </div>
                  <div className="text-[11px] font-bold text-white/80">проф-трека</div>
                </div>
                <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2 text-center">
                  <div className="font-display font-extrabold text-lg sm:text-xl text-[#7dd3fc] font-mono-tabular">
                    12
                  </div>
                  <div className="text-[11px] font-bold text-white/80">практических кейсов</div>
                </div>
                <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2 text-center">
                  <div className="font-display font-extrabold text-lg sm:text-xl text-[#ffd66b] font-mono-tabular">
                    36
                  </div>
                  <div className="text-[11px] font-bold text-white/80">библиков на кону</div>
                </div>
              </div>
            </div>

            {/* Right 5 cols: Mascot Presentation (SberGraduate style) */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative group w-full max-w-[340px] sm:max-w-[380px] flex items-center justify-center">
                {/* Glow backlight behind mascot */}
                <div
                  className="absolute inset-0 bg-gradient-to-tr from-[#0284c7]/40 via-[#c41e2e]/30 to-[#ffd66b]/30 blur-2xl rounded-full scale-90 group-hover:scale-100 transition-transform duration-700 pointer-events-none"
                  aria-hidden="true"
                />

                {/* Mascot sticker card */}
                <div className="relative z-10 w-full aspect-square rounded-3xl overflow-hidden bg-black/60 border-2 border-white/20 p-2 sm:p-3 shadow-2xl backdrop-blur-md flex items-center justify-center animate-hero-float">
                  <img
                    src={`${import.meta.env.BASE_URL}mascot_bid_bgiik.jpg`}
                    alt="Маскот Инфополиса БИД · БГИИК"
                    className="w-full h-full object-contain drop-shadow-2xl rounded-2xl transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Floating Speech Bubble */}
                <div className="absolute -top-3 sm:-top-4 -left-2 sm:-left-4 z-20 bg-white text-[#13294b] px-3.5 py-1.5 rounded-2xl shadow-xl border border-stone-200 text-xs sm:text-sm font-display font-extrabold flex items-center gap-1.5 animate-bounce-slow">
                  <span>Привет! Я маскот БИД</span>
                  <span className="text-base" aria-hidden="true">👋</span>
                </div>

                {/* Floating Stat Chip */}
                <div className="absolute -bottom-2 sm:-bottom-3 -right-2 sm:-right-4 z-20 bg-[#13294b]/95 border border-[#7dd3fc]/50 text-white px-3.5 py-2 rounded-2xl shadow-xl flex items-center gap-2 backdrop-blur-md">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <div className="text-left leading-tight">
                    <div className="text-[10px] uppercase font-bold text-sky-300">Кафедра БИД</div>
                    <div className="text-xs font-extrabold">36 библиков в игре</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. GAME RULES RIGHT AFTER THE HERO BANNER */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-[#13294b]/10 shadow-xs space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#e8f3f7] text-[#135c75] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <h2 className="font-display font-extrabold text-base text-[#13294b]">
                1. Попробуй 3 направления
              </h2>
            </div>
            <p className="text-sm text-[#13294b]/75 leading-relaxed">
              Выбирай любое направление кафедры БИД ниже. В каждом тебя ждут 4 практических задания и реальный результат: книжная выставка об океане, молодёжный журнал или фестиваль «Библионочь».
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#13294b]/10 shadow-xs space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#fdecee] text-[#c41e2e] flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <h2 className="font-display font-extrabold text-base text-[#13294b]">
                2. Зарабатывай библики
              </h2>
            </div>
            <ul className="space-y-1 text-xs sm:text-sm text-[#13294b]/80">
              <li className="flex items-center justify-between gap-2">
                <span>С первой попытки без подсказок</span>
                <strong className="font-mono-tabular text-[#157a4f]">+3 библика</strong>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>С одной ошибкой</span>
                <strong className="font-mono-tabular text-[#135c75]">+2 библика</strong>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>С подсказкой или от 2 ошибок</span>
                <strong className="font-mono-tabular text-[#13294b]">+1 библик</strong>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#13294b]/10 shadow-xs space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#eef2f9] text-[#13294b] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="font-display font-extrabold text-base text-[#13294b]">
                3. Сформируй портфолио
              </h2>
            </div>
            <p className="text-sm text-[#13294b]/75 leading-relaxed">
              Набери максимум из 36 библиков за 12 заданий. В финале игра покажет твою диаграмму компетенций во всех трёх сферах культуры и медиа и присвоит профессиональный ранг!
            </p>
          </div>
        </section>

        {/* 3. THREE PROFESSIONAL TRACKS TO PLAY */}
        <div id="professional-tracks" className="flex flex-wrap items-baseline justify-between gap-2 scroll-mt-6">
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#13294b]">
              Выбери профессиональный трек
            </h2>
            <p className="text-sm text-[#13294b]/70">
              Проходить треки можно в любом порядке — прогресс и заработанные библики сохраняются
              автоматически.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {onSwitchTo3D && (
              <button
                type="button"
                onClick={onSwitchTo3D}
                className="min-h-[42px] px-4 rounded-xl bg-[#13294b] hover:bg-[#1e3d6e] text-white text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-2 shadow-sm whitespace-nowrap"
              >
                <Box className="w-4 h-4 text-[#7dd3fc]" />
                <span>Открыть 3D-тур</span>
              </button>
            )}
            
          </div>
        </div>

        {/* 3 Career Track Cards */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {WORKSHOPS.map((ws) => {
            const prog = getTasksProgress(ws.id);
            const doneCount = prog.filter((t) => t.completed).length;
            const wsBibliks = prog.reduce((sum, t) => sum + t.bibliks, 0);
            const nextTaskIdx = getNextTaskIdx(ws.id);
            const card = WORKSHOP_CARDS[ws.id];

            return (
              <article
                key={ws.id}
                className="bg-white rounded-3xl overflow-hidden shadow-md border border-[#13294b]/10 flex flex-col justify-between transition-transform hover:-translate-y-1"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-[#13294b] overflow-hidden">
                    <img
                      src={card.img}
                      alt={ws.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.2) 55%, transparent 100%)' }}
                    />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#7dd3fc]">
                        Проф-трек 0{ws.id}
                      </span>
                      <span className="font-mono-tabular text-xs font-extrabold">
                        {doneCount} из 4 заданий · {wsBibliks} Б
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#135c75]">
                        {card.roleBadge}
                      </div>
                      <h3 className="font-display font-extrabold text-lg text-[#13294b] leading-snug mt-0.5">
                        {ws.id === 1
                          ? 'Библиотека и информационные ресурсы'
                          : ws.id === 2
                            ? 'Издательское дело и редакция'
                            : 'Креативный менеджмент и проекты'}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#13294b]/75 leading-relaxed mt-1.5">
                        {card.summary}
                      </p>
                    </div>

                    {/* Compact 4-Stage Summary Chips inside each Track Card */}
                    <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-[#13294b]/10">
                      {ws.tasks.map((task, idx) => {
                        const isDone = prog[idx]?.completed;
                        return (
                          <button
                            key={task.title}
                            type="button"
                            onClick={() =>
                              onNavigate({ view: 'workshop', workshop: ws.id, task: idx })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-colors ${
                              isDone
                                ? 'bg-[#e9f7ef] text-[#157a4f] hover:bg-[#d8f1e3]'
                                : 'bg-[#f4f7fc] text-[#13294b]/80 hover:bg-[#e6edf8]'
                            }`}
                          >
                            {isDone ? (
                              <Check className="w-3 h-3 shrink-0" />
                            ) : (
                              <span className="font-mono-tabular opacity-60">{idx + 1}.</span>
                            )}
                            <span>{task.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ view: 'workshop', workshop: ws.id, task: nextTaskIdx })
                    }
                    className="flex-1 min-h-[46px] rounded-2xl text-white font-display font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-opacity hover:opacity-92 whitespace-nowrap"
                    style={{ backgroundColor: ws.accentBg }}
                  >
                    {doneCount === 0
                      ? 'Запустить проф-трек'
                      : doneCount === 4
                        ? 'Пройти ещё раз'
                        : `Продолжить (шаг ${nextTaskIdx + 1})`}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  {doneCount === 4 && (
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'showcase', workshop: ws.id })}
                      className="min-h-[46px] px-4 rounded-2xl bg-[#e9f7ef] hover:bg-[#d5f0e1] text-[#157a4f] text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Готовый проект
                    </button>
                  )}
                </div>
              </article>
            );
          })}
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
                          ? 'Креативный менеджмент в БИД'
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
