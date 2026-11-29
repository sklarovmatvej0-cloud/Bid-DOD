import knigogradPosterImg from '../assets/images/poster_bgiik_ru_1795627350265.jpg';
import studioRoomImg from '../assets/images/art_infopolis_3d_hub_1795856040235.jpg';
import sceneLibraryDeskImg from '../assets/images/ru_art_track1_library_1795856828777.jpg';
import libraryReaderFemaleImg from '../assets/images/ru_art_library_reader_female.jpg';
import libraryStudentReaderHandOffImg from '../assets/images/library_student_reader_handoff.jpg';
import sceneEditorDeskImg from '../assets/images/art_track2_editorial_1795856044754.jpg';
import w2PitchCoffeeImg from '../assets/images/art_pitch_coffee_1795856048952.jpg';
import sceneSmmFestivalImg from '../assets/images/ru_art_biblionoch_loft_v2_1795856877584.jpg';
import sceneFestivalStageImg from '../assets/images/ru_art_festival_stage_1795856837339.jpg';
import sceneFestivalComicsImg from '../assets/images/ru_art_festival_quiz_1795856836592.jpg';
import w2ArticlePosterImg from '../assets/images/art_studio_print_1795856081212.jpg';
import w2ArticleArchImg from '../assets/images/ru_art_studio_arch_1795856835273.jpg';
import w2ArticleFestImg from '../assets/images/ru_art_studio_music_1795856835524.jpg';
import w3SmmCardsImg from '../assets/images/smm_biblionoch_carousel_ru_1795854727615.jpg';
import w3SmmEmptyHallImg from '../assets/images/art_smm_empty_hall_1795856048209.jpg';

const pub = (relPath: string) => `${import.meta.env.BASE_URL}${relPath}`;

export const MEDIA = {
  studioRoom: studioRoomImg,
  posterDepartment: knigogradPosterImg,
  posterOriginalBid: pub('assets/aistudio/11_204c275b.png'),
  posterSkibd: pub('assets/aistudio/2_1237c7c3.png'),
  // Contemporary architectural & documentary editorial photography
  sceneLibraryDesk: sceneLibraryDeskImg,
  readerFemale: libraryReaderFemaleImg,
  readerHandOff: libraryStudentReaderHandOffImg,
  w1StepShelves: sceneLibraryDeskImg,
  w1StepCatalog: studioRoomImg,
  w1StepExhibition: sceneSmmFestivalImg,
  sceneEditorDesk: sceneEditorDeskImg,
  w2StepPlan: sceneEditorDeskImg,
  w2StepEdit: sceneEditorDeskImg,
  w2StepLayout: sceneEditorDeskImg,
  w2StepPrint: w2ArticlePosterImg,
  w2PitchCoffee: w2PitchCoffeeImg,
  sceneSmmFestival: sceneSmmFestivalImg,
  sceneFestivalStage: sceneFestivalStageImg,
  sceneFestivalComics: sceneFestivalComicsImg,
  sceneSmmReels: sceneSmmFestivalImg,
  w3SmmCards: w3SmmCardsImg,
  w3SmmEmptyHall: w3SmmEmptyHallImg,
  w3SmmTextwall: w3SmmEmptyHallImg,
  // 12 Catalog covers matched to their book themes
  coverForm: pub('assets/aistudio/cover_00_ad6fea6e.webp'),
  coverNewMedia: pub('assets/aistudio/cover_01_bf97301d.webp'),
  coverGrid: pub('assets/aistudio/cover_02_e1bc9542.webp'),
  coverPoster: pub('assets/aistudio/cover_03_bdd2f443.webp'),
  coverArchBook: pub('assets/aistudio/cover_04_da963aea.webp'),
  coverPhoto: pub('assets/aistudio/cover_05_31bdb42b.webp'),
  coverDesignCity: pub('assets/aistudio/cover_06_9b84fe5b.webp'),
  coverColor: pub('assets/aistudio/cover_07_1851e79e.webp'),
  coverRoutes: pub('assets/aistudio/cover_08_6f8d2ac8.webp'),
  coverFontHistory: pub('assets/aistudio/cover_09_21c49233.webp'),
  coverDigitalColl: pub('assets/aistudio/cover_10_2d4d7160.webp'),
  coverTravel: pub('assets/aistudio/cover_11_17618e81.webp'),
  // 10 Ocean exhibition book covers
  oceanBath: pub('assets/aistudio/ocean_bath_7ac8a5fc.webp'),
  oceanDiscoveries: pub('assets/aistudio/ocean_discoveries_b739f38b.webp'),
  oceanDiving: pub('assets/aistudio/ocean_diving_19048cb9.webp'),
  oceanExpedition: pub('assets/aistudio/ocean_expedition_6a9823b5.webp'),
  oceanFloor: pub('assets/aistudio/ocean_floor_a512aeac.webp'),
  oceanLife: pub('assets/aistudio/ocean_life_718ace91.webp'),
  oceanCreatures: pub('assets/aistudio/ocean_creatures_5aa336b7.webp'),
  oceanLight: pub('assets/aistudio/ocean_light_d7091faf.webp'),
  oceanReef: pub('assets/aistudio/ocean_reef_f915e932.webp'),
  oceanWreck: pub('assets/aistudio/ocean_wreck_93e1dba2.webp'),
  // 3 Cohesive illustrated editorial & event scenes
  studioPrint: w2ArticlePosterImg,
  studioMusic: w2ArticleFestImg,
  studioArch: w2ArticleArchImg,
} as const;

export const HERO_ROLES = {
  role1: pub('assets/hero/role1.png'),
  role2: pub('assets/hero/role2.png'),
  role3: pub('assets/hero/role3.png'),
} as const;

export const STICKERS = {
  bannerBid: pub('assets/aistudio/7ae4cb10-c572-45b2-8a54-2e48d0ed85eb_b718ed5a.png'),
  heroBid: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_36-1_fd85606b.png'),
  searchPro: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_38-3_926fa517.png'),
  database: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_03-2_ca8ee2da.png'),
  systematize: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_08-5_e21f677e.png'),
  gost: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_40-5_2af9412e.png'),
  inResource: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_03-2_ca8ee2da.png'),
  sourceCheck: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_38-3_926fa517.png'),
  editing: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_02-1_a927cb43.png'),
  noFormat: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_09-6_fdf69f04.png'),
  ideas: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_41-6_7ed6bf1c.png'),
  ideasFull: pub('assets/aistudio/9a178663-90b3-4e88-a149-525d0b69ebdf_c14cf0cc.png'),
  teamIdea: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_56_08-4_7f39b0d2.png'),
  content: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_57_07-4_6901f0e2.png'),
  vibe: pub('assets/aistudio/____________ChatGPT_28_____._2026__.__18_56_05-1_71e908bf.png'),
} as const;
