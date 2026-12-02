import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Cpu,
  GitBranch,
  History,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { EpistemicClaimCard } from '@/components/EpistemicClaimCard';
import { STATUS_META, UI_COPY, formatSpan, formatYear, t } from '@/lib/i18n';
import {
  findContemporaries,
  getCausalNeighborhood,
  type SelectionTarget,
} from '@/lib/timeline';
import type { Lang, MetaData, QuestionKey, SliceData } from '@/schema/history';

interface InspectorDrawerProps {
  slice: SliceData;
  meta: MetaData;
  lang: Lang;
  selection: SelectionTarget;
  onSelect: (target: SelectionTarget) => void;
  onFilterQuestion: (q: QuestionKey | null) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function InspectorDrawer({
  slice,
  meta,
  lang,
  selection,
  onSelect,
  onFilterQuestion,
  mobileOpen = false,
  onCloseMobile,
}: InspectorDrawerProps) {
  const questionMap = new Map(meta.questions.map((q) => [q.key, q]));
  const laneMap = new Map(slice.lanes.map((l) => [l.id, l]));
  const regimeMap = new Map(slice.regimes.map((r) => [r.id, r]));
  const figureMap = new Map(slice.figures.map((f) => [f.id, f]));

  const renderOverview = () => {
    const quickJumps: { label: string; sub: string; target: SelectionTarget }[] = [
      {
        label: lang === 'zh' ? '赵匡胤 · 宋太祖' : 'Zhao Kuangyin',
        sub: lang === 'zh' ? '七道题高分架构师 + 12-01 笔记' : '7Q deep dive + Benno note',
        target: { type: 'figure', id: 'zhao-kuangyin' },
      },
      {
        label: lang === 'zh' ? '961 杯酒释兵权' : '961 Cup of Wine',
        sub: lang === 'zh' ? '根除五代兵变的权限隔离补丁' : 'Anti-coup isolation patch',
        target: { type: 'event', id: 'ev-961-cup-of-wine' },
      },
      {
        label: lang === 'zh' ? '孟昶 · 后蜀后主' : 'Meng Chang (Later Shu)',
        sub: lang === 'zh' ? '胜者修史滤镜与史料偏差样本' : 'Victor-bias historiography case',
        target: { type: 'figure', id: 'meng-chang' },
      },
      {
        label: lang === 'zh' ? '962 奥托一世 · 神罗' : '962 Otto I · HRE',
        sub: lang === 'zh' ? '同期中西分叉：单 CA vs 双 CA' : 'East-West institutional fork',
        target: { type: 'event', id: 'ev-962-otto-hre' },
      },
      {
        label: lang === 'zh' ? '1004 澶渊之盟' : '1004 Chanyuan Treaty',
        sub: lang === 'zh' ? '百年南北均势与 Benno 评注' : 'Century parity + Benno note',
        target: { type: 'event', id: 'ev-1004-chanyuan' },
      },
      {
        label: lang === 'zh' ? '冯道 · 五朝十一帝' : 'Feng Dao',
        sub: lang === 'zh' ? '宋人重塑忠君伦理的舆论反转' : 'Classic narrative reversal',
        target: { type: 'figure', id: 'feng-dao' },
      },
    ];

    return (
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-mono text-[11px] text-cyan-300">
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30">
              {slice.code}
            </span>
            <span>
              {slice.startYear}–{slice.endYear} CE
            </span>
          </div>
          <h2 className="text-base font-semibold text-slate-100">{t(slice.title, lang)}</h2>
          <p className="text-xs text-slate-400 leading-relaxed">{t(slice.subtitle, lang)}</p>
        </div>

        {/* Telemetry Metrics */}
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { n: slice.regimes.length, label: t(UI_COPY.allRegimesCount, lang) },
            { n: slice.figures.length, label: t(UI_COPY.allActorsCount, lang) },
            { n: slice.events.length, label: t(UI_COPY.allEventsCount, lang) },
            { n: slice.causalEdges.length, label: t(UI_COPY.allEdgesCount, lang) },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-md bg-[#11161F] border border-white/[0.07] px-2 py-2 text-center"
            >
              <div className="font-mono text-base font-semibold text-cyan-300">{stat.n}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Thesis */}
        <div className="rounded-lg bg-[#11161F] border border-white/[0.08] p-3 space-y-1.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            {t(UI_COPY.sliceThesis, lang)}
          </div>
          <p className="text-[13px] leading-relaxed text-slate-200">{t(slice.thesis, lang)}</p>
        </div>

        {/* Death Chain */}
        <div className="rounded-lg bg-rose-500/[0.06] border border-rose-500/25 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-rose-300">
            <GitBranch className="w-3.5 h-3.5" />
            {t(UI_COPY.deathChainTitle, lang)}
          </div>
          <p className="font-mono text-[11px] leading-relaxed text-rose-100/90">
            {t(slice.deathChain, lang)}
          </p>
        </div>

        {/* Benno Overview Note */}
        <EpistemicClaimCard claim={slice.bennoOverview} lang={lang} />

        {/* Quick Jumps */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            {t(UI_COPY.quickJumps, lang)}
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {quickJumps.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onSelect(item.target)}
                className="w-full text-left px-3 py-2 rounded-lg bg-[#11161F] hover:bg-[#171E2A] border border-white/[0.07] hover:border-cyan-400/35 transition-colors group flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-100 group-hover:text-cyan-200 truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{item.sub}</div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderRegime = (id: string) => {
    const regime = regimeMap.get(id);
    if (!regime) return renderOverview();
    const lane = laneMap.get(regime.laneId);
    const accent = regime.accent ?? lane?.accent ?? '#38BDF8';

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border"
              style={{
                backgroundColor: `${accent}1A`,
                borderColor: `${accent}55`,
                color: accent,
              }}
            >
              {lane?.shortCode} · {lane ? t(lane.name, lang) : ''}
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {formatSpan(regime.startYear, regime.endYear, lang)}
            </span>
          </div>
          <h2 className="text-lg font-semibold text-slate-50">{t(regime.name, lang)}</h2>
          <p className="text-xs text-slate-300 leading-relaxed">{t(regime.tagline, lang)}</p>
        </div>

        {/* Metadata strip */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-md bg-[#11161F] border border-white/[0.07] p-2.5">
            <div className="font-mono text-[10px] text-slate-500">
              {t(UI_COPY.capitalLabel, lang)}
            </div>
            <div className="text-xs text-slate-200 mt-0.5">{t(regime.capital, lang)}</div>
          </div>
          <div className="rounded-md bg-[#11161F] border border-white/[0.07] p-2.5">
            <div className="font-mono text-[10px] text-slate-500">
              {t(UI_COPY.founderLabel, lang)}
            </div>
            <div className="text-xs text-slate-200 mt-0.5">{t(regime.founder, lang)}</div>
          </div>
        </div>

        {/* System Archetype */}
        <div className="rounded-lg bg-cyan-500/[0.07] border border-cyan-500/25 p-3 space-y-1">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
            <Cpu className="w-3.5 h-3.5" />
            {t(UI_COPY.systemArchetype, lang)}
          </div>
          <div className="font-mono text-xs text-cyan-100">{t(regime.systemArchetype, lang)}</div>
        </div>

        {/* 7-Questions Assessments */}
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            {t(UI_COPY.sevenQuestions, lang)}
          </div>
          <div className="space-y-2">
            {regime.questions.map((qa) => {
              const qDef = questionMap.get(qa.question);
              const statusMeta = STATUS_META[qa.status];
              return (
                <div
                  key={qa.question}
                  className="rounded-lg bg-[#11161F] border border-white/[0.07] p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onFilterQuestion(qa.question)}
                      className="flex items-center gap-1.5 hover:underline"
                    >
                      <span
                        className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: `${qDef?.accent ?? '#38BDF8'}22`,
                          color: qDef?.accent ?? '#38BDF8',
                        }}
                      >
                        {qDef ? t(qDef.glyph, lang) : qa.question}
                      </span>
                      <span className="text-xs font-medium text-slate-100">
                        {qDef ? t(qDef.name, lang) : qa.question}
                      </span>
                    </button>
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${statusMeta.badgeClass}`}
                    >
                      {t(statusMeta.label, lang)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{t(qa.summary, lang)}</p>
                  {qa.analogy && (
                    <div className="text-[11px] font-mono text-cyan-300/90 bg-cyan-950/30 border border-cyan-500/20 rounded px-2 py-1.5">
                      SYS:// {t(qa.analogy, lang)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Related Figures */}
        {regime.figureIds.length > 0 && (
          <div className="space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              {t(UI_COPY.relatedFigures, lang)}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {regime.figureIds.map((fid) => {
                const fig = figureMap.get(fid);
                if (!fig) return null;
                return (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => onSelect({ type: 'figure', id: fid })}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#131924] hover:bg-[#1A2332] border border-white/[0.09] text-xs text-slate-200 transition-colors"
                  >
                    <User className="w-3 h-3 text-cyan-300" />
                    <span>{t(fig.name, lang)}</span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {fig.birthYear}–{fig.deathYear}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Epistemic Claims */}
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            {t(UI_COPY.claimsSection, lang)}
          </div>
          <div className="space-y-2">
            {regime.claims.map((claim, idx) => (
              <EpistemicClaimCard key={idx} claim={claim} lang={lang} />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderFigure = (id: string) => {
    const figure = figureMap.get(id);
    if (!figure) return renderOverview();
    const lane = laneMap.get(figure.laneId);
    const accent = lane?.accent ?? '#38BDF8';
    const contemporaries = findContemporaries(slice, figure).slice(0, 6);

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border"
              style={{
                backgroundColor: `${accent}1A`,
                borderColor: `${accent}55`,
                color: accent,
              }}
            >
              {lane?.shortCode} · {lane ? t(lane.name, lang) : ''}
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {figure.birthApproximate ? '~' : ''}
              {figure.birthYear}–{figure.deathYear} ({figure.deathYear - figure.birthYear}y)
            </span>
          </div>
          <h2 className="text-lg font-semibold text-slate-50">{t(figure.name, lang)}</h2>
          <div className="text-xs font-mono text-cyan-300">{t(figure.courtesyOrTitle, lang)}</div>
          <p className="text-xs text-slate-300 leading-relaxed">{t(figure.oneLiner, lang)}</p>
        </div>

        {/* Peak & Question Tags */}
        <div className="rounded-lg bg-[#11161F] border border-white/[0.07] p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-[10px] text-slate-500">
              {t(UI_COPY.peakLabel, lang)}
            </span>
            <span className="font-mono text-cyan-300">
              {figure.peakStartYear}–{figure.peakEndYear} CE
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/[0.05]">
            {figure.questionTags.map((qKey) => {
              const qDef = questionMap.get(qKey);
              return (
                <button
                  key={qKey}
                  type="button"
                  onClick={() => onFilterQuestion(qKey)}
                  className="font-mono text-[10px] px-1.5 py-0.5 rounded border hover:brightness-125 transition"
                  style={{
                    backgroundColor: `${qDef?.accent ?? '#38BDF8'}18`,
                    borderColor: `${qDef?.accent ?? '#38BDF8'}45`,
                    color: qDef?.accent ?? '#38BDF8',
                  }}
                >
                  {qDef ? `${t(qDef.glyph, lang)} · ${t(qDef.name, lang)}` : qKey}
                </button>
              );
            })}
          </div>
        </div>

        {/* Historiography Bias Warning */}
        {figure.historiographyWarning && (
          <div className="rounded-lg bg-amber-500/[0.09] border border-amber-400/35 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              {t(UI_COPY.historiographyBias, lang)}
            </div>
            <p className="text-xs leading-relaxed text-amber-100/90">
              {t(figure.historiographyWarning, lang)}
            </p>
          </div>
        )}

        {/* Constraints & Trade-offs */}
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            {t(UI_COPY.decisionsSection, lang)}
          </div>
          <div className="space-y-2.5">
            {figure.decisions.map((dec, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-[#11161F] border border-white/[0.08] p-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold text-cyan-300 px-1.5 py-0.5 rounded bg-cyan-500/12 border border-cyan-500/25">
                    {dec.year}
                  </span>
                  <h3 className="text-xs font-semibold text-slate-100">{t(dec.title, lang)}</h3>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div>
                    <span className="font-mono text-[10px] text-slate-500 mr-1.5">
                      [{t(UI_COPY.constraintLabel, lang)}]
                    </span>
                    <span className="text-slate-300">{t(dec.constraint, lang)}</span>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-cyan-400 mr-1.5">
                      [{t(UI_COPY.choiceLabel, lang)}]
                    </span>
                    <span className="text-slate-200">{t(dec.choice, lang)}</span>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-amber-400 mr-1.5">
                      [{t(UI_COPY.tradeoffLabel, lang)}]
                    </span>
                    <span className="text-slate-300">{t(dec.tradeoff, lang)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Epistemic Claims */}
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            {t(UI_COPY.claimsSection, lang)}
          </div>
          <div className="space-y-2">
            {figure.claims.map((claim, idx) => (
              <EpistemicClaimCard key={idx} claim={claim} lang={lang} />
            ))}
          </div>
        </div>

        {/* Contemporaries */}
        {contemporaries.length > 0 && (
          <div className="space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              {t(UI_COPY.contemporaries, lang)}
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {contemporaries.map((c) => {
                const cLane = laneMap.get(c.figure.laneId);
                return (
                  <button
                    key={c.figure.id}
                    type="button"
                    onClick={() => onSelect({ type: 'figure', id: c.figure.id })}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-[#11161F] hover:bg-[#18202D] border border-white/[0.07] text-left transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: cLane?.accent ?? '#38BDF8' }}
                      />
                      <span className="text-xs text-slate-200 font-medium truncate">
                        {t(c.figure.name, lang)}
                      </span>
                      {c.peakOverlap && (
                        <span className="font-mono text-[9px] px-1 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30">
                          PEAK SYNC
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-slate-500 shrink-0">
                      {c.overlapStart}–{c.overlapEnd} ({c.overlapYears}y)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderEvent = (id: string) => {
    const ev = slice.events.find((e) => e.id === id);
    if (!ev) return renderOverview();
    const lane = laneMap.get(ev.laneId);
    const accent = lane?.accent ?? '#38BDF8';
    const neighborhood = getCausalNeighborhood(slice, ev.id);

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-400/35">
              {ev.yearLabel ? t(ev.yearLabel, lang) : formatYear(ev.year, lang)}
            </span>
            <span
              className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border"
              style={{
                backgroundColor: `${accent}1A`,
                borderColor: `${accent}55`,
                color: accent,
              }}
            >
              {lane?.shortCode} · {lane ? t(lane.name, lang) : ''}
            </span>
          </div>
          <h2 className="text-lg font-semibold text-slate-50">{t(ev.title, lang)}</h2>
          <p className="text-xs text-slate-300 leading-relaxed">{t(ev.summary, lang)}</p>
        </div>

        {/* Question tags */}
        <div className="flex flex-wrap gap-1.5">
          {ev.questionTags.map((qKey) => {
            const qDef = questionMap.get(qKey);
            return (
              <button
                key={qKey}
                type="button"
                onClick={() => onFilterQuestion(qKey)}
                className="font-mono text-[10px] px-1.5 py-0.5 rounded border"
                style={{
                  backgroundColor: `${qDef?.accent ?? '#38BDF8'}18`,
                  borderColor: `${qDef?.accent ?? '#38BDF8'}45`,
                  color: qDef?.accent ?? '#38BDF8',
                }}
              >
                {qDef ? `${t(qDef.glyph, lang)} · ${t(qDef.name, lang)}` : qKey}
              </button>
            );
          })}
        </div>

        {/* Causal Links */}
        {neighborhood.upstream.length > 0 && (
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" />
              {t(UI_COPY.upstreamCauses, lang)}
            </div>
            {neighborhood.upstream.map(({ edge, event }) => (
              <button
                key={edge.id}
                type="button"
                onClick={() => onSelect({ type: 'event', id: event.id })}
                className="w-full text-left p-2.5 rounded-lg bg-[#11161F] hover:bg-[#171F2C] border border-white/[0.08] space-y-1 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-100">
                    {event.year} · {t(event.shortTitle, lang)}
                  </span>
                  <span className="font-mono text-[10px] text-amber-400 uppercase">{edge.kind}</span>
                </div>
                <p className="text-[11px] text-slate-400">{t(edge.label, lang)}</p>
              </button>
            ))}
          </div>
        )}

        {neighborhood.downstream.length > 0 && (
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-teal-300 flex items-center gap-1">
              <ArrowRight className="w-3 h-3" />
              {t(UI_COPY.downstreamEffects, lang)}
            </div>
            {neighborhood.downstream.map(({ edge, event }) => (
              <button
                key={edge.id}
                type="button"
                onClick={() => onSelect({ type: 'event', id: event.id })}
                className="w-full text-left p-2.5 rounded-lg bg-[#11161F] hover:bg-[#171F2C] border border-white/[0.08] space-y-1 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-100">
                    {event.year} · {t(event.shortTitle, lang)}
                  </span>
                  <span className="font-mono text-[10px] text-teal-400 uppercase">{edge.kind}</span>
                </div>
                <p className="text-[11px] text-slate-400">{t(edge.label, lang)}</p>
              </button>
            ))}
          </div>
        )}

        {neighborhood.parallels.length > 0 && (
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-sky-300 flex items-center gap-1">
              <History className="w-3 h-3" />
              {t(UI_COPY.parallelLinks, lang)}
            </div>
            {neighborhood.parallels.map(({ edge, event }) => (
              <button
                key={edge.id}
                type="button"
                onClick={() => onSelect({ type: 'event', id: event.id })}
                className="w-full text-left p-2.5 rounded-lg bg-sky-500/[0.07] hover:bg-sky-500/[0.12] border border-sky-400/25 space-y-1 transition-colors"
              >
                <div className="text-xs font-medium text-sky-100">
                  {event.year} · {t(event.title, lang)}
                </div>
                <p className="text-[11px] text-sky-200/80">{t(edge.label, lang)}</p>
              </button>
            ))}
          </div>
        )}

        {/* Actors */}
        {ev.figureIds.length > 0 && (
          <div className="space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              {t(UI_COPY.relatedFigures, lang)}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ev.figureIds.map((fid) => {
                const fig = figureMap.get(fid);
                if (!fig) return null;
                return (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => onSelect({ type: 'figure', id: fid })}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#131924] hover:bg-[#1A2332] border border-white/[0.09] text-xs text-slate-200"
                  >
                    <User className="w-3 h-3 text-cyan-300" />
                    {t(fig.name, lang)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Epistemic Claims */}
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            {t(UI_COPY.claimsSection, lang)}
          </div>
          <div className="space-y-2">
            {ev.claims.map((claim, idx) => (
              <EpistemicClaimCard key={idx} claim={claim} lang={lang} />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const headerLabel =
    selection.type === 'overview'
      ? t(UI_COPY.inspectorOverview, lang)
      : selection.type === 'regime'
        ? t(UI_COPY.inspectorRegime, lang)
        : selection.type === 'figure'
          ? t(UI_COPY.inspectorFigure, lang)
          : t(UI_COPY.inspectorEvent, lang);

  return (
    <aside
      className={`${
        mobileOpen
          ? 'fixed inset-y-0 right-0 z-40 w-[90vw] max-w-[420px] shadow-2xl'
          : 'hidden lg:flex lg:w-[390px] xl:w-[430px] shrink-0'
      } flex flex-col border-l border-white/[0.08] bg-[#0C1016] h-full overflow-hidden`}
    >
      {/* Inspector Header */}
      <div className="h-10 shrink-0 px-4 border-b border-white/[0.07] flex items-center justify-between bg-[#0E131B]">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-300">
            {headerLabel}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {selection.type !== 'overview' && (
            <button
              type="button"
              onClick={() => onSelect({ type: 'overview' })}
              className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 transition-colors"
            >
              {t(UI_COPY.clearSelection, lang)}
            </button>
          )}
          {mobileOpen && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1 rounded hover:bg-white/[0.08] text-slate-400"
              aria-label="Close Inspector"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {selection.type === 'overview' && renderOverview()}
        {selection.type === 'regime' && renderRegime(selection.id)}
        {selection.type === 'figure' && renderFigure(selection.id)}
        {selection.type === 'event' && renderEvent(selection.id)}
      </div>
    </aside>
  );
}
