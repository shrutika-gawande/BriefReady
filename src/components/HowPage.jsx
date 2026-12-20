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
    <section className="page-enter max-w-[1180px] mx-auto px-5 pt-8 pb-16">
      <p className="text-[var(--eyebrow)] font-semibold tracking-[0.14em] text-[12px] uppercase m-0 mb-1.5">
        From message to brief
      </p>
      <h1 className="text-[36px] leading-tight m-0 mb-6">
        How it <span className="gt">works</span>
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STEPS.map((step) => (
          <div
            key={step.n}
            className="br-card p-5 transition-colors hover:border-[var(--line-strong)]"
          >
            <div className="w-9 h-9 rounded-full border border-[var(--line-strong)] bg-[var(--surface-2)] text-[var(--accent)] grid place-items-center font-mono text-xs font-semibold mb-3.5">
              {step.n}
            </div>
            <h3 className="m-0 mb-1.5 text-[17px]">{step.title}</h3>
            <p className="m-0 text-sm text-[var(--mut)] leading-relaxed">
              {step.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-7">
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
