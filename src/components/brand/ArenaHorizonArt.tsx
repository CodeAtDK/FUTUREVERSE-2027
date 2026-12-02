export function ArenaHorizonArt() {
  return (
    <svg
      viewBox="0 0 960 280"
      fill="none"
      aria-hidden="true"
      className="h-full w-full object-cover"
    >
      <defs>
        <linearGradient id="skyWash" x1="0" y1="0" x2="960" y2="280" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1048" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#0B0B1E" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#08243A" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="neonBeam" x1="120" y1="240" x2="840" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="50%" stopColor="#00E5FF" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
      </defs>

      <rect width="960" height="280" fill="url(#skyWash)" />

      {/* Distant cyber skyline silhouettes */}
      <path
        d="M0 245H70V170H110V215H155V130H195V200H240V150H295V225H345V105H385V190H435V245H525V175H570V115H615V210H675V140H725V195H785V120H835V215H895V165H960V280H0V245Z"
        fill="#060612"
        fillOpacity="0.9"
      />

      {/* Glowing spire highlights */}
      <path d="M155 130V215M345 105V225M570 115V210M785 120V215" stroke="#8B5CF6" strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M195 130H155M385 105H345M615 115H570M835 120H785" stroke="#00E5FF" strokeOpacity="0.8" strokeWidth="2" />

      {/* Central Orbital Arena Ring */}
      <circle cx="480" cy="142" r="98" stroke="url(#neonBeam)" strokeWidth="1.6" strokeDasharray="8 6" strokeOpacity="0.65" />
      <ellipse cx="480" cy="142" rx="220" ry="42" stroke="#00E5FF" strokeOpacity="0.45" strokeWidth="1.4" />
      <ellipse cx="480" cy="142" rx="185" ry="30" transform="rotate(-12 480 142)" stroke="#C4B5FD" strokeOpacity="0.45" strokeWidth="1.2" />

      {/* Central Horizon Light Beam */}
      <rect x="60" y="244" width="840" height="2" fill="url(#neonBeam)" fillOpacity="0.65" />

      {/* Ambient stars / telemetry nodes */}
      <circle cx="140" cy="58" r="2.2" fill="#00E5FF" />
      <circle cx="290" cy="42" r="1.8" fill="#C4B5FD" />
      <circle cx="670" cy="54" r="2.5" fill="#00E5FF" />
      <circle cx="820" cy="68" r="2" fill="#8B5CF6" />
      <circle cx="480" cy="44" r="3" fill="#00E5FF" />
    </svg>
  );
}
