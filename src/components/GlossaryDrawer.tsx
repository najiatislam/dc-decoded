'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Search, Sparkles, X } from 'lucide-react';
import SheetHandle from '@/components/SheetHandle';
import useFocusTrap from '@/hooks/useFocusTrap';
import { GLOSSARY_TERMS } from '@/data/glossary';
import type { GlossaryTerm } from '@/types/lore';

interface GlossaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  highlightedTermId?: string | null;
  onSelectTerm?: (termId: string | null) => void;
}

export default function GlossaryDrawer({
  isOpen,
  onClose,
  highlightedTermId = null,
  onSelectTerm,
}: GlossaryDrawerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const termRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const panelRef = useFocusTrap<HTMLElement>(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', onClose);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', onClose);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !highlightedTermId) return;

    const targetEl = termRefs.current[highlightedTermId];
    if (targetEl) {
      targetEl.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
        block: 'center',
      });
    }
  }, [isOpen, highlightedTermId]);

  const filteredTerms = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return GLOSSARY_TERMS;

    return GLOSSARY_TERMS.filter(
      (item) =>
        item.term.toLowerCase().includes(query) ||
        item.shortDefinition.toLowerCase().includes(query) ||
        item.whyItMattersForBeginners.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  if (!isOpen) {
    return null;
  }

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  return (
    <div
      className="glossary-drawer fixed inset-x-0 top-[var(--header-height)] bottom-[var(--mobile-nav-height)] z-40 flex justify-end nav:bottom-0"
      role="dialog"
      aria-modal="true"
      aria-label="DC Lore Glossary"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close glossary drawer"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-over Panel */}
      <aside
        ref={panelRef}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--surface-subtle)] shadow-2xl"
      >
        <SheetHandle onDismiss={onClose} label="Close glossary sheet" />
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/15 text-sky-300">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                DC Lore Glossary
              </h2>
              <p className="text-xs text-slate-400">
                Essential continuity terms decoded for beginners
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close glossary"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 text-slate-400 transition-colors hover:border-[var(--border-hover)] hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Search */}
        <div className="border-b border-[var(--border)] px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              aria-label="Search glossary terms"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search terms (e.g. Crisis, Multiverse, DCAU)..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2 pr-9 pl-9 text-sm text-slate-100 placeholder-slate-500 focus:border-[var(--accent-gold)] focus:ring-1 focus:ring-[var(--accent-gold)]/40 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear glossary search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              Showing {filteredTerms.length} of {GLOSSARY_TERMS.length} terms
            </span>
            {highlightedTermId && (
              <button
                type="button"
                onClick={() => onSelectTerm?.(null)}
                className="text-sky-400 hover:text-sky-300"
              >
                Clear highlight
              </button>
            )}
          </div>
        </div>

        {/* Terms List */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {filteredTerms.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-6 text-center">
              <p className="text-sm font-medium text-slate-300">
                No matching glossary terms
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try searching for &ldquo;Crisis&rdquo;, &ldquo;Speed Force&rdquo;,
                or &ldquo;Elseworlds&rdquo;.
              </p>
              <button
                type="button"
                onClick={handleClearSearch}
                className="mt-3 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20"
              >
                Show all terms
              </button>
            </div>
          ) : (
            filteredTerms.map((item: GlossaryTerm) => {
              const isHighlighted =
                highlightedTermId !== null &&
                (item.id === highlightedTermId ||
                  item.term.toLowerCase() === highlightedTermId.toLowerCase());

              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    termRefs.current[item.id] = el;
                  }}
                  onClick={() => onSelectTerm?.(item.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelectTerm?.(item.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Highlight glossary term ${item.term}`}
                  className={`cursor-pointer rounded-xl border p-4 transition-all ${
                    isHighlighted
                      ? 'border-sky-400/70 bg-sky-500/10 ring-2 ring-sky-500/30'
                      : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-100">
                      {item.term}
                    </h3>
                    {isHighlighted && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-sky-300 uppercase">
                        <Sparkles className="h-3 w-3" />
                        Selected
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {item.shortDefinition}
                  </p>

                  <div className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5">
                    <p className="text-[11px] font-semibold tracking-wide text-slate-300 uppercase">
                      Why it matters for beginners
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {item.whyItMattersForBeginners}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
