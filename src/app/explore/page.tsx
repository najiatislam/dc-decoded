import { Suspense } from 'react';
import type { Metadata } from 'next';
import ExplorerClient from './ExplorerClient';

export const metadata: Metadata = {
  title: 'Full Continuity Explorer',
  description:
    'Search, filter, and map DC Comics source arcs against live-action films, animated movies, and television series.',
  alternates: { canonical: '/explore' },
};

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
          Loading DC Continuity Explorer...
        </div>
      }
    >
      <ExplorerClient />
    </Suspense>
  );
}
