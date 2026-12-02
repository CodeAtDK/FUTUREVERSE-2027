export function FutureverseLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 30 : 34}
        height={compact ? 30 : 34}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="fvHexGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00E5FF" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#C4B5FD" />
          </linearGradient>
        </defs>
        <polygon
          points="20,2 36,11 36,29 20,38 4,29 4,11"
          fill="#0B0918"
          stroke="url(#fvHexGrad)"
          strokeWidth="1.8"
        />
        <path
          d="M14 27V13H26.5V16.6H17.8V19H24.2V22.4H17.8V27H14Z"
          fill="url(#fvHexGrad)"
        />
        <circle cx="28.5" cy="25.5" r="2.2" fill="#00E5FF" />
      </svg>

      <span className="inline-flex items-center gap-2">
        <span className="font-display text-sm font-extrabold tracking-wider text-white sm:text-[15px]">
          FUTUREVERSE
        </span>
        <span className="font-mono-tech rounded-md border border-[#00e5ff]/45 bg-[#00e5ff]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#00e5ff]">
          ’27
        </span>
      </span>
    </span>
  );
}
