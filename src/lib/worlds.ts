import type { CSSProperties } from 'react';
import palettes from './worldTokens.json';
import type { LoreNode, MediumType } from '@/types/lore';

export type WorldId = keyof typeof palettes;
export type WorldTokens = {
  '--world-primary': string;
  '--world-secondary': string;
  '--world-glow': string;
  '--world-haze': string;
  '--world-ink': string;
};

export interface WorldDefinition {
  id: WorldId;
  label: string;
  keywords: readonly string[];
  dark: WorldTokens;
  light: WorldTokens;
  motifId: string;
}

const mediumFallbacks = palettes['default-by-medium'].mediumFallbacks;

const MEDIUM_PALETTES = {
  comic: {
    dark: toCssTokens(mediumFallbacks.comic.dark),
    light: toCssTokens(mediumFallbacks.comic.light),
  },
  'live-action': {
    dark: toCssTokens(mediumFallbacks['live-action'].dark),
    light: toCssTokens(mediumFallbacks['live-action'].light),
  },
  animated: {
    dark: toCssTokens(mediumFallbacks.animated.dark),
    light: toCssTokens(mediumFallbacks.animated.light),
  },
  series: {
    dark: toCssTokens(mediumFallbacks.series.dark),
    light: toCssTokens(mediumFallbacks.series.light),
  },
} satisfies Record<
  'comic' | 'live-action' | 'animated' | 'series',
  { dark: WorldTokens; light: WorldTokens }
>;

const definitions = {
  'noir-gotham': {
    label: 'Noir Gotham',
    keywords: ['gotham', 'batman', 'detective', 'rooftop'],
    motifId: 'rain-rooftops',
  },
  'gotham-underworld': {
    label: 'Gotham Underworld',
    keywords: ['penguin', 'falcone', 'mob', 'underworld'],
    motifId: 'neon-rain',
  },
  'reeves-rain': {
    label: 'Reeves Rain',
    keywords: ['the batman', 'reeves', 'gotham rain'],
    motifId: 'red-rain',
  },
  'nolan-steel': {
    label: 'Nolan Steel',
    keywords: ['nolanverse', 'batman begins', 'dark knight'],
    motifId: 'steel-towers',
  },
  'dark-future-noir': {
    label: 'Dark Future Noir',
    keywords: ['dark knight returns', 'kingdom come', 'magog', 'future'],
    motifId: 'ash-skyline',
  },
  'long-halloween': {
    label: 'Long Halloween',
    keywords: ['long halloween', 'year one', 'calendar', 'falcone'],
    motifId: 'calendar-paper',
  },
  'sunlit-metropolis': {
    label: 'Sunlit Metropolis',
    keywords: ['superman', 'supergirl', 'metropolis', 'solar'],
    motifId: 'sun-clouds',
  },
  'amazon-bronze': {
    label: 'Amazon Bronze',
    keywords: ['wonder woman', 'diana', 'amazon', 'themyscira'],
    motifId: 'meander-stars',
  },
  'speed-force': {
    label: 'Speed Force',
    keywords: ['flash', 'speed force', 'barry allen', 'wally west'],
    motifId: 'diagonal-afterimages',
  },
  'willpower-green': {
    label: 'Willpower Green',
    keywords: ['green lantern', 'lanterns', 'hal jordan', 'willpower'],
    motifId: 'energy-rings',
  },
  'deep-ocean': {
    label: 'Deep Ocean',
    keywords: ['aquaman', 'atlantis', 'arthur curry', 'ocean'],
    motifId: 'caustics-bubbles',
  },
  'watch-grid': {
    label: 'Watch Grid',
    keywords: ['watchmen', 'dr manhattan', 'rorschach', 'watch grid'],
    motifId: 'nine-panel-clock',
  },
  'rift-multiverse': {
    label: 'Rift Multiverse',
    keywords: ['crisis', 'flashpoint', 'infinite crisis', 'multiverse'],
    motifId: 'fractured-panels',
  },
  'grin-chaos': {
    label: 'Grin Chaos',
    keywords: ['joker', 'killing joke', 'harley quinn'],
    motifId: 'glitch-grid',
  },
  'dcu-gunn': {
    label: 'DCU Bright Burst',
    keywords: ['dcu', 'james gunn', 'superman 2025', 'jlu'],
    motifId: 'comic-burst',
  },
  'monster-squad': {
    label: 'Monster Squad',
    keywords: ['creature commandos', 'commandos', 'monster squad'],
    motifId: 'torn-paper',
  },
  'default-by-medium': {
    label: 'Default by medium',
    keywords: ['comic', 'live action', 'animated', 'series'],
    motifId: 'medium-rays',
  },
} satisfies Record<
  WorldId,
  Pick<WorldDefinition, 'label' | 'keywords' | 'motifId'>
