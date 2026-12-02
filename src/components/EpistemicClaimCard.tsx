import { EPISTEMIC_META, t } from '@/lib/i18n';
import type { EpistemicClaim, Lang } from '@/schema/history';

interface EpistemicClaimCardProps {
  claim: EpistemicClaim;
  lang: Lang;
}

export function EpistemicClaimCard({ claim, lang }: EpistemicClaimCardProps) {
  const meta = EPISTEMIC_META[claim.kind];

  return (
    <div className="rounded-lg bg-[#11161F] border border-white/[0.07] p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border ${meta.colorClass}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
          {t(meta.badge, lang)}
        </span>
        {claim.date && (
          <span className="font-mono text-[10px] text-slate-500">{claim.date}</span>
        )}
      </div>

      <p className="text-[13px] leading-relaxed text-slate-200">{t(claim.text, lang)}</p>

      {claim.source && (
        <div className="pt-1 border-t border-white/[0.05] flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
          <span className="text-slate-500">SRC:</span>
          <span>{t(claim.source, lang)}</span>
        </div>
      )}
    </div>
  );
}
