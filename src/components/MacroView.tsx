import { ArrowUpRight, CheckCircle2, Clock, Compass, Layers } from 'lucide-react';
import { UI_COPY, formatYear, t } from '@/lib/i18n';
import type { Lang, MacroData, MetaData } from '@/schema/history';

interface MacroViewProps {
  macro: MacroData;
  meta: MetaData;
  lang: Lang;
  onEnterLiveSlice: () => void;
}

export function MacroView({ macro, meta, lang, onEnterLiveSlice }: MacroViewProps) {
  const questionMap = new Map(meta.questions.map((q) => [q.key, q]));
  const totalSpan = macro.endYear - macro.startYear;
  const pct = (year: number) =>
    `${Math.max(0, Math.min(100, ((year - macro.startYear) / totalSpan) * 100))}%`;

  const combinedAnchors = [
    ...macro.chinaAnchors.map((a) => ({ ...a, track: 'china' as const })),
    ...macro.worldAnchors.map((a) => ({ ...a, track: 'world' as const })),
  ].sort((a, b) => a.year - b.year);

  return (
    <div className="flex-1 overflow-y-auto bg-[#090B0E] bg-telemetry-grid p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="border-b border-white/[0.08] pb-4 space-y-1.5">
          <div className="font-mono text-[11px] text-cyan-300 uppercase tracking-wider">
            MACRO INDEX · 2070 BCE – 1949 CE
          </div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-100">
            {t(UI_COPY.macroTitle, lang)}
          </h1>
          <p className="text-xs text-slate-400 max-w-3xl">{t(UI_COPY.macroSubtitle, lang)}</p>
        </div>

        {/* Two Big Open Issues */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {macro.twoBigQuestions.map((bq, idx) => (
            <div
              key={bq.id}
              className="rounded-xl bg-[#0D1219] border border-white/[0.09] p-4 space-y-2"
            >
              <div className="flex items-center gap-2 font-mono text-[10px] text-amber-300 uppercase">
                <Compass className="w-3.5 h-3.5" />
                <span>OPEN ISSUE #0{idx + 1}</span>
              </div>
              <h2 className="text-sm font-semibold text-slate-100">{t(bq.title, lang)}</h2>
              <div className="font-mono text-[11px] text-cyan-300">{t(bq.forkPoint, lang)}</div>
              <p className="text-xs text-slate-400 leading-relaxed">{t(bq.debate, lang)}</p>
            </div>
          ))}
        </div>

        {/* Visual Dual-Track 4000-Year Macro Strip */}
        <div className="rounded-xl bg-[#0C1016] border border-white/[0.09] p-4 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="font-mono text-[11px] font-semibold tracking-wider text-slate-300">
              {lang === 'zh' ? '东西方双轨宏观节拍（按真实时长比例）' : 'PROPORTIONAL DUAL-TRACK MACRO RHYTHM'}
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-teal-400/70 inline-block" />
                {lang === 'zh' ? '大一统' : 'Unified'}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-400/60 inline-block" />
                {lang === 'zh' ? '分裂 / 并立' : 'Fragmented / Multipolar'}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block ring-1 ring-white" />
                {lang === 'zh' ? '当前已上线切片' : 'Active Live Slice'}
              </span>
            </div>
          </div>

          {/* China Track */}
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] text-slate-400">
              CHINA · {lang === 'zh' ? '中国政权周期' : 'Chinese Dynastic Cycles'}
            </div>
            <div className="relative h-11 rounded-md bg-[#11161F] border border-white/[0.07] overflow-hidden">
              {macro.chinaEras.map((era) => {
                const isLive = era.sliceId === 'five-dynasties-early-song';
                const left = ((era.startYear - macro.startYear) / totalSpan) * 100;
                const width = Math.max(2, ((era.endYear - era.startYear) / totalSpan) * 100);
                return (
                  <button
                    key={era.id}
                    type="button"
                    onClick={() => isLive && onEnterLiveSlice()}
                    style={{ left: `${left}%`, width: `${width}%` }}
                    title={`${t(era.name, lang)} (${formatYear(era.startYear, lang)} – ${formatYear(era.endYear, lang)}): ${t(era.note, lang)}`}
                    className={`absolute top-1 bottom-1 px-1.5 rounded-[3px] border text-left overflow-hidden flex flex-col justify-center transition ${
                      isLive
                        ? 'bg-cyan-500/30 border-cyan-300 text-white cursor-pointer hover:bg-cyan-500/45 shadow-[0_0_16px_rgba(34,211,238,0.3)] z-10'
                        : era.unified
                          ? 'bg-teal-500/18 border-teal-400/35 text-teal-100 cursor-default'
                          : 'bg-amber-500/15 border-amber-400/30 text-amber-100 cursor-default'
                    }`}
                  >
                    {width >= 4.5 && (
                      <>
                        <span className="text-[10px] font-semibold truncate">
                          {t(era.name, lang)}
                        </span>
                        <span className="font-mono text-[9px] opacity-75 truncate">
                          {era.startYear < 0 ? `${Math.abs(era.startYear)}B` : era.startYear}–
                          {era.endYear < 0 ? `${Math.abs(era.endYear)}B` : era.endYear}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* World Track */}
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] text-slate-400">
              WORLD · {lang === 'zh' ? '世界史同步主线' : 'World Parallel Track'}
            </div>
            <div className="relative h-10 rounded-md bg-[#11161F] border border-white/[0.07] overflow-hidden">
              {macro.worldEras.map((era) => {
                const left = ((era.startYear - macro.startYear) / totalSpan) * 100;
                const width = Math.max(3, ((era.endYear - era.startYear) / totalSpan) * 100);
                return (
                  <div
                    key={era.id}
                    style={{ left: `${left}%`, width: `${width}%` }}
                    title={`${t(era.name, lang)}: ${t(era.note, lang)}`}
                    className="absolute top-1 bottom-1 px-2 rounded-[3px] bg-sky-500/15 border border-sky-400/30 text-sky-100 flex flex-col justify-center overflow-hidden"
                  >
                    <span className="text-[10px] font-medium truncate">{t(era.name, lang)}</span>
                  </div>
                );
              })}
            </div>
            {/* Year markers */}
            <div className="relative h-4 font-mono text-[9px] text-slate-500">
              {[-2070, -770, -221, 0, 476, 907, 1492, 1949].map((y) => (
                <span
                  key={y}
                  style={{ left: pct(y) }}
                  className="absolute -translate-x-1/2 whitespace-nowrap"
                >
                  {y < 0 ? `${Math.abs(y)} BCE` : y === 0 ? '0' : `${y}`}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Learn-in-Public Slice Roadmap */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-slate-300">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              {lang === 'zh'
                ? '边学边造切片路线图（AI 增量构建）'
                : 'LEARN-IN-PUBLIC SLICE ROADMAP (AI INCREMENTAL BUILD)'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {macro.sliceRoadmap.map((item) => {
              const isLive = item.status === 'live';
              const isNext = item.status === 'next';
              return (
                <div
                  key={item.id}
                  className={`rounded-xl p-4 border flex flex-col justify-between gap-3 ${
                    isLive
                      ? 'bg-cyan-500/[0.08] border-cyan-400/45 shadow-[0_0_24px_rgba(34,211,238,0.08)]'
                      : isNext
                        ? 'bg-[#10151F] border-amber-400/30'
                        : 'bg-[#0C1016] border-white/[0.07]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold text-cyan-300/90 whitespace-nowrap">
                          {item.code}
                        </span>
                        {isLive ? (
                          <span className="inline-flex items-center gap-1 font-mono text-[9px] px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-200 border border-teal-400/40 whitespace-nowrap shrink-0">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            {t(UI_COPY.liveSlice, lang)}
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 font-mono text-[9px] px-1.5 py-0.5 rounded border whitespace-nowrap shrink-0 ${
                              isNext
                                ? 'bg-amber-500/15 text-amber-200 border-amber-400/35'
                                : 'bg-white/[0.05] text-slate-400 border-white/[0.08]'
                            }`}
                          >
                            <Clock className="w-2.5 h-2.5" />
                            {isNext ? t(UI_COPY.nextSlice, lang) : t(UI_COPY.plannedSlice, lang)}
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500">{item.range}</div>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-100">{t(item.title, lang)}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{t(item.focus, lang)}</p>
                  </div>

                  {isLive && (
                    <button
                      type="button"
                      onClick={onEnterLiveSlice}
                      className="w-full py-1.5 px-3 rounded-md bg-cyan-400 hover:bg-cyan-300 text-[#071018] font-mono text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>{t(UI_COPY.enterSlice, lang)}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Synchronized 27-Anchor Table */}
        <div className="space-y-3">
          <div className="font-mono text-[11px] font-semibold tracking-wider text-slate-300">
            {lang === 'zh'
              ? '完整同步锚点索引（16 中国史锚点 + 11 世界史对齐锚点）'
              : 'SYNCHRONIZED ANCHOR INDEX (16 CHINESE + 11 WORLD ANCHORS)'}
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#0C1016] overflow-hidden">
            <div className="divide-y divide-white/[0.06]">
              {combinedAnchors.map((anchor, idx) => {
                const isChina = anchor.track === 'china';
                const inLiveSlice =
                  isChina && anchor.sliceId === 'five-dynasties-early-song';
                return (
                  <div
                    key={`${anchor.track}-${anchor.year}-${idx}`}
                    className={`px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      inLiveSlice ? 'bg-cyan-500/[0.05]' : 'hover:bg-white/[0.015]'
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-semibold text-slate-200 w-[76px] shrink-0">
                        {formatYear(anchor.year, lang)}
                      </span>
                      <span
                        className={`font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                          isChina
                            ? 'bg-amber-500/15 text-amber-200 border-amber-400/35'
                            : 'bg-sky-500/15 text-sky-200 border-sky-400/35'
                        }`}
                      >
                        {isChina ? 'CN' : 'WORLD'}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-100">
                          {t(anchor.title, lang)}
                          {'chinaParallel' in anchor && (
                            <span className="ml-2 font-mono text-[10px] text-slate-400">
                              ∥ {t(anchor.chinaParallel, lang)}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {t(anchor.significance, lang)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 pl-[88px] sm:pl-0">
                      {anchor.questionTags.map((qKey) => {
                        const qDef = questionMap.get(qKey);
                        return (
                          <span
                            key={qKey}
                            className="font-mono text-[9px] px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor: `${qDef?.accent ?? '#38BDF8'}1A`,
                              color: qDef?.accent ?? '#38BDF8',
                            }}
                          >
                            {qDef ? t(qDef.glyph, lang) : qKey}
                          </span>
                        );
                      })}
                      {inLiveSlice && (
                        <button
                          type="button"
                          onClick={onEnterLiveSlice}
                          className="ml-1 font-mono text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40"
                        >
                          SLICE-01 →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
