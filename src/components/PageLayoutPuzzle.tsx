import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Grid2x2, RotateCcw, RotateCw, X } from 'lucide-react';
import { MEDIA } from '../game/assets';
import { soundEngine } from '../game/sound';

const COLS = 4;
const ROWS = 5;
const TOTAL_CELLS = COLS * ROWS;

export type LayoutBlockId = 'headline' | 'photo' | 'lead' | 'checklist' | 'quote' | 'fact';

interface LayoutBlockDef {
  id: LayoutBlockId;
  title: string;
  subtitle: string;
  defaultW: number;
  defaultH: number;
  rotatable: boolean;
  mustBeTopRow?: boolean;
  swatch: string;
}

interface PlacedBlock {
  id: LayoutBlockId;
  col: number;
  row: number;
  w: number;
  h: number;
}

const LAYOUT_BLOCKS: LayoutBlockDef[] = [
  {
    id: 'headline',
    title: 'Заголовок статьи',
    subtitle: 'Ставится в верхний ряд полосы',
    defaultW: 4,
    defaultH: 1,
    rotatable: false,
    mustBeTopRow: true,
    swatch: '#13294b',
  },
  {
    id: 'photo',
    title: 'Главная иллюстрация',
    subtitle: 'Фото к теме номера · Алексей Климов',
    defaultW: 2,
    defaultH: 2,
    rotatable: false,
    swatch: '#0f766e',
  },
  {
    id: 'lead',
    title: 'Основной текст статьи',
    subtitle: 'Колонка с текстом · можно повернуть',
    defaultW: 2,
    defaultH: 3,
    rotatable: true,
    swatch: '#475569',
  },
  {
    id: 'checklist',
    title: 'Чек-лист «3 шага без паники»',
    subtitle: 'Памятка выпускнику · можно повернуть',
    defaultW: 3,
    defaultH: 1,
    rotatable: true,
    swatch: '#b45309',
  },
  {
    id: 'quote',
    title: 'Цитата студента',
    subtitle: 'Акцентная выноска · можно повернуть',
    defaultW: 2,
    defaultH: 1,
    rotatable: true,
    swatch: '#1d4ed8',
  },
  {
    id: 'fact',
    title: 'Факт-врезка «5 вузов»',
    subtitle: 'Компактная цифра для внимания',
    defaultW: 1,
    defaultH: 1,
    rotatable: false,
    swatch: '#c41e2e',
  },
];

interface PageLayoutPuzzleProps {
  completed: boolean;
  onProgressChange?: (placedCount: number, filledCells: number) => void;
  onComplete: () => void;
}

function renderMiniShape(w: number, h: number, color: string, active: boolean) {
  return (
    <div
      className="grid gap-[3px] shrink-0"
      style={{
        gridTemplateColumns: `repeat(${w}, 12px)`,
        gridTemplateRows: `repeat(${h}, 12px)`,
      }}
      aria-hidden="true"
    >
      {Array.from({ length: w * h }).map((_, idx) => (
        <span
          key={idx}
          className="rounded-[2px] block transition-colors"
          style={{
            backgroundColor: active ? '#ffffff' : color,
            opacity: active ? 0.92 : 0.85,
          }}
        />
      ))}
    </div>
  );
}

