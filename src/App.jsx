import { useCallback, useEffect, useState } from 'react';
import { EXAMPLES } from './lib/topics.js';
import { analyzeProjectRequest } from './lib/apiClient.js';
import {
  clearDraftState,
  clearHistory,
  loadDraftState,
  loadHistory,
  pushHistoryEntry,
  saveDraftState,
} from './lib/storage.js';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { Modal } from './components/Modal.jsx';
import { HomePage } from './components/HomePage.jsx';
import { HowPage } from './components/HowPage.jsx';
import { ToolPage } from './components/ToolPage.jsx';

const WORKSPACE_IDS = ['review', 'brief', 'checklist', 'questions'];
const TAB_TO_WORKSPACE = ['review', 'brief', 'checklist', 'questions'];
const THEME_KEY = 'briefready:theme:v1';

function loadInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore
  }
  return 'dark';
}

function parseHashRoute() {
  const raw = (window.location.hash || '#home').slice(1);
  const [pg, sub] = raw.split('/');
  const page = ['home', 'how', 'tool'].includes(pg) ? pg : 'home';
  const workspace = WORKSPACE_IDS.includes(sub) ? sub : null;
  return { page, workspace };
}

export default function App() {
  const [initialDraft] = useState(() => loadDraftState());
  const [route, setRoute] = useState(() => {
    const parsed = parseHashRoute();
    const fallbackWs =
      TAB_TO_WORKSPACE[initialDraft?.tab || 0] || 'review';
    return {
      page: parsed.page,
      workspace: parsed.workspace || fallbackWs,
    };
  });

  const [text, setText] = useState(initialDraft?.text || '');
  const [reply, setReply] = useState(initialDraft?.reply || '');
  const [localOnly, setLocalOnly] = useState(initialDraft?.localOnly || false);
  const [analysis, setAnalysis] = useState(initialDraft?.analysis || null);
  const [history, setHistory] = useState(() => loadHistory());
  const [theme, setTheme] = useState(loadInitialTheme);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState({ open: false, type: null, payload: null });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    const onHash = () => {
      const parsed = parseHashRoute();
      setRoute((prev) => ({
        page: parsed.page,
        workspace: parsed.workspace || prev.workspace,
      }));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const tabIdx = Math.max(0, WORKSPACE_IDS.indexOf(route.workspace));
    saveDraftState({ text, reply, tab: tabIdx, localOnly, analysis });
  }, [text, reply, route.workspace, localOnly, analysis]);

  const navigate = useCallback(
    (nextPage, nextWorkspace = null) => {
      const ws = nextWorkspace || route.workspace || 'review';
      window.location.hash =
        nextPage === 'tool' && analysis ? `#tool/${ws}` : `#${nextPage}`;
      setRoute({ page: nextPage, workspace: ws });
      window.scrollTo(0, 0);
    },
    [route.workspace, analysis]
  );

  const selectWorkspace = useCallback((ws) => {
    if (!WORKSPACE_IDS.includes(ws)) return;
    window.location.hash = `#tool/${ws}`;
    setRoute({ page: 'tool', workspace: ws });
    window.scrollTo(0, 0);
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 1800);
  }, []);

  const copyText = useCallback(
    async (value) => {
      if (!value) {
        showToast('Nothing to copy');
        return;
      }
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          showToast('Copied ✓');
          return;
        }
      } catch {
        // Fallback below
      }
      try {
        const ta = document.createElement('textarea');
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Copied ✓');
      } catch {
        showToast('Press Ctrl+C to copy');
      }
    },
    [showToast]
  );

  const runAnalysis = useCallback(
    async (overrideText, overrideReply) => {
      const targetText =
        typeof overrideText === 'string' ? overrideText : text;
      const targetReply =
        typeof overrideReply === 'string' ? overrideReply : reply;

      if (targetText.trim().length < 10) {
        setError('Please paste a project request (at least a sentence).');
        return false;
      }

      setError('');
      setLoading(true);
      try {
        const result = await analyzeProjectRequest({
          text: targetText,
          reply: targetReply,
          localOnly,
        });
        setAnalysis(result);
        setHistory(pushHistoryEntry(result));
        window.location.hash = '#tool/review';
        setRoute({ page: 'tool', workspace: 'review' });
        return true;
      } catch (err) {
        setError(err.message || 'Could not analyze this request.');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [text, reply, localOnly]
  );

  const loadExample = useCallback(
    async (idx) => {
      const ex = EXAMPLES[idx];
      if (!ex) return;
      setModal({ open: false, type: null, payload: null });
      setText(ex.text);
      setReply(ex.reply || '');
      await runAnalysis(ex.text, ex.reply || '');
    },
    [runAnalysis]
  );

  const loadFromHistory = useCallback(
    async (entry) => {
      setModal({ open: false, type: null, payload: null });
      setText(entry.text);
      setReply(entry.reply || '');
      await runAnalysis(entry.text, entry.reply || '');
    },
    [runAnalysis]
  );

  const handleClear = useCallback(() => {
    setText('');
    setReply('');
    setAnalysis(null);
    setError('');
    clearDraftState();
    window.location.hash = '#tool';
    setRoute({ page: 'tool', workspace: 'review' });
  }, []);

  const closeModal = () => setModal({ open: false, type: null, payload: null });

  return (
    <>
      <Navbar
        page={route.page}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        onNavigate={(pg) => navigate(pg)}
        onOpenPrivacy={() => setModal({ open: true, type: 'privacy' })}
      />

      <main>
        {route.page === 'home' && (
          <HomePage
            onNavigate={(pg) => navigate(pg)}
            onTryExample={() => loadExample(0)}
          />
        )}

        {route.page === 'how' && (
          <HowPage onNavigate={(pg) => navigate(pg)} />
        )}

        {route.page === 'tool' && (
          <ToolPage
            text={text}
            reply={reply}
            localOnly={localOnly}
            analysis={analysis}
            workspace={route.workspace}
            loading={loading}
            error={error}
            history={history}
            onChangeText={setText}
            onChangeReply={setReply}
            onToggleLocalOnly={setLocalOnly}
            onAnalyze={() => runAnalysis()}
            onClear={handleClear}
            onSelectWorkspace={selectWorkspace}
            onUpdateAnalysis={(updater) =>
              setAnalysis((prev) => (prev ? updater(prev) : prev))
            }
            onOpenExamples={() => setModal({ open: true, type: 'examples' })}
            onOpenHistory={() => setModal({ open: true, type: 'history' })}
            onPreviewBrief={(content) =>
              setModal({
                open: true,
                type: 'preview',
                payload: { title: 'Brief preview', content },
              })
            }
            onPreviewQuestions={(content) =>
              setModal({
                open: true,
                type: 'preview',
                payload: { title: 'Message preview', content },
              })
            }
            onCopy={copyText}
          />
        )}
      </main>

      <Footer
        onNavigate={(pg) => navigate(pg)}
        onOpenPrivacy={() => setModal({ open: true, type: 'privacy' })}
      />

      <Modal
        open={modal.open}
        title={
          modal.type === 'privacy'
            ? 'Privacy & storage'
            : modal.type === 'examples'
            ? 'Pick an example'
            : modal.type === 'history'
            ? 'Recent drafts (browser storage)'
            : modal.payload?.title || ''
        }
        onClose={closeModal}
      >
        {modal.type === 'privacy' && (
          <div className="space-y-3 text-sm leading-relaxed">
            <p className="m-0">
              BriefReady sends your request to its serverless{' '}
              <code>/api/analyze</code> endpoint (Google Gemini JSON mode) only
              when AI mode is active, and stores your drafts solely in your own
              browser’s <b>localStorage</b>.
            </p>
            <p className="m-0 text-[var(--mut)]">
              Toggle <b>Local-only (0 bytes sent)</b> in the workspace anytime
              to keep 100% of analysis inside your browser with zero network
              requests. Always review every point before sending anything to a
              client.
            </p>
          </div>
        )}

        {modal.type === 'examples' && (
          <div className="space-y-2.5">
            {EXAMPLES.map((ex, i) => (
              <button
                key={ex.name}
                type="button"
                onClick={() => loadExample(i)}
                className="w-full text-left rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3.5 cursor-pointer hover:border-[var(--accent)] transition-colors"
              >
                <b className="block text-[var(--ink)] text-sm mb-0.5">
                  {ex.name}
                </b>
                <span className="text-xs text-[var(--mut)]">
                  {ex.text.slice(0, 95)}…
                </span>
              </button>
            ))}
          </div>
        )}

        {modal.type === 'history' && (
          <div className="space-y-2.5">
            {history.length === 0 ? (
              <p className="text-sm text-[var(--mut)] m-0">
                No saved drafts yet.
              </p>
            ) : (
              <>
                {history.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => loadFromHistory(entry)}
                    className="w-full text-left rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3.5 cursor-pointer hover:border-[var(--accent)] transition-colors"
                  >
                    <div className="flex justify-between items-center gap-2 mb-1">
                      <span className="text-xs text-[var(--mut)]">
                        {new Date(entry.createdAt).toLocaleString()}
                      </span>
                      <span className="text-xs text-[var(--mut)] font-mono">
                        ✓ {entry.counts.confirmed} · ! {entry.counts.unclear}{' '}
                        · ? {entry.counts.missing}
                      </span>
                    </div>
                    <b className="block text-[var(--ink)] text-sm">
                      {entry.preview}…
                    </b>
                  </button>
                ))}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setHistory(clearHistory());
                      showToast('History cleared');
                    }}
                    className="br-btn text-xs"
                  >
                    Clear saved history
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {modal.type === 'preview' && (
          <div>
            <pre className="whitespace-pre-wrap bg-[var(--bg)] border border-[var(--line)] p-3.5 rounded-xl font-mono text-[13.5px] leading-relaxed m-0">
              {modal.payload?.content}
            </pre>
            <div className="mt-3.5">
              <button
                type="button"
                onClick={() => copyText(modal.payload?.content || '')}
                className="br-btn br-btn-primary"
              >
                Copy
              </button>
            </div>
          </div>
        )}
      </Modal>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[var(--ink)] text-[var(--bg)] px-4 py-2 rounded-full text-sm font-medium z-30 shadow-lg"
        >
          {toast}
        </div>
      )}
    </>
  );
}
