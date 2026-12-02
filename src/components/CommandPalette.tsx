import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search, X } from 'lucide-react';
import { UI_COPY, t } from '@/lib/i18n';
import { searchAll, type SearchHit } from '@/lib/timeline';
import type { Lang, MacroData, MetaData, SliceData } from '@/schema/history';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  slice: SliceData;
  macro: MacroData;
  meta: MetaData;
  lang: Lang;
  onPick: (hit: SearchHit) => void;
}

const CATEGORY_COLORS: Record<SearchHit['category'], string> = {
  regime: 'text-amber-300 bg-amber-500/15 border-amber-400/35',
  figure: 'text-teal-300 bg-teal-500/15 border-teal-400/35',
  event: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/35',
  question: 'text-violet-300 bg-violet-500/15 border-violet-400/35',
  anchor: 'text-sky-300 bg-sky-500/15 border-sky-400/35',
};

export function CommandPalette({
  open,
  onClose,
  slice,
  macro,
  meta,
  lang,
  onPick,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const hits = useMemo(
    () => searchAll(slice, macro, meta, query, lang),
    [slice, macro, meta, query, lang]
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(hits.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && hits[activeIdx]) {
      e.preventDefault();
      onPick(hits[activeIdx]);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl bg-[#0F141C] border border-white/[0.14] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Input */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-white/[0.08]">
          <Search className="w-4 h-4 text-cyan-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(UI_COPY.searchPlaceholder, lang)}
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-white/[0.08] text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[52vh] overflow-y-auto p-2 space-y-1">
          {hits.length === 0 ? (
            <div className="py-8 text-center font-mono text-xs text-slate-500">
              {t(UI_COPY.noResults, lang)}
            </div>
          ) : (
            hits.map((hit, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={hit.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    onPick(hit);
                    onClose();
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between gap-3 transition-colors ${
                    selected
                      ? 'bg-cyan-500/15 border border-cyan-400/35'
                      : 'border border-transparent hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2.5">
                    <span
                      className={`font-mono text-[9px] uppercase px-1.5 py-0.5 rounded border shrink-0 ${
                        CATEGORY_COLORS[hit.category]
                      }`}
                    >
                      {hit.category}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-100 truncate">
                        {hit.title}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">{hit.subtitle}</div>
                    </div>
                  </div>
                  {selected && <CornerDownLeft className="w-3.5 h-3.5 text-cyan-300 shrink-0" />}
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-white/[0.07] bg-[#0B0F15] flex items-center justify-between font-mono text-[10px] text-slate-500">
          <span>↑↓ Navigate · ↵ Jump · ESC Close</span>
          <span>ZH + EN Bilingual Index</span>
        </div>
      </div>
    </div>
  );
}