export const PageLayoutPuzzle: React.FC<PageLayoutPuzzleProps> = ({
  completed,
  onProgressChange,
  onComplete,
}) => {
  const [placed, setPlaced] = useState<Record<LayoutBlockId, PlacedBlock | undefined>>({
    headline: undefined,
    photo: undefined,
    lead: undefined,
    checklist: undefined,
    quote: undefined,
    fact: undefined,
  });

  const [rotated, setRotated] = useState<Record<LayoutBlockId, boolean>>({
    headline: false,
    photo: false,
    lead: false,
    checklist: false,
    quote: false,
    fact: false,
  });

  const [selectedId, setSelectedId] = useState<LayoutBlockId | null>('headline');
  const [draggingId, setDraggingId] = useState<LayoutBlockId | null>(null);
  const [hoverCell, setHoverCell] = useState<{ col: number; row: number } | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const placedList = useMemo(
    () => Object.values(placed).filter((b): b is PlacedBlock => Boolean(b)),
    [placed]
  );

  const placedCount = placedList.length;
  const filledCells = useMemo(
    () => placedList.reduce((acc, b) => acc + b.w * b.h, 0),
    [placedList]
  );
  const isPageComplete = placedCount === LAYOUT_BLOCKS.length && filledCells === TOTAL_CELLS;

  useEffect(() => {
    onProgressChange?.(placedCount, filledCells);
  }, [placedCount, filledCells, onProgressChange]);

  const getBlockDims = useCallback(
    (id: LayoutBlockId) => {
      const def = LAYOUT_BLOCKS.find((b) => b.id === id)!;
      const isRot = def.rotatable && rotated[id];
      return {
        w: isRot ? def.defaultH : def.defaultW,
        h: isRot ? def.defaultW : def.defaultH,
        def,
      };
    },
    [rotated]
  );

  const activeBlockId = draggingId ?? selectedId;

  const evaluatePlacement = useCallback(
    (id: LayoutBlockId, rawCol: number, rawRow: number) => {
      const { w, h, def } = getBlockDims(id);
      const col = Math.max(0, Math.min(rawCol, COLS - w));
      const row = Math.max(0, Math.min(rawRow, ROWS - h));

      if (def.mustBeTopRow && row !== 0) {
        return {
          col,
          row,
          w,
          h,
          valid: false,
          reason: '«Заголовок статьи» всегда ставится в самый верхний ряд страницы (ряд 1).',
        };
      }

      for (const other of placedList) {
        if (other.id === id) continue;
        const overlapX = col < other.col + other.w && col + w > other.col;
        const overlapY = row < other.row + other.h && row + h > other.row;
        if (overlapX && overlapY) {
          return {
            col,
            row,
            w,
            h,
            valid: false,
            reason:
              'Здесь блок перекрывает соседний элемент. Попробуй другое место или поверни блок на 90°.',
          };
        }
      }

      return { col, row, w, h, valid: true, reason: '' };
    },
    [getBlockDims, placedList]
  );

  const preview = useMemo(() => {
    if (!activeBlockId || !hoverCell || placed[activeBlockId]) return null;
    return evaluatePlacement(activeBlockId, hoverCell.col, hoverCell.row);
  }, [activeBlockId, hoverCell, placed, evaluatePlacement]);

  const handleRotate = useCallback(
    (id: LayoutBlockId) => {
      const def = LAYOUT_BLOCKS.find((b) => b.id === id);
      if (!def || !def.rotatable || placed[id]) return;
      soundEngine.playSelectTick();
      setRotated((prev) => ({ ...prev, [id]: !prev[id] }));
      setNotice(null);
    },
    [placed]
  );

  // Keyboard shortcut R / К to rotate active selected block
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!selectedId || placed[selectedId]) return;
      if (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') {
        handleRotate(selectedId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, placed, handleRotate]);

  const handlePlaceBlock = (id: LayoutBlockId, rawCol: number, rawRow: number) => {
    if (placed[id]) return;
    const check = evaluatePlacement(id, rawCol, rawRow);
    if (!check.valid) {
      soundEngine.playErrorThud();
      setNotice({ ok: false, text: check.reason });
      return;
    }

    soundEngine.playStampThud();
    const nextPlaced: Record<LayoutBlockId, PlacedBlock | undefined> = {
      ...placed,
      [id]: { id, col: check.col, row: check.row, w: check.w, h: check.h },
    };
    setPlaced(nextPlaced);
    setHoverCell(null);
    setDraggingId(null);

    const nextUnplaced = LAYOUT_BLOCKS.find((b) => !nextPlaced[b.id]);
    setSelectedId(nextUnplaced ? nextUnplaced.id : null);

    if (!nextUnplaced) {
      setNotice({
        ok: true,
        text: 'Вся полоса 4 × 5 собрана без единого пробела! Нажми «Утвердить вёрстку полосы».',
      });
    } else {
      setNotice(null);
    }
  };

  const handleRemoveBlock = (id: LayoutBlockId) => {
    if (!placed[id]) return;
    soundEngine.playPaperSlide();
    setPlaced((prev) => ({ ...prev, [id]: undefined }));
    setSelectedId(id);
    setNotice(null);
  };

  const handleReset = () => {
    soundEngine.playPaperSlide();
    setPlaced({
      headline: undefined,
      photo: undefined,
      lead: undefined,
      checklist: undefined,
      quote: undefined,
      fact: undefined,
    });
    setRotated({
      headline: false,
      photo: false,
      lead: false,
      checklist: false,
      quote: false,
      fact: false,
    });
    setSelectedId('headline');
    setHoverCell(null);
    setDraggingId(null);
    setNotice(null);
  };

  const renderPlacedContent = (block: PlacedBlock) => {
    switch (block.id) {
      case 'headline':
        return (
          <div className="h-full w-full bg-[#13294b] text-white px-3.5 py-2 flex flex-col justify-center">
            <div className="text-[10px] font-mono-tabular tracking-wider text-sky-300 uppercase">
              Тема номера · стр. 8
            </div>
            <div className="font-display font-extrabold text-xs sm:text-sm leading-tight mt-0.5 text-balance">
              Кем я стану, когда вырасту: гид по выбору профессии без паники
            </div>
          </div>
        );

      case 'photo':
        return (
          <div className="relative h-full w-full overflow-hidden bg-slate-900">
            <img
              src={MEDIA.sceneFestivalComics}
              alt="Школьники и студенты обсуждают выбор профессии"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-2.5 py-1.5">
              <div className="text-[10px] text-white/90 font-medium">Фото: Алексей Климов</div>
            </div>
          </div>
        );

      case 'lead': {
        const isWide = block.w > block.h;
        return (
          <div className="h-full w-full bg-white text-[#13294b] p-3 flex flex-col justify-between border border-stone-200">
            <div className="text-[10px] font-bold text-[#c41e2e] uppercase tracking-wide">
              Основной текст · Мария Соколова
            </div>
            <div
              className={`grid gap-2.5 my-1 ${
                isWide ? 'grid-cols-2 items-start' : 'grid-cols-1'
              }`}
            >
              <p className="font-serif text-[11px] sm:text-xs leading-snug text-stone-700">
                <span className="float-left font-display font-extrabold text-xl leading-none text-[#13294b] mr-1.5 mt-0.5">
                  Н
                </span>
                а выбор будущей профессии уходит не один месяц. Начать лучше спокойно: сходить на
                день открытых дверей и поговорить со студентами.
              </p>
              <p className="font-serif text-[11px] sm:text-xs leading-snug text-stone-600">
                Проба себя в реальных задачах кафедры помогает понять, что тебе по-настоящему
                близко, и выбрать направление без лишнего стресса.
              </p>
            </div>
            <div className="space-y-1 opacity-40" aria-hidden="true">
              <div className="h-1 bg-stone-300 rounded w-full" />
              <div className="h-1 bg-stone-300 rounded w-4/5" />
            </div>
          </div>
        );
      }

      case 'checklist': {
        const isHorizontal = block.w > block.h;
        return (
          <div className="h-full w-full bg-[#fdf6e7] text-[#13294b] p-2.5 border border-amber-200 flex flex-col justify-center">
            <div className="text-[10px] font-bold text-amber-900 uppercase tracking-wide mb-1.5">
              3 шага без паники
            </div>
            <div
              className={`grid gap-1.5 text-[11px] leading-tight font-semibold text-stone-800 ${
                isHorizontal ? 'grid-cols-3' : 'grid-cols-1'
              }`}
            >
              <div>1. Пробуй задачи</div>
              <div>2. Общайся со студентами</div>
              <div>3. Держи план Б</div>
            </div>
          </div>
        );
      }

      case 'quote':
        return (
          <div className="h-full w-full bg-[#1e3a5f] text-white p-2.5 flex flex-col justify-center">
            <p className="font-serif italic text-[11px] sm:text-xs leading-snug text-sky-50">
              «Выбирать профессию проще, когда пробуешь её на практике»
            </p>
            <div className="text-[10px] text-sky-300 mt-1">Студентка 2 курса</div>
          </div>
        );

      case 'fact':
        return (
          <div className="h-full w-full bg-[#c41e2e] text-white p-2 flex flex-col items-center justify-center text-center">
            <div className="font-display font-extrabold text-xl leading-none font-mono-tabular">
              5
            </div>
            <div className="text-[10px] font-semibold leading-tight mt-1 text-rose-50">
              вузов для подачи
            </div>
          </div>
        );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT 7 COLS: MAGAZINE MODULAR GRID 4x5 */}
      <div className="lg:col-span-7 bg-[#182334] rounded-2xl p-4 sm:p-5 border border-slate-700/60 shadow-lg space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-semibold text-white">
            <Grid2x2 className="w-4 h-4 text-sky-400 shrink-0" />
            <span>Полоса журнала «Культура» · Стр. 8</span>
          </div>
          <div className="flex items-center gap-2 font-mono-tabular text-xs">
            <span className={isPageComplete ? 'text-emerald-300 font-bold' : 'text-slate-300'}>
              Клеток: {filledCells} / {TOTAL_CELLS}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>Блоков: {placedCount} / {LAYOUT_BLOCKS.length}</span>
          </div>
        </div>

        {/* Paper Sheet Container */}
        <div
          className="bg-[#fcfaf4] rounded-xl p-3 sm:p-4 shadow-inner border border-stone-300"
          onMouseLeave={() => setHoverCell(null)}
        >
          {/* Subtle Folio Header */}
          <div className="flex items-center justify-between text-[10px] font-mono-tabular text-stone-400 pb-2 mb-2 border-b border-stone-200">
            <span>ЖУРНАЛ «КУЛЬТУРА» · ВЫПУСК 01</span>
            <span>МОДУЛЬНАЯ СЕТКА 4 × 5</span>
          </div>

          {/* 4x5 Modular Grid with Overlay */}
          <div className="relative">
            {/* Base Interactive Grid Cells */}
            <div className="grid grid-cols-4 grid-rows-5 gap-2">
              {Array.from({ length: TOTAL_CELLS }).map((_, idx) => {
                const col = idx % COLS;
                const row = Math.floor(idx / COLS);
                const isTopRow = row === 0;
                const isHeadlineSelected = activeBlockId === 'headline' && !placed.headline;

                return (
                  <button
                    key={`${col}-${row}`}
                    type="button"
                    onMouseEnter={() => setHoverCell({ col, row })}
                    onFocus={() => setHoverCell({ col, row })}
                    onClick={() => {
                      if (activeBlockId && !placed[activeBlockId]) {
                        handlePlaceBlock(activeBlockId, col, row);
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setHoverCell({ col, row });
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const droppedId = (e.dataTransfer.getData('text/plain') ||
                        draggingId ||
                        selectedId) as LayoutBlockId | '';
                      if (droppedId) {
                        handlePlaceBlock(droppedId, col, row);
                      }
                    }}
                    aria-label={`Ячейка сетки: колонка ${col + 1}, ряд ${row + 1}`}
                    className={`h-[72px] sm:h-[84px] rounded-lg border border-dashed transition-colors flex flex-col items-center justify-center text-[10px] font-mono-tabular select-none ${
                      isTopRow && isHeadlineSelected
                        ? 'border-sky-400 bg-sky-50/70 text-sky-700'
                        : 'border-stone-300/90 bg-stone-100/50 hover:border-sky-400 hover:bg-sky-50/40 text-stone-400'
                    }`}
                  >
                    <span>
                      {col + 1},{row + 1}
                    </span>
                    {isTopRow && col === 0 && !placed.headline && (
                      <span className="text-[9px] text-stone-500 font-sans mt-0.5 hidden sm:inline">
                        Заголовок
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Live Hover / Drag Preview Layer */}
            {preview && (
              <div className="pointer-events-none absolute inset-0 grid grid-cols-4 grid-rows-5 gap-2">
                <div
                  style={{
                    gridColumn: `${preview.col + 1} / span ${preview.w}`,
                    gridRow: `${preview.row + 1} / span ${preview.h}`,
                  }}
                  className={`rounded-lg border-2 flex items-center justify-center text-xs font-bold transition-all duration-150 ${
                    preview.valid
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-900'
                      : 'bg-rose-500/20 border-[#c41e2e] text-[#c41e2e]'
                  }`}
                >
                  <span className="bg-white/90 px-2 py-0.5 rounded shadow-xs text-[11px]">
                    {preview.valid ? 'Поставить сюда' : 'Не помещается'}
                  </span>
                </div>
              </div>
            )}

            {/* Placed Blocks Layer */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-4 grid-rows-5 gap-2">
              {placedList.map((block) => (
                <div
                  key={block.id}
                  style={{
                    gridColumn: `${block.col + 1} / span ${block.w}`,
                    gridRow: `${block.row + 1} / span ${block.h}`,
                  }}
                  onClick={() => handleRemoveBlock(block.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleRemoveBlock(block.id);
                    }
                  }}
                  title="Нажми, чтобы снять блок с полосы и переставить"
                  className="pointer-events-auto group relative rounded-lg overflow-hidden shadow-sm ring-1 ring-black/10 hover:ring-2 hover:ring-[#c41e2e] cursor-pointer transition-transform duration-150 animate-card-in"
                >
                  {renderPlacedContent(block)}
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-black/65 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Inline Feedback / Rule Hint */}
        {notice && (
          <div
            className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold border ${
              notice.ok
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                : 'bg-rose-500/15 border-rose-400/40 text-rose-100 animate-stage-shake'
            }`}
          >
            {notice.text}
          </div>
        )}
      </div>

      {/* RIGHT 5 COLS: EDITORIAL BLOCKS TRAY + ROTATE + APPROVE */}
      <aside className="lg:col-span-5 bg-white rounded-2xl border border-stone-300 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-3">
          <div>
            <h3 className="font-display font-bold text-sm sm:text-base text-[#13294b]">
              Блоки статьи для полосы
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Выбери блок и кликни по сетке слева (или перетащи мышкой)
            </p>
          </div>
          {placedCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[34px] px-2.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-semibold text-stone-600 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Очистить</span>
            </button>
          )}
        </div>

        <div className="space-y-2">
          {LAYOUT_BLOCKS.map((def) => {
            const isPlaced = Boolean(placed[def.id]);
            const isSelected = selectedId === def.id && !isPlaced;
            const { w, h } = getBlockDims(def.id);

            return (
              <div
                key={def.id}
                draggable={!isPlaced}
                onDragStart={(e) => {
                  if (isPlaced) return;
                  e.dataTransfer.setData('text/plain', def.id);
                  setDraggingId(def.id);
                  setSelectedId(def.id);
                  setNotice(null);
                }}
                onDragEnd={() => {
                  setDraggingId(null);
                  setHoverCell(null);
                }}
                onClick={() => {
                  if (isPlaced) {
                    handleRemoveBlock(def.id);
                  } else {
                    soundEngine.playSelectTick();
                    setSelectedId(def.id);
                    setNotice(null);
                  }
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isPlaced) handleRemoveBlock(def.id);
                    else {
                      soundEngine.playSelectTick();
                      setSelectedId(def.id);
                    }
                  }
                }}
                className={`rounded-xl p-3 border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#13294b] text-white border-[#13294b] shadow-sm'
                    : isPlaced
                      ? 'bg-emerald-50/70 text-emerald-950 border-emerald-200 hover:border-emerald-400'
                      : 'bg-stone-50 hover:bg-stone-100 text-[#13294b] border-stone-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-14 h-12 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-white/12' : 'bg-white border border-stone-200/80'
                    }`}
                  >
                    {renderMiniShape(w, h, def.swatch, isSelected)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold leading-snug truncate">
                      {def.title}
                    </div>
                    <div
                      className={`text-[11px] leading-snug mt-0.5 ${
                        isSelected
                          ? 'text-sky-200'
                          : isPlaced
                            ? 'text-emerald-700'
                            : 'text-stone-500'
                      }`}
                    >
                      {isPlaced ? (
                        <span>На полосе · нажми, чтобы снять</span>
                      ) : (
                        <span>
                          {w}×{h} · {def.subtitle}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {def.rotatable && !isPlaced ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(def.id);
                      handleRotate(def.id);
                    }}
                    title="Повернуть блок на 90° (клавиша R)"
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-white/15 hover:bg-white/25 border-white/25 text-white'
                        : 'bg-white hover:bg-stone-200/70 border-stone-200 text-[#13294b]'
                    }`}
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>90°</span>
                  </button>
                ) : isPlaced ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="pt-2 border-t border-stone-200 space-y-2">
          <button
            type="button"
            disabled={!isPageComplete}
            onClick={() => {
              soundEngine.playSuccessChime();
              onComplete();
            }}
            className={`w-full min-h-[46px] rounded-xl font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
              isPageComplete
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md cursor-pointer'
                : 'bg-stone-200 text-stone-500 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {completed
                ? 'Полоса утверждена · сохранить ещё раз'
                : isPageComplete
                  ? 'Утвердить вёрстку полосы'
                  : `Размести все блоки (${placedCount} из ${LAYOUT_BLOCKS.length})`}
            </span>
          </button>
          <p className="text-[11px] text-stone-500 text-center">
            Любой поставленный блок можно снять кликом по нему. Клавиша R поворачивает выбранный
            блок.
          </p>
        </div>
      </aside>
    </div>
  );
};
