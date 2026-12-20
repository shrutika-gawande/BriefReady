export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-[24px] leading-none tracking-[-0.5px] text-[var(--ink)] logo-text group">
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        className="w-[38px] h-[38px] shrink-0 drop-shadow-[0_4px_10px_rgba(255,100,90,0.35)] transition-transform duration-300 group-hover:-rotate-[8deg] group-hover:scale-110"
      >
        <defs>
          <linearGradient id="br-lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF9A4D" />
            <stop offset="1" stopColor="#FF4F8B" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#br-lg)" />
        <rect x="10" y="7" width="19" height="25" rx="3.5" fill="#fff" />
        <rect x="13.5" y="12" width="9" height="2.4" rx="1.2" fill="#FF8A3D" />
        <rect x="13.5" y="17" width="12" height="2.4" rx="1.2" fill="#C9C5DA" />
        <rect x="13.5" y="22" width="7" height="2.4" rx="1.2" fill="#C9C5DA" />
        <circle cx="29" cy="29.5" r="7.5" fill="#13121C" />
        <path
          d="M25.6 29.6l2.4 2.4 4.6-4.8"
          fill="none"
          stroke="#34D399"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        Brief<em className="not-italic text-[var(--v)]">Ready</em>
      </span>
    </span>
  );
}
