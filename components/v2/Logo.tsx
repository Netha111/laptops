/** Laptick mark: a laptop with a tick on the screen (Lap + tick). */
export function LogoMark({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lt-logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3D6BFF" />
          <stop offset="1" stopColor="#1B2BA8" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#lt-logo-g)" />
      <rect x="13" y="15" width="38" height="26" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M8 46.5h48l-3.5 4.5h-41z" fill="#FFFFFF" />
      <path d="M23.5 28.5l5.5 5.5 11.5-11.5" fill="none" stroke="#6EF2B4" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} />
      <span className="text-lg font-extrabold tracking-tight">
        Lap<span className="text-primary">tick</span>
      </span>
    </span>
  )
}
