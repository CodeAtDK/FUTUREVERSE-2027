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
          <linearGradient id="fvOrbGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="11"
          fill="#110A22"
          stroke="url(#fvOrbGrad)"
          strokeWidth="1.5"
        />
        <ellipse
          cx="20"
          cy="20"
          rx="13"
          ry="6"
          transform="rotate(-28 20 20)"
          stroke="#3DC8FF"
          strokeWidth="1.4"
          strokeOpacity="0.85"
        />
        <path
          d="M14 27V13H25.5V16.4H17.8V18.6H23.8V21.8H17.8V27H14Z"
          fill="url(#fvOrbGrad)"
        />
        <circle cx="29.5" cy="11.5" r="2.2" fill="#3DC8FF" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-semibold tracking-[0.22em] text-white">
          FUTUREVERSE
        </span>
        <span className="mt-1 flex items-center gap-2">
          <span className="h-[1px] w-4 bg-[#9159f3]/75" />
          <span className="font-display text-[10px] font-medium tracking-[0.42em] text-[#9159f3]">
            2027
          </span>
        </span>
      </span>
    </span>
  );
}
