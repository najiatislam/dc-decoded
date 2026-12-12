import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 text-center">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-2xl sm:p-10">
        <div className="flex justify-center">
          <BrandLogo showTagline={false} />
        </div>

        <p className="mt-6 font-mono text-xs font-bold tracking-[0.2em] text-[var(--accent-gold)] uppercase">
          Earth-404 • Continuity Gap
        </p>

        <h1 className="font-display mt-2 text-4xl tracking-wider text-[var(--text-primary)] sm:text-5xl">
          Signal Lost in the Multiverse
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
          This timeline branch doesn’t exist in the DC Decoded continuity
          graph. Head back to the Guides Hub to browse curated universes, comic
          eras, and character spotlights.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--accent-blue)]/50 bg-[var(--accent-blue)] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Guides Hub</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-gold)]"
          >
            <Compass className="h-4 w-4 text-[var(--accent-gold)]" />
            <span>Explore Continuity</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
