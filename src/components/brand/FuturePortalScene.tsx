export function FuturePortalScene() {
  return (
    <svg
      viewBox="0 0 360 210"
      fill="none"
      aria-hidden="true"
      className="mx-auto w-full max-w-[340px]"
    >
      <defs>
        <linearGradient id="portalGlow" x1="40" y1="20" x2="320" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9B5CFF" />
          <stop offset="50%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <radialGradient id="coreBloom" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#9B5CFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#05020B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="180" cy="105" r="95" fill="url(#coreBloom)" />

      {/* Rotating outer orbital ring */}
      <g className="animate-orbit-slow" style={{ transformOrigin: '180px 105px' }}>
        <circle
          cx="180"
          cy="105"
          r="78"
          stroke="url(#portalGlow)"
          strokeWidth="1.5"
          strokeDasharray="10 8"
          strokeOpacity="0.8"
        />
        <circle cx="258" cy="105" r="4" fill="#22D3EE" />
        <circle cx="102" cy="105" r="3.5" fill="#EC4899" />
      </g>

      {/* Tilted cyber rings */}
      <ellipse
        cx="180"
        cy="105"
        rx="128"
        ry="34"
        transform="rotate(-14 180 105)"
        stroke="#22D3EE"
        strokeOpacity="0.55"
        strokeWidth="1.3"
      />
      <ellipse
        cx="180"
        cy="105"
        rx="128"
        ry="34"
        transform="rotate(14 180 105)"
        stroke="#C084FC"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />

      {/* Center hexagonal crystal core */}
      <polygon
        points="180,50 226,77 226,133 180,160 134,133 134,77"
        fill="#0D071D"
        fillOpacity="0.92"
        stroke="url(#portalGlow)"
        strokeWidth="2"
      />
      <text
        x="180"
        y="99"
        textAnchor="middle"
        fill="#22D3EE"
        fontSize="11"
        fontWeight="700"
        letterSpacing="3"
        fontFamily="JetBrains Mono, monospace"
      >
        SEASON
      </text>
      <text
        x="180"
        y="124"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="24"
        fontWeight="700"
        letterSpacing="2"
        fontFamily="Space Grotesk, sans-serif"
      >
        2027
      </text>

      {/* Corner HUD ticks */}
      <path d="M22 36V22H36" stroke="#22D3EE" strokeWidth="1.5" strokeOpacity="0.7" />
      <path d="M338 36V22H324" stroke="#9B5CFF" strokeWidth="1.5" strokeOpacity="0.7" />
      <path d="M22 174V188H36" stroke="#9B5CFF" strokeWidth="1.5" strokeOpacity="0.7" />
      <path d="M338 174V188H324" stroke="#22D3EE" strokeWidth="1.5" strokeOpacity="0.7" />
    </svg>
  );
}
