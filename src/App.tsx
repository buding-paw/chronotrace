import { useEffect, useState } from 'react';
import { PanelRightOpen } from 'lucide-react';
import { CommandPalette } from '@/components/CommandPalette';
import { InspectorDrawer } from '@/components/InspectorDrawer';
import { MacroView } from '@/components/MacroView';
import { MatrixView } from '@/components/MatrixView';
import { ProtocolModal } from '@/components/ProtocolModal';
import { TopBar, type ActiveTab } from '@/components/TopBar';
import { TraceTimelineView } from '@/components/TraceTimelineView';
import { macroData, metaData, primarySlice } from '@/data';
import type { SearchHit, SelectionTarget } from '@/lib/timeline';
import type { Lang, QuestionKey } from '@/schema/history';

function readInitialLang(): Lang {
  try {
    const saved = window.localStorage.getItem('chronotrace:lang');
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // ignore storage errors
  }
  return 'zh';
}

export function App() {
  const [lang, setLang] = useState<Lang>(readInitialLang);
  const [activeTab, setActiveTab] = useState<ActiveTab>('timeline');
  const [selection, setSelection] = useState<SelectionTarget>({ type: 'overview' });
  const [activeQuestion, setActiveQuestion] = useState<QuestionKey | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [protocolOpen, setProtocolOpen] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  const toggleLang = () => {
    setLang((prev) => {
      const next: Lang = prev === 'zh' ? 'en' : 'zh';
      try {
        window.localStorage.setItem('chronotrace:lang', next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title =
      lang === 'zh'
        ? 'ChronoTrace · 历史系统追踪器'
        : 'ChronoTrace · History Systems Trace';
  }, [lang]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileInspectorOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Global geek keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
        return;
      }

      if (inInput) return;

      if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === '1') {
        setActiveTab('timeline');
      } else if (e.key === '2') {
        setActiveTab('matrix');
      } else if (e.key === '3') {
        setActiveTab('macro');
      } else if (e.key.toLowerCase() === 'l' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        toggleLang();
      } else if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        else if (protocolOpen) setProtocolOpen(false);
        else if (mobileInspectorOpen) setMobileInspectorOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, protocolOpen, mobileInspectorOpen]);

  const handleSelect = (next: SelectionTarget) => {
    setSelection(next);
    if (window.innerWidth < 1024 && next.type !== 'overview') {
      setMobileInspectorOpen(true);
    }
  };

  const handleSearchPick = (hit: SearchHit) => {
    if (hit.target) {
      setActiveTab('timeline');
      handleSelect(hit.target);
    } else if (hit.questionKey) {
      setActiveTab('timeline');
      setActiveQuestion(hit.questionKey);
    } else if (hit.category === 'anchor') {
      setActiveTab('macro');
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#090B0E] text-[#E6EDF3]">
      <TopBar
        lang={lang}
        onToggleLang={toggleLang}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenProtocol={() => setProtocolOpen(true)}
        meta={metaData}
        slice={primarySlice}
      />

      <main className="flex-1 flex min-h-0 overflow-hidden relative">
        {activeTab === 'timeline' && (
          <>
            <TraceTimelineView
              slice={primarySlice}
              meta={metaData}
              lang={lang}
              selection={selection}
              onSelect={handleSelect}
              activeQuestion={activeQuestion}
              onChangeQuestion={setActiveQuestion}
            />

            {/* Desktop docked inspector */}
            <InspectorDrawer
              slice={primarySlice}
              meta={metaData}
              lang={lang}
              selection={selection}
              onSelect={handleSelect}
              onFilterQuestion={(q) => setActiveQuestion(q)}
            />

            {/* Mobile floating inspector button & overlay */}
            <button
              type="button"
              onClick={() => setMobileInspectorOpen(true)}
              className="lg:hidden fixed bottom-4 right-4 z-30 flex items-center gap-1.5 px-3 py-2 rounded-full bg-cyan-400 text-[#071018] font-mono text-xs font-semibold shadow-xl"
            >
              <PanelRightOpen className="w-4 h-4" />
              <span>{lang === 'zh' ? '透视面板' : 'Inspector'}</span>
            </button>

            {mobileInspectorOpen && (
              <>
                <div
                  className="lg:hidden fixed inset-0 z-35 bg-black/60 backdrop-blur-xs"
                  onClick={() => setMobileInspectorOpen(false)}
                />
                <InspectorDrawer
                  slice={primarySlice}
                  meta={metaData}
                  lang={lang}
                  selection={selection}
                  onSelect={handleSelect}
                  onFilterQuestion={(q) => {
                    setActiveQuestion(q);
                    setMobileInspectorOpen(false);
                  }}
                  mobileOpen
                  onCloseMobile={() => setMobileInspectorOpen(false)}
                />
              </>
            )}
          </>
        )}

        {activeTab === 'matrix' && (
          <MatrixView
            slice={primarySlice}
            meta={metaData}
            lang={lang}
            onJumpToTimelineWithQuestion={(q) => {
              setActiveQuestion(q);
              setActiveTab('timeline');
            }}
          />
        )}

        {activeTab === 'macro' && (
          <MacroView
            macro={macroData}
            meta={metaData}
            lang={lang}
            onEnterLiveSlice={() => setActiveTab('timeline')}
          />
        )}
      </main>

      {/* Bottom Status Bar (Geek IDE / Telemetry Polish) */}
      <footer className="h-6 shrink-0 border-t border-white/[0.07] bg-[#080A0D] px-3 flex items-center justify-between font-mono text-[10px] text-slate-500">
        <div className="flex items-center gap-3 truncate">
          <span className="text-teal-400/90">● SCHEMA VALIDATED</span>
          <span className="hidden sm:inline">
            {lang === 'zh'
              ? '快捷键: [1/2/3] 切换视图 · [⌘K] 搜索 · [L] 中英切换'
              : 'KEYS: [1/2/3] Views · [⌘K] Search · [L] Lang'}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span>
            {lang === 'zh'
              ? '边学边造 · AI 驱动构建'
              : 'Learn-in-Public · Built with AI'}
          </span>
          <span className="text-slate-400">@{metaData.author.handle}</span>
        </div>
      </footer>

      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        slice={primarySlice}
        macro={macroData}
        meta={metaData}
        lang={lang}
        onPick={handleSearchPick}
      />

      <ProtocolModal
        open={protocolOpen}
        onClose={() => setProtocolOpen(false)}
        lang={lang}
        meta={metaData}
      />
    </div>
  );
}

export default App;
