export type TrackId = 'library' | 'publishing' | 'management';

export interface CustomTaskContent {
  id: string;
  number: number;
  title: string;
  body: string;
}

export interface TrackDefinition {
  id: TrackId;
  badge: string;
  title: string;
  shortTitle: string;
  description: string;
  image: string;
  theme: 'blue' | 'magenta' | 'emerald';
  maxPoints: number;
  tasks: CustomTaskContent[];
}

export interface PrizeTier {
  id: string;
  minBibliks: number;
  title: string;
  description: string;
  accent: 'blue' | 'magenta' | 'emerald';
}

export const MASCOT_IMAGE = 'https://raw.githubusercontent.com/sklarovmatvej0-cloud/index-bid/main/src/assets/images/hero_mascot_right_1796074981257.jpg';

export const TRACKS: TrackDefinition[] = [
  {
    id: 'library',
    badge: 'Проф-трек 01',
    title: 'Библиотечно-информационная деятельность',
    shortTitle: 'Библиотечные технологии',
    description:
      'Попробуй себя в роли библиотечного специалиста: поработай с книжным фондом, электронным каталогом и создай виртуальную книжную выставку.',
    image: 'https://raw.githubusercontent.com/sklarovmatvej0-cloud/index-bid/main/src/assets/images/track_library_tech_1796073566683.jpg',
    theme: 'blue',
    maxPoints: 12,
    tasks: [
      { id: 'lib-1', number: 1, title: '', body: '' },
      { id: 'lib-2', number: 2, title: '', body: '' },
      { id: 'lib-3', number: 3, title: '', body: '' },
      { id: 'lib-4', number: 4, title: '', body: '' },
    ],
  },
  {
    id: 'publishing',
    badge: 'Проф-трек 02',
    title: 'Издательское дело',
    shortTitle: 'Издательское дело',
    description:
      'Загляни за кулисы издательского дела! Почувствуй себя частью редакционной команды и узнай, что стоит за созданием книг, журналов и других изданий.',
    image: 'https://raw.githubusercontent.com/sklarovmatvej0-cloud/index-bid/main/src/assets/images/track_publishing_clean_1796074981632.jpg',
    theme: 'magenta',
    maxPoints: 12,
    tasks: [
      { id: 'pub-1', number: 1, title: '', body: '' },
      { id: 'pub-2', number: 2, title: '', body: '' },
      { id: 'pub-3', number: 3, title: '', body: '' },
      { id: 'pub-4', number: 4, title: '', body: '' },
    ],
  },
  {
    id: 'management',
    badge: 'Проф-трек 03',
    title: 'Креативный менеджмент в библиотечно-информационной деятельности',
    shortTitle: 'Креативный менеджмент',
    description:
      'Креативные идеи и необычные форматы! Узнай, как устроена творческая и организационная работа в современной библиотеке, и попробуй себя в роли креативного менеджера.',
    image: 'https://raw.githubusercontent.com/sklarovmatvej0-cloud/index-bid/main/src/assets/images/track_creative_mgmt_1796073569130.jpg',
    theme: 'emerald',
    maxPoints: 12,
    tasks: [
      { id: 'mgmt-1', number: 1, title: '', body: '' },
      { id: 'mgmt-2', number: 2, title: '', body: '' },
      { id: 'mgmt-3', number: 3, title: '', body: '' },
      { id: 'mgmt-4', number: 4, title: '', body: '' },
    ],
  },
];

export const PRIZE_TIERS: PrizeTier[] = [
  {
    id: 'tier-1',
    minBibliks: 12,
    title: 'Приз 1 уровня',
    description: 'Набери от 12 библиков и обменяй их на площадке кафедры БИД.',
    accent: 'blue',
  },
  {
    id: 'tier-2',
    minBibliks: 24,
    title: 'Приз 2 уровня',
    description: 'Набери от 24 библиков и получи сувенир на площадке кафедры БИД.',
    accent: 'magenta',
  },
  {
    id: 'tier-3',
    minBibliks: 32,
    title: 'Главный приз',
    description: 'Набери от 32 библиков и забери главный приз на площадке кафедры БИД!',
    accent: 'emerald',
  },
];

export const TOTAL_TASKS = 12;
export const MAX_BIBLIKS = 36;
