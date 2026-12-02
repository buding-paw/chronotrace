import type { EpistemicKind, Lang, LocalizedText, QuestionStatus } from '@/schema/history';

export function t(text: LocalizedText, lang: Lang): string {
  return text[lang];
}

export function formatYear(year: number, lang: Lang): string {
  if (year < 0) {
    const abs = Math.abs(year);
    return lang === 'zh' ? `前 ${abs}` : `${abs} BCE`;
  }
  return lang === 'zh' ? `${year}年` : `${year} CE`;
}

export function formatYearShort(year: number): string {
  if (year < 0) return `${Math.abs(year)} BCE`;
  return `${year}`;
}

export function formatSpan(start: number, end: number, lang: Lang): string {
  const dur = Math.max(1, end - start);
  const range =
    start < 0 || end < 0
      ? `${formatYear(start, lang)} – ${formatYear(end, lang)}`
      : `${start}–${end}`;
  return lang === 'zh' ? `${range}（${dur}年）` : `${range} (${dur}y)`;
}

export const UI_COPY = {
  brandSubtitle: { zh: '历史系统追踪器', en: 'History Systems Trace' },
  tabs: {
    timeline: { zh: '并行追踪', en: 'Trace Timeline' },
    matrix: { zh: '七道题矩阵', en: '7Q Matrix' },
    macro: { zh: '4000年骨架', en: '4000Y Macro' },
  },
  searchPlaceholder: {
    zh: '搜索朝代、人物、事件、七道题...',
    en: 'Search regimes, figures, events, 7Q...',
  },
  searchButton: { zh: '命令搜索', en: 'Command' },
  protocolButton: { zh: 'AI 构建协议', en: 'AI Protocol' },
  filterAll: { zh: '全部问题', en: 'All 7Q' },
  worldTrack: { zh: '世界对照轨', en: 'World Track' },
  causalOverlay: { zh: '因果连线', en: 'Causal Graph' },
  lifespanSection: { zh: '人物生命甘特条', en: 'CHARACTER LIFESPAN GANTT' },
  regimeSection: { zh: '并行政权轨', en: 'PARALLEL REGIME SWIMLANES' },
  eventSection: { zh: '关键拐点与因果边', en: 'INFLECTION EVENTS & CAUSAL EDGES' },
  timeProbeTitle: { zh: '时间探针', en: 'TIME PROBE' },
  timeProbeHint: {
    zh: '移动鼠标探测任意年份的并发政权与人物年龄',
    en: 'Hover timeline to probe active regimes & character ages at any year',
  },
  zoomFit: { zh: '重置视图', en: 'Reset' },
  zoomIn: { zh: '放大', en: 'Zoom In' },
  zoomOut: { zh: '缩小', en: 'Zoom Out' },
  inspectorOverview: { zh: '切片总览', en: 'SLICE TELEMETRY' },
  inspectorRegime: { zh: '政权透视', en: 'REGIME INSPECTOR' },
  inspectorFigure: { zh: '人物透视', en: 'FIGURE INSPECTOR' },
  inspectorEvent: { zh: '事件透视', en: 'EVENT INSPECTOR' },
  systemArchetype: { zh: '系统架构诊断', en: 'SYSTEM ARCHETYPE' },
  sevenQuestions: { zh: '七道题答卷', en: '7-QUESTIONS DIAGNOSTIC' },
  claimsSection: { zh: '证据与分层评注', en: 'EPISTEMIC LOG' },
  decisionsSection: { zh: '局势约束与关键抉择', en: 'CONSTRAINTS & TRADE-OFFS' },
  historiographyBias: { zh: '史料滤镜与争议提醒', en: 'HISTORIOGRAPHY & SOURCE BIAS' },
  contemporaries: { zh: '同时代交汇人物', en: 'CONTEMPORARY OVERLAPS' },
  upstreamCauses: { zh: '上游诱因', en: 'UPSTREAM CAUSES' },
  downstreamEffects: { zh: '下游后果', en: 'DOWNSTREAM CONSEQUENCES' },
  parallelLinks: { zh: '同期对照', en: 'PARALLEL SYNC' },
  relatedFigures: { zh: '关联人物', en: 'KEY ACTORS' },
  capitalLabel: { zh: '都城', en: 'CAPITAL' },
  founderLabel: { zh: '建立者', en: 'FOUNDER' },
  lifespanLabel: { zh: '生卒', en: 'LIFESPAN' },
  peakLabel: { zh: '核心活跃期', en: 'PEAK WINDOW' },
  constraintLabel: { zh: '约束', en: 'CONSTRAINT' },
  choiceLabel: { zh: '抉择', en: 'DECISION' },
  tradeoffLabel: { zh: '代价 / 后果', en: 'TRADE-OFF' },
  ageSuffix: { zh: '岁', en: 'y/o' },
  activeAtYear: { zh: '并发政权', en: 'Active Regimes' },
  aliveAtYear: { zh: '在世关键人物', en: 'Living Actors' },
  eventsNearYear: { zh: '前后事件', en: 'Nearby Events' },
  quickJumps: { zh: '高信号入口', en: 'HIGH-SIGNAL ENTRY POINTS' },
  deathChainTitle: { zh: '核心死亡链', en: 'PRIMARY FAILURE CHAIN' },
  sliceThesis: { zh: '本切片核心命题', en: 'SLICE THESIS' },
  allActorsCount: { zh: '人物', en: 'Figures' },
  allRegimesCount: { zh: '政权', en: 'Regimes' },
  allEventsCount: { zh: '事件', en: 'Events' },
  allEdgesCount: { zh: '因果边', en: 'Causal Edges' },
  close: { zh: '关闭', en: 'Close' },
  clearSelection: { zh: '返回总览', en: 'Overview' },
  sortByYear: { zh: '按年代', en: 'By Year' },
  sortByLane: { zh: '按阵营', en: 'By Faction' },
  onlyBennoHighlight: { zh: '高亮个人笔记', en: 'Benno Notes' },
  onlyDisputedHighlight: { zh: '高亮争议史料', en: 'Disputed' },
  noResults: { zh: '未找到匹配节点', en: 'No matching nodes found' },
  enterSlice: { zh: '进入切片追踪', en: 'Open Live Slice' },
  plannedSlice: { zh: '待学习解锁', en: 'Queued · Learn-in-Public' },
  nextSlice: { zh: '下一站计划', en: 'Next Up' },
  liveSlice: { zh: '已上线切片', en: 'LIVE SLICE' },
  macroTitle: {
    zh: '4000 年历史骨架：16 中国锚点 × 11 世界对齐锚点',
    en: '4,000-Year Macro Index: 16 Chinese Anchors × 11 World Sync Anchors',
  },
  macroSubtitle: {
    zh: '先建索引与 Schema，细节按好奇心逐片按需加载（Learn-in-Public）',
    en: 'Build the index & schema first; load deep slices on demand as curiosity drives learning',
  },
  matrixTitle: {
    zh: '七道题横向系统对照（名 · 钱 · 兵 · 地 · 人 · 传 · 外）',
    en: '7-Questions Cross-System Matrix (Legitimacy · Fiscal · Military · Center-Local · Talent · Succession · External)',
  },
  matrixSubtitle: {
    zh: '把政权视作不同约束下的分布式系统架构，对比五代、北宋初、辽与十世纪欧洲如何作答同一套考卷',
    en: 'Comparing how Five Dynasties warlords, Early Northern Song, Liao, and 10th-c. Europe solved the exact same 7 governance problems',
  },
} as const;

