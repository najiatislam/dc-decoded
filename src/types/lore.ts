export type ContinuityUniverse =
  | 'DCU (2024–Present)'
  | 'DCEU (2013–2023)'
  | 'DCAU / Timmverse'
  | 'DCAMU'
  | 'Nolanverse'
  | 'Arrowverse'
  | 'Elseworlds / Standalone'
  | 'DC Comics Continuity';

export type MediumType =
  | 'Comic Arc'
  | 'Live-Action Film'
  | 'Animated Film'
  | 'Live-Action Series'
  | 'Animated Series';

export type CanonStatus =
  | 'Hard Canon'
  | 'Soft Canon'
  | 'Elseworlds'
  | 'Source Material';

export type RelationType =
  | 'DIRECT_ADAPTATION'
  | 'LOOSE_INSPIRATION'
  | 'CHARACTER_ORIGIN'
  | 'TONAL_INSPIRATION'
  | 'TIMELINE_SEQUEL'
  | 'MULTIVERSE_CROSSOVER';

export interface LoreNode {
  id: string;
  title: string;
  year: number;
  medium: MediumType;
  universe: ContinuityUniverse;
  canonStatus: CanonStatus;
  creators: string[];
  beginnerSummary: string;
  deepLoreBreakdown: string;
  spoilerEnding: string;
  keyCharacters: string[];
  glossaryTerms: string[];
  essentialReadingOrderRank?: number;
}

export interface ConnectionEdge {
  id: string;
  sourceId: string;
  targetId: string;
  relationType: RelationType;
  fidelityScore: 1 | 2 | 3 | 4 | 5;
  whatStayedFaithful: string[];
  whatChangedOnScreen: string[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  shortDefinition: string;
  whyItMattersForBeginners: string;
}
