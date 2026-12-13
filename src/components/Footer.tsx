'use client';

import Link from 'next/link';
import { BookOpen, ExternalLink, Info } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import TmdbMark from '@/components/TmdbMark';

interface FooterProps {
  onOpenGlossaryDrawer: () => void;
}

export default function Footer({ onOpenGlossaryDrawer }: FooterProps) {
  return (
    <footer
      aria-label="Site information"
      className="mt-auto border-t border-[var(--border)] bg-[var(--surface)] pb-20 nav:pb-0"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Brand & About */}
          <div className="space-y-3">
            <BrandLogo compact />
            <p className="max-w-sm text-xs leading-relaxed text-[var(--text-muted)]">
              An interactive comics-to-screen continuity guide built for curious
              newcomers and lifelong readers exploring how classic DC arcs shape
              cinema, television, and animation.
            </p>
          </div>

          {/* Navigation & Credits */}
          <div className="space-y-2.5">
            <h2 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
              <Info className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
              <span>Explore &amp; About</span>
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <li>
                <Link
                  href="/"
                  className="text-[var(--text-muted)] transition-colors hover:text-[var(--accent-blue)]"
                >
                  Guides Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/explore"
                  className="text-[var(--text-muted)] transition-colors hover:text-[var(--accent-blue)]"
                >
                  Full Explorer
                </Link>
              </li>
              <li>
                <Link
                  href="/matrix"
                  className="text-[var(--text-muted)] transition-colors hover:text-[var(--accent-blue)]"
                >
                  Comic vs. Screen
                </Link>
              </li>
              <li>
                <Link
                  href="/tracks"
                  className="text-[var(--text-muted)] transition-colors hover:text-[var(--accent-blue)]"
                >
                  Beginner Tracks
                </Link>
              </li>
              <li>
                <Link
                  href="/glossary"
                  className="text-[var(--text-muted)] transition-colors hover:text-[var(--accent-blue)]"
                >
                  Full Glossary
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-[var(--text-muted)] transition-colors hover:text-[var(--accent-blue)]"
                >
                  About &amp; Sources
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenGlossaryDrawer}
                  className="inline-flex items-center gap-1 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-blue)]"
                >
                  <BookOpen className="h-3 w-3" />
                  <span>Quick Glossary</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Credits & Open Source */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-bold tracking-wider text-[var(--text-primary)] uppercase">
              Credits &amp; Open Source
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              Curated continuity metadata inspired by DC Comics creators and
              screen storytellers. Built with Next.js App Router, TypeScript,
              and Tailwind CSS.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://github.com/najiatislam/dc-decoded"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="h-4 w-4"
                >
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                </svg>
                <span>GitHub Repository</span>
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>

              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)]"
              >
                <span>Attribution &amp; Privacy</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Legal Disclaimer */}
        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[var(--border)] pt-5 text-[11px] text-[var(--text-muted)] sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p>
              Unofficial fan project. DC and related characters are trademarks of
              DC Comics / Warner Bros. Discovery.
            </p>
            <p className="flex items-center gap-2">
              <TmdbMark className="h-3.5 w-14" />
              <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
            </p>
            <p>Comic covers via Open Library (openlibrary.org). Cover art belongs to its respective publishers.</p>
          </div>
          <p className="font-mono">Spoiler-Safe Editorial Architecture</p>
        </div>
      </div>
    </footer>
  );
}