>;

function toCssTokens(tokens: {
  primary: string;
  secondary: string;
  glow: string;
  haze: string;
  ink: string;
}): WorldTokens {
  return {
    '--world-primary': tokens.primary,
    '--world-secondary': tokens.secondary,
    '--world-glow': tokens.glow,
    '--world-haze': tokens.haze,
    '--world-ink': tokens.ink,
  };
}

function createWorld(id: WorldId): WorldDefinition {
  const definition = definitions[id];
  const palette = palettes[id];
  return {
    id,
    ...definition,
    dark: toCssTokens(palette.dark),
    light: toCssTokens(palette.light),
  };
}

export const WORLD_REGISTRY = {
  'noir-gotham': createWorld('noir-gotham'),
  'gotham-underworld': createWorld('gotham-underworld'),
  'reeves-rain': createWorld('reeves-rain'),
  'nolan-steel': createWorld('nolan-steel'),
  'dark-future-noir': createWorld('dark-future-noir'),
  'long-halloween': createWorld('long-halloween'),
  'sunlit-metropolis': createWorld('sunlit-metropolis'),
  'amazon-bronze': createWorld('amazon-bronze'),
  'speed-force': createWorld('speed-force'),
  'willpower-green': createWorld('willpower-green'),
  'deep-ocean': createWorld('deep-ocean'),
  'watch-grid': createWorld('watch-grid'),
  'rift-multiverse': createWorld('rift-multiverse'),
  'grin-chaos': createWorld('grin-chaos'),
  'dcu-gunn': createWorld('dcu-gunn'),
  'monster-squad': createWorld('monster-squad'),
  'default-by-medium': createWorld('default-by-medium'),
} satisfies Record<WorldId, WorldDefinition>;

const NODE_WORLD_OVERRIDES: Record<string, WorldId> = {
  'flashpoint-comic': 'rift-multiverse',
  'dkr-comic': 'dark-future-noir',
  'all-star-superman': 'sunlit-metropolis',
  'supergirl-wot': 'sunlit-metropolis',
  'batman-year-one': 'long-halloween',
  'long-halloween': 'long-halloween',
  'superman-2025': 'dcu-gunn',
  'supergirl-2026': 'dcu-gunn',
  'the-flash-2023': 'speed-force',
  'bvs-2016': 'dark-future-noir',
  'the-batman-2022': 'reeves-rain',
  'flashpoint-paradox-2013': 'rift-multiverse',
  'dkr-animated-2012': 'dark-future-noir',
  'creature-commandos-2024': 'monster-squad',
  'batman-tas-1992': 'noir-gotham',
  'jlu-2004': 'default-by-medium',
  'kingdom-come': 'dark-future-noir',
  'batman-begins-2005': 'nolan-steel',
  'green-lantern-earth-one': 'willpower-green',
  'lanterns-2026': 'willpower-green',
  'crisis-1985-comic': 'rift-multiverse',
  'arrow-2012-series': 'noir-gotham',
  'the-flash-2014-series': 'speed-force',
  'crisis-on-infinite-earths-2019': 'rift-multiverse',
  'crisis-tomorrow-2024': 'rift-multiverse',
  'watchmen-1986-comic': 'watch-grid',
  'wonder-woman-hiketeia-2002': 'amazon-bronze',
  'wonder-woman-2017': 'amazon-bronze',
  'aquaman-throne-of-atlantis-2012': 'deep-ocean',
  'aquaman-2018': 'deep-ocean',
  'green-lantern-rebirth-2004': 'willpower-green',
  'green-lantern-animated-2011': 'willpower-green',
  'judas-contract-1984': 'default-by-medium',
  'teen-titans-2003': 'default-by-medium',
  'young-justice-2010': 'default-by-medium',
  'the-dark-knight-2008': 'nolan-steel',
  'the-dark-knight-rises-2012': 'nolan-steel',
  'the-penguin-2024': 'gotham-underworld',
  'supergirl-2015-series': 'sunlit-metropolis',
  'legends-of-tomorrow-2016': 'rift-multiverse',
  'watchmen-2019-series': 'watch-grid',
  'infinite-crisis-2005': 'rift-multiverse',
};

