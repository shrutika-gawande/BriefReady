import { Logo } from './Logo.jsx';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'tool', label: 'Workspace' },
  { id: 'how', label: 'How it works' },
];

export function Navbar({ page, onNavigate, onOpenPrivacy }) {
  return (
    <nav className="sticky top-0 z-20 flex items-center gap-1.5 px-5 py-3 backdrop-blur-md bg-[rgba(13,16,21,0.82)] border-b border-[var(--line)]">
      <div className="w-full max-w-[1180px] mx-auto flex items-center gap-1.5">
        <a
          href="#home"
          aria-label="BriefReady home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="mr-auto no-underline"
        >
          <Logo />
        </a>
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
              className={`no-underline px-3.5 py-1.5 rounded-full font-medium transition-colors text-sm ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                  : 'text-[var(--mut)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)]'
              }`}
            >
              {link.label}
            </a>
          );
        })}
        <button
          type="button"
          onClick={onOpenPrivacy}
          aria-label="Privacy"
          className="br-btn text-xs sm:text-sm py-1.5 px-3.5 ml-1"
        >
          Privacy
        </button>
      </div>
    </nav>
  );
}
