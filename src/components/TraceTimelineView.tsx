import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  GitBranch,
  Globe,
  Pin,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { UI_COPY, formatYear, t } from '@/lib/i18n';
import {
  findContemporaries,
  packRegimeIntervals,
  probeYear,
  type SelectionTarget,
} from '@/lib/timeline';
import type {
  Figure,
  Lang,
  MetaData,
  QuestionKey,
  Regime,
  SliceData,
  TimelineEvent,
} from '@/schema/history';

interface TraceTimelineViewProps {
  slice: SliceData;
  meta: MetaData;
  lang: Lang;
  selection: SelectionTarget;
  onSelect: (target: SelectionTarget) => void;
  activeQuestion: QuestionKey | null;
  onChangeQuestion: (q: QuestionKey | null) => void;
}

const ZOOM_STEPS = [1, 1.6, 2.4, 3.4] as const;
const LEFT_PAD = 72;
const RIGHT_PAD = 76;
const GUTTER_WIDTH = 168;
const REGIME_ROW_HEIGHT = 32;
const REGIME_ROW_GAP = 6;
const CAUSAL_ROW_HEIGHT = 32;
const CAUSAL_PAD_Y = 20;

function estimateEventPillWidth(ev: TimelineEvent, lang: Lang): number {
  const text = ev.shortTitle[lang];
  const textPx = lang === 'zh' ? text.length * 11.5 : text.length * 6.8;
  // dot + year + padding + border + breathing room
  return Math.ceil(Math.max(88, textPx + 58));
}

