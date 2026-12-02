import type {
  CausalEdge,
  Figure,
  Lang,
  MacroData,
  MetaData,
  QuestionKey,
  Regime,
  SliceData,
  TimelineEvent,
} from '@/schema/history';

export interface PackedItem<T> {
  item: T;
  row: number;
  displayStart: number;
  displayEnd: number;
}

export function getRegimeDisplaySpan(regime: Regime, slice: SliceData): [number, number] {
  const start = Math.max(slice.startYear, regime.sliceStartYear ?? regime.startYear);
  const end = Math.min(slice.endYear, regime.sliceEndYear ?? regime.endYear);
  return [start, Math.max(start + 1, end)];
}

/**
 * Greedy interval packing: assigns non-overlapping sub-rows to bars within a swimlane.
 */
export function packRegimeIntervals(
  regimes: Regime[],
  slice: SliceData
): { packed: PackedItem<Regime>[]; rowCount: number } {
  const sorted = [...regimes]
    .map((r) => {
      const [displayStart, displayEnd] = getRegimeDisplaySpan(r, slice);
      return { item: r, displayStart, displayEnd };
    })
    .sort((a, b) => a.displayStart - b.displayStart || b.displayEnd - a.displayEnd);

  const rowEndYears: number[] = [];
  const packed: PackedItem<Regime>[] = [];

  for (const entry of sorted) {
    let assignedRow = -1;
    for (let i = 0; i < rowEndYears.length; i++) {
      // Allow touching boundaries (e.g. 923 -> 923) in the same row
      if (rowEndYears[i] <= entry.displayStart) {
        assignedRow = i;
        rowEndYears[i] = entry.displayEnd;
        break;
      }
    }
    if (assignedRow === -1) {
      assignedRow = rowEndYears.length;
      rowEndYears.push(entry.displayEnd);
    }
    packed.push({ ...entry, row: assignedRow });
  }

  return { packed, rowCount: Math.max(1, rowEndYears.length) };
}

export interface ProbedFigure {
  figure: Figure;
  age: number;
  inPeak: boolean;
}

export interface YearProbeResult {
  year: number;
  activeRegimes: Regime[];
  livingFigures: ProbedFigure[];
  nearbyEvents: TimelineEvent[];
}

export function probeYear(
  slice: SliceData,
  year: number,
  includeWorld: boolean
): YearProbeResult {
  const worldLaneIds = new Set(
    slice.lanes.filter((l) => l.region === 'world').map((l) => l.id)
  );

  const activeRegimes = slice.regimes.filter((r) => {
    if (!includeWorld && worldLaneIds.has(r.laneId)) return false;
    const [s, e] = getRegimeDisplaySpan(r, slice);
    return year >= s && year <= e;
  });

  const livingFigures: ProbedFigure[] = slice.figures
    .filter((f) => year >= f.birthYear && year <= f.deathYear)
    .map((figure) => ({
      figure,
      age: year - figure.birthYear,
      inPeak: year >= figure.peakStartYear && year <= figure.peakEndYear,
    }))
    .sort((a, b) => {
      if (a.inPeak !== b.inPeak) return a.inPeak ? -1 : 1;
      return b.age - a.age;
    });

  const nearbyEvents = slice.events
    .filter((ev) => {
      if (!includeWorld && worldLaneIds.has(ev.laneId)) return false;
      return Math.abs(ev.year - year) <= 2;
    })
    .sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year));

  return { year, activeRegimes, livingFigures, nearbyEvents };
}

export interface ContemporaryOverlap {
  figure: Figure;
  overlapStart: number;
  overlapEnd: number;
  overlapYears: number;
  peakOverlap: boolean;
}

export function findContemporaries(
  slice: SliceData,
  target: Figure
): ContemporaryOverlap[] {
  const results: ContemporaryOverlap[] = [];

  for (const other of slice.figures) {
    if (other.id === target.id) continue;
    const overlapStart = Math.max(target.birthYear, other.birthYear);
    const overlapEnd = Math.min(target.deathYear, other.deathYear);
    const overlapYears = overlapEnd - overlapStart;
    if (overlapYears <= 0) continue;

    const peakOverlap =
      Math.min(target.peakEndYear, other.peakEndYear) >=
      Math.max(target.peakStartYear, other.peakStartYear);

    results.push({
      figure: other,
      overlapStart,
      overlapEnd,
      overlapYears,
      peakOverlap,
    });
  }

  return results.sort((a, b) => {
    if (a.peakOverlap !== b.peakOverlap) return a.peakOverlap ? -1 : 1;
    return b.overlapYears - a.overlapYears;
  });
}

export interface CausalNeighborhood {
  upstream: { edge: CausalEdge; event: TimelineEvent }[];
  downstream: { edge: CausalEdge; event: TimelineEvent }[];
  parallels: { edge: CausalEdge; event: TimelineEvent }[];
}

