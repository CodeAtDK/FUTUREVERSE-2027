export function AvatarGlyph({ id, size = 52 }: { id: string; size?: number }) {
  const palettes: Record<
    string,
    { from: string; to: string; accent: string; halo: string }
  > = {
    nova: { from: '#7C3AED', to: '#2563EB', accent: '#22D3EE', halo: '#A855F7' },
    bolt: { from: '#9333EA', to: '#EC4899', accent: '#F472B6', halo: '#C084FC' },
    lumen: { from: '#4F46E5', to: '#06B6D4', accent: '#67E8F9', halo: '#38BDF8' },
    atlas: { from: '#2563EB', to: '#4338CA', accent: '#C084FC', halo: '#60A5FA' },
    vertex: { from: '#A855F7', to: '#EC4899', accent: '#E879F9', halo: '#22D3EE' },
  };
  const key = id.toLowerCase();
  const pal = palettes[key] ?? palettes.nova;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 88 88"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={`av-${key}`} x1="10" y1="10" x2="78" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={pal.from} />
          <stop offset="100%" stopColor={pal.to} />
        </linearGradient>
      </defs>
      {/* Outer octagonal cyber shield */}
      <polygon
        points="28,6 60,6 82,28 82,60 60,82 28,82 6,60 6,28"
        fill={`url(#av-${key})`}
        fillOpacity="0.22"
        stroke={pal.accent}
        strokeWidth="1.8"
      />
      <circle
        cx="44"
        cy="44"
        r="32"
        stroke={pal.halo}
        strokeOpacity="0.35"
        strokeDasharray="5 5"
        strokeWidth="1.2"
      />
      {/* Tech crest */}
      <path d="M44 12L49 18H39L44 12Z" fill={pal.accent} />
      {/* Armored Helmet Head */}
      <path
        d="M30 33C30 25.3 36.3 19 44 19C51.7 19 58 25.3 58 33V38.5C58 44.8 51.7 50 44 50C36.3 50 30 44.8 30 38.5V33Z"
        fill="#0B0618"
        stroke="#F8FAFC"
        strokeWidth="1.9"
      />
      {/* Glowing Neon Cyber Visor */}
      <path
        d="M33 30.5H55L53 38H35L33 30.5Z"
        fill={pal.accent}
        fillOpacity="0.92"
      />
      <path d="M37 33.5H43" stroke="#0B0618" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M47 33.5H51" stroke="#0B0618" strokeWidth="1.6" strokeLinecap="round" />
      {/* Cyber Shoulders & Reactor Core */}
      <path
        d="M20 68C23.5 57.5 32.5 53 44 53C55.5 53 64.5 57.5 68 68"
        stroke={pal.accent}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <polygon points="44,56 49,62 44,68 39,62" fill={pal.accent} />
    </svg>
  );
}

export function WorldIllustration({ id }: { id: string }) {
  const accentMap: Record<string, { primary: string; secondary: string }> = {
    world_ai: { primary: '#22D3EE', secondary: '#9B5CFF' },
    world_climate: { primary: '#2EE59D', secondary: '#22D3EE' },
    world_fintech: { primary: '#C084FC', secondary: '#EC4899' },
    world_bio: { primary: '#F472B6', secondary: '#9B5CFF' },
    world_space: { primary: '#60A5FA', secondary: '#C084FC' },
  };
  const colors = accentMap[id] ?? accentMap.world_ai;

  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="24" cy="24" r="20" fill={colors.secondary} fillOpacity="0.16" stroke={colors.primary} strokeWidth="1.6" />
      <ellipse cx="24" cy="24" rx="19" ry="7" transform="rotate(-18 24 24)" stroke={colors.primary} strokeWidth="1.3" strokeOpacity="0.85" />
      <ellipse cx="24" cy="24" rx="7.5" ry="19" transform="rotate(18 24 24)" stroke={colors.secondary} strokeWidth="1.2" strokeOpacity="0.7" />
      <circle cx="37" cy="13" r="3" fill={colors.primary} />
    </svg>
  );
}
