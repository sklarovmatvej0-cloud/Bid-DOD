import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award, Box, Home,
  BarChart3,
  CalendarClock,
  Check,
  CheckCircle2,
  Flame,
  Heart,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { MEDIA } from '../game/assets';
import {
  COMMUNITY_COMMENTS,
  CONCEPT_STEPS,
  EVENT_BUDGET_STEPS,
  SMM_CONSTRUCTOR_STEPS,
  SURVEY_STATS,
  WORKSHOPS,
} from '../game/knigogradData';
import { FeedbackState, KnigogradSave, TaskProgress } from '../game/knigogradTypes';
import { soundEngine } from '../game/sound';
import { MissionBanner } from './MissionBanner';
import { ProjectShowcase3D } from './ProjectShowcase3D';
import { AnimatedNumber } from './VisualEffects';

interface Workshop3ViewProps {
  taskIdx: number;
  isShowcase: boolean;
  progress: TaskProgress[];
  save: KnigogradSave;
  onSelectTask: (idx: number) => void;
  onOpenShowcase: () => void;
  onOpenResults: () => void;
  onOpen3D?: () => void;
  onRecordMistake: (taskIdx: number) => void;
  onUseHint: (taskIdx: number, hintTitle: string, hintBody: string) => void;
  onCompleteTask: (
    taskIdx: number,
    feedback: Omit<FeedbackState, 'bibliksAwarded' | 'alreadyDone'>,
    extraSave?: Partial<KnigogradSave>
  ) => void;
  onShowError: (title: string, body: string) => void;
}

const ZONE_IMAGES: Record<string, string> = {
  main: MEDIA.sceneFestivalStage,
  zones: MEDIA.sceneFestivalComics,
  care: MEDIA.sceneSmmFestival,
};

const SMM_VISUAL_PREVIEWS: Record<string, string> = {
  photo: MEDIA.w3SmmEmptyHall,
  best: MEDIA.w3SmmCards,
};

