const STEPS = [
  {
    n: '01',
    title: 'Paste',
    desc: 'Drop in a project request from chat or email, plus an optional client reply.',
  },
  {
    n: '02',
    title: 'Analyse',
    desc: 'Gemini JSON extraction (with retry, schema validation, and local fallback) maps exact quotes.',
  },
  {
    n: '03',
    title: 'Review & Brief',
    desc: 'Inspect the 11-topic decision checklist and refine each brief section in its own workspace.',
  },
  {
    n: '04',
    title: 'Checklist & Questions',
    desc: 'Separate confirmed deliverables from TBC items and preview your client follow-up message.',
  },
];

export function HowPage({ onNavigate }) {
  return (
    <section className="page-enter max-w-[1140px] mx-auto px-4 sm:px-5 pt-6 sm:pt-10 pb-14 sm:pb-20">
      <p className="text-[var(--eyebrow)] font-semibold tracking-[0.14em] text-[12px] uppercase m-0 mb-1.5">
        From message to brief
      </p>
      <h1 className="text-[30px] sm:text-[36px] leading-tight m-0 mb-7 sm:mb-10">
        How it <span className="gt">works</span>
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {STEPS.map((step) => (
          <div
            key={step.n}
            className="border-t border-[var(--line-strong)] pt-5"
          >
            <span className="font-mono text-xs text-[var(--accent)] tracking-wider block mb-2.5">
              {step.n}
            </span>
            <h3 className="m-0 mb-2 text-[18px]">{step.title}</h3>
            <p className="m-0 text-sm text-[var(--mut)] leading-relaxed">
              {step.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 pt-6 border-t border-[var(--line)]">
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
      </div>
    </section>
  );
}
