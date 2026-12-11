import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Gift,
  Home,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { STICKERS } from '../game/assets';
import { WORKSHOPS } from '../game/knigogradData';
import { KnigogradSave, ScreenRoute, WorkshopId } from '../game/knigogradTypes';
import { BiblikCoin } from './TopBar';
import { AnimatedNumber } from './VisualEffects';

interface ResultsViewProps {
  save: KnigogradSave;
  totalBibliks: number;
  completedTasks: number;
  onNavigate: (route: ScreenRoute) => void;
  onOpen3D?: () => void;
  onResetProgress: () => void;
}

const CompetencyRadar: React.FC<{
  values: [number, number, number]; // each 0..12
}> = ({ values }) => {
  const cx = 120;
  const cy = 112;
  const maxR = 76;
  const angles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
  const labels = ['БИД и поиск', 'Редакция', 'Креатив'];
  const colors = ['#135c75', '#c41e2e', '#13294b'];

  const ptAt = (angle: number, ratio: number) => ({
    x: cx + Math.cos(angle) * maxR * ratio,
    y: cy + Math.sin(angle) * maxR * ratio,
  });

  const rings = [0.33, 0.66, 1];
  const dataPts = values.map((v, idx) => ptAt(angles[idx], Math.max(0.14, v / 12)));
  const polyStr = dataPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox="0 0 240 220"
      className="w-full max-w-[230px] mx-auto select-none"
      aria-label="Диаграмма результатов по трём мастерским"
    >
      {/* Grid triangles */}
      {rings.map((r) => {
        const pts = angles.map((a) => ptAt(a, r));
        return (
          <polygon
            key={r}
            points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.2"
          />
        );
      })}

      {/* Axes */}
      {angles.map((a, idx) => {
        const edge = ptAt(a, 1);
        return (
          <line
            key={idx}
            x1={cx}
            y1={cy}
            x2={edge.x}
            y2={edge.y}
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.2"
          />
        );
      })}

      {/* Filled data polygon */}
      <polygon
        points={polyStr}
        fill="rgba(56, 189, 248, 0.32)"
        stroke="#7dd3fc"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Vertex dots and labels */}
      {dataPts.map((p, idx) => {
        const labelPos = ptAt(angles[idx], 1.24);
        return (
          <g key={labels[idx]}>
            <circle
              cx={p.x}
              cy={p.y}
              r="5"
              fill={colors[idx]}
              stroke="#7dd3fc"
              strokeWidth="2.5"
            />
            <text
              x={labelPos.x}
              y={labelPos.y + (idx === 0 ? -4 : 6)}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="10"
              fontWeight="800"
              fontFamily="Manrope, sans-serif"
            >
              {labels[idx]}
            </text>
            <text
              x={labelPos.x}
              y={labelPos.y + (idx === 0 ? 8 : 18)}
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="10"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              {values[idx]}/12
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const ResultsView: React.FC<ResultsViewProps> = ({
  save,
  totalBibliks,
  completedTasks,
  onNavigate,
  onOpen3D,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const allTasks = [...save.w1, ...save.w2, ...save.w3];
  const perfectCount = allTasks.filter((t) => t.completed && t.bibliks === 3).length;
  const oneMistakeCount = allTasks.filter((t) => t.completed && t.bibliks === 2).length;
  const hintOrManyMistakesCount = allTasks.filter((t) => t.completed && t.bibliks <= 1).length;
  const totalMistakes = allTasks.reduce((sum, t) => sum + t.mistakes, 0);
  const totalHints = allTasks.filter((t) => t.usedHint).length;

  const workshopStats = WORKSHOPS.map((ws) => {
    const arr = ws.id === 1 ? save.w1 : ws.id === 2 ? save.w2 : save.w3;
    const done = arr.filter((t) => t.completed).length;
    const bibliks = arr.reduce((sum, t) => sum + t.bibliks, 0);
    return { ws, done, bibliks };
  });

  const bestWorkshop = [...workshopStats].sort((a, b) => {
    if (b.bibliks !== a.bibliks) return b.bibliks - a.bibliks;
    return b.done - a.done;
  })[0];

  const rankTitle =
    totalBibliks >= 32
      ? 'Главный профи Инфополиса БИД'
      : totalBibliks >= 22
        ? 'Уверенный специалист медиа и культуры'
        : totalBibliks >= 10
          ? 'Перспективный абитуриент БИД'
          : 'Начинающий исследователь профессий';

  const openFirstTask = (wId: WorkshopId) => {
    const arr = wId === 1 ? save.w1 : wId === 2 ? save.w2 : save.w3;
    const idx = arr.findIndex((t) => !t.completed);
    onNavigate({ view: 'workshop', workshop: wId, task: idx === -1 ? 0 : idx });
  };

  return (
    <div className="h-full overflow-y-auto desk-scroll px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-6xl mx-auto space-y-6 animate-card-in">
        {/* Top Score & Career Rank Certificate Card */}
        <section
          className="relative overflow-hidden rounded-3xl bg-[#13294b] text-white p-6 sm:p-8 shadow-xl border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          style={{ background: 'linear-gradient(135deg, #13294b 0%, #17335c 50%, #0f223d 100%)' }}
        >
          <div className="lg:col-span-6 space-y-3">
            <div className="inline-flex items-center gap-3 flex-wrap">
              <img
                src={STICKERS.bannerBid}
                alt="БИД · Кафедра библиотечно-информационной деятельности · БГИИК"
                className="h-12 sm:h-14 w-auto object-contain drop-shadow-md"
              />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#7dd3fc]/30 text-[11px] font-bold uppercase tracking-widest text-[#7dd3fc]">
              Твои результаты в «Инфополисе БИД» · БГИИК · Кафедра БИД
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight">
              {rankTitle}
            </h1>
            <p className="text-sm text-white/85 leading-relaxed">
              {completedTasks === 0
                ? 'Пройди несколько заданий, заработай библики и посмотри свои результаты по трём профессиональным трекам.'
                : `Ты выполнил ${completedTasks} из 12 практических заданий и заработал ${totalBibliks} из 36 библиков. Ниже ты увидишь свои результаты по каждому профессиональному треку.`}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-2">
              <div className="inline-flex items-center gap-4 bg-white/10 rounded-2xl px-5 py-3.5 border border-[#7dd3fc]/35">
                <BiblikCoin size="lg" pulse={completedTasks > 0} />
                <div>
                  <div className="font-mono-tabular font-extrabold text-3xl text-[#7dd3fc] leading-none">
                    <AnimatedNumber value={totalBibliks} />
                    <span className="text-base text-white/60 font-semibold"> / 36</span>
                  </div>
                  <div className="text-xs font-semibold text-white/80 mt-1">
                    библиков · {completedTasks}/12 заданий
                  </div>
                </div>
              </div>
              {onOpen3D && (
                <button
                  type="button"
                  onClick={onOpen3D}
                  className="min-h-[44px] px-4 rounded-2xl bg-[#ffd66b] hover:bg-[#ffe18d] text-[#13294b] text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <span>Вернуться в 3D-залы</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-center gap-6 bg-white/6 rounded-2xl p-4 border border-white/10">
            <CompetencyRadar
              values={[
                workshopStats[0].bibliks,
                workshopStats[1].bibliks,
                workshopStats[2].bibliks,
              ]}
            />
            <div className="space-y-2.5 w-full sm:w-48 shrink-0">
              {workshopStats.map(({ ws, done, bibliks }) => (
                <div key={ws.id} className="rounded-xl bg-white/8 px-3 py-2 border border-white/10">
                  <div className="flex items-center justify-between text-[11px] font-extrabold">
                    <span className="text-white/90 truncate">{ws.shortTitle}</span>
                    <span className="font-mono-tabular text-[#7dd3fc]">{bibliks} б.</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/15 overflow-hidden mt-1.5">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(bibliks / 12) * 100}%`,
                        backgroundColor: done === 4 ? '#4ade80' : '#38bdf8',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Accuracy & Mistakes Breakdown Card */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#13294b]/10 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#135c75]">
                Точность и разбор попыток
              </div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#13294b]">
                Как распределились твои баллы
              </h2>
            </div>
            <div className="text-xs font-semibold text-[#13294b]/70 bg-[#f5f7fc] px-3 py-1.5 rounded-xl border border-[#13294b]/10">
              Ошибок за игру: <span className="font-extrabold text-[#13294b]">{totalMistakes}</span> · Подсказок:{' '}
              <span className="font-extrabold text-[#13294b]">{totalHints}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#ecfdf5] border border-[#16a34a]/25 p-4">
              <div className="text-xs font-extrabold text-[#15803d]">С первой попытки (+3 Б)</div>
              <div className="font-mono-tabular text-2xl font-black text-[#14532d] mt-1">
                {perfectCount} <span className="text-xs font-bold text-[#15803d]/80">из {completedTasks || 12}</span>
              </div>
              <div className="text-[11px] text-[#15803d]/85 mt-1">Без ошибок и без подсказок</div>
            </div>
            <div className="rounded-2xl bg-[#f0f9ff] border border-[#0284c7]/25 p-4">
              <div className="text-xs font-extrabold text-[#0369a1]">С одной ошибкой (+2 Б)</div>
              <div className="font-mono-tabular text-2xl font-black text-[#0c4a6e] mt-1">
                {oneMistakeCount} <span className="text-xs font-bold text-[#0369a1]/80">заданий</span>
              </div>
              <div className="text-[11px] text-[#0369a1]/85 mt-1">1 неверный шаг, затем верный ответ</div>
            </div>
            <div className="rounded-2xl bg-[#fefce8] border border-[#d97706]/25 p-4">
              <div className="text-xs font-extrabold text-[#b45309]">С подсказкой / 2+ ошибками (+1 Б)</div>
              <div className="font-mono-tabular text-2xl font-black text-[#78350f] mt-1">
                {hintOrManyMistakesCount} <span className="text-xs font-bold text-[#b45309]/80">заданий</span>
              </div>
              <div className="text-[11px] text-[#b45309]/85 mt-1">
                Задание засчитано, но за ошибки сняты бонусные библики
              </div>
            </div>
          </div>
        </section>

        {/* Real Department Gifts Card («Стикерпак и брелок для участников») */}
        {(() => {
          const giftItems = [
            {
              id: 'stickerpack',
              minBibliks: 1,
              badge: 'Всем участникам · от 1 Б',
              label: 'Фирменный стикерпак «БИД · БГИИК»',
              reward: 'Большой лист авторских стикеров с маскотом БИДиком и цитатами из игры',
              accent: '#0369a1',
              bg: '#f0f9ff',
            },
            {
              id: 'keychain',
              minBibliks: 12,
              badge: 'Полный набор · от 12 Б',
              label: 'Брелок «Библиотекарь плохому не научит»',
              reward: 'Фирменный акриловый брелок кафедры БИД · БГИИК в пару к стикерпаку',
              accent: '#157a4f',
              bg: '#ecfdf5',
            },
          ];
          const unlockedGift =
            [...giftItems].reverse().find((t) => totalBibliks >= t.minBibliks) ?? null;
          const nextGift = giftItems.find((t) => totalBibliks < t.minBibliks) ?? null;

          return (
            <section className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#0284c7]/25 shadow-md space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#c41e2e] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Gift className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#c41e2e]">
                      Подарки участникам на стенде кафедры БИД
                    </div>
                    <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#13294b]">
                      Твой подарочный набор · БИД БГИИК
                    </h2>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2.5 rounded-2xl bg-[#f0f7ff] border border-[#0284c7]/30 px-4 py-2">
                  <BiblikCoin size="sm" />
                  <span className="font-mono-tabular font-extrabold text-base text-[#13294b]">
                    {totalBibliks} / 36 Б
                  </span>
                  <span className="text-xs font-bold text-[#135c75]">
                    {totalBibliks >= 12
                      ? '· Полный набор открыт!'
                      : totalBibliks >= 1
                        ? '· Стикерпак открыт!'
                        : '· Выполни 1 задание для подарка'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {giftItems.map((gift) => {
                  const unlocked = totalBibliks >= gift.minBibliks;
                  return (
                    <div
                      key={gift.id}
                      className={`rounded-2xl p-4 sm:p-5 border-2 flex flex-col justify-between gap-2.5 transition-all ${
                        unlocked
                          ? 'border-[#16a34a]/45 shadow-xs'
                          : 'bg-[#f6f8fc] border-dashed border-[#13294b]/15 opacity-85'
                      }`}
                      style={unlocked ? { backgroundColor: gift.bg } : undefined}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="font-display font-extrabold text-sm sm:text-base"
                          style={{ color: unlocked ? gift.accent : '#13294b' }}
                        >
                          {gift.label}
                        </span>
                        <span
                          className={`font-mono-tabular text-xs font-extrabold px-2.5 py-0.5 rounded-lg shrink-0 ${
                            unlocked
                              ? 'bg-[#157a4f] text-white'
                              : 'bg-white text-[#13294b]/70 border border-[#13294b]/10'
                          }`}
                        >
                          {gift.badge}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#13294b]/85 leading-relaxed">
                        {gift.reward}
                      </p>
                      <div
                        className={`text-xs font-extrabold ${
                          unlocked ? 'text-[#157a4f]' : 'text-[#13294b]/60'
                        }`}
                      >
                        {unlocked
                          ? '✓ Готово к получению на стенде кафедры'
                          : `Осталось набрать ${gift.minBibliks - totalBibliks} Б`}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-[#13294b] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#ffd66b] shrink-0" />
                  <span>
                    {unlockedGift
                      ? 'Покажи этот экран преподавателю или волонтёру на стенде кафедры БИД — памятные подарки получают все участники!'
                      : 'Выполни хотя бы одно задание в залах «Инфополиса», чтобы открыть подарочный стикерпак, а от 12 Б — весь набор со стикерпаком и брелоком!'}
                  </span>
                </div>
                {nextGift && (
                  <span className="font-mono-tabular text-xs font-extrabold text-[#ffd66b] whitespace-nowrap">
                    До брелока: +{nextGift.minBibliks - totalBibliks} Б
                  </span>
                )}
              </div>
            </section>
          );
        })()}

        {/* Breakdown Across 3 Tracks */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {workshopStats.map(({ ws, done, bibliks }) => {
            const isTop = completedTasks > 0 && bestWorkshop.ws.id === ws.id;
            return (
              <div
                key={ws.id}
                className={`studio-card rounded-2xl p-5 flex flex-col justify-between gap-4 transition-transform hover:-translate-y-0.5 ${
                  isTop ? 'ring-2 ring-[#0284c7]' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-extrabold uppercase tracking-wider"
                      style={{ color: ws.accentText }}
                    >
                      {ws.code}
                    </span>
                    {isTop && (
                      <span className="text-xs font-extrabold text-[#0284c7] inline-flex items-center gap-1 bg-[#e0f2fe] px-2.5 py-0.5 rounded-full">
                        <Sparkles className="w-3.5 h-3.5" />
                        Твой лучший результат
                      </span>
                    )}
                  </div>

                  <h2 className="font-display font-extrabold text-base text-[#13294b] leading-snug">
                    {ws.title}
                  </h2>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-[#13294b]/75">
                      <span>Выполнено: {done} из 4</span>
                      <span className="font-mono-tabular text-[#135c75]">{bibliks} / 12 Б</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#e6ebf4] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(bibliks / 12) * 100}%`,
                          backgroundColor: ws.accentBg,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openFirstTask(ws.id)}
                    className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#f2f5fa] hover:bg-[#e5ecf6] text-[#13294b] text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    {done === 4 ? 'Повторить' : 'Пройти дальше'}
                  </button>
                  {done === 4 && (
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'showcase', workshop: ws.id })}
                      className="min-h-[40px] px-3 rounded-xl text-white text-xs font-bold whitespace-nowrap"
                      style={{ backgroundColor: ws.accentBg }}
                    >
                      Готовый проект
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* Collectible Mascot Stickers Section */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#13294b]/12 shadow-md space-y-4">
          {(() => {
          const stickerPack = [
            {
              title: 'Я не душню, я уточняю источник',
              hint: 'Выполни 1-е задание Трека 01 или 02',
              unlocked: Boolean(save.w1[0]?.completed || save.w2[0]?.completed),
              img: STICKERS.sourceCheck,
            },
            {
              title: 'Не трогай, я систематизирую',
              hint: 'Выполни «Расстановку фонда» (Трек 01)',
              unlocked: Boolean(save.w1[1]?.completed),
              img: STICKERS.systematize,
            },
            {
              title: 'У меня всё по ГОСТу',
              hint: 'Выполни «Сверку каталога» (Трек 01)',
              unlocked: Boolean(save.w1[2]?.completed),
              img: STICKERS.gost,
            },
            {
              title: 'Я в ресурсе. Информационном',
              hint: 'Собери «Виртуальную выставку» (Трек 01)',
              unlocked: Boolean(save.w1[3]?.completed),
              img: STICKERS.inResource,
            },
            {
              title: 'Не форматируй меня под себя',
              hint: 'Собери «Вёрстку полосы» (Трек 02)',
              unlocked: Boolean(save.w2[1]?.completed),
              img: STICKERS.noFormat,
            },
            {
              title: 'Я не придираюсь. Я редактирую',
              hint: 'Заверши «Обложку» и «Проверку» (Трек 02)',
              unlocked: Boolean(save.w2[2]?.completed || save.w2[3]?.completed),
              img: STICKERS.editing,
            },
            {
              title: 'Тихо! Я генерирую идеи',
              hint: 'Выполни «Концепцию и афишу» (Трек 03)',
              unlocked: Boolean(save.w3[0]?.completed),
              img: STICKERS.ideasFull,
            },
            {
              title: 'У нас есть идея',
              hint: 'Распредели грант на площадки (Трек 03)',
              unlocked: Boolean(save.w3[1]?.completed),
              img: STICKERS.teamIdea,
            },
            {
              title: 'Сейчас будет контент',
              hint: 'Сделай «Анонс в соцсетях» (Трек 03)',
              unlocked: Boolean(save.w3[2]?.completed),
              img: STICKERS.content,
            },
            {
              title: 'Мой вайб: интеллектуальный',
              hint: 'Ответь гостям «Библионочи» (Трек 03)',
              unlocked: Boolean(save.w3[3]?.completed),
              img: STICKERS.vibe,
            },
            {
              title: 'БИД · БГИИК (Супер-стикер)',
              hint: 'Выполни все 12 заданий игры',
              unlocked: completedTasks === 12,
              img: STICKERS.heroBid,
            },
          ];
          const unlockedCount = stickerPack.filter((s) => s.unlocked).length;
          return (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#c41e2e]">
                    Коллекция достижений · Маскот кафедры БИД
                  </div>
                  <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#13294b]">
                    Коллекция стикеров «Инфополис БИД»
                  </h2>
                </div>
                <span className="text-xs font-bold text-[#135c75] bg-[#f0f7ff] px-3 py-1.5 rounded-xl border border-[#0284c7]/20">
                  Открыто: {unlockedCount} из {stickerPack.length}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {stickerPack.map((st) => (
                  <div
                    key={st.title}
                    className={`rounded-2xl p-4 border-2 flex flex-col items-center text-center gap-2.5 transition-all ${
                      st.unlocked
                        ? 'bg-[#f0f7ff] border-[#0284c7]/40 shadow-sm'
                        : 'bg-[#f6f8fc] border-dashed border-[#13294b]/15 opacity-80'
                    }`}
                  >
                    <div className="w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
                      <img
                        src={st.img}
                        alt={st.title}
                        className={`w-full h-full object-contain transition-all ${
                          st.unlocked ? 'drop-shadow-md' : 'grayscale opacity-45'
                        }`}
                      />
                    </div>
                    <div className="font-display font-extrabold text-xs sm:text-sm text-[#13294b] leading-snug">
                      {st.title}
                    </div>
                    <div
                      className={`text-[11px] font-bold ${
                        st.unlocked ? 'text-[#157a4f]' : 'text-[#13294b]/55'
                      }`}
                    >
                      {st.unlocked ? '✓ Стикер открыт' : st.hint}
                    </div>
                  </div>
                ))}
              </div>
            </>
          );
        })()}
        </section>

        {/* Recommended Profile Card */}
        <section className="studio-card rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#c41e2e] inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  Рекомендованная программа кафедры БИД (БГИИК)
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-lg text-white font-mono-tabular text-xs font-extrabold"
                  style={{ backgroundColor: bestWorkshop.ws.accentBg }}
                >
                  {bestWorkshop.ws.programCode}
                </span>
              </div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#13294b]">
                {bestWorkshop.ws.title}
              </h2>
              <div className="text-xs font-extrabold text-[#135c75]">
                {bestWorkshop.ws.programProfile} · «Гуманитарий с цифровым характером»
              </div>
              <p className="text-sm text-[#13294b]/75 max-w-3xl">{bestWorkshop.ws.description}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'hub' })}
              className="min-h-[42px] px-4 rounded-xl bg-[#13294b] hover:bg-[#1e3d6e] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              На главную
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#f5f7fc] p-5 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#135c75] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Кем и где можно работать
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#13294b]">
                {bestWorkshop.ws.professions.map((prof) => (
                  <li key={prof} className="flex items-start gap-2 font-semibold">
                    <ArrowRight className="w-4 h-4 text-[#c41e2e] shrink-0 mt-0.5" />
                    <span>{prof}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-[#13294b]/10 text-xs text-[#13294b]/75 space-y-1">
                {bestWorkshop.ws.whereToWork.map((place) => (
                  <div key={place}>• {place}</div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#f5f7fc] p-5 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#13294b] inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                Чему научат на кафедре
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#13294b]">
                {bestWorkshop.ws.disciplines.map((disc) => (
                  <li key={disc} className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 text-[#135c75] shrink-0 mt-0.5" />
                    <span>{disc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#f0f7ff] border border-[#0284c7]/25 p-5 space-y-3 text-xs sm:text-sm text-[#13294b]">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284c7]">
                Поступление и практика
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#13294b]/60">
                  Вступительные испытания:
                </div>
                <div className="font-bold mt-0.5">{bestWorkshop.ws.entranceExams}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#13294b]/60">
                  Форма и срок обучения:
                </div>
                <div className="font-bold mt-0.5">{bestWorkshop.ws.studyDuration}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#13294b]/60">
                  Практическая подготовка:
                </div>
                <div className="font-semibold mt-0.5">{bestWorkshop.ws.practicePlace}</div>
              </div>
            </div>
          </div>

          {/* Safe In-App Reset Confirmation (No window.confirm!) */}
          <div className="pt-3 border-t border-[#13294b]/10 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#13294b]/60">
              Хочешь пройти игру заново и попробовать набрать все 36 библиков?
            </span>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[38px] px-3.5 rounded-xl border border-[#13294b]/15 hover:bg-[#fef2f2] hover:text-[#c41e2e] text-xs font-bold text-[#13294b]/75 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Сбросить прогресс
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#c41e2e]">Точно сбросить всё?</span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetProgress();
                  }}
                  className="min-h-[36px] px-3 rounded-lg bg-[#c41e2e] text-white text-xs font-bold whitespace-nowrap"
                >
                  Да, начать сначала
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[36px] px-3 rounded-lg bg-[#f2f5fa] text-[#13294b] text-xs font-bold whitespace-nowrap"
                >
                  Отмена
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
