import { useState } from 'react';
import { Cpu } from 'lucide-react';
import { STATUS_META, UI_COPY, t } from '@/lib/i18n';
import type { Lang, MetaData, QuestionKey, SliceData } from '@/schema/history';

interface MatrixViewProps {
  slice: SliceData;
  meta: MetaData;
  lang: Lang;
  onJumpToTimelineWithQuestion: (q: QuestionKey) => void;
}

export function MatrixView({
  slice,
  meta,
  lang,
  onJumpToTimelineWithQuestion,
}: MatrixViewProps) {
  const [showSystemLayer, setShowSystemLayer] = useState(true);

  return (
    <div className="flex-1 overflow-y-auto bg-[#090B0E] bg-telemetry-grid p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="space-y-1">
            <div className="font-mono text-[11px] text-cyan-300 uppercase tracking-wider">
              {slice.code} · CROSS-SYSTEM DIAGNOSTIC
            </div>
            <h1 className="text-lg sm:text-xl font-semibold text-slate-100">
              {t(UI_COPY.matrixTitle, lang)}
            </h1>
            <p className="text-xs text-slate-400 max-w-3xl">{t(UI_COPY.matrixSubtitle, lang)}</p>
          </div>

          <button
            type="button"
            onClick={() => setShowSystemLayer((v) => !v)}
            className={`self-start sm:self-auto inline-flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded-md border transition-colors ${
              showSystemLayer
                ? 'bg-cyan-500/15 text-cyan-200 border-cyan-400/40'
                : 'bg-[#121720] text-slate-400 border-white/[0.09]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>
              {lang === 'zh' ? '系统架构类比层' : 'Systems Analogy Layer'}:{' '}
              {showSystemLayer ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {/* Comparison Grid */}
        <div className="overflow-x-auto rounded-xl border border-white/[0.09] bg-[#0C1016]">
          <table className="w-full min-w-[960px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.09] bg-[#10151E]">
                <th className="w-[210px] p-3.5 font-mono text-[11px] uppercase tracking-wider text-slate-400 border-r border-white/[0.07]">
                  {lang === 'zh' ? '七道题维度' : 'GOVERNANCE AXIS'}
                </th>
                {slice.matrixColumns.map((col) => (
                  <th
                    key={col.id}
                    className="p-3.5 border-r last:border-r-0 border-white/[0.07] align-top"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: col.accent }}
                      />
                      <span className="text-xs font-semibold text-slate-100">
                        {t(col.title, lang)}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-slate-400 mt-1 pl-4">
                      {t(col.subtitle, lang)}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {meta.questions.map((qDef) => (
                <tr
                  key={qDef.key}
                  className="border-b last:border-b-0 border-white/[0.07] hover:bg-white/[0.015] transition-colors"
                >
                  {/* Row Label */}
                  <td className="p-3.5 border-r border-white/[0.07] align-top bg-[#0D1219]">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onJumpToTimelineWithQuestion(qDef.key)}
                        className="inline-flex items-center gap-1.5 group text-left"
                        title={
                          lang === 'zh'
                            ? '点击跳转到时间轴按此问题高亮'
                            : 'Click to filter Trace Timeline by this question'
                        }
                      >
                        <span
                          className="font-mono text-xs font-bold px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: `${qDef.accent}22`,
                            color: qDef.accent,
                          }}
                        >
                          {t(qDef.glyph, lang)}
                        </span>
                        <span className="text-xs font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors">
                          {t(qDef.name, lang)}
                        </span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                      {t(qDef.corePrompt, lang)}
                    </p>
                    {showSystemLayer && (
                      <div className="mt-2 font-mono text-[10px] text-cyan-300/85 bg-cyan-950/30 border border-cyan-500/20 rounded px-2 py-1.5 leading-relaxed">
                        {t(qDef.systemAnalogy, lang)}
                      </div>
                    )}
                  </td>

                  {/* System Cells */}
                  {slice.matrixColumns.map((col) => {
                    const cell = col.assessments[qDef.key];
                    const statusMeta = STATUS_META[cell.status];
                    return (
                      <td
                        key={col.id}
                        className="p-3.5 border-r last:border-r-0 border-white/[0.07] align-top space-y-2"
                      >
                        <span
                          className={`inline-block font-mono text-[9px] font-semibold px-1.5 py-0.5 rounded border ${statusMeta.badgeClass}`}
                        >
                          {t(statusMeta.label, lang)}
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed">
                          {t(cell.answer, lang)}
                        </p>
                        {showSystemLayer && (
                          <div className="font-mono text-[10px] text-slate-400 border-l-2 border-cyan-500/35 pl-2 leading-relaxed">
                            {t(cell.systemNote, lang)}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Footnote */}
        <p className="font-mono text-[11px] text-slate-500">
          {lang === 'zh'
            ? '注：系统设计类比仅作理解脚手架；国家没有顶层设计者，规则都是在真实约束与博弈中试错演化出来的。点击左侧任一维度可跳回时间轴做 X-Ray 透视。'
            : 'Note: Distributed-systems analogies are cognitive scaffolds—states had no single designer; institutions evolved under historical constraints and bargaining. Click any left-hand axis to X-ray it on the Trace Timeline.'}
        </p>
      </div>
    </div>
  );
}
