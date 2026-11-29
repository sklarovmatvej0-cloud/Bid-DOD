import { WorkshopId } from './knigogradTypes';

export type DioramaEventId =
  | 'reader_lost_book'
  | 'layout_jam'
  | 'spotlight_out'
  | 'rare_edition'
  | 'smm_trend'
  | 'exhibition_glare';

export type DioramaZoneId = 'lobby' | 'w1' | 'w2' | 'w3';

export interface DioramaEventOption {
  id: string;
  label: string;
  detail: string;
  isCorrect: boolean;
  feedback: string;
  /** Optional live 3D lighting preview applied immediately while inspecting/selecting */
  previewLight?: {
    color: string;
    intensity: number;
  };
}

export interface DioramaLiveEvent {
  id: DioramaEventId;
  zone: DioramaZoneId;
  zoneLabel: string;
  badgeTitle: string;
  shortLabel: string;
  icon: 'book' | 'printer' | 'spotlight' | 'archive' | 'video' | 'ocean';
  accentHex: string;
  /** World-space anchor where the floating 3D badge hovers */
  anchorPos: [number, number, number];
  /** World-space target for the celebration burst & 3D interaction */
  effectPos: [number, number, number];
  /** Smooth close-up camera position framing the corner clearly */
  cameraPos: [number, number, number];
  /** Camera look-at point (offset slightly so the object sits cleanly in upper-left/center) */
  lookAt: [number, number, number];
  speakerName: string;
  speakerRole: string;
  situation: string;
  prompt: string;
  options: DioramaEventOption[];
  solvedTitle: string;
  solvedAnimationCaption: string;
  rewardBibliks: number;
  linkedStation?: {
    workshop: WorkshopId;
    taskIdx: number;
    label: string;
  };
}

