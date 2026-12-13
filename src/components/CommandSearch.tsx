'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Film,
  Search,
  Tv,
  X,
} from 'lucide-react';
import SheetHandle from '@/components/SheetHandle';
import useFocusTrap from '@/hooks/useFocusTrap';
import { LORE_NODES } from '@/data/dcLoreGraph';
import { GLOSSARY_TERMS } from '@/data/glossary';
import { LEARNING_TRACKS } from '@/data/learningTracks';
import type { LoreNode, MediumType } from '@/types/lore';

export type CommandSearchAction =
  | { type: 'node'; nodeId: string }
  | { type: 'glossary'; termId: string }
  | { type: 'track' };

interface CommandSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (action: CommandSearchAction) => void;
}

interface SearchItem {
  id: string;
  category: 'Story Node' | 'Glossary Term' | 'Beginner Track';
  title: string;
  subtitle: string;
  searchBlob: string;
  medium?: MediumType;
  action: CommandSearchAction;
}

function fuzzyScore(query: string, target: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;

  const text = target.toLowerCase();
  if (text === q) return 100;
  if (text.startsWith(q)) return 85;

  const idx = text.indexOf(q);
  if (idx !== -1) {
    const isWordStart = idx === 0 || /[\s\-:/]/.test(text[idx - 1] ?? '');
    return isWordStart ? 75 : 60;
  }

  // Subsequence fuzzy match
  let qi = 0;
  let consecutive = 0;
  let maxConsecutive = 0;

  for (let i = 0; i < text.length && qi < q.length; i += 1) {
    if (text[i] === q[qi]) {
      qi += 1;
      consecutive += 1;
      if (consecutive > maxConsecutive) maxConsecutive = consecutive;
    } else {
      consecutive = 0;
    }
  }

  if (qi < q.length) return 0;
  return 20 + maxConsecutive * 5;
}

function ItemIcon({ item }: { item: SearchItem }) {
  if (item.category === 'Glossary Term') {
    return <BookOpen className="h-4 w-4 text-[var(--text-secondary)]" />;
  }
  if (item.category === 'Beginner Track') {
    return <Compass className="h-4 w-4 text-emerald-400" />;
  }
  switch (item.medium) {
    case 'Comic Arc':
      return <BookOpen className="h-4 w-4 text-[var(--medium-comic)]" />;
    case 'Live-Action Film':
      return <Film className="h-4 w-4 text-[var(--medium-film)]" />;
    case 'Animated Film':
      return <Film className="h-4 w-4 text-[var(--medium-animation)]" />;
    default:
      return <Tv className="h-4 w-4 text-[var(--medium-tv)]" />;
  }
}

export default function CommandSearch({
  isOpen,
  onClose,
  onSelectAction,
}: CommandSearchProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogContentRef = useFocusTrap<HTMLDivElement>(isOpen, false);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const allItems = useMemo<SearchItem[]>(() => {
    const nodeItems: SearchItem[] = LORE_NODES.map((node: LoreNode) => ({
      id: `node-${node.id}`,
      category: 'Story Node',
      title: `${node.title} (${node.year})`,
      subtitle: `${node.medium} • ${node.universe} • ${node.creators.join(', ')}`,
      searchBlob: `${node.title} ${node.year} ${node.medium} ${node.universe} ${node.creators.join(' ')} ${node.keyCharacters.join(' ')} ${node.beginnerSummary}`,
      medium: node.medium,
      action: { type: 'node', nodeId: node.id },
    }));

    const glossaryItems: SearchItem[] = GLOSSARY_TERMS.map((term) => ({
      id: `glossary-${term.id}`,
      category: 'Glossary Term',
      title: term.term,
      subtitle: term.shortDefinition,
      searchBlob: `${term.term} ${term.shortDefinition} ${term.whyItMattersForBeginners}`,
      action: { type: 'glossary', termId: term.id },
    }));

    const trackItems: SearchItem[] = LEARNING_TRACKS.map((track) => ({
      id: `track-${track.id}`,
      category: 'Beginner Track',
      title: track.title,
      subtitle: `${track.difficulty} • ${track.estimatedTime} • ${track.stepNodeIds.length} steps`,
      searchBlob: `${track.title} ${track.subtitle} ${track.difficulty}`,
      action: { type: 'track' },
    }));

    return [...nodeItems, ...glossaryItems, ...trackItems];
  }, []);

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return allItems.slice(0, 10);
    }

    return allItems
      .map((item) => {
        const titleScore = fuzzyScore(trimmed, item.title) * 1.4;
        const bodyScore = fuzzyScore(trimmed, item.searchBlob);
        return { item, score: Math.max(titleScore, bodyScore) };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((entry) => entry.item);
  }, [allItems, query]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const safeActiveIndex =
    results.length > 0 ? Math.min(activeIndex, results.length - 1) : 0;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev + 1) % results.length : 0
        );
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0
            ? (prev - 1 + results.length) % results.length
            : 0
        );
        return;
      }
      if (event.key === 'Enter' && results[safeActiveIndex]) {
        event.preventDefault();
        onSelectAction(results[safeActiveIndex].action);
        setQuery('');
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', onClose);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', onClose);
    };
  }, [isOpen, onClose, onSelectAction, results, safeActiveIndex]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-x-0 top-[var(--header-height)] bottom-[var(--mobile-nav-height)] z-40 flex items-start justify-center bg-black/75 p-4 pt-4 backdrop-blur-xs nav:bottom-0 sm:pt-12"
      role="dialog"
      aria-modal="true"
      aria-label="Command search palette"
    >
      <button
        type="button"
        aria-label="Close command search"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div
        ref={dialogContentRef}
        className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <SheetHandle onDismiss={onClose} label="Close search sheet" />
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--accent-blue)]" />
          <input
            ref={inputRef}
            type="text"
            aria-label="Search stories, glossary terms, and tracks"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to any comic, film, TV series, glossary term, or track..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
              }}
              aria-label="Clear command search"
              className="rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command search"
            className="rounded-md border border-[var(--border)] bg-[var(--surface-raised)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            ESC
          </button>
        </div>

        {/* Search Results */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No matches for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Try searching &ldquo;Superman&rdquo;, &ldquo;Crisis&rdquo;,
                &ldquo;Speed Force&rdquo;, or &ldquo;Batman&rdquo;.
              </p>
            </div>
          ) : (
            <ul role="listbox" className="space-y-1">
              {results.map((item, idx) => {
                const isActive = idx === safeActiveIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onSelectAction(item.action);
                        setQuery('');
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-sky-500/15 ring-1 ring-sky-500/40'
                          : 'hover:bg-[var(--surface-raised)]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-raised)]">
                          <ItemIcon item={item} />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                              {item.title}
                            </p>
                            <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                              {item.category}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <ArrowRight
                        className={`h-4 w-4 shrink-0 transition-opacity ${
                          isActive
                            ? 'text-[var(--accent-blue)] opacity-100'
                            : 'text-[var(--text-muted)] opacity-40'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Palette Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-raised)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
          <span>
            <kbd className="font-mono font-semibold">↑↓</kbd> navigate •{' '}
            <kbd className="font-mono font-semibold">Enter</kbd> open
          </span>
          <span>Searching {allItems.length} stories, terms &amp; tracks</span>
        </div>
      </div>
    </div>
  );
}
