import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  GripVertical,
  FileText,
  Hand,
  Paperclip,
  ScanBarcode,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { MEDIA } from '../game/assets';
import {
  CATALOG_BOOKS,
  CatalogBook,
  OCEAN_BOOKS,
  OCEAN_DIVISIONS,
  OceanBook,
  WORKSHOPS,
} from '../game/knigogradData';
import { FeedbackState, KnigogradSave, TaskProgress } from '../game/knigogradTypes';
import { soundEngine } from '../game/sound';
import { MissionBanner } from './MissionBanner';
import { ProjectShowcase3D } from './ProjectShowcase3D';

interface Workshop1ViewProps {
  taskIdx: number;
  isShowcase: boolean;
  progress: TaskProgress[];
  save: KnigogradSave;
  onSelectTask: (idx: number) => void;
  onOpenShowcase: () => void;
  onNextWorkshop: () => void;
  onRecordMistake: (taskIdx: number) => void;
  onUseHint: (taskIdx: number, hintTitle: string, hintBody: string) => void;
  onCompleteTask: (
    taskIdx: number,
    feedback: Omit<FeedbackState, 'bibliksAwarded' | 'alreadyDone'>,
    extraSave?: Partial<KnigogradSave>
  ) => void;
  onShowError: (title: string, body: string) => void;
}

interface ShelfBook {
  id: string;
  title: string;
  author: string;
  code: string;
  department: string;
  cover: string;
  heightClass: string;
  spineColor: string;
  isTarget?: boolean;
  isMisplaced?: boolean;
}

const DESIGN_SHELF_BOOKS: ShelfBook[] = [
  {
    id: 's4-1',
    title: 'История шрифта и книги',
    author: 'В. Белый',
    code: '85.15 / Б43',
    department: 'Графика',
    cover: MEDIA.coverFontHistory,
    heightClass: 'h-[192px]',
    spineColor: '#233b59',
  },
  {
    id: 's4-2',
    title: 'Плакат как искусство',
    author: 'Е. Бекова',
    code: '85.15 / Б42',
    department: 'Графика',
    cover: MEDIA.coverPoster,
    heightClass: 'h-[178px]',
    spineColor: '#7b292e',
  },
  {
    id: 's4-6',
    title: 'Маршруты города',
    author: 'Н. Савина',
    code: '26.8 / С13',
    department: 'Географические науки',
    cover: MEDIA.coverRoutes,
    heightClass: 'h-[186px]',
    spineColor: '#265c47',
    isMisplaced: true,
  },
  {
    id: 's4-4',
    title: 'Модульная сетка',
    author: 'М. Миронова',
    code: '85.15 / М64',
    department: 'Графика',
    cover: MEDIA.coverGrid,
    heightClass: 'h-[180px]',
    spineColor: '#1f4961',
  },
  {
    id: 's4-5',
    title: 'Теория цвета',
    author: 'М. Миронова',
    code: '85.15 / М64',
    department: 'Графика',
    cover: MEDIA.coverColor,
    heightClass: 'h-[190px]',
    spineColor: '#6d3b2b',
  },
  {
    id: 's4-3',
    title: 'Язык формы',
    author: 'М. Миронова',
    code: '85.15 / М64',
    department: 'Графика',
    cover: MEDIA.coverForm,
    heightClass: 'h-[196px]',
    spineColor: '#174e63',
    isTarget: true,
  },
  {
    id: 's4-8',
    title: 'Искусство путешествовать',
    author: 'А. Ветров',
    code: '26.8 / В39',
    department: 'Географические науки',
    cover: MEDIA.coverTravel,
    heightClass: 'h-[174px]',
    spineColor: '#2d6149',
    isMisplaced: true,
  },
  {
    id: 's4-7',
    title: 'Дизайн и город',
    author: 'П. Чернов',
    code: '85.15 / Ч49',
    department: 'Графика',
    cover: MEDIA.coverDesignCity,
    heightClass: 'h-[184px]',
    spineColor: '#364152',
  },
];

const TRAVEL_SHELF_BOOKS: ShelfBook[] = [
  {
    id: 's2-1',
    title: 'Морские открытия',
    author: 'П. Орлов',
    code: '26.8 / О-66',
    department: 'Географические науки',
    cover: MEDIA.oceanDiscoveries,
    heightClass: 'h-[184px]',
    spineColor: '#1d4d4f',
  },
  {
    id: 's2-2',
    title: 'Экспедиция на дно океана',
    author: 'Е. Крылова',
    code: '26.8 / К85',
    department: 'Географические науки',
    cover: MEDIA.oceanExpedition,
    heightClass: 'h-[190px]',
    spineColor: '#1a4259',
  },
];

const BARCODE_BARS = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 1, 2, 2, 1, 3, 1, 2];

