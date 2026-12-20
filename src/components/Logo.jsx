export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-[21px] leading-none tracking-[-0.4px] text-[var(--ink)] logo-text group">
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        className="w-[34px] h-[34px] shrink-0 transition-transform duration-200 group-hover:scale-105"
      >
        <defs>
          <linearGradient id="br-lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#262E3D" />
            <stop offset="1" stopColor="#171C26" />
          </linearGradient>
        </defs>
        <rect
          width="40"
          height="40"
          rx="11"
          fill="url(#br-lg)"
          stroke="#364154"
          strokeWidth="1.2"
        />
        <rect x="10" y="8" width="18" height="23" rx="3" fill="#ECEAE4" />
        <rect x="13.5" y="13" width="8.5" height="2.2" rx="1.1" fill="#C9A87C" />
        <rect x="13.5" y="17.8" width="11" height="2.2" rx="1.1" fill="#9BA3B2" />
        <rect x="13.5" y="22.6" width="6.5" height="2.2" rx="1.1" fill="#9BA3B2" />
        <circle cx="29" cy="29" r="7" fill="#0D1015" stroke="#232A36" strokeWidth="1" />
        <path
          d="M25.8 29.1l2.2 2.2 4.2-4.3"
          fill="none"
          stroke="#8DC6AA"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        Brief<em className="not-italic text-[var(--accent)]">Ready</em>
      </span>
    </span>
  );
}
