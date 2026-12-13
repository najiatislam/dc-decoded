import Link from 'next/link';
import { ArrowLeft, Compass, Search } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 text-center">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-2xl sm:p-10">
        <div className="flex justify-center">
          <BrandLogo showTagline={false} />
        </div>

        <p className="mt-6 text-xs font-bold tracking-[0.2em] text-[var(--text-muted)] uppercase">
          Earth-404 • Continuity Gap
        </p>

        <h1 className="font-display mt-2 text-4xl tracking-wider text-[var(--text-primary)] sm:text-5xl">
          Signal Lost in the Multiverse
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
          This timeline branch doesn’t exist in the DC Decoded continuity
          graph. Head back Home to browse curated universes, comic
          eras, and character spotlights.
        </p>

        <form action="/explore" method="get" className="mt-6">
          <label htmlFor="not-found-search" className="sr-only">
            Search stories
          </label>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                id="not-found-search"
                name="q"
                type="search"
                placeholder="Search comics, films, and series"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] pr-3 pl-10 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-[var(--accent-gold-fill)] bg-[var(--accent-gold-fill)] px-4 text-sm font-semibold text-[var(--text-on-accent)]"
            >
              Search
            </button>
          </div>
        </form>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--accent-gold-fill)] bg-[var(--accent-gold-fill)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back Home</span>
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