export const Workshop1View: React.FC<Workshop1ViewProps> = ({
  taskIdx,
  isShowcase,
  progress,
  save,
  onSelectTask,
  onOpenShowcase,
  onNextWorkshop,
  onRecordMistake,
  onUseHint,
  onCompleteTask,
  onShowError,
}) => {
  const wsMeta = WORKSHOPS[0];

  /* ---- Task 0: Visual Book Catalog ---- */
  const [searchQuery, setSearchQuery] = useState('');
  const [themeChip, setThemeChip] = useState('Все');
  const [yearChip, setYearChip] = useState('Все');
  const [openedBook, setOpenedBook] = useState<CatalogBook | null>(null);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_BOOKS.filter((book) => {
      const okTheme = themeChip === 'Все' || book.theme === themeChip;
      const okYear = yearChip === 'Все' || String(book.year) === yearChip;
      const okQ =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.about.toLowerCase().includes(q);
      return okTheme && okYear && okQ;
    });
  }, [searchQuery, themeChip, yearChip]);

  /* ---- Task 1: Real Drag-and-Drop Systematic Bookshelf ---- */
  const [foundTargetBook, setFoundTargetBook] = useState(false);
  const [movedMisplacedIds, setMovedMisplacedIds] = useState<string[]>([]);
  const [selectedShelfBookId, setSelectedShelfBookId] = useState<string | null>(null);
  const [draggedShelfBookId, setDraggedShelfBookId] = useState<string | null>(null);
  const [shelfOverZone, setShelfOverZone] = useState<'reader' | 'travel' | null>(null);
  const totalMisplacedCount = DESIGN_SHELF_BOOKS.filter((b) => b.isMisplaced).length;

  /* ---- Task 2: Drag-and-Drop Catalog Record Builder ---- */
  const [fixedYear, setFixedYear] = useState(false);
  const [fixedTopic, setFixedTopic] = useState(false);
  const [deskToast, setDeskToast] = useState<string | null>(null);
  const [draggedCatalogTag, setDraggedCatalogTag] = useState<'title' | 'author' | 'year' | 'topic' | null>(null);
  const [selectedCatalogTag, setSelectedCatalogTag] = useState<'title' | 'author' | 'year' | 'topic' | null>(null);
  const [overCatalogField, setOverCatalogField] = useState<'title' | 'author' | 'year' | 'topic' | null>(null);

  /* ---- Task 3: Drag-and-Drop Ocean Exhibition ---- */
  const [sections, setSections] = useState<Record<'life' | 'research' | 'expedition', string[]>>(
    () =>
      save.exhibitionSections.life.length ||
      save.exhibitionSections.research.length ||
      save.exhibitionSections.expedition.length
        ? save.exhibitionSections
        : { life: [], research: [], expedition: [] }
  );
  const [inspectedOceanId, setInspectedOceanId] = useState<string>('life');
  const [draggedOceanId, setDraggedOceanId] = useState<string | null>(null);
  const [overOceanSection, setOverOceanSection] = useState<string | null>(null);
  const [showcaseBook, setShowcaseBook] = useState<OceanBook | null>(null);

  const inspectedOcean = OCEAN_BOOKS.find((b) => b.id === inspectedOceanId) ?? OCEAN_BOOKS[0];
  const assignedIds = useMemo(
    () => new Set([...sections.life, ...sections.research, ...sections.expedition]),
    [sections]
  );
  const totalPlacedOcean = sections.life.length + sections.research.length + sections.expedition.length;

  const assignOceanBook = (bookId: string, secId: 'life' | 'research' | 'expedition') => {
    soundEngine.playPaperSlide();
    setSections((prev) => {
      const cleaned = {
        life: prev.life.filter((id) => id !== bookId),
        research: prev.research.filter((id) => id !== bookId),
        expedition: prev.expedition.filter((id) => id !== bookId),
      };
      if (cleaned[secId].length >= 2) return prev;
      return { ...cleaned, [secId]: [...cleaned[secId], bookId] };
    });
  };

  const removeOceanBook = (bookId: string) => {
    soundEngine.playSelectTick();
    setSections((prev) => ({
      life: prev.life.filter((id) => id !== bookId),
      research: prev.research.filter((id) => id !== bookId),
      expedition: prev.expedition.filter((id) => id !== bookId),
    }));
  };

  /* ---- Task 0 Check ---- */
  const handleGiveBookToReader = (book: CatalogBook) => {
    setOpenedBook(null);
    if (book.id === 'b0') {
      soundEngine.playStampThud();
      onCompleteTask(0, {
        success: true,
        title: 'Точно в цель! «Язык формы» (85.15 / М64)',
        body: 'Поиск по каталогу выполнен точно: книга «Язык формы» найдена и не спутана с другим изданием того же автора и года («Модульная сетка»).',
        lesson:
          'При информационном поиске важно сопоставлять автора, год издания и аннотацию, чтобы безошибочно отличить похожие издания друг от друга.',
        nextActionLabel: 'Перейти к расстановке фонда (шаг 2)',
        onNext: 'next_task',
      });
    } else if (book.id === 'b2') {
      onRecordMistake(0);
      onShowError(
        'Почти, но это другое издание того же автора',
        '«Модульная сетка» тоже написана Мариной Мироновой в 2023 году, но в её аннотации указано, что она о модульных сетках и таблицах. Сравни другие её книги в каталоге!'
      );
    } else {
      onRecordMistake(0);
      onShowError(
        'Читатель ищет другую книгу',
        'Перечитай запрос читателя: обрати внимание на фамилию автора, год издания и тему книги. Используй поиск или фильтры каталога и изучи аннотации.'
      );
    }
  };

  /* ---- Task 1 Drop / Place Handlers ---- */
  const handleDropToReader = (bookId: string | null) => {
    setShelfOverZone(null);
    setDraggedShelfBookId(null);
    if (!bookId) return;
    const book = DESIGN_SHELF_BOOKS.find((b) => b.id === bookId);
    if (!book) return;

    if (book.isTarget) {
      soundEngine.playSuccessChime();
      setFoundTargetBook(true);
      setSelectedShelfBookId(null);
      if (movedMisplacedIds.length >= totalMisplacedCount) {
        triggerTask1Win();
      }
    } else {
      onRecordMistake(1);
      onShowError(
        'Читатель заказывал другое издание',
        `Ты выбрал «${book.title}» (${book.author}). Вспомни, какую именно книгу Марины Мироновой о шрифтах и плакатах ты подобрал в каталоге на шаге 1!`
      );
    }
  };

  const handleDropToTravel = (bookId: string | null) => {
    setShelfOverZone(null);
    setDraggedShelfBookId(null);
    if (!bookId) return;
    const book = DESIGN_SHELF_BOOKS.find((b) => b.id === bookId);
    if (!book) return;

    if (book.isMisplaced) {
      if (movedMisplacedIds.includes(book.id)) return;
      soundEngine.playStampThud();
      const nextMoved = [...movedMisplacedIds, book.id];
      setMovedMisplacedIds(nextMoved);
      setSelectedShelfBookId(null);
      if (foundTargetBook && nextMoved.length >= totalMisplacedCount) {
        triggerTask1Win();
      }
    } else {
      onRecordMistake(1);
      onShowError(
        'Это издание стоит в своём отраслевом отделе',
        `Книга «${book.title}» относится к отделу 85.15 («Графика») и должна остаться на верхнем стеллаже. Проверь отраслевые индексы ББК и тематику остальных книг!`
      );
    }
  };

  const triggerTask1Win = () => {
    setTimeout(() => {
      onCompleteTask(1, {
        success: true,
        title: 'Заказ выполнен, а расстановка фонда исправлена!',
        body: 'Издание «Язык формы» (85.15 / М64) выдано читателю по заказу, а книги «Маршруты города» и «Искусство путешествовать» (индекс ББК 26.8) перенесены в профильный раздел «Географические науки».',
        lesson:
          'В библиотеках применяется систематико-алфавитная расстановка фонда: книги распределяются по отраслевым разделам таблиц ББК (85.15 — графика, 26.8 — географические науки), а внутри каждого раздела располагаются в алфавитном порядке авторов и заглавий.',
        nextActionLabel: 'Сверить запись в каталоге (шаг 3)',
        onNext: 'next_task',
      });
    }, 280);
  };

  /* ---- Task 2 Bibliographic Record Verification & Tag Drop ---- */
  const handleDropCatalogTag = (
    field: 'author' | 'title' | 'year' | 'topic',
    tag: 'author' | 'title' | 'year' | 'topic' | null
  ) => {
    setOverCatalogField(null);
    setDraggedCatalogTag(null);
    if (!tag) return;

    if (field === 'author' || field === 'title') {
      soundEngine.playErrorThud();
      onRecordMistake(2);
      setDeskToast(
        field === 'author'
          ? 'Автор (Елена Крылова) уже указан верно — это поле исправлять не нужно.'
          : 'Заглавие («Экспедиция на дно океана») уже указано верно — это поле исправлять не нужно.'
      );
      setSelectedCatalogTag(null);
      return;
    }

    if (tag !== field) {
      soundEngine.playErrorThud();
      onRecordMistake(2);
      setDeskToast(
        field === 'year'
          ? 'В поле «Год издания» нужно перенести бирку с годом выпуска книги (2022).'
          : 'В поле «Предметная рубрика» нужно перенести бирку с темой книги («Глубоководные экспедиции»).'
      );
      setSelectedCatalogTag(null);
      return;
    }

    if (field === 'year' && !fixedYear) {
      soundEngine.playPencilMark();
      setFixedYear(true);
      setSelectedCatalogTag(null);
      setDeskToast('Ошибка №1 исправлена! Год издания уточнён: 2022.');
      if (fixedTopic) triggerTask2Win();
    }

    if (field === 'topic' && !fixedTopic) {
      soundEngine.playPencilMark();
      setFixedTopic(true);
      setSelectedCatalogTag(null);
      setDeskToast('Ошибка №2 исправлена! Предметная рубрика: «Глубоководные экспедиции».');
      if (fixedYear) triggerTask2Win();
    }
  };

  const handleStickyFieldClick = (field: 'author' | 'title' | 'year' | 'topic') => {
    if (selectedCatalogTag) {
      handleDropCatalogTag(field, selectedCatalogTag);
      return;
    }
    if (field === 'author' || field === 'title') {
      soundEngine.playErrorThud();
      onRecordMistake(2);
      setDeskToast(
        field === 'author'
          ? 'Автор (Елена Крылова) указан верно — совпадает с титульным листом книги!'
          : 'Заглавие («Экспедиция на дно океана») указано без ошибок!'
      );
      return;
    }

    if (field === 'year' && !fixedYear) {
      soundEngine.playPencilMark();
      setFixedYear(true);
      setDeskToast('Ошибка №1 исправлена! Год издания уточнён: 2022.');
      if (fixedTopic) triggerTask2Win();
    }

    if (field === 'topic' && !fixedTopic) {
      soundEngine.playPencilMark();
      setFixedTopic(true);
      setDeskToast('Ошибка №2 исправлена! Предметная рубрика: «Глубоководные экспедиции».');
      if (fixedYear) triggerTask2Win();
    }
  };

  const triggerTask2Win = () => {
    setTimeout(() => {
      onCompleteTask(2, {
        success: true,
        title: 'Библиографическая запись сверена!',
        body: 'Библиографическая запись исправлена: уточнён год издания (2022) и предметная рубрика («Глубоководные экспедиции»).',
        lesson:
          'При каталогизации специалист проверяет сведения о книге и определяет её тематику. Это помогает читателям находить нужные издания.',
        nextActionLabel: 'Собрать виртуальную выставку (шаг 4)',
        onNext: 'next_task',
      });
    }, 300);
  };

  /* ---- Task 3 Exhibition Check ---- */
  const handleCheckTask3 = () => {
    if (totalPlacedOcean < 6) {
      onShowError(
        'Заполни все 6 рамок выставки',
        `Сейчас в залах ${totalPlacedOcean} из 6 книг. Перетащи по 2 подходящие книги в каждый из трёх залов справа.`
      );
      return;
    }

    const wrongBooks: string[] = [];
    const wrongSection: string[] = [];
    (['life', 'research', 'expedition'] as const).forEach((secId) => {
      sections[secId].forEach((bId) => {
        const b = OCEAN_BOOKS.find((x) => x.id === bId);
        if (!b) return;
        if (b.section === null) wrongBooks.push(`«${b.title}»`);
        else if (b.section !== secId) wrongSection.push(`«${b.title}»`);
      });
    });

    if (wrongBooks.length === 0 && wrongSection.length === 0) {
      onCompleteTask(
        3,
        {
          success: true,
          title: 'Виртуальная выставка «Тайны океанских глубин» собрана!',
          body: 'Ты оставил за бортом 4 лишние книги (про мелководье, дайвинг и клады) и точно заполнил все 3 зала!',
          lesson:
            'Куратор виртуальной выставки отбирает материалы строго по смыслу, а не просто по красивой обложке.',
          nextActionLabel: 'Открыть готовую выставку',
          onNext: 'showcase',
        },
        { exhibitionSections: sections }
      );
    } else {
      onRecordMistake(3);
      let msg = '';
      if (wrongBooks.length > 0) {
        msg += `Убери лишние книги (они не про большие глубины): ${wrongBooks.join(', ')}. `;
      }
      if (wrongSection.length > 0) {
        msg += `Перенеси в другой зал: ${wrongSection.join(', ')}.`;
      }
      onShowError('Подправь подборку выставки', msg.trim());
    }
  };

  const handleHintClick = () => {
    const hints = [
      {
        title: 'Подсказка · Шаг 1',
        body: 'Отфильтруй каталог по тематике «Дизайн» и году «2023» (или введи фамилию «Миронова» в строку поиска). Сравни две найденные книги и выдай ту, в аннотации которой говорится о шрифтах и композиции плакатов.',
      },
      {
        title: 'Подсказка · Шаг 2',
        body: '1) Выдай читателю «Язык формы» (85.15 / М64) на кафедру справа. 2) На верхнем стеллаже отдела 85.15 стоят 2 книги из отдела 26.8 («Маршруты города» и «Искусство путешествовать») — перенеси обе на нижний стеллаж «Отдел 26.8 · Географические науки».',
      },
      {
        title: 'Подсказка · Шаг 3',
        body: 'В библиографической записи справа кликни по двум неверным полям (или перетащи на них бирки): «Год издания: 2019» (в книге 2022) и «Предметная рубрика: Коралловые рифы и пляжи».',
      },
      {
        title: 'Подсказка · Шаг 4',
        body: '4 издания не подходят по теме больших глубин: «Мир коралловых рифов», «Необычные обитатели океана», «Загадки затонувших кораблей» и «Подводные путешествия». Остальные 6 перетащи в 3 раздела выставки.',
      },
    ];
    onUseHint(taskIdx, hints[taskIdx].title, hints[taskIdx].body);
  };

  /* ================= SHOWCASE ================= */
  if (isShowcase) {
    const curatedBySection = (secId: 'life' | 'research' | 'expedition') => {
      const savedIds = save.exhibitionSections[secId];
      if (savedIds && savedIds.length === 2) {
        return savedIds
          .map((id) => OCEAN_BOOKS.find((b) => b.id === id))
          .filter((b): b is OceanBook => Boolean(b));
      }
      return OCEAN_BOOKS.filter((b) => b.section === secId);
    };

    return (
      <div className="h-full overflow-y-auto desk-scroll px-4 sm:px-6 lg:px-8 py-6 bg-[#071a2f] text-white">
        <div className="max-w-6xl mx-auto space-y-6 animate-card-in">
          <div className="rounded-2xl bg-[#0e2d4a] p-6 sm:p-8 border border-white/12 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-semibold text-sky-300">
                Готовый результат · Профессия 01
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                Виртуальная выставка «Тайны океанских глубин»
              </h1>
              <p className="text-sm text-white/80">
                Нажми на любую обложку, чтобы открыть её в твоей онлайн-экспозиции.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectTask(0)}
                className="min-h-[42px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold whitespace-nowrap"
              >
                К заданиям
              </button>
              <button
                type="button"
                onClick={onNextWorkshop}
                className="min-h-[42px] px-5 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
              >
                Дальше: Редактор-издатель
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <ProjectShowcase3D
            workshop={1}
            save={save}
            onSelectOceanBook={(book) => setShowcaseBook(book)}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {OCEAN_DIVISIONS.map((div) => (
              <div
                key={div.id}
                className="rounded-2xl bg-white/6 border border-white/12 overflow-hidden flex flex-col"
              >
                <div className="px-4 py-3.5" style={{ backgroundColor: div.color }}>
                  <h2 className="font-display font-bold text-base text-white">{div.title}</h2>
                  <p className="text-xs text-white/80">{div.desc}</p>
                </div>
                <div className="p-4 grid grid-cols-2 gap-3">
                  {curatedBySection(div.id).map((book) => (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playSelectTick();
                        setShowcaseBook(book);
                      }}
                      className="group bg-white/8 hover:bg-white/15 rounded-xl p-2 text-left transition-transform hover:-translate-y-1 border border-white/10"
                    >
                      <img
                        src={book.cover}
                        alt={book.title}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-[3/4] object-cover rounded-lg mb-2 shadow-md"
                      />
                      <div className="text-xs font-bold text-white leading-snug line-clamp-2">
                        {book.title}
                      </div>
                      <div className="text-[11px] text-white/65 font-mono-tabular">{book.year}</div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white/8 border border-white/12 p-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelectTask(0)}
              className="min-h-[42px] px-4 rounded-xl bg-white/12 hover:bg-white/22 text-white text-xs sm:text-sm font-semibold whitespace-nowrap"
            >
              ← Вернуться к заданиям
            </button>
            <button
              type="button"
              onClick={onNextWorkshop}
              className="min-h-[42px] px-5 rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
            >
              Дальше: Редактор-издатель
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showcaseBook && (
          <div
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
            onClick={() => setShowcaseBook(null)}
          >
            <div
              className="max-w-lg w-full bg-[#fbf9f5] text-[#13294b] rounded-2xl overflow-hidden shadow-2xl animate-card-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-[#135c75] text-white px-5 py-3 flex items-center justify-between">
                <span className="font-display font-bold text-sm">Экспонат выставки</span>
                <button
                  type="button"
                  onClick={() => setShowcaseBook(null)}
                  className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 flex flex-col sm:flex-row gap-4">
                <img
                  src={showcaseBook.cover}
                  alt={showcaseBook.title}
                  referrerPolicy="no-referrer"
                  className="w-36 h-48 object-cover rounded-xl shadow-md shrink-0 mx-auto sm:mx-0"
                />
                <div className="space-y-2">
                  <h3 className="font-display font-extrabold text-lg">{showcaseBook.title}</h3>
                  <div className="text-xs font-semibold text-[#135c75] font-mono-tabular">
                    {showcaseBook.author} · {showcaseBook.year}
                  </div>
                  <p className="text-sm text-[#13294b]/80 leading-relaxed">{showcaseBook.desc}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ================= ACTIVE TASKS ================= */
  const allDone = progress.every((p) => p.completed);
  const doneCount = progress.filter((p) => p.completed).length;

  const stageBgClass =
    taskIdx === 3
      ? 'bg-[#091828] text-white'
      : taskIdx === 2
        ? 'bg-[#e9e4db] text-[#1c1917]'
        : taskIdx === 1
          ? 'bg-[#efeae1] text-[#1c1917]'
          : 'bg-[#f3f5f8] text-[#13294b]';

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Single Clean Step Navigation Strip (No Duplicate Stepper!) */}
      <div
        className={`shrink-0 border-b px-4 sm:px-6 py-2 flex items-center justify-between gap-3 overflow-x-auto ${
          taskIdx === 3
            ? 'bg-[#0c1f33] border-white/10 text-white'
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
                    ? taskIdx === 3
                      ? 'bg-sky-600 text-white'
                      : 'bg-[#135c75] text-white'
                    : done
                      ? taskIdx === 3
                        ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100/80'
                      : taskIdx === 3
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
              className="min-h-[36px] px-3.5 rounded-lg bg-sky-100 text-sky-900 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:bg-sky-200/80"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Готовая выставка</span>
            </button>
          )}
        </div>

        <div
          className={`hidden md:flex items-center gap-2 text-xs font-mono-tabular shrink-0 ${
            taskIdx === 3 ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          <span>{wsMeta.title}</span>
          <span aria-hidden="true">·</span>
          <span>
            {doneCount} / {wsMeta.tasks.length}
          </span>
        </div>
      </div>

      {/* Main Realistic Specialist Workstation Stage */}
      <div className={`flex-1 min-h-0 overflow-y-auto desk-scroll px-4 sm:px-6 py-4 ${stageBgClass}`}>
        <div className="max-w-[1280px] mx-auto space-y-4 animate-card-in" key={`w1-t${taskIdx}`}>
          {/* ============ TASK 0: AUTHENTIC OPAC-GLOBAL TERMINAL + PAPER REQUEST SLIP ============ */}
          {taskIdx === 0 && (
            <>
              <MissionBanner
                image={MEDIA.sceneLibraryDesk}
                imageAlt="Читатель у кафедры выдачи библиотеки"
                stepLabel="Проф-трек 01 · Инфоресурсы БИД · Шаг 1 из 4"
                title="Найди нужную книгу в электронном каталоге фонда"
                goal="Изучи параметры в читательском листке слева, настрой фильтры каталога и выдай читателю найденную книгу."
                steps={[
                  {
                    text: 'Изучи автора, год и тему в листке слева',
                    done:
                      themeChip !== 'Все' ||
                      yearChip !== 'Все' ||
                      searchQuery.trim().length > 0,
                  },
                  {
                    text: 'Примени фильтры или поиск по каталогу фонда',
                    done: Boolean(openedBook) || progress[0].completed,
                  },
                  {
                    text: 'Открой книгу Марины Мироновой и нажми «Выдать читателю»',
                    done: progress[0].completed,
                  },
                ]}
                resultPreview="Читатель получает точно подобранную книгу, а не похожее издание того же автора."
                accentColor="#135c75"
                proTip={{
                  term: 'Электронный каталог',
                  text: 'Электронный каталог помогает находить книги по автору, названию, году издания и теме. В библиотеках Белгородской области используется АБИС «OPAC-Global».',
                }}
                onHint={handleHintClick}
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT 4 COLS: ARCHIVAL PAPER READER REQUEST SLIP + OPAC FILTERS */}
                <div className="lg:col-span-4 space-y-4">
                  {/* Tactile Paper Request Slip with High Contrast Tags */}
                  <div className="relative rounded-2xl bg-amber-50/70 border-2 border-amber-300/90 shadow-md p-4 sm:p-5 text-stone-900">
                    <div
                      aria-hidden="true"
                      className="absolute -top-3 right-5 w-8 h-8 rounded-full bg-amber-100 border-2 border-amber-400 flex items-center justify-center text-amber-800 shadow-xs"
                    >
                      <Paperclip className="w-4 h-4 -rotate-45" />
                    </div>

                    <div className="pb-2.5 border-b-2 border-amber-200 flex items-baseline justify-between gap-2">
                      <span className="text-xs font-black tracking-wider uppercase text-amber-900 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        Листок читательского требования
                      </span>
                      <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded bg-amber-200/80 text-amber-950">
                        № 14-БИД
                      </span>
                    </div>

                    <blockquote className="mt-3 font-serif italic text-sm leading-relaxed text-stone-900 bg-white/70 p-3 rounded-xl border border-amber-200/80">
                      «Готовлюсь к поступлению на дизайн и медиа — помогите найти книгу Марины Мироновой 2023 года. Точное название не помню, но в ней подробно разбираются работа со шрифтом и композиция плакатов».
                    </blockquote>

                    {/* Prominent Search Clue Badges */}
                    <div className="mt-3.5 pt-3 border-t-2 border-dashed border-amber-300/80 space-y-2 text-xs">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-950">
                        Ориентиры для поиска в каталоге:
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-stone-600 font-bold">Автор:</span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-300 text-sky-950 font-black shadow-xs">
                          Марина Миронова
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-stone-600 font-bold">Год выхода:</span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-200/90 border border-amber-400 text-amber-950 font-black font-mono-tabular shadow-xs">
                          2023
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-stone-600 font-bold">Тематика:</span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-950 font-black shadow-xs text-right">
                          Дизайн · шрифты и плакаты
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Clean OPAC Search & Filter Panel */}
                  <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#13294b]">
                        Параметры поиска в каталоге
                      </span>
                      {(themeChip !== 'Все' || yearChip !== 'Все' || searchQuery) && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playSelectTick();
                            setSearchQuery('');
                            setThemeChip('Все');
                            setYearChip('Все');
                          }}
                          className="text-[11px] font-semibold text-[#135c75] hover:underline"
                        >
                          Сбросить
                        </button>
                      )}
                    </div>

                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Фамилия автора, заглавие или слово..."
                        className="w-full min-h-[40px] pl-9 pr-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-[#13294b] outline-none focus:border-[#135c75] focus:bg-white transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Отраслевая тематика
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {['Все', 'Дизайн', 'Искусство', 'Медиа', 'Путешествия'].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              soundEngine.playSelectTick();
                              setThemeChip(t);
                            }}
                            className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                              themeChip === t
                                ? 'bg-[#135c75] text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-500">Год издания</div>
                      <div className="flex flex-wrap gap-1.5">
                        {['Все', '2024', '2023', '2022', '2021'].map((y) => (
                          <button
                            key={y}
                            type="button"
                            onClick={() => {
                              soundEngine.playSelectTick();
                              setYearChip(y);
                            }}
                            className={`min-h-[34px] px-3 rounded-lg font-mono-tabular text-xs font-semibold transition-colors whitespace-nowrap ${
                              yearChip === y
                                ? 'bg-[#13294b] text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                            }`}
                          >
                            {y}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT 8 COLS: OPAC-GLOBAL DESKTOP CATALOG WINDOW */}
                <div className="lg:col-span-8 rounded-xl bg-white border border-slate-300/90 shadow-sm overflow-hidden">
                  {/* Authentic ABIS Window Titlebar */}
                  <div className="bg-[#162844] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <ScanBarcode className="w-4 h-4 text-sky-300 shrink-0" />
                      <span>АБИС «OPAC-Global» — Электронный каталог фонда</span>
                    </div>
                    <div className="font-mono-tabular text-xs text-sky-200">
                      Найдено записей: {filteredBooks.length} из {CATALOG_BOOKS.length}
                    </div>
                  </div>

                  {/* Catalog Book Grid */}
                  <div className="p-4 bg-[#f8fafc]">
                    {filteredBooks.length === 0 ? (
                      <div className="py-12 text-center space-y-2">
                        <div className="text-sm font-bold text-[#13294b]">
                          По этим фильтрам издания не найдены
                        </div>
                        <p className="text-xs text-slate-500">
                          Попробуй очистить строку поиска или выбрать другой год и тематику.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                        {filteredBooks.map((book) => (
                          <button
                            key={book.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playPaperSlide();
                              setOpenedBook(book);
                            }}
                            className="group bg-white rounded-xl p-2.5 border border-slate-200 hover:border-[#135c75] hover:shadow-md transition-all hover:-translate-y-0.5 text-left flex flex-col justify-between"
                          >
                            <div>
                              {/* Book Cover with Realistic Left Spine Fold & Glued Call-Number Sticker */}
                              <div className="relative rounded-md overflow-hidden mb-2.5 shadow-sm bg-slate-100">
                                <img
                                  src={book.cover}
                                  alt={book.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full aspect-[4/4.3] object-cover"
                                />
                                <div
                                  aria-hidden="true"
                                  className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/35 via-white/15 to-transparent pointer-events-none"
                                />
                                <span className="absolute bottom-1.5 left-2 px-1.5 py-0.5 rounded-[3px] bg-[#fbf8f1] text-[#13294b] border border-stone-300 font-mono-tabular text-[10px] font-bold shadow-xs">
                                  {book.code}
                                </span>
                              </div>

                              <div className="font-display font-bold text-xs text-[#13294b] leading-snug line-clamp-2 group-hover:text-[#135c75]">
                                {book.title}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                                {book.author}
                              </div>
                            </div>

                            <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                              <span>{book.theme}</span>
                              <span className="font-mono-tabular font-semibold text-[#135c75]">
                                {book.year}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Authentic Library Catalog Card & Barcode Checkout Modal */}
              {openedBook && (
                <div
                  className="fixed inset-0 z-40 bg-[#0d1c34]/65 flex items-center justify-center p-4"
                  onClick={() => setOpenedBook(null)}
                >
                  <div
                    className="max-w-xl w-full bg-[#fbf9f4] rounded-2xl overflow-hidden shadow-2xl border border-stone-300 animate-card-in"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="bg-[#162844] text-white px-5 py-3 flex items-center justify-between text-xs font-semibold">
                      <span>Карточка электронного каталога · ГОСТ Р 7.0.100-2018</span>
                      <span className="font-mono-tabular text-sky-300">{openedBook.code}</span>
                    </div>

                    <div className="p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row gap-4 items-start">
                        <div className="relative w-28 sm:w-32 shrink-0 rounded-md overflow-hidden shadow-md">
                          <img
                            src={openedBook.cover}
                            alt={openedBook.title}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-[3/3.6] object-cover"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/35 via-white/15 to-transparent"
                          />
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="text-xs text-stone-500 flex flex-wrap items-center gap-x-2">
                            <span>{openedBook.theme}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{openedBook.year} г.</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular text-[#135c75] font-semibold">
                              ББК {openedBook.code}
                            </span>
                          </div>
                          <h3 className="font-display font-extrabold text-xl text-[#13294b] leading-tight">
                            {openedBook.title}
                          </h3>
                          <div className="text-sm font-semibold text-stone-700">
                            {openedBook.author}
                          </div>

                          {/* Realistic Library Barcode Strip */}
                          <div className="pt-2 flex items-center gap-3">
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 96 24"
                              className="h-6 w-24 text-stone-800 shrink-0"
                              fill="currentColor"
                            >
                              {BARCODE_BARS.reduce<{ x: number; els: React.ReactNode[] }>(
                                (acc, w, i) => {
                                  if (i % 2 === 0) {
                                    acc.els.push(
                                      <rect key={i} x={acc.x} y={0} width={w * 1.6} height={24} />
                                    );
                                  }
                                  acc.x += w * 1.6 + 1.3;
                                  return acc;
                                },
                                { x: 0, els: [] }
                              ).els}
                            </svg>
                            <span className="font-mono-tabular text-[11px] text-stone-500">
                              ИНВ. 04218-БИД · В наличии
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Annotation Box */}
                      <div className="rounded-xl bg-white border border-stone-200 p-4 text-sm text-stone-800 leading-relaxed">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                          Аннотация издания
                        </div>
                        {openedBook.about}
                      </div>

                      <div className="flex gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setOpenedBook(null)}
                          className="min-h-[44px] px-4 rounded-xl bg-stone-200/80 hover:bg-stone-300/80 text-stone-800 text-xs font-bold whitespace-nowrap"
                        >
                          Вернуться в каталог
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGiveBookToReader(openedBook)}
                          className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#157a4f] hover:bg-[#116440] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
                        >
                          <ScanBarcode className="w-4 h-4 shrink-0" />
                          <span>Отсканировать и выдать читателю</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ============ TASK 1: REAL WOODEN LIBRARY BOOKCASE WITH 3D STANDING BOOKS & CIRCULATION DESK ============ */}
          {taskIdx === 1 && (
            <>
              <MissionBanner
                image={MEDIA.w1StepShelves}
                imageAlt="Библиотекарь расставляет книги по отраслевым отделам фонда"
                stepLabel="Проф-трек 01 · Инфоресурсы БИД · Шаг 2 из 4"
                title="Выдай книгу читателю и наведи порядок на полках ББК"
                goal="Книги в библиотеке стоят по отраслевым индексам ББК. Перенеси найденную книгу на кафедру выдачи, а 2 книги с чужими индексами перемести на правильные полки."
                steps={[
                  {
                    text: 'Перенеси заказанную на шаге 1 книгу на кафедру выдачи справа',
                    done: foundTargetBook,
                  },
                  {
                    text: 'Проверь индексы ББК и тематику книг на верхнем стеллаже',
                    done: movedMisplacedIds.length > 0,
                  },
                  {
                    text: `Перенеси на нижний стеллаж оба несоответствующих разделу издания (${movedMisplacedIds.length} из ${totalMisplacedCount})`,
                    done: movedMisplacedIds.length >= totalMisplacedCount,
                  },
                ]}
                resultPreview="Читатель получил книгу по заказу, а все издания расставлены строго по отраслевым отделам ББК."
                accentColor="#135c75"
                proTip={{
                  term: 'Индекс ББК',
                  text: 'Индекс ББК обозначает тематический раздел, к которому относится книга. Шифр хранения помогает найти её на полке.',
                }}
                onHint={handleHintClick}
              />

              {/* Compact BBK Classification Reference Strip */}
              <div className="rounded-xl bg-[#2c1f16] text-[#f4eadc] px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-3 border border-[#4a3425]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="font-semibold text-[#e6c999]">Таблицы ББК на стеллаже:</span>
                  <span>
                    <strong className="font-mono-tabular text-sky-300">85.15</strong> — Графика
                    (верхняя полка)
                  </span>
                  <span aria-hidden="true" className="opacity-35">
                    ·
                  </span>
                  <span>
                    <strong className="font-mono-tabular text-emerald-300">26.8</strong> —
                    Географические науки (нижняя полка)
                  </span>
                </div>
                <span className="text-[11px] text-[#f4eadc]/75">
                  Сверяй бумажный ярлык ББК внизу каждой книги
                </span>
              </div>

              {/* Helper Bar When User Clicked a Book Instead of Dragging */}
              {selectedShelfBookId && (
                <div className="rounded-xl bg-[#162844] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-md animate-card-in">
                  <div className="text-xs sm:text-sm font-semibold inline-flex items-center gap-2">
                    <Hand className="w-4 h-4 text-sky-300 shrink-0" />
                    <span>
                      В руках издание «
                      {DESIGN_SHELF_BOOKS.find((b) => b.id === selectedShelfBookId)?.title}» (
                      <span className="font-mono-tabular text-sky-300">
                        {DESIGN_SHELF_BOOKS.find((b) => b.id === selectedShelfBookId)?.code}
                      </span>
                      ) — куда его перенести?
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleDropToReader(selectedShelfBookId)}
                      className="min-h-[36px] px-3.5 rounded-lg bg-[#157a4f] hover:bg-[#116440] text-white text-xs font-bold whitespace-nowrap"
                    >
                      На кафедру выдачи
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDropToTravel(selectedShelfBookId)}
                      className="min-h-[36px] px-3.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold whitespace-nowrap"
                    >
                      На нижнюю полку · Отдел 26.8 ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedShelfBookId(null)}
                      className="min-h-[36px] px-3 rounded-lg bg-white/12 hover:bg-white/20 text-white text-xs font-semibold whitespace-nowrap"
                    >
                      Отмена
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* LEFT 8 COLS: REAL WALNUT LIBRARY BOOKCASE WITH STANDING 3D BOOKS */}
                <div className="lg:col-span-8 rounded-2xl bg-[#4b3220] p-4 sm:p-5 border-4 border-[#311f13] shadow-xl space-y-5">
                  {/* SHELF 1: SECTION 85.15 GRAPHICS */}
                  <div className="rounded-xl bg-[#24160d] pt-3.5 px-3.5 pb-0 shadow-inner border border-[#5e402a]/40">
                    {/* Brass-Mounted Section Divider Plaque */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#efe0bf] text-[#2c1a0e] border border-[#c7a974] shadow-xs">
                        <span className="font-mono-tabular text-xs font-extrabold">85.15</span>
                        <span aria-hidden="true" className="opacity-40">
                          |
                        </span>
                        <span className="font-display font-bold text-xs">
                          Отдел «Графика» · Верхний стеллаж
                        </span>
                      </div>
                      <span className="text-[11px] text-[#e8d9c0]/70">
                        Потяни книгу с полки или нажми на неё
                      </span>
                    </div>

                    {/* Standing 3D Books Row */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end pb-0.5">
                      {DESIGN_SHELF_BOOKS.map((book) => {
                        const isRemoved =
                          (book.isTarget && foundTargetBook) ||
                          movedMisplacedIds.includes(book.id);
                        const isPicked = selectedShelfBookId === book.id;
                        return (
                          <div
                            key={book.id}
                            draggable={!isRemoved}
                            onDragStart={(e) => {
                              setDraggedShelfBookId(book.id);
                              e.dataTransfer.setData('text/plain', book.id);
                            }}
                            onDragEnd={() => {
                              setDraggedShelfBookId(null);
                              setShelfOverZone(null);
                            }}
                            onClick={() => {
                              if (isRemoved) return;
                              soundEngine.playSelectTick();
                              setSelectedShelfBookId((prev) =>
                                prev === book.id ? null : book.id
                              );
                            }}
                            className={`relative flex flex-col justify-end transition-all duration-200 select-none ${
                              book.heightClass
                            } ${
                              isRemoved
                                ? 'opacity-15 scale-95 pointer-events-none'
                                : isPicked
                                  ? '-translate-y-3 -rotate-1 z-10 cursor-grab'
                                  : 'hover:-translate-y-2 hover:-rotate-1 cursor-grab active:cursor-grabbing'
                            }`}
                          >
                            {/* Top Cream Page-Block Edge */}
                            <div
                              aria-hidden="true"
                              className="h-1.5 mx-1 rounded-t-[2px] bg-gradient-to-b from-[#ebe3d2] to-[#dfd5c0] border-x border-t border-black/15"
                            />

                            {/* Physical Book Cover + Left Cloth Spine Strip */}
                            <div
                              className={`flex-1 flex rounded-b-[4px] rounded-tr-[4px] overflow-hidden shadow-[0_8px_18px_rgba(0,0,0,0.55)] border ${
                                isPicked
                                  ? 'border-sky-400 ring-2 ring-sky-400/70'
                                  : 'border-black/40'
                              }`}
                            >
                              {/* Binding Spine Edge */}
                              <div
                                aria-hidden="true"
                                className="w-3 shrink-0 relative border-r border-black/25"
                                style={{ backgroundColor: book.spineColor }}
                              >
                                <div className="absolute inset-y-0 right-0 w-[2px] bg-white/15" />
                              </div>

                              {/* Front Cover Face with Glued Paper BBK Label */}
                              <div className="flex-1 bg-[#fbf8f1] flex flex-col justify-between p-1.5 min-w-0">
                                <div className="relative flex-1 min-h-0 rounded-[3px] overflow-hidden bg-stone-200">
                                  <img
                                    src={book.cover}
                                    alt={book.title}
                                    draggable={false}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                  <div
                                    aria-hidden="true"
                                    className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent"
                                  />
                                  <div className="absolute bottom-1 left-1 right-1 text-[10px] font-bold text-white leading-tight line-clamp-2 drop-shadow-xs">
                                    {book.title}
                                  </div>
                                </div>

                                <div className="mt-1.5 flex items-center justify-between gap-1">
                                  <span className="text-[9.5px] text-stone-600 truncate">
                                    {book.author}
                                  </span>
                                  {/* Authentic Glued Paper BBK Sticker */}
                                  <span className="px-1.5 py-0.5 rounded-[2px] bg-white border border-stone-400/80 text-[#13294b] font-mono-tabular text-[9.5px] font-extrabold shrink-0 shadow-2xs">
                                    {book.code}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Thick Walnut Shelf Plank with Highlight Bevel */}
                    <div className="h-4 -mx-3.5 mt-1 bg-gradient-to-b from-[#9d6c43] via-[#7c502d] to-[#56351c] rounded-b-lg border-t-2 border-[#c9986b] shadow-md" />
                  </div>

                  {/* SHELF 2: SECTION 26.8 GEOGRAPHY & TRAVEL DROP ZONE */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setShelfOverZone('travel');
                    }}
                    onDragLeave={() => setShelfOverZone(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = e.dataTransfer.getData('text/plain') || draggedShelfBookId;
                      handleDropToTravel(id);
                    }}
                    onClick={() => {
                      if (selectedShelfBookId) handleDropToTravel(selectedShelfBookId);
                    }}
                    className={`rounded-xl pt-3.5 px-3.5 pb-0 shadow-inner border transition-colors ${
                      shelfOverZone === 'travel'
                        ? 'bg-[#173c2b] border-emerald-400 ring-2 ring-emerald-400/50'
                        : draggedShelfBookId
                          ? 'bg-[#1e2f24] border-emerald-400/50'
                          : 'bg-[#24160d] border-[#5e402a]/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#d8efe2] text-[#123d28] border border-[#8ac4a4] shadow-xs">
                        <span className="font-mono-tabular text-xs font-extrabold">26.8</span>
                        <span aria-hidden="true" className="opacity-40">
                          |
                        </span>
                        <span className="font-display font-bold text-xs">
                          Отдел «Географические науки» · Нижний стеллаж
                        </span>
                      </div>
                      <span className="text-xs text-emerald-300 font-semibold font-mono-tabular">
                        {movedMisplacedIds.length >= totalMisplacedCount
                          ? 'Расстановка восстановлена'
                          : `Перенесено ${movedMisplacedIds.length} из ${totalMisplacedCount}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end pb-0.5">
                      {TRAVEL_SHELF_BOOKS.map((book) => (
                        <div
                          key={book.id}
                          className={`flex flex-col justify-end ${book.heightClass}`}
                        >
                          <div
                            aria-hidden="true"
                            className="h-1.5 mx-1 rounded-t-[2px] bg-[#e4dbc8] border-x border-t border-black/15"
                          />
                          <div className="flex-1 flex rounded-b-[4px] rounded-tr-[4px] overflow-hidden shadow-[0_8px_16px_rgba(0,0,0,0.45)] border border-black/40">
                            <div
                              aria-hidden="true"
                              className="w-3 shrink-0 border-r border-black/25"
                              style={{ backgroundColor: book.spineColor }}
                            />
                            <div className="flex-1 bg-[#fbf8f1] flex flex-col justify-between p-1.5 min-w-0">
                              <div className="relative flex-1 min-h-0 rounded-[3px] overflow-hidden">
                                <img
                                  src={book.cover}
                                  alt={book.title}
                                  draggable={false}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                                <div
                                  aria-hidden="true"
                                  className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
                                />
                                <div className="absolute bottom-1 left-1 right-1 text-[10px] font-bold text-white leading-tight line-clamp-2">
                                  {book.title}
                                </div>
                              </div>
                              <div className="mt-1.5 flex items-center justify-between gap-1">
                                <span className="text-[9.5px] text-stone-600 truncate">
                                  {book.author}
                                </span>
                                <span className="px-1.5 py-0.5 rounded-[2px] bg-emerald-50 border border-emerald-600/40 text-emerald-900 font-mono-tabular text-[9.5px] font-extrabold shrink-0">
                                  {book.code}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {movedMisplacedIds.map((mId) => {
                        const movedBook = DESIGN_SHELF_BOOKS.find((b) => b.id === mId);
                        if (!movedBook) return null;
                        return (
                          <div
                            key={movedBook.id}
                            className={`flex flex-col justify-end animate-stamp-pop ${movedBook.heightClass}`}
                          >
                            <div
                              aria-hidden="true"
                              className="h-1.5 mx-1 rounded-t-[2px] bg-[#e4dbc8] border-x border-t border-black/15"
                            />
                            <div className="flex-1 flex rounded-b-[4px] rounded-tr-[4px] overflow-hidden shadow-xl border-2 border-emerald-400">
                              <div
                                aria-hidden="true"
                                className="w-3 shrink-0 border-r border-black/25"
                                style={{ backgroundColor: movedBook.spineColor }}
                              />
                              <div className="flex-1 bg-[#fbf8f1] flex flex-col justify-between p-1.5 min-w-0">
                                <div className="relative flex-1 min-h-0 rounded-[3px] overflow-hidden">
                                  <img
                                    src={movedBook.cover}
                                    alt={movedBook.title}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                  <div
                                    aria-hidden="true"
                                    className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
                                  />
                                  <div className="absolute bottom-1 left-1 right-1 text-[10px] font-bold text-white leading-tight line-clamp-2">
                                    {movedBook.title}
                                  </div>
                                </div>
                                <div className="mt-1.5 flex items-center justify-between gap-1">
                                  <span className="text-[9.5px] text-emerald-800 font-semibold truncate">
                                    На месте
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded-[2px] bg-emerald-600 text-white font-mono-tabular text-[9.5px] font-extrabold shrink-0">
                                    {movedBook.code}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {movedMisplacedIds.length < totalMisplacedCount && (
                        <div
                          className={`${
                            movedMisplacedIds.length === 0 ? 'col-span-2' : 'col-span-1'
                          } h-[176px] rounded-lg border-2 border-dashed border-emerald-400/50 bg-emerald-950/35 flex flex-col items-center justify-center p-3 text-center text-emerald-100`}
                        >
                          <ArrowDown className="w-5 h-5 mb-1.5 text-emerald-300" />
                          <div className="text-xs font-semibold leading-snug">
                            Поставь сюда издания отдела 26.8
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="h-4 -mx-3.5 mt-1 bg-gradient-to-b from-[#9d6c43] via-[#7c502d] to-[#56351c] rounded-b-lg border-t-2 border-[#c9986b] shadow-md" />
                  </div>
                </div>

                {/* RIGHT 4 COLS: CIRCULATION DESK & READER FORMULAR DROP ZONE */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setShelfOverZone('reader');
                  }}
                  onDragLeave={() => setShelfOverZone(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = e.dataTransfer.getData('text/plain') || draggedShelfBookId;
                    handleDropToReader(id);
                  }}
                  onClick={() => {
                    if (selectedShelfBookId) handleDropToReader(selectedShelfBookId);
                  }}
                  className={`lg:col-span-4 rounded-2xl p-5 border-2 flex flex-col justify-between gap-4 transition-all ${
                    foundTargetBook
                      ? 'bg-[#e9f5ee] border-emerald-600/60'
                      : shelfOverZone === 'reader'
                        ? 'bg-[#e3f2fd] border-sky-600 scale-[1.01]'
                        : draggedShelfBookId
                          ? 'bg-[#fbf8f1] border-[#135c75] border-dashed'
                          : 'bg-[#fbf8f1] border-stone-300'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="pb-2.5 border-b border-stone-300 flex items-center justify-between text-xs">
                      <span className="font-bold uppercase tracking-wider text-stone-500">
                        Кафедра выдачи
                      </span>
                      <span className="font-mono-tabular text-stone-500">Формуляр № 14</span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display font-extrabold text-lg text-[#13294b]">
                        {foundTargetBook
                          ? 'Заказ читателя выдан'
                          : 'Выдача книги по требованию'}
                      </h3>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        {foundTargetBook
                          ? movedMisplacedIds.length >= totalMisplacedCount
                            ? 'Все задачи выполнены: заказ выдан и полка приведена в порядок.'
                            : 'Книга выдана. Осталось перенести 2 чужих издания отдела 26.8 на нижнюю полку.'
                          : 'Перетащи сюда с верхней полки книгу Марины Мироновой о шрифтах и композиции плакатов, которую ты нашёл на шаге 1.'}
                      </p>
                    </div>
                  </div>

                  {/* Reader Order Slot on Desk */}
                  <div
                    className={`rounded-xl border-2 border-dashed p-5 flex flex-col items-center justify-center text-center min-h-[210px] transition-colors relative ${
                      foundTargetBook
                        ? 'bg-white border-emerald-500/60'
                        : shelfOverZone === 'reader'
                          ? 'bg-sky-50 border-sky-500'
                          : 'bg-white/75 border-stone-300'
                    }`}
                  >
                    {foundTargetBook ? (
                      <div className="space-y-3 flex flex-col items-center animate-stamp-pop">
                        <div className="relative w-28 rounded-md overflow-hidden shadow-lg border border-stone-200">
                          <img
                            src={MEDIA.coverForm}
                            alt="Язык формы"
                            referrerPolicy="no-referrer"
                            className="w-full aspect-[3/3.6] object-cover"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/35 to-transparent"
                          />
                        </div>
                        <div className="px-3 py-1 rounded border-2 border-emerald-700 text-emerald-800 font-mono-tabular text-xs font-extrabold tracking-widest uppercase -rotate-2">
                          ВЫДАНО · 85.15 / М64
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 max-w-[220px]">
                        <div className="w-11 h-11 rounded-full bg-stone-100 border border-stone-300 mx-auto flex items-center justify-center text-[#135c75]">
                          <ScanBarcode className="w-5 h-5" />
                        </div>
                        <div className="text-xs font-bold text-[#13294b]">
                          Зона выдачи читателю
                        </div>
                        <div className="text-[11px] text-stone-500 leading-snug">
                          Перетащи нужную книгу сюда или выбери её на полке и нажми «На кафедру выдачи»
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Authentic Lined Reader Slip Footer */}
                  <div className="pt-2.5 border-t border-stone-300/80 text-[11px] text-stone-500 flex items-center justify-between font-mono-tabular">
                    <span>Абонемент БИД</span>
                    <span>{foundTargetBook ? 'Срок: 14 дн.' : 'Ожидает книгу'}</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ============ TASK 2: CATALOGER'S DESK — OPEN BOOK SPREAD + PUNCHED CATALOG CARD ============ */}
          {taskIdx === 2 && (
            <>
              <MissionBanner
                image={MEDIA.w1StepCatalog}
                imageAlt="Сверка библиографической записи в электронном каталоге"
                stepLabel="Проф-трек 01 · Инфоресурсы БИД · Шаг 3 из 4"
                title="Сверь каталожную карточку с титульным листом книги"
                goal="В карточке каталога справа допущены 2 ошибки (в годе выпуска и теме). Сверься с титульным листом слева и исправь неточности."
                steps={[
                  { text: 'Изучи выходные данные на титульном листе слева', done: true },
                  {
                    text: 'Исправь неверный год издания в карточке справа (2024 → 2023)',
                    done: fixedYear,
                  },
                  {
                    text: 'Исправь предметную рубрику в карточке справа',
                    done: fixedTopic,
                  },
                ]}
                resultPreview="Библиографическая запись полностью соответствует изданию и готова к публикации в каталоге."
                accentColor="#135c75"
                proTip={{
                  term: 'Библиографическая запись',
                  text: 'Сведения о книге в электронном каталоге, которые помогают её найти. Библиографическое описание составляют по ГОСТ Р 7.0.100-2018.',
                }}
                onHint={handleHintClick}
              />

              {deskToast && (
                <div className="rounded-xl bg-white border border-stone-300 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#13294b] shadow-xs animate-card-in">
                  {deskToast}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* LEFT 6 COLS: OPEN PHYSICAL BOOK SPREAD + DRAGGABLE SLIPS */}
                <div className="lg:col-span-6 flex flex-col gap-4">
                  {/* Open Hardcover Book Spread (Оборот титула + Титульный лист) */}
                  <div className="rounded-2xl bg-[#38271b] p-2.5 shadow-lg border border-[#241810]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 rounded-lg overflow-hidden bg-[#fbf8f1] border border-stone-300 relative">
                      {/* Central Book Gutter Shadow */}
                      <div
                        aria-hidden="true"
                        className="hidden sm:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-transparent via-black/12 to-transparent pointer-events-none z-10"
                      />

                      {/* Left Page: Cover Thumbnail + Imprint (Оборот титульного листа) */}
                      <div className="p-4 sm:p-5 sm:pr-6 border-b sm:border-b-0 sm:border-r border-stone-200 flex flex-col justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <img
                            src={MEDIA.oceanExpedition}
                            alt="Издание Экспедиция на дно океана"
                            referrerPolicy="no-referrer"
                            className="w-16 aspect-[3/4] object-cover rounded shadow-sm shrink-0 border border-stone-300"
                          />
                          <div className="space-y-1 text-[11px] font-mono-tabular text-stone-600">
                            <div>УДК 551.46</div>
                            <div className="font-bold text-[#135c75]">ББК 26.8 / К85</div>
                            <div>К85</div>
                          </div>
                        </div>

                        <div className="space-y-2 text-xs text-stone-700 border-t border-stone-200 pt-3">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                            Оборот титульного листа
                          </div>
                          <div>
                            <span className="text-stone-500">Предметная рубрика: </span>
                            <strong className="text-stone-900">Глубоководные экспедиции</strong>
                          </div>
                          <div className="font-mono-tabular text-[11px] text-stone-500">
                            ISBN 978-5-907412-18-4
                          </div>
                        </div>
                      </div>

                      {/* Right Page: Classic Editorial Title Page */}
                      <div className="p-5 sm:pl-6 flex flex-col items-center justify-between text-center min-h-[230px] bg-[#fcfaf4]">
                        <div className="space-y-1">
                          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                            Титульный лист
                          </div>
                          <div className="text-sm font-serif font-semibold text-stone-700 pt-1">
                            Елена Крылова
                          </div>
                        </div>

                        <div className="py-4 space-y-2">
                          <div className="w-10 h-px bg-stone-300 mx-auto" />
                          <h2 className="font-serif font-bold text-xl text-[#13294b] leading-snug">
                            Экспедиция на дно океана
                          </h2>
                          <div className="w-10 h-px bg-stone-300 mx-auto" />
                        </div>

                        <div className="text-xs font-serif text-stone-600">
                          Москва ·{' '}
                          <strong className="font-mono-tabular text-sm text-[#13294b]">2022</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tactile Draggable Data Slips Tray */}
                  <div className="rounded-xl bg-[#f7f4ec] border border-stone-300 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-stone-800">
                        Выписки с титульного листа
                      </span>
                      <span className="text-[11px] text-stone-500">
                        Перетащи на поле карточки справа или кликни
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: 'year', label: '2022', done: fixedYear },
                          { id: 'topic', label: 'Глубоководные экспедиции', done: fixedTopic },
                          { id: 'author', label: 'Елена Крылова', done: false },
                          { id: 'title', label: 'Экспедиция на дно океана', done: false },
                        ] as const
                      ).map((tag) => {
                        const isSelected = selectedCatalogTag === tag.id;
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            disabled={tag.done}
                            draggable={!tag.done}
                            onDragStart={(e) => {
                              setDraggedCatalogTag(tag.id);
                              setSelectedCatalogTag(tag.id);
                              e.dataTransfer.setData('text/plain', tag.id);
                            }}
                            onDragEnd={() => {
                              setDraggedCatalogTag(null);
                              setOverCatalogField(null);
                            }}
                            onClick={() => {
                              soundEngine.playSelectTick();
                              setSelectedCatalogTag((prev) => (prev === tag.id ? null : tag.id));
                            }}
                            className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-all select-none ${
                              tag.done
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 opacity-75 cursor-default'
                                : isSelected
                                  ? 'bg-[#13294b] border-[#13294b] text-white shadow-sm'
                                  : 'bg-white border-stone-300 text-stone-900 hover:border-[#135c75] cursor-grab active:cursor-grabbing shadow-2xs'
                            }`}
                          >
                            {tag.done ? (
                              <Check className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <GripVertical className="w-3.5 h-3.5 opacity-50 shrink-0" />
                            )}
                            <span>{tag.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* RIGHT 6 COLS: AUTHENTIC RULED LIBRARY CATALOG CARD WITH PUNCHED ROD HOLE */}
                <div className="lg:col-span-6 rounded-2xl bg-[#fcf9f0] border border-stone-300 shadow-lg relative overflow-hidden flex flex-col justify-between">
                  {/* Classic Crimson Vertical Margin Line (Authentic Russian Catalog Card Detail) */}
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute inset-y-0 left-12 w-px bg-[#c41e2e]/30 pointer-events-none"
                  />

                  <div className="p-5 sm:pl-16 sm:pr-6 space-y-3.5">
                    {/* Card Header Line */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-sky-900/20">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-tabular text-xs font-extrabold text-[#135c75]">
                          26.8 / К85
                        </span>
                        <span aria-hidden="true" className="text-stone-300">
                          ·
                        </span>
                        <span className="text-xs font-bold text-stone-700">
                          Каталожная карточка (RUSMARC)
                        </span>
                      </div>
                      <span className="font-mono-tabular text-xs font-bold text-[#13294b]">
                        Исправлено {(fixedYear ? 1 : 0) + (fixedTopic ? 1 : 0)} / 2
                      </span>
                    </div>

                    {/* Interactive Catalog Fields */}
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => handleStickyFieldClick('title')}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setOverCatalogField('title');
                        }}
                        onDragLeave={() => setOverCatalogField(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          const tag = (e.dataTransfer.getData('text/plain') ||
                            draggedCatalogTag) as 'title' | 'author' | 'year' | 'topic' | null;
                          handleDropCatalogTag('title', tag);
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-lg text-left border transition-colors flex items-center justify-between gap-2 ${
                          overCatalogField === 'title'
                            ? 'bg-sky-50 border-sky-500'
                            : 'bg-white/80 hover:bg-white border-stone-200/90'
                        }`}
                      >
                        <div>
                          <div className="text-[11px] font-mono-tabular text-stone-500">
                            200$a · Заглавие
                          </div>
                          <div className="font-serif font-bold text-sm text-[#13294b]">
                            Экспедиция на дно океана
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-stone-400">Сверить</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStickyFieldClick('author')}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setOverCatalogField('author');
                        }}
                        onDragLeave={() => setOverCatalogField(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          const tag = (e.dataTransfer.getData('text/plain') ||
                            draggedCatalogTag) as 'title' | 'author' | 'year' | 'topic' | null;
                          handleDropCatalogTag('author', tag);
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-lg text-left border transition-colors flex items-center justify-between gap-2 ${
                          overCatalogField === 'author'
                            ? 'bg-sky-50 border-sky-500'
                            : 'bg-white/80 hover:bg-white border-stone-200/90'
                        }`}
                      >
                        <div>
                          <div className="text-[11px] font-mono-tabular text-stone-500">
                            700$a · Автор
                          </div>
                          <div className="font-serif font-bold text-sm text-[#13294b]">
                            Елена Крылова
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-stone-400">Сверить</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStickyFieldClick('year')}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setOverCatalogField('year');
                        }}
                        onDragLeave={() => setOverCatalogField(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          const tag = (e.dataTransfer.getData('text/plain') ||
                            draggedCatalogTag) as 'title' | 'author' | 'year' | 'topic' | null;
                          handleDropCatalogTag('year', tag);
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-lg text-left border transition-all flex items-center justify-between gap-2 ${
                          fixedYear
                            ? 'bg-emerald-50/90 border-emerald-500/60'
                            : overCatalogField === 'year' || selectedCatalogTag === 'year'
                              ? 'bg-sky-50 border-sky-500 border-dashed'
                              : 'bg-white/80 hover:bg-rose-50/60 border-stone-300 hover:border-[#c41e2e]/60'
                        }`}
                      >
                        <div>
                          <div className="text-[11px] font-mono-tabular text-stone-500">
                            210$d · Год издания
                          </div>
                          <div className="font-mono-tabular font-bold text-sm flex items-center gap-2">
                            {fixedYear ? (
                              <>
                                <span className="line-through text-[#c41e2e]">2019</span>
                                <span className="text-emerald-700">→ 2022 ✓</span>
                              </>
                            ) : (
                              <span className="text-[#13294b]">2019</span>
                            )}
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-[#135c75]">
                          {fixedYear
                            ? 'Исправлено'
                            : selectedCatalogTag
                              ? 'Вставить сюда'
                              : 'Исправить'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStickyFieldClick('topic')}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setOverCatalogField('topic');
                        }}
                        onDragLeave={() => setOverCatalogField(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          const tag = (e.dataTransfer.getData('text/plain') ||
                            draggedCatalogTag) as 'title' | 'author' | 'year' | 'topic' | null;
                          handleDropCatalogTag('topic', tag);
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-lg text-left border transition-all flex items-center justify-between gap-2 ${
                          fixedTopic
                            ? 'bg-emerald-50/90 border-emerald-500/60'
                            : overCatalogField === 'topic' || selectedCatalogTag === 'topic'
                              ? 'bg-sky-50 border-sky-500 border-dashed'
                              : 'bg-white/80 hover:bg-rose-50/60 border-stone-300 hover:border-[#c41e2e]/60'
                        }`}
                      >
                        <div>
                          <div className="text-[11px] font-mono-tabular text-stone-500">
                            606$a · Предметная рубрика
                          </div>
                          <div className="font-serif font-bold text-sm flex flex-wrap items-center gap-2">
                            {fixedTopic ? (
                              <>
                                <span className="line-through text-[#c41e2e]">
                                  Коралловые рифы и пляжи
                                </span>
                                <span className="text-emerald-700">
                                  → Глубоководные экспедиции ✓
                                </span>
                              </>
                            ) : (
                              <span className="text-[#13294b]">Коралловые рифы и пляжи</span>
                            )}
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-[#135c75]">
                          {fixedTopic
                            ? 'Исправлено'
                            : selectedCatalogTag
                              ? 'Вставить сюда'
                              : 'Исправить'}
                        </span>
                      </button>
                    </div>

                    {/* Live ISBD / ГОСТ Р 7.0.100-2018 Line */}
                    <div className="pt-2.5 border-t border-sky-900/15 space-y-1">
                      <div className="text-[10px] font-mono-tabular text-stone-400 uppercase tracking-wider">
                        ГОСТ Р 7.0.100-2018 (ISBD)
                      </div>
                      <p className="font-mono-tabular text-xs text-stone-800 leading-relaxed">
                        Крылова, Е. Экспедиция на дно океана / Елена Крылова. — Москва,{' '}
                        <strong className={fixedYear ? 'text-emerald-700' : 'text-[#c41e2e] underline'}>
                          {fixedYear ? '2022' : '2019'}
                        </strong>
                        . — Рубрика:{' '}
                        <strong
                          className={fixedTopic ? 'text-emerald-700' : 'text-[#c41e2e] underline'}
                        >
                          {fixedTopic ? 'Глубоководные экспедиции' : 'Коралловые рифы и пляжи'}
                        </strong>
                        .
                      </p>
                    </div>
                  </div>

                  {/* Iconic Bottom Punched Catalog Drawer Rod Hole */}
                  <div className="pb-4 pt-1 flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full bg-[#ded8cc] border border-stone-400/70 shadow-inner"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ============ TASK 3: MUSEUM GALLERY EXHIBITION VITRINES ============ */}
          {taskIdx === 3 && (
            <>
              <MissionBanner
                dark
                image={MEDIA.w1StepExhibition}
                imageAlt="Виртуальная выставка Тайны океанских глубин"
                stepLabel="Проф-трек 01 · Инфоресурсы БИД · Шаг 4 из 4"
                title="Отбери 6 книг для выставки «Тайны океанских глубин»"
                goal="Тема выставки — строго глубоководные исследования (пляжи и дайвинг не подходят). Отбери 6 подходящих книг из 10 и распредели по 2 в каждую из 3 витрин."
                steps={[
                  { text: 'Изучи аннотации книг на столе куратора слева', done: true },
                  {
                    text: 'Распредели по 2 глубоководные книги в 3 витрины выставки',
                    done: totalPlacedOcean === 6,
                  },
                  {
                    text: 'Нажми «Проверить и открыть выставку»',
                    done: progress[3].completed,
                  },
                ]}
                resultPreview="Сформированы все 3 тематических раздела виртуальной выставки «Тайны океанских глубин»."
                accentColor="#38bdf8"
                proTip={{
                  term: 'Виртуальная выставка',
                  text: 'Тематическая онлайн-подборка изданий с обложками и краткими аннотациями, которая помогает читателям выбрать книги по интересам.',
                }}
                onHint={handleHintClick}
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT 7 COLS: CURATOR'S TABLE & 10 CANDIDATE EDITIONS */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Curatorial Specimen Inspector */}
                  <div className="rounded-xl bg-[#0f2238] border border-white/12 p-4 flex flex-col sm:flex-row gap-4 items-start">
                    <div className="relative w-24 sm:w-28 shrink-0 rounded-md overflow-hidden shadow-lg border border-white/15">
                      <img
                        src={inspectedOcean.cover}
                        alt={inspectedOcean.title}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-[3/4] object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/40 to-transparent"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-sky-300/80">
                        <span>Стол куратора</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {inspectedOcean.author}, {inspectedOcean.year}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-white leading-snug">
                        {inspectedOcean.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {inspectedOcean.desc}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1.5">
                        {OCEAN_DIVISIONS.map((div) => (
                          <button
                            key={div.id}
                            type="button"
                            disabled={
                              sections[div.id].length >= 2 &&
                              !sections[div.id].includes(inspectedOcean.id)
                            }
                            onClick={() => assignOceanBook(inspectedOcean.id, div.id)}
                            className="min-h-[34px] px-3 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-35 whitespace-nowrap"
                            style={{ backgroundColor: div.color }}
                          >
                            В витрину «{div.title.split(' ')[0]}…»
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 10 Archive Editions Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {OCEAN_BOOKS.map((book) => {
                      const isUsed = assignedIds.has(book.id);
                      const isSelected = inspectedOceanId === book.id;
                      return (
                        <div
                          key={book.id}
                          draggable
                          onDragStart={(e) => {
                            setDraggedOceanId(book.id);
                            setInspectedOceanId(book.id);
                            e.dataTransfer.setData('text/plain', book.id);
                          }}
                          onDragEnd={() => {
                            setDraggedOceanId(null);
                            setOverOceanSection(null);
                          }}
                          onClick={() => {
                            soundEngine.playSelectTick();
                            setInspectedOceanId(book.id);
                          }}
                          className={`group rounded-xl p-2 text-left transition-all cursor-grab active:cursor-grabbing select-none border ${
                            isSelected
                              ? 'bg-[#163454] border-sky-400 shadow-md'
                              : isUsed
                                ? 'bg-emerald-950/40 border-emerald-500/45 opacity-80'
                                : 'bg-[#0f2238] border-white/10 hover:border-sky-400/50'
                          }`}
                        >
                          <div className="relative rounded-md overflow-hidden mb-1.5">
                            <img
                              src={book.cover}
                              alt={book.title}
                              draggable={false}
                              referrerPolicy="no-referrer"
                              className="w-full aspect-[3/4] object-cover"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/40 to-transparent"
                            />
                            <span className="absolute top-1 right-1 w-5 h-5 rounded bg-black/65 text-white flex items-center justify-center">
                              {isUsed ? (
                                <Check className="w-3 h-3 text-emerald-300" />
                              ) : (
                                <GripVertical className="w-3 h-3 opacity-80" />
                              )}
                            </span>
                          </div>
                          <div className="text-[11px] font-semibold text-slate-100 leading-tight line-clamp-2">
                            {book.title}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* RIGHT 5 COLS: 3 ILLUMINATED MUSEUM EXHIBITION VITRINES */}
                <div className="lg:col-span-5 space-y-3.5">
                  {OCEAN_DIVISIONS.map((div, dIdx) => {
                    const placedIds = sections[div.id];
                    const isOver = overOceanSection === div.id;
                    return (
                      <div
                        key={div.id}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setOverOceanSection(div.id);
                        }}
                        onDragLeave={() => setOverOceanSection(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setOverOceanSection(null);
                          const id = e.dataTransfer.getData('text/plain') || draggedOceanId;
                          if (id) assignOceanBook(id, div.id);
                          setDraggedOceanId(null);
                        }}
                        className={`rounded-xl overflow-hidden border transition-all relative ${
                          isOver
                            ? 'bg-[#122d4a] border-sky-400 scale-[1.01]'
                            : draggedOceanId && placedIds.length < 2
                              ? 'bg-[#0e2238] border-sky-400/45'
                              : 'bg-[#0c1d30] border-white/12'
                        }`}
                      >
                        {/* Warm Museum Gallery Spotlight Beam */}
                        <div
                          aria-hidden="true"
                          className="h-1 w-full"
                          style={{ backgroundColor: div.color }}
                        />

                        {/* Gallery Plaque Header */}
                        <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-2 bg-black/20">
                          <div className="min-w-0">
                            <div className="text-[10px] font-mono-tabular uppercase tracking-widest text-amber-200/80">
                              Витрина 0{dIdx + 1}
                            </div>
                            <div className="font-display font-bold text-sm text-white truncate">
                              {div.title}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">{div.desc}</div>
                          </div>
                          <span className="font-mono-tabular text-xs font-bold text-sky-200 shrink-0">
                            {placedIds.length} / 2
                          </span>
                        </div>

                        {/* Vitrine Book-Easel Slots */}
                        <div className="p-3.5 grid grid-cols-2 gap-3 bg-[radial-gradient(ellipse_at_top,rgba(255,235,190,0.08),transparent_70%)]">
                          {[0, 1].map((slotIdx) => {
                            const bId = placedIds[slotIdx];
                            const book = bId ? OCEAN_BOOKS.find((x) => x.id === bId) : null;
                            if (!book) {
                              return (
                                <div
                                  key={slotIdx}
                                  className={`min-h-[96px] rounded-lg border border-dashed flex flex-col items-center justify-center text-center p-2.5 text-[11px] font-medium transition-colors ${
                                    isOver
                                      ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                                      : draggedOceanId
                                        ? 'border-sky-400/45 bg-white/5 text-slate-300'
                                        : 'border-white/15 bg-black/20 text-slate-400'
                                  }`}
                                >
                                  <span>Подставка {slotIdx + 1}</span>
                                  <span className="text-[10px] opacity-70 mt-0.5">
                                    Поставь экспонат
                                  </span>
                                </div>
                              );
                            }
                            return (
                              <div
                                key={book.id}
                                className="rounded-lg bg-white/8 border border-white/15 p-2 flex items-center gap-2.5 relative group animate-stamp-pop"
                              >
                                <div className="relative w-12 shrink-0 rounded overflow-hidden shadow-md">
                                  <img
                                    src={book.cover}
                                    alt={book.title}
                                    referrerPolicy="no-referrer"
                                    className="w-full aspect-[3/4] object-cover"
                                  />
                                </div>
                                <div className="min-w-0 pr-4">
                                  <div className="text-[11px] font-semibold text-white leading-snug line-clamp-3">
                                    {book.title}
                                  </div>
                                  <div className="text-[10px] font-mono-tabular text-slate-400 mt-0.5">
                                    {book.year}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeOceanBook(book.id)}
                                  title="Убрать экспонат"
                                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/60 hover:bg-[#c41e2e] text-white flex items-center justify-center transition-colors"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleCheckTask3}
                    className="w-full min-h-[48px] rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Проверить и открыть выставку ({totalPlacedOcean}/6)</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
