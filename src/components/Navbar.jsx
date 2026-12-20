import { Logo } from './Logo.jsx';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'tool', label: 'Try it' },
  { id: 'how', label: 'How it works' },
];

export function Navbar({ page, onNavigate, onOpenPrivacy }) {
  return (
    <nav className="sticky top-0 z-10 flex items-center gap-1.5 px-[22px] py-3 backdrop-blur-md bg-[color-mix(in_srgb,var(--bg)_70%,transparent)] border-b border-[var(--line)]">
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
            className={`no-underline px-3.5 py-2 rounded-full font-semibold transition-colors text-sm sm:text-base ${
              active
                ? 'bg-[var(--v)] text-[#1A1209]'
                : 'text-[var(--ink)] hover:bg-[var(--line)]'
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
        className="br-btn text-sm sm:text-base"
      >
        🔒 Privacy
      </button>
    </nav>
  );
}
