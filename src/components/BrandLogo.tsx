import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  showTagline?: boolean;
  navbar?: boolean;
}

export default function BrandLogo({
  compact = false,
  showTagline = true,
  navbar = false,
}: BrandLogoProps) {
  return (
    <div
      className={`inline-flex items-center select-none ${
        navbar ? 'gap-2 nav:gap-3 max-[420px]:gap-1' : 'gap-3'
      }`}
    >
      {/* Original Cipher + Magnifier Emblem */}
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={
          navbar
            ? 'h-8 w-8 shrink-0 nav:h-11 nav:w-11'
            : compact
              ? 'h-8 w-8 shrink-0'
              : 'h-10 w-10 shrink-0'
        }
      >
        <rect
          x="1.5"
          y="1.5"
          width="45"
          height="45"
          rx="12"
          fill="var(--surface)"
          stroke="var(--accent-blue)"
          strokeOpacity="0.45"
          strokeWidth="2"
        />
        {/* Outer cipher ring */}
        <circle
          cx="22"
          cy="22"
          r="12"
          stroke="var(--accent-blue)"
          strokeWidth="2.75"
          strokeDasharray="14 4 8 4"
        />
        {/* Inner Kryptonian Gold decoder lens */}
        <circle
          cx="22"
          cy="22"
          r="7"
          stroke="var(--text-primary)"
          strokeWidth="2.4"
        />
        {/* Magnifier handle */}
        <path
          d="M30.5 30.5L38 38"
          stroke="var(--text-primary)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Center cipher node */}
        <circle cx="22" cy="22" r="2.3" fill="var(--accent-blue)" />
      </svg>

      {/* Condensed Comic Wordmark + Tagline */}
      <div className="leading-none">
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-display tracking-wider text-[var(--text-primary)] ${
              navbar
                ? 'text-xl nav:text-[27px]'
                : compact
                  ? 'text-xl'
                  : 'text-2xl sm:text-[26px]'
            }`}
          >
            DC
          </span>
          <span
            className={`font-display tracking-wider text-[var(--text-primary)] ${
              navbar
                ? 'text-xl nav:text-[27px]'
                : compact
                  ? 'text-xl'
                  : 'text-2xl sm:text-[26px]'
            }`}
          >
            DECODED
          </span>
        </div>
        {showTagline && (
          <p
            className={`mt-0.5 text-xs font-medium text-[var(--text-muted)] ${
              navbar ? 'hidden min-[1280px]:block' : ''
            }`}
          >
            Every DC story, explained.
          </p>
        )}
      </div>
    </div>
  );
}
