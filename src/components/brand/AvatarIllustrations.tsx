export function AvatarGlyph({ id, size = 48 }: { id: string; size?: number }) {
  const palettes: Record<
    string,
    { from: string; to: string; accent: string; badge: string }
  > = {
    nova: { from: '#7C3AED', to: '#2563EB', accent: '#32D2FF', badge: 'AI' },
    bolt: { from: '#9333EA', to: '#EC4899', accent: '#F472B6', badge: 'VC' },
    lumen: { from: '#4F46E5', to: '#06B6D4', accent: '#67E8F9', badge: 'IM' },
    atlas: { from: '#2563EB', to: '#4338CA', accent: '#C084FC', badge: 'DT' },
    vertex: { from: '#A855F7', to: '#6366F1', accent: '#E879F9', badge: 'PX' },
  };
  const key = id.toLowerCase();
  const pal = palettes[key] ?? palettes.nova;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={`av-${key}`} x1="8" y1="8" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={pal.from} />
          <stop offset="100%" stopColor={pal.to} />
        </linearGradient>
      </defs>
      {/* Outer cyber hex-ring */}
      <circle
        cx="36"
        cy="36"
        r="32"
        fill={`url(#av-${key})`}
        fillOpacity="0.22"
        stroke={pal.accent}
        strokeWidth="1.6"
      />
      <circle
        cx="36"
        cy="36"
        r="27"
        stroke="white"
        strokeOpacity="0.16"
        strokeDasharray="4 4"
        strokeWidth="1"
      />
      {/* Futuristic visor head */}
      <path
        d="M25 27C25 20.9 29.9 16 36 16C42.1 16 47 20.9 47 27V31C47 36.2 42.1 40.5 36 40.5C29.9 40.5 25 36.2 25 31V27Z"
        fill="#0D0819"
        stroke="#F8FAFC"
        strokeWidth="1.8"
      />
      {/* Glowing cyber visor */}
      <rect
        x="27"
        y="24"
        width="18"
        height="6.5"
        rx="3.2"
        fill={pal.accent}
        fillOpacity="0.9"
      />
      {/* Armored shoulders */}
      <path
        d="M17 55C19.8 46.2 26.8 42.2 36 42.2C45.2 42.2 52.2 46.2 55 55"
        stroke={pal.accent}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="36" cy="49" r="2.2" fill={pal.accent} />
    </svg>
  );
}

export function WorldIllustration({ id }: { id: string }) {
  const accentMap: Record<string, { primary: string; secondary: string }> = {
    world_ai: { primary: '#32D2FF', secondary: '#9353FF' },
    world_climate: { primary: '#2EE59D', secondary: '#32D2FF' },
    world_fintech: { primary: '#C084FC', secondary: '#F472B6' },
    world_bio: { primary: '#F472B6', secondary: '#9353FF' },
    world_space: { primary: '#60A5FA', secondary: '#C084FC' },
  };
  const colors = accentMap[id] ?? accentMap.world_ai;

  return (
    <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="24" cy="24" r="20" fill={colors.secondary} fillOpacity="0.14" stroke={colors.primary} strokeWidth="1.6" />
      <ellipse cx="24" cy="24" rx="19" ry="7" transform="rotate(-18 24 24)" stroke={colors.primary} strokeWidth="1.3" strokeOpacity="0.85" />
      <ellipse cx="24" cy="24" rx="7.5" ry="19" transform="rotate(18 24 24)" stroke={colors.secondary} strokeWidth="1.2" strokeOpacity="0.7" />
      <circle cx="37" cy="13" r="3" fill={colors.primary} />
    </svg>
  );
}
