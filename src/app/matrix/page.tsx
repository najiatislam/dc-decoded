import { Suspense } from 'react';
import type { Metadata } from 'next';
import MatrixClient from './MatrixClient';

export const metadata: Metadata = {
  title: 'Comic vs. Screen Comparison Matrix',
  description:
    'Compare original DC comic arcs side-by-side against their live-action and animated adaptations with fidelity scores and spoiler protection.',
  alternates: { canonical: '/matrix' },
};

export default function MatrixPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
          Loading Comic vs. Screen Matrix...
        </div>
      }
    >
      <MatrixClient />
    </Suspense>
  );
}
