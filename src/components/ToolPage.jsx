import { Fragment, useMemo, useRef, useState } from 'react';
import { EXAMPLES, TOPICS } from '../lib/topics.js';
import { getTopicName } from '../lib/schema.js';
import { CountUp } from './CountUp.jsx';

const STATUS_META = {
  c: { icon: '✓', title: 'Confirmed', sub: 'Stated by the client', cls: 'sum-c' },
  u: { icon: '!', title: 'Unclear', sub: 'Vague wording to clarify', cls: 'sum-u' },
  m: { icon: '?', title: 'Missing', sub: 'Decisions still open', cls: 'sum-m' },
};

const TABS = ['Review', 'Brief', 'Checklist', 'Questions'];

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
  tab,
  loading,
  error,
  history,
  onChangeText,
  onChangeReply,
  onToggleLocalOnly,
  onAnalyze,
  onClear,
  onSelectTab,
  onUpdateAnalysis,
  onOpenExamples,
  onOpenHistory,
  onPreviewBrief,
  onPreviewQuestions,
  onCopy,
}) {
  const [showReply, setShowReply] = useState(Boolean(reply));
  const [newItemText, setNewItemText] = useState('');
  const [flashId, setFlashId] = useState(null);
  const resultsRef = useRef(null);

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
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const handleHighlightClick = (ids) => {
    if (!ids.length) return;
    onSelectTab(0);
    const targetId = ids[0];
    setFlashId(null);
    setTimeout(() => {
      setFlashId(targetId);
      const el = document.getElementById(`it-${targetId}`);
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 40);
  };

  const briefText = () => {
    if (!analysis) return '';
    return (
      'PROJECT BRIEF (DRAFT)\n\n' +
      analysis.brief
        .map((b) => `${b.name.toUpperCase()}\n${b.v}`)
        .join('\n\n') +
      '\n\nORIGINAL REQUEST (verbatim)\n' +
      analysis.combinedText
    );
  };

  const questionsText = () => {
    if (!analysis) return '';
    const selected = analysis.qs.filter((q) => q.on);
    if (!selected.length) return '';
    return (
      'Hi, before I start, could you clarify a few points?\n\n' +
      selected.map((q, idx) => `${idx + 1}. ${q.t}`).join('\n') +
      '\n\nThank you!'
    );
  };

  const handleDownloadBrief = () => {
    const blob = new Blob([briefText()], { type: 'text/markdown' });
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
  const visibleQuestions = analysis
    ? analysis.all
      ? analysis.qs
      : analysis.qs.slice(0, 8)
    : [];

  return (
    <section className="page-enter max-w-[1180px] mx-auto px-5 pt-7 pb-16">
      <p className="text-[#9B8CFF] font-extrabold tracking-[0.14em] text-[13px] uppercase m-0 mb-1.5">
        Review a client request
      </p>
      <h1 className="text-[36px] leading-tight m-0 mb-4">
        Review a <span className="gt">request</span>
      </h1>

      <div className="br-card p-5 mb-[18px]">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-1.5">
          <label htmlFor="inp" className="text-sm text-[var(--mut)]">
            Paste one project request (English works best, up to 6000 characters)
          </label>
          <span className="text-xs text-[var(--mut)]">
            {text.length} / 6000
          </span>
        </div>

        <textarea
          id="inp"
          rows={5}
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
          className="br-input"
        />

        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowReply((s) => !s)}
            className="text-sm font-semibold text-[#9B8CFF] bg-transparent border-0 p-0 cursor-pointer hover:underline"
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

        <div className="flex flex-wrap items-center gap-2.5 mt-3.5">
          <button
            type="button"
            onClick={handleAnalyzeClick}
            disabled={loading}
            className="br-btn br-btn-primary"
          >
            {loading ? 'Analysing…' : 'Review request ✨'}
          </button>
          <button type="button" onClick={onOpenExamples} className="br-btn">
            Examples
          </button>
          {history.length > 0 && (
            <button type="button" onClick={onOpenHistory} className="br-btn">
              Recent ({history.length})
            </button>
          )}
          <button type="button" onClick={onClear} className="br-btn">
            Clear
          </button>

          <label className="ml-auto inline-flex items-center gap-2 text-sm text-[var(--mut)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={localOnly}
              onChange={(e) => onToggleLocalOnly(e.target.checked)}
              className="accent-[var(--v)] w-4 h-4"
            />
            Local-only mode (0 bytes sent)
          </label>
        </div>

        <div className="mt-2 flex flex-wrap justify-between items-center gap-2">
          <span className="text-xs text-[var(--mut)]">
            Ctrl+Enter also works · Saved automatically in browser storage
          </span>
        </div>

        {error && (
          <div role="alert" className="text-[var(--mit)] mt-2.5 font-semibold">
            {error}
          </div>
        )}
      </div>

      {analysis && (
        <div ref={resultsRef}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className={`tag ${
                analysis.mode === 'gemini' ? 'tag-c' : 'tag-e'
              }`}
            >
              {analysis.mode === 'gemini'
                ? 'Gemini AI · Schema Validated'
                : 'Local Fallback Analyzer · Schema Validated'}
            </span>
            {analysis.fallbackReason && (
              <span className="text-[var(--mut)]">{analysis.fallbackReason}</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-[18px]">
            {(['c', 'u', 'm']).map((k, idx) => {
              const meta = STATUS_META[k];
              const val = counts[k];
              const pct = Math.round((val / totalCount) * 100);
              return (
                <div
                  key={k}
                  className={`sum-card ${meta.cls}`}
                  style={{ animationDelay: `${idx * 120}ms` }}
                >
                  <b className="num">
                    <CountUp target={val} />
                  </b>
                  <em className="not-italic font-extrabold flex items-center gap-2 mt-2">
                    <span className="w-[22px] h-[22px] rounded-full bg-[var(--ac)] text-[#13121C] grid place-items-center text-[13px]">
                      {meta.icon}
                    </span>
                    {meta.title}
                  </em>
                  <small className="block text-[var(--mut)] font-medium mt-0.5">
                    {meta.sub}
                  </small>
                  <span className="sum-bar block h-1.5 rounded-full bg-[var(--line)] mt-3 overflow-hidden">
                    <i style={{ width: `${pct}%` }} />
                  </span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-[18px] items-start">
            <section className="br-card p-5 md:sticky md:top-[84px]">
              <h2 className="text-[22px] m-0 mb-2">Original wording</h2>
              <p className="text-sm text-[var(--mut)] m-0 mb-3">
                <mark className="hl-mark hl-c">Confirmed</mark>{' '}
                <mark className="hl-mark hl-u">Unclear</mark> Click a highlight
                to jump to its card.
              </p>
              <div className="whitespace-pre-wrap break-words max-h-[50vh] md:max-h-[calc(100vh-240px)] min-h-[120px] overflow-auto leading-[1.8]">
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

            <section className="br-card p-5">
              <div className="flex gap-1.5 flex-wrap mb-3.5" role="tablist">
                {TABS.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={tab === idx}
                    onClick={() => onSelectTab(idx)}
                    className={`br-btn text-sm ${
                      tab === idx
                        ? '!bg-[var(--v)] !text-[#1A1209] !border-transparent'
                        : ''
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div aria-live="polite">
                {tab === 0 && (
                  <ReviewPane
                    analysis={analysis}
                    flashId={flashId}
                  />
                )}

                {tab === 1 && (
                  <BriefPane
                    analysis={analysis}
                    onEdit={handleBriefEdit}
                    onCopy={() => onCopy(briefText())}
                    onPreview={() => onPreviewBrief(briefText())}
                    onDownload={handleDownloadBrief}
                  />
                )}

                {tab === 2 && (
                  <ChecklistPane
                    analysis={analysis}
                    newItemText={newItemText}
                    onChangeNewItem={setNewItemText}
                    onToggle={handleChecklistToggle}
                    onEdit={handleChecklistEdit}
                    onDelete={handleChecklistDelete}
                    onAdd={handleChecklistAdd}
                    onCopy={() =>
                      onCopy(
                        'DELIVERABLES CHECKLIST\n' +
                          analysis.list
                            .map((i) => `${i.done ? '[x] ' : '[ ] '}${i.text}`)
                            .join('\n')
                      )
                    }
                  />
                )}

                {tab === 3 && (
                  <QuestionsPane
                    analysis={analysis}
                    visibleQuestions={visibleQuestions}
                    onToggle={handleQuestionToggle}
                    onEdit={handleQuestionEdit}
                    onShowMore={handleShowAllQuestions}
                    onCopy={() => onCopy(questionsText())}
                    onPreview={() =>
                      onPreviewQuestions(
                        questionsText() || 'No questions selected.'
                      )
                    }
                  />
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </section>
  );
}

function ReviewPane({ analysis, flashId }) {
  const confirmed = analysis.items.filter((i) => i.label === 'c');
  const unclear = analysis.items.filter((i) => i.label === 'u');
  const missing = TOPICS.filter(([k]) => analysis.st[k] === 'm');

  let delay = 0;

  return (
    <div>
      <div className="mb-5 p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--line)]">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#9B8CFF]">
            Decision checklist (11 topics)
          </span>
          <span className="text-xs text-[var(--mut)]">
            {analysis.decisions.filter((d) => d.status === 'c').length} / 11
            confirmed
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {analysis.decisions.map((d) => (
            <span
              key={d.topic}
              className={`tag ${
                d.status === 'c'
                  ? 'tag-c'
                  : d.status === 'u'
                  ? 'tag-u'
                  : 'tag-m'
              }`}
              title={`${d.name}: ${
                d.status === 'c'
                  ? 'Confirmed'
                  : d.status === 'u'
                  ? 'Unclear'
                  : 'Missing'
              }`}
            >
              {d.status === 'c' ? '✓' : d.status === 'u' ? '!' : '?'} {d.name}
            </span>
          ))}
        </div>
      </div>

      {confirmed.length > 0 && (
        <>
          <h2 className="text-[22px] m-0 mb-2.5">
            Confirmed ({confirmed.length})
          </h2>
          {confirmed.map((item) => (
            <div
              key={item.id}
              id={`it-${item.id}`}
              style={{ '--d': delay++ }}
              className={`it-card ${flashId === item.id ? 'hl' : ''}`}
            >
              <span className="tag tag-c">Confirmed</span>{' '}
              <span className="text-sm text-[var(--mut)]">
                {getTopicName(item.topic)}
              </span>
              <b className="block mt-1">Stated in the request</b>
              <span className="text-[var(--mut)] italic">
                “{item.quote}”
              </span>
            </div>
          ))}
        </>
      )}

      {unclear.length > 0 && (
        <>
          <h2 className="text-[22px] m-0 mt-4 mb-2.5">
            Unclear ({unclear.length})
          </h2>
          {unclear.map((item) => (
            <div
              key={item.id}
              id={`it-${item.id}`}
              style={{ '--d': delay++ }}
              className={`it-card ${flashId === item.id ? 'hl' : ''}`}
            >
              <span className="tag tag-u">Unclear</span>{' '}
              <span className="text-sm text-[var(--mut)]">
                {getTopicName(item.topic)}
              </span>
              <b className="block mt-1">
                Vague wording: what exactly does it mean?
              </b>
              <span className="text-[var(--mut)] italic">
                “{item.quote}”
              </span>
            </div>
          ))}
        </>
      )}

      <h2 className="text-[22px] m-0 mt-4 mb-2.5">
        Missing decisions ({missing.length})
      </h2>
      {missing.length > 0 ? (
        missing.map(([k, name]) => (
          <div key={k} style={{ '--d': delay++ }} className="it-card">
            <span className="tag tag-m">Missing</span>{' '}
            <b className="block mt-1">{name}: To be confirmed</b>
            <span className="text-[var(--mut)] italic">
              Not mentioned in the request
            </span>
          </div>
        ))
      ) : (
        <p className="text-sm text-[var(--mut)]">
          Nothing important is missing. 🎉
        </p>
      )}
    </div>
  );
}

function BriefPane({ analysis, onEdit, onCopy, onPreview, onDownload }) {
  const statusLabel = { c: 'Confirmed', u: 'Unclear', m: 'To be confirmed' };

  return (
    <div>
      {analysis.brief.map((b, i) => {
        const edited = b.v !== b.orig;
        const rows = Math.min(6, b.v.split('\n').length + 1);
        return (
          <div key={b.k} className="mb-3.5">
            <label
              htmlFor={`b-${b.k}`}
              className="flex justify-between gap-2 font-bold mb-1"
            >
              <span>{b.name}</span>
              <span className={`tag tag-${edited ? 'e' : b.s}`}>
                {edited ? 'Edited by you' : statusLabel[b.s]}
              </span>
            </label>
            <textarea
              id={`b-${b.k}`}
              rows={rows}
              value={b.v}
              onChange={(e) => onEdit(i, e.target.value)}
              className="br-input"
            />
          </div>
        );
      })}
      <div className="flex flex-wrap gap-2.5 mt-3.5">
        <button
          type="button"
          onClick={onCopy}
          className="br-btn br-btn-primary"
        >
          Copy brief
        </button>
        <button type="button" onClick={onPreview} className="br-btn">
          Preview
        </button>
        <button type="button" onClick={onDownload} className="br-btn">
          Download
        </button>
      </div>
    </div>
  );
}

function ChecklistPane({
  analysis,
  newItemText,
  onChangeNewItem,
  onToggle,
  onEdit,
  onDelete,
  onAdd,
  onCopy,
}) {
  return (
    <div>
      <p className="text-sm text-[var(--mut)] m-0 mb-3">
        Only confirmed items are deliverables. Everything else is marked To be
        confirmed.
      </p>
      {analysis.list.map((item) => (
        <div key={item.id} className="flex gap-2 items-center mb-2">
          <input
            type="checkbox"
            checked={item.done}
            onChange={(e) => onToggle(item.id, e.target.checked)}
            aria-label="Done"
            className="w-[22px] h-[22px] shrink-0 accent-[var(--v)]"
          />
          <input
            type="text"
            value={item.text}
            onChange={(e) => onEdit(item.id, e.target.value)}
            aria-label="Checklist item"
            className={`br-input ${
              item.done ? 'line-through opacity-55' : ''
            }`}
          />
          {item.tbc && <span className="tag tag-m">TBC</span>}
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label="Delete item"
            className="br-btn px-3 py-2"
          >
            ✕
          </button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2.5 mt-3.5">
        <input
          type="text"
          value={newItemText}
          onChange={(e) => onChangeNewItem(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onAdd();
            }
          }}
          placeholder="Add an item"
          className="br-input flex-1 min-w-[180px]"
        />
        <button type="button" onClick={onAdd} className="br-btn">
          Add
        </button>
        <button
          type="button"
          onClick={onCopy}
          className="br-btn br-btn-primary"
        >
          Copy checklist
        </button>
      </div>
    </div>
  );
}

function QuestionsPane({
  analysis,
  visibleQuestions,
  onToggle,
  onEdit,
  onShowMore,
  onCopy,
  onPreview,
}) {
  return (
    <div>
      <p className="text-sm text-[var(--mut)] m-0 mb-3">
        Untick a question to leave it out. Edit any wording before copying.
      </p>
      {visibleQuestions.map((q) => (
        <div key={q.id} className="flex gap-2 items-center mb-2">
          <input
            type="checkbox"
            checked={q.on}
            onChange={(e) => onToggle(q.id, e.target.checked)}
            aria-label="Include question"
            className="w-[22px] h-[22px] shrink-0 accent-[var(--v)]"
          />
          <input
            type="text"
            value={q.t}
            onChange={(e) => onEdit(q.id, e.target.value)}
            aria-label="Question text"
            className="br-input"
          />
        </div>
      ))}
      {analysis.qs.length > 8 && !analysis.all && (
        <button type="button" onClick={onShowMore} className="br-btn mt-2">
          Show {analysis.qs.length - 8} more
        </button>
      )}
      <div className="flex flex-wrap gap-2.5 mt-3.5">
        <button
          type="button"
          onClick={onCopy}
          className="br-btn br-btn-primary"
        >
          Copy questions
        </button>
        <button type="button" onClick={onPreview} className="br-btn">
          Preview message
        </button>
      </div>
    </div>
  );
}
