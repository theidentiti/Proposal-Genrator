export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="logo-mark-gradient" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#e0399f" />
          <stop offset="1" stopColor="#c81e72" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#logo-mark-gradient)" />
      <circle cx="13" cy="16" r="7.5" fill="#fff" fillOpacity="0.95" />
      <circle cx="20" cy="16" r="7.5" fill="#fff" fillOpacity="0.45" />
    </svg>
  );
}
