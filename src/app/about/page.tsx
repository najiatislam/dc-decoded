import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Database,
  ExternalLink,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import TmdbMark from '@/components/TmdbMark';
import { CONNECTION_EDGES, LORE_NODES } from '@/data/dcLoreGraph';
import { GLOSSARY_TERMS } from '@/data/glossary';
import { LEARNING_TRACKS } from '@/data/learningTracks';

export const metadata: Metadata = {
  title: 'About, Sources & Privacy',
  description:
    'Learn how DC Decoded curates comics-to-screen continuity data, respects your browser privacy, and attributes TMDB and Metron.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Header */}
      <section className="world-title-glow rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl sm:p-8">
        <BrandLogo />
        <h1 className="font-display mt-5 text-4xl tracking-wide text-[var(--text-primary)] sm:text-5xl">
          About DC Decoded
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          DC Decoded is a beginner-first, spoiler-protected continuity guide
          mapping how classic DC Comics story arcs inspire live-action films,
          animated features, and television series across timelines.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3.5">
            <p className="font-numeric text-2xl font-bold text-[var(--accent-blue)]">
              {LORE_NODES.length}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Story Nodes
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3.5">
            <p className="font-numeric text-2xl font-bold text-[var(--text-primary)]">
              {CONNECTION_EDGES.length}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Adaptation Links
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3.5">
            <p className="font-numeric text-2xl font-bold text-emerald-400">
              {LEARNING_TRACKS.length}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Curated Tracks
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3.5">
            <p className="font-numeric text-2xl font-bold text-violet-400">
              {GLOSSARY_TERMS.length}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Glossary Terms
            </p>
          </div>
        </div>
      </section>

      {/* Credits & Curated Architecture */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold tracking-wider text-[var(--text-primary)] uppercase">
            <Sparkles className="h-4 w-4 text-[var(--text-secondary)]" />
            <span>Credits &amp; Architecture</span>
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
            Designed and maintained as an open-source educational companion for
            new DC fans and long-time readers. Built with Next.js App Router,
            strict TypeScript, Tailwind CSS, and Lucide icons.
          </p>
          <div className="mt-4">
            <a
              href="https://github.com/najiatislam/dc-decoded"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-blue)]"
            >
              <span>View Source on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </article>

        {/* Privacy Note */}
        <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold tracking-wider text-[var(--text-primary)] uppercase">
            <Lock className="h-4 w-4 text-emerald-400" />
            <span>Privacy &amp; Local Storage</span>
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
            DC Decoded requires no account, sets no advertising or analytics
            cookies, and sends zero personal data to external servers. Your
            preferences—theme (<code className="font-mono">dc-decoded-theme-v1</code>),
            Spoiler Shield state (<code className="font-mono">dc-decoded-spoiler-shield</code>),
            reading track checklist (<code className="font-mono">dc-decoded-progress</code>),
            and bookmarks (<code className="font-mono">dc-decoded-bookmarks</code>)—are
            stored strictly in your browser’s <code className="font-mono">localStorage</code>.
          </p>
        </article>
      </section>

      {/* Data Sources & TMDB / Metron Attribution */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="inline-flex items-center gap-2 text-sm font-bold tracking-wider text-[var(--text-primary)] uppercase">
          <Database className="h-4 w-4 text-[var(--accent-blue)]" />
          <span>Data Sources &amp; Attribution</span>
        </h2>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
          <p>
            Story summaries, continuity classifications, fidelity scores, and
            comic-vs-screen comparisons are statically bundled inside the
            application so pages load instantaneously with zero runtime API
            tracking.
          </p>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4">
            <h3 className="font-bold text-[var(--text-primary)]">
              TMDB &amp; Metron Metadata Helper Attribution
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
              Optional offline metadata enrichment scripts in this repository
              can query{' '}
              <strong className="text-[var(--text-primary)]">
                The Movie Database (TMDB)
              </strong>{' '}
              for film/television release dates and credits, and{' '}
              <strong className="text-[var(--text-primary)]">
                Metron Comic Book Database
              </strong>{' '}
              for comic series and issue bibliographic metadata. This product is
              not endorsed or certified by TMDB or Metron.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4">
            <h3 className="inline-flex items-center gap-2 font-bold text-[var(--text-primary)]">
              <TmdbMark className="h-4 w-16" />
              <span>Image credits</span>
            </h3>
            <p className="mt-1.5">
              This product uses the TMDB API but is not endorsed or certified by TMDB.
              Poster and backdrop paths are fetched offline and served directly from
              TMDB image URLs. Comics and unmatched entries use original generated covers.
            </p>
            <p className="mt-2">
              Comic covers via Open Library (openlibrary.org). Cover art belongs to its respective publishers.
              Rights holders can request removal via the GitHub repository issues:
              https://github.com/najiatislam/dc-decoded/issues
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4">
            <h3 className="inline-flex items-center gap-1.5 font-bold text-[var(--text-secondary)]">
              <ShieldCheck className="h-4 w-4" />
              <span>Unofficial Fan Project Disclaimer</span>
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              Unofficial fan project. DC and related characters are trademarks
              of DC Comics / Warner Bros. Discovery. All commentary and
              educational continuity guides are provided for informational
              purposes.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--border)] pt-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-gold-fill)] bg-[var(--accent-gold-fill)] px-4 py-2 text-xs font-semibold text-[var(--bg)] hover:opacity-90"
          >
            <span>Open Guides Hub</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/glossary"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-blue)]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
            <span>Browse Glossary</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
