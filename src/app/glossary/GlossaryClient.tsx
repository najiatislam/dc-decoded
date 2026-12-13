'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Search, Sparkles, X } from 'lucide-react';
import { LORE_NODES } from '@/data/dcLoreGraph';
import { GLOSSARY_TERMS } from '@/data/glossary';
import type { GlossaryTerm, LoreNode } from '@/types/lore';

export default function GlossaryClient() {
  const [query, setQuery] = useState('');

  const termsSorted = useMemo(
    () =>
      [...GLOSSARY_TERMS].sort((a, b) =>
        a.term.localeCompare(b.term, 'en', { sensitivity: 'base' })
      ),
    []
  );

  const nodesByTermId = useMemo(() => {
    const map = new Map<string, LoreNode[]>();
    for (const term of GLOSSARY_TERMS) {
      const matching = LORE_NODES.filter((node) =>
        node.glossaryTerms.some(
          (t) =>
            t.toLowerCase() === term.id.toLowerCase() ||
            t.toLowerCase() === term.term.toLowerCase()
        )
      );
      map.set(term.id, matching);
    }
    return map;
  }, []);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return termsSorted;
    return termsSorted.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.shortDefinition.toLowerCase().includes(q) ||
        item.whyItMattersForBeginners.toLowerCase().includes(q)
    );
  }, [query, termsSorted]);

  const groupedByLetter = useMemo(() => {
    const groups = new Map<string, GlossaryTerm[]>();
    for (const term of filteredTerms) {
      const letter = term.term[0]?.toUpperCase() ?? '#';
      const arr = groups.get(letter) ?? [];
      arr.push(term);
      groups.set(letter, arr);
    }
    return Array.from(groups.entries());
  }, [filteredTerms]);

  const letters = useMemo(
    () => groupedByLetter.map(([letter]) => letter),
    [groupedByLetter]
  );

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <section className="world-title-glow rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-500/35 bg-sky-500/15 text-sky-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-3xl tracking-wide text-[var(--text-primary)] sm:text-4xl">
                DC Continuity Glossary
              </h1>
              <p className="text-xs text-[var(--text-muted)] sm:text-sm">
                Alphabetical guide to core DC Comics and screen terminology,
                with direct links to stories where each concept appears.
              </p>
            </div>
          </div>

          <span className="self-start rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1 font-numeric text-xs font-semibold text-[var(--text-primary)] sm:self-auto">
            {filteredTerms.length} of {GLOSSARY_TERMS.length} terms
          </span>
        </div>

        {/* Search Input & Letter Jump */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              aria-label="Filter glossary terms"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter glossary terms (e.g. Crisis, Speed Force, Soft Canon)..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] py-2.5 pr-9 pl-10 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-blue)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear glossary filter"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {letters.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              {letters.map((letter) => (
                <a
                  key={letter}
                  href={`#letter-${letter}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] font-mono text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)]"
                >
                  {letter}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Alphabetical Glossary List */}
      {groupedByLetter.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No glossary terms match &ldquo;{query}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-3 rounded-xl border border-[var(--accent-blue)]/40 bg-[var(--accent-blue)]/15 px-4 py-2 text-xs font-semibold text-[var(--accent-blue)]"
          >
            Show all terms
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedByLetter.map(([letter, terms]) => (
            <section
              key={letter}
              id={`letter-${letter}`}
              className="scroll-mt-24 space-y-4"
            >
              <div className="flex items-center gap-3">
                <span                 className="font-display inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] text-xl text-[var(--text-primary)]">
                  {letter}
                </span>
                <div className="h-px flex-1 bg-[var(--border)]" />
              </div>

              <div className="grid grid-cols-1 gap-4 min-[900px]:grid-cols-2 min-[1400px]:grid-cols-3">
                {terms.map((term) => {
                  const seenInNodes = nodesByTermId.get(term.id) ?? [];
                  return (
                    <article
                      key={term.id}
                      id={term.id}
                      className="flex scroll-mt-24 flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
                    >
                      <div>
                        <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                          {term.term}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                          {term.shortDefinition}
                        </p>

                        <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-3.5">
                          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                            <Sparkles className="h-3 w-3" />
                            <span>Why It Matters for Beginners</span>
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)]">
                            {term.whyItMattersForBeginners}
                          </p>
                        </div>
                      </div>

                      {/* Seen In Links */}
                      <div className="mt-4 border-t border-[var(--border)] pt-3.5">
                        <p className="text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                          Seen In ({seenInNodes.length})
                        </p>
                        {seenInNodes.length === 0 ? (
                          <p className="mt-1 text-xs text-[var(--text-muted)]">
                            General DC continuity concept across titles.
                          </p>
                        ) : (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {seenInNodes.map((node) => (
                              <Link
                                key={node.id}
                                href={`/node/${node.id}`}
                                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)]"
                              >
                                <span>
                                  {node.title} ({node.year})
                                </span>
                                <ArrowRight className="h-2.5 w-2.5" />
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