export function TraceTimelineView({
  slice,
  meta,
  lang,
  selection,
  onSelect,
  activeQuestion,
  onChangeQuestion,
}: TraceTimelineViewProps) {
  const [zoomIdx, setZoomIdx] = useState(0);
  const [showWorld, setShowWorld] = useState(true);
  const [showCausal, setShowCausal] = useState(true);
  const [highlightBenno, setHighlightBenno] = useState(false);
  const [highlightDisputed, setHighlightDisputed] = useState(false);
  const [figureSort, setFigureSort] = useState<'year' | 'lane'>('year');
  const [hoverYear, setHoverYear] = useState<number | null>(null);
  const [pinnedYear, setPinnedYear] = useState<number | null>(965);
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  const [viewportWidth, setViewportWidth] = useState(980);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setViewportWidth(el.clientWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const zoom = ZOOM_STEPS[zoomIdx];
  const totalYears = slice.endYear - slice.startYear;
  // Fit entire 907–1005 span inside viewport at 1x zoom (with comfortable minimum)
  const fitTrackWidth = Math.max(760, viewportWidth - GUTTER_WIDTH);
  const basePxPerYear = (fitTrackWidth - LEFT_PAD - RIGHT_PAD) / totalYears;
  const pxPerYear = basePxPerYear * zoom;
  const trackWidth = Math.round(totalYears * pxPerYear + LEFT_PAD + RIGHT_PAD);

  const yearToX = (year: number) => LEFT_PAD + (year - slice.startYear) * pxPerYear;
  const xToYear = (x: number) => {
    const raw = Math.round(slice.startYear + (x - LEFT_PAD) / pxPerYear);
    return Math.max(slice.startYear, Math.min(slice.endYear, raw));
  };

  const visibleLanes = useMemo(
    () => slice.lanes.filter((l) => showWorld || l.region !== 'world'),
    [slice.lanes, showWorld]
  );

  const visibleLaneIds = useMemo(() => new Set(visibleLanes.map((l) => l.id)), [visibleLanes]);
  const laneMap = useMemo(() => new Map(slice.lanes.map((l) => [l.id, l])), [slice.lanes]);

  const packedByLane = useMemo(() => {
    const map = new Map<string, ReturnType<typeof packRegimeIntervals>>();
    for (const lane of visibleLanes) {
      const laneRegimes = slice.regimes.filter((r) => r.laneId === lane.id);
      map.set(lane.id, packRegimeIntervals(laneRegimes, slice));
    }
    return map;
  }, [visibleLanes, slice]);

  const visibleEvents = useMemo(
    () =>
      slice.events
        .filter((e) => visibleLaneIds.has(e.laneId))
        .sort((a, b) => a.year - b.year),
    [slice.events, visibleLaneIds]
  );

  // Width-aware greedy interval packing: guarantees ZERO pill overlap at any zoom or language
  const { positionedEvents, causalBandHeight } = useMemo(() => {
    const rowRightEdge: number[] = [];
    const horizontalGap = 10;

    const placed = visibleEvents.map((ev) => {
      const x = yearToX(ev.year);
      const pillW = estimateEventPillWidth(ev, lang);
      const leftEdge = x - pillW / 2;
      const rightEdge = x + pillW / 2;

      let chosenRow = -1;
      for (let r = 0; r < rowRightEdge.length; r++) {
        if (leftEdge >= rowRightEdge[r] + horizontalGap) {
          chosenRow = r;
          rowRightEdge[r] = rightEdge;
          break;
        }
      }
      if (chosenRow === -1) {
        chosenRow = rowRightEdge.length;
        rowRightEdge.push(rightEdge);
      }

      return {
        event: ev,
        x,
        row: chosenRow,
        y: CAUSAL_PAD_Y + chosenRow * CAUSAL_ROW_HEIGHT + CAUSAL_ROW_HEIGHT / 2,
      };
    });

    const rowCount = Math.max(3, rowRightEdge.length);
    return {
      positionedEvents: placed,
      causalBandHeight: rowCount * CAUSAL_ROW_HEIGHT + CAUSAL_PAD_Y * 2,
    };
  }, [visibleEvents, pxPerYear, lang]);

  const eventPosMap = useMemo(
    () => new Map(positionedEvents.map((pe) => [pe.event.id, pe])),
    [positionedEvents]
  );

  const sortedFigures = useMemo(() => {
    const laneOrder = new Map(slice.lanes.map((l, idx) => [l.id, idx]));
    return [...slice.figures].sort((a, b) => {
      if (figureSort === 'lane') {
        const la = laneOrder.get(a.laneId) ?? 99;
        const lb = laneOrder.get(b.laneId) ?? 99;
        if (la !== lb) return la - lb;
      }
      return a.peakStartYear - b.peakStartYear || a.birthYear - b.birthYear;
    });
  }, [slice.figures, slice.lanes, figureSort]);

  const selectedFigure =
    selection.type === 'figure'
      ? slice.figures.find((f) => f.id === selection.id) ?? null
      : null;

  const contemporaryIds = useMemo(() => {
    if (!selectedFigure) return new Set<string>();
    return new Set(findContemporaries(slice, selectedFigure).map((c) => c.figure.id));
  }, [slice, selectedFigure]);

  const activeProbeYear = hoverYear ?? pinnedYear ?? 965;
  const probeData = useMemo(
    () => probeYear(slice, activeProbeYear, showWorld),
    [slice, activeProbeYear, showWorld]
  );

  const focusedEventIds = useMemo(() => {
    const set = new Set<string>();
    if (hoveredEventId) set.add(hoveredEventId);
    if (selection.type === 'event') set.add(selection.id);
    if (selection.type === 'figure') {
      for (const ev of visibleEvents) {
        if (ev.figureIds.includes(selection.id)) set.add(ev.id);
      }
    }
    if (selection.type === 'regime') {
      for (const ev of visibleEvents) {
        if (ev.regimeId === selection.id) set.add(ev.id);
      }
    }
    return set;
  }, [hoveredEventId, selection, visibleEvents]);

  const regimeHasBenno = (r: Regime) => r.claims.some((c) => c.kind === 'benno');
  const regimeHasDisputed = (r: Regime) => r.claims.some((c) => c.kind === 'disputed');
  const figureHasBenno = (f: Figure) => f.claims.some((c) => c.kind === 'benno');
  const figureHasDisputed = (f: Figure) =>
    Boolean(f.historiographyWarning) || f.claims.some((c) => c.kind === 'disputed');
  const eventHasDisputed = (e: TimelineEvent) => e.claims.some((c) => c.kind === 'disputed');

  const regimeMatchesFilters = (r: Regime) => {
    if (activeQuestion && !r.questions.some((q) => q.question === activeQuestion)) return false;
    if (highlightBenno && !regimeHasBenno(r)) return false;
    if (highlightDisputed && !regimeHasDisputed(r)) return false;
    return true;
  };

  const figureMatchesFilters = (f: Figure) => {
    if (activeQuestion && !f.questionTags.includes(activeQuestion)) return false;
    if (highlightBenno && !figureHasBenno(f)) return false;
    if (highlightDisputed && !figureHasDisputed(f)) return false;
    return true;
  };

  const eventMatchesFilters = (e: TimelineEvent) => {
    if (activeQuestion && !e.questionTags.includes(activeQuestion)) return false;
    if (highlightBenno && !e.claims.some((c) => c.kind === 'benno')) return false;
    if (highlightDisputed && !eventHasDisputed(e)) return false;
    return true;
  };

  const anyFilterActive = Boolean(activeQuestion || highlightBenno || highlightDisputed);

  const handleTrackMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    setHoverYear(xToYear(x));
  };

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const year = xToYear(e.clientX - rect.left);
    setPinnedYear((prev) => (prev === year ? null : year));
  };

  const ticks = useMemo(() => {
    const arr: number[] = [];
    const first = Math.ceil(slice.startYear / 5) * 5;
    for (let y = first; y <= slice.endYear; y += 5) {
      arr.push(y);
    }
    return arr;
  }, [slice.startYear, slice.endYear]);

  const probeX = yearToX(activeProbeYear);

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#090B0E]">
      {/* Toolbar: 7-Questions X-Ray Filter + Layer Toggles + Zoom */}
      <div className="shrink-0 border-b border-white/[0.07] bg-[#0C1016] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        {/* 7-Questions Pills */}
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onClick={() => onChangeQuestion(null)}
            className={`font-mono text-[11px] px-2 py-1 rounded border transition-colors ${
              activeQuestion === null
                ? 'bg-cyan-500/15 text-cyan-200 border-cyan-400/40'
                : 'bg-[#121720] text-slate-400 border-white/[0.07] hover:text-slate-200'
            }`}
          >
            {t(UI_COPY.filterAll, lang)}
          </button>
          {meta.questions.map((q) => {
            const active = activeQuestion === q.key;
            return (
              <button
                key={q.key}
                type="button"
                onClick={() => onChangeQuestion(active ? null : q.key)}
                title={`${t(q.name, lang)}: ${t(q.corePrompt, lang)}`}
                className="font-mono text-[11px] px-2 py-1 rounded border transition-all flex items-center gap-1"
                style={
                  active
                    ? {
                        backgroundColor: `${q.accent}24`,
                        borderColor: `${q.accent}88`,
                        color: q.accent,
                      }
                    : {
                        backgroundColor: '#121720',
                        borderColor: 'rgba(255,255,255,0.07)',
                        color: '#94A3B8',
                      }
                }
              >
                <span className="font-bold">{t(q.glyph, lang)}</span>
                <span className="hidden 2xl:inline text-[10px] opacity-85">
                  {t(q.name, lang)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Layer toggles & Zoom */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowWorld((v) => !v)}
            className={`flex items-center gap-1 font-mono text-[11px] px-2 py-1 rounded border transition-colors ${
              showWorld
                ? 'bg-sky-500/15 text-sky-200 border-sky-400/35'
                : 'bg-[#121720] text-slate-500 border-white/[0.07]'
            }`}
          >
            <Globe className="w-3 h-3" />
            <span>{t(UI_COPY.worldTrack, lang)}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCausal((v) => !v)}
            className={`flex items-center gap-1 font-mono text-[11px] px-2 py-1 rounded border transition-colors ${
              showCausal
                ? 'bg-teal-500/15 text-teal-200 border-teal-400/35'
                : 'bg-[#121720] text-slate-500 border-white/[0.07]'
            }`}
          >
            <GitBranch className="w-3 h-3" />
            <span>{t(UI_COPY.causalOverlay, lang)}</span>
          </button>

          <button
            type="button"
            onClick={() => setHighlightBenno((v) => !v)}
            className={`flex items-center gap-1 font-mono text-[11px] px-2 py-1 rounded border transition-colors ${
              highlightBenno
                ? 'bg-violet-500/20 text-violet-200 border-violet-400/45'
                : 'bg-[#121720] text-slate-400 border-white/[0.07] hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span className="hidden sm:inline">{t(UI_COPY.onlyBennoHighlight, lang)}</span>
          </button>

          <button
            type="button"
            onClick={() => setHighlightDisputed((v) => !v)}
            className={`flex items-center gap-1 font-mono text-[11px] px-2 py-1 rounded border transition-colors ${
              highlightDisputed
                ? 'bg-amber-500/20 text-amber-200 border-amber-400/45'
                : 'bg-[#121720] text-slate-400 border-white/[0.07] hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span className="hidden sm:inline">{t(UI_COPY.onlyDisputedHighlight, lang)}</span>
          </button>

          <div className="flex items-center bg-[#121720] border border-white/[0.08] rounded overflow-hidden ml-1">
            <button
              type="button"
              onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
              disabled={zoomIdx === 0}
              className="p-1.5 text-slate-400 hover:text-slate-100 disabled:opacity-30"
              title={t(UI_COPY.zoomOut, lang)}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[10px] text-slate-300 px-1.5 min-w-[36px] text-center">
              {zoom === 1 ? 'FIT' : `${zoom}×`}
            </span>
            <button
              type="button"
              onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
              disabled={zoomIdx === ZOOM_STEPS.length - 1}
              className="p-1.5 text-slate-400 hover:text-slate-100 disabled:opacity-30"
              title={t(UI_COPY.zoomIn, lang)}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {zoomIdx > 0 && (
              <button
                type="button"
                onClick={() => setZoomIdx(0)}
                className="p-1.5 text-slate-400 hover:text-cyan-300 border-l border-white/[0.07]"
                title={t(UI_COPY.zoomFit, lang)}
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Time Probe Telemetry Strip (wraps cleanly so zero chips clip offscreen) */}
      <div className="shrink-0 border-b border-white/[0.08] bg-[#0A0E14] px-3 py-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <div className="flex items-center gap-2 shrink-0 pr-3 border-r border-white/[0.08]">
          <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-sm font-bold text-cyan-300">
              {formatYear(activeProbeYear, lang)}
            </span>
            {pinnedYear !== null && hoverYear === null && (
              <button
                type="button"
                onClick={() => setPinnedYear(null)}
                className="inline-flex items-center gap-0.5 font-mono text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-500/30 hover:bg-cyan-500/25"
                title={
                  lang === 'zh'
                    ? '点击时间标尺可锁定/取消年份探针'
                    : 'Click time ruler to pin/unpin probe'
                }
              >
                <Pin className="w-2.5 h-2.5" />
                PIN
              </button>
            )}
          </div>
        </div>

        {/* Active Regimes at probed year */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-mono text-[10px] text-slate-500 uppercase">
            {t(UI_COPY.activeAtYear, lang)}:
          </span>
          {probeData.activeRegimes.slice(0, 5).map((r) => {
            const color = r.accent ?? laneMap.get(r.laneId)?.accent ?? '#38BDF8';
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelect({ type: 'regime', id: r.id })}
                className="font-mono text-[10px] px-1.5 py-0.5 rounded border hover:brightness-125 transition whitespace-nowrap"
                style={{
                  backgroundColor: `${color}15`,
                  borderColor: `${color}45`,
                  color,
                }}
              >
                {t(r.shortName, lang)}
              </button>
            );
          })}
        </div>

        {/* Living Figures & Exact Ages at probed year */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-mono text-[10px] text-slate-500 uppercase">
            {t(UI_COPY.aliveAtYear, lang)}:
          </span>
          {probeData.livingFigures.slice(0, 6).map(({ figure, age, inPeak }) => (
            <button
              key={figure.id}
              type="button"
              onClick={() => onSelect({ type: 'figure', id: figure.id })}
              className={`inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded border transition-colors whitespace-nowrap ${
                inPeak
                  ? 'bg-teal-500/15 border-teal-400/35 text-teal-100'
                  : 'bg-[#121720] border-white/[0.08] text-slate-300 hover:border-white/20'
              }`}
            >
              <span>{t(figure.name, lang)}</span>
              <span className="font-mono text-[10px] text-slate-400">
                {figure.birthApproximate ? '~' : ''}
                {age}
                {t(UI_COPY.ageSuffix, lang)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Synchronized Trace Scroll Area */}
      <div ref={scrollRef} className="flex-1 overflow-auto relative bg-telemetry-grid">
        <div style={{ width: GUTTER_WIDTH + trackWidth }} className="relative min-h-full">
          {/* 1. Sticky Top Time Ruler */}
          <div className="sticky top-0 z-25 flex border-b border-white/[0.1] bg-[#0B0F15]/95 backdrop-blur">
            <div
              style={{ width: GUTTER_WIDTH }}
              className="shrink-0 sticky left-0 z-30 bg-[#0B0F15] border-r border-white/[0.09] px-3 h-9 flex items-center justify-between"
            >
              <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-400">
                TRACK / YEAR
              </span>
              <span className="font-mono text-[10px] text-cyan-400/80">CE</span>
            </div>

            <div
              style={{ width: trackWidth }}
              className="relative h-9 cursor-crosshair select-none"
              onMouseMove={handleTrackMouseMove}
              onMouseLeave={() => setHoverYear(null)}
              onClick={handleRulerClick}
            >
              {ticks.map((y) => {
                const major = y % 10 === 0;
                const x = yearToX(y);
                return (
                  <div
                    key={y}
                    style={{ left: x }}
                    className="absolute top-0 bottom-0 flex flex-col justify-end"
                  >
                    {major && (
                      <span className="font-mono text-[10px] text-slate-400 -translate-x-1/2 mb-1">
                        {y}
                      </span>
                    )}
                    <div
                      className={`w-px ${
                        major ? 'h-2.5 bg-slate-500/80' : 'h-1.5 bg-slate-700/80'
                      }`}
                    />
                  </div>
                );
              })}

              {/* Probed year floating pill on ruler */}
              <div
                style={{ left: probeX }}
                className="absolute top-0.5 -translate-x-1/2 pointer-events-none px-1.5 py-0.5 rounded bg-cyan-400 text-[#071018] font-mono text-[10px] font-bold shadow"
              >
                {activeProbeYear}
              </div>
            </div>
          </div>

          {/* Continuous Full-Height Vertical Time Probe Hairline */}
          <div
            style={{ left: GUTTER_WIDTH + probeX }}
            className="pointer-events-none absolute top-9 bottom-0 w-px bg-cyan-400/60 z-15 shadow-[0_0_8px_rgba(34,211,238,0.45)]"
          />

          {/* 2. Section Header: Parallel Regime Swimlanes */}
          <div className="flex border-b border-white/[0.06] bg-[#0D1219]/90">
            <div
              style={{ width: GUTTER_WIDTH }}
              className="shrink-0 sticky left-0 z-20 bg-[#0D1219] border-r border-white/[0.08] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-wider text-slate-400"
            >
              {t(UI_COPY.regimeSection, lang)}
            </div>
            <div className="flex-1 px-3 py-1.5 font-mono text-[10px] text-slate-500 flex items-center gap-3">
              <span>{t(UI_COPY.timeProbeHint, lang)}</span>
            </div>
          </div>

          {/* Parallel Regime Swimlanes */}
          {visibleLanes.map((lane) => {
            const packInfo = packedByLane.get(lane.id) ?? { packed: [], rowCount: 1 };
            const laneHeight =
              packInfo.rowCount * REGIME_ROW_HEIGHT +
              (packInfo.rowCount - 1) * REGIME_ROW_GAP +
              14;
            const laneEvents = visibleEvents.filter((ev) => ev.laneId === lane.id);

            return (
              <div
                key={lane.id}
                className="flex border-b border-white/[0.06] hover:bg-white/[0.015] transition-colors"
                style={{ height: laneHeight }}
              >
                {/* Sticky Gutter */}
                <div
                  style={{ width: GUTTER_WIDTH }}
                  className="shrink-0 sticky left-0 z-20 bg-[#0B0F15]/95 backdrop-blur border-r border-white/[0.08] px-3 flex flex-col justify-center relative"
                >
                  <div
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r"
                    style={{ backgroundColor: lane.accent }}
                  />
                  <div className="flex items-center gap-1.5">
                    <span
                      className="font-mono text-[9px] font-bold px-1 py-0.25 rounded shrink-0"
                      style={{
                        backgroundColor: `${lane.accent}20`,
                        color: lane.accent,
                      }}
                    >
                      {lane.shortCode}
                    </span>
                    <span className="text-xs font-medium text-slate-200 truncate">
                      {t(lane.name, lang)}
                    </span>
                  </div>
                </div>

                {/* Swimlane Track */}
                <div
                  style={{ width: trackWidth }}
                  className="relative h-full"
                  onMouseMove={handleTrackMouseMove}
                  onMouseLeave={() => setHoverYear(null)}
                >
                  {ticks
                    .filter((y) => y % 10 === 0)
                    .map((y) => (
                      <div
                        key={y}
                        style={{ left: yearToX(y) }}
                        className="absolute top-0 bottom-0 w-px bg-white/[0.035] pointer-events-none"
                      />
                    ))}

                  {/* Regime Bars */}
                  {packInfo.packed.map(({ item: regime, row, displayStart, displayEnd }) => {
                    const left = yearToX(displayStart);
                    const width = Math.max(28, yearToX(displayEnd) - left);
                    const top = 7 + row * (REGIME_ROW_HEIGHT + REGIME_ROW_GAP);
                    const color = regime.accent ?? lane.accent;
                    const isSelected =
                      selection.type === 'regime' && selection.id === regime.id;
                    const matches = regimeMatchesFilters(regime);
                    const dimmed = anyFilterActive && !matches;
                    const continuesRight = regime.endYear > slice.endYear;
                    const continuesLeft = regime.startYear < slice.startYear;
                    const compact = width < 76;
                    const ultraCompact = width < 44;
                    const useShort = width < 120;
                    const showYears = width >= 148;
                    const rawLabel = useShort ? t(regime.shortName, lang) : t(regime.name, lang);
                    const displayLabel =
                      ultraCompact && lang === 'en'
                        ? rawLabel.replace(/^[A-Z]\.\s*/, '')
                        : rawLabel;

                    return (
                      <button
                        key={regime.id}
                        type="button"
                        onClick={() => onSelect({ type: 'regime', id: regime.id })}
                        style={{
                          left,
                          width,
                          top,
                          height: REGIME_ROW_HEIGHT,
                          backgroundColor: isSelected ? `${color}34` : `${color}1A`,
                          borderColor: isSelected ? color : `${color}55`,
                          boxShadow: isSelected
                            ? `0 0 0 1px ${color}, 0 0 16px ${color}33`
                            : undefined,
                        }}
                        className={`absolute rounded-[5px] border text-left ${
                          ultraCompact ? 'px-0.5 justify-center' : compact ? 'px-1.5' : 'px-2'
                        } flex items-center justify-between gap-1 overflow-hidden transition-all cursor-pointer group ${
                          dimmed ? 'opacity-20' : 'opacity-100 hover:brightness-125'
                        }`}
                        title={`${t(regime.name, lang)} (${regime.startYear}–${regime.endYear})`}
                      >
                        <div
                          className={`absolute left-0 top-0 bottom-0 ${
                            ultraCompact ? 'w-[2px]' : 'w-[3px]'
                          }`}
                          style={{ backgroundColor: color }}
                        />
                        <div
                          className={`flex items-center gap-1.5 min-w-0 ${
                            ultraCompact ? 'pl-0.5' : compact ? 'pl-0.5' : 'pl-1'
                          }`}
                        >
                          <span
                            className={`${
                              ultraCompact
                                ? 'text-[9.5px] tracking-tight'
                                : compact
                                  ? 'text-[10.5px]'
                                  : 'text-[11px]'
                            } font-semibold text-slate-100 whitespace-nowrap ${
                              ultraCompact ? '' : 'truncate'
                            }`}
                          >
                            {continuesLeft && !compact ? '← ' : ''}
                            {displayLabel}
                          </span>
                          {showYears && (
                            <span className="font-mono text-[10px] text-slate-300/80 shrink-0">
                              {regime.startYear}–
                              {continuesRight ? `${regime.endYear}→` : regime.endYear}
                            </span>
                          )}
                        </div>

                        {!compact && (
                          <div className="flex items-center gap-1 shrink-0">
                            {regimeHasBenno(regime) && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-violet-400"
                                title="Benno Note"
                              />
                            )}
                            {regimeHasDisputed(regime) && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-amber-400"
                                title="Disputed / Historiography Note"
                              />
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}

                  {/* Event tick diamonds on lane */}
                  {laneEvents.map((ev) => {
                    const isSelected = selection.type === 'event' && selection.id === ev.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect({ type: 'event', id: ev.id });
                        }}
                        onMouseEnter={() => setHoveredEventId(ev.id)}
                        onMouseLeave={() => setHoveredEventId(null)}
                        style={{ left: yearToX(ev.year) }}
                        className={`absolute bottom-1 -translate-x-1/2 w-2.5 h-2.5 rotate-45 border transition-transform z-10 ${
                          isSelected
                            ? 'bg-cyan-300 border-white scale-125'
                            : ev.severity === 'inflection'
                              ? 'bg-amber-400/90 border-[#090B0E] hover:scale-125'
                              : 'bg-slate-300/80 border-[#090B0E] hover:scale-125'
                        }`}
                        title={`${ev.year} · ${t(ev.title, lang)}`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* 3. Inflection Events & Causal Graph Band (Collision-Free Dynamic Packing) */}
          {showCausal && (
            <div className="flex border-b border-white/[0.08] bg-[#0A0E14]/90">
              <div
                style={{ width: GUTTER_WIDTH, height: causalBandHeight }}
                className="shrink-0 sticky left-0 z-20 bg-[#0B0F15] border-r border-white/[0.08] px-3 py-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-teal-300">
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>CAUSAL DAG</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    {t(UI_COPY.eventSection, lang)}
                  </p>
                </div>
                <div className="space-y-1 font-mono text-[9px] text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-amber-400 inline-block" />
                    <span>CAUSES / TRIGGERS</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 border-b border-dashed border-sky-400 inline-block" />
                    <span>WORLD PARALLEL</span>
                  </div>
                </div>
              </div>

              <div
                style={{ width: trackWidth, height: causalBandHeight }}
                className="relative"
                onMouseMove={handleTrackMouseMove}
                onMouseLeave={() => setHoverYear(null)}
              >
                {/* SVG Causal Edges */}
                <svg
                  width={trackWidth}
                  height={causalBandHeight}
                  className="absolute inset-0 pointer-events-none"
                >
                  <defs>
                    <marker
                      id="arrow-cause"
                      markerWidth="6"
                      markerHeight="6"
                      refX="5"
                      refY="3"
                      orient="auto"
                    >
                      <path d="M0,0 L6,3 L0,6 Z" fill="#F59E0B" />
                    </marker>
                    <marker
                      id="arrow-trigger"
                      markerWidth="6"
                      markerHeight="6"
                      refX="5"
                      refY="3"
                      orient="auto"
                    >
                      <path d="M0,0 L6,3 L0,6 Z" fill="#2DD4BF" />
                    </marker>
                  </defs>

                  {slice.causalEdges.map((edge) => {
                    const from = eventPosMap.get(edge.fromEventId);
                    const to = eventPosMap.get(edge.toEventId);
                    if (!from || !to) return null;

                    const isConnected =
                      focusedEventIds.size > 0 &&
                      (focusedEventIds.has(edge.fromEventId) ||
                        focusedEventIds.has(edge.toEventId));
                    const dimEdge = focusedEventIds.size > 0 && !isConnected;

                    const dx = Math.max(22, Math.abs(to.x - from.x) * 0.4);
                    const curveLift = from.row === to.row ? -16 : 0;
                    const d = `M ${from.x} ${from.y} C ${from.x + dx} ${from.y + curveLift}, ${
                      to.x - dx
                    } ${to.y + curveLift}, ${to.x} ${to.y}`;

                    const stroke =
                      edge.kind === 'parallels'
                        ? '#38BDF8'
                        : edge.kind === 'triggers'
                          ? '#2DD4BF'
                          : '#F59E0B';

                    return (
                      <path
                        key={edge.id}
                        d={d}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={isConnected ? 2.2 : 1.2}
                        strokeDasharray={edge.kind === 'parallels' ? '4 3' : undefined}
                        opacity={dimEdge ? 0.1 : isConnected ? 0.95 : 0.34}
                        markerEnd={
                          edge.kind === 'parallels'
                            ? undefined
                            : edge.kind === 'triggers'
                              ? 'url(#arrow-trigger)'
                              : 'url(#arrow-cause)'
                        }
                      />
                    );
                  })}
                </svg>

                {/* Event Pill Nodes */}
                {positionedEvents.map(({ event, x, y }) => {
                  const isSelected = selection.type === 'event' && selection.id === event.id;
                  const laneAccent = laneMap.get(event.laneId)?.accent ?? '#38BDF8';
                  const matches = eventMatchesFilters(event);
                  const dimmed = anyFilterActive && !matches;

                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => onSelect({ type: 'event', id: event.id })}
                      onMouseEnter={() => setHoveredEventId(event.id)}
                      onMouseLeave={() => setHoveredEventId(null)}
                      style={{ left: x, top: y }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md border text-[10px] font-medium whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer z-10 ${
                        isSelected
                          ? 'bg-cyan-500/25 border-cyan-300 text-white shadow-[0_0_16px_rgba(34,211,238,0.35)] scale-105'
                          : event.severity === 'inflection'
                            ? 'bg-[#131924] border-amber-400/45 text-slate-100 hover:border-amber-300'
                            : event.severity === 'parallel'
                              ? 'bg-[#0E1824] border-sky-400/45 text-sky-100 hover:border-sky-300'
                              : 'bg-[#121720] border-white/[0.14] text-slate-200 hover:border-white/35'
                      } ${dimmed ? 'opacity-20' : 'opacity-100'}`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: laneAccent }}
                      />
                      <span className="font-mono text-[9px] text-slate-400">{event.year}</span>
                      <span>{t(event.shortTitle, lang)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Character Lifespan Gantt Section Header (Sort Controls Sticky & Always Visible) */}
          <div className="flex border-b border-white/[0.06] bg-[#0D1219]/90">
            <div
              style={{ width: GUTTER_WIDTH }}
              className="shrink-0 sticky left-0 z-20 bg-[#0D1219] border-r border-white/[0.08] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-wider text-slate-400 flex items-center"
            >
              <span>{t(UI_COPY.lifespanSection, lang)}</span>
            </div>
            <div className="flex-1 px-3 py-1 flex items-center gap-4">
              <div className="flex items-center gap-1 bg-[#121720] p-0.5 rounded border border-white/[0.08] shrink-0">
                <button
                  type="button"
                  onClick={() => setFigureSort('year')}
                  className={`font-mono text-[10px] px-2 py-0.5 rounded ${
                    figureSort === 'year'
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t(UI_COPY.sortByYear, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => setFigureSort('lane')}
                  className={`font-mono text-[10px] px-2 py-0.5 rounded ${
                    figureSort === 'lane'
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t(UI_COPY.sortByLane, lang)}
                </button>
              </div>

              <div className="flex items-center gap-3 font-mono text-[10px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-1.5 rounded-sm bg-slate-500/40 inline-block" />
                  {t(UI_COPY.lifespanLabel, lang)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-1.5 rounded-sm bg-cyan-400 inline-block" />
                  {t(UI_COPY.peakLabel, lang)}
                </span>
              </div>
            </div>
          </div>

          {/* Character Lifespan Gantt Rows */}
          {sortedFigures.map((fig) => {
            const lane = laneMap.get(fig.laneId);
            const color = lane?.accent ?? '#38BDF8';
            const isSelected = selection.type === 'figure' && selection.id === fig.id;
            const isContemporary = contemporaryIds.has(fig.id);
            const matches = figureMatchesFilters(fig);
            const dimmed =
              (anyFilterActive && !matches) ||
              (selectedFigure !== null && !isSelected && !isContemporary);

            const clampedBirth = Math.max(slice.startYear, fig.birthYear);
            const clampedDeath = Math.min(slice.endYear, fig.deathYear);
            const lifeLeft = yearToX(clampedBirth);
            const lifeWidth = Math.max(12, yearToX(clampedDeath) - lifeLeft);

            const clampedPeakStart = Math.max(slice.startYear, fig.peakStartYear);
            const clampedPeakEnd = Math.min(slice.endYear, fig.peakEndYear);
            const peakLeft = yearToX(clampedPeakStart);
            const peakWidth = Math.max(8, yearToX(clampedPeakEnd) - peakLeft);

            const aliveAtProbe =
              activeProbeYear >= fig.birthYear && activeProbeYear <= fig.deathYear;
            const ageAtProbe = activeProbeYear - fig.birthYear;

            return (
              <div
                key={fig.id}
                onClick={() => onSelect({ type: 'figure', id: fig.id })}
                className={`flex border-b border-white/[0.045] h-[30px] cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-cyan-500/[0.1]'
                    : isContemporary
                      ? 'bg-teal-500/[0.04] hover:bg-white/[0.03]'
                      : 'hover:bg-white/[0.025]'
                } ${dimmed ? 'opacity-25' : 'opacity-100'}`}
              >
                {/* Sticky Character Label */}
                <div
                  style={{ width: GUTTER_WIDTH }}
                  className="shrink-0 sticky left-0 z-20 bg-[#0B0F15]/95 border-r border-white/[0.08] px-3 flex items-center justify-between gap-1.5"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span
                      className={`text-xs truncate ${
                        isSelected ? 'text-cyan-200 font-semibold' : 'text-slate-200'
                      }`}
                    >
                      {t(fig.name, lang)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {figureHasBenno(fig) && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-violet-400"
                        title="Benno Note"
                      />
                    )}
                    {figureHasDisputed(fig) && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-amber-400"
                        title="Historiography / Disputed"
                      />
                    )}
                    <span className="font-mono text-[9px] text-slate-500">
                      {aliveAtProbe ? `${ageAtProbe}y` : `${fig.birthYear}`}
                    </span>
                  </div>
                </div>

                {/* Lifespan Bar Track */}
                <div
                  style={{ width: trackWidth }}
                  className="relative h-full"
                  onMouseMove={handleTrackMouseMove}
                  onMouseLeave={() => setHoverYear(null)}
                >
                  {ticks
                    .filter((y) => y % 10 === 0)
                    .map((y) => (
                      <div
                        key={y}
                        style={{ left: yearToX(y) }}
                        className="absolute top-0 bottom-0 w-px bg-white/[0.028] pointer-events-none"
                      />
                    ))}

                  <div
                    style={{
                      left: lifeLeft,
                      width: lifeWidth,
                      backgroundColor: `${color}22`,
                      borderColor: isSelected ? color : `${color}44`,
                    }}
                    className="absolute top-[7px] h-[16px] rounded-[3px] border flex items-center"
                  >
                    {fig.birthYear < slice.startYear && (
                      <span className="font-mono text-[9px] text-slate-400 pl-0.5 leading-none">
                        «
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      left: peakLeft,
                      width: peakWidth,
                      backgroundColor: color,
                    }}
                    className={`absolute top-[9px] h-[12px] rounded-[2px] ${
                      isSelected
                        ? 'ring-1 ring-white shadow-[0_0_10px_rgba(255,255,255,0.35)]'
                        : 'opacity-85'
                    }`}
                  />

                  <div
                    style={{ left: lifeLeft + lifeWidth + 6 }}
                    className="absolute top-1/2 -translate-y-1/2 font-mono text-[9px] text-slate-500 whitespace-nowrap pointer-events-none"
                  >
                    {fig.birthApproximate ? '~' : ''}
                    {fig.birthYear}–{fig.deathYear}
                    {fig.deathYear > slice.endYear ? ' »' : ''}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
