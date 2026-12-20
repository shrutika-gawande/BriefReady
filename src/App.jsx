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

function parseHashPage() {
  const h = (window.location.hash || '#home').slice(1);
  return ['home', 'how', 'tool'].includes(h) ? h : 'home';
}

export default function App() {
  const [page, setPage] = useState(parseHashPage);
  const [initialDraft] = useState(() => loadDraftState());

  const [text, setText] = useState(initialDraft?.text || '');
  const [reply, setReply] = useState(initialDraft?.reply || '');
  const [localOnly, setLocalOnly] = useState(initialDraft?.localOnly || false);
  const [analysis, setAnalysis] = useState(initialDraft?.analysis || null);
  const [tab, setTab] = useState(initialDraft?.tab || 0);
  const [history, setHistory] = useState(() => loadHistory());

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState({ open: false, type: null, payload: null });

  useEffect(() => {
    const onHash = () => {
      setPage(parseHashPage());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    saveDraftState({ text, reply, tab, localOnly, analysis });
  }, [text, reply, tab, localOnly, analysis]);

  const navigate = useCallback((nextPage) => {
    window.location.hash = `#${nextPage}`;
    setPage(nextPage);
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
        setTab(0);
        setHistory(pushHistoryEntry(result));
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
      navigate('tool');
      await runAnalysis(ex.text, ex.reply || '');
    },
    [navigate, runAnalysis]
  );

  const loadFromHistory = useCallback(
    async (entry) => {
      setModal({ open: false, type: null, payload: null });
      setText(entry.text);
      setReply(entry.reply || '');
      navigate('tool');
      await runAnalysis(entry.text, entry.reply || '');
    },
    [navigate, runAnalysis]
  );

  const handleClear = useCallback(() => {
    setText('');
    setReply('');
    setAnalysis(null);
    setError('');
    clearDraftState();
  }, []);

  const closeModal = () => setModal({ open: false, type: null, payload: null });

  return (
    <>
      <div className="blob b1" aria-hidden="true" />
      <div className="blob b2" aria-hidden="true" />
      <div className="blob b3" aria-hidden="true" />

      <Navbar
        page={page}
        onNavigate={navigate}
        onOpenPrivacy={() => setModal({ open: true, type: 'privacy' })}
      />

      <main>
        {page === 'home' && (
          <HomePage
            onNavigate={navigate}
            onTryExample={() => loadExample(0)}
          />
        )}

        {page === 'how' && <HowPage onNavigate={navigate} />}

        {page === 'tool' && (
          <ToolPage
            text={text}
            reply={reply}
            localOnly={localOnly}
            analysis={analysis}
            tab={tab}
            loading={loading}
            error={error}
            history={history}
            onChangeText={setText}
            onChangeReply={setReply}
            onToggleLocalOnly={setLocalOnly}
            onAnalyze={() => runAnalysis()}
            onClear={handleClear}
            onSelectTab={setTab}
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
        onNavigate={navigate}
        onOpenPrivacy={() => setModal({ open: true, type: 'privacy' })}
      />

      <Modal
        open={modal.open}
        title={
          modal.type === 'privacy'
            ? 'Privacy'
            : modal.type === 'examples'
            ? 'Pick an example'
            : modal.type === 'history'
            ? 'Recent drafts (browser storage)'
            : modal.payload?.title || ''
        }
        onClose={closeModal}
      >
        {modal.type === 'privacy' && (
          <div className="space-y-3">
            <p className="m-0">
              BriefReady sends your request to its serverless{' '}
              <code>/api/analyze</code> endpoint (Google Gemini JSON mode) only
              when AI mode is active, and stores your drafts solely in your own
              browser’s <b>localStorage</b>.
            </p>
            <p className="m-0 text-sm text-[var(--mut)]">
              Toggle <b>Local-only mode</b> in the tool anytime to keep 100% of
              analysis inside your browser with zero network requests. Always
              review every point before sending anything to a client.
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
                className="w-full text-left rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5 cursor-pointer hover:border-[var(--v)] transition-colors"
              >
                <b className="block text-[var(--ink)]">{ex.name}</b>
                <span className="text-sm text-[var(--mut)]">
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
                    className="w-full text-left rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5 cursor-pointer hover:border-[var(--v)] transition-colors"
                  >
                    <div className="flex justify-between items-center gap-2 mb-1">
                      <span className="text-xs text-[var(--mut)]">
                        {new Date(entry.createdAt).toLocaleString()}
                      </span>
                      <span className="text-xs text-[var(--mut)]">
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
                    className="br-btn text-sm"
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
            <pre className="whitespace-pre-wrap bg-[var(--bg)] p-3.5 rounded-[14px] font-mono text-[14px] leading-relaxed m-0">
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
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[var(--ink)] text-[var(--bg)] px-5 py-2.5 rounded-full font-semibold z-20 shadow-lg"
        >
          {toast}
        </div>
      )}
    </>
  );
}