export function getCausalNeighborhood(
  slice: SliceData,
  eventId: string
): CausalNeighborhood {
  const eventMap = new Map(slice.events.map((e) => [e.id, e]));
  const upstream: CausalNeighborhood['upstream'] = [];
  const downstream: CausalNeighborhood['downstream'] = [];
  const parallels: CausalNeighborhood['parallels'] = [];

  for (const edge of slice.causalEdges) {
    if (edge.kind === 'parallels') {
      if (edge.fromEventId === eventId) {
        const ev = eventMap.get(edge.toEventId);
        if (ev) parallels.push({ edge, event: ev });
      } else if (edge.toEventId === eventId) {
        const ev = eventMap.get(edge.fromEventId);
        if (ev) parallels.push({ edge, event: ev });
      }
      continue;
    }

    if (edge.toEventId === eventId) {
      const ev = eventMap.get(edge.fromEventId);
      if (ev) upstream.push({ edge, event: ev });
    }
    if (edge.fromEventId === eventId) {
      const ev = eventMap.get(edge.toEventId);
      if (ev) downstream.push({ edge, event: ev });
    }
  }

  return { upstream, downstream, parallels };
}

export type SelectionTarget =
  | { type: 'overview' }
  | { type: 'regime'; id: string }
  | { type: 'figure'; id: string }
  | { type: 'event'; id: string };

export interface SearchHit {
  id: string;
  category: 'regime' | 'figure' | 'event' | 'question' | 'anchor';
  title: string;
  subtitle: string;
  year?: number;
  target?: SelectionTarget;
  questionKey?: QuestionKey;
}

export function searchAll(
  slice: SliceData,
  macro: MacroData,
  meta: MetaData,
  query: string,
  lang: Lang
): SearchHit[] {
  const q = query.trim().toLowerCase();
  const hits: SearchHit[] = [];

  const matches = (...fields: (string | number | undefined)[]) => {
    if (!q) return true;
    return fields.some((f) => String(f ?? '').toLowerCase().includes(q));
  };

  for (const r of slice.regimes) {
    if (
      matches(
        r.name.zh,
        r.name.en,
        r.founder.zh,
        r.founder.en,
        r.tagline.zh,
        r.tagline.en,
        r.startYear,
        r.endYear
      )
    ) {
      hits.push({
        id: `regime:${r.id}`,
        category: 'regime',
        title: r.name[lang],
        subtitle: `${r.startYear}–${r.endYear} · ${r.tagline[lang]}`,
        year: r.startYear,
        target: { type: 'regime', id: r.id },
      });
    }
  }

  for (const f of slice.figures) {
    if (
      matches(
        f.name.zh,
        f.name.en,
        f.courtesyOrTitle.zh,
        f.courtesyOrTitle.en,
        f.oneLiner.zh,
        f.oneLiner.en,
        f.birthYear,
        f.deathYear
      )
    ) {
      hits.push({
        id: `figure:${f.id}`,
        category: 'figure',
        title: `${f.name[lang]} (${f.birthYear}–${f.deathYear})`,
        subtitle: f.courtesyOrTitle[lang],
        year: f.peakStartYear,
        target: { type: 'figure', id: f.id },
      });
    }
  }

  for (const ev of slice.events) {
    if (
      matches(
        ev.title.zh,
        ev.title.en,
        ev.summary.zh,
        ev.summary.en,
        ev.year
      )
    ) {
      hits.push({
        id: `event:${ev.id}`,
        category: 'event',
        title: `${ev.year} · ${ev.title[lang]}`,
        subtitle: ev.summary[lang],
        year: ev.year,
        target: { type: 'event', id: ev.id },
      });
    }
  }

  for (const qDef of meta.questions) {
    if (
      matches(
        qDef.glyph.zh,
        qDef.glyph.en,
        qDef.name.zh,
        qDef.name.en,
        qDef.systemAnalogy.zh,
        qDef.systemAnalogy.en
      )
    ) {
      hits.push({
        id: `question:${qDef.key}`,
        category: 'question',
        title: `[${qDef.glyph[lang]}] ${qDef.name[lang]}`,
        subtitle: qDef.corePrompt[lang],
        questionKey: qDef.key,
      });
    }
  }

  if (q) {
    for (const a of macro.chinaAnchors) {
      if (matches(a.title.zh, a.title.en, a.significance.zh, a.significance.en, a.year)) {
        hits.push({
          id: `anchor:cn:${a.year}`,
          category: 'anchor',
          title: `${a.year < 0 ? `${Math.abs(a.year)} BCE` : a.year} · ${a.title[lang]}`,
          subtitle: a.significance[lang],
          year: a.year,
        });
      }
    }
  }

  return hits.slice(0, 24);
}
