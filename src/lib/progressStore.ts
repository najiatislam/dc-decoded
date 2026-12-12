import { LEARNING_TRACKS } from '@/data/learningTracks';

export type BadgeId = 'first-issue' | 'multiverse-explorer' | 'crisis-survivor';

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  description: string;
  unlockHint: string;
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-issue',
    title: 'First Issue',
    description: 'Took your first step into the DC continuity graph.',
    unlockHint: 'Complete 1 step in any track',
  },
  {
    id: 'multiverse-explorer',
    title: 'Multiverse Explorer',
    description: 'Crossed continuity lines across multiple DC eras.',
    unlockHint: 'Complete steps in 2+ tracks (or 5+ total steps)',
  },
  {
    id: 'crisis-survivor',
    title: 'Crisis Survivor',
    description: 'Finished an entire curated reading & watch track.',
    unlockHint: 'Complete 100% of any Learning Track',
  },
];

export interface ProgressStoreV2 {
  version: 2;
  completedSteps: Record<string, boolean>;
  unlockedBadges: BadgeId[];
  lastVisitedNodeId?: string;
  lastActiveTrackId?: string;
  updatedAt: string;
}

export const PROGRESS_V1_KEY = 'dc-decoded-progress';
export const PROGRESS_V2_KEY = 'dc-decoded-progress-v2';

const EMPTY_STORE: ProgressStoreV2 = {
  version: 2,
  completedSteps: {},
  unlockedBadges: [],
  updatedAt: '',
};

let cachedRawV2: string | null = null;
let cachedParsedV2: ProgressStoreV2 = EMPTY_STORE;
const listeners = new Set<() => void>();

export function getStepKey(trackId: string, nodeId: string): string {
  return `${trackId}:${nodeId}`;
}

export function computeUnlockedBadges(
  completedSteps: Record<string, boolean>
): BadgeId[] {
  const completedKeys = Object.entries(completedSteps)
    .filter(([, done]) => Boolean(done))
    .map(([key]) => key);

  const totalCompleted = completedKeys.length;
  if (totalCompleted === 0) return [];

  const unlocked: BadgeId[] = ['first-issue'];

  const tracksTouched = new Set(
    completedKeys.map((key) => key.split(':')[0]).filter(Boolean)
  );
  if (tracksTouched.size >= 2 || totalCompleted >= 5) {
    unlocked.push('multiverse-explorer');
  }

  const hasFinishedAnyTrack = LEARNING_TRACKS.some(
    (track) =>
      track.stepNodeIds.length > 0 &&
      track.stepNodeIds.every((nodeId) =>
        Boolean(completedSteps[getStepKey(track.id, nodeId)])
      )
  );
  if (hasFinishedAnyTrack) {
    unlocked.push('crisis-survivor');
  }

  return unlocked;
}

function sanitizeCompletedSteps(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value === true) {
      result[key] = true;
    }
  }
  return result;
}

function sanitizeBadges(raw: unknown, completedSteps: Record<string, boolean>): BadgeId[] {
  const computed = new Set<BadgeId>(computeUnlockedBadges(completedSteps));
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (
        item === 'first-issue' ||
        item === 'multiverse-explorer' ||
        item === 'crisis-survivor'
      ) {
        computed.add(item);
      }
    }
  }
  return Array.from(computed);
}

function migrateFromV1(): ProgressStoreV2 | null {
  if (typeof window === 'undefined') return null;
  try {
    const rawV1 = window.localStorage.getItem(PROGRESS_V1_KEY);
    if (!rawV1) return null;
    const parsedV1: unknown = JSON.parse(rawV1);
    const completedSteps = sanitizeCompletedSteps(parsedV1);
    const migrated: ProgressStoreV2 = {
      version: 2,
      completedSteps,
      unlockedBadges: computeUnlockedBadges(completedSteps),
      updatedAt: new Date().toISOString(),
    };
    const serialized = JSON.stringify(migrated);
    window.localStorage.setItem(PROGRESS_V2_KEY, serialized);
    cachedRawV2 = serialized;
    cachedParsedV2 = migrated;
    return migrated;
  } catch {
    return null;
  }
}

