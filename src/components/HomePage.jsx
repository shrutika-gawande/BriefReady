import { CountUp } from './CountUp.jsx';

function TiltCard({ icon, title, desc }) {
  const handleMove = (e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
  };

  const handleLeave = (e) => {
    e.currentTarget.style.transform = '';
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="br-card tilt p-5"
    >
      <div className="text-[34px] mb-2">{icon}</div>
      <h3 className="m-0 mb-1.5 text-lg">{title}</h3>
      <p className="m-0 text-sm text-[var(--mut)]">{desc}</p>
    </div>
  );
}

export function HomePage({ onNavigate, onTryExample }) {
  return (
    <section className="page-enter max-w-[1180px] mx-auto px-5 pt-6 pb-16">
      <div className="grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] gap-8 items-center min-h-[66vh]">
        <div>
          <span className="inline-block bg-[rgba(255,138,61,0.14)] text-[var(--v)] font-extrabold text-[12px] tracking-[0.06em] uppercase rounded-full px-3.5 py-1.5 mb-4">
            Gemini JSON · Schema Validated · 11 Topics Checked
          </span>
          <h1 className="text-[clamp(34px,5.5vw,60px)] leading-[1.05] m-0 mb-4 tracking-[-1.5px]">
            Turn vague requests into <span className="gt">clear briefs</span>
          </h1>
          <p className="text-[19px] text-[var(--mut)] max-w-[520px] m-0">
            Paste what your client wrote. BriefReady shows what is confirmed,
            what is fuzzy and what is missing, then writes the questions to ask.
            No guessing.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 mt-5">
            <a
              href="#tool"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('tool');
              }}
              className="br-btn br-btn-primary no-underline"
            >
              Try it now →
            </a>
            <button type="button" onClick={onTryExample} className="br-btn">
              See an example
            </button>
          </div>
        </div>

        <div className="relative h-[340px]" aria-hidden="true">
          <div className="fc top-[10px] left-[10px]">
            <span className="tag tag-u">Unclear</span>
            <i className="mt-1">“modern”</i>
            Which style do you mean?
          </div>
          <div
            className="fc top-[110px] right-0"
            style={{ animationDelay: '-1.5s' }}
          >
            <span className="tag tag-c">Confirmed</span>
            <i className="mt-1">“a contact form”</i>
            Stated by the client
          </div>
          <div
            className="fc top-[220px] left-[50px]"
            style={{ animationDelay: '-3s' }}
          >
            <span className="tag tag-m">Missing</span>
            <i className="mt-1">Budget</i>
            To be confirmed
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[18px] mt-6">
        <TiltCard
          icon="🔍"
          title="Quotes everything"
          desc="Every confirmed point shows the client’s own words, highlighted in the original message."
        />
        <TiltCard
          icon="🚩"
          title="Flags the fuzzy"
          desc="Words like “modern”, “simple” and “ASAP” are caught before they become expensive guesses."
        />
        <TiltCard
          icon="💬"
          title="Asks, never assumes"
          desc="Get an editable brief, a decision checklist and questions to copy and send."
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-6">
        <div className="sum-card sum-c">
          <b className="num">
            <CountUp target={11} />
          </b>
          <span className="mt-2 block">topics checked</span>
        </div>
        <div
          className="sum-card sum-u"
          style={{ animationDelay: '120ms' }}
        >
          <b className="num">
            <CountUp target={3} />
          </b>
          <span className="mt-2 block">honest labels</span>
        </div>
        <div
          className="sum-card sum-m"
          style={{ animationDelay: '240ms' }}
        >
          <b className="num">
            <CountUp target={100} />%
          </b>
          <span className="mt-2 block">schema-validated &amp; fallback ready</span>
        </div>
      </div>
    </section>
  );
}
