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
    <section className="page-enter max-w-[1140px] mx-auto px-4 sm:px-5 pt-5 sm:pt-8 pb-12 sm:pb-16">
      {/* Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center min-h-[50vh] py-2 sm:py-4">
        <div>
          <span className="inline-flex items-center gap-2 text-[var(--eyebrow)] font-semibold text-[11px] sm:text-[11.5px] tracking-[0.1em] sm:tracking-[0.12em] uppercase mb-3 sm:mb-4">
            Gemini JSON · Schema Validated · 11 Topics Checked
          </span>
          <h1 className="text-[clamp(30px,5vw,56px)] leading-[1.08] m-0 mb-4 tracking-[-1px] sm:tracking-[-1.2px]">
            Turn vague requests into <span className="gt">clear briefs</span>
          </h1>
          <p className="text-[16px] sm:text-[17.5px] text-[var(--mut)] max-w-[500px] m-0 leading-relaxed">
            Paste what your client wrote. BriefReady separates what is
            confirmed, what is fuzzy and what is missing—then guides you through
            review, brief drafting, deliverables and client questions.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-6 sm:mt-7">
            <a
              href="#tool"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('tool');
              }}
              className="br-btn br-btn-primary no-underline px-5 py-2.5 flex-1 sm:flex-initial"
            >
              Open workspace →
            </a>
            <button
              type="button"
              onClick={onTryExample}
              className="br-btn px-5 py-2.5 flex-1 sm:flex-initial"
            >
              See an example
            </button>
          </div>
        </div>

        {/* Floating preview cards (stacked cleanly on mobile, staggered on sm+) */}
        <div className="flex flex-col gap-3 sm:block sm:relative sm:h-[330px]" aria-hidden="true">
          <div className="fc sm:top-[10px] sm:left-[10px]">
            <span className="tag tag-u">Unclear</span>
            <i className="mt-1.5">“modern”</i>
            <span className="text-sm text-[var(--ink)]">Which style do you mean?</span>
          </div>

          <div
            className="fc sm:top-[112px] sm:right-0"
            style={{ animationDelay: '-1.8s' }}
          >
            <span className="tag tag-c">Confirmed</span>
            <i className="mt-1.5">“a contact form”</i>
            <span className="text-sm text-[var(--ink)]">Stated by the client</span>
          </div>

          <div
            className="fc sm:top-[220px] sm:left-[44px]"
            style={{ animationDelay: '-3.4s' }}
          >
            <span className="tag tag-m">Missing</span>
            <i className="mt-1.5">Budget</i>
            <span className="text-sm text-[var(--ink)]">To be confirmed</span>
          </div>
        </div>
      </div>

      {/* Open 3-column editorial feature strip (no boxes) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10 pt-2">
        {FEATURES.map((f) => (
          <div
            key={f.num}
            className="border-t border-[var(--line-strong)] pt-5"
          >
            <span className="text-xs font-mono text-[var(--accent)] tracking-wider block mb-2">
              {f.num}
            </span>
            <h3 className="m-0 mb-2 text-[19px]">{f.title}</h3>
            <p className="m-0 text-sm text-[var(--mut)] leading-relaxed">
              {f.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Open typographic stat bar (no boxes) */}
      <div className="mt-12 border-t border-b border-[var(--line)] py-7 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x divide-[var(--line)]">
        <div className="sm:pr-8">
          <b className="font-serif text-[38px] font-bold leading-none text-[var(--ok-tx)] block">
            <CountUp target={11} />
          </b>
          <span className="mt-1.5 block text-sm text-[var(--mut)]">
            project topics checked
          </span>
        </div>

        <div className="sm:px-8">
          <b className="font-serif text-[38px] font-bold leading-none text-[var(--un-tx)] block">
            <CountUp target={4} />
          </b>
          <span className="mt-1.5 block text-sm text-[var(--mut)]">
            focused studio workspaces
          </span>
        </div>

        <div className="sm:pl-8">
          <b className="font-serif text-[38px] font-bold leading-none text-[var(--mi-tx)] block">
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
