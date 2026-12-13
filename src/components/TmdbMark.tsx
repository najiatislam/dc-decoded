export default function TmdbMark({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-label="The Movie Database"
      role="img"
      viewBox="0 0 92 14"
      className={className}
    >
      <rect x="0" y="1" width="14" height="12" rx="2" fill="#01B4E4" />
      <rect x="17" y="3" width="5" height="8" rx="1" fill="#0D253F" />
      <rect x="24" y="3" width="5" height="8" rx="1" fill="#0D253F" />
      <rect x="31" y="3" width="5" height="8" rx="1" fill="#0D253F" />
      <text x="40" y="11" fill="currentColor" fontFamily="system-ui, sans-serif" fontSize="9" fontWeight="800">
        TMDB
      </text>
    </svg>
  );
}
