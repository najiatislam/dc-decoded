import { Suspense } from 'react';
import type { Metadata } from 'next';
import TracksClient from './TracksClient';

export const metadata: Metadata = {
  title: 'Beginner Reading & Watch Tracks',
  description:
    'Follow curated, spoiler-safe reading and watch sequences for James Gunn’s DCU, Batman on screen, and Flashpoint multiverse resets.',
  alternates: { canonical: '/tracks' },
};

export default function TracksPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
          Loading Beginner Tracks...
        </div>
      }
    >
      <TracksClient />
    </Suspense>
  );
}
