export type ExplorerGroupMode = 'none' | 'universe' | 'medium';

export const EXPLORER_GROUP_DESCRIPTIONS: Record<string, string> = {
  'DC Comics Continuity': 'DC Comics Continuity: Core comic eras and source continuity.',
  'DCU (2024–Present)': 'DCU: James Gunn’s new shared universe of films and series.',
  'DCEU (2013–2023)': 'DCEU: The Snyder-era continuity of interconnected DC films.',
  'DCAU / Timmverse': 'DCAU: Bruce Timm’s connected animated DC continuity.',
  DCAMU: 'DCAMU: DC Universe Animated Original Movies continuity.',
  'Elseworlds / Standalone': 'Elseworlds: Independent stories outside the main shared continuities.',
  Nolanverse: 'Nolanverse: Christopher Nolan’s grounded Batman trilogy.',
  Arrowverse: 'Arrowverse: The CW’s interconnected live-action superhero universe.',
  'Comic Arc': 'Comic Arc: Original graphic stories and essential source material.',
  'Live-Action Film': 'Live-Action Film: Cinema stories performed by actors.',
  'Animated Film': 'Animated Film: Feature-length animated adaptations.',
  'Live-Action Series': 'Live-Action Series: Serialized live-action television.',
  'Animated Series': 'Animated Series: Serialized animated television.',
};
