import { BookOpen, Command, Github, Globe, Layers, Map, Terminal } from 'lucide-react';
import { UI_COPY, t } from '@/lib/i18n';
import type { Lang, MetaData, SliceData } from '@/schema/history';

export type ActiveTab = 'timeline' | 'matrix' | 'macro';

interface TopBarProps {
  lang: Lang;
  onToggleLang: () => void;
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
  onOpenProtocol: () => void;
  meta: MetaData;
  slice: SliceData;
}

export function TopBar({
  lang,
  onToggleLang,
  activeTab,
  onChangeTab,
  onOpenSearch,
  onOpenProtocol,
  meta,
  slice,
}: TopBarProps) {
  const navItems: { id: ActiveTab; keyHint: string; icon: typeof Terminal; label: string }[] = [
    { id: 'timeline', keyHint: '1', icon: Terminal, label: t(UI_COPY.tabs.timeline, lang) },
    { id: 'matrix', keyHint: '2', icon: Layers, label: t(UI_COPY.tabs.matrix, lang) },
    { id: 'macro', keyHint: '3', icon: Map, label: t(UI_COPY.tabs.macro, lang) },
  ];

  return (
    <header className="h-[52px] shrink-0 border-b border-white/[0.08] bg-[#0B0E13]/95 backdrop-blur px-3 sm:px-4 flex items-center justify-between gap-2 z-30">
      {/* Brand + Live Slice Pill */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => onChangeTab('timeline')}
          className="flex items-center gap-2 group text-left"
        >
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-cyan-400/20 to-teal-500/10 border border-cyan-400/40 flex items-center justify-center shadow-[0_0_16px_rgba(45,212,191,0.15)]">
            <span className="font-mono text-xs font-bold text-cyan-300">CT</span>
          </div>
          <div className="leading-tight hidden lg:block">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-sm font-semibold tracking-tight text-slate-100 whitespace-nowrap">
                {meta.projectName}
              </span>
              <span className="hidden xl:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-slate-400 border border-white/[0.08]">
                v{meta.version}
              </span>
            </div>
            <p className="hidden lg:block text-[10px] text-slate-400 tracking-wide whitespace-nowrap">
              {t(UI_COPY.brandSubtitle, lang)}
            </p>
          </div>
        </button>

        <div className="hidden xl:flex items-center gap-1.5 ml-2 pl-3 border-l border-white/[0.08]">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
          <span className="font-mono text-[11px] text-teal-300 font-medium">{slice.code}</span>
          <span className="font-mono text-[11px] text-slate-400">
            {slice.startYear}–{slice.endYear} CE
          </span>
        </div>
      </div>

      {/* Center View Mode Switcher */}
      <nav
        aria-label="Primary Views"
        className="flex items-center bg-[#121720] p-0.5 rounded-lg border border-white/[0.08]"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                active
                  ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">{item.label}</span>
              <kbd className="hidden lg:inline-block font-mono text-[10px] px-1 rounded bg-black/30 text-slate-500">
                {item.keyHint}
              </kbd>
            </button>
          );
        })}
      </nav>

      {/* Right Utility Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[#121720] hover:bg-[#19202C] border border-white/[0.08] text-xs text-slate-300 transition-colors"
          title="Command Search (Cmd/Ctrl+K or /)"
        >
          <Command className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden md:inline text-slate-400">{t(UI_COPY.searchButton, lang)}</span>
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-slate-400 border border-white/[0.06]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onOpenProtocol}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-violet-500/10 hover:bg-violet-500/20 border border-violet-400/30 text-xs text-violet-200 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">{t(UI_COPY.protocolButton, lang)}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          className="flex items-center gap-1 px-2 py-1.5 rounded-md bg-[#121720] hover:bg-[#19202C] border border-white/[0.1] font-mono text-[11px] transition-colors"
          aria-label="Toggle Language"
        >
          <Globe className="w-3.5 h-3.5 text-cyan-300 mr-0.5" />
          <span className={lang === 'zh' ? 'text-cyan-300 font-semibold' : 'text-slate-500'}>
            中
          </span>
          <span className="text-slate-600">/</span>
          <span className={lang === 'en' ? 'text-cyan-300 font-semibold' : 'text-slate-500'}>
            EN
          </span>
        </button>

        <a
          href={`${meta.author.githubUrl}/chronotrace`}
          target="_blank"
          rel="noreferrer"
          className="p-1.5 rounded-md bg-[#121720] hover:bg-[#19202C] border border-white/[0.08] text-slate-400 hover:text-slate-100 transition-colors"
          title={`GitHub · ${meta.author.handle}/chronotrace`}
        >
          <Github className="w-4 h-4" />
        </a>
      </div>
    </header>
  );
}
