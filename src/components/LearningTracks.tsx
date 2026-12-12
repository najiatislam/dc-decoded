'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Compass,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  CANON_STATUS_STYLES,
  MEDIUM_BADGE_STYLES,
} from '@/components/NodeInspector';
import { LORE_NODES } from '@/data/dcLoreGraph';
import { LEARNING_TRACKS, type LearningTrack } from '@/data/learningTracks';
import type { LoreNode } from '@/types/lore';

interface LearningTracksProps {
  onSelectNodeInExplorer: (nodeId: string) => void;
}

type ProgressMap = Record<string, boolean>;

const STORAGE_KEY = 'dc-decoded-progress';
const EMPTY_PROGRESS: ProgressMap = {};

let cachedRawProgress: string | null = null;
let cachedParsedProgress: ProgressMap = EMPTY_PROGRESS;
const progressListeners = new Set<() => void>();

function notifyProgressListeners() {
  for (const listener of progressListeners) {
    listener();
  }
}

function getProgressSnapshot(): ProgressMap {
  if (typeof window === 'undefined') {
    return EMPTY_PROGRESS;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRawProgress) {
      return cachedParsedProgress;
    }

    cachedRawProgress = raw;
    if (!raw) {
      cachedParsedProgress = EMPTY_PROGRESS;
      return cachedParsedProgress;
    }

    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const sanitized: ProgressMap = {};
      for (const [key, value] of Object.entries(parsed)) {
        if (typeof value === 'boolean') {
          sanitized[key] = value;
        }
      }
      cachedParsedProgress = sanitized;
    } else {
      cachedParsedProgress = EMPTY_PROGRESS;
    }

    return cachedParsedProgress;
  } catch {
    return EMPTY_PROGRESS;
  }
}

function getServerProgressSnapshot(): ProgressMap {
  return EMPTY_PROGRESS;
}

