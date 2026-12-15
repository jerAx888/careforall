export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="cfa-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#10b981" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#cfa-logo)" />
      <path
        fill="#fff"
        d="M32 52C17 41 11 33.5 11 25.5a11.5 11.5 0 0 1 21-6.5a11.5 11.5 0 0 1 21 6.5C53 33.5 47 41 32 52z"
      />
      <path fill="#0f766e" d="M28.5 21h7v7.5H43v7h-7.5V43h-7v-7.5H21v-7h7.5z" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className="text-xl font-bold tracking-tight text-slate-900">
        Care<span className="text-teal-700">ForAll</span>
      </span>
    </span>
  );
}
