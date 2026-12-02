import { CheckCircle2, Code2, FileCheck2, GitPullRequest, ShieldAlert, X } from 'lucide-react';
import { t } from '@/lib/i18n';
import type { Lang, MetaData } from '@/schema/history';

interface ProtocolModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  meta: MetaData;
}

export function ProtocolModal({ open, onClose, lang, meta }: ProtocolModalProps) {
  if (!open) return null;

  const isZh = lang === 'zh';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl bg-[#0D1219] border border-white/[0.14] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between bg-[#101620]">
          <div>
            <div className="font-mono text-[10px] text-violet-300 uppercase tracking-wider">
              LEARN-IN-PUBLIC × AI ENGINEERING CONTRACT
            </div>
            <h2 className="text-base font-semibold text-slate-100 mt-0.5">
              {isZh
                ? '这个历史产品如何由 AI 增量构建？'
                : 'How ChronoTrace Is Incrementally Built by AI'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-white/[0.08] text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-xs text-slate-300 leading-relaxed">
          <p className="text-slate-200">{t(meta.philosophy, lang)}</p>

          {/* 3-Step Pipeline */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-lg bg-[#111722] border border-white/[0.08] p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-cyan-300">
                <Code2 className="w-3.5 h-3.5" />
                <span>01. {isZh ? '人类只当主编' : 'Human = Editor'}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                {isZh
                  ? 'Benno 听课/读书后只提真实追问与几句个人判断；不手写前端，不手动搬运百科。'
                  : 'Benno brings curiosity, questions, and dated personal reflections after studying—zero manual HTML or encyclopedia copy-pasting.'}
              </p>
            </div>

            <div className="rounded-lg bg-[#111722] border border-white/[0.08] p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-teal-300">
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>02. {isZh ? 'Schema 强约束' : 'Zod Schema Gate'}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                {isZh
                  ? 'AI 按 data/slices/*.json 规范产出双语节点；Zod 强制校验史实来源、年份区间、因果边引用完整性。'
                  : 'AI emits bilingual slice JSON; build-time Zod checks enforce source citations, chronological bounds, and DAG referential integrity.'}
              </p>
            </div>

            <div className="rounded-lg bg-[#111722] border border-white/[0.08] p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-violet-300">
                <GitPullRequest className="w-3.5 h-3.5" />
                <span>03. {isZh ? '自动构建上线' : 'Static CI Deploy'}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                {isZh
                  ? 'CI 跑通 validate:data + vitest + build 后自动发布至 GitHub Pages，零服务端成本。'
                  : 'GitHub Actions runs data validation, unit tests, and Vite build, publishing straight to GitHub Pages.'}
              </p>
            </div>
          </div>

          {/* Epistemic Guardrail */}
          <div className="rounded-lg bg-amber-500/[0.07] border border-amber-400/30 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-amber-300">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>
                {isZh
                  ? '反 AI 幻觉铁律：四层认知标签强制分流'
                  : 'Anti-Hallucination Contract: 4-Layer Epistemic Tagging'}
              </span>
            </div>
            <ul className="space-y-1 text-[11px] text-amber-100/90 font-mono">
              <li>• FACT / 史实 — {isZh ? '必须带原始史料或主流学术出处（无出处校验报错）' : 'Requires primary chronicle or mainstream scholarly source'}</li>
              <li>• INTERP / 主流解释 — {isZh ? '明确标出属于结构归纳或学界解释，而非孤立史实' : 'Explicitly separated structural analysis'}</li>
              <li>• DISPUTED / 争议与史料偏差 — {isZh ? '主动标注胜者修史滤镜与悬案（如孟昶、冯道、烛影斧声）' : 'Flags victor bias, revisionism, and unresolved mysteries'}</li>
              <li>• BENNO NOTE — {isZh ? '严格带日期标注作者本人的学习判断，不混充史学定论' : 'Date-stamped personal reflection, never conflated with consensus'}</li>
            </ul>
          </div>

          {/* Author Signature */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.08] font-mono text-[11px]">
            <div className="flex items-center gap-2 text-slate-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
              <span>
                {meta.author.name} (@{meta.author.handle})
              </span>
            </div>
            <a
              href={meta.author.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="text-cyan-300 hover:underline"
            >
              github.com/{meta.author.handle} →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
