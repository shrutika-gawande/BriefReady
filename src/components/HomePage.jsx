import { CountUp } from './CountUp.jsx';

const FEATURES = [
  {
    num: '01',
    title: 'Quotes everything',
    desc: 'Every confirmed point shows the client’s own words, highlighted directly in the original message.',
  },
  {
    num: '02',
    title: 'Flags the fuzzy',
    desc: 'Subjective words like “modern”, “simple” and “ASAP” are caught before they become costly assumptions.',
  },
  {
    num: '03',
    title: 'Asks, never assumes',
    desc: 'Move cleanly through dedicated Review, Brief, Checklist and Questions workspaces.',
  },
];

export function HomePage({ onNavigate, onTryExample }) {
  return (
    <section className="page-enter max-w-[1180px] mx-auto px-5 pt-8 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center min-h-[58vh] py-4">
        <div>
          <span className="inline-flex items-center gap-2 border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--eyebrow)] font-medium text-[12px] tracking-[0.04em] uppercase rounded-full px-3.5 py-1.5 mb-5">
            Gemini JSON · Schema Validated · 11 Topics Checked
          </span>
          <h1 className="text-[clamp(34px,5vw,56px)] leading-[1.08] m-0 mb-4 tracking-[-1.2px]">
            Turn vague requests into <span className="gt">clear briefs</span>
          </h1>
          <p className="text-[17.5px] text-[var(--mut)] max-w-[500px] m-0 leading-relaxed">
            Paste what your client wrote. BriefReady separates what is
            confirmed, what is fuzzy and what is missing—then guides you through
            review, brief drafting, deliverables and client questions.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <a
              href="#tool"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('tool');
              }}
              className="br-btn br-btn-primary no-underline px-5 py-2.5"
            >
              Open workspace →
            </a>
            <button
              type="button"
              onClick={onTryExample}
              className="br-btn px-5 py-2.5"
            >
              See an example
            </button>
          </div>
        </div>

        <div className="space-y-3" aria-hidden="true">
          <div className="fc-quiet flex items-start justify-between gap-4">
            <div>
              <span className="tag tag-c">Confirmed</span>
              <p className="m-0 mt-2 text-sm text-[var(--ink)] font-medium">
                “a contact form and our menu”
              </p>
              <span className="text-xs text-[var(--mut)]">
                Explicitly stated in client request
              </span>
            </div>
            <span className="text-xs text-[var(--mut)] font-mono">Features</span>
          </div>

          <div className="fc-quiet flex items-start justify-between gap-4">
            <div>
              <span className="tag tag-u">Unclear</span>
              <p className="m-0 mt-2 text-sm text-[var(--ink)] font-medium">
                “modern” · “ASAP”
              </p>
              <span className="text-xs text-[var(--mut)]">
                Flagged for clarification before scoping
              </span>
            </div>
            <span className="text-xs text-[var(--mut)] font-mono">
              Design / Time
            </span>
          </div>

          <div className="fc-quiet flex items-start justify-between gap-4">
            <div>
              <span className="tag tag-m">Missing</span>
              <p className="m-0 mt-2 text-sm text-[var(--ink)] font-medium">
                Budget &amp; Definition of done
              </p>
              <span className="text-xs text-[var(--mut)]">
                Marked To be confirmed automatically
              </span>
            </div>
            <span className="text-xs text-[var(--mut)] font-mono">Open</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        {FEATURES.map((f) => (
          <div key={f.num} className="br-card p-5 transition-colors hover:border-[var(--line-strong)]">
            <span className="text-xs font-mono text-[var(--accent)] tracking-wider block mb-2.5">
              {f.num}
            </span>
            <h3 className="m-0 mb-1.5 text-[18px]">{f.title}</h3>
            <p className="m-0 text-sm text-[var(--mut)] leading-relaxed">
              {f.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
        <div className="sum-card sum-c">
          <b className="num">
            <CountUp target={11} />
          </b>
          <span className="mt-1.5 block text-sm text-[var(--mut)]">
            project topics checked
          </span>
        </div>
        <div className="sum-card sum-u">
          <b className="num">
            <CountUp target={4} />
          </b>
          <span className="mt-1.5 block text-sm text-[var(--mut)]">
            focused studio workspaces
          </span>
        </div>
        <div className="sum-card sum-m">
          <b className="num">
            <CountUp target={100} />%
          </b>
          <span className="mt-1.5 block text-sm text-[var(--mut)]">
            schema-validated &amp; fallback ready
          </span>
        </div>
      </div>
    </section>
  );
}
