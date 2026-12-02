export function AvatarGlyph({ id, size = 48 }: { id: string; size?: number }) {
  const palettes: Record<string, { from: string; to: string; accent: string }> = {
    nova: { from: '#7C3AED', to: '#2563EB', accent: '#38BDF8' },
    bolt: { from: '#6D28D9', to: '#EC4899', accent: '#F472B6' },
    lumen: { from: '#4F46E5', to: '#06B6D4', accent: '#67E8F9' },
    atlas: { from: '#3B82F6', to: '#1D4ED8', accent: '#C084FC' },
    vertex: { from: '#9333EA', to: '#6366F1', accent: '#E879F9' },
  };
  const pal = palettes[id.toLowerCase()] ?? palettes.nova;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={`av-${id}`} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={pal.from} />
          <stop offset="100%" stopColor={pal.to} />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill={`url(#av-${id})`} fillOpacity="0.24" stroke={pal.accent} strokeWidth="1.6" />
      <circle cx="32" cy="25" r="9.5" stroke="#F8FAFC" strokeWidth="1.8" />
      <path
        d="M16 48.5C18.8 40.5 24.8 36.5 32 36.5C39.2 36.5 45.2 40.5 48 48.5"
        stroke={pal.accent}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M26 24.5H38" stroke={pal.accent} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function WorldIllustration({ id }: { id: string }) {
  const accentMap: Record<string, string> = {
    world_ai: '#3DC8FF',
    world_climate: '#34D399',
    world_fintech: '#C084FC',
    world_bio: '#F472B6',
    world_space: '#60A5FA',
  };
  const color = accentMap[id] ?? '#9159F3';

  return (
    <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="24" cy="24" r="18" stroke={color} strokeWidth="1.6" strokeOpacity="0.8" />
      <ellipse cx="24" cy="24" rx="18" ry="7.5" stroke={color} strokeWidth="1.2" strokeOpacity="0.55" />
      <ellipse cx="24" cy="24" rx="8" ry="18" stroke={color} strokeWidth="1.2" strokeOpacity="0.55" />
      <circle cx="36" cy="14" r="3" fill={color} />
    </svg>
  );
}