export function getProgressSnapshot(): ProgressStoreV2 {
  if (typeof window === 'undefined') return EMPTY_STORE;

  try {
    const raw = window.localStorage.getItem(PROGRESS_V2_KEY);
    if (raw && raw === cachedRawV2) {
      return cachedParsedV2;
    }

    if (!raw) {
      const migrated = migrateFromV1();
      if (migrated) return migrated;
      cachedRawV2 = null;
      cachedParsedV2 = EMPTY_STORE;
      return EMPTY_STORE;
    }

    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed) &&
      (parsed as { version?: unknown }).version === 2
    ) {
      const obj = parsed as Partial<ProgressStoreV2>;
      const completedSteps = sanitizeCompletedSteps(obj.completedSteps);
      const next: ProgressStoreV2 = {
        version: 2,
        completedSteps,
        unlockedBadges: sanitizeBadges(obj.unlockedBadges, completedSteps),
        lastVisitedNodeId:
          typeof obj.lastVisitedNodeId === 'string'
            ? obj.lastVisitedNodeId
            : undefined,
        lastActiveTrackId:
          typeof obj.lastActiveTrackId === 'string'
            ? obj.lastActiveTrackId
            : undefined,
        updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : '',
      };
      cachedRawV2 = raw;
      cachedParsedV2 = next;
      return next;
    }

    return EMPTY_STORE;
  } catch {
    return EMPTY_STORE;
  }
}

export function getServerProgressSnapshot(): ProgressStoreV2 {
  return EMPTY_STORE;
}

export function subscribeProgress(callback: () => void): () => void {
  listeners.add(callback);

  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === null ||
      event.key === PROGRESS_V2_KEY ||
      event.key === PROGRESS_V1_KEY
    ) {
      cachedRawV2 = null;
      callback();
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  return () => {
    listeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function writeProgressStore(next: ProgressStoreV2) {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(PROGRESS_V2_KEY, serialized);
    cachedRawV2 = serialized;
    cachedParsedV2 = next;
    for (const listener of listeners) {
      listener();
    }
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function toggleTrackStepProgress(
  trackId: string,
  nodeId: string
): {
  nextStore: ProgressStoreV2;
  newlyUnlockedBadges: BadgeId[];
  completedTrackNow: boolean;
} {
  const current = getProgressSnapshot();
  const key = getStepKey(trackId, nodeId);
  const nextSteps = { ...current.completedSteps };

  if (nextSteps[key]) {
    delete nextSteps[key];
  } else {
    nextSteps[key] = true;
  }

  const prevBadgeSet = new Set(current.unlockedBadges);
  const computedBadges = computeUnlockedBadges(nextSteps);
  const mergedBadges = Array.from(
    new Set<BadgeId>([...current.unlockedBadges, ...computedBadges])
  );
  const newlyUnlockedBadges = mergedBadges.filter(
    (badge) => !prevBadgeSet.has(badge)
  );

  const track = LEARNING_TRACKS.find((t) => t.id === trackId);
  const wasCompleted = Boolean(
    track &&
      track.stepNodeIds.every((id) =>
        Boolean(current.completedSteps[getStepKey(trackId, id)])
      )
  );
  const isCompletedNow = Boolean(
    track &&
      track.stepNodeIds.every((id) =>
        Boolean(nextSteps[getStepKey(trackId, id)])
      )
  );

  const nextStore: ProgressStoreV2 = {
    version: 2,
    completedSteps: nextSteps,
    unlockedBadges: mergedBadges,
    lastVisitedNodeId: nodeId,
    lastActiveTrackId: trackId,
    updatedAt: new Date().toISOString(),
  };

  writeProgressStore(nextStore);

  return {
    nextStore,
    newlyUnlockedBadges,
    completedTrackNow: !wasCompleted && isCompletedNow,
  };
}

export function recordLastVisitedNode(nodeId: string) {
  const current = getProgressSnapshot();
  if (current.lastVisitedNodeId === nodeId) return;
  writeProgressStore({
    ...current,
    lastVisitedNodeId: nodeId,
    updatedAt: new Date().toISOString(),
  });
}

export function resetSingleTrackProgress(trackId: string) {
  const current = getProgressSnapshot();
  const track = LEARNING_TRACKS.find((t) => t.id === trackId);
  if (!track) return;

  const nextSteps = { ...current.completedSteps };
  for (const nodeId of track.stepNodeIds) {
    delete nextSteps[getStepKey(trackId, nodeId)];
  }

  writeProgressStore({
    ...current,
    completedSteps: nextSteps,
    unlockedBadges: computeUnlockedBadges(nextSteps),
    updatedAt: new Date().toISOString(),
  });
}

export function resetAllTrackProgress() {
  writeProgressStore({
    version: 2,
    completedSteps: {},
    unlockedBadges: [],
    updatedAt: new Date().toISOString(),
  });
}

export function getOverallProgressSummary(store: ProgressStoreV2): {
  completed: number;
  total: number;
  percent: number;
} {
  let total = 0;
  let completed = 0;
  for (const track of LEARNING_TRACKS) {
    for (const nodeId of track.stepNodeIds) {
      total += 1;
      if (store.completedSteps[getStepKey(track.id, nodeId)]) {
        completed += 1;
      }
    }
  }
  return {
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}
