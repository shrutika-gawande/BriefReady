import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { EXAMPLES, TOPICS } from '../lib/topics.js';
import { getTopicName } from '../lib/schema.js';
import { CountUp } from './CountUp.jsx';

const WORKSPACES = [
  { id: 'review', label: 'Review', step: '01' },
  { id: 'brief', label: 'Brief', step: '02' },
  { id: 'checklist', label: 'Checklist', step: '03' },
  { id: 'questions', label: 'Questions', step: '04' },
];

function buildHighlightedSegments(combinedText, items) {
  if (!combinedText) return [];
  const boundaries = new Set([0, combinedText.length]);
  items.forEach((i) => {
    boundaries.add(i.start);
    boundaries.add(i.end);
  });
  const pts = [...boundaries].sort((a, b) => a - b);
  const segs = [];
  for (let x = 0; x < pts.length - 1; x++) {
    const start = pts[x];
    const end = pts[x + 1];
    const slice = combinedText.slice(start, end);
    const covering = items.filter((i) => i.start <= start && i.end >= end);
    segs.push({ key: `${start}-${end}`, slice, covering });
  }
  return segs;
}

export function ToolPage({
  text,
  reply,
  localOnly,
  analysis,
  workspace,
  loading,
  error,
  history,
  onChangeText,
  onChangeReply,
  onToggleLocalOnly,
  onAnalyze,
  onClear,
  onSelectWorkspace,
  onUpdateAnalysis,
  onOpenExamples,
  onOpenHistory,
  onPreviewBrief,
  onPreviewQuestions,
  onCopy,
}) {
  const [editingInput, setEditingInput] = useState(!analysis);
  const [showReply, setShowReply] = useState(Boolean(reply));
  const [newItemText, setNewItemText] = useState('');
  const [flashId, setFlashId] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('all');
  const [showOriginalInBrief, setShowOriginalInBrief] = useState(false);

  const counts = useMemo(() => {
    if (!analysis) return { c: 0, u: 0, m: 0 };
    const c = analysis.items.filter((i) => i.label === 'c').length;
    const u = analysis.items.filter((i) => i.label === 'u').length;
    const m = TOPICS.filter(([k]) => analysis.st[k] === 'm').length;
    return { c, u, m };
  }, [analysis]);

  const segments = useMemo(() => {
    if (!analysis) return [];
    return buildHighlightedSegments(analysis.combinedText, analysis.items);
  }, [analysis]);

  const handleAnalyzeClick = async () => {
    const ok = await onAnalyze();
    if (ok) {
      setEditingInput(false);
    }
  };

  const handleHighlightClick = (ids) => {
    if (!ids.length) return;
    onSelectWorkspace('review');
    setReviewFilter('all');
    const targetId = ids[0];
    setFlashId(null);
    setTimeout(() => {
      setFlashId(targetId);
      const el = document.getElementById(`it-${targetId}`);
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 50);
  };

  const briefText = useMemo(() => {
    if (!analysis) return '';
    return (
      'PROJECT BRIEF (DRAFT)\n\n' +
      analysis.brief
        .map((b) => `${b.name.toUpperCase()}\n${b.v}`)
        .join('\n\n') +
      '\n\nORIGINAL REQUEST (verbatim)\n' +
      analysis.combinedText
    );
  }, [analysis]);

  const questionsText = useMemo(() => {
    if (!analysis) return '';
    const selected = analysis.qs.filter((q) => q.on);
    if (!selected.length) return '';
    return (
      'Hi, before I start, could you clarify a few points?\n\n' +
      selected.map((q, idx) => `${idx + 1}. ${q.t}`).join('\n') +
      '\n\nThank you!'
    );
  }, [analysis]);

  const handleDownloadBrief = () => {
    const blob = new Blob([briefText], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'project-brief.md';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleBriefEdit = (idx, value) => {
    onUpdateAnalysis((prev) => ({
      ...prev,
      brief: prev.brief.map((b, i) => (i === idx ? { ...b, v: value } : b)),
    }));
  };

  const handleChecklistToggle = (id, done) => {
    onUpdateAnalysis((prev) => ({
      ...prev,
      list: prev.list.map((item) => (item.id === id ? { ...item, done } : item)),
    }));
  };

  const handleChecklistEdit = (id, value) => {
    onUpdateAnalysis((prev) => ({
      ...prev,
      list: prev.list.map((item) =>
        item.id === id ? { ...item, text: value } : item
      ),
    }));
  };

  const handleChecklistDelete = (id) => {
    onUpdateAnalysis((prev) => ({
      ...prev,
      list: prev.list.filter((item) => item.id !== id),
    }));
  };

  const handleChecklistAdd = () => {
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    onUpdateAnalysis((prev) => ({
      ...prev,
      list: [
        ...prev.list,
        { id: `chk-${Date.now()}`, text: trimmed, done: false, tbc: false },
      ],
    }));
    setNewItemText('');
  };

  const handleQuestionToggle = (id, on) => {
    onUpdateAnalysis((prev) => ({
      ...prev,
      qs: prev.qs.map((q) => (q.id === id ? { ...q, on } : q)),
    }));
  };

  const handleQuestionEdit = (id, value) => {
    onUpdateAnalysis((prev) => ({
      ...prev,
      qs: prev.qs.map((q) => (q.id === id ? { ...q, t: value } : q)),
    }));
  };

  const handleShowAllQuestions = () => {
    onUpdateAnalysis((prev) => ({ ...prev, all: true }));
  };

  const totalCount = counts.c + counts.u + counts.m || 1;
  const pctC = Math.round((counts.c / totalCount) * 100);
  const pctU = Math.round((counts.u / totalCount) * 100);
  const pctM = Math.max(0, 100 - pctC - pctU);

  const visibleQuestions = analysis
    ? analysis.all
      ? analysis.qs
      : analysis.qs.slice(0, 8)
    : [];

  const confirmedChecklistCount = analysis
    ? analysis.list.filter((i) => !i.tbc).length
    : 0;
  const tbcChecklistCount = analysis
    ? analysis.list.filter((i) => i.tbc).length
    : 0;
  const activeQuestionsCount = analysis
    ? analysis.qs.filter((q) => q.on).length
    : 0;

  const badgeCountForWorkspace = (id) => {
    if (!analysis) return null;
    if (id === 'review') return counts.c + counts.u + counts.m;
    if (id === 'brief') return 11;
    if (id === 'checklist') return analysis.list.length;
    if (id === 'questions') return activeQuestionsCount;
    return null;
  };

  // Input Studio View
  if (!analysis || editingInput) {
    return (
      <section className="page-enter max-w-[780px] mx-auto px-4 sm:px-5 pt-6 sm:pt-10 pb-14 sm:pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
          <div>
            <p className="text-[var(--eyebrow)] font-semibold tracking-[0.14em] text-[11.5px] uppercase m-0 mb-1">
              BriefReady Studio
            </p>
            <h1 className="text-[26px] sm:text-[32px] leading-tight m-0">
              {analysis ? 'Update client ' : 'Review a '}
              <span className="gt">request</span>
            </h1>
          </div>
          {analysis && (
            <button
              type="button"
              onClick={() => setEditingInput(false)}
              className="br-link-btn"
            >
              ← Back to {WORKSPACES.find((w) => w.id === workspace)?.label || 'Review'}
            </button>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <label htmlFor="inp" className="text-sm text-[var(--mut)]">
              Paste one project request (English works best, up to 6000 characters)
            </label>
            <span className="text-xs font-mono text-[var(--mut)]">
              {text.length} / 6000
            </span>
          </div>

          <textarea
            id="inp"
            rows={6}
            maxLength={6000}
            value={text}
            onChange={(e) => onChangeText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                handleAnalyzeClick();
              }
            }}
            placeholder={`Example: ${EXAMPLES[0].text}`}
            className="br-input leading-relaxed"
          />

          <div>
            <button
              type="button"
              onClick={() => setShowReply((s) => !s)}
              className="br-link-btn px-0 text-[var(--eyebrow)] hover:text-[var(--accent)]"
            >
              {showReply || reply
                ? '▾ Optional client follow-up reply'
                : '▸ Add optional client follow-up reply'}
            </button>

            {(showReply || reply) && (
              <div className="mt-2">
                <textarea
                  id="reply-inp"
                  rows={3}
                  maxLength={6000}
                  value={reply}
                  onChange={(e) => onChangeReply(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      e.preventDefault();
                      handleAnalyzeClick();
                    }
                  }}
                  placeholder="Paste the client's reply to your clarifying questions to re-evaluate the brief..."
                  className="br-input"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--line)]">
            <button
              type="button"
              onClick={handleAnalyzeClick}
              disabled={loading}
              className="br-btn br-btn-primary px-5 py-2.5"
            >
              {loading ? 'Analysing…' : 'Review request →'}
            </button>
            <button type="button" onClick={onOpenExamples} className="br-link-btn">
              Examples
            </button>
            {history.length > 0 && (
              <button type="button" onClick={onOpenHistory} className="br-link-btn">
                Recent ({history.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClear();
                setEditingInput(true);
              }}
              className="br-link-btn"
            >
              Clear
            </button>

            <label className="w-full sm:w-auto sm:ml-auto pt-1 sm:pt-0 inline-flex items-center gap-2 text-xs sm:text-sm text-[var(--mut)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={localOnly}
                onChange={(e) => onToggleLocalOnly(e.target.checked)}
                className="accent-[var(--accent)] w-4 h-4"
              />
              Local-only (0 bytes sent)
            </label>
          </div>

          <div className="text-xs text-[var(--mut)]">
            Ctrl+Enter to analyse · Saved automatically in browser storage
          </div>

          {error && (
            <div role="alert" className="text-[var(--mi-tx)] text-sm font-medium">
              {error}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="page-enter max-w-[1140px] mx-auto px-4 sm:px-5 pt-5 sm:pt-6 pb-16 sm:pb-20">
      {/* Unboxed Editorial Context Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5 text-xs text-[var(--mut)] mb-1">
            <span
              className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                analysis.mode === 'gemini'
                  ? 'bg-[var(--ok-tx)]'
                  : 'bg-[var(--accent)]'
              }`}
            />
            <span className="font-medium text-[var(--ink)]">
              {analysis.mode === 'gemini' ? 'Gemini AI' : 'Local Fallback'}
            </span>
            {analysis.fallbackReason && (
              <span className="hidden md:inline text-[var(--mut)] truncate max-w-[440px]">
                — {analysis.fallbackReason}
              </span>
            )}
          </div>
          <p className="m-0 text-[14px] sm:text-[15px] text-[var(--mut)] truncate">
            “{analysis.text}”
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setEditingInput(true)}
            className="br-btn text-xs py-1.5 px-3.5"
          >
            Edit request
          </button>
          <button
            type="button"
            onClick={onOpenExamples}
            className="br-link-btn"
          >
            Examples
          </button>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="br-link-btn"
            >
              Recent ({history.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClear();
              setEditingInput(true);
            }}
            className="br-link-btn"
          >
            New
          </button>
        </div>
      </div>

      {/* Clean Underline Workspace Bar */}
      <div
        role="tablist"
        aria-label="Brief workspaces"
        className="flex items-center gap-5 sm:gap-8 border-b border-[var(--line)] mb-6 sm:mb-8 px-4 -mx-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar"
      >
        {WORKSPACES.map((ws) => {
          const active = workspace === ws.id;
          const badge = badgeCountForWorkspace(ws.id);
          return (
            <button
              key={ws.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectWorkspace(ws.id)}
              className={`relative pb-3.5 pt-1 bg-transparent border-0 border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap text-sm ${
                active
                  ? 'border-[var(--accent)] text-[var(--ink)] font-semibold'
                  : 'border-transparent text-[var(--mut)] hover:text-[var(--ink)] font-medium'
              }`}
            >
              <span className="font-mono text-[11px] opacity-65">{ws.step}</span>
              <span>{ws.label}</span>
              {badge !== null && (
                <span
                  className={`text-[11px] font-mono ${
                    active ? 'text-[var(--accent)]' : 'text-[var(--mut)] opacity-70'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* WORKSPACE 1: REVIEW */}
      {workspace === 'review' && (
        <div className="page-enter space-y-6 sm:space-y-8">
          {/* Open Typographic Metric Strip (zero card boxes) */}
          <div>
            <div className="grid grid-cols-3 divide-x divide-[var(--line)]">
              <button
                type="button"
                onClick={() => setReviewFilter(reviewFilter === 'c' ? 'all' : 'c')}
                className="text-left pr-2 sm:pr-4 py-1 bg-transparent border-0 cursor-pointer group"
              >
                <div className="flex items-baseline gap-1.5 sm:gap-2.5">
                  <span className="font-serif text-[26px] sm:text-[32px] font-bold leading-none text-[var(--ok-tx)]">
                    <CountUp target={counts.c} />
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono text-[var(--mut)]">
                    {pctC}%
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-medium text-[var(--ink)] mt-1 group-hover:text-[var(--ok-tx)] transition-colors">
                  Confirmed
                </div>
                <div className="text-xs text-[var(--mut)] hidden sm:block">
                  Stated by client
                </div>
              </button>

              <button
                type="button"
                onClick={() => setReviewFilter(reviewFilter === 'u' ? 'all' : 'u')}
                className="text-left px-3 sm:px-5 py-1 bg-transparent border-0 cursor-pointer group"
              >
                <div className="flex items-baseline gap-1.5 sm:gap-2.5">
                  <span className="font-serif text-[26px] sm:text-[32px] font-bold leading-none text-[var(--un-tx)]">
                    <CountUp target={counts.u} />
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono text-[var(--mut)]">
                    {pctU}%
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-medium text-[var(--ink)] mt-1 group-hover:text-[var(--un-tx)] transition-colors">
                  Unclear
                </div>
                <div className="text-xs text-[var(--mut)] hidden sm:block">
                  Needs clarity
                </div>
              </button>

              <button
                type="button"
                onClick={() => setReviewFilter(reviewFilter === 'm' ? 'all' : 'm')}
                className="text-left pl-3 sm:pl-5 py-1 bg-transparent border-0 cursor-pointer group"
              >
                <div className="flex items-baseline gap-1.5 sm:gap-2.5">
                  <span className="font-serif text-[26px] sm:text-[32px] font-bold leading-none text-[var(--mi-tx)]">
                    <CountUp target={counts.m} />
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono text-[var(--mut)]">
                    {pctM}%
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-medium text-[var(--ink)] mt-1 group-hover:text-[var(--mi-tx)] transition-colors">
                  Missing
                </div>
                <div className="text-xs text-[var(--mut)] hidden sm:block">
                  Still open
                </div>
              </button>
            </div>

            {/* Thin unified proportion bar */}
            <div className="h-[3px] w-full rounded-full bg-[var(--line)] mt-3.5 overflow-hidden flex">
              {pctC > 0 && (
                <div
                  style={{ width: `${pctC}%` }}
                  className="bg-[var(--ok-tx)] opacity-80 transition-all duration-500"
                />
              )}
              {pctU > 0 && (
                <div
                  style={{ width: `${pctU}%` }}
                  className="bg-[var(--un-tx)] opacity-80 transition-all duration-500"
                />
              )}
              {pctM > 0 && (
                <div
                  style={{ width: `${pctM}%` }}
                  className="bg-[var(--mi-tx)] opacity-75 transition-all duration-500"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-6 lg:gap-10 items-start">
            {/* Left: Simple Box for Original Wording */}
            <section className="br-card p-4 sm:p-5 lg:sticky lg:top-[78px]">
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <h2 className="text-[19px] m-0">Original wording</h2>
                <span className="text-xs text-[var(--mut)]">
                  Click highlight
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-[var(--mut)] mb-3.5 pb-2.5 border-b border-[var(--line)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[var(--ok-tx)]" />
                  Confirmed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[var(--un-tx)]" />
                  Unclear
                </span>
              </div>

              <div className="whitespace-pre-wrap break-words max-h-[46vh] lg:max-h-[calc(100vh-270px)] overflow-auto leading-[1.85] text-[15px] text-[var(--ink)]">
                {segments.map((seg) =>
                  seg.covering.length > 0 ? (
                    <mark
                      key={seg.key}
                      className={`hl-mark ${
                        seg.covering.some((i) => i.label === 'c')
                          ? 'hl-c'
                          : 'hl-u'
                      }`}
                      onClick={() =>
                        handleHighlightClick(seg.covering.map((i) => i.id))
                      }
                    >
                      {seg.slice}
                    </mark>
                  ) : (
                    <Fragment key={seg.key}>{seg.slice}</Fragment>
                  )
                )}
              </div>
            </section>

            {/* Right: Open Decision Ledger & Findings */}
            <section>
              <ReviewPane
                analysis={analysis}
                flashId={flashId}
                filter={reviewFilter}
                onFilterChange={setReviewFilter}
                onNextWorkspace={() => onSelectWorkspace('brief')}
              />
            </section>
          </div>
        </div>
      )}

      {/* WORKSPACE 2: BRIEF */}
      {workspace === 'brief' && (
        <div className="page-enter grid grid-cols-1 lg:grid-cols-[7fr_5fr] gap-6 lg:gap-10 items-start">
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-5 sm:mb-6 pb-3 border-b border-[var(--line)]">
              <div>
                <h2 className="text-[20px] sm:text-[22px] m-0">Structured Brief Editor</h2>
                <p className="text-sm text-[var(--mut)] m-0 mt-0.5">
                  Edit any section below. Unconfirmed topics stay marked until verified.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOriginalInBrief((v) => !v)}
                className="br-link-btn text-[var(--accent)]"
              >
                {showOriginalInBrief ? 'Hide original text' : 'Peek original text'}
              </button>
            </div>

            {showOriginalInBrief && (
              <div className="mb-6 border-l-2 border-[var(--line-strong)] pl-4 py-1 text-sm text-[var(--mut)] whitespace-pre-wrap leading-relaxed">
                {analysis.combinedText}
              </div>
            )}

            <BriefEditorPane
              analysis={analysis}
              onEdit={handleBriefEdit}
            />
          </section>

          <aside className="br-card p-5 lg:sticky lg:top-[78px]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-[17px] m-0">Live Brief Output</h3>
              <span className="text-xs font-mono text-[var(--mut)]">Markdown</span>
            </div>
            <pre className="whitespace-pre-wrap bg-[var(--bg)] p-4 rounded-xl font-mono text-[12.5px] leading-relaxed max-h-[54vh] overflow-auto m-0 text-[var(--ink)]">
              {briefText}
            </pre>
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                type="button"
                onClick={() => onCopy(briefText)}
                className="br-btn br-btn-primary"
              >
                Copy brief
              </button>
              <button
                type="button"
                onClick={() => onPreviewBrief(briefText)}
                className="br-btn"
              >
                Full preview
              </button>
              <button
                type="button"
                onClick={handleDownloadBrief}
                className="br-btn"
              >
                Download .md
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* WORKSPACE 3: CHECKLIST */}
      {workspace === 'checklist' && (
        <div className="page-enter space-y-6 sm:space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[var(--line)]">
            <div>
              <h2 className="text-[20px] sm:text-[22px] m-0">Deliverables &amp; TBC Board</h2>
              <p className="text-sm text-[var(--mut)] m-0 mt-0.5">
                {confirmedChecklistCount} confirmed deliverables · {tbcChecklistCount}{' '}
                items still To Be Confirmed
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto lg:flex-1 lg:max-w-[520px]">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleChecklistAdd();
                  }
                }}
                placeholder="Add deliverable or task..."
                className="br-input flex-1 min-w-0 sm:min-w-[180px]"
              />
              <button type="button" onClick={handleChecklistAdd} className="br-btn">
                Add
              </button>
              <button
                type="button"
                onClick={() =>
                  onCopy(
                    'DELIVERABLES CHECKLIST\n' +
                      analysis.list
                        .map((i) => `${i.done ? '[x] ' : '[ ] '}${i.text}`)
                        .join('\n')
                  )
                }
                className="br-btn br-btn-primary"
              >
                Copy checklist
              </button>
            </div>
          </div>

          <ChecklistBoard
            analysis={analysis}
            onToggle={handleChecklistToggle}
            onEdit={handleChecklistEdit}
            onDelete={handleChecklistDelete}
          />
        </div>
      )}

      {/* WORKSPACE 4: QUESTIONS */}
      {workspace === 'questions' && (
        <div className="page-enter grid grid-cols-1 lg:grid-cols-[6fr_6fr] gap-6 lg:gap-10 items-start">
          <section>
            <div className="mb-4 pb-3 border-b border-[var(--line)]">
              <h2 className="text-[20px] sm:text-[22px] m-0">Clarifying Questions</h2>
              <p className="text-sm text-[var(--mut)] m-0 mt-0.5">
                Untick questions to omit them, or edit wording inline before sending.
              </p>
            </div>

            <div className="divide-y divide-[var(--line)]">
              {visibleQuestions.map((q) => (
                <div key={q.id} className="flex gap-3 items-start py-2.5">
                  <input
                    type="checkbox"
                    checked={q.on}
                    onChange={(e) => handleQuestionToggle(q.id, e.target.checked)}
                    aria-label="Include question"
                    className="w-[17px] h-[17px] mt-1.5 shrink-0 accent-[var(--accent)]"
                  />
                  <div className="flex-1 min-w-0">
                    <AutoTextarea
                      ariaLabel="Question text"
                      singleLine
                      value={q.t}
                      onChange={(e) => handleQuestionEdit(q.id, e.target.value)}
                      className={!q.on ? 'opacity-45 text-[var(--mut)]' : 'text-[var(--ink)]'}
                    />
                  </div>
                </div>
              ))}
            </div>

            {analysis.qs.length > 8 && !analysis.all && (
              <button
                type="button"
                onClick={handleShowAllQuestions}
                className="br-btn mt-4"
              >
                Show {analysis.qs.length - 8} more
              </button>
            )}
          </section>

          <aside className="br-card p-5 lg:sticky lg:top-[78px]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-[18px] m-0">Client Message Preview</h3>
              <span className="text-xs font-mono text-[var(--mut)]">
                {activeQuestionsCount} selected
              </span>
            </div>
            <pre className="whitespace-pre-wrap bg-[var(--bg)] p-4 rounded-xl font-sans text-[14px] leading-relaxed max-h-[54vh] overflow-auto m-0 text-[var(--ink)]">
              {questionsText || 'No questions selected.'}
            </pre>
            <div className="flex flex-wrap gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => onCopy(questionsText)}
                className="br-btn br-btn-primary"
              >
                Copy message
              </button>
              <button
                type="button"
                onClick={() =>
                  onPreviewQuestions(questionsText || 'No questions selected.')
                }
                className="br-btn"
              >
                Full preview
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}

function ReviewPane({ analysis, flashId, filter, onFilterChange, onNextWorkspace }) {
  const confirmed = analysis.items.filter((i) => i.label === 'c');
  const unclear = analysis.items.filter((i) => i.label === 'u');
  const missing = TOPICS.filter(([k]) => analysis.st[k] === 'm');

  const showConfirmed = filter === 'all' || filter === 'c';
  const showUnclear = filter === 'all' || filter === 'u';
  const showMissing = filter === 'all' || filter === 'm';

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
          {[
            ['all', 'All'],
            ['c', `Confirmed (${confirmed.length})`],
            ['u', `Unclear (${unclear.length})`],
            ['m', `Missing (${missing.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onFilterChange(key)}
              className={`pb-1 bg-transparent border-0 border-b-2 cursor-pointer transition-colors ${
                filter === key
                  ? 'border-[var(--accent)] text-[var(--ink)] font-semibold'
                  : 'border-transparent text-[var(--mut)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onNextWorkspace}
          className="br-link-btn text-[var(--accent)] px-0 text-xs sm:text-sm"
        >
          Continue to Brief →
        </button>
      </div>

      {/* Compact Findings List */}
      <div className="space-y-4">
        {showConfirmed && confirmed.length > 0 && (
          <div>
            <h3 className="text-[12px] font-sans font-semibold uppercase tracking-wider m-0 mb-1.5 text-[var(--ok-tx)]">
              Confirmed ({confirmed.length}) · Stated in the request
            </h3>
            <div className="divide-y divide-[var(--line)]">
              {confirmed.map((item) => (
                <div
                  key={item.id}
                  id={`it-${item.id}`}
                  className={`it-row flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 ${
                    flashId === item.id ? 'hl' : ''
                  }`}
                >
                  <span className="text-[14.5px] text-[var(--ink)] italic">
                    “{item.quote}”
                  </span>
                  <span className="text-xs text-[var(--ok-tx)] shrink-0">
                    {getTopicName(item.topic)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {showUnclear && unclear.length > 0 && (
          <div>
            <h3 className="text-[12px] font-sans font-semibold uppercase tracking-wider m-0 mb-1.5 text-[var(--un-tx)]">
              Unclear ({unclear.length}) · Vague wording to clarify
            </h3>
            <div className="divide-y divide-[var(--line)]">
              {unclear.map((item) => (
                <div
                  key={item.id}
                  id={`it-${item.id}`}
                  className={`it-row flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 ${
                    flashId === item.id ? 'hl' : ''
                  }`}
                >
                  <span className="text-[14.5px] text-[var(--ink)] italic">
                    “{item.quote}”
                  </span>
                  <span className="text-xs text-[var(--un-tx)] shrink-0">
                    {getTopicName(item.topic)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {showMissing && (
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <h3 className="text-[12px] font-sans font-semibold uppercase tracking-wider m-0 text-[var(--mi-tx)]">
                Missing decisions ({missing.length})
              </h3>
              {missing.length > 0 && (
                <span className="text-[11.5px] text-[var(--mut)]">
                  Not mentioned · To be confirmed
                </span>
              )}
            </div>
            {missing.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0 divide-[var(--line)]">
                {missing.map(([k, name]) => (
                  <div
                    key={k}
                    className="py-1.5 border-b border-[var(--line)] flex items-center justify-between gap-2"
                  >
                    <span className="text-[13.5px] text-[var(--ink)] truncate">
                      {name}
                    </span>
                    <span className="text-[11.5px] text-[var(--mi-tx)] shrink-0">
                      TBC
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--mut)] m-0">
                Nothing important is missing.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function AutoTextarea({ id, ariaLabel, value, onChange, singleLine = false, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const syncHeight = () => {
      const el = ref.current;
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    };
    syncHeight();
    window.addEventListener('resize', syncHeight);
    return () => window.removeEventListener('resize', syncHeight);
  }, [value]);

  return (
    <textarea
      ref={ref}
      id={id}
      aria-label={ariaLabel}
      rows={1}
      value={value}
      onChange={onChange}
      onKeyDown={
        singleLine
          ? (e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }
          : undefined
      }
      className={`w-full resize-none overflow-hidden bg-transparent border-0 border-b border-transparent hover:border-[var(--line-strong)] focus:border-[var(--accent)] focus:outline-none py-1 px-0 text-[14.5px] leading-relaxed transition-colors ${className}`}
    />
  );
}

function BriefEditorPane({ analysis, onEdit }) {
  const [viewMode, setViewMode] = useState('all');

  const statusMeta = {
    c: { label: 'Confirmed', dot: 'bg-[var(--ok-tx)]', text: 'text-[var(--ok-tx)]' },
    u: { label: 'Unclear', dot: 'bg-[var(--un-tx)]', text: 'text-[var(--un-tx)]' },
    m: { label: 'To be confirmed', dot: 'bg-[var(--mi-tx)]', text: 'text-[var(--mi-tx)]' },
    e: { label: 'Edited by you', dot: 'bg-[var(--ed-tx)]', text: 'text-[var(--ed-tx)]' },
  };

  const indexed = analysis.brief.map((b, idx) => ({ ...b, idx }));
  const activeCount = indexed.filter((b) => b.s !== 'm' || b.v !== b.orig).length;
  const openCount = indexed.length - activeCount;

  const visible = indexed.filter((b) => {
    const isActive = b.s !== 'm' || b.v !== b.orig;
    if (viewMode === 'active') return isActive;
    if (viewMode === 'open') return !isActive;
    return true;
  });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm mb-3 pb-2 border-b border-[var(--line)]">
        {[
          ['all', `All topics (${indexed.length})`],
          ['active', `Stated & edited (${activeCount})`],
          ['open', `Open TBC (${openCount})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setViewMode(key)}
            className={`pb-1 bg-transparent border-0 border-b-2 cursor-pointer transition-colors ${
              viewMode === key
                ? 'border-[var(--accent)] text-[var(--ink)] font-semibold'
                : 'border-transparent text-[var(--mut)] hover:text-[var(--ink)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="divide-y divide-[var(--line)]">
        {visible.map((b) => {
          const edited = b.v !== b.orig;
          const meta = statusMeta[edited ? 'e' : b.s];
          const isDefaultTbc = b.v.trim() === 'To be confirmed';

          return (
            <div
              key={b.k}
              className="py-3 flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-5 rounded-md transition-colors hover:bg-[var(--hover-bg)] px-2 -mx-2"
            >
              <label
                htmlFor={`b-${b.k}`}
                className="sm:w-[210px] shrink-0 pt-1 cursor-pointer"
              >
                <span className="block text-[13.5px] font-semibold text-[var(--ink)] leading-snug">
                  {b.name}
                </span>
                <span className={`inline-flex items-center gap-1.5 text-[11.5px] mt-0.5 ${meta.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                  {meta.label}
                </span>
              </label>

              <div className="flex-1 min-w-0">
                <AutoTextarea
                  id={`b-${b.k}`}
                  value={b.v}
                  onChange={(e) => onEdit(b.idx, e.target.value)}
                  className={isDefaultTbc ? 'text-[var(--mut)] italic' : 'text-[var(--ink)]'}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChecklistBoard({ analysis, onToggle, onEdit, onDelete }) {
  const deliverables = analysis.list.filter((item) => !item.tbc);
  const tbcItems = analysis.list.filter((item) => item.tbc);

  const renderGroup = (title, emptyText, items, accentClass) => (
    <section>
      <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[var(--line)]">
        <h3 className={`text-[18px] m-0 ${accentClass}`}>{title}</h3>
        <span className="text-xs font-mono text-[var(--mut)]">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-[var(--mut)] m-0 py-2">{emptyText}</p>
      ) : (
        <div className="divide-y divide-[var(--line)]">
          {items.map((item) => (
            <div key={item.id} className="flex gap-3 items-start py-2.5">
              <input
                type="checkbox"
                checked={item.done}
                onChange={(e) => onToggle(item.id, e.target.checked)}
                aria-label="Done"
                className="w-[17px] h-[17px] mt-1.5 shrink-0 accent-[var(--accent)]"
              />
              <div className="flex-1 min-w-0">
                <AutoTextarea
                  ariaLabel="Checklist item"
                  singleLine
                  value={item.text}
                  onChange={(e) => onEdit(item.id, e.target.value)}
                  className={item.done ? 'line-through opacity-50 text-[var(--mut)]' : 'text-[var(--ink)]'}
                />
              </div>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label="Delete item"
                className="br-link-btn text-xs px-2 py-1.5 mt-0.5 shrink-0 hover:text-[var(--mi-tx)]"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-start">
      {renderGroup(
        'Confirmed Deliverables',
        'No confirmed deliverables yet. Add one above or clarify open topics.',
        deliverables,
        'text-[var(--ok-tx)]'
      )}
      {renderGroup(
        'Open / To Be Confirmed (TBC)',
        'All 11 topics are confirmed.',
        tbcItems,
        'text-[var(--mi-tx)]'
      )}
    </div>
  );
}
