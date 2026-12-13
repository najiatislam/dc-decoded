'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Compass,
  Lock,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useAppShell } from '@/components/AppShell';
import useFocusTrap from '@/hooks/useFocusTrap';
import PosterImage from '@/components/PosterImage';
import {
  CANON_STATUS_STYLES,
  MEDIUM_BADGE_STYLES,
} from '@/components/NodeInspector';
import { LORE_NODES } from '@/data/dcLoreGraph';
import { LEARNING_TRACKS, type LearningTrack } from '@/data/learningTracks';
import {
  BADGE_DEFINITIONS,
  getOverallProgressSummary,
  getProgressSnapshot,
  getServerProgressSnapshot,
  getStepKey,
  resetAllTrackProgress,
  resetSingleTrackProgress,
  subscribeProgress,
  toggleTrackStepProgress,
  type BadgeId,
} from '@/lib/progressStore';
import type { LoreNode } from '@/types/lore';

interface LearningTracksProps {
  onSelectNodeInExplorer: (nodeId: string) => void;
  initialTrackId?: string;
}

const DIFFICULTY_STYLES: Record<LearningTrack['difficulty'], string> = {
  'Zero Knowledge':
    'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  Intermediate: 'border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text-secondary)]',
};

function ProgressRing({
  percent,
  size = 52,
  strokeWidth = 4.5,
  isComplete = false,
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  isComplete?: boolean;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={`${clamped}% complete`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-700/60"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={`transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none ${
            isComplete ? 'text-emerald-400' : 'text-[var(--accent-blue)]'
          }`}
        />
      </svg>
      <span className="absolute font-numeric text-[11px] font-bold text-[var(--text-primary)]">
        {clamped}%
      </span>
    </div>
  );
}

function BadgeGlyph({
  badgeId,
  unlocked,
}: {
  badgeId: BadgeId;
  unlocked: boolean;
}) {
  if (!unlocked) {
    return <Lock className="h-4 w-4 text-[var(--text-muted)]" />;
  }
  switch (badgeId) {
    case 'first-issue':
      return <Sparkles className="h-4 w-4 text-sky-400" />;
    case 'multiverse-explorer':
      return <Compass className="h-4 w-4 text-[var(--text-secondary)]" />;
    case 'crisis-survivor':
      return <Trophy className="h-4 w-4 text-emerald-400" />;
  }
}

export default function LearningTracks({
  onSelectNodeInExplorer,
  initialTrackId,
}: LearningTracksProps) {
  const { showToast, setBackdropTrackSlug } = useAppShell();

  const resolvedInitialTrack = useMemo(() => {
    if (
      initialTrackId &&
      LEARNING_TRACKS.some((track) => track.id === initialTrackId)
    ) {
      return initialTrackId;
    }
    return LEARNING_TRACKS[0]?.id ?? '';
  }, [initialTrackId]);

  const [selectedTrackId, setSelectedTrackId] =
    useState<string>(resolvedInitialTrack);
  const [confirmResetMode, setConfirmResetMode] = useState<
    null | 'track' | 'all'
  >(null);
  const resetDialogRef = useFocusTrap<HTMLDivElement>(Boolean(confirmResetMode));

  useEffect(() => {
    if (!confirmResetMode) return;
    const closeOnDismiss = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
      event.preventDefault();
      setConfirmResetMode(null);
    };
    window.addEventListener('keydown', closeOnDismiss);
    window.addEventListener('popstate', closeOnDismiss);
    return () => {
      window.removeEventListener('keydown', closeOnDismiss);
      window.removeEventListener('popstate', closeOnDismiss);
    };
  }, [confirmResetMode]);

  useEffect(() => {
    if (!confirmResetMode) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [confirmResetMode]);

  const progressStore = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  const overallSummary = useMemo(
    () => getOverallProgressSummary(progressStore),
    [progressStore]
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

  useEffect(() => {
    if (activeTrack) {
      setBackdropTrackSlug(activeTrack.id);
    }
  }, [activeTrack, setBackdropTrackSlug]);

  const handleToggleStep = (trackId: string, nodeId: string) => {
    const { newlyUnlockedBadges, completedTrackNow } = toggleTrackStepProgress(
      trackId,
      nodeId
    );

    for (const badgeId of newlyUnlockedBadges) {
      const def = BADGE_DEFINITIONS.find((b) => b.id === badgeId);
      if (def) {
        showToast(`Badge unlocked: ${def.title}!`, 'gold');
      }
    }

    if (completedTrackNow) {
      showToast('Track completed! Way to master the timeline.', 'success');
    }
  };

  if (!activeTrack) {
    return null;
  }

  const activeSteps = activeTrack.stepNodeIds
    .map((nodeId) => nodeMap.get(nodeId))
    .filter((node): node is LoreNode => Boolean(node));

  const activeCompletedCount = activeTrack.stepNodeIds.filter((nodeId) =>
    Boolean(progressStore.completedSteps[getStepKey(activeTrack.id, nodeId)])
  ).length;
  const activeTotalCount = activeTrack.stepNodeIds.length;
  const activeProgressPercent =
    activeTotalCount > 0
      ? Math.round((activeCompletedCount / activeTotalCount) * 100)
      : 0;
  const isTrackComplete =
    activeTotalCount > 0 && activeCompletedCount === activeTotalCount;

  const nextIncompleteTrack = LEARNING_TRACKS.find(
    (track) =>
      track.id !== activeTrack.id &&
      track.stepNodeIds.some(
        (id) => !progressStore.completedSteps[getStepKey(track.id, id)]
      )
  );

  return (
    <div className="relative z-10 space-y-6">
        {/* Section Header + Overall Progress & Badges */}
        <section className="world-title-glow rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-3xl tracking-wide text-slate-100 sm:text-4xl">
                  Beginner Reading &amp; Watch Tracks
                </h1>
                <p className="text-xs text-slate-400 sm:text-sm">
                  Guided, spoiler-free sequences pairing essential DC comics with
                  their screen counterparts. Progress &amp; badges save locally.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 font-numeric text-xs font-semibold text-slate-200">
                Overall: {overallSummary.completed}/{overallSummary.total} (
                {overallSummary.percent}%)
              </span>
              {overallSummary.completed > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmResetMode('all')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-rose-500/50 hover:text-rose-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset All</span>
                </button>
              )}
            </div>
          </div>

          {/* Unlockable Local Badges */}
          <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
                <Award className="h-3.5 w-3.5" />
                <span>
                  Track Badges ({progressStore.unlockedBadges.length}/
                  {BADGE_DEFINITIONS.length} Unlocked)
                </span>
              </p>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {BADGE_DEFINITIONS.map((badge) => {
                const isUnlocked = progressStore.unlockedBadges.includes(
                  badge.id
                );
                return (
                  <div
                    key={badge.id}
                    className={`flex items-start gap-3 rounded-xl border p-3 transition-colors motion-reduce:transition-none ${
                      isUnlocked
                        ? 'border-[var(--accent-gold)]/45 bg-[var(--accent-gold)]/10'
                        : 'border-[var(--border)] bg-[var(--surface)] opacity-75'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                        isUnlocked
                          ? 'border-[var(--accent-gold)]/50 bg-[var(--surface-subtle)]'
                          : 'border-[var(--border)] bg-[var(--surface-subtle)]'
                      }`}
                    >
                      <BadgeGlyph badgeId={badge.id} unlocked={isUnlocked} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-slate-100">
                          {badge.title}
                        </p>
                        {isUnlocked && (
                          <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300 uppercase">
                            Unlocked
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                        {isUnlocked ? badge.description : badge.unlockHint}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Track Selector Cards with SVG Progress Rings */}
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {LEARNING_TRACKS.map((track) => {
              const isSelected = track.id === activeTrack.id;
              const completedCount = track.stepNodeIds.filter((nodeId) =>
                Boolean(
                  progressStore.completedSteps[getStepKey(track.id, nodeId)]
                )
              ).length;
              const totalCount = track.stepNodeIds.length;
              const percent =
                totalCount > 0
                  ? Math.round((completedCount / totalCount) * 100)
                  : 0;
              const complete = totalCount > 0 && completedCount === totalCount;

              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedTrackId(track.id)}
                  aria-pressed={isSelected}
                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all motion-reduce:transition-none ${
                    isSelected
                      ? 'border-sky-400/70 bg-sky-500/10 shadow-lg ring-2 ring-sky-500/30'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-raised)]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-1.5">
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

                      <ProgressRing percent={percent} isComplete={complete} />
                    </div>

                    <h2 className="mt-3 text-sm font-bold tracking-tight text-slate-100 sm:text-base">
                      {track.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-400">
                      {track.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-[11px]">
                    <span className="font-medium text-slate-300">
                      {completedCount} / {totalCount} completed
                    </span>
                    {complete ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                        <Check className="h-3.5 w-3.5" />
                        Finished
                      </span>
                    ) : (
                      <span className="font-semibold text-sky-300">
                        {isSelected ? 'Viewing' : 'Select Track'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Reduced-Motion-Safe Celebration Banner on Track Completion */}
        {isTrackComplete && (
          <section
            role="status"
            className="rounded-2xl border border-emerald-500/45 bg-[var(--surface)] p-5 shadow-lg"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/50 bg-emerald-500/20 text-emerald-300">
                  <PartyPopper className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
                    Track Completed • 100%
                  </p>
                  <h3 className="mt-0.5 text-lg font-bold text-slate-50">
                    You finished &ldquo;{activeTrack.title}&rdquo;!
                  </h3>
                  <p className="mt-1 text-xs text-slate-300">
                    Crisis Survivor badge unlocked. Ready to compare adaptations
                    side-by-side or start another timeline?
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {nextIncompleteTrack && (
                  <button
                    type="button"
                    onClick={() => setSelectedTrackId(nextIncompleteTrack.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
                  >
                    <span>Next Track</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
                <Link
                  href="/matrix"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-sky-500/50"
                >
                  <span>Compare in Matrix</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Active Track Detail & Ordered Steps */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <ProgressRing
                percent={activeProgressPercent}
                size={60}
                strokeWidth={5}
                isComplete={isTrackComplete}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${DIFFICULTY_STYLES[activeTrack.difficulty]}`}
                  >
                    {activeTrack.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] text-slate-300">
                    <Clock className="h-3 w-3 text-sky-400" />
                    {activeTrack.estimatedTime}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                    {activeCompletedCount} / {activeTotalCount} completed
                  </span>
                </div>
                <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-50">
                  {activeTrack.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {activeTrack.subtitle}
                </p>
              </div>
            </div>

            {activeCompletedCount > 0 && (
              <button
                type="button"
                onClick={() => setConfirmResetMode('track')}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-rose-500/50 hover:text-rose-300 sm:self-auto"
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
                progressStore.completedSteps[getStepKey(activeTrack.id, node.id)]
              );
              const mediumStyle = MEDIUM_BADGE_STYLES[node.medium];
              const canonStyle = CANON_STATUS_STYLES[node.canonStatus];
              const guidance = activeTrack.stepNotes[node.id];

              return (
                <li key={node.id} className="learning-track-step relative flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-colors motion-reduce:transition-none ${
                        isCompleted
                          ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                          : 'border-sky-500/50 bg-sky-500/15 text-sky-300'
                      }`}
                    >
                      {isCompleted ? <Check className="h-4 w-4" /> : stepNumber}
                    </div>
                    {index < activeSteps.length - 1 && (
                      <div className="mt-2 w-px flex-1 bg-[var(--border)]" />
                    )}
                  </div>

                  <div
                    className={`flex-1 rounded-2xl border p-4 transition-all motion-reduce:transition-none sm:p-5 ${
                      isCompleted
                        ? 'border-emerald-500/35 bg-emerald-950/10'
                        : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-hover)]'
                    }`}
                  >
                    <div className="mb-4 grid grid-cols-[96px_minmax(0,1fr)] gap-4 sm:grid-cols-[112px_minmax(0,1fr)]">
                      <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-[var(--border)]">
                        <PosterImage
                          node={node}
                          width={342}
                          sizes="112px"
                          showSkeleton
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-numeric text-[11px] font-bold tracking-wider text-slate-400 uppercase">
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
                          <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-slate-300">
                            {node.universe}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${canonStyle}`}
                          >
                            {node.canonStatus}
                          </span>
                        </div>

                        <h4 className="mt-2.5 text-base font-bold tracking-tight text-slate-100 sm:text-lg">
                          <Link
                            href={`/node/${node.id}`}
                            className="hover:text-sky-300"
                          >
                            {node.title}{' '}
                            <span className="font-mono text-sm font-normal text-slate-400">
                              ({node.year})
                            </span>
                          </Link>
                        </h4>
                      </div>

                      <label
                        className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors select-none sm:min-h-0 ${
                          isCompleted
                            ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200'
                            : 'border-[var(--border)] bg-[var(--surface)] text-slate-300 hover:border-[var(--border-hover)]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isCompleted}
                          onChange={() =>
                            handleToggleStep(activeTrack.id, node.id)
                          }
                          className="h-4 w-4 cursor-pointer rounded border-[var(--border)] bg-[var(--surface-subtle)] accent-emerald-400"
                        />
                        <span>{isCompleted ? 'Completed' : 'Mark complete'}</span>
                      </label>
                    </div>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {node.beginnerSummary}
                    </p>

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

                    <div className="mt-4 flex flex-wrap justify-end gap-2">
                      <Link
                        href={`/node/${node.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-500/50 hover:text-sky-200"
                      >
                        <span>Open Full Lore Page</span>
                      </Link>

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

        {/* Reset Progress Confirmation Dialog */}
        {confirmResetMode && (
          <div
            className="fixed inset-x-0 top-[var(--header-height)] bottom-[var(--mobile-nav-height)] z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs nav:bottom-0"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-dialog-title"
          >
            <div
              ref={resetDialogRef}
              className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="reset-dialog-title"
                  className="text-base font-bold text-slate-100"
                >
                  {confirmResetMode === 'all'
                    ? 'Reset All Learning Progress?'
                    : `Reset "${activeTrack.title}"?`}
                </h3>
                <button
                  type="button"
                  onClick={() => setConfirmResetMode(null)}
                  aria-label="Cancel reset"
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                {confirmResetMode === 'all'
                  ? 'This will clear all completed steps and locked/unlocked track badges stored in your browser. This action cannot be undone.'
                  : 'This will uncheck all completed steps for this track and recalculate your earned badges.'}
              </p>

              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmResetMode(null)}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-xs font-semibold text-slate-300 hover:border-[var(--border-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirmResetMode === 'all') {
                      resetAllTrackProgress();
                      showToast('Progress reset.', 'info');
                    } else {
                      resetSingleTrackProgress(activeTrack.id);
                      showToast('Progress reset.', 'info');
                    }
                    setConfirmResetMode(null);
                  }}
                  className="rounded-xl border border-rose-500/50 bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}