export const Workshop3View: React.FC<Workshop3ViewProps> = ({
  taskIdx,
  isShowcase,
  progress,
  save,
  onSelectTask,
  onOpenShowcase,
  onOpenResults,
  onOpen3D,
  onRecordMistake,
  onUseHint,
  onCompleteTask,
  onShowError,
}) => {
  const wsMeta = WORKSHOPS[2];

  /* ---- Task 0: Producer Concept & Poster Studio ---- */
  const [conceptStepIdx, setConceptStepIdx] = useState(0);
  const [conceptPicks, setConceptPicks] = useState<Record<string, string>>({});

  /* ---- Task 1: Festival Command Center + Budget & Drag-and-Drop Floorplan ---- */
  const [activeZoneIdx, setActiveZoneIdx] = useState(0);
  const [budgetPicks, setBudgetPicks] = useState<Record<string, string>>({});
  const [overFloorZone, setOverFloorZone] = useState<'main' | 'zones' | 'care' | null>(null);

  /* ---- Task 2: Tabbed SMM Studio + Realistic Smartphone ---- */
  const [smmStepIdx, setSmmStepIdx] = useState(0);
  const [smmCardSlide, setSmmCardSlide] = useState(0);
  const [smmPicks, setSmmPicks] = useState<Record<string, string>>({
    hook: 'dry',
    visual: 'wall',
    cta: 'weak',
    timing: 'late',
  });

  /* ---- Task 3: Community Inbox + Comment Thread ---- */
  const [chatIdx, setChatIdx] = useState(0);
  const [resolvedChats, setResolvedChats] = useState<
    Record<string, { reply: string; guestReaction: string }>
  >({});
  const [chatWarning, setChatWarning] = useState<string | null>(null);

  /* ---- Derived Metrics ---- */
  const budgetMetrics = EVENT_BUDGET_STEPS.reduce(
    (acc, step) => {
      const picked = step.options.find((o) => o.id === budgetPicks[step.id]);
      if (!picked) return acc;
      return {
        cost: acc.cost + picked.cost,
        vibe: acc.vibe + picked.vibe,
        org: acc.org + picked.org,
        count: acc.count + 1,
      };
    },
    { cost: 0, vibe: 0, org: 0, count: 0 }
  );

  const smmMetrics = SMM_CONSTRUCTOR_STEPS.reduce(
    (acc, step) => {
      const picked = step.options.find((o) => o.id === smmPicks[step.id]);
      if (!picked) return acc;
      return {
        likes: acc.likes + picked.likes,
        comments: acc.comments + picked.comments,
        regs: acc.regs + picked.regs,
      };
    },
    { likes: 0, comments: 0, regs: 0 }
  );

  /* ---- Check Task 0 ---- */
  const handleCheckTask0 = () => {
    if (Object.keys(conceptPicks).length < CONCEPT_STEPS.length) {
      onShowError(
        'Заполни все 3 пункта афиши',
        'Выбери формат, название и партнёров слева — они сразу появятся на живой афише справа!'
      );
      return;
    }

    for (let i = 0; i < CONCEPT_STEPS.length; i++) {
      const step = CONCEPT_STEPS[i];
      const chosen = step.options.find((o) => o.id === conceptPicks[step.id]);
      if (!chosen?.isBest) {
        onRecordMistake(0);
        setConceptStepIdx(i);
        onShowError(
          'Афишу можно сделать ярче!',
          chosen?.feedback ?? 'Сверься с данными опроса аудитории.'
        );
        return;
      }
    }

    soundEngine.playStampThud();
    onCompleteTask(
      0,
      {
        success: true,
        title: 'Афиша акции «Библионочь» готова!',
        body: 'Концепция „Библионочи“ готова. Ты выбрал формат с учётом интересов читателей, подготовил понятное название и подобрал партнёров для проведения мероприятия.',
        lesson:
          'В креативном менеджменте социокультурные проекты строят на реальных запросах аудитории, а не «для отчёта».',
        nextActionLabel: 'Распределить грант по площадкам (шаг 2)',
        onNext: 'next_task',
      },
      { festivalName: 'Библионочь: книги, квиз и встречи' }
    );
  };

  /* ---- Check Task 1 ---- */
  const handleCheckTask1 = () => {
    if (budgetMetrics.count < 3) {
      onShowError(
        'Выбери оснащение для всех трёх зон',
        'Отметь по одному варианту в каждой из трёх зон «Библионочи»: Главный зал, Интерактивные зоны и Навигация.'
      );
      return;
    }
    if (budgetMetrics.cost > 300) {
      onRecordMistake(1);
      onShowError(
        `Перерасход гранта: ${budgetMetrics.cost} из 300 тыс. ₽`,
        'Общие расходы превысили 300 000 рублей. Выбери другой вариант оснащения, чтобы уложиться в бюджет.'
      );
      return;
    }
    if (budgetMetrics.vibe < 80 || budgetMetrics.org < 80) {
      onRecordMistake(1);
      onShowError(
        'Нужно больше настроения и порядка',
        'Показатели „Настроение“ и „Порядок“ должны быть не ниже 80%. Попробуй изменить выбранные варианты, не превышая бюджет.'
      );
      return;
    }

    soundEngine.playStampThud();
    onCompleteTask(1, {
      success: true,
      title: `Грант библиотеки распределён! Использовано ${budgetMetrics.cost} из 300 тыс. ₽`,
      body: `Настроение гостей — ${budgetMetrics.vibe}%, порядок — ${budgetMetrics.org}%, и смета укладывается в выделенный грант.`,
      lesson:
        'Менеджер проекта планирует программу мероприятия, распределяет бюджет и учитывает условия его проведения.',
      nextActionLabel: 'Подготовить анонс в соцсетях (шаг 3)',
      onNext: 'next_task',
    });
  };

  /* ---- Check Task 2 ---- */
  const handleCheckTask2 = () => {
    for (let i = 0; i < SMM_CONSTRUCTOR_STEPS.length; i++) {
      const step = SMM_CONSTRUCTOR_STEPS[i];
      const chosen = step.options.find((o) => o.id === smmPicks[step.id]);
      if (!chosen?.isBest) {
        onRecordMistake(2);
        setSmmStepIdx(i);
        onShowError(
          `Игровой прогноз регистраций сейчас: ${smmMetrics.regs} (цель: 400)`,
          chosen?.feedback ??
            'Доработай этот блок поста слева и следи за игровым прогнозом регистраций на экране смартфона.'
        );
        return;
      }
    }

    onCompleteTask(2, {
      success: true,
      title: `Анонс «Библионочи» опубликован! Игровой прогноз регистраций: ${smmMetrics.regs}`,
      body: 'Понятный заголовок, яркие карточки с расписанием площадок, чёткий призыв с кнопкой онлайн-записи и публикация за 5 дней с репостом партнёров.',
      lesson:
        'Специалист по цифровому продвижению в сфере культуры выстраивает структуру анонса: формулирует заголовок, готовит карточки с программой, добавляет ссылку на регистрацию и выбирает время публикации.',
      nextActionLabel: 'Ответить читателям в комментариях (шаг 4)',
      onNext: 'next_task',
    });
  };

  /* ---- Task 3 Live Chat ---- */
  const currentComment = COMMUNITY_COMMENTS[chatIdx];
  const handleSendChatReply = (opt: (typeof COMMUNITY_COMMENTS)[number]['options'][number]) => {
    if (!opt.isBest) {
      onRecordMistake(3);
      setChatWarning(opt.feedback);
      return;
    }

    soundEngine.playSuccessChime();
    setChatWarning(null);
    const reactions: Record<string, string> = {
      cm1: 'Ольга ответила: «Спасибо за быстрый ответ! Обязательно придём с семьёй к 18:30!»',
      cm2: 'Алина ответила: «Здорово, что прислушались! Обязательно придём на следующую акцию!»',
      cm3: 'Кира ответила: «Конечно, делитесь фото! Спасибо за такой тёплый вечер!»',
      cm4: 'Подписчики отметили: «Спасибо за разъяснение — здорово, что вход бесплатный!»',
    };
    const nextResolved = {
      ...resolvedChats,
      [currentComment.id]: {
        reply: opt.label,
        guestReaction: reactions[currentComment.id] ?? 'Читатель доволен ответом!',
      },
    };
    setResolvedChats(nextResolved);

    const nextPending = COMMUNITY_COMMENTS.findIndex((c) => !nextResolved[c.id]);
    if (nextPending !== -1) {
      setTimeout(() => {
        setChatIdx(nextPending);
      }, 900);
    } else {
      setTimeout(() => {
        onCompleteTask(3, {
          success: true,
          title: 'На все четыре комментария даны ответы!',
          body: 'Ты чётко ответил на организационный вопрос, корректно разобрал замечание, спросил согласие на репост фото и спокойно опроверг слух о платном входе.',
          lesson:
            'Комьюнити-менеджер выстраивает доверительный диалог с читателями и формирует постоянное сообщество вокруг библиотеки.',
          nextActionLabel: 'Открыть готовую «Библионочь»',
          onNext: 'showcase',
        });
      }, 750);
    }
  };

  const handleHintClick = () => {
    const hints = [
      {
        title: 'Подсказка · Шаг 1',
        body: 'По опросу 76% поддерживают интерактивный открытый формат: выбери акцию «Библионочь», название «Библионочь: книги, квиз и встречи» и партнёров «Студенческий книжный клуб + локальный книжный магазин».',
      },
      {
        title: 'Подсказка · Шаг 2',
        body: 'Распредели грант библиотеки 300 тыс. ₽ сбалансированно: 1) Квиз о творческих профессиях и встреча с выпускниками (120 тыс.), 2) Фотозона, открытый разговор со студентами и буккроссинг (105 тыс.), 3) Волонтёры, указатели и книжные призы (65 тыс.). Итого 290 тыс. ₽.',
      },
      {
        title: 'Подсказка · Шаг 3',
        body: 'Выбери понятный заголовок про «Библионочь» и свободный вход, яркие карточки с расписанием, призыв написать в комментариях и записаться по ссылке, и публикацию за 5 дней с репостом партнёров.',
      },
      {
        title: 'Подсказка · Шаг 4',
        body: 'Отвечай вежливо и по делу: сразу подскажи время и свободный вход, поблагодари за замечание и назови решение, попроси разрешение на репост фото и спокойно уточни, что вход бесплатный.',
      },
    ];
    onUseHint(taskIdx, hints[taskIdx].title, hints[taskIdx].body);
  };

  /* ================= SHOWCASE: LAUNCHED FESTIVAL ================= */
  if (isShowcase) {
    return (
      <div className="h-full overflow-y-auto desk-scroll px-4 sm:px-6 lg:px-8 py-6 bg-[#0b1626] text-white">
        <div className="max-w-5xl mx-auto space-y-6 animate-card-in">
          <div className="rounded-2xl overflow-hidden bg-[#13294b] text-white border border-white/12 shadow-2xl">
            <div className="relative h-64 sm:h-72">
              <img
                src={MEDIA.sceneSmmFestival}
                alt="Запущенный фестиваль Библионочь"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#13294b] via-[#13294b]/40 to-transparent" />
              <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-sky-300">
                    Готовый результат · Проф-трек 03
                  </div>
                  <h1 className="font-display font-extrabold text-2xl sm:text-4xl mt-1">
                    {save.festivalName}
                  </h1>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectTask(0)}
                    className="min-h-[42px] px-4 rounded-xl bg-white/12 hover:bg-white/22 text-xs sm:text-sm font-semibold"
                  >
                    К заданиям
                  </button>
                  <button
                    type="button"
                    onClick={onOpenResults}
                    className="min-h-[42px] px-5 rounded-xl bg-[#135c75] hover:bg-[#0f495d] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2"
                  >
                    <Home className="w-4 h-4" />
                    <span>Вернуться на главную</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="px-6 pt-6">
              <ProjectShowcase3D workshop={3} save={save} />
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-white/8 border border-white/10 p-4 space-y-2">
                <img
                  src={MEDIA.sceneFestivalStage}
                  alt="Главный зал"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover rounded-lg"
                />
                <div className="font-display font-bold text-sm text-sky-300">Главный зал</div>
                <p className="text-xs text-white/80">
                  Квиз о творческих профессиях и встреча с выпускниками
                </p>
              </div>
              <div className="rounded-xl bg-white/8 border border-white/10 p-4 space-y-2">
                <img
                  src={MEDIA.sceneFestivalComics}
                  alt="Интерактивные зоны"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover rounded-lg"
                />
                <div className="font-display font-bold text-sm text-sky-300">
                  Интерактивные зоны
                </div>
                <p className="text-xs text-white/80">
                  Фотозона, открытый разговор со студентами и буккроссинг
                </p>
              </div>
              <div className="rounded-xl bg-white/8 border border-white/10 p-4 space-y-2">
                <img
                  src={MEDIA.w3SmmCards}
                  alt="Анонс Библионочи в соцсетях"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover rounded-lg"
                />
                <div className="font-display font-bold text-sm text-sky-300">
                  450+ регистраций
                </div>
                <p className="text-xs text-white/80">
                  Понятный анонс и доброжелательные ответы читателям
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Navigation Card */}
          <div className="rounded-2xl bg-white/8 border border-white/15 p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                Все 3 проф-трека пройдены!
              </div>
              <div className="font-display font-extrabold text-lg text-white">
                Фестиваль «Библионочь» успешно спроектирован
              </div>
              <p className="text-xs sm:text-sm text-white/80">
                Ты освоил все 3 профиля кафедры БИД — от фондов и каталога до издательства и социокультурного продюсирования.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onSelectTask(0)}
                className="min-h-[44px] px-4 rounded-xl bg-white/12 hover:bg-white/20 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>К заданиям фестиваля</span>
              </button>
              <button
                type="button"
                onClick={onOpenResults}
                className="min-h-[44px] px-6 rounded-xl bg-[#ffd66b] text-[#13294b] hover:bg-[#ffdf85] font-display font-bold text-sm inline-flex items-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>Завершить игру и перейти на главную</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ================= ACTIVE TASKS ================= */
  const allDone = progress.every((p) => p.completed);
  const doneCount = progress.filter((p) => p.completed).length;
  const pickedFormat = CONCEPT_STEPS[0].options.find((o) => o.id === conceptPicks.format);
  const pickedName = CONCEPT_STEPS[1].options.find((o) => o.id === conceptPicks.name);
  const pickedPartner = CONCEPT_STEPS[2].options.find((o) => o.id === conceptPicks.partner);

  const activeHook = SMM_CONSTRUCTOR_STEPS[0].options.find((o) => o.id === smmPicks.hook);
  const activeCta = SMM_CONSTRUCTOR_STEPS[2].options.find((o) => o.id === smmPicks.cta);
  const activeTiming = SMM_CONSTRUCTOR_STEPS[3].options.find((o) => o.id === smmPicks.timing);

  const activeConceptStep = CONCEPT_STEPS[conceptStepIdx] ?? CONCEPT_STEPS[0];
  const activeSmmStep = SMM_CONSTRUCTOR_STEPS[smmStepIdx] ?? SMM_CONSTRUCTOR_STEPS[0];
  const activeZone = EVENT_BUDGET_STEPS[activeZoneIdx] ?? EVENT_BUDGET_STEPS[0];

  const isBlueprintDark = taskIdx === 1;
  const stageBgClass = isBlueprintDark ? 'bg-[#0c1829] text-white' : 'bg-[#f4f7fc] text-[#13294b]';

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Single Clean Step Navigation Bar */}
      <div
        className={`shrink-0 border-b px-4 sm:px-6 py-2 flex items-center justify-between gap-3 overflow-x-auto ${
          isBlueprintDark
            ? 'bg-[#091321] border-white/10 text-white'
            : 'bg-white border-slate-200/90 text-[#13294b]'
        }`}
      >
        <div className="flex items-center gap-1.5">
          {wsMeta.tasks.map((t, idx) => {
            const done = progress[idx].completed;
            const active = taskIdx === idx;
            return (
              <button
                key={t.title}
                type="button"
                onClick={() => onSelectTask(idx)}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? isBlueprintDark
                      ? 'bg-sky-600 text-white'
                      : 'bg-[#13294b] text-white'
                    : done
                      ? isBlueprintDark
                        ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100/80'
                      : isBlueprintDark
                        ? 'bg-white/6 text-slate-300 hover:bg-white/12'
                        : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {done ? (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <span className="font-mono-tabular opacity-80">{idx + 1}.</span>
                )}
                <span>{t.title}</span>
              </button>
            );
          })}
          {allDone && (
            <button
              type="button"
              onClick={onOpenShowcase}
              className="min-h-[36px] px-3.5 rounded-lg bg-sky-100 text-sky-900 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:bg-sky-200/80 cursor-pointer shadow-xs transition-transform active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Готовая «Библионочь»</span>
            </button>
          )}

        </div>

        <div
          className={`hidden md:flex items-center gap-2 text-xs font-mono-tabular shrink-0 ${
            isBlueprintDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          <span>{wsMeta.title}</span>
          <span aria-hidden="true">·</span>
          <span>
            {doneCount} / {wsMeta.tasks.length}
          </span>
        </div>
      </div>

      {/* Main Specialist Workstation Stage */}
      <div className={`flex-1 min-h-0 overflow-y-auto desk-scroll px-4 sm:px-6 py-4 ${stageBgClass}`}>
        <div className="max-w-[1280px] mx-auto space-y-4 animate-card-in" key={`w3-t${taskIdx}`}>
          {/* ============ TASK 0: AUDIENCE INSIGHTS + CITY LIGHTBOX POSTER STUDIO ============ */}
          {taskIdx === 0 && (
            <>
              <MissionBanner
                image={MEDIA.sceneSmmFestival}
                imageAlt="Планирование культурного проекта в отделе креативного менеджмента"
                stepLabel="Проф-трек 03 · Креативный менеджер · Шаг 1 из 4"
                title="Концепция проекта: собери городскую афишу «Библионочи»"
                goal="Изучи результаты опроса читателей и подготовь концепцию „Библионочи“. Выбери формат мероприятия, название для афиши и партнёров, которые помогут провести событие."
                steps={[
                  {
                    text: 'Изучи данные опроса читателей и выбери формат акции',
                    done: Boolean(conceptPicks.format),
                  },
                  {
                    text: 'Подбери название для главной афиши и электронного билета',
                    done: Boolean(conceptPicks.name),
                  },
                  {
                    text: 'Выбери профильных партнёров и утверди концепцию',
                    done: Boolean(conceptPicks.partner),
                  },
                ]}
                resultPreview="Собрана городская афиша и электронный пригласительный билет «Библионочи»."
                accentColor="#13294b"
                proTip={{
                  term: 'Концепция социокультурного проекта',
                  text: 'Замысел события, основанный на интересах аудитории: формат, запоминающееся название и партнёры, которые усилят программу.',
                }}
                onHint={handleHintClick}
              />

              {/* Streamlined Audience Survey Strip */}
              <div className="rounded-xl bg-[#fbf9f5] border border-stone-300 px-4 py-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#13294b]">
                    <BarChart3 className="w-4 h-4 text-[#135c75]" />
                    <span>Результаты опроса гостей библиотеки</span>
                  </span>
                  <span className="text-[11px] text-stone-500 font-mono-tabular">
                    Опрошено 420 читателей
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {SURVEY_STATS.map((st) => (
                    <div key={st.label} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-stone-700 leading-snug">{st.label}</span>
                        <span
                          className={`font-mono-tabular font-bold shrink-0 ${
                            st.percent > 50 ? 'text-emerald-700' : 'text-[#c41e2e]'
                          }`}
                        >
                          {st.percent}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-stone-200 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${st.percent}%`,
                            backgroundColor: st.percent > 50 ? '#157a4f' : '#c41e2e',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT 7 COLS: PRODUCER CONCEPT BOARD */}
                <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-stone-300 shadow-sm space-y-4">
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-stone-100">
                    {CONCEPT_STEPS.map((st, idx) => {
                      const picked = Boolean(conceptPicks[st.id]);
                      const isCurrent = conceptStepIdx === idx;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playSelectTick();
                            setConceptStepIdx(idx);
                          }}
                          className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                            isCurrent
                              ? 'bg-[#13294b] text-white shadow-xs'
                              : picked
                                ? 'bg-white text-emerald-800'
                                : 'text-stone-600 hover:text-[#13294b]'
                          }`}
                        >
                          {picked && <Check className="w-3.5 h-3.5 shrink-0" />}
                          <span className="truncate">
                            {idx === 0 ? '1. Формат' : idx === 1 ? '2. Название' : '3. Партнёры'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-3">
                    <div className="font-display font-bold text-sm sm:text-base text-[#13294b]">
                      {activeConceptStep.title}
                    </div>
                    <div className="space-y-2.5">
                      {activeConceptStep.options.map((opt) => {
                        const selected = conceptPicks[activeConceptStep.id] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playSelectTick();
                              setConceptPicks((prev) => ({
                                ...prev,
                                [activeConceptStep.id]: opt.id,
                              }));
                            }}
                            className={`w-full p-4 rounded-xl border text-left transition-all ${
                              selected
                                ? 'bg-[#13294b] text-white border-[#13294b]'
                                : 'bg-stone-50 hover:bg-stone-100/90 text-[#13294b] border-stone-200'
                            }`}
                          >
                            <div className="text-xs sm:text-sm font-bold leading-snug">
                              {opt.label}
                            </div>
                            <div
                              className={`text-[11px] mt-1 ${
                                selected ? 'text-white/80' : 'text-stone-500'
                              }`}
                            >
                              {opt.sub}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-2">
                    {conceptStepIdx > 0 ? (
                      <button
                        type="button"
                        onClick={() => setConceptStepIdx((s) => s - 1)}
                        className="min-h-[40px] px-4 rounded-lg bg-stone-100 hover:bg-stone-200 text-[#13294b] text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <ArrowLeft className="w-4 h-4" /> Назад
                      </button>
                    ) : (
                      <div />
                    )}

                    {conceptStepIdx < CONCEPT_STEPS.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playSelectTick();
                          setConceptStepIdx((s) => s + 1);
                        }}
                        className="min-h-[40px] px-5 rounded-lg bg-[#13294b] hover:bg-[#1e3d6e] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                      >
                        Дальше <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleCheckTask0}
                        className="min-h-[42px] px-5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-display font-bold text-xs sm:text-sm transition-colors"
                      >
                        Утвердить афишу ({Object.keys(conceptPicks).length}/3) →
                      </button>
                    )}
                  </div>
                </div>

                {/* RIGHT 5 COLS: CITY LIGHTBOX BILLBOARD FRAME & PERFORATED TICKET STUB */}
                <div className="lg:col-span-5">
                  {/* Dark Anodized Aluminum City Lightbox Housing */}
                  <div className="rounded-2xl bg-[#18212e] p-3 border-4 border-[#2b374a] shadow-2xl">
                    <div className="rounded-xl overflow-hidden bg-[#0c1a2e] text-white border border-white/12">
                      <div className="relative aspect-[16/10] bg-[#0a1526]">
                        <img
                          src={
                            conceptPicks.format === 'lecture'
                              ? MEDIA.studioArch
                              : conceptPicks.format === 'closed'
                                ? MEDIA.w3SmmTextwall
                                : MEDIA.sceneSmmFestival
                          }
                          alt="Макет городской афиши Библионочи"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-all duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0c1a2e] via-[#0c1a2e]/40 to-transparent" />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 text-[10px] font-mono-tabular font-bold">
                          <span className="px-2 py-0.5 rounded bg-[#c41e2e] text-white">
                            АФИША · БГИИК
                          </span>
                          <span className="px-2 py-0.5 rounded bg-black/70 text-sky-200 inline-flex items-center gap-1">
                            <CalendarClock className="w-3 h-3" /> ПТ · 18:30
                          </span>
                        </div>
                        <div className="absolute bottom-2.5 left-3 right-3 text-[11px] font-medium text-sky-200">
                          {conceptPicks.format === 'fest'
                            ? '18:30 Квиз · 19:30 Мастер-классы · 20:30 Буккроссинг'
                            : 'Нажми на блоки афиши ниже, чтобы настроить программу'}
                        </div>
                      </div>

                      <div className="p-4 space-y-2.5">
                        <button
                          type="button"
                          onClick={() => setConceptStepIdx(1)}
                          className={`w-full text-left rounded-lg p-3 border transition-colors ${
                            conceptStepIdx === 1
                              ? 'bg-white/12 border-sky-400'
                              : 'bg-white/5 border-white/10 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] text-sky-300 font-medium mb-0.5">
                            <span>Заголовок афиши</span>
                            <span>{pickedName?.isBest ? 'Точно' : 'Настроить'}</span>
                          </div>
                          <div className="font-display font-bold text-base sm:text-lg text-white leading-snug">
                            {pickedName ? pickedName.label : '← Выбери название события'}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setConceptStepIdx(0)}
                          className={`w-full text-left rounded-lg p-3 border transition-colors ${
                            conceptStepIdx === 0
                              ? 'bg-white/12 border-sky-400'
                              : 'bg-white/5 border-white/10 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] text-sky-300 font-medium mb-0.5">
                            <span>Формат программы</span>
                            <span>{pickedFormat?.isBest ? 'По опросу' : 'Настроить'}</span>
                          </div>
                          <div className="text-xs font-semibold text-white/95 leading-relaxed">
                            {pickedFormat ? pickedFormat.label : '← Выбери формат проведения'}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setConceptStepIdx(2)}
                          className={`w-full text-left rounded-lg p-3 border transition-colors ${
                            conceptStepIdx === 2
                              ? 'bg-white/12 border-sky-400'
                              : 'bg-white/5 border-white/10 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] text-emerald-300 font-medium mb-0.5">
                            <span>Партнёры и призовой фонд</span>
                            <span>{pickedPartner?.isBest ? 'Совпадает' : 'Настроить'}</span>
                          </div>
                          <div className="text-xs font-semibold text-white/95 leading-relaxed">
                            {pickedPartner ? pickedPartner.label : '← Выбери партнёров акции'}
                          </div>
                        </button>

                        {/* Perforated Tear-Off Ticket Stub */}
                        <div className="pt-3 mt-1 border-t-2 border-dashed border-white/20 flex items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="text-[10px] font-mono-tabular text-sky-300 font-bold">
                              БИЛЕТ ГОСТЯ · ВХОД СВОБОДНЫЙ
                            </div>
                            <div className="text-xs text-slate-300 inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                              <span>Инфополис БИД · Главный холл</span>
                            </div>
                          </div>
                          <div className="px-2.5 py-1 rounded bg-sky-600 text-white font-mono-tabular text-xs font-bold shrink-0">
                            {Object.keys(conceptPicks).length}/3
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ============ TASK 1: ARCHITECTURAL BLUEPRINT FLOORPLAN & GRANT LEDGER ============ */}
          {taskIdx === 1 && (
            <>
              <MissionBanner
                dark
                image={MEDIA.sceneFestivalStage}
                imageAlt="Площадки и смета гранта библиотеки"
                stepLabel="Проф-трек 03 · Проектный менеджер · Шаг 2 из 4"
                title="Смета и грант: распредели 300 000 ₽ на 3 локации «Библионочи»"
                goal="На проведение „Библионочи“ выделено 300 000 рублей. Подготовь главный зал, интерактивные зоны и навигацию для гостей. Выбери необходимые ресурсы так, чтобы расходы не превысили бюджет, а показатели „Настроение“ и „Порядок“ достигли не менее 80%."
                steps={[
                  {
                    text: 'Оснасти Локацию 1 · Главный зал (18:30 — 20:00)',
                    done: Boolean(budgetPicks.main),
                  },
                  {
                    text: 'Оснасти Локацию 2 · Интерактивные зоны (19:00 — 21:30)',
                    done: Boolean(budgetPicks.zones),
                  },
                  {
                    text: 'Оснасти Локацию 3 · Навигация, волонтёры и призы',
                    done: Boolean(budgetPicks.care),
                  },
                ]}
                resultPreview="Все 3 пространства на карте библиотеки оснащены в пределах гранта 300 тыс. ₽."
                accentColor="#38bdf8"
                proTip={{
                  term: 'Грантовая смета',
                  text: 'Смета — план расходов на проведение мероприятия. В ней учитывают затраты на оборудование, материалы, услуги и другие необходимые ресурсы.',
                }}
                onHint={handleHintClick}
              />

              {/* Dark Grant & KPI Command Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div
                  className={`rounded-xl p-4 border transition-colors ${
                    budgetMetrics.cost > 300
                      ? 'bg-rose-950/70 border-rose-400 animate-stage-shake'
                      : 'bg-[#13233a] border-white/12'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Wallet className="w-4 h-4 text-sky-400" /> Грант (лимит 300 т.₽)
                    </span>
                    <span
                      className={`font-mono-tabular text-base font-bold ${
                        budgetMetrics.cost > 300 ? 'text-rose-300' : 'text-white'
                      }`}
                    >
                      <AnimatedNumber value={budgetMetrics.cost} /> / 300 т.₽
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden mt-2.5">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, (budgetMetrics.cost / 300) * 100)}%`,
                        backgroundColor: budgetMetrics.cost > 300 ? '#f43f5e' : '#38bdf8',
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#13233a] p-4 border border-white/12">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-amber-400" /> Настроение (нужно 80%+)
                    </span>
                    <span
                      className={`font-mono-tabular text-base font-bold ${
                        budgetMetrics.vibe >= 80 ? 'text-emerald-300' : 'text-sky-300'
                      }`}
                    >
                      <AnimatedNumber value={budgetMetrics.vibe} />%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden mt-2.5">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, budgetMetrics.vibe)}%`,
                        backgroundColor: budgetMetrics.vibe >= 80 ? '#34d399' : '#38bdf8',
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#13233a] p-4 border border-white/12">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" /> Порядок (нужно 80%+)
                    </span>
                    <span
                      className={`font-mono-tabular text-base font-bold ${
                        budgetMetrics.org >= 80 ? 'text-emerald-300' : 'text-sky-300'
                      }`}
                    >
                      <AnimatedNumber value={budgetMetrics.org} />%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden mt-2.5">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, budgetMetrics.org)}%`,
                        backgroundColor: budgetMetrics.org >= 80 ? '#34d399' : '#38bdf8',
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT 7 COLS: LOCATION EQUIPMENT CATALOG */}
                <div className="lg:col-span-7 bg-[#13233a] rounded-2xl p-5 border border-white/12 shadow-xl space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {EVENT_BUDGET_STEPS.map((zone, idx) => {
                      const picked = Boolean(budgetPicks[zone.id]);
                      const isCurrent = activeZoneIdx === idx;
                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playSelectTick();
                            setActiveZoneIdx(idx);
                          }}
                          className={`p-3 rounded-xl text-left border transition-colors ${
                            isCurrent
                              ? 'bg-sky-600 text-white border-sky-400'
                              : picked
                                ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
                                : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono-tabular opacity-80">
                            <span>Локация 0{idx + 1}</span>
                            {picked && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </div>
                          <div className="text-xs font-bold mt-0.5 line-clamp-1">
                            {zone.title.replace(/^\d+\.\s*/, '')}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-center rounded-xl bg-[#0c1829] p-3.5 border border-white/10">
                    <img
                      src={ZONE_IMAGES[activeZone.id] ?? MEDIA.sceneSmmFestival}
                      alt={activeZone.title}
                      referrerPolicy="no-referrer"
                      className="w-full sm:w-32 aspect-[4/3] object-cover rounded-lg shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="text-[11px] font-medium text-sky-300">
                        Локация {activeZoneIdx + 1} из 3
                      </div>
                      <h3 className="font-display font-bold text-base text-white">
                        {activeZone.title}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Выбери пакет оснащения или перетащи его прямо на зал на чертеже справа.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {activeZone.options.map((opt) => {
                      const selected = budgetPicks[activeZone.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', `${activeZone.id}:${opt.id}`);
                          }}
                          onDragEnd={() => setOverFloorZone(null)}
                          onClick={() => {
                            soundEngine.playSelectTick();
                            setBudgetPicks((prev) => ({ ...prev, [activeZone.id]: opt.id }));
                          }}
                          className={`w-full p-4 rounded-xl border text-left transition-all cursor-grab active:cursor-grabbing ${
                            selected
                              ? 'bg-sky-600/30 border-sky-400 text-white'
                              : 'bg-white/5 hover:bg-white/10 text-slate-100 border-white/10'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-xs sm:text-sm font-bold leading-snug">
                              {opt.label}
                            </span>
                            <span
                              className={`font-mono-tabular text-xs font-bold px-2.5 py-0.5 rounded shrink-0 ${
                                selected
                                  ? 'bg-sky-500 text-white'
                                  : 'bg-black/35 text-amber-300 border border-white/10'
                              }`}
                            >
                              {opt.cost} тыс. ₽
                            </span>
                          </div>
                          <div className="text-xs mt-1.5 leading-relaxed text-slate-300">
                            {opt.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* RIGHT 5 COLS: ARCHITECTURAL FLOORPLAN BLUEPRINT */}
                <aside className="lg:col-span-5 bg-[#0f1f36] text-white rounded-2xl p-5 border border-sky-400/25 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>Архитектурный план «Библионочи»</span>
                    </div>
                    <span className="font-mono-tabular text-xs text-slate-300">
                      Остаток: <strong className="text-sky-300">{300 - budgetMetrics.cost} т.₽</strong>
                    </span>
                  </div>

                  {/* Blueprint Grid Surface */}
                  <div className="rounded-xl bg-[#081526] bg-[linear-gradient(to_right,rgba(56,189,248,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(56,189,248,0.07)_1px,transparent_1px)] bg-[size:20px_20px] p-3.5 border border-sky-400/30 space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-mono-tabular text-sky-300/80">
                      <span>ЧЕРТЁЖ ЭТАЖА · МАСШТАБ 1:200</span>
                      <span>ГОТОВО {budgetMetrics.count}/3</span>
                    </div>

                    <div className="grid grid-cols-12 gap-2.5">
                      {/* Room 1: Main Hall */}
                      {(() => {
                        const z0 = EVENT_BUDGET_STEPS[0];
                        const p0 = z0.options.find((o) => o.id === budgetPicks[z0.id]);
                        const active = activeZoneIdx === 0;
                        return (
                          <button
                            type="button"
                            onClick={() => setActiveZoneIdx(0)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setOverFloorZone('main');
                            }}
                            onDragLeave={() => setOverFloorZone(null)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setOverFloorZone(null);
                              const payload = e.dataTransfer.getData('text/plain');
                              const [zId, optId] = payload.split(':');
                              if (zId === 'main' && optId) {
                                soundEngine.playStampThud();
                                setBudgetPicks((prev) => ({ ...prev, main: optId }));
                                setActiveZoneIdx(0);
                              }
                            }}
                            className={`col-span-7 rounded-lg p-3 text-left border-2 transition-all flex flex-col justify-between min-h-[112px] ${
                              overFloorZone === 'main'
                                ? 'bg-sky-500/30 border-sky-300 border-dashed scale-[1.02]'
                                : active
                                  ? 'bg-sky-500/20 border-sky-400'
                                  : p0?.isBest
                                    ? 'bg-emerald-500/20 border-emerald-400/50'
                                    : 'bg-[#0e2038]/85 border-white/15 hover:border-sky-400/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-[9px] font-mono-tabular font-bold">
                              <span className="text-sky-300">ЗАЛ 01 · СЦЕНА</span>
                              <span className="text-amber-200">
                                {p0 ? `${p0.cost} т.₽` : '0 т.₽'}
                              </span>
                            </div>
                            <div className="text-[11px] font-bold text-white leading-snug my-1">
                              {p0 ? p0.timeLabel : 'Выбери оснащение зала'}
                            </div>
                            <div className="text-[10px] font-mono-tabular text-slate-300">
                              Настроение +{p0 ? p0.vibe : 0}%
                            </div>
                          </button>
                        );
                      })()}

                      {/* Room 2: Art Zones */}
                      {(() => {
                        const z1 = EVENT_BUDGET_STEPS[1];
                        const p1 = z1.options.find((o) => o.id === budgetPicks[z1.id]);
                        const active = activeZoneIdx === 1;
                        return (
                          <button
                            type="button"
                            onClick={() => setActiveZoneIdx(1)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setOverFloorZone('zones');
                            }}
                            onDragLeave={() => setOverFloorZone(null)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setOverFloorZone(null);
                              const payload = e.dataTransfer.getData('text/plain');
                              const [zId, optId] = payload.split(':');
                              if (zId === 'zones' && optId) {
                                soundEngine.playStampThud();
                                setBudgetPicks((prev) => ({ ...prev, zones: optId }));
                                setActiveZoneIdx(1);
                              }
                            }}
                            className={`col-span-5 rounded-lg p-3 text-left border-2 transition-all flex flex-col justify-between min-h-[112px] ${
                              overFloorZone === 'zones'
                                ? 'bg-sky-500/30 border-sky-300 border-dashed scale-[1.02]'
                                : active
                                  ? 'bg-sky-500/20 border-sky-400'
                                  : p1?.isBest
                                    ? 'bg-emerald-500/20 border-emerald-400/50'
                                    : 'bg-[#0e2038]/85 border-white/15 hover:border-sky-400/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-[9px] font-mono-tabular font-bold">
                              <span className="text-sky-300">ЗАЛ 02 · АРТ</span>
                              <span className="text-amber-200">
                                {p1 ? `${p1.cost} т.₽` : '0 т.₽'}
                              </span>
                            </div>
                            <div className="text-[11px] font-bold text-white leading-snug my-1">
                              {p1 ? p1.timeLabel : 'Оснастить зоны'}
                            </div>
                            <div className="text-[10px] font-mono-tabular text-slate-300">
                              Интерактив +{p1 ? p1.vibe : 0}%
                            </div>
                          </button>
                        );
                      })()}

                      {/* Room 3: Entrance & Navigation */}
                      {(() => {
                        const z2 = EVENT_BUDGET_STEPS[2];
                        const p2 = z2.options.find((o) => o.id === budgetPicks[z2.id]);
                        const active = activeZoneIdx === 2;
                        return (
                          <button
                            type="button"
                            onClick={() => setActiveZoneIdx(2)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setOverFloorZone('care');
                            }}
                            onDragLeave={() => setOverFloorZone(null)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setOverFloorZone(null);
                              const payload = e.dataTransfer.getData('text/plain');
                              const [zId, optId] = payload.split(':');
                              if (zId === 'care' && optId) {
                                soundEngine.playStampThud();
                                setBudgetPicks((prev) => ({ ...prev, care: optId }));
                                setActiveZoneIdx(2);
                              }
                            }}
                            className={`col-span-12 rounded-lg p-3 text-left border-2 transition-all flex items-center justify-between gap-3 ${
                              overFloorZone === 'care'
                                ? 'bg-sky-500/30 border-sky-300 border-dashed scale-[1.01]'
                                : active
                                  ? 'bg-sky-500/20 border-sky-400'
                                  : p2?.isBest
                                    ? 'bg-emerald-500/20 border-emerald-400/50'
                                    : 'bg-[#0e2038]/85 border-white/15 hover:border-sky-400/50'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-[9px] font-mono-tabular font-bold text-sky-300">
                                ХОЛЛ 03 · ГАРДЕРОБ, НАВИГАЦИЯ И ПРИЗЫ
                              </div>
                              <div className="text-[11px] font-bold text-white truncate mt-0.5">
                                {p2 ? p2.timeLabel : 'Нажми, чтобы настроить навигацию и призы'}
                              </div>
                            </div>
                            <span className="font-mono-tabular text-[11px] font-bold text-amber-200 shrink-0">
                              {p2 ? `${p2.cost} т.₽` : '0 т.₽'}
                            </span>
                          </button>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Grant Summary Lines */}
                  <div className="divide-y divide-white/10 text-xs">
                    {EVENT_BUDGET_STEPS.map((zone, idx) => {
                      const picked = zone.options.find((o) => o.id === budgetPicks[zone.id]);
                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() => setActiveZoneIdx(idx)}
                          className="w-full py-2 flex items-center justify-between gap-2 text-left hover:text-sky-300 transition-colors"
                        >
                          <span className="truncate text-slate-300">
                            {zone.title}:{' '}
                            <strong className="text-white">
                              {picked ? picked.timeLabel : 'не выбрано'}
                            </strong>
                          </span>
                          <span className="font-mono-tabular font-bold text-sky-300 shrink-0">
                            {picked ? `${picked.cost} т.₽` : '—'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleCheckTask1}
                    className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm shadow-lg transition-colors"
                  >
                    Утвердить площадки «Библионочи» ({budgetMetrics.count}/3) →
                  </button>
                </aside>
              </div>
            </>
          )}

          {/* ============ TASK 2: SMM CREATOR STUDIO + REALISTIC SMARTPHONE FEED ============ */}
          {taskIdx === 2 && (
            <>
              <MissionBanner
                image={MEDIA.sceneSmmReels}
                imageAlt="Подготовка анонса Библионочи в соцсетях"
                stepLabel="Проф-трек 03 · SMM-специалист · Шаг 3 из 4"
                title="SMM-анонс: оформи публикацию о «Библионочи» для соцсетей"
                goal="Подготовь публикацию о „Библионочи“ для социальных сетей. Выбери заголовок, оформление поста, призыв к регистрации и время размещения анонса. Получи прогноз не менее 400 регистраций."
                steps={[
                  {
                    text: 'Выбери информативный заголовок и карусель карточек с расписанием',
                    done: smmPicks.hook === 'best' && smmPicks.visual === 'best',
                  },
                  {
                    text: 'Добавь призыв с кнопкой онлайн-записи и выбери время публикации',
                    done: smmPicks.cta === 'best' && smmPicks.timing === 'best',
                  },
                  {
                    text: 'Доведи игровой прогноз регистраций до 400 и опубликуй анонс',
                    done: smmMetrics.regs >= 400,
                  },
                ]}
                resultPreview="Готовый SMM-пост с каруселью карточек, кнопкой онлайн-записи и игровым прогнозом регистраций от 400."
                accentColor="#13294b"
                proTip={{
                  term: 'SMM-воронка и CTA',
                  text: 'Хороший анонс рассказывает, что будет на мероприятии, когда оно состоится и как принять участие. Заголовок привлекает внимание, карточки показывают программу, а ссылка помогает зарегистрироваться.',
                }}
                onHint={handleHintClick}
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT 7 COLS: SMM CONTENT COMPOSER */}
                <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
                  {/* 4-Step Segmented Tabs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100">
                    {SMM_CONSTRUCTOR_STEPS.map((st, idx) => {
                      const isCurrent = smmStepIdx === idx;
                      const isBest = smmPicks[st.id] === 'best';
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playSelectTick();
                            setSmmStepIdx(idx);
                          }}
                          className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-between gap-1 ${
                            isCurrent
                              ? 'bg-[#13294b] text-white shadow-xs'
                              : isBest
                                ? 'bg-white text-emerald-800'
                                : 'text-slate-600 hover:text-[#13294b]'
                          }`}
                        >
                          <span className="truncate">{st.title}</span>
                          {isBest && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-display font-bold text-sm sm:text-base text-[#13294b]">
                        {activeSmmStep.title}
                      </div>
                      <span className="text-[11px] text-slate-500">
                        Можно нажимать на блоки прямо в смартфоне →
                      </span>
                    </div>

                    {activeSmmStep.id === 'visual' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {activeSmmStep.options.map((opt) => {
                          const selected = smmPicks[activeSmmStep.id] === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                soundEngine.playSelectTick();
                                setSmmPicks((prev) => ({ ...prev, [activeSmmStep.id]: opt.id }));
                                setSmmCardSlide(0);
                              }}
                              className={`rounded-xl overflow-hidden border-2 text-left transition-all flex flex-col ${
                                selected
                                  ? 'border-[#13294b] shadow-sm'
                                  : 'border-slate-200 opacity-90 hover:opacity-100'
                              }`}
                            >
                              {opt.id === 'wall' ? (
                                <div className="w-full aspect-[4/3] bg-[#e9eef5] p-2.5 flex items-stretch overflow-hidden relative select-none">
                                  <div className="w-full h-full rounded-lg bg-white border border-slate-200/90 shadow-xs p-2 flex flex-col overflow-hidden relative">
                                    <div className="flex items-center justify-between gap-1.5 pb-1.5 mb-1.5 border-b border-slate-100 shrink-0">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        <span className="w-4 h-4 rounded-full bg-slate-300 text-slate-700 text-[7px] font-bold flex items-center justify-center shrink-0">
                                          БН
                                        </span>
                                        <span className="text-[8px] font-bold text-slate-700 truncate">
                                          Библиотека · БГИИК
                                        </span>
                                      </div>
                                      <span className="text-[7px] font-mono-tabular text-slate-400 shrink-0">
                                        3 экрана
                                      </span>
                                    </div>
                                    <div className="relative flex-1 overflow-hidden pr-1.5">
                                      <p className="text-[6.5px] leading-[1.28] text-slate-600 text-justify tracking-[-0.01em]">
                                        Уважаемые читатели и гости библиотеки! Доводим до вашего
                                        сведения, что в ближайшую пятницу в здании библиотеки
                                        состоится ежегодная культурно-просветительская акция
                                        Библионочь, в рамках которой запланировано проведение
                                        тематических мероприятий, интеллектуальной викторины,
                                        творческих мастер-классов, книгообмена и открытых встреч с
                                        приглашёнными авторами в различных читальных залах согласно
                                        утверждённому внутреннему графику работы отделов.
                                        Организаторы напоминают о необходимости своевременного
                                        ознакомления с правилами посещения и предварительной
                                        регистрации участников, подробные сведения о времени начала
                                        каждой площадки, условиях участия в квизе и распределении
                                        аудиторий будут доведены дополнительно в день проведения
                                        вечерней программы на стойке информации в фойе первого
                                        этажа. Просим учитывать возможные изменения в расписании и
                                        приходить заранее без опозданий...
                                      </p>
                                      {/* Subtle scroll track showing 3-screen length */}
                                      <div className="absolute top-0 right-0 bottom-0 w-1 rounded-full bg-slate-100">
                                        <div className="w-full h-1/3 rounded-full bg-slate-300" />
                                      </div>
                                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-white via-white/80 to-transparent" />
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <img
                                  src={SMM_VISUAL_PREVIEWS[opt.id] ?? MEDIA.w3SmmCards}
                                  alt={opt.label}
                                  referrerPolicy="no-referrer"
                                  className="w-full aspect-[4/3] object-cover"
                                />
                              )}
                              <div
                                className={`p-3 text-xs font-semibold leading-snug flex-1 ${
                                  selected
                                    ? 'bg-[#13294b] text-white'
                                    : 'bg-slate-50 text-[#13294b]'
                                }`}
                              >
                                {opt.label}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {activeSmmStep.options.map((opt) => {
                          const selected = smmPicks[activeSmmStep.id] === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                soundEngine.playSelectTick();
                                setSmmPicks((prev) => ({ ...prev, [activeSmmStep.id]: opt.id }));
                              }}
                              className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-colors ${
                                selected
                                  ? 'bg-[#13294b] text-white border-[#13294b]'
                                  : 'bg-slate-50 hover:bg-slate-100 text-[#13294b] border-slate-200'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    {smmStepIdx > 0 ? (
                      <button
                        type="button"
                        onClick={() => setSmmStepIdx((s) => s - 1)}
                        className="min-h-[40px] px-4 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#13294b] text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <ArrowLeft className="w-4 h-4" /> Назад
                      </button>
                    ) : (
                      <div />
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      {smmStepIdx < SMM_CONSTRUCTOR_STEPS.length - 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playSelectTick();
                            setSmmStepIdx((s) => s + 1);
                          }}
                          className="min-h-[40px] px-4 rounded-lg bg-[#13294b] hover:bg-[#1e3d6e] text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          Дальше <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleCheckTask2}
                        className="min-h-[42px] px-5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-display font-bold text-xs sm:text-sm transition-colors"
                      >
                        Опубликовать анонс (прогноз: {smmMetrics.regs}) →
                      </button>
                    </div>
                  </div>
                </div>

                {/* RIGHT 5 COLS: REALISTIC SMARTPHONE SOCIAL FEED */}
                <div className="lg:col-span-5 flex flex-col items-center">
                  <div className="w-full max-w-[365px] rounded-[36px] bg-[#0f172a] p-3 shadow-2xl border-4 border-[#273552] text-white">
                    <div className="flex items-center justify-between px-3 pb-2 text-[10px] font-mono-tabular text-slate-300">
                      <span>18:30</span>
                      <span className="w-16 h-3.5 rounded-full bg-black" />
                      <span>5G · 100%</span>
                    </div>

                    <div className="rounded-[24px] bg-white text-[#13294b] overflow-hidden">
                      {/* Account Header & Timing */}
                      <button
                        type="button"
                        onClick={() => setSmmStepIdx(3)}
                        className={`w-full px-3.5 py-2.5 flex items-center justify-between border-b text-left transition-colors ${
                          smmStepIdx === 3
                            ? 'bg-sky-50 border-sky-400'
                            : 'border-slate-100 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#c41e2e] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                            БН
                          </div>
                          <div className="leading-tight min-w-0">
                            <div className="text-xs font-bold inline-flex items-center gap-1">
                              <span>Библиотека · БГИИК</span>
                              <CheckCircle2 className="w-3 h-3 text-sky-600" />
                            </div>
                            <div className="text-[10px] text-slate-500 font-medium truncate">
                              {activeTiming?.preview}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-tabular text-[10px] text-slate-400 shrink-0">
                          4/4
                        </span>
                      </button>

                      {/* Swipeable Carousel vs Single Photo vs Text Wall */}
                      <div
                        onClick={() => setSmmStepIdx(1)}
                        className={`relative cursor-pointer border-b-2 transition-colors ${
                          smmStepIdx === 1 ? 'border-sky-500' : 'border-transparent'
                        }`}
                      >
                        {smmPicks.visual === 'best' ? (
                          <div className="relative aspect-[16/10] bg-[#13294b] overflow-hidden">
                            <img
                              src={
                                smmCardSlide === 0
                                  ? MEDIA.w3SmmCards
                                  : smmCardSlide === 1
                                    ? MEDIA.sceneFestivalStage
                                    : MEDIA.sceneFestivalComics
                              }
                              alt="Карточка анонса Библионочи"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0d1f3a]/90 via-[#0d1f3a]/25 to-transparent" />
                            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                              <span className="px-2 py-0.5 rounded bg-black/65 text-white font-mono-tabular text-[9px] font-bold">
                                {smmCardSlide + 1} / 3
                              </span>
                              <div
                                className="flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {[0, 1, 2].map((idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => {
                                      soundEngine.playSelectTick();
                                      setSmmCardSlide(idx);
                                    }}
                                    className={`px-2 py-0.5 rounded text-[9px] font-mono-tabular font-bold transition-colors ${
                                      smmCardSlide === idx
                                        ? 'bg-sky-500 text-white'
                                        : 'bg-black/60 text-white/80 hover:bg-black/80'
                                    }`}
                                  >
                                    {idx + 1}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="absolute bottom-2.5 left-3 right-3 text-white">
                              <div className="text-[10px] font-medium text-sky-300">
                                {smmCardSlide === 0
                                  ? 'Слайд 1 · Афиша события'
                                  : smmCardSlide === 1
                                    ? 'Слайд 2 · 18:30 Главный зал'
                                    : 'Слайд 3 · 19:30 Интерактивные зоны'}
                              </div>
                              <div className="font-display font-bold text-xs leading-snug">
                                {smmCardSlide === 0
                                  ? 'Библионочь в пятницу · Вход свободный!'
                                  : smmCardSlide === 1
                                    ? 'Квиз о профессиях и встреча со студентами'
                                    : 'Фотозона, разговор о поступлении и буккроссинг'}
                              </div>
                            </div>
                          </div>
                        ) : smmPicks.visual === 'photo' ? (
                          <div className="relative aspect-[16/10] bg-[#0f172a] overflow-hidden">
                            <img
                              src={MEDIA.w3SmmEmptyHall}
                              alt="Пустой читальный зал библиотеки"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />
                            <div className="absolute bottom-2.5 left-3 right-3 text-white text-[10px] leading-snug">
                              1 фото пустого зала без расписания · подробности и время ищите в тексте ниже.
                            </div>
                          </div>
                        ) : (
                          <div className="bg-slate-50 border-y border-slate-200 p-3.5 space-y-1.5">
                            <div className="text-[10px] font-semibold text-slate-400">
                              Текстовое объявление · без иллюстраций
                            </div>
                            <p className="text-[11px] leading-relaxed text-slate-600 line-clamp-4">
                              Уведомляем читателей о проведении вечерней программы в пятницу. В
                              программе запланированы тематические встречи, викторина и работа
                              творческих площадок согласно расписанию отдела…
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Engagement Bar + Clickable Hook + CTA */}
                      <div className="p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-bold font-mono-tabular">
                          <span className="inline-flex items-center gap-1 text-[#c41e2e]">
                            <Heart className="w-4 h-4 fill-current" />
                            <AnimatedNumber value={smmMetrics.likes} />
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-600">
                            <MessageCircle className="w-4 h-4" />
                            <AnimatedNumber value={smmMetrics.comments} />
                          </span>
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <Users className="w-4 h-4" />
                            <AnimatedNumber value={smmMetrics.regs} /> рег.
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSmmStepIdx(0)}
                          className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                            smmStepIdx === 0
                              ? 'bg-sky-50 border-sky-400'
                              : 'bg-slate-50 border-transparent hover:border-slate-200'
                          }`}
                        >
                          <div className="text-xs font-bold text-[#13294b] leading-snug">
                            {activeHook?.preview}
                          </div>
                          <div className="text-[10px] font-medium text-[#135c75] mt-1">
                            #Библионочь #БГИИК #КафедраБИД
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSmmStepIdx(2)}
                          className={`w-full text-left p-2.5 rounded-lg border transition-colors space-y-1.5 ${
                            smmStepIdx === 2
                              ? 'bg-sky-50 border-sky-400'
                              : 'bg-slate-50 border-transparent hover:border-slate-200'
                          }`}
                        >
                          <div className="text-[11px] text-slate-700 leading-snug">
                            {activeCta?.preview}
                          </div>
                          <div
                            className={`rounded-md text-center py-1.5 text-[11px] font-bold ${
                              smmPicks.cta === 'best'
                                ? 'bg-emerald-700 text-white'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            {smmPicks.cta === 'best'
                              ? 'Записаться на «Библионочь» →'
                              : 'Кнопка регистрации не прикреплена'}
                          </div>
                        </button>

                        <div className="pt-2 border-t border-slate-100 space-y-1">
                          <div className="flex justify-between text-[11px] font-semibold">
                            <span className="text-slate-600">Прогноз регистраций (цель 400)</span>
                            <span
                              className={`font-mono-tabular font-bold ${
                                smmMetrics.regs >= 400 ? 'text-emerald-700' : 'text-[#c41e2e]'
                              }`}
                            >
                              {smmMetrics.regs} / 400
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(100, (smmMetrics.regs / 400) * 100)}%`,
                                backgroundColor: smmMetrics.regs >= 400 ? '#157a4f' : '#0284c7',
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ============ TASK 3: SOCIAL COMMUNITY MODERATION DESK ============ */}
          {taskIdx === 3 && (
            <>
              <MissionBanner
                image={MEDIA.sceneFestivalComics}
                imageAlt="Общение с читателями в комментариях к Библионочи"
                stepLabel="Проф-трек 03 · Комьюнити-менеджер · Шаг 4 из 4"
                title="Работа с аудиторией: ответь на 4 комментария читателей"
                goal="Ты ведёшь страницу библиотеки во время подготовки и проведения „Библионочи“. Поступают вопросы будущих участников, а после мероприятия появляются отзывы. Выбери подходящий ответ от имени библиотеки для каждой ситуации."
                steps={[
                  { text: 'Прочитай комментарий читателя ниже', done: true },
                  {
                    text: 'Выбери грамотный ответ от лица библиотеки',
                    done: Object.keys(resolvedChats).length > 0,
                  },
                  {
                    text: 'Разбери все 4 комментария подписчиков',
                    done: Object.keys(resolvedChats).length === 4,
                  },
                ]}
                resultPreview="На все четыре комментария даны ответы. Участники получили необходимую информацию, а библиотека учла замечания гостей."
                accentColor="#13294b"
                proTip={{
                  term: 'Комьюнити-менеджмент',
                  text: 'Специалист отвечает на вопросы подписчиков, реагирует на отзывы и уточняет недостоверную информацию. Важно общаться вежливо, давать конкретные ответы и учитывать замечания участников.',
                }}
                onHint={handleHintClick}
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT 4 COLS: SOCIAL INBOX QUEUE */}
                <div className="lg:col-span-4 bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                  <div className="relative aspect-[16/9]">
                    <img
                      src={MEDIA.w3SmmCards}
                      alt="Анонс Библионочи"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f1f36]/90 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3.5 right-3.5 text-white font-display font-bold text-xs flex items-center justify-between">
                      <span>Обсуждение „Библионочи“</span>
                      <span className="font-mono-tabular text-sky-300">
                        {Object.keys(resolvedChats).length} / 4
                      </span>
                    </div>
                  </div>

                  <div className="p-3 space-y-1.5">
                    {COMMUNITY_COMMENTS.map((c, idx) => {
                      const done = Boolean(resolvedChats[c.id]);
                      const active = chatIdx === idx;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playSelectTick();
                            setChatIdx(idx);
                            setChatWarning(null);
                          }}
                          className={`w-full p-2.5 rounded-xl text-left flex items-center justify-between gap-2.5 transition-colors border ${
                            active
                              ? 'bg-[#13294b] text-white border-[#13294b]'
                              : done
                                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                                : 'bg-slate-50 text-[#13294b] border-transparent hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-full font-display font-bold text-xs flex items-center justify-center shrink-0 ${
                                active
                                  ? 'bg-sky-600 text-white'
                                  : done
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-200 text-[#13294b]'
                              }`}
                            >
                              {c.author[0]}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">{c.author}</div>
                              <div
                                className={`text-[10px] truncate ${
                                  active ? 'text-slate-300' : 'text-slate-500'
                                }`}
                              >
                                {c.tag}
                              </div>
                            </div>
                          </div>
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                          ) : (
                            <span
                              className={`text-[10px] font-semibold shrink-0 ${
                                active ? 'text-sky-300' : 'text-slate-400'
                              }`}
                            >
                              {active ? 'Открыто' : 'Ждёт'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* RIGHT 8 COLS: COMMUNITY COMMENT THREAD */}
                <div className="lg:col-span-8 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-full bg-[#c41e2e] text-white font-display font-bold text-sm flex items-center justify-center">
                        {currentComment.author[0]}
                      </span>
                      <div>
                        <div className="font-display font-bold text-sm text-[#13294b]">
                          {currentComment.author} · {currentComment.role}
                        </div>
                        <div className="text-[11px] font-medium text-slate-500">
                          {currentComment.tag}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                      Обращение {chatIdx + 1} / {COMMUNITY_COMMENTS.length}
                    </span>
                  </div>

                  {/* Subscriber Comment Bubble */}
                  <div className="rounded-2xl rounded-tl-sm bg-slate-50 border border-slate-200 p-4 text-sm sm:text-[15px] font-semibold text-[#13294b] leading-relaxed">
                    {currentComment.text}
                  </div>

                  {/* Official Verified Library Reply + Guest Reaction */}
                  {resolvedChats[currentComment.id] && (
                    <div className="space-y-2.5 animate-card-in">
                      <div className="rounded-2xl rounded-tr-sm bg-[#13294b] text-white p-4 ml-6 sm:ml-10 text-sm leading-relaxed">
                        <div className="text-[11px] font-semibold text-sky-300 mb-1 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Библиотека · БГИИК (Официальный ответ)</span>
                        </div>
                        <div>{resolvedChats[currentComment.id].reply}</div>
                      </div>
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 p-3.5 text-sm font-semibold">
                        {resolvedChats[currentComment.id].guestReaction}
                      </div>
                    </div>
                  )}

                  {chatWarning && (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm font-semibold text-[#c41e2e] animate-stage-shake">
                      {chatWarning}
                    </div>
                  )}

                  {/* Reply Composer Options */}
                  {!resolvedChats[currentComment.id] && (
                    <div className="space-y-2.5">
                      <div className="text-xs font-semibold text-slate-500">
                        Выбери официальный ответ от лица библиотеки:
                      </div>
                      {currentComment.options.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSendChatReply(opt)}
                          className="w-full p-3.5 rounded-xl bg-slate-50 hover:bg-[#13294b] hover:text-white border border-slate-200 hover:border-[#13294b] text-left text-xs sm:text-sm font-semibold transition-colors flex items-center justify-between gap-3 group"
                        >
                          <span className="leading-snug">{opt.label}</span>
                          <Send className="w-4 h-4 shrink-0 text-[#135c75] group-hover:text-sky-300" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Persistent Bottom Navigation Strip */}
      <div className="shrink-0 bg-[#0f1d32] border-t border-white/10 text-white px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectTask(Math.max(0, taskIdx - 1))}
              disabled={taskIdx === 0}
              className="min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer bg-white/10 hover:bg-white/15 text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Предыдущий шаг</span>
            </button>

            {onOpen3D && (
              <button
                type="button"
                onClick={onOpen3D}
                className="min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer bg-white/10 hover:bg-white/15 text-white border border-white/15"
                title="Перейти в интерактивный 3D-тур Инфополиса"
              >
                <Box className="w-4 h-4 text-[#ffd66b]" />
                <span className="hidden sm:inline">В 3D-тур</span>
              </button>
            )}

            {allDone && (
              <button
                type="button"
                onClick={onOpenShowcase}
                className="min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-bold bg-[#135c75] hover:bg-[#0f495d] text-white inline-flex items-center gap-2 shadow-sm transition-transform active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-sky-300" />
                <span>Посмотреть «Библионочь»</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {taskIdx < 3 ? (
              <button
                type="button"
                onClick={() => onSelectTask(taskIdx + 1)}
                className="min-h-[42px] px-5 sm:px-6 rounded-xl font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 bg-[#38bdf8] hover:bg-[#7dd3fc] text-[#13294b] shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <span>
                  {taskIdx === 0
                    ? 'Смета события (шаг 2)'
                    : taskIdx === 1
                      ? 'SMM-анонс (шаг 3)'
                      : 'Обсуждение акции (шаг 4)'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenResults}
                className="min-h-[42px] px-6 rounded-xl font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 bg-[#ffd66b] text-[#13294b] hover:bg-[#ffdf85] shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>Завершить игру: Твой профиль</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