const MEDIUM_FALLBACK: Record<MediumType, WorldId> = {
  'Comic Arc': 'default-by-medium',
  'Live-Action Film': 'default-by-medium',
  'Animated Film': 'default-by-medium',
  'Live-Action Series': 'default-by-medium',
  'Animated Series': 'default-by-medium',
};

export function resolveWorld(node: LoreNode): WorldDefinition {
  const override = NODE_WORLD_OVERRIDES[node.id] ?? NODE_WORLD_OVERRIDES[node.title.toLowerCase()];
  if (override === 'default-by-medium') return getMediumWorld(node);
  if (override) return WORLD_REGISTRY[override];

  const characters = node.keyCharacters.join(' ').toLowerCase();
  for (const [id, world] of Object.entries(WORLD_REGISTRY) as [
    WorldId,
    WorldDefinition,
  ][]) {
    if (id === 'default-by-medium') continue;
    if (world.keywords.some((keyword) => characters.includes(keyword))) {
      return world;
    }
  }

  const story = `${node.title} ${node.universe}`.toLowerCase();
  for (const [id, world] of Object.entries(WORLD_REGISTRY) as [
    WorldId,
    WorldDefinition,
  ][]) {
    if (id === 'default-by-medium') continue;
    if (world.keywords.some((keyword) => story.includes(keyword))) {
      return world;
    }
  }

  return getMediumWorld(node);
}

function getMediumWorld(node: LoreNode): WorldDefinition {
  const mediumKey =
    node.medium === 'Comic Arc'
      ? 'comic'
      : node.medium === 'Live-Action Film'
        ? 'live-action'
        : node.medium === 'Animated Film'
          ? 'animated'
          : 'series';
  const mediumWorld = WORLD_REGISTRY[MEDIUM_FALLBACK[node.medium]];
  const mediumPalette = MEDIUM_PALETTES[mediumKey];
  return {
    ...mediumWorld,
    label: `${mediumWorld.label} · ${mediumKey}`,
    motifId: `medium-${mediumKey}`,
    dark: mediumPalette.dark,
    light: mediumPalette.light,
  };
}

export function getWorldStyle(world: WorldDefinition): CSSProperties {
  return {
    '--world-dark-primary': world.dark['--world-primary'],
    '--world-dark-secondary': world.dark['--world-secondary'],
    '--world-dark-glow': world.dark['--world-glow'],
    '--world-dark-haze': world.dark['--world-haze'],
    '--world-dark-ink': world.dark['--world-ink'],
    '--world-light-primary': world.light['--world-primary'],
    '--world-light-secondary': world.light['--world-secondary'],
    '--world-light-glow': world.light['--world-glow'],
    '--world-light-haze': world.light['--world-haze'],
    '--world-light-ink': world.light['--world-ink'],
  } as CSSProperties;
}

export function getNodeWorldOverrides(): Readonly<Record<string, WorldId>> {
  return NODE_WORLD_OVERRIDES;
}
