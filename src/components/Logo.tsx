interface Props {
  size?: number;
  withText?: boolean;
  className?: string;
}

export default function Logo({ size = 44, withText = true, className = '' }: Props) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <defs>
          <linearGradient id="ll-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFEACF" />
            <stop offset="1" stopColor="#E2BE82" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="58" height="58" rx="14" fill="#162114" stroke="url(#ll-g)" strokeWidth="2" />
        <g fill="url(#ll-g)" fontFamily="Playfair Display, Georgia, serif" fontWeight="700">
          <text x="14" y="42" fontSize="28" letterSpacing="-1">L</text>
          <text x="30" y="42" fontSize="28" letterSpacing="-1">L</text>
        </g>
        <circle cx="48" cy="18" r="3" fill="url(#ll-g)" />
      </svg>
      {withText && (
        <div className="leading-tight">
          <div className="font-display text-xl text-foil tracking-wide">Linh Linh</div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-gold/70">Photobooth</div>
        </div>
      )}
    </div>
  );
}
