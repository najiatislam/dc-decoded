export interface LearningTrack {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 'Zero Knowledge' | 'Intermediate';
  estimatedTime: string;
  stepNodeIds: string[];
  stepNotes: Record<string, string>;
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'new-dcu-from-zero',
    title: "Understanding James Gunn's New DCU from Zero",
    subtitle:
      'Start at the true chronological launch of Chapter One and pair each new screen release with the exact comic classics that shaped its tone and characters.',
    difficulty: 'Zero Knowledge',
    estimatedTime: '2h 45m read + watch',
    stepNodeIds: [
      'creature-commandos-2024',
      'all-star-superman',
      'superman-2025',
      'supergirl-wot',
      'supergirl-2026',
    ],
    stepNotes: {
      'creature-commandos-2024':
        'Start here first: this animated series is the official chronological kickoff of the rebooted DCU and establishes how selective pre-2024 events carry over as soft canon.',
      'all-star-superman':
        'Before watching the new Superman film, read (or skim) this 12-issue classic—James Gunn cited its earnest Silver Age optimism, Lois/Clark heart, and Krypto as primary tonal blueprints.',
      'superman-2025':
        'Now jump into the DCU’s theatrical centerpiece. Because you saw Creature Commandos and All-Star Superman, the lived-in metahuman world and hopeful tone click immediately.',
      'supergirl-wot':
        'After Kara Zor-El’s cameo in Superman (2025), read Tom King and Bilquis Evely’s space-Western comic to see why her backstory and worldview are far darker than Clark’s.',
      'supergirl-2026':
        'Finish the track with Kara’s solo DCU movie to see how Woman of Tomorrow translates to live action while weaving in Lobo and broader cosmic canon.',
    },
  },
  {
    id: 'batman-comics-to-screen',
    title: 'How Comics Shaped 30+ Years of Batman on Screen',
    subtitle:
      'Trace the four landmark graphic novels that transformed Batman from camp icon into detective noir and dark myth across animation and live action.',
    difficulty: 'Zero Knowledge',
    estimatedTime: '3h 30m read + watch',
    stepNodeIds: [
      'batman-year-one',
      'long-halloween',
      'batman-tas-1992',
      'dkr-comic',
      'dkr-animated-2012',
      'the-batman-2022',
    ],
    stepNotes: {
      'batman-year-one':
        'Begin with Frank Miller and David Mazzucchelli’s 1987 origin reset—almost every modern grounded Batman adaptation borrows its rookie vulnerability and Jim Gordon partnership.',
      'long-halloween':
        'Follow directly into Batman’s early-career detective era, watching Gotham shift from classic Falcone mob families toward theatrical costumed rogues.',
      'batman-tas-1992':
        'See how Bruce Timm and Paul Dini distilled Year One’s noir atmosphere and classic rogues into the definitive animated Gotham—while inventing Harley Quinn along the way.',
      'dkr-comic':
        'Switch gears to an alternate-future Elseworlds masterpiece: this 1986 miniseries introduced armored Batman, gritty cynicism, and his iconic clash with Superman.',
      'dkr-animated-2012':
        'Watch the two-part animated feature next to experience one of DC’s most faithful page-to-screen translations of Miller’s graphic novel.',
      'the-batman-2022':
        'Conclude with Matt Reeves’s Elseworlds film—you will now spot Year One’s journal narration, Long Halloween’s Falcone conspiracy, and DKR’s muscle-car grit woven together.',
    },
  },
  {
    id: 'flashpoint-multiverse-reboots',
    title: 'Flashpoint & How DC Reboots Its Multiverse',
    subtitle:
      'Learn why DC timelines reset, how the Speed Force breaks reality, and how one 2011 comic event inspired two very different screen universes.',
    difficulty: 'Intermediate',
    estimatedTime: '1h 50m read + watch',
    stepNodeIds: [
      'flashpoint-comic',
      'flashpoint-paradox-2013',
      'the-flash-2023',
    ],
    stepNotes: {
      'flashpoint-comic':
        'Start with Geoff Johns’s 2011 event comic to see the original blueprint: Barry Allen alters one tragedy, creating Thomas Wayne’s Batman and triggering The New 52 reboot.',
      'flashpoint-paradox-2013':
        'Watch the 2013 animated adaptation next—it follows the comic remarkably closely while using its ending reset to launch the 15-film DCAMU continuity.',
      'the-flash-2023':
        'Wrap up with the live-action DCEU film to compare how Michael Keaton’s 1989 Batman, Supergirl, and the Chronobowl Multiverse remixed Flashpoint to close the DCEU.',
    },
  },
  {
    id: 'movies-only-fast-track',
    title: 'Movies-Only Fast Track',
    subtitle:
      'A beginner-friendly path that uses films only to explain core DC continuity shifts, from grounded Batman to multiverse resets and the new DCU launch.',
    difficulty: 'Zero Knowledge',
    estimatedTime: '3h 10m watch',
    stepNodeIds: [
      'batman-begins-2005',
      'the-dark-knight-2008',
      'wonder-woman-2017',
      'aquaman-2018',
      'the-flash-2023',
      'superman-2025',
    ],
    stepNotes: {
      'batman-begins-2005':
        'Start with the grounded Nolan reset to see how modern DC films rebuilt hero origins for mainstream audiences.',
      'the-dark-knight-2008':
        'Follow immediately with the tonal high point of the trilogy to understand the crime-epic direction that shaped later adaptations.',
      'wonder-woman-2017':
        'Shift into the DCEU and meet Diana through her period origin, which provides emotional contrast to Gotham-heavy stories.',
      'aquaman-2018':
        'Add large-scale world-building and Atlantis politics to round out the DCEU\'s mythic side.',
      'the-flash-2023':
        'Use Flashpoint-style time travel as your bridge from old continuity chaos toward a rebooted future.',
      'superman-2025':
        'Finish with the new DCU\'s big-screen centerpiece to anchor where modern shared continuity is headed.',
    },
  },
  {
    id: 'animated-dc-universe-essentials',
    title: 'Animated DC Universe Essentials',
    subtitle:
      'Explore the most important animated entry points across standalone classics, DCAU foundations, and multiverse-level Crisis stories.',
    difficulty: 'Zero Knowledge',
    estimatedTime: '3h 25m watch + skim',
    stepNodeIds: [
      'batman-tas-1992',
      'jlu-2004',
      'teen-titans-2003',
      'young-justice-2010',
      'flashpoint-paradox-2013',
      'crisis-tomorrow-2024',
    ],
    stepNotes: {
      'batman-tas-1992':
        'Begin with the DCAU cornerstone that defines Batman tone, rogues, and character-first storytelling.',
      'jlu-2004':
        'Scale up to a shared-hero universe and watch how dozens of characters can coexist without losing clarity.',
      'teen-titans-2003':
        'Switch to an accessible, youth-focused team format that introduces Titans dynamics and emotional arcs quickly.',
      'young-justice-2010':
        'Advance to denser serialized plotting where legacy and covert ops reshape how sidekicks become leaders.',
      'flashpoint-paradox-2013':
        'Study one of DC\'s clearest animated continuity resets and the stakes of Speed Force timeline tampering.',
      'crisis-tomorrow-2024':
        'End with a modern animated Crisis finale to connect earlier multiverse concepts into one high-level capstone.',
    },
  },
];