export const EPISTEMIC_META: Record<
  EpistemicKind,
  { badge: LocalizedText; colorClass: string; dotClass: string }
> = {
  fact: {
    badge: { zh: '史实', en: 'FACT' },
    colorClass: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30',
    dotClass: 'bg-emerald-400',
  },
  interp: {
    badge: { zh: '主流解释', en: 'INTERP' },
    colorClass: 'bg-sky-500/12 text-sky-300 border-sky-500/30',
    dotClass: 'bg-sky-400',
  },
  disputed: {
    badge: { zh: '争议/史料偏差', en: 'DISPUTED' },
    colorClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    dotClass: 'bg-amber-400',
  },
  benno: {
    badge: { zh: 'Benno 笔记', en: 'BENNO NOTE' },
    colorClass: 'bg-violet-500/15 text-violet-300 border-violet-500/40',
    dotClass: 'bg-violet-400',
  },
};

export const STATUS_META: Record<
  QuestionStatus,
  { label: LocalizedText; badgeClass: string }
> = {
  stable: {
    label: { zh: '稳态', en: 'STABLE' },
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  reformed: {
    label: { zh: '重构', en: 'REFORMED' },
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  },
  tension: {
    label: { zh: '张力', en: 'TENSION' },
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  asymmetric: {
    label: { zh: '失衡', en: 'ASYMMETRIC' },
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/35',
  },
  critical: {
    label: { zh: '高危', en: 'CRITICAL' },
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
  },
};
