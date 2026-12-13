'use client';

import type { LoreNode } from '@/types/lore';
import { resolveWorld } from '@/lib/worlds';

export default function GeneratedCover({
  node,
  className = '',
}: {
  node: LoreNode;
  className?: string;
}) {
  const world = resolveWorld(node);

  const keyMap: Record<string, number> = {
    'all-star-superman': 1,
    'flashpoint-comic': 2,
    'watchmen-1986-comic': 3,
    'green-lantern-earth-one': 4,
    'aquaman-throne-of-atlantis-2012': 6,
  };
  const hash = [...node.id].reduce((total, char) => (total * 31 + char.charCodeAt(0)) >>> 0, 7);
  const motif = keyMap[node.id] ?? (hash % 8);

  return (
    <svg
      role="img"
      aria-label={`Generated abstract cover for ${node.title} (${node.year})`}
      viewBox="0 0 342 513"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      style={{
        background: `linear-gradient(150deg, ${world.dark['--world-haze']}, ${world.dark['--world-primary']})`,
      }}
    >
      <defs>
        <pattern id={`cover-dots-${node.id}`} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill={world.dark['--world-secondary']} opacity=".12" />
        </pattern>
        <linearGradient id={`cover-scrim-${node.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset=".42" stopColor="#070911" stopOpacity="0" />
          <stop offset="1" stopColor="#070911" stopOpacity=".92" />
        </linearGradient>
      </defs>
      <rect width="342" height="513" fill={world.dark['--world-haze']} />
      {motif === 0 && (
        <g fill="var(--none)">
          <path d="M0 210L110 120l58 80 68-140 106 150v303H0z" fill={world.dark['--world-primary']} opacity=".48" />
          <path d="M0 310h342v203H0z" fill={world.dark['--world-secondary']} opacity=".12" />
        </g>
      )}
      {motif === 1 && (
        <g stroke={world.dark['--world-secondary']} fill="none" opacity=".62">
          <circle cx="171" cy="170" r="38" /><circle cx="171" cy="170" r="82" /><circle cx="171" cy="170" r="126" />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (Math.PI * 2 * i) / 12;
            return <path key={i} d={`M171 170L${171 + Math.cos(angle) * 150} ${170 + Math.sin(angle) * 150}`} />;
          })}
        </g>
      )}
      {motif === 2 && (
        <g fill={world.dark['--world-primary']} opacity=".42">
          <path d="M20 20h145v145H20zM177 20h145v145H177zM20 177h145v145H20zM177 177h145v145H177z" />
          <path d="M20 334h145v159H20zM177 334h145v159H177z" fill={world.dark['--world-secondary']} />
        </g>
      )}
      {motif === 3 && (
        <g fill="none" stroke={world.dark['--world-glow']} opacity=".58">
          {Array.from({ length: 5 }, (_, i) => <circle key={i} cx="171" cy="220" r={35 + i * 38} />)}
        </g>
      )}
      {motif === 4 && (
        <g fill={world.dark['--world-primary']} opacity=".48">
          {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${20 + (i % 6) * 58} ${20 + Math.floor(i / 6) * 155}l38 42-28 52-46-26z`} />)}
        </g>
      )}
      {motif === 5 && (
        <g fill="none" stroke={world.dark['--world-secondary']} opacity=".55">
          {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M-30 ${80 + i * 58}c70-40 118 42 188 0s144 38 214-4`} />)}
        </g>
      )}
      {motif === 6 && (
        <g fill={world.dark['--world-primary']} opacity=".46">
          <path d="M0 170l55 40 54-82 58 64 60-122 115 126v317H0z" />
        </g>
      )}
      {motif === 7 && (
        <g fill={world.dark['--world-secondary']} opacity=".35">
          <path d="M0 0h342v90H0zM0 115h270v72H0zM72 212h270v92H72zM0 330h342v183H0z" />
        </g>
      )}
      <rect width="342" height="513" fill={`url(#cover-dots-${node.id})`} />
      <rect y="330" width="342" height="183" fill={`url(#cover-scrim-${node.id})`} />
    </svg>
  );
}
