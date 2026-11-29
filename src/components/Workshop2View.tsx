import React, { useCallback, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen, Box,
  Check,
  CheckCircle2,
  Eye,
  Layers,
  Printer,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Type,
  XCircle,
} from 'lucide-react';
import { MEDIA } from '../game/assets';
import {
  EDITORIAL_PITCHES,
  PROOF_DEFECTS,
  ProofDefect,
  WORKSHOPS,
} from '../game/knigogradData';
import { FeedbackState, KnigogradSave, TaskProgress } from '../game/knigogradTypes';
import { soundEngine } from '../game/sound';
import { MissionBanner } from './MissionBanner';
import { PageLayoutPuzzle } from './PageLayoutPuzzle';
import { ProjectShowcase3D } from './ProjectShowcase3D';

interface Workshop2ViewProps {
  taskIdx: number;
  isShowcase: boolean;
  progress: TaskProgress[];
  save: KnigogradSave;
  onSelectTask: (idx: number) => void;
  onOpenShowcase: () => void;
  onNextWorkshop: () => void;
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

const MAIN_ARTICLE_TITLE = 'Кем я стану, когда вырасту: гид по выбору профессии без паники';
const SECOND_ARTICLE_TITLE = 'Первая сессия и жизнь в вузе: честные советы от второкурсников';

/* ---- Task 2 (Cover Designer) options ---- */
const COVER_HEADLINES = [
  { id: 'dry', label: 'Информационный отчёт о профессиональной ориентации школьников № 4' },
  { id: 'clickbait', label: 'ШОК! 90% выпускников ошибаются с профессией — срочно проверь себя!' },
  { id: 'strong', label: MAIN_ARTICLE_TITLE },
] as const;

const COVER_ARTS = [
  { id: 'arch', label: 'Прогулка студентов по городу', img: MEDIA.studioArch },
  { id: 'music', label: 'Школьники и студенты обсуждают выбор профессии', img: MEDIA.sceneFestivalComics },
  { id: 'print', label: 'Встреча со второкурсниками в читальном зале', img: MEDIA.sceneSmmFestival },
] as const;

const COVER_STYLES = [
  {
    id: 'lowcontrast',
    label: 'Светлый текст без затемнения',
    desc: 'Буквы сливаются с фоном — заголовок плохо читается',
    icon: Eye,
  },
  {
    id: 'cluttered',
    label: 'Пёстрые рамки и кричащие наклейки',
    desc: 'Лишние детали перегружают обложку и отвлекают от темы номера',
    icon: Layers,
  },
  {
    id: 'clean',
    label: 'Чистая обложка с хорошим контрастом',
    desc: 'Крупное название журнала, мягкое затемнение снизу и чёткий заголовок',
    icon: Type,
  },
] as const;

const COVER_CREDITS = [
  { id: 'none', label: 'Ничего не подписывать (без автора и возраста)' },
  { id: 'wrong', label: 'Фото из интернета · 18+' },
  { id: 'good', label: 'Фото: Алексей Климов · 12+' },
] as const;

const COVER_STEPS = [
  { idx: 0, tab: '1. Заголовок', prompt: 'Выбери точный журнальный заголовок на обложку:' },
  { idx: 1, tab: '2. Картинка', prompt: 'Подбери иллюстрацию к главной статье о выборе профессии:' },
  { idx: 2, tab: '3. Читаемость', prompt: 'Выбери оформление, при котором текст чётко читается:' },
  { idx: 3, tab: '4. Подпись и 12+', prompt: 'Укажи автора снимка (Алексей Климов) и возрастной знак 12+:' },
] as const;

/* ---- Task 3 (Pre-Print Page Verification) ---- */
const PROOF_PAGES: {
  idx: number;
  tab: string;
  defId: ProofDefect['id'];
  rule: string;
  question: string;
}[] = [
  {
    idx: 0,
    tab: '1. Обложка',
    defId: 'age',
    rule: 'Журнал «Культура» выходит для школьников и студентов — возрастной знак на обложке должен быть 12+.',
    question: 'На обложке указан неверный знак. Что поставить вместо «18+»?',
  },
  {
    idx: 1,
    tab: '2. Содержание',
    defId: 'page',
    rule: `Главная статья «${MAIN_ARTICLE_TITLE}» начинается на странице 8.`,
    question: 'В содержании допущена опечатка в номере страницы. Какую страницу указать?',
  },
  {
    idx: 2,
    tab: '3. Стр. 8–9',
    defId: 'author',
    rule: 'Снимок для главной статьи сделал фотограф Алексей Климов — по закону нужно указать его имя.',
    question: 'Как правильно подписать снимок вместо «Фото: из интернета»?',
  },
  {
    idx: 3,
    tab: '4. Стр. 14',
    defId: 'caption',
    rule: 'На странице 14 опубликован материал с честными советами второкурсников о первой сессии и жизни в вузе.',
    question: 'Под иллюстрацией осталась подпись от другой статьи. Какая подпись правильная?',
  },
];

export const Workshop2View: React.FC<Workshop2ViewProps> = ({
  taskIdx,
  isShowcase,
  progress,
  save,
  onSelectTask,
  onOpenShowcase,
  onNextWorkshop,
  onOpen3D,
  onRecordMistake,
  onUseHint,
  onCompleteTask,
  onShowError,
}) => {
  const wsMeta = WORKSHOPS[1];

  /* ---- Task 0: Approve / Reject Editorial Queue ---- */
  const [pitchIdx, setPitchIdx] = useState(0);
  const [approvedIds, setApprovedIds] = useState<string[]>([]);
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const [pitchFeedback, setPitchFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  /* ---- Task 1: Modular Grid Page Layout Progress ---- */
  const [layoutPlacedCount, setLayoutPlacedCount] = useState(0);
  const [layoutFilledCells, setLayoutFilledCells] = useState(0);

  /* ---- Task 2: Live Magazine Cover Designer ---- */
  const [coverStep, setCoverStep] = useState<number>(0);
  const [coverHeadline, setCoverHeadline] = useState<'dry' | 'clickbait' | 'strong'>('dry');
  const [coverArt, setCoverArt] = useState<'arch' | 'print' | 'music'>('arch');
  const [coverStyle, setCoverStyle] = useState<'lowcontrast' | 'cluttered' | 'clean'>('lowcontrast');
  const [coverCredit, setCoverCredit] = useState<'none' | 'wrong' | 'good'>('none');

  /* ---- Task 3: Pre-Print Page Check ---- */
  const [proofPageIdx, setProofPageIdx] = useState<number>(0);
  const [proofValues, setProofValues] = useState<Record<ProofDefect['id'], string>>({
    age: PROOF_DEFECTS.age.bad,
    page: PROOF_DEFECTS.page.bad,
    author: PROOF_DEFECTS.author.bad,
    caption: PROOF_DEFECTS.caption.bad,
  });
  const [proofFeedback, setProofFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  /* ---- Showcase Page Flip ---- */
  const [readerPage, setReaderPage] = useState<number>(0);

  /* ---- Task 0 Logic ---- */
  const isPitchDecided = (id: string) => approvedIds.includes(id) || rejectedIds.includes(id);
  const decidedPitchCount = approvedIds.length + rejectedIds.length;
  const activePitch = EDITORIAL_PITCHES[pitchIdx] ?? EDITORIAL_PITCHES[0];

  const handlePitchVote = (decision: 'approve' | 'reject') => {
    const pitch = activePitch;
    if (!pitch || isPitchDecided(pitch.id)) return;

    const shouldApprove = pitch.idealSlot !== null;

    if (decision === 'approve' && !shouldApprove) {
      onRecordMistake(0);
      setPitchFeedback({ ok: false, text: pitch.rejectHint });
      return;
    }

    if (decision === 'reject' && shouldApprove) {
      onRecordMistake(0);
      setPitchFeedback({
        ok: false,
        text: `Статья «${pitch.title}» проверена и с разрешением на публикацию — её стоит взять в номер.`,
      });
      return;
    }

    const nextApproved = decision === 'approve' ? [...approvedIds, pitch.id] : approvedIds;
    const nextRejected = decision === 'reject' ? [...rejectedIds, pitch.id] : rejectedIds;

    if (decision === 'approve') {
      soundEngine.playPaperSlide();
      setApprovedIds(nextApproved);
      setPitchFeedback({
        ok: true,
        text: `Взято в номер! Материал «${pitch.title}» добавлен в выпуск «Культура · № 01».`,
      });
    } else {
      soundEngine.playStampThud();
      setRejectedIds(nextRejected);
      setPitchFeedback({
        ok: true,
        text:
          pitch.id === 'arch'
            ? 'Верно! Чужие фотографии без согласия авторов публиковать нельзя.'
            : 'Верно! Скрытую рекламу под видом редакционной статьи в журнал не берём.',
      });
    }

    const totalDone = nextApproved.length + nextRejected.length;
    if (totalDone >= EDITORIAL_PITCHES.length) {
      setTimeout(() => {
        onCompleteTask(0, {
          success: true,
          title: 'Статьи в первый выпуск отобраны!',
          body: 'Ты пропустил в журнал 2 проверенных материала с правами на иллюстрации и отклонил заявку с чужими фото без разрешения и скрытую рекламу.',
          lesson:
            'Редактор всегда проверяет авторские права на иллюстрации и отделяет честные материалы от скрытой рекламы.',
          nextActionLabel: 'Сверстать полосу статьи (шаг 2)',
          onNext: 'next_task',
        });
      }, 650);
    } else {
      const nextIdx = EDITORIAL_PITCHES.findIndex(
        (p) => !nextApproved.includes(p.id) && !nextRejected.includes(p.id)
      );
      if (nextIdx !== -1) {
        setTimeout(() => {
          setPitchIdx(nextIdx);
          setPitchFeedback(null);
        }, 650);
      }
    }
  };

  /* ---- Task 1 Logic (Modular Grid Page Layout) ---- */
  const handleLayoutProgress = useCallback((placedCount: number, filledCells: number) => {
    setLayoutPlacedCount(placedCount);
    setLayoutFilledCells(filledCells);
  }, []);

  const handleCompleteLayout = () => {
    onCompleteTask(1, {
      success: true,
      title: 'Полоса статьи свёрстана по модульной сетке!',
      body: 'Все 6 элементов полосы статьи «Кем я стану, когда вырасту: гид по выбору профессии без паники» точно размещены по модульной сетке 4 × 5 с соблюдением композиционного баланса.',
      lesson:
        'Модульная сетка структурирует полосу издания: она задаёт чёткую визуальную иерархию заголовков, текстовых колонок, иллюстраций и врезок, сохраняя единый стиль всего номера.',
      nextActionLabel: 'Собрать обложку журнала (шаг 3)',
      onNext: 'next_task',
    });
  };

  /* ---- Task 2 Logic (Cover Designer) ---- */
  const coverReadyCount =
    (coverHeadline === 'strong' ? 1 : 0) +
    (coverArt === 'music' ? 1 : 0) +
    (coverStyle === 'clean' ? 1 : 0) +
    (coverCredit === 'good' ? 1 : 0);

  const handleCheckTask2 = () => {
    if (coverHeadline !== 'strong') {
      onRecordMistake(2);
      setCoverStep(0);
      onShowError(
        'Проверь шаг 1 · Заголовок',
        'Выбери точный журнальный заголовок — без канцелярского отчёта и кликбейта.'
      );
      return;
    }
    if (coverArt !== 'music') {
      onRecordMistake(2);
      setCoverStep(1);
      onShowError(
        'Проверь шаг 2 · Картинка',
        'Подбери иллюстрацию, которая соответствует главной статье номера — о выборе профессии без паники.'
      );
      return;
    }
    if (coverStyle !== 'clean') {
      onRecordMistake(2);
      setCoverStep(2);
      onShowError(
        'Проверь шаг 3 · Читаемость',
        'Выбери чистое оформление с хорошим контрастом — так заголовок сразу читается и не сливается с фоном.'
      );
      return;
    }
    if (coverCredit !== 'good') {
      onRecordMistake(2);
      setCoverStep(3);
      onShowError(
        'Проверь шаг 4 · Подпись и знак 12+',
        'На обложке нужно указать автора снимка (Алексей Климов) и возрастную маркировку 12+.'
      );
      return;
    }

    soundEngine.playSuccessChime();
    onCompleteTask(
      2,
      {
        success: true,
        title: 'Обложка журнала «Культура · № 01» утверждена!',
        body: 'Точный заголовок, подходящая иллюстрация, аккуратный контраст и корректная подпись автора со знаком 12+.',
        lesson:
          'Хорошая обложка сразу объясняет тему номера, чётко читается и соблюдает требования к авторству и маркировке.',
        nextActionLabel: 'Проверить страницы перед печатью (шаг 4)',
        onNext: 'next_task',
      },
      { magazineHeadline: MAIN_ARTICLE_TITLE }
    );
  };

  /* ---- Task 3 Logic (Pre-Print Verification) ---- */
  const activeProofPage = PROOF_PAGES[proofPageIdx] ?? PROOF_PAGES[0];
  const activeDefect = PROOF_DEFECTS[activeProofPage.defId];
  const fixedProofCount = PROOF_PAGES.filter(
    (p) => proofValues[p.defId] === PROOF_DEFECTS[p.defId].good
  ).length;
  const isCurrentProofFixed = proofValues[activeProofPage.defId] === activeDefect.good;

  const handleChooseProofFix = (choice: string) => {
    const defId = activeProofPage.defId;
    const isRight = choice === activeDefect.good;

    if (!isRight) {
      onRecordMistake(3);
      setProofFeedback({ ok: false, text: activeDefect.why });
      return;
    }

    soundEngine.playStampThud();
    const nextVals = { ...proofValues, [defId]: choice };
    setProofValues(nextVals);
    setProofFeedback({
      ok: true,
      text: `Исправлено! На странице «${activeProofPage.tab}» установлено верное значение: «${choice}».`,
    });

    const nextUnfixedIdx = PROOF_PAGES.findIndex(
      (p) => nextVals[p.defId] !== PROOF_DEFECTS[p.defId].good
    );
    if (nextUnfixedIdx !== -1) {
      setTimeout(() => {
        setProofPageIdx(nextUnfixedIdx);
        setProofFeedback(null);
      }, 750);
    } else {
      setTimeout(() => {
        handleFinishTask3();
      }, 850);
    }
  };

  const handleFinishTask3 = () => {
    const remainingIdx = PROOF_PAGES.findIndex(
      (p) => proofValues[p.defId] !== PROOF_DEFECTS[p.defId].good
    );
    if (remainingIdx !== -1) {
      onRecordMistake(3);
      setProofPageIdx(remainingIdx);
      setProofFeedback({
        ok: false,
        text: `На странице «${PROOF_PAGES[remainingIdx].tab}» ещё осталась ошибка — выбери верный вариант справа.`,
      });
      return;
    }

    soundEngine.playStampThud();
    onCompleteTask(3, {
      success: true,
      title: 'Журнал «Культура · № 01» подписан в печать!',
      body: 'Ты проверил все 4 страницы перед типографией и исправил каждую ошибку: знак 12+, номер страницы 8 в содержании, имя фотографа Алексея Климова и подпись к материалу на стр. 14.',
      lesson:
        'Выпускающий редактор проверяет макет перед печатью — после запуска тиража исправить ошибку на бумаге уже невозможно.',
      nextActionLabel: 'Полистать готовый журнал',
      onNext: 'showcase',
    });
  };

  const handleHintClick = () => {
    const hints = [
      {
        title: 'Подсказка · Шаг 1',
        body: `Бери в номер 2 проверенные статьи: «${MAIN_ARTICLE_TITLE}» и «${SECOND_ARTICLE_TITLE}». Отклони материал про места для подготовки к экзаменам (чужие фото без разрешения) и заметку про кофейню (скрытая реклама).`,
      },
      {
        title: 'Подсказка · Шаг 2',
        body: 'Один из вариантов компоновки: 1) Заголовок (4×1) в верхний ряд. 2) Иллюстрацию (2×2) слева под заголовком, а Основной текст (2×3) — справа. 3) Цитату (2×1) под иллюстрацией. 4) В нижнем ряду: Чек-лист (3×1) слева и Факт «5 вузов» (1×1) в правом углу.',
      },
      {
        title: 'Подсказка · Шаг 3',
        body: `1. «${MAIN_ARTICLE_TITLE}», 2. «Школьники и студенты обсуждают выбор профессии», 3. «Чистая обложка с хорошим контрастом», 4. «Фото: Алексей Климов · 12+».`,
      },
      {
        title: 'Подсказка · Шаг 4',
        body: 'Обложка → «12+», Содержание → «Стр. 8», Стр. 8–9 → «Фото: Алексей Климов», Стр. 14 → «Второкурсники делятся опытом учёбы в читальном зале вуза».',
      },
    ];
    onUseHint(taskIdx, hints[taskIdx].title, hints[taskIdx].body);
  };

  /* ================= SHOWCASE: FINISHED 4-PAGE MAGAZINE ================= */
  if (isShowcase) {
    const pages = [
      {
        label: 'Обложка',
        content: (
          <div className="relative rounded-2xl overflow-hidden bg-[#13294b] text-white min-h-[380px] flex flex-col justify-between p-6 sm:p-8 shadow-xl">
            <img
              src={MEDIA.sceneFestivalComics}
              alt="Обложка журнала Культура"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d1f3a]/95 via-[#0d1f3a]/40 to-black/25" />
            <div className="relative flex items-center justify-between">
              <span className="font-mono-tabular text-xs font-extrabold tracking-widest bg-[#c41e2e] px-3 py-1 rounded">
                № 01 · КУЛЬТУРА И МЕДИА
              </span>
              <span className="font-mono-tabular text-xs font-extrabold bg-white text-[#13294b] px-2.5 py-1 rounded">
                12+
              </span>
            </div>
            <div className="relative space-y-2 max-w-lg">
              <div className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight">
                КУЛЬТУРА
              </div>
              <p className="text-base sm:text-lg font-bold text-[#7dd3fc]">
                {save.magazineHeadline}
              </p>
              <div className="text-xs text-white/85">
                Фото: Алексей Климов · Также в номере: Первая сессия и жизнь в вузе (стр. 14)
              </div>
            </div>
          </div>
        ),
      },
      {
        label: 'Содержание',
        content: (
          <div className="rounded-2xl bg-[#fbf9f4] p-6 sm:p-8 border border-stone-300 min-h-[380px] space-y-5">
            <div className="text-xs font-semibold text-[#c41e2e]">
              Журнал «Культура» · Содержание номера
            </div>
            <h2 className="font-display font-extrabold text-2xl text-[#13294b]">В этом выпуске</h2>
            <div className="divide-y divide-stone-200 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <div>
                  <div className="font-bold text-[#13294b]">{save.magazineHeadline}</div>
                  <div className="text-xs text-stone-500">
                    Мария Соколова · Фото: Алексей Климов
                  </div>
                </div>
                <span className="font-mono-tabular font-extrabold text-[#c41e2e]">Стр. 8</span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <div>
                  <div className="font-bold text-[#13294b]">{SECOND_ARTICLE_TITLE}</div>
                  <div className="text-xs text-stone-500">Илья Родин · Фото: Анна Лебедева</div>
                </div>
                <span className="font-mono-tabular font-extrabold text-[#c41e2e]">Стр. 14</span>
              </div>
            </div>
          </div>
        ),
      },
      {
        label: 'Стр. 8–9 · Главная статья',
        content: (
          <div className="rounded-2xl bg-[#fbf9f4] p-6 sm:p-8 border border-stone-300 min-h-[380px] grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#c41e2e]">
                Тема номера · Разворот стр. 8–9
              </div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#13294b] leading-snug">
                {save.magazineHeadline}
              </h2>
              <p className="text-sm text-stone-700 leading-relaxed">
                На выбор будущей профессии часто уходит несколько месяцев, а приём документов в вузы
                стартует 20 июня. На дне открытых дверей абитуриенты встречаются с преподавателями и
                студентами.
              </p>
              <p className="text-sm text-stone-700 leading-relaxed">
                Подать документы на бакалавриат можно сразу в пять вузов, а на творческие направления
                часто нужно пройти дополнительное испытание. Спокойный разговор со студентами и
                проба себя в реальных задачах помогают выбрать профессию без лишнего стресса.
              </p>
            </div>
            <figure className="space-y-2">
              <img
                src={MEDIA.sceneFestivalComics}
                alt="Школьники и студенты обсуждают выбор профессии"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover rounded-xl shadow-md"
              />
              <figcaption className="text-xs text-stone-600 font-medium">
                Школьники и студенты обсуждают выбор профессии. Фото: Алексей Климов
              </figcaption>
            </figure>
          </div>
        ),
      },
      {
        label: 'Стр. 14 · Советы студентов',
        content: (
          <div className="rounded-2xl bg-[#fbf9f4] p-6 sm:p-8 border border-stone-300 min-h-[380px] grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <figure className="space-y-2">
              <img
                src={MEDIA.sceneSmmFestival}
                alt="Второкурсники делятся опытом учёбы в читальном зале вуза"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover rounded-xl shadow-md"
              />
              <figcaption className="text-xs text-stone-600 font-medium">
                Второкурсники делятся опытом учёбы в читальном зале вуза. Фото: Анна Лебедева
              </figcaption>
            </figure>
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#135c75]">Студенческая жизнь · Стр. 14</div>
              <h2 className="font-display font-extrabold text-xl text-[#13294b]">
                {SECOND_ARTICLE_TITLE}
              </h2>
              <p className="text-sm text-stone-700 leading-relaxed">
                Студенты второго курса рассказали, как быстро привыкнуть к парам и конспектам,
                зачем сразу подключаться к проектам кафедры и как спокойно подготовиться к первой
                зимней сессии.
              </p>
            </div>
          </div>
        ),
      },
    ];

    return (
      <div className="h-full overflow-y-auto desk-scroll px-4 sm:px-6 lg:px-8 py-6 bg-[#ece8e1]">
        <div className="max-w-5xl mx-auto space-y-5 animate-card-in">
          <div className="rounded-2xl bg-[#c41e2e] text-white p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-white/85">
                Готовый результат · Проф-трек 02
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl mt-1">
                Вышел первый номер журнала «Культура · № 01»!
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectTask(0)}
                className="min-h-[42px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-bold inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> К заданиям
              </button>
              <button
                type="button"
                onClick={onNextWorkshop}
                className="min-h-[42px] px-5 rounded-xl bg-white text-[#c41e2e] hover:bg-rose-50 font-display font-bold text-sm inline-flex items-center gap-2 shadow"
              >
                <span>Дальше: Трек 03 · Креативный менеджмент и медиа</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-5">
            <ProjectShowcase3D
              workshop={2}
              save={save}
              magazinePage={readerPage}
              onFlipMagazinePage={() => {
                soundEngine.playPaperSlide();
                setReaderPage((p) => (p + 1) % pages.length);
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {pages.map((p, idx) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      soundEngine.playPaperSlide();
                      setReaderPage(idx);
                    }}
                    className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-colors ${
                      readerPage === idx
                        ? 'bg-[#c41e2e] text-white'
                        : 'bg-stone-100 hover:bg-stone-200 text-[#13294b]'
                    }`}
                  >
                    {idx + 1}. {p.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={readerPage === 0}
                  onClick={() => setReaderPage((p) => Math.max(0, p - 1))}
                  className="min-h-[36px] px-3 rounded-lg bg-stone-100 disabled:opacity-40 text-xs font-bold text-[#13294b]"
                >
                  ← Назад
                </button>
                <button
                  type="button"
                  disabled={readerPage === pages.length - 1}
                  onClick={() => setReaderPage((p) => Math.min(pages.length - 1, p + 1))}
                  className="min-h-[36px] px-3 rounded-lg bg-stone-100 disabled:opacity-40 text-xs font-bold text-[#13294b]"
                >
                  Дальше →
                </button>
              </div>
            </div>

            <div key={readerPage} className="animate-card-in">
              {pages[readerPage].content}
            </div>

            {/* Flipper Controls Under Page Preview */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-200">
              <button
                type="button"
                disabled={readerPage === 0}
                onClick={() => {
                  soundEngine.playPaperSlide();
                  setReaderPage((p) => Math.max(0, p - 1));
                }}
                className="min-h-[40px] px-4 rounded-xl bg-stone-100 hover:bg-stone-200 disabled:opacity-40 text-xs sm:text-sm font-bold text-[#13294b] inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Предыдущая полоса</span>
              </button>

              <div className="text-xs sm:text-sm font-bold text-[#13294b] font-mono-tabular">
                Полоса {readerPage + 1} из {pages.length}: <span className="text-[#c41e2e]">{pages[readerPage].label}</span>
              </div>

              {readerPage < pages.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPaperSlide();
                    setReaderPage((p) => Math.min(pages.length - 1, p + 1));
                  }}
                  className="min-h-[40px] px-5 rounded-xl bg-[#c41e2e] hover:bg-[#a21725] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-transform active:scale-95"
                >
                  <span>Следующая полоса</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNextWorkshop}
                  className="min-h-[40px] px-5 rounded-xl bg-[#135c75] hover:bg-[#0f485c] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-transform active:scale-95"
                >
                  <span>Дальше к Треку 03</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Dedicated Next Track Action Card at bottom of Showcase */}
          <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <div className="text-xs font-bold text-[#c41e2e] uppercase tracking-wider">
                Трек 02 пройден полностью!
              </div>
              <div className="font-display font-extrabold text-lg text-[#13294b]">
                Журнал «Культура» готов к печати и распространению
              </div>
              <p className="text-xs sm:text-sm text-stone-600">
                Переходи к следующему направлению: организация социокультурного фестиваля и медиакоммуникации.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onSelectTask(0)}
                className="min-h-[44px] px-4 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-700 font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>К заданиям редакции</span>
              </button>
              <button
                type="button"
                onClick={onNextWorkshop}
                className="min-h-[44px] px-6 rounded-xl bg-[#c41e2e] hover:bg-[#a21725] text-white font-display font-bold text-sm inline-flex items-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <span>Перейти к Треку 03: Креативный менеджмент и медиа</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#13294b] text-white p-6 space-y-3">
            <div className="text-xs font-semibold text-sky-300">
              {wsMeta.programCode} · {wsMeta.programProfile}
            </div>
            <p className="text-sm text-white/90 leading-relaxed max-w-3xl">
              Ты прошёл 4 реальных роли в редакции — от отбора заявок и литературной правки до
              создания обложки и проверки макета перед типографией.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {wsMeta.professions.map((p) => (
                <span
                  key={p}
                  className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-white"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ================= ACTIVE TASKS ================= */
  const allDone = progress.every((t) => t.completed);
  const doneCount = progress.filter((t) => t.completed).length;
  const isDarkStage = taskIdx === 2 || taskIdx === 3;
  const stageBgClass = isDarkStage ? 'bg-[#101622]' : 'bg-[#f1ede5]';

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* Compact Track Step Bar */}
      <div
        className={`shrink-0 border-b px-4 sm:px-6 py-2 transition-colors ${
          isDarkStage
            ? 'bg-[#161e2e] border-white/10 text-white'
            : 'bg-white border-stone-200/90 text-[#13294b]'
        }`}
      >
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {wsMeta.tasks.map((t, idx) => {
              const isActive = taskIdx === idx;
              const isDone = progress[idx]?.completed;
              return (
                <button
                  key={t.title}
                  type="button"
                  onClick={() => onSelectTask(idx)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#c41e2e] text-white'
                      : isDone
                        ? isDarkStage
                          ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                          : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : isDarkStage
                          ? 'text-slate-300 hover:bg-white/10'
                          : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <span className="font-mono-tabular opacity-75">{idx + 1}.</span>
                  )}
                  <span>{t.title}</span>
                </button>
              );
            })}
            {allDone && (
              <button
                type="button"
                onClick={onOpenShowcase}
                className="min-h-[34px] px-3.5 rounded-lg text-xs font-bold bg-[#c41e2e] hover:bg-[#a21725] text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm cursor-pointer transition-transform active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Полистать готовый журнал</span>
              </button>
            )}
            <button
              type="button"
              onClick={onNextWorkshop}
              className="min-h-[34px] px-3 rounded-lg text-xs font-bold bg-[#135c75] hover:bg-[#0f485c] text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs cursor-pointer ml-auto"
            >
              <span>Трек 03: Медиа →</span>
            </button>
          </div>
          <span
            className={`text-xs font-mono-tabular hidden sm:inline ${
              isDarkStage ? 'text-slate-400' : 'text-stone-500'
            }`}
          >
            Редактор-издатель · {doneCount} / 4
          </span>
        </div>
      </div>

      {/* Main Stage */}
      <div className={`flex-1 min-h-0 overflow-y-auto desk-scroll px-4 sm:px-6 py-4 ${stageBgClass}`}>
        <div className="max-w-[1180px] mx-auto space-y-4 animate-card-in" key={`w2-t${taskIdx}`}>
          {/* ============ TASK 0: SIMPLE APPROVE / REJECT EDITORIAL REVIEW ============ */}
          {taskIdx === 0 && (
            <>
              <MissionBanner
                image={MEDIA.w2StepPlan}
                imageAlt="Отбор статей в первый номер молодёжного журнала"
                stepLabel="Проф-трек 02 · Шеф-редактор · Шаг 1 из 4"
                title="Редакционный портфель: отбери статьи для молодёжного журнала «Культура»"
                goal="Редакция молодёжного журнала «Культура» начинает подготовку нового печатного номера. Сначала шеф-редактор формирует редакционный портфель — отбирает поступившие авторские заявки. Изучи 4 заявки от авторов: одобри 2 качественные статьи с проверенными авторскими правами на фото, а 2 заявки со скрытой рекламой и чужими снимками из интернета — отклони."
                steps={[
                  { text: 'Прочитай заявку и проверь права на иллюстрации', done: decidedPitchCount > 0 },
                  { text: `Одобри 2 проверенные статьи (${approvedIds.length} из 2)`, done: approvedIds.length === 2 },
                  { text: `Отклони 2 заявки с нарушениями (${rejectedIds.length} из 2)`, done: rejectedIds.length === 2 },
                ]}
                resultPreview="В первый номер «Культуры» отобраны 2 сильных и юридически чистых материала."
                accentColor="#c41e2e"
                proTip={{
                  term: 'Авторское право и реклама',
                  text: 'Редакция обязана получать согласие автора на публикацию любых иллюстраций и не имеет права выдавать платную рекламу за обычную статью.',
                }}
                onHint={handleHintClick}
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT 7 COLS: ONE CLEAN PITCH CARD AT A TIME */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-300 shadow-sm overflow-hidden">
                  <div className="bg-[#182334] text-white px-4 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">
                      Заявка {pitchIdx + 1} из {EDITORIAL_PITCHES.length}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {EDITORIAL_PITCHES.map((p, idx) => {
                        const approved = approvedIds.includes(p.id);
                        const rejected = rejectedIds.includes(p.id);
                        const current = pitchIdx === idx;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playSelectTick();
                              setPitchIdx(idx);
                              setPitchFeedback(null);
                            }}
                            className={`h-7 px-2.5 rounded-md font-mono-tabular text-[11px] font-bold transition-colors ${
                              current
                                ? 'bg-[#c41e2e] text-white'
                                : approved
                                  ? 'bg-emerald-500/25 text-emerald-200'
                                  : rejected
                                    ? 'bg-rose-500/25 text-rose-200'
                                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="relative flex flex-col sm:flex-row gap-4 items-start">
                      <img
                        src={activePitch.img}
                        alt={activePitch.title}
                        referrerPolicy="no-referrer"
                        className="w-full sm:w-44 aspect-[4/3] rounded-xl object-cover border border-stone-200 shrink-0"
                      />
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#c41e2e]">
                          Автор: {activePitch.by} · {activePitch.kind}
                        </div>
                        <h3 className="font-display font-bold text-lg text-[#13294b] leading-snug">
                          {activePitch.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                          {activePitch.summary}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#fbf8f2] border border-stone-200 p-4 space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
                        Комментарий автора к заявке
                      </div>
                      <p className="text-sm text-[#13294b] leading-relaxed font-medium">
                        {activePitch.emailText}
                      </p>
                    </div>

                    {pitchFeedback && (
                      <div
                        className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold border ${
                          pitchFeedback.ok
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900 animate-card-in'
                            : 'bg-rose-50 border-rose-200 text-[#c41e2e] animate-stage-shake'
                        }`}
                      >
                        {pitchFeedback.text}
                      </div>
                    )}

                    {isPitchDecided(activePitch.id) ? (
                      <div
                        className={`rounded-xl px-4 py-3 text-sm font-bold flex items-center gap-2 border ${
                          approvedIds.includes(activePitch.id)
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-rose-50 border-rose-200 text-[#c41e2e]'
                        }`}
                      >
                        {approvedIds.includes(activePitch.id) ? (
                          <>
                            <CheckCircle2 className="w-5 h-5 shrink-0" />
                            <span>Принято в номер «Культура · № 01»</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-5 h-5 shrink-0" />
                            <span>Заявка отклонена редакцией</span>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => handlePitchVote('approve')}
                          className="min-h-[50px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                        >
                          <ThumbsUp className="w-4 h-4 shrink-0" />
                          <span>Взять в номер</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePitchVote('reject')}
                          className="min-h-[50px] px-4 rounded-xl bg-rose-50 hover:bg-[#c41e2e] text-[#c41e2e] hover:text-white border-2 border-rose-200 hover:border-[#c41e2e] font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                        >
                          <ThumbsDown className="w-4 h-4 shrink-0" />
                          <span>Отклонить заявку</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT 5 COLS: SIMPLE ISSUE SUMMARY BOARD */}
                <aside className="lg:col-span-5 bg-white rounded-2xl border border-stone-300 shadow-sm p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                    <div>
                      <div className="text-[11px] font-semibold text-[#c41e2e]">
                        Журнал «Культура · № 01»
                      </div>
                      <div className="font-display font-bold text-base text-[#13294b]">
                        Итог отбора ({decidedPitchCount} / 4)
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold text-emerald-800 flex items-center justify-between">
                      <span>✓ Берём в номер</span>
                      <span className="font-mono-tabular">{approvedIds.length} / 2</span>
                    </div>
                    {approvedIds.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-3.5 text-xs text-stone-500 text-center">
                        Одобренные статьи появятся здесь
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {approvedIds.map((id) => {
                          const p = EDITORIAL_PITCHES.find((item) => item.id === id);
                          if (!p) return null;
                          return (
                            <div
                              key={id}
                              className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 flex items-center gap-3 animate-stamp-pop"
                            >
                              <img
                                src={p.img}
                                alt={p.title}
                                referrerPolicy="no-referrer"
                                className="w-14 aspect-[4/3] rounded-lg object-cover shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#13294b] line-clamp-1">
                                  {p.title}
                                </div>
                                <div className="text-[11px] text-emerald-800">{p.by} · В номере</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-stone-200">
                    <div className="text-xs font-bold text-[#c41e2e] flex items-center justify-between">
                      <span>✕ Отклонено редакцией</span>
                      <span className="font-mono-tabular">{rejectedIds.length} / 2</span>
                    </div>
                    {rejectedIds.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-3.5 text-xs text-stone-500 text-center">
                        Отклонённые заявки попадут сюда
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {rejectedIds.map((id) => {
                          const p = EDITORIAL_PITCHES.find((item) => item.id === id);
                          if (!p) return null;
                          return (
                            <div
                              key={id}
                              className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 flex items-center justify-between gap-2 text-xs animate-stamp-pop"
                            >
                              <span className="font-semibold text-[#13294b] truncate">{p.title}</span>
                              <span className="font-mono-tabular text-[10px] font-bold text-[#c41e2e] shrink-0">
                                {p.id === 'arch' ? 'НЕТ ПРАВ' : 'РЕКЛАМА'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </aside>
              </div>
            </>
          )}

          {/* ============ TASK 1: MODULAR GRID PAGE LAYOUT (TETRIS-STYLE COMPOSITION) ============ */}
          {taskIdx === 1 && (
            <>
              <MissionBanner
                image={MEDIA.w2StepEdit}
                imageAlt="Вёрстка журнальной полосы по модульной сетке"
                stepLabel="Проф-трек 02 · Дизайнер-верстальщик · Шаг 2 из 4"
                title="Вёрстка полосы: собери страницу статьи как конструктор по модульной сетке"
                goal="В издательстве страница журнала называется «полосой». Чтобы текст, заголовки и фотографии читались легко и не наползали друг на друга, верстальщик собирает полосу по модульной сетке. Собери статью как конструктор: размести все 6 блоков на сетке 4 × 5 так, чтобы заголовок встал в верхний ряд, а текст и иллюстрации заполнили полосу ровно и без пробелов."
                steps={[
                  { text: 'Поставь заголовок статьи в верхний ряд полосы', done: layoutPlacedCount >= 1 },
                  {
                    text: `Размести остальные блоки без пробелов (${layoutFilledCells} из 20 клеток)`,
                    done: layoutFilledCells === 20,
                  },
                  { text: 'Утверди готовую вёрстку полосы', done: progress[1].completed },
                ]}
                accentColor="#c41e2e"
                proTip={{
                  term: 'Модульная сетка вёрстки',
                  text: 'Система горизонтальных и вертикальных направляющих, разделяющая полосу издания на равные модули. Она задаёт единый ритм вёрстки, обеспечивает композиционный баланс текста, иллюстраций и врезок и повышает читаемость издания.',
                }}
                onHint={handleHintClick}
              />

              <PageLayoutPuzzle
                completed={progress[1].completed}
                onProgressChange={handleLayoutProgress}
                onComplete={handleCompleteLayout}
              />
            </>
          )}

          {/* ============ TASK 2: LIVE MAGAZINE COVER DESIGNER ============ */}
          {taskIdx === 2 && (
            <>
              <MissionBanner
                dark
                image={MEDIA.w2StepLayout}
                imageAlt="Создание обложки журнала Культура"
                stepLabel="Проф-трек 02 · Арт-директор · Шаг 3 из 4"
                title="Обложка номера: оформи титул журнала «Культура»"
                goal="Обложка журнала — визитная карточка номера. Арт-директор подбирает заголовок главной темы, привлекательную иллюстрацию, контрастную типографику и обязательные реквизиты. Оформи обложку по 4 шагам: выбери точный заголовок, подходящее по теме фото, читаемый стиль шрифта и укажи автора снимка со знаком 12+."
                steps={[
                  {
                    text: 'Выбери точный заголовок и картинку к теме номера',
                    done: coverHeadline === 'strong' && coverArt === 'music',
                  },
                  {
                    text: 'Настрой читаемую обложку и укажи автора со знаком 12+',
                    done: coverStyle === 'clean' && coverCredit === 'good',
                  },
                  {
                    text: 'Нажми «Утвердить обложку»',
                    done: progress[2].completed,
                  },
                ]}
                resultPreview="Готовая обложка первого выпуска журнала «Культура · № 01»."
                accentColor="#38bdf8"
                proTip={{
                  term: 'Читаемость обложки',
                  text: 'Читатель за 2 секунды должен увидеть название журнала, главный заголовок и иллюстрацию — поэтому контраст и порядок важнее лишних украшений.',
                }}
                onHint={handleHintClick}
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT 5 COLS: BIG LIVE MAGAZINE COVER PREVIEW */}
                <div className="lg:col-span-5 flex flex-col items-center">
                  <div className="w-full max-w-[380px] rounded-2xl overflow-hidden shadow-[0_22px_50px_rgba(0,0,0,0.55)] border border-white/15 bg-[#0e1b30] relative aspect-[3/4] flex flex-col justify-between p-5 sm:p-6 text-white">
                    <img
                      src={COVER_ARTS.find((a) => a.id === coverArt)?.img ?? MEDIA.studioPrint}
                      alt="Иллюстрация обложки"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover transition-all duration-500"
                    />

                    {coverStyle === 'clean' && (
                      <div className="absolute inset-0 bg-gradient-to-t from-[#091528]/95 via-[#091528]/35 to-[#091528]/60" />
                    )}
                    {coverStyle === 'cluttered' && (
                      <div className="absolute inset-0 bg-fuchsia-950/35 border-[6px] border-dashed border-yellow-300" />
                    )}

                    <div className="relative z-10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono-tabular text-[11px] font-extrabold px-2.5 py-1 rounded ${
                            coverStyle === 'cluttered'
                              ? 'bg-yellow-300 text-fuchsia-950 -rotate-3'
                              : 'bg-[#c41e2e] text-white'
                          }`}
                        >
                          № 01 · КУЛЬТУРА И МЕДИА
                        </span>
                        {coverCredit !== 'none' && (
                          <span
                            className={`font-mono-tabular text-xs font-extrabold px-2.5 py-1 rounded ${
                              coverCredit === 'good'
                                ? 'bg-white text-[#13294b]'
                                : 'bg-rose-600 text-white'
                            }`}
                          >
                            {coverCredit === 'good' ? '12+' : '18+'}
                          </span>
                        )}
                      </div>

                      <div
                        className={`font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none ${
                          coverStyle === 'lowcontrast'
                            ? 'text-white/55'
                            : coverStyle === 'cluttered'
                              ? 'text-yellow-300 drop-shadow-[0_3px_0_#c41e2e] italic'
                              : 'text-white drop-shadow-md'
                        }`}
                      >
                        КУЛЬТУРА
                      </div>

                      {coverStyle === 'cluttered' && (
                        <div className="inline-block px-2.5 py-1 rounded-full bg-lime-400 text-black text-[10px] font-black uppercase rotate-2">
                          СУПЕР ВЫПУСК! ЧИТАЙ СКОРЕЕ!
                        </div>
                      )}
                    </div>

                    <div className="relative z-10 space-y-2.5">
                      <div
                        className={`rounded-xl transition-all ${
                          coverStyle === 'cluttered'
                            ? 'bg-yellow-300 text-[#13294b] p-3 border-2 border-[#c41e2e] rotate-1'
                            : coverStyle === 'clean'
                              ? 'space-y-1.5'
                              : 'p-1'
                        }`}
                      >
                        <div
                          className={`text-[10px] font-bold uppercase tracking-wider ${
                            coverStyle === 'lowcontrast'
                              ? 'text-white/50'
                              : coverStyle === 'cluttered'
                                ? 'text-[#c41e2e]'
                                : 'text-sky-300'
                          }`}
                        >
                          Главная тема выпуска
                        </div>
                        <h3
                          className={`font-display font-extrabold text-lg sm:text-xl leading-snug ${
                            coverStyle === 'lowcontrast'
                              ? 'text-white/55'
                              : coverStyle === 'cluttered'
                                ? 'text-[#13294b]'
                                : 'text-white'
                          }`}
                        >
                          {COVER_HEADLINES.find((h) => h.id === coverHeadline)?.label}
                        </h3>
                      </div>

                      <div
                        className={`pt-2 border-t flex items-center justify-between text-[10px] font-mono-tabular ${
                          coverStyle === 'lowcontrast'
                            ? 'border-white/15 text-white/45'
                            : 'border-white/25 text-white/85'
                        }`}
                      >
                        <span>
                          {coverCredit === 'none'
                            ? 'Автор снимка не указан'
                            : coverCredit === 'wrong'
                              ? 'Фото из интернета'
                              : 'Фото: Алексей Климов'}
                        </span>
                        <span>БГИИК · БИД</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT 7 COLS: 4 SIMPLE STEP CONTROLS */}
                <aside className="lg:col-span-7 bg-[#1b2230] rounded-2xl p-5 border border-white/10 shadow-xl space-y-4 text-white">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {COVER_STEPS.map((st) => {
                      const active = coverStep === st.idx;
                      const ok =
                        (st.idx === 0 && coverHeadline === 'strong') ||
                        (st.idx === 1 && coverArt === 'music') ||
                        (st.idx === 2 && coverStyle === 'clean') ||
                        (st.idx === 3 && coverCredit === 'good');
                      return (
                        <button
                          key={st.tab}
                          type="button"
                          onClick={() => {
                            soundEngine.playSelectTick();
                            setCoverStep(st.idx);
                          }}
                          className={`min-h-[38px] px-2.5 rounded-lg text-xs font-bold transition-colors flex items-center justify-between gap-1 border ${
                            active
                              ? 'bg-[#c41e2e] border-[#c41e2e] text-white'
                              : ok
                                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <span className="truncate">{st.tab}</span>
                          {ok && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-3">
                    <div className="font-display font-bold text-sm sm:text-base text-white">
                      {COVER_STEPS[coverStep].prompt}
                    </div>

                    {coverStep === 0 && (
                      <div className="space-y-2.5">
                        {COVER_HEADLINES.map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playSelectTick();
                              setCoverHeadline(h.id);
                            }}
                            className={`w-full p-4 rounded-xl text-left border transition-colors ${
                              coverHeadline === h.id
                                ? 'bg-sky-600 border-sky-400 text-white'
                                : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-200'
                            }`}
                          >
                            <div className="text-sm font-bold leading-snug">{h.label}</div>
                          </button>
                        ))}
                      </div>
                    )}

                    {coverStep === 1 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {COVER_ARTS.map((art) => (
                          <button
                            key={art.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playSelectTick();
                              setCoverArt(art.id);
                            }}
                            className={`rounded-xl overflow-hidden border-2 text-left transition-all flex flex-col ${
                              coverArt === art.id
                                ? 'border-sky-400 bg-sky-600/30 text-white'
                                : 'border-white/12 bg-white/5 hover:bg-white/10 text-slate-200'
                            }`}
                          >
                            <img
                              src={art.img}
                              alt={art.label}
                              referrerPolicy="no-referrer"
                              className="w-full aspect-[4/3] object-cover"
                            />
                            <div className="p-2.5 text-xs font-bold leading-snug">{art.label}</div>
                          </button>
                        ))}
                      </div>
                    )}

                    {coverStep === 2 && (
                      <div className="space-y-2.5">
                        {COVER_STYLES.map((st) => {
                          const Icon = st.icon;
                          const active = coverStyle === st.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => {
                                soundEngine.playSelectTick();
                                setCoverStyle(st.id);
                              }}
                              className={`w-full p-3.5 rounded-xl text-left border transition-colors flex items-start gap-3 ${
                                active
                                  ? 'bg-sky-600 border-sky-400 text-white'
                                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-200'
                              }`}
                            >
                              <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                              <div>
                                <div className="text-sm font-bold">{st.label}</div>
                                <div className={`text-xs mt-0.5 ${active ? 'text-white/85' : 'text-slate-400'}`}>
                                  {st.desc}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {coverStep === 3 && (
                      <div className="space-y-2.5">
                        {COVER_CREDITS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playSelectTick();
                              setCoverCredit(c.id);
                            }}
                            className={`w-full p-4 rounded-xl text-left text-sm font-bold border transition-colors ${
                              coverCredit === c.id
                                ? 'bg-sky-600 border-sky-400 text-white'
                                : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-200'
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                    {coverStep > 0 ? (
                      <button
                        type="button"
                        onClick={() => setCoverStep((s) => s - 1)}
                        className="min-h-[42px] px-4 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" /> Назад
                      </button>
                    ) : (
                      <span className="text-xs font-mono-tabular text-slate-400">
                        Готово элементов: {coverReadyCount} / 4
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      {coverStep < 3 && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playSelectTick();
                            setCoverStep((s) => s + 1);
                          }}
                          className="min-h-[42px] px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                        >
                          Дальше <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleCheckTask2}
                        className="min-h-[42px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs sm:text-sm transition-colors"
                      >
                        Утвердить обложку →
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}

          {/* ============ TASK 3: PRE-PRINT CHECK (VISUAL PAGE + CLEAR FIX CHOICES) ============ */}
          {taskIdx === 3 && (
            <>
              <MissionBanner
                dark
                image={MEDIA.w2StepPrint}
                imageAlt="Проверка страниц журнала перед отправкой в типографию"
                stepLabel="Проф-трек 02 · Выпускающий редактор · Шаг 4 из 4"
                title="Проверка макета: исправь неточности перед печатью журнала"
                goal="Перед отправкой номера в типографию выпускающий редактор проверяет готовый макет. Посмотри на страницы журнала слева, найди неточности и выбери правильные исправления."
                steps={[
                  { text: 'Посмотри на выделенное место на макете страницы слева', done: true },
                  { text: `Исправь неточности на всех 4 страницах (${fixedProofCount} из 4)`, done: fixedProofCount === 4 },
                  { text: 'Подпиши проверенный номер в печать', done: progress[3].completed },
                ]}
                resultPreview="Все 4 страницы проверены, журнал «Культура · № 01» готов к печати!"
                accentColor="#f87171"
                proTip={{
                  term: 'Выпускающий редактор',
                  text: 'Специалист, который проводит финальную проверку макета перед типографией: сверяет номера страниц, маркировки и подписи авторов.',
                }}
                onHint={handleHintClick}
              />

              {/* 4 Page Tabs + Sign to Print Button */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1b2432] rounded-2xl px-4 py-3 border border-white/12">
                <div className="flex flex-wrap gap-2">
                  {PROOF_PAGES.map((page, idx) => {
                    const active = proofPageIdx === idx;
                    const fixed = proofValues[page.defId] === PROOF_DEFECTS[page.defId].good;
                    return (
                      <button
                        key={page.tab}
                        type="button"
                        onClick={() => {
                          soundEngine.playPaperSlide();
                          setProofPageIdx(idx);
                          setProofFeedback(null);
                        }}
                        className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
                          active
                            ? 'bg-[#c41e2e] border-[#c41e2e] text-white'
                            : fixed
                              ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                              : 'bg-white/6 border-white/10 text-slate-200 hover:bg-white/12'
                        }`}
                      >
                        {fixed && <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>{page.tab}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleFinishTask3}
                  className={`min-h-[40px] px-5 rounded-xl font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors ${
                    fixedProofCount === 4
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg'
                      : 'bg-white/10 hover:bg-white/15 text-slate-200'
                  }`}
                >
                  <Printer className="w-4 h-4" />
                  <span>Подписать в печать ({fixedProofCount}/4)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT 6 COLS: AUTHENTIC PAGE PREVIEW WITH HIGHLIGHTED SPOT */}
                <div className="lg:col-span-6 bg-[#1b2432] rounded-2xl p-5 border border-white/12 shadow-xl space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="font-bold">Макет страницы · {activeProofPage.tab}</span>
                    <span
                      className={`font-mono-tabular font-bold ${
                        isCurrentProofFixed ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {isCurrentProofFixed ? '✓ Проверено' : 'Обнаружена ошибка'}
                    </span>
                  </div>

                  {/* Page 0: Cover Preview */}
                  {proofPageIdx === 0 && (
                    <div className="relative rounded-xl overflow-hidden bg-[#13294b] text-white min-h-[260px] p-5 flex flex-col justify-between border border-white/15">
                      <img
                        src={MEDIA.sceneFestivalComics}
                        alt="Обложка журнала Культура"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover opacity-45"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#091528]/90 via-[#091528]/30 to-[#091528]/50" />
                      <div className="relative flex items-center justify-between">
                        <span className="font-mono-tabular text-xs font-bold bg-[#c41e2e] px-2.5 py-1 rounded">
                          КУЛЬТУРА · № 01
                        </span>
                        <span
                          className={`px-3.5 py-1 rounded-lg font-mono-tabular text-base font-extrabold border-2 transition-all ${
                            isCurrentProofFixed
                              ? 'bg-emerald-500 text-white border-emerald-200'
                              : 'bg-white text-[#c41e2e] border-[#c41e2e] ring-4 ring-rose-500/35'
                          }`}
                        >
                          {proofValues.age}
                        </span>
                      </div>
                      <div className="relative space-y-1">
                        <div className="font-display font-extrabold text-3xl">КУЛЬТУРА</div>
                        <div className="text-sm font-bold text-sky-200">{MAIN_ARTICLE_TITLE}</div>
                      </div>
                    </div>
                  )}

                  {/* Page 1: Table of Contents Preview */}
                  {proofPageIdx === 1 && (
                    <div className="rounded-xl bg-[#fbf9f4] text-[#13294b] p-5 border border-stone-300 space-y-4">
                      <div className="border-b border-stone-200 pb-2.5">
                        <div className="text-[11px] font-bold text-[#c41e2e]">
                          Журнал «Культура» · № 01
                        </div>
                        <h3 className="font-serif font-bold text-xl mt-0.5">Содержание номера</h3>
                      </div>
                      <div className="divide-y divide-stone-200">
                        <div className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-bold text-sm">{MAIN_ARTICLE_TITLE}</div>
                            <div className="text-xs text-stone-500">Мария Соколова · Главная тема</div>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-lg font-mono-tabular text-sm font-extrabold border-2 shrink-0 transition-all ${
                              isCurrentProofFixed
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-rose-50 border-[#c41e2e] text-[#c41e2e] ring-4 ring-rose-500/20'
                            }`}
                          >
                            {proofValues.page}
                          </span>
                        </div>
                        <div className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-bold text-sm">{SECOND_ARTICLE_TITLE}</div>
                            <div className="text-xs text-stone-500">Илья Родин · Репортаж</div>
                          </div>
                          <span className="px-3 py-1 rounded-lg font-mono-tabular text-sm font-bold bg-stone-100 text-stone-600 shrink-0">
                            Стр. 14
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Page 2: Feature Spread Preview */}
                  {proofPageIdx === 2 && (
                    <div className="rounded-xl bg-[#fbf9f4] text-[#13294b] p-5 border border-stone-300 space-y-3">
                      <div className="text-[11px] font-bold text-[#c41e2e]">
                        Главная статья · Стр. 8–9
                      </div>
                      <h3 className="font-serif font-bold text-lg leading-snug">
                        {MAIN_ARTICLE_TITLE}
                      </h3>
                      <img
                        src={MEDIA.sceneFestivalComics}
                        alt="Школьники и студенты обсуждают выбор профессии"
                        referrerPolicy="no-referrer"
                        className="w-full aspect-[16/10] object-cover rounded-lg border border-stone-200"
                      />
                      <div
                        className={`px-3.5 py-2 rounded-lg border-2 text-xs font-bold transition-all ${
                          isCurrentProofFixed
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                            : 'bg-rose-50 border-[#c41e2e] text-[#c41e2e] ring-4 ring-rose-500/20'
                        }`}
                      >
                        {proofValues.author}
                      </div>
                    </div>
                  )}

                  {/* Page 3: Student Life Article Preview */}
                  {proofPageIdx === 3 && (
                    <div className="rounded-xl bg-[#fbf9f4] text-[#13294b] p-5 border border-stone-300 space-y-3">
                      <div className="text-[11px] font-bold text-[#135c75]">
                        Студенческая жизнь · Стр. 14
                      </div>
                      <h3 className="font-serif font-bold text-lg leading-snug">
                        {SECOND_ARTICLE_TITLE}
                      </h3>
                      <img
                        src={MEDIA.sceneSmmFestival}
                        alt="Второкурсники делятся опытом учёбы в читальном зале вуза"
                        referrerPolicy="no-referrer"
                        className="w-full aspect-[16/10] object-cover rounded-lg border border-stone-200"
                      />
                      <div
                        className={`px-3.5 py-2 rounded-lg border-2 text-xs font-bold transition-all ${
                          isCurrentProofFixed
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                            : 'bg-rose-50 border-[#c41e2e] text-[#c41e2e] ring-4 ring-rose-500/20'
                        }`}
                      >
                        Подпись: {proofValues.caption}
                      </div>
                    </div>
                  )}
                </div>

                {/* RIGHT 6 COLS: CLEAR RULE + 3 SIMPLE FIX BUTTONS */}
                <aside className="lg:col-span-6 bg-[#1b2432] rounded-2xl p-5 border border-white/12 shadow-xl space-y-4 text-white">
                  <div className="rounded-xl bg-amber-400/12 border border-amber-300/30 px-4 py-3 text-xs sm:text-sm text-amber-100 leading-relaxed">
                    <strong className="text-amber-300">Памятка выпуска: </strong>
                    {activeProofPage.rule}
                  </div>

                  <div className="space-y-2.5">
                    <div className="font-display font-bold text-sm sm:text-base text-white leading-snug">
                      {activeProofPage.question}
                    </div>

                    {isCurrentProofFixed ? (
                      <div className="space-y-3">
                        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-3 text-sm font-bold text-emerald-200 flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 shrink-0" />
                          <span>Страница «{activeProofPage.tab}» проверена и исправлена!</span>
                        </div>
                        {fixedProofCount === 4 && (
                          <div className="rounded-xl bg-emerald-500/20 border-2 border-emerald-400 p-4 space-y-2.5 animate-card-in">
                            <div className="font-display font-bold text-sm text-emerald-200 flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-emerald-300" />
                              <span>Все 4 страницы макета исправлены!</span>
                            </div>
                            <p className="text-xs text-emerald-100/90 leading-relaxed">
                              Знак 12+, нумерация, имя фотографа и подпись к снимку выверены. Номер готов к печати!
                            </p>
                            <button
                              type="button"
                              onClick={handleFinishTask3}
                              className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#091528] font-display font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95 cursor-pointer"
                            >
                              <Printer className="w-4 h-4" />
                              <span>Подписать в печать и полистать журнал →</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {activeDefect.alts.map((alt) => (
                          <button
                            key={alt}
                            type="button"
                            onClick={() => handleChooseProofFix(alt)}
                            className="w-full p-4 rounded-xl bg-white/6 hover:bg-sky-600 border border-white/12 hover:border-sky-400 text-left text-sm font-bold text-white transition-colors"
                          >
                            {alt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {proofFeedback && (
                    <div
                      className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold border ${
                        proofFeedback.ok
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200 animate-card-in'
                          : 'bg-rose-500/15 border-rose-400/40 text-rose-200 animate-stage-shake'
                      }`}
                    >
                      {proofFeedback.text}
                    </div>
                  )}
                </aside>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Persistent Bottom Navigation Strip */}
      <div
        className={`shrink-0 border-t px-4 sm:px-6 py-3 transition-colors ${
          isDarkStage
            ? 'bg-[#161e2e] border-white/10 text-white'
            : 'bg-white border-stone-200/90 text-[#13294b]'
        }`}
      >
        <div className="max-w-[1180px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectTask(Math.max(0, taskIdx - 1))}
              disabled={taskIdx === 0}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
                isDarkStage
                  ? 'bg-white/10 hover:bg-white/15 text-white'
                  : 'bg-stone-100 hover:bg-stone-200 text-[#13294b]'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Предыдущий шаг</span>
            </button>

            {onOpen3D && (
              <button
                type="button"
                onClick={onOpen3D}
                className="min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/30"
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
                className="min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-bold bg-[#c41e2e] hover:bg-[#a21725] text-white inline-flex items-center gap-2 shadow-sm transition-transform active:scale-95 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Полистать готовый журнал</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {taskIdx < 3 && (
              <button
                type="button"
                onClick={() => onSelectTask(taskIdx + 1)}
                className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isDarkStage
                    ? 'bg-white/10 hover:bg-white/15 text-white'
                    : 'bg-stone-100 hover:bg-stone-200 text-[#13294b]'
                }`}
              >
                <span>Следующий шаг</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onNextWorkshop}
              className="min-h-[40px] px-5 rounded-xl font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 bg-[#135c75] hover:bg-[#0f485c] text-white shadow transition-all active:scale-95 cursor-pointer"
            >
              <span>Дальше: Трек 03 · Креативный менеджмент и медиа</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
