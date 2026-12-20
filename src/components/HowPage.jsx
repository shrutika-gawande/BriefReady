const STEPS = [
  {
    n: 1,
    title: 'Paste',
    desc: 'Drop in a project request from chat or email, plus an optional client reply.',
  },
  {
    n: 2,
    title: 'Analyse',
    desc: 'Gemini JSON extraction (with retry, schema validation, and local fallback) maps exact quotes.',
  },
  {
    n: 3,
    title: 'Label',
    desc: 'Each of the 11 project topics is marked Confirmed, Unclear, or Missing.',
  },
  {
    n: 4,
    title: 'Edit and send',
    desc: 'Refine the brief and deliverables checklist, then copy the questions for the client.',
  },
];

export function HowPage({ onNavigate }) {
  return (
    <section className="page-enter max-w-[1180px] mx-auto px-5 pt-7 pb-16">
      <p className="text-[#9B8CFF] font-extrabold tracking-[0.14em] text-[13px] uppercase m-0 mb-1.5">
        From message to brief
      </p>
      <h1 className="text-[40px] leading-tight m-0 mb-6">
        How it <span className="gt">works</span>
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[18px]">
        {STEPS.map((step) => (
          <div key={step.n} className="br-card step-card p-5">
            <div className="w-[42px] h-[42px] rounded-full bg-[var(--v)] text-[#1A1209] grid place-items-center font-extrabold mb-2.5">
              {step.n}
            </div>
            <h3 className="m-0 mb-1.5 text-lg">{step.title}</h3>
            <p className="m-0 text-sm text-[var(--mut)]">{step.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <a
          href="#tool"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('tool');
          }}
          className="br-btn br-btn-primary no-underline"
        >
          Start reviewing →
        </a>
      </div>
    </section>
  );
}