function subscribeProgress(callback: () => void): () => void {
  progressListeners.add(callback);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      cachedRawProgress = null;
      callback();
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  return () => {
    progressListeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function writeProgress(next: ProgressMap) {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRawProgress = serialized;
    cachedParsedProgress = next;
    notifyProgressListeners();
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function getStepKey(trackId: string, nodeId: string): string {
  return `${trackId}:${nodeId}`;
}

const DIFFICULTY_STYLES: Record<LearningTrack['difficulty'], string> = {
  'Zero Knowledge':
    'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  Intermediate: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
};

export default function LearningTracks({
  onSelectNodeInExplorer,
}: LearningTracksProps) {
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    () => LEARNING_TRACKS[0]?.id ?? ''
  );

  const progressMap = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  const nodeMap = useMemo(
    () => new Map(LORE_NODES.map((node) => [node.id, node])),
    []
  );

  const activeTrack = useMemo(
    () =>
      LEARNING_TRACKS.find((track) => track.id === selectedTrackId) ??
      LEARNING_TRACKS[0],
    [selectedTrackId]
  );

  const toggleStepCompleted = (trackId: string, nodeId: string) => {
    const key = getStepKey(trackId, nodeId);
    const current = getProgressSnapshot();
    const next: ProgressMap = { ...current };
    if (next[key]) {
      delete next[key];
    } else {
      next[key] = true;
    }
    writeProgress(next);
  };

  const resetTrackProgress = (track: LearningTrack) => {
    const current = getProgressSnapshot();
    const next: ProgressMap = { ...current };
    for (const nodeId of track.stepNodeIds) {
      delete next[getStepKey(track.id, nodeId)];
    }
    writeProgress(next);
  };

  if (!activeTrack) {
    return null;
  }

  const activeSteps = activeTrack.stepNodeIds
    .map((nodeId) => nodeMap.get(nodeId))
    .filter((node): node is LoreNode => Boolean(node));

  const activeCompletedCount = activeTrack.stepNodeIds.filter((nodeId) =>
    Boolean(progressMap[getStepKey(activeTrack.id, nodeId)])
  ).length;
  const activeTotalCount = activeTrack.stepNodeIds.length;
  const activeProgressPercent =
    activeTotalCount > 0
      ? Math.round((activeCompletedCount / activeTotalCount) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <section className="rounded-2xl border border-[#1E293B] bg-[#111827] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-100">
                Beginner Reading &amp; Watch Tracks
              </h2>
              <p className="text-xs text-slate-400">
                Guided, spoiler-free sequences pairing essential DC comics with
                their screen counterparts. Progress saves automatically.
              </p>
            </div>
          </div>

          <span className="self-start rounded-full border border-[#1E293B] bg-[#090D16] px-3 py-1 text-xs font-medium text-slate-300 sm:self-auto">
            {LEARNING_TRACKS.length} curated paths
          </span>
        </div>

        {/* Track Selector Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {LEARNING_TRACKS.map((track) => {
            const isSelected = track.id === activeTrack.id;
            const completedCount = track.stepNodeIds.filter((nodeId) =>
              Boolean(progressMap[getStepKey(track.id, nodeId)])
            ).length;
            const totalCount = track.stepNodeIds.length;
            const percent =
              totalCount > 0
                ? Math.round((completedCount / totalCount) * 100)
                : 0;

            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrackId(track.id)}
                aria-pressed={isSelected}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-sky-400/70 bg-sky-500/10 shadow-lg ring-2 ring-sky-500/30'
                    : 'border-[#1E293B] bg-[#090D16] hover:border-slate-600 hover:bg-slate-900/70'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${DIFFICULTY_STYLES[track.difficulty]}`}
                    >
                      {track.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {track.estimatedTime}
                    </span>
                  </div>

                  <h3 className="mt-3 text-sm font-bold tracking-tight text-slate-100 sm:text-base">
                    {track.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-400">
                    {track.subtitle}
                  </p>
                </div>

                {/* Live Progress Bar */}
                <div className="mt-4 border-t border-[#1E293B] pt-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-300">
                      {completedCount} / {totalCount} completed
                    </span>
                    <span className="font-mono font-semibold text-sky-300">
                      {percent}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        completedCount === totalCount && totalCount > 0
                          ? 'bg-emerald-400'
                          : 'bg-sky-400'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Track Detail & Ordered Steps */}
      <section className="rounded-2xl border border-[#1E293B] bg-[#111827] p-5 sm:p-6">
        <div className="flex flex-col gap-4 border-b border-[#1E293B] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${DIFFICULTY_STYLES[activeTrack.difficulty]}`}
              >
                {activeTrack.difficulty}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#1E293B] bg-[#090D16] px-2.5 py-0.5 text-[11px] text-slate-300">
                <Clock className="h-3 w-3 text-sky-400" />
                {activeTrack.estimatedTime}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                {activeCompletedCount} / {activeTotalCount} completed (
                {activeProgressPercent}%)
              </span>
            </div>
            <h3 className="mt-2.5 text-xl font-bold tracking-tight text-slate-50">
              {activeTrack.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              {activeTrack.subtitle}
            </p>
          </div>

          {activeCompletedCount > 0 && (
            <button
              type="button"
              onClick={() => resetTrackProgress(activeTrack)}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#1E293B] bg-[#090D16] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset track</span>
            </button>
          )}
        </div>

        {/* Ordered Vertical Step Cards */}
        <ol className="mt-6 space-y-4">
          {activeSteps.map((node, index) => {
            const stepNumber = index + 1;
            const isCompleted = Boolean(
              progressMap[getStepKey(activeTrack.id, node.id)]
            );
            const mediumStyle = MEDIUM_BADGE_STYLES[node.medium];
            const canonStyle = CANON_STATUS_STYLES[node.canonStatus];
            const guidance = activeTrack.stepNotes[node.id];

            return (
              <li key={node.id} className="relative flex gap-4">
                {/* Vertical Step Rail */}
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-colors ${
                      isCompleted
                        ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                        : 'border-sky-500/50 bg-sky-500/15 text-sky-300'
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : stepNumber}
                  </div>
                  {index < activeSteps.length - 1 && (
                    <div className="mt-2 w-px flex-1 bg-[#1E293B]" />
                  )}
                </div>

                {/* Step Content Card */}
                <div
                  className={`flex-1 rounded-2xl border p-4 transition-all sm:p-5 ${
                    isCompleted
                      ? 'border-emerald-500/35 bg-emerald-950/10'
                      : 'border-[#1E293B] bg-[#090D16]/85 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                          Step {stepNumber}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${mediumStyle.badge}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${mediumStyle.dot}`}
                          />
                          {node.medium}
                        </span>
                        <span className="rounded-md border border-[#1E293B] bg-[#111827] px-2 py-0.5 text-[11px] font-medium text-slate-300">
                          {node.universe}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${canonStyle}`}
                        >
                          {node.canonStatus}
                        </span>
                      </div>

                      <h4 className="mt-2.5 text-base font-bold tracking-tight text-slate-100 sm:text-lg">
                        {node.title}{' '}
                        <span className="font-mono text-sm font-normal text-slate-400">
                          ({node.year})
                        </span>
                      </h4>
                    </div>

                    {/* Completion Checkbox */}
                    <label
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors select-none ${
                        isCompleted
                          ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200'
                          : 'border-[#1E293B] bg-[#111827] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isCompleted}
                        onChange={() =>
                          toggleStepCompleted(activeTrack.id, node.id)
                        }
                        className="h-4 w-4 cursor-pointer rounded border-slate-600 bg-[#090D16] accent-emerald-400"
                      />
                      <span>{isCompleted ? 'Completed' : 'Mark complete'}</span>
                    </label>
                  </div>

                  {/* Spoiler-Free Beginner Summary */}
                  <p className="mt-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {node.beginnerSummary}
                  </p>

                  {/* Track Step Guidance */}
                  {guidance && (
                    <div className="mt-3.5 rounded-xl border border-sky-500/25 bg-sky-500/5 p-3">
                      <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-sky-300 uppercase">
                        <Sparkles className="h-3 w-3" />
                        Why This Step Comes Next
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {guidance}
                      </p>
                    </div>
                  )}

                  {/* Inspect in Explorer CTA */}
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onSelectNodeInExplorer(node.id)}
                      className="inline-flex items-center gap-2 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300 transition-colors hover:border-sky-400/60 hover:bg-sky-500/20"
                    >
                      <span>Inspect Lore &amp; Comic Links</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
