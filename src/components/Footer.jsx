import { Logo } from './Logo.jsx';

export function Footer({ onNavigate, onOpenPrivacy }) {
  return (
    <footer className="text-left border-t border-[var(--line)] mt-8 px-5 pt-10 pb-6 bg-[linear-gradient(180deg,transparent,rgba(255,138,61,0.05)),var(--card)] text-[15px] text-[var(--mut)]">
      <div className="max-w-[1180px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr] gap-8 lg:gap-10 items-start">
          <div className="sm:col-span-2 lg:col-span-1">
            <a
              href="#home"
              aria-label="BriefReady home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="inline-flex mb-3 no-underline"
            >
              <Logo />
            </a>
            <p className="m-0 max-w-[380px] leading-relaxed">
              Turn a vague client request into a clear brief. Confirmed, unclear
              and missing details, kept separate.
            </p>
          </div>

          <div>
            <h4 className="m-0 mb-3 font-sans font-extrabold text-[13px] tracking-[0.12em] uppercase text-[#9B8CFF]">
              Explore
            </h4>
            <div className="flex flex-col items-start">
              {[
                ['home', 'Home'],
                ['tool', 'Try it'],
                ['how', 'How it works'],
              ].map(([id, label]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(id);
                  }}
                  className="py-1 font-semibold text-[var(--ink)] no-underline transition-all hover:text-[var(--v)] hover:translate-x-1"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="m-0 mb-3 font-sans font-extrabold text-[13px] tracking-[0.12em] uppercase text-[#9B8CFF]">
              Trust
            </h4>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="py-1 font-semibold text-[var(--ink)] bg-transparent border-0 cursor-pointer transition-all hover:text-[var(--v)] hover:translate-x-1 text-left"
            >
              Privacy
            </button>
            <p className="mt-2 max-w-[260px] leading-relaxed m-0">
              Uses Gemini JSON analysis with automatic local fallback. Drafts
              are saved only in your browser storage.
            </p>
          </div>
        </div>

        <div className="mt-7 pt-4 border-t border-[var(--line)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-6 text-[14px]">
          <span>© 2026 BriefReady · Built by Shrutika Gawande, Team ICode</span>
          <span>A structured brief draft helper, never a contract.</span>
        </div>
      </div>
    </footer>
  );
}