export const DIORAMA_EVENTS: DioramaLiveEvent[] = [
  {
    id: 'reader_lost_book',
    zone: 'w1',
    zoneLabel: 'Библиотека · Стеллаж ББК',
    badgeTitle: 'Читатель не может найти книгу',
    shortLabel: 'Потерянная книга',
    icon: 'book',
    accentHex: '#0284c7',
    anchorPos: [-11.3, 2.55, -4.35],
    effectPos: [-11.3, 1.4, -4.4],
    cameraPos: [-8.3, 3.25, -1.6],
    lookAt: [-11.5, 1.2, -4.7],
    speakerName: 'Студент-первокурсник',
    speakerRole: 'Читатель у стеллажа',
    situation:
      '«Ищу книгу Марины Мироновой „Язык формы“ о шрифтах и графике. Посмотрел на полке „26.8 География“ — там её нет!»',
    prompt: 'В какой отраслевой отдел ББК направить читателя, чтобы вернуть книгу в руки?',
    options: [
      {
        id: 'bbk_design',
        label: '85.15 · Графика и дизайн',
        detail: 'Систематический отдел визуального искусства и шрифтов',
        isCorrect: true,
        feedback: 'Точно! По таблицам ББК книги о графике, плакатах и шрифтах стоят под индексом 85.15.',
      },
      {
        id: 'bbk_geo',
        label: '26.8 · Географические науки',
        detail: 'Атласы, путешествия и городские маршруты',
        isCorrect: false,
        feedback: 'Читатель уже искал в отделе 26.8 — там хранятся географические издания, а не книги по графике.',
      },
      {
        id: 'bbk_random',
        label: 'На полку новинок без индекса',
        detail: 'Разложить в произвольном порядке по цвету обложки',
        isCorrect: false,
        feedback: 'Без шифра ББК издание потеряется в фонде — в библиотеке действует систематическая расстановка.',
      },
    ],
    solvedTitle: 'Книга найдена и передана читателю!',
    solvedAnimationCaption: 'Том «Язык формы» снят с полки 85.15 и передан в руки читателя.',
    rewardBibliks: 1,
    linkedStation: {
      workshop: 1,
      taskIdx: 1,
      label: 'Открыть полную задачу «Расстановка фонда»',
    },
  },
  {
    id: 'layout_jam',
    zone: 'w2',
    zoneLabel: 'Редакция · Печатный станок',
    badgeTitle: 'Застряла вёрстка',
    shortLabel: 'Застряла вёрстка',
    icon: 'printer',
    accentHex: '#c41e2e',
    anchorPos: [2.95, 2.55, -3.7],
    effectPos: [2.9, 1.35, -3.7],
    cameraPos: [0.25, 3.15, -1.05],
    lookAt: [2.95, 1.1, -3.75],
    speakerName: 'Технолог типографии',
    speakerRole: 'У печатного станка «Культура № 01»',
    situation:
      '«Тираж встал! Автоматическая проверка остановила вал: на развороте текст ушёл за линию обреза, а на обложке исчезла возрастная маркировка 12+».',
    prompt: 'Какую предпечатную правку применить, чтобы разблокировать станок?',
    options: [
      {
        id: 'fix_bleed',
        label: 'Выставить поля под обрез (3 мм) и вернуть 12+',
        detail: 'Поправить макет по стандарту типографии и перезапустить вал',
        isCorrect: true,
        feedback: 'Отлично! Вылеты под обрез и знак 12+ восстановлены — печатный вал снова запущен.',
      },
      {
        id: 'force_print',
        label: 'Отключить проверку и печатать с браком',
        detail: 'Сэкономить 5 минут, даже если строки срежет нож',
        isCorrect: false,
        feedback: 'Если запустить брак в печать, придётся перепечатывать весь тираж — выпускающий редактор так не делает.',
      },
      {
        id: 'shrink_font',
        label: 'Сжать шрифт до 5 пт без полей',
        detail: 'Уместить всё на одну полосу мелким текстом',
        isCorrect: false,
        feedback: 'Текст в 5 пунктов невозможно читать, и отсутствие маркировки 12+ нарушает требования к изданию.',
      },
    ],
    solvedTitle: 'Вёрстка исправлена — тираж пошёл в печать!',
    solvedAnimationCaption: 'Индикатор стал зелёным, вал вращается, свежие номера «Культуры» выходят на лоток.',
    rewardBibliks: 1,
    linkedStation: {
      workshop: 2,
      taskIdx: 3,
      label: 'Открыть полную задачу «Проверка перед печатью»',
    },
  },
  {
    id: 'spotlight_out',
    zone: 'w3',
    zoneLabel: 'Зал «Библионочи» · Главная сцена',
    badgeTitle: 'Погас софит',
    shortLabel: 'Погас софит',
    icon: 'spotlight',
    accentHex: '#d97706',
    anchorPos: [11.6, 3.35, -4.65],
    effectPos: [11.6, 1.8, -4.2],
    cameraPos: [8.45, 3.55, -0.75],
    lookAt: [11.65, 1.35, -4.7],
    speakerName: 'Продюсер «Библионочи»',
    speakerRole: 'Пульт сценического света',
    situation:
      '«До выхода гостей 5 минут, а главный софит сцены погас! Нажимай варианты ниже — ты сразу увидишь свет на 3D-сцене и выберешь лучший режим».',
    prompt: 'Подбери рабочий световой сценарий для книжного квиза и встречи с автором:',
    options: [
      {
        id: 'warm_festival',
        label: 'Тёплый золотой + гирлянды 100%',
        detail: 'Уютный свет для спикера на сцене и комфортной съёмки зала',
        isCorrect: true,
        feedback: 'Идеально! Тёплый золотой свет подчёркивает сцену, а гирлянды создают атмосферу «Библионочи».',
        previewLight: { color: '#ffd66b', intensity: 3.1 },
      },
      {
        id: 'dark_mode',
        label: 'Оставить сцену в полумраке',
        detail: 'Экономить электричество — гости разберутся сами',
        isCorrect: false,
        feedback: 'В темноте спикера и презентацию квиза плохо видно, гости быстро потеряют интерес.',
        previewLight: { color: '#334155', intensity: 0.35 },
      },
      {
        id: 'red_alarm',
        label: 'Аварийный красный прожектор',
        detail: 'Резкий красный свет по всему залу',
        isCorrect: false,
        feedback: 'Красный аварийный свет слепит глаза и не подходит для книжного вечера — попробуй тёплый фестивальный.',
        previewLight: { color: '#ef4444', intensity: 2.5 },
      },
    ],
    solvedTitle: 'Свет на сцене восстановлен — гости в зале!',
    solvedAnimationCaption: 'Зажглись софиты и гирлянды, а перед сценой собрались первые гости «Библионочи».',
    rewardBibliks: 1,
    linkedStation: {
      workshop: 3,
      taskIdx: 1,
      label: 'Открыть полную задачу «Площадки и грант»',
    },
  },
  {
    id: 'rare_edition',
    zone: 'lobby',
    zoneLabel: 'Центральный холл · Фонд редких книг',
    badgeTitle: 'Принесли редкое издание',
    shortLabel: 'Редкое издание',
    icon: 'archive',
    accentHex: '#b45309',
    anchorPos: [-2.4, 2.35, 5.25],
    effectPos: [-2.35, 1.25, 5.4],
    cameraPos: [0.45, 2.55, 7.75],
    lookAt: [-2.65, 1.15, 5.25],
    speakerName: 'Хранитель фонда БГИИК',
    speakerRole: 'Стойка новых поступлений',
    situation:
      '«В дар библиотеке принесли иллюстрированный атлас 1898 года с хрупкими гравюрами! Нужно срочно решить, как принять его на хранение».',
    prompt: 'Как правильно оформить и сохранить редкое издание по библиотечным стандартам?',
    options: [
      {
        id: 'preserve_digitize',
        label: 'Передать в фонд редких книг, оцифровать и убрать в бескислотный футляр',
        detail: 'Занести в каталог, сделать скан-копию для читателей и обеспечить особый режим хранения',
        isCorrect: true,
        feedback:
          'Профессионально! Редкие издания учитывают в фонде редких книг, переводят в электронную копию для широкого доступа, а оригинал хранят в защитном бескислотном контейнере.',
      },
      {
        id: 'home_loan',
        label: 'Выдать первому желающему на дом на месяц',
        detail: 'Поставить на обычный открытый абонемент',
        isCorrect: false,
        feedback: 'Редкие и ценные издания не выдаются на дом — их хранят в фонде редких книг и выдают в читальном зале или в электронном виде.',
      },
      {
        id: 'tape_fix',
        label: 'Подклеить страницы обычным скотчем',
        detail: 'Быстрый ремонт подручными средствами',
        isCorrect: false,
        feedback: 'Обычный скотч разрушает старинную бумагу! Реставрацией и фазовым хранением занимаются специалисты с архивными материалами.',
      },
    ],
    solvedTitle: 'Атлас 1898 года принят в фонд редких книг!',
    solvedAnimationCaption:
      'Раритет перенесён в защитный бескислотный футляр в шкафу «Фонд редких книг», а его опись внесена в каталог.',
    rewardBibliks: 1,
    linkedStation: {
      workshop: 1,
      taskIdx: 2,
      label: 'Открыть основное задание «Сверка каталога»',
    },
  },
  {
    id: 'smm_trend',
    zone: 'w3',
    zoneLabel: 'Зал «Библионочи» · SMM-студия',
    badgeTitle: 'Нужен срочный рилс!',
    shortLabel: 'Срочный рилс',
    icon: 'video',
    accentHex: '#7c3aed',
    anchorPos: [8.2, 2.65, 4.1],
    effectPos: [8.2, 1.55, 4.1],
    cameraPos: [5.45, 2.95, 6.25],
    lookAt: [8.25, 1.2, 4.1],
    speakerName: 'SMM-продюсер',
    speakerRole: 'Студия с кольцевой лампой',
    situation:
      '«Снимаем короткий анонс „Библионочи“ для соцсетей, кольцевая лампа в режиме ожидания. Нужна сильная первая фраза, чтобы удержать зрителя за 2 секунды!»',
    prompt: 'Какой хук запускаем в съёмку прямо сейчас?',
    options: [
      {
        id: 'hook_quiz',
        label: '«Угадай книгу за 3 секунды — и забери приз на Библионочи!»',
        detail: 'Интерактивный вызов с понятным поводом прийти вечером',
        isCorrect: true,
        feedback: 'В точку! Интерактивный вопрос сразу вовлекает зрителя в комментарии и ведёт на регистрацию.',
      },
      {
        id: 'hook_bureau',
        label: '«Информационное сообщение о проведении мероприятия № 14»',
        detail: 'Канцелярская формулировка из приказа',
        isCorrect: false,
        feedback: 'Сухой канцелярит пролистывают за долю секунды — в соцсетях нужен живой человеческий язык.',
      },
      {
        id: 'hook_empty',
        label: 'Молча показать пустую стену 10 секунд',
        detail: 'Без титров, звука и даты события',
        isCorrect: false,
        feedback: 'Без динамики, субтитров и понятной даты зритель не поймёт, куда и зачем его зовут.',
      },
    ],
    solvedTitle: 'Мотор! Кольцевая лампа включена, рилс в ленте!',
    solvedAnimationCaption: 'Вспыхнула студийная лампа, а над столом SMM взлетели первые реакции и лайки.',
    rewardBibliks: 1,
    linkedStation: {
      workshop: 3,
      taskIdx: 2,
      label: 'Открыть полную задачу «Анонс в соцсетях»',
    },
  },
  {
    id: 'exhibition_glare',
    zone: 'w1',
    zoneLabel: 'Библиотека · Витрина «Тайны океана»',
    badgeTitle: 'Настрой витрину «Океан»',
    shortLabel: 'Витрина «Океан»',
    icon: 'ocean',
    accentHex: '#0ea5e9',
    anchorPos: [-7.6, 2.95, -5.05],
    effectPos: [-7.6, 1.6, -5.0],
    cameraPos: [-5.1, 3.05, -2.0],
    lookAt: [-7.65, 1.35, -5.1],
    speakerName: 'Куратор экспозиции',
    speakerRole: 'У павильона «Тайны океана»',
    situation:
      '«Через минуту придёт экскурсия школьников, а подсветка мультимедийной витрины „Тайны океана“ сбилась. Нажми вариант, чтобы сразу увидеть эффект на витрине!»',
    prompt: 'Какую световую сцену и интерактив включить на стенде?',
    options: [
      {
        id: 'ocean_cyan',
        label: 'Глубокий бирюзовый свет + QR-аудиогид',
        detail: 'Атмосфера морских глубин и озвучка фактов со смартфона',
        isCorrect: true,
        feedback: 'Красота! Бирюзовая подсветка раскрывает тему океана, а QR-аудиогид делает выставку по-настоящему мультимедийной.',
        previewLight: { color: '#38bdf8', intensity: 2.8 },
      },
      {
        id: 'ocean_off',
        label: 'Оставить витрину без подсветки',
        detail: 'Пусть стенд сольётся со стеной',
        isCorrect: false,
        feedback: 'Без акцента света читатели просто пройдут мимо — выставка должна притягивать взгляд.',
        previewLight: { color: '#475569', intensity: 0.3 },
      },
      {
        id: 'ocean_harsh',
        label: 'Жёлтый технический прожектор в глаза',
        detail: 'Слишком резкий блик на глянцевых обложках',
        isCorrect: false,
        feedback: 'Резкий блик мешает читать аннотации и не передаёт морскую атмосферу.',
        previewLight: { color: '#facc15', intensity: 2.4 },
      },
    ],
    solvedTitle: 'Витрина «Тайны океана» сияет!',
    solvedAnimationCaption: 'Включилась бирюзовая подсветка экспозиции, а над витриной поплыли светящиеся пузырьки глубины.',
    rewardBibliks: 1,
    linkedStation: {
      workshop: 1,
      taskIdx: 3,
      label: 'Открыть полную задачу «Виртуальная выставка»',
    },
  },
];
