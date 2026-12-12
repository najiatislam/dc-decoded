'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('DC Decoded route error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 text-center">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-2xl sm:p-10">
        <div className="flex justify-center">
          <BrandLogo showTagline={false} />
        </div>

        <div className="mx-auto mt-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-secondary)]">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <h1 className="font-display mt-4 text-3xl tracking-wider text-[var(--text-primary)] sm:text-4xl">
          Timeline Anomaly Detected
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
          Something interrupted rendering this view. You can safely retry the
          page or return to the Guides Hub.
        </p>

        {error.digest && (
          <p className="mt-3 font-mono text-[11px] text-[var(--text-muted)]">
            Reference: {error.digest}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--accent-gold-fill)] bg-[var(--accent-gold-fill)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-gold)]"
          >
            <Home className="h-4 w-4 text-[var(--accent-gold)]" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
