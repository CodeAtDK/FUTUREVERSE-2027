import { useState } from 'react';

const AVATAR_THEMES: Record<
  string,
  {
    src: string;
    name: string;
    border: string;
    glow: string;
    backdrop: string;
    accent: string;
  }
> = {
  nova: {
    src: '/avatars/nova.jpg',
    name: 'Nova',
    border: 'rgba(0, 229, 255, 0.52)',
    glow: '0 0 28px -8px rgba(0, 229, 255, 0.55)',
    backdrop: 'radial-gradient(circle at 50% 25%, rgba(0, 229, 255, 0.24), rgba(15, 16, 40, 0.96) 76%)',
    accent: '#00e5ff',
  },
  bolt: {
    src: '/avatars/bolt.jpg',
    name: 'Bolt',
    border: 'rgba(244, 114, 182, 0.52)',
    glow: '0 0 28px -8px rgba(236, 72, 153, 0.55)',
    backdrop: 'radial-gradient(circle at 50% 25%, rgba(244, 114, 182, 0.24), rgba(20, 12, 36, 0.96) 76%)',
    accent: '#f472b6',
  },
  lumen: {
    src: '/avatars/lumen.jpg',
    name: 'Lumen',
    border: 'rgba(56, 189, 248, 0.52)',
    glow: '0 0 28px -8px rgba(56, 189, 248, 0.55)',
    backdrop: 'radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.24), rgba(14, 18, 42, 0.96) 76%)',
    accent: '#38bdf8',
  },
  atlas: {
    src: '/avatars/atlas.jpg',
    name: 'Atlas',
    border: 'rgba(129, 140, 248, 0.55)',
    glow: '0 0 28px -8px rgba(99, 102, 241, 0.55)',
    backdrop: 'radial-gradient(circle at 50% 25%, rgba(129, 140, 248, 0.24), rgba(14, 16, 42, 0.96) 76%)',
    accent: '#818cf8',
  },
  vertex: {
    src: '/avatars/vertex.jpg',
    name: 'Vertex',
    border: 'rgba(232, 121, 249, 0.55)',
    glow: '0 0 28px -8px rgba(168, 85, 247, 0.58)',
    backdrop: 'radial-gradient(circle at 50% 25%, rgba(232, 121, 249, 0.24), rgba(19, 12, 38, 0.96) 76%)',
    accent: '#e879f9',
  },
};

export function AvatarGlyph({
  id,
  size = 56,
  fluid = false,
  frame = 'card',
  alt = '',
  className = '',
}: {
  id: string;
  size?: number;
  fluid?: boolean;
  frame?: 'card' | 'bleed';
  alt?: string;
  className?: string;
}) {
  const key = id.toLowerCase();
  const theme = AVATAR_THEMES[key];
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = theme?.src ?? null;
  const showFallback = !src || failedSrc === src;
  const accent = theme?.accent ?? '#00e5ff';

  const containerStyle =
    frame === 'card'
      ? {
          ...(fluid ? {} : { width: size, height: size }),
          borderColor: theme?.border ?? 'rgba(0, 229, 255, 0.45)',
          boxShadow: theme?.glow ?? '0 0 24px -8px rgba(0, 229, 255, 0.4)',
          background: theme?.backdrop ?? '#0b0a1c',
        }
      : {
          ...(fluid ? {} : { width: size, height: size }),
          background: theme?.backdrop ?? '#0b0a1c',
        };

  return (
    <div
      style={containerStyle}
      className={`relative aspect-square shrink-0 overflow-hidden select-none ${
        frame === 'card' ? 'rounded-2xl border' : ''
      } ${className}`}
    >
      {showFallback ? (
        <svg viewBox="0 0 88 88" fill="none" aria-hidden="true" className="h-full w-full p-2">
          <circle cx="44" cy="34" r="14" stroke={accent} strokeWidth="2.5" />
          <path
            d="M20 70C24 58 33 53 44 53C55 53 64 58 68 70"
            stroke={accent}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <img
          src={src}
          alt={alt}
          decoding="async"
          loading="eager"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover object-top motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
        />
      )}
      {frame === 'card' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_-18px_24px_-12px_rgba(5,5,13,0.72)]"
        />
      )}
    </div>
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
