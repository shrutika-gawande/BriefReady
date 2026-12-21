import { Logo } from './Logo.jsx';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'tool', label: 'Workspace' },
  { id: 'how', label: 'How it works' },
];

export function Navbar({ page, theme, onToggleTheme, onNavigate, onOpenPrivacy }) {
  const isLight = theme === 'light';

  return (
    <nav className="sticky top-0 z-20 px-4 sm:px-5 py-2.5 sm:py-3 backdrop-blur-md bg-[var(--nav-bg)] border-b border-[var(--line)]">
      <div className="w-full max-w-[1180px] mx-auto flex flex-wrap items-center gap-x-2 gap-y-2">
        <a
          href="#home"
          aria-label="BriefReady home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="mr-auto no-underline shrink-0"
        >
          <Logo />
        </a>

        <div className="order-last w-full sm:order-none sm:w-auto flex items-center justify-between sm:justify-start gap-1 pt-2 sm:pt-0 border-t border-[var(--line)] sm:border-t-0">
          {NAV_LINKS.map((link) => {
            const active = page === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.id);
                }}
                className={`no-underline px-3 sm:px-3.5 py-1.5 rounded-full font-medium transition-colors text-[13px] sm:text-sm whitespace-nowrap ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                    : 'text-[var(--mut)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            title={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            className="br-btn text-xs sm:text-sm py-1.5 px-2.5 sm:px-3"
          >
            {isLight ? (
              <>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5"
                  aria-hidden="true"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
                <span className="hidden sm:inline">Dark</span>
              </>
            ) : (
              <>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
                <span className="hidden sm:inline">Light</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenPrivacy}
            aria-label="Privacy"
            className="br-btn text-xs sm:text-sm py-1.5 px-3 sm:px-3.5"
          >
            Privacy
          </button>
        </div>
      </div>
    </nav>
  );
}
