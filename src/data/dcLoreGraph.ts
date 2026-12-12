import type { ConnectionEdge, LoreNode } from '../types/lore';

export const LORE_NODES: LoreNode[] = [
  // =========================================================================
  // COMICS (6)
  // =========================================================================
  {
    id: 'flashpoint-comic',
    title: 'Flashpoint',
    year: 2011,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Geoff Johns', 'Andy Kubert'],
    beginnerSummary:
      'Barry Allen wakes up in an altered world where he has no powers, his mother is alive, and a brutal war between Aquaman and Wonder Woman threatens to destroy Earth.',
    deepLoreBreakdown:
      'Written as the bridge between Post-Crisis DC continuity and The New 52, Flashpoint illustrates how altering a single personal tragedy fractures the entire timeline via the Speed Force. In this reality, Bruce Wayne died in Crime Alley instead of his parents—turning Thomas Wayne into a lethal Batman and Martha Wayne into the Joker—while Kal-El’s rocket struck Metropolis and left him imprisoned by Project: Superman.',
    spoilerEnding:
      'After Thomas Wayne kills Eobard Thawne and urges Barry to save his own mother’s timeline, Barry stops his younger self from rescuing Nora Allen, merging DC, Vertigo, and WildStorm into the rebooted New 52 universe and delivering Thomas’s letter to Bruce.',
    keyCharacters: [
      'Barry Allen / The Flash',
      'Thomas Wayne / Batman',
      'Eobard Thawne / Reverse-Flash',
      'Wonder Woman',
      'Aquaman',
      'Cyborg',
    ],
    glossaryTerms: ['speed-force', 'crisis', 'multiverse'],
    essentialReadingOrderRank: 4,
  },
  {
    id: 'dkr-comic',
    title: 'Batman: The Dark Knight Returns',
    year: 1986,
    medium: 'Comic Arc',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Source Material',
    creators: ['Frank Miller', 'Klaus Janson', 'Lynn Varley'],
    beginnerSummary:
      'An aging, 55-year-old Bruce Wayne comes out of a ten-year retirement to reclaim a rotting, gang-ridden Gotham City—putting him on a collision course with Superman.',
    deepLoreBreakdown:
      'Alongside Watchmen, Frank Miller’s four-issue miniseries permanently shifted superhero comics toward psychological realism and political satire. Set in an alternate near-future (designated Earth-31 in later multiversal maps), it pairs a brutal, tank-driving Batman and new Robin Carrie Kelley against Two-Face, the Mutant gang, the Joker, and a government-sanctioned Superman.',
    spoilerEnding:
      'After the Joker snaps his own neck to frame Batman at a carnival, Bruce dons powered armor and uses synthesized Kryptonite with Green Arrow’s help to defeat Superman before faking his own heart attack to train an underground army in the caves.',
    keyCharacters: [
      'Bruce Wayne / Batman',
      'Carrie Kelley / Robin',
      'Clark Kent / Superman',
      'The Joker',
      'Harvey Dent / Two-Face',
      'James Gordon',
    ],
    glossaryTerms: ['elseworlds', 'multiverse'],
    essentialReadingOrderRank: 1,
  },
  {
    id: 'all-star-superman',
    title: 'All-Star Superman',
    year: 2005,
    medium: 'Comic Arc',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Source Material',
    creators: ['Grant Morrison', 'Frank Quitely'],
    beginnerSummary:
      'Poisoned by lethal solar radiation in a trap set by Lex Luthor, Superman spends his final year fulfilling twelve impossible labors while preparing humanity to thrive without him.',
    deepLoreBreakdown:
      'Published outside main continuity under DC’s All-Star imprint, Morrison and Quitely’s 12-issue series distills seven decades of Silver Age wonder and modern emotional warmth into a mythic farewell. Rather than brooding over his impending death, Clark Kent reveals his heart to Lois Lane, redeems Bizarro and cosmic threats, and proves Lex Luthor’s brilliance is blinded by envy.',
    spoilerEnding:
      'After defeating Solaris and the solar-powered Lex Luthor—who briefly gains Superman’s powers and finally sees the universe as Clark does—Superman flies directly into the dying sun to repair it, leaving Earth with a genetic blueprint for future heroes.',
    keyCharacters: [
      'Clark Kent / Superman',
      'Lois Lane',
      'Lex Luthor',
      'Jimmy Olsen',
      'Krypto',
      'Solaris',
    ],
    glossaryTerms: ['elseworlds', 'multiverse'],
    essentialReadingOrderRank: 3,
  },
  {
    id: 'supergirl-wot',
    title: 'Supergirl: Woman of Tomorrow',
    year: 2021,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Tom King', 'Bilquis Evely', 'Matheus Lopes'],
    beginnerSummary:
      'While drinking away her 21st birthday on a red-sun planet, a hardened Kara Zor-El is hired by an alien girl named Ruthye to hunt down the space outlaw who murdered her father.',
    deepLoreBreakdown:
      'Structured like a cosmic Western modeled on True Grit, the eight-issue limited series reframes Kara Zor-El not as Superman’s cheerful shadow, but as a survivor who watched Argo City’s slow, agonizing extinction for years. Stripped of her powers under red suns along the spaceways, Kara’s heroism comes from sheer grit and mercy rather than invulnerability.',
    spoilerEnding:
      'Kara and Ruthye corner Krem of the Yellow Hills after Krypto survives the poison that drove their pursuit, and Kara spares Krem’s life so Ruthye won’t become a killer—leaving Ruthye to strike Krem down decades later after he serves his sentence.',
    keyCharacters: [
      'Kara Zor-El / Supergirl',
      'Ruthye Marye Knoll',
      'Krem of the Yellow Hills',
      'Krypto',
    ],
    glossaryTerms: ['multiverse'],
    essentialReadingOrderRank: 6,
  },
  {
    id: 'batman-year-one',
    title: 'Batman: Year One',
    year: 1987,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Frank Miller', 'David Mazzucchelli', 'Richmond Lewis'],
    beginnerSummary:
      'Bruce Wayne returns to Gotham after twelve years of training and struggles through painful early mistakes while honest cop Jim Gordon fights corruption inside the GCPD.',
    deepLoreBreakdown:
      'Originally published as Batman #404–407 right after Crisis on Infinite Earths, Year One redefined Batman’s Post-Crisis origin as grounded street-level crime noir. Giving equal narrative weight to Bruce Wayne and Lieutenant James Gordon, it establishes Selina Kyle’s transformation into Catwoman, Carmine Falcone’s mob stranglehold, and the fragile alliance that cleans up Gotham.',
    spoilerEnding:
      'Batman rescues Gordon’s kidnapped infant son from corrupt detectives and mobsters without wearing his costume, cementing deep mutual trust with Gordon right as Gordon warns him about an escalating criminal calling himself the Joker.',
    keyCharacters: [
      'Bruce Wayne / Batman',
      'James Gordon',
      'Selina Kyle / Catwoman',
      'Carmine Falcone',
      'Harvey Dent',
      'Alfred Pennyworth',
    ],
    glossaryTerms: ['crisis'],
    essentialReadingOrderRank: 2,
  },
  {
    id: 'long-halloween',
    title: 'Batman: The Long Halloween',
    year: 1996,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Jeph Loeb', 'Tim Sale'],
    beginnerSummary:
      'Early in Batman’s career, a serial killer named Holiday murders Gotham mob figures once a month on major holidays, tearing the city’s crime families—and Bruce’s allies—apart.',
    deepLoreBreakdown:
      'Set shortly after Batman: Year One, this 13-issue detective mystery chronicles Gotham’s tragic transition from classic Mafia bosses like Carmine Falcone to theatrical supervillains. Batman, Jim Gordon, and District Attorney Harvey Dent form a triumvirate to dismantle the Falcone empire legally, only for mounting paranoia and Sal Maroni’s courtroom acid attack to shatter Harvey’s mind.',
    spoilerEnding:
      'Alberto Falcone confesses to being Holiday, yet Gilda Dent privately reveals she committed the earliest murders so Harvey could come home—shortly after a scarred Harvey Dent becomes Two-Face and executes Carmine Falcone.',
    keyCharacters: [
      'Bruce Wayne / Batman',
      'Harvey Dent / Two-Face',
      'James Gordon',
      'Carmine Falcone',
      'Selina Kyle / Catwoman',
      'Alberto Falcone',
    ],
    glossaryTerms: ['crisis'],
    essentialReadingOrderRank: 5,
  },

  // =========================================================================
  // LIVE-ACTION FILMS (5)
  // =========================================================================
  {
    id: 'superman-2025',
    title: 'Superman',
    year: 2025,
    medium: 'Live-Action Film',
    universe: 'DCU (2024–Present)',
    canonStatus: 'Hard Canon',
    creators: ['James Gunn'],
    beginnerSummary:
      'Already active as Metropolis’s protector in a world full of metahumans, Clark Kent must reconcile his Kryptonian heritage and Smallville values against Lex Luthor’s schemes.',
    deepLoreBreakdown:
      'As the first live-action theatrical feature in James Gunn and Peter Safran’s DCU Chapter One ("Gods and Monsters"), Superman skips the origin story and drops viewers into a lived-in superhero universe featuring the Justice Gang (Guy Gardner, Hawkgirl, Mister Terrific), Metamorpho, and Krypto. It balances classic Silver Age earnestness with modern geopolitical fallout.',
    spoilerEnding:
      'Superman thwarts Lex Luthor’s engineered Boravian conflict and pocket-universe plot with help from Lois Lane, Jimmy Olsen’s journalism, and his metahuman allies, reaffirming that his humanity defines him before an energetic Kara Zor-El arrives at the Fortress.',
    keyCharacters: [
      'Clark Kent / Superman',
      'Lois Lane',
      'Lex Luthor',
      'Guy Gardner / Green Lantern',
      'Mister Terrific',
      'Hawkgirl',
      'Krypto',
    ],
    glossaryTerms: ['dcu-vs-dceu', 'soft-canon'],
    essentialReadingOrderRank: 8,
  },
  {
    id: 'supergirl-2026',
    title: 'Supergirl',
    year: 2026,
    medium: 'Live-Action Film',
    universe: 'DCU (2024–Present)',
    canonStatus: 'Hard Canon',
    creators: ['Craig Gillespie', 'Ana Nogueira'],
    beginnerSummary:
      'A jaded Kara Zor-El teams up with a young alien seeking vengeance across deep space, confronting the trauma of Krypton’s destruction alongside Krypto.',
    deepLoreBreakdown:
      'Directly adapting Tom King and Bilquis Evely’s Woman of Tomorrow for the DCU, Craig Gillespie’s film contrasts Milly Alcock’s battle-scarred Kara against her cousin Clark’s hopeful Kansas upbringing. Expanding the comic’s space-Western structure for theatrical scope, the DCU adaptation also folds in fan-favorite interstellar bounty hunter Lobo.',
    spoilerEnding:
      'Kara and Ruthye’s bloody chase across red-sun worlds forces Kara to confront her survivor’s guilt and choose mercy over empty revenge, cementing her place as an independent cosmic protector in the DCU.',
    keyCharacters: [
      'Kara Zor-El / Supergirl',
      'Ruthye Marye Knoll',
      'Krem of the Yellow Hills',
      'Lobo',
      'Krypto',
    ],
    glossaryTerms: ['dcu-vs-dceu', 'multiverse'],
    essentialReadingOrderRank: 9,
  },
  {
    id: 'the-flash-2023',
    title: 'The Flash',
    year: 2023,
    medium: 'Live-Action Film',
    universe: 'DCEU (2013–2023)',
    canonStatus: 'Soft Canon',
    creators: ['Andy Muschietti', 'Christina Hodson'],
    beginnerSummary:
      'Barry Allen uses the Speed Force to travel back in time and save his murdered mother, accidentally stranding himself in an alternate timeline without the Justice League.',
    deepLoreBreakdown:
      'Serving as the DCEU’s loose cinematic adaptation of Flashpoint, the film replaces Thomas Wayne and Atlantis/Themyscira with Michael Keaton’s retired 1989 Batman and Sasha Calle’s imprisoned Supergirl fighting General Zod’s Kryptonian invasion. Its Chronobowl sequences visualize DC’s film-and-TV Multiverse colliding before the DCEU era concludes.',
    spoilerEnding:
      'After failing to outrun Zod’s fate and facing a corrupted Dark Flash version of his younger self, Barry lets his mother die to restore his timeline—only to adjust a grocery shelf slightly and wake up in a reality where Bruce Wayne looks like George Clooney.',
    keyCharacters: [
      'Barry Allen / The Flash',
      'Bruce Wayne / Batman (1989)',
      'Kara Zor-El / Supergirl',
      'General Zod',
      'Bruce Wayne / Batman (DCEU)',
    ],
    glossaryTerms: ['speed-force', 'multiverse', 'dcu-vs-dceu', 'crisis'],
  },
  {
    id: 'bvs-2016',
    title: 'Batman v Superman: Dawn of Justice',
    year: 2016,
    medium: 'Live-Action Film',
    universe: 'DCEU (2013–2023)',
    canonStatus: 'Hard Canon',
    creators: ['Zack Snyder', 'Chris Terrio', 'David S. Goyer'],
    beginnerSummary:
      'Fearing Superman’s unchecked godlike power after the destruction of Metropolis, a cynical veteran Batman prepares for war while Lex Luthor secretly manipulates both heroes.',
    deepLoreBreakdown:
      'The second installment of the DCEU fuses imagery from Frank Miller’s The Dark Knight Returns with The Death of Superman to pivot from a solo Superman story into a Justice League launchpad. It introduces Ben Affleck’s weary, brand-wielding Batman, Gal Gadot’s Wonder Woman, and dystopian "Knightmare" visions tied to Darkseid.',
    spoilerEnding:
      'Batman spares Superman upon realizing his humanity through Martha Kent’s name, and the pair joins Wonder Woman to battle Doomsday—ending with Superman sacrificing himself with the Kryptonite spear while Bruce vows to unite Earth’s metahumans.',
    keyCharacters: [
      'Bruce Wayne / Batman',
      'Clark Kent / Superman',
      'Diana Prince / Wonder Woman',
      'Lex Luthor',
      'Lois Lane',
      'Doomsday',
    ],
    glossaryTerms: ['dcu-vs-dceu', 'multiverse'],
  },
  {
    id: 'the-batman-2022',
    title: 'The Batman',
    year: 2022,
    medium: 'Live-Action Film',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Elseworlds',
    creators: ['Matt Reeves', 'Peter Craig'],
    beginnerSummary:
      'In his second year as a masked vigilante, a reclusive Bruce Wayne hunts a Zodiac-inspired Riddler who is exposing Gotham’s deepest political and mob corruption.',
    deepLoreBreakdown:
      'Operating firmly outside any shared cinematic universe under DC’s Elseworlds banner, Matt Reeves’s neo-noir thriller draws heavily on Year One’s early-career vulnerability and The Long Halloween’s corrupt Falcone conspiracy. It centers Batman’s detective work and forces him to evolve from an avatar of vengeance into a symbol of civic hope.',
    spoilerEnding:
      'Although Riddler’s followers detonate Gotham’s seawalls and flood the city, Batman leads survivors out of the wreckage in daylight, realizing Gotham needs hope rather than fear alone as Riddler befriends an unnamed Arkham inmate.',
    keyCharacters: [
      'Bruce Wayne / Batman',
      'Selina Kyle / Catwoman',
      'Edward Nashton / Riddler',
      'James Gordon',
      'Oswald Cobblepot / Penguin',
      'Carmine Falcone',
    ],
    glossaryTerms: ['elseworlds', 'multiverse'],
    essentialReadingOrderRank: 10,
  },

  // =========================================================================
  // ANIMATED FILMS & SERIES (5)
  // =========================================================================
  {
    id: 'flashpoint-paradox-2013',
    title: 'Justice League: The Flashpoint Paradox',
    year: 2013,
    medium: 'Animated Film',
    universe: 'DCAMU',
    canonStatus: 'Hard Canon',
    creators: ['Jay Oliva', 'Jim Krieg'],
    beginnerSummary:
      'Barry Allen’s attempt to rescue his mother creates a nightmarish alternate Earth torn apart by an Atlantean-Amazonian war, forcing him to recruit a ruthless Thomas Wayne Batman.',
    deepLoreBreakdown:
      'Faithfully condensing Geoff Johns and Andy Kubert’s 2011 comic event into an 81-minute animated feature, The Flashpoint Paradox retains the dark emotional stakes of Martha Wayne’s madness, Cyborg’s last-stand alliance, and Reverse-Flash’s petty sabotage. Crucially, its final timeline reset launched the 15-film DC Animated Movie Universe (DCAMU) that ran until 2020.',
    spoilerEnding:
      'Thomas Wayne shoots Reverse-Flash in the head so Barry can fix the Speed Force fracture; Barry stops himself from saving Nora, wakes up in a newly reshaped DCAMU timeline, and hands Bruce Wayne his father’s tear-stained letter.',
    keyCharacters: [
      'Barry Allen / The Flash',
      'Thomas Wayne / Batman',
      'Eobard Thawne / Professor Zoom',
      'Wonder Woman',
      'Aquaman',
      'Cyborg',
    ],
    glossaryTerms: ['speed-force', 'crisis', 'multiverse'],
  },
  {
    id: 'dkr-animated-2012',
    title: 'Batman: The Dark Knight Returns, Parts 1 & 2',
    year: 2012,
    medium: 'Animated Film',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Elseworlds',
    creators: ['Jay Oliva', 'Bob Goodman'],
    beginnerSummary:
      'Released as a two-part animated feature, an older Bruce Wayne returns to Gotham’s streets after a decade away, toppling the Mutant gang before clashing with the Joker and Superman.',
    deepLoreBreakdown:
      'Widely regarded as one of DC’s most faithful page-to-screen adaptations, Jay Oliva’s two-parter preserves Frank Miller’s bleak 1980s Cold War atmosphere, media talking-head chorus, and visceral choreography. Peter Weller voices a gravelly, uncompromising Bruce Wayne alongside Ariel Winter’s Carrie Kelley and Michael Emerson’s chilling Joker.',
    spoilerEnding:
      'After the Joker breaks his own neck in the Tunnel of Love to implicate Batman, Bruce defeats Superman in Crime Alley with Green Arrow’s Kryptonite arrow, triggers a staged death, and begins training Carrie and the Sons of Batman underground.',
    keyCharacters: [
      'Bruce Wayne / Batman',
      'Carrie Kelley / Robin',
      'Clark Kent / Superman',
      'The Joker',
      'James Gordon',
      'Oliver Queen / Green Arrow',
    ],
    glossaryTerms: ['elseworlds'],
  },
  {
    id: 'creature-commandos-2024',
    title: 'Creature Commandos',
    year: 2024,
    medium: 'Animated Series',
    universe: 'DCU (2024–Present)',
    canonStatus: 'Hard Canon',
    creators: ['James Gunn'],
    beginnerSummary:
      'Banned from deploying human convicts by Congress, Amanda Waller recruits a black-ops squad of imprisoned monsters—led by Rick Flag Sr.—for a deadly mission in Pokolistan.',
    deepLoreBreakdown:
      'Serving as the official chronological launch of James Gunn’s DCU, Creature Commandos establishes how select events from The Suicide Squad and Peacemaker carry forward as soft canon while introducing Task Force M. Characters including Rick Flag Sr., The Bride, Doctor Phosphorus, Nina Mazursky, and G.I. Robot are designed for seamless crossover between animation and live action.',
    spoilerEnding:
      'Learning that Princess Ilana Rostovic manipulated Task Force M and posed the apocalyptic threat Circe foresaw, The Bride executes Ilana before taking command of a rebuilt, larger Creature Commandos roster under Rick Flag Sr.’s recovery.',
    keyCharacters: [
      'Rick Flag Sr.',
      'The Bride',
      'Doctor Phosphorus',
      'G.I. Robot',
      'Weasel',
      'Nina Mazursky',
      'Amanda Waller',
    ],
    glossaryTerms: ['dcu-vs-dceu', 'soft-canon'],
    essentialReadingOrderRank: 7,
  },
  {
    id: 'batman-tas-1992',
    title: 'Batman: The Animated Series',
    year: 1992,
    medium: 'Animated Series',
    universe: 'DCAU / Timmverse',
    canonStatus: 'Hard Canon',
    creators: ['Bruce Timm', 'Eric Radomski', 'Paul Dini'],
    beginnerSummary:
      'Set in a timeless "Dark Deco" Gotham, Bruce Wayne balances detective work and compassion for tragic villains like Mr. Freeze while facing Mark Hamill’s iconic Joker.',
    deepLoreBreakdown:
      'The cornerstone of the DC Animated Universe (DCAU), Batman: The Animated Series blended noir storytelling from Year One and 1940s Fleischer animation into a landmark 85-episode run. It invented Harley Quinn, completely reinvented Mr. Freeze’s tragic motivation in "Heart of Ice," and defined Kevin Conroy’s definitive dual-voice portrayal of Bruce Wayne and Batman.',
    spoilerEnding:
      'Across its run and continuation as The New Batman Adventures, Batman expands the Bat-family with Dick Grayson, Barbara Gordon, and Tim Drake while forging the foundation of a larger animated universe.',
    keyCharacters: [
      'Bruce Wayne / Batman',
      'The Joker',
      'Harley Quinn',
      'Mr. Freeze',
      'James Gordon',
      'Harvey Dent / Two-Face',
    ],
    glossaryTerms: ['dcau'],
  },
  {
    id: 'jlu-2004',
    title: 'Justice League Unlimited',
    year: 2004,
    medium: 'Animated Series',
    universe: 'DCAU / Timmverse',
    canonStatus: 'Hard Canon',
    creators: ['Bruce Timm', 'Dwayne McDuffie', 'James Tucker'],
    beginnerSummary:
      'Following a Thanagarian invasion, the seven founding heroes expand the Justice League into an orbiting Watchtower roster of dozens of DC heroes—alarming the U.S. government.',
    deepLoreBreakdown:
      'Acting as the grand culmination of the DCAU, Justice League Unlimited turned DC’s sprawling B- and C-list roster—Green Arrow, Question, Huntress, Booster Gold, and Supergirl—into richly developed leads. Its landmark "Cadmus" arc examined how unchecked superhero power breeds Project Cadmus, Amanda Waller, and Lex Luthor’s Legion of Doom.',
    spoilerEnding:
      'After the League and Lex Luthor’s surviving Secret Society join forces to repel Brainiac-empowered Darkseid from Earth, the heroes resume their mission in an iconic Watchtower send-off wrapping up 14 years of DCAU continuity.',
    keyCharacters: [
      'Clark Kent / Superman',
      'Bruce Wayne / Batman',
      'Diana Prince / Wonder Woman',
      'Oliver Queen / Green Arrow',
      'The Question',
      'Amanda Waller',
      'Lex Luthor',
    ],
    glossaryTerms: ['dcau', 'multiverse'],
  },
  // =========================================================================
  // EXPANDED DATASET: COMICS, NOLANVERSE & DCU SERIES (4)
  // =========================================================================
  {
    id: 'kingdom-come',
    title: 'Kingdom Come',
    year: 1996,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Mark Waid', 'Alex Ross'],
    beginnerSummary:
      'In a near future where reckless new antiheroes treat cities like battlegrounds, an older Superman comes out of self-imposed exile to restore classic heroic restraint—sparking friction with Batman and humanity.',
    deepLoreBreakdown:
      'Famous for Alex Ross’s photorealistic painted artwork and Mark Waid’s script, this four-issue Elseworlds-turned-Earth-22 classic asks what happens when society abandons hopeful icons in favor of brutal, unaccountable vigilantes led by Magog. Framed through the eyes of aging pastor Norman McCay and the Spectre, it contrasts Superman’s uncompromising idealism, Wonder Woman’s warrior urgency, and an armored, surveillance-minded Batman.',
    spoilerEnding:
      'When terrified world governments launch a nuclear strike on the superhuman Gulag prison, Billy Batson (Captain Marvel) sacrifices himself to detonate the warhead mid-air; enraged at the loss of life, Superman nearly destroys the U.N. before Norman McCay reminds him of his humanity, leading Clark, Bruce, and Diana to rebuild a cooperative future.',
    keyCharacters: [
      'Clark Kent / Superman',
      'Bruce Wayne / Batman',
      'Diana Prince / Wonder Woman',
      'Norman McCay',
      'Billy Batson / Captain Marvel',
      'Magog',
    ],
    glossaryTerms: ['multiverse', 'crisis'],
  },
  {
    id: 'batman-begins-2005',
    title: 'Batman Begins',
    year: 2005,
    medium: 'Live-Action Film',
    universe: 'Nolanverse',
    canonStatus: 'Hard Canon',
    creators: ['Christopher Nolan', 'David S. Goyer'],
    beginnerSummary:
      'After training with the secretive League of Shadows to conquer his trauma, Bruce Wayne returns to a corrupt Gotham City and builds a grounded, tactical persona as Batman.',
    deepLoreBreakdown:
      'Launching Christopher Nolan’s Dark Knight Trilogy, Batman Begins strips away supernatural elements to explain how a billionaire realistically constructs his arsenal through Wayne Enterprises’ Applied Sciences division. Blending Year One’s corrupt GCPD and Falcone crime syndicate with Ra’s al Ghul’s ideological purge of Gotham, it anchors Batman in fear psychology and moral restraint.',
    spoilerEnding:
      'Batman exposes Jonathan Crane’s fear toxin plot, foils Ra’s al Ghul’s plan to vaporize Gotham’s water supply aboard the Wayne Tower monorail—leaving Ra’s to perish in the crash—and teams up with newly promoted Lieutenant Jim Gordon, who hands him a Joker playing card.',
    keyCharacters: [
      'Bruce Wayne / Batman',
      'Henri Ducard / Ra’s al Ghul',
      'Dr. Jonathan Crane / Scarecrow',
      'James Gordon',
      'Rachel Dawes',
      'Carmine Falcone',
      'Alfred Pennyworth',
    ],
    glossaryTerms: ['lazarus-pit', 'multiverse'],
  },
  {
    id: 'green-lantern-earth-one',
    title: 'Green Lantern: Earth One',
    year: 2018,
    medium: 'Comic Arc',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Source Material',
    creators: ['Gabriel Hardman', 'Corinna Bechko'],
    beginnerSummary:
      'In a grounded hard-sci-fi reimagining, astronaut and asteroid miner Hal Jordan stumbles upon an alien power ring—uncovering a shattered Green Lantern Corps and a galactic Manhunter empire.',
    deepLoreBreakdown:
      'Part of DC’s standalone Earth One graphic novel line, Gabriel Hardman and Corinna Bechko trade space-opera fantasy for claustrophobic, Alien-inspired science fiction. Without an active Corps or glowing Oa training montage, Hal Jordan, Kilowog, and Arisia Rrab must piece together forgotten cosmic history as reluctant freedom fighters—before Volume Two brings John Stewart into the fold.',
    spoilerEnding:
      'Hal rallies surviving ring-bearers to liberate enslaved miners from the Manhunters and reclaim the Central Power Battery on Oa, forging a fragile, grassroots rebirth of the Green Lantern Corps alongside Kilowog and John Stewart.',
    keyCharacters: [
      'Hal Jordan',
      'Kilowog',
      'Arisia Rrab',
      'John Stewart',
    ],
    glossaryTerms: ['elseworlds', 'multiverse'],
  },
  {
    id: 'lanterns-2026',
    title: 'Lanterns',
    year: 2026,
    medium: 'Live-Action Series',
    universe: 'DCU (2024–Present)',
    canonStatus: 'Hard Canon',
    creators: ['Chris Mundy', 'Damon Lindelof', 'Tom King'],
    beginnerSummary:
      'Veteran cosmic cop Hal Jordan and sharp new recruit John Stewart investigate a strange murder in the American heartland, uncovering a conspiracy tied to the wider DCU.',
    deepLoreBreakdown:
      'Described by DC Studios as a grounded, True Detective-style terrestrial mystery embedded inside cosmic sci-fi, Lanterns anchors the Green Lantern mythos in Chapter One of the DCU ("Gods and Monsters"). Pairing Kyle Chandler’s seasoned Hal Jordan with Aaron Pierre’s John Stewart—while intersecting with Nathan Fillion’s Guy Gardner and Sinestro—the series bridges street-level detective stakes with ancient interstellar secrets.',
    spoilerEnding:
      'Hal Jordan and John Stewart trace the Nebraska murder back to an ancient threat lurking beneath Earth’s surface, testing Hal’s legacy and cementing John Stewart as Earth’s frontline Green Lantern in the unfolding DCU Chapter One storyline.',
    keyCharacters: [
      'Hal Jordan',
      'John Stewart',
      'Guy Gardner',
      'Sinestro',
    ],
    glossaryTerms: ['dcu-vs-dceu', 'soft-canon'],
  },
  // =========================================================================
  // EXPANDED DATASET: ARROWVERSE, CRISIS EVENTS & WATCHMEN (6)
  // =========================================================================
  {
    id: 'crisis-1985-comic',
    title: 'Crisis on Infinite Earths',
    year: 1985,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Marv Wolfman', 'George Pérez'],
    beginnerSummary:
      'When the cosmic Anti-Monitor begins erasing parallel Earths with waves of antimatter, heroes and villains across the entire DC Multiverse unite in a desperate war that permanently merges reality into one Earth.',
    deepLoreBreakdown:
      'Published for DC Comics’ 50th anniversary, this 12-issue maxi-series streamlined fifty years of tangled Golden Age, Silver Age, and acquired publisher timelines (Charlton, Fawcett, Quality) into a single unified continuity. It delivered seismic, era-defining losses—most famously the deaths of Barry Allen (The Flash) and Kara Zor-El (Supergirl)—and invented the word "Crisis" as DC’s signature continuity-resetting event.',
    spoilerEnding:
      'Supergirl dies destroying the Anti-Monitor’s machine and Barry Allen sacrifices himself to shatter the antimatter cannon; the surviving heroes defeat the Anti-Monitor at the dawn of time, collapsing infinite Earths into one Post-Crisis New Earth.',
    keyCharacters: [
      'Monitor',
      'Anti-Monitor',
      'Barry Allen / The Flash',
      'Kara Zor-El / Supergirl',
      'Pariah',
      'Harbinger',
      'Alexander Luthor Jr.',
    ],
    glossaryTerms: ['crisis', 'multiverse'],
  },
  {
    id: 'arrow-2012-series',
    title: 'Arrow',
    year: 2012,
    medium: 'Live-Action Series',
    universe: 'Arrowverse',
    canonStatus: 'Hard Canon',
    creators: ['Greg Berlanti', 'Marc Guggenheim', 'Andrew Kreisberg'],
    beginnerSummary:
      'Presumed dead after a shipwreck, billionaire playboy Oliver Queen returns to Starling City after five brutal years away to hunt corrupt elites as a hooded vigilante—eventually inspiring a whole TV universe of heroes.',
    deepLoreBreakdown:
      'Launching the CW’s "Arrowverse" in 2012, Arrow originally grounded Green Arrow in Christopher Nolan-inspired street realism before gradually opening the door to Lazarus Pits, magic, time travel, and metahumans. Across eight seasons, Oliver Queen evolves from a lethal bow-wielding avenger into the Green Arrow and the cosmic Spectre who anchors television’s largest DC crossover continuity.',
    spoilerEnding:
      'Oliver Queen accepts his destiny to save the Multiverse during Crisis on Infinite Earths, sacrificing himself to rebirth Earth-Prime—leaving Star City peaceful and his allies carrying on his heroic legacy.',
    keyCharacters: [
      'Oliver Queen / Green Arrow',
      'John Diggle',
      'Felicity Smoak',
      'Laurel Lance / Black Canary',
      'Slade Wilson / Deathstroke',
      'Ra’s al Ghul',
    ],
    glossaryTerms: ['lazarus-pit', 'multiverse', 'crisis'],
  },
  {
    id: 'the-flash-2014-series',
    title: 'The Flash',
    year: 2014,
    medium: 'Live-Action Series',
    universe: 'Arrowverse',
    canonStatus: 'Hard Canon',
    creators: ['Greg Berlanti', 'Andrew Kreisberg', 'Geoff Johns'],
    beginnerSummary:
      'Struck by lightning during a particle accelerator explosion, forensic scientist Barry Allen gains superhuman speed and partners with S.T.A.R. Labs to stop rogue metahumans—while chasing the mystery of his mother’s murder.',
    deepLoreBreakdown:
      'Spun directly out of Barry Allen’s Season 2 guest arc on Arrow, The Flash injected bright Silver Age comic energy, Speed Force lore, and parallel-Earth science into the Arrowverse. Over nine seasons, it adapted Reverse-Flash’s time-travel rivalry, Flashpoint, Gorilla Grodd, and multiple Earth-2 and Earth-Prime Doppelgängers into serialized network television.',
    spoilerEnding:
      'After resolving his decades-long rivalry with Eobard Thawne and guiding Earth-Prime through the Red Death and Cobalt Blue arcs, Barry shares the Speed Force across the world with new speedsters alongside Iris West-Allen.',
    keyCharacters: [
      'Barry Allen / The Flash',
      'Iris West-Allen',
      'Cisco Ramon / Vibe',
      'Caitlin Snow / Killer Frost',
      'Harrison Wells',
      'Eobard Thawne / Reverse-Flash',
    ],
    glossaryTerms: ['speed-force', 'multiverse', 'crisis'],
  },
  {
    id: 'crisis-on-infinite-earths-2019',
    title: 'Crisis on Infinite Earths',
    year: 2019,
    medium: 'Live-Action Series',
    universe: 'Arrowverse',
    canonStatus: 'Hard Canon',
    creators: ['Marc Guggenheim', 'Greg Berlanti'],
    beginnerSummary:
      'The heroes of Arrow, The Flash, Supergirl, Legends of Tomorrow, and Batwoman unite across parallel Earths to stop the Anti-Monitor from wiping out every live-action DC television and film reality.',
    deepLoreBreakdown:
      'Spanning five Arrowverse episodes across 2019–2020, this landmark TV crossover brought together decades of DC screen history—including Brandon Routh’s Kingdom Come Superman, Tom Welling’s Smallville Clark Kent, Kevin Conroy’s live-action Bruce Wayne, and Ezra Miller’s DCEU Flash—before condensing the Arrowverse’s primary shows onto a single Earth-Prime.',
    spoilerEnding:
      'After Oliver Queen becomes the Spectre and sacrifices himself at the Dawn of Time to ignite a reborn Multiverse, seven Paragons survive to form Earth-Prime’s Justice League table in honor of Green Arrow.',
    keyCharacters: [
      'Oliver Queen / Spectre',
      'Barry Allen / The Flash',
      'Kara Danvers / Supergirl',
      'Sara Lance / White Canary',
      'Anti-Monitor',
      'Pariah',
    ],
    glossaryTerms: ['crisis', 'multiverse'],
  },
  {
    id: 'crisis-tomorrow-2024',
    title: 'Justice League: Crisis on Infinite Earths',
    year: 2024,
    medium: 'Animated Film',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Elseworlds',
    creators: ['Jeff Wamester', 'Jim Krieg'],
    beginnerSummary:
      'In a three-part animated event, the Flash becomes unstuck in time as waves of antimatter erase entire universes—forcing Superman, Batman, Wonder Woman, and Supergirl into a final multiversal stand.',
    deepLoreBreakdown:
      'Serving as the grand finale to DC’s 10-film "Tomorrowverse" animated continuity, this trilogy directly connects back to Flashpoint-triggered timeline anomalies and features cameo farewells to earlier animated eras, including Kevin Conroy’s Batman from Batman: The Animated Series. It reimagines Marv Wolfman and George Pérez’s 1985 comic stakes as the closing chapter of pre-DCU animated continuity.',
    spoilerEnding:
      'Supergirl sacrifices herself to help defeat the Anti-Monitor’s threat as Constantine and the surviving heroes realize the fractured Multiverse itself is unsustainable, choosing to collapse every remaining universe into a single newly born Prime Earth.',
    keyCharacters: [
      'Barry Allen / The Flash',
      'Clark Kent / Superman',
      'Bruce Wayne / Batman',
      'Kara Zor-El / Supergirl',
      'Monitor',
      'Psycho-Pirate',
    ],
    glossaryTerms: ['crisis', 'multiverse', 'elseworlds'],
  },
  {
    id: 'watchmen-1986-comic',
    title: 'Watchmen',
    year: 1986,
    medium: 'Comic Arc',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Source Material',
    creators: ['Alan Moore', 'Dave Gibbons', 'John Higgins'],
    beginnerSummary:
      'In an alternate 1985 where masked vigilantes helped the U.S. win Vietnam and nuclear war looms, the murder of former government agent the Comedian triggers a paranoid mystery uncovering a conspiracy by one of their own.',
    deepLoreBreakdown:
      'Originally published by DC Comics as a 12-issue limited series in an isolated Charlton-inspired reality, Watchmen dismantled superhero archetypes through intricate nine-panel grids, geopolitical tension, and morally flawed characters. Decades later, DC folded Doctor Manhattan and Watchmen’s universe into broader DC Comics continuity via Rebirth and Doomsday Clock.',
    spoilerEnding:
      'Ozymandias reveals he engineered an artificial psychic alien catastrophe in New York to unite Cold War superpowers against a common threat; Doctor Manhattan kills Rorschach to preserve the fragile peace, though Rorschach’s journal lands on a newspaper desk.',
    keyCharacters: [
      'Rorschach',
      'Doctor Manhattan',
      'Laurie Juspeczyk / Silk Spectre',
      'Dan Dreiberg / Nite Owl',
      'Adrian Veidt / Ozymandias',
      'The Comedian',
    ],
    glossaryTerms: ['elseworlds', 'multiverse'],
  },
  {
    id: 'wonder-woman-hiketeia-2002',
    title: 'Wonder Woman: The Hiketeia',
    year: 2002,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Greg Rucka', 'J. G. Jones'],
    beginnerSummary:
      'Wonder Woman grants ancient ritual protection to a young woman, forcing Diana into direct conflict with Batman when justice and compassion clash.',
    deepLoreBreakdown:
      'A compact, character-focused graphic novel that helped define modern Diana as both warrior and diplomat, The Hiketeia explores Greek duty, sanctuary, and moral absolutism. It became a key tonal reference for stories that emphasize Wonder Woman’s mythic roots and ethical conviction over spectacle.',
    spoilerEnding:
      'Diana honors the Hiketeia oath until the ritual is fulfilled, then allows Batman to take Danielle while warning him never to mistake her mercy for weakness.',
    keyCharacters: [
      'Diana Prince / Wonder Woman',
      'Bruce Wayne / Batman',
      'Danielle Wellys',
    ],
    glossaryTerms: ['legacy-character', 'retcon'],
  },
  {
    id: 'wonder-woman-2017',
    title: 'Wonder Woman',
    year: 2017,
    medium: 'Live-Action Film',
    universe: 'DCEU (2013–2023)',
    canonStatus: 'Hard Canon',
    creators: ['Patty Jenkins', 'Allan Heinberg'],
    beginnerSummary:
      'Diana leaves Themyscira during World War I, believing she can end humanity’s suffering by defeating Ares, the god of war.',
    deepLoreBreakdown:
      'Positioned as a DCEU-era prequel after Diana’s introduction in Batman v Superman, the film blends mythic origin storytelling with trench-war realism and established Gal Gadot as the franchise’s emotional anchor. It reframed Wonder Woman for mainstream audiences as equal parts compassion and battlefield force.',
    spoilerEnding:
      'Diana kills Ares but realizes conflict comes from human choices as much as gods, choosing to keep fighting for humanity across the centuries.',
    keyCharacters: [
      'Diana Prince / Wonder Woman',
      'Steve Trevor',
      'Ares',
      'Hippolyta',
      'Antiope',
    ],
    glossaryTerms: ['legacy-character', 'dcu-vs-dceu'],
  },
  {
    id: 'aquaman-throne-of-atlantis-2012',
    title: 'Aquaman: Throne of Atlantis',
    year: 2012,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Geoff Johns', 'Ivan Reis'],
    beginnerSummary:
      'As Atlantis wages war on the surface world, Arthur Curry must accept his heritage and claim the throne to stop a global catastrophe.',
    deepLoreBreakdown:
      'Published during The New 52 era, Throne of Atlantis elevated Aquaman from punchline to geopolitical powerhouse by blending royal succession drama with Justice League-scale warfare. It also clarified Atlantis as a technologically advanced civilization with internal factions and conflicting ideas of leadership.',
    spoilerEnding:
      'Arthur defeats Orm and claims kingship, preventing full-scale war and setting Atlantis on a fragile path toward diplomacy.',
    keyCharacters: [
      'Arthur Curry / Aquaman',
      'Orm / Ocean Master',
      'Mera',
      'Vulko',
      'The Trench',
    ],
    glossaryTerms: ['reboot', 'legacy-character'],
  },
  {
    id: 'aquaman-2018',
    title: 'Aquaman',
    year: 2018,
    medium: 'Live-Action Film',
    universe: 'DCEU (2013–2023)',
    canonStatus: 'Hard Canon',
    creators: ['James Wan', 'David Leslie Johnson-McGoldrick'],
    beginnerSummary:
      'Arthur Curry must unite the seas and surface before his half-brother Orm triggers war against the human world.',
    deepLoreBreakdown:
      'Expanding Arthur’s BvS/Justice League-era setup into a globe-spanning fantasy adventure, Aquaman embraced bright comic-book maximalism and Atlantean world-building. The film adapted key elements of Throne of Atlantis while introducing the Trench, the Karathen, and a high-energy Indiana Jones-style retrieval quest for the trident.',
    spoilerEnding:
      'Arthur retrieves Atlan’s trident, defeats Orm in ritual combat, and is recognized as the rightful king by both Atlantis and surface allies.',
    keyCharacters: [
      'Arthur Curry / Aquaman',
      'Mera',
      'Orm / Ocean Master',
      'Black Manta',
      'Atlanna',
      'Nuidis Vulko',
    ],
    glossaryTerms: ['dcu-vs-dceu', 'legacy-character'],
  },
  {
    id: 'green-lantern-rebirth-2004',
    title: 'Green Lantern: Rebirth',
    year: 2004,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Geoff Johns', 'Ethan Van Sciver'],
    beginnerSummary:
      'Hal Jordan returns from disgrace and death as the Green Lantern mythos is rebuilt around fear entity Parallax and a restored Corps.',
    deepLoreBreakdown:
      'This six-issue relaunch is the modern foundation for most Green Lantern adaptations, redefining emotional spectrum lore and rehabilitating Hal Jordan after Emerald Twilight. It set up years of cosmic storytelling involving Sinestro, the Guardians, and intergalactic law enforcement politics.',
    spoilerEnding:
      'Parallax is revealed as a fear parasite rather than Hal himself, allowing Hal to reclaim hero status and rejoin a revived Green Lantern Corps.',
    keyCharacters: [
      'Hal Jordan',
      'John Stewart',
      'Guy Gardner',
      'Kyle Rayner',
      'Sinestro',
      'Parallax',
    ],
    glossaryTerms: ['retcon', 'legacy-character', 'reboot'],
  },
  {
    id: 'green-lantern-animated-2011',
    title: 'Green Lantern: The Animated Series',
    year: 2011,
    medium: 'Animated Series',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Elseworlds',
    creators: ['Bruce Timm', 'Giancarlo Volpe'],
    beginnerSummary:
      'Hal Jordan and Kilowog patrol deep space sectors and uncover the rise of the Red Lantern Corps.',
    deepLoreBreakdown:
      'Although separate from the DCAU, this short-lived CG series translated Geoff Johns-era emotional spectrum concepts for newer viewers and built a serialized space-opera rhythm around Hal and Kilowog. It is often recommended as an accessible Green Lantern primer before dense comic events.',
    spoilerEnding:
      'The team stops the immediate Red Lantern threat, but lingering cosmic tensions hint at wider Corps conflicts.',
    keyCharacters: [
      'Hal Jordan',
      'Kilowog',
      'Razer',
      'Aya',
      'Atrocitus',
    ],
    glossaryTerms: ['elseworlds', 'legacy-character'],
  },
  {
    id: 'judas-contract-1984',
    title: 'The Judas Contract',
    year: 1984,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Marv Wolfman', 'George Pérez'],
    beginnerSummary:
      'The Teen Titans are betrayed from within when Terra secretly works for Deathstroke.',
    deepLoreBreakdown:
      'One of the most influential Titans stories ever published, The Judas Contract crystallized team dynamics, emotional stakes, and legacy succession themes for younger-hero ensemble stories. It became the blueprint for multiple animation and TV reinterpretations of Titans trust, trauma, and mentorship arcs.',
    spoilerEnding:
      'Terra’s instability destroys her alliance with Deathstroke and leaves the Titans emotionally fractured, while Dick Grayson moves from Robin toward a new identity.',
    keyCharacters: [
      'Dick Grayson / Robin',
      'Terra',
      'Slade Wilson / Deathstroke',
      'Starfire',
      'Raven',
      'Beast Boy',
    ],
    glossaryTerms: ['legacy-character', 'retcon'],
  },
  {
    id: 'teen-titans-2003',
    title: 'Teen Titans',
    year: 2003,
    medium: 'Animated Series',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Elseworlds',
    creators: ['Glen Murakami', 'Sam Register'],
    beginnerSummary:
      'Robin, Starfire, Raven, Beast Boy, and Cyborg balance school-age life with high-stakes battles against Slade and other villains.',
    deepLoreBreakdown:
      'The series hybridized anime influences and DC continuity into an entry-level gateway for a generation of fans, adapting arcs like The Judas Contract and Trigon with lighter pacing but real character growth. It also broadened global recognition of Titans characters beyond comics readership.',
    spoilerEnding:
      'After major threats like Trigon and the Brotherhood of Evil are defeated, the team remains active despite unresolved mysteries such as Terra’s fate.',
    keyCharacters: [
      'Robin',
      'Starfire',
      'Raven',
      'Beast Boy',
      'Cyborg',
      'Slade Wilson / Deathstroke',
    ],
    glossaryTerms: ['elseworlds', 'legacy-character'],
  },
  {
    id: 'young-justice-2010',
    title: 'Young Justice',
    year: 2010,
    medium: 'Animated Series',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Elseworlds',
    creators: ['Greg Weisman', 'Brandon Vietti'],
    beginnerSummary:
      'A covert team of young heroes grows from sidekicks into leaders while uncovering The Light’s long-game conspiracy.',
    deepLoreBreakdown:
      'Known for dense continuity and time-jump storytelling, Young Justice integrates legacy heroes, political intrigue, and interplanetary threats into a mature ensemble format. It became a major influence for modern animated superhero serialization and expanded spotlight for characters like Miss Martian, Artemis, and Superboy.',
    spoilerEnding:
      'The team repeatedly disrupts The Light’s operations but never fully destroys the cabal, leaving an ongoing generational war across Earth and space.',
    keyCharacters: [
      'Dick Grayson / Robin',
      'Kaldur\'ahm / Aqualad',
      'Conner Kent / Superboy',
      'M\'gann M\'orzz / Miss Martian',
      'Artemis Crock',
      'Wally West / Kid Flash',
    ],
    glossaryTerms: ['legacy-character', 'multiverse'],
  },
  {
    id: 'the-dark-knight-2008',
    title: 'The Dark Knight',
    year: 2008,
    medium: 'Live-Action Film',
    universe: 'Nolanverse',
    canonStatus: 'Hard Canon',
    creators: ['Christopher Nolan', 'Jonathan Nolan'],
    beginnerSummary:
      'Batman, Gordon, and Harvey Dent try to dismantle Gotham\'s organized crime as the Joker engineers escalating moral chaos.',
    deepLoreBreakdown:
      'The trilogy\'s centerpiece reframed superhero cinema as crime epic, anchoring Batman in post-9/11 ethical anxiety and institutional fragility. It also delivers one of DC\'s defining on-screen Two-Face tragedies through Harvey Dent\'s corruption arc.',
    spoilerEnding:
      'Dent becomes Two-Face and dies in a confrontation over Gordon\'s family, while Batman takes the blame for Dent\'s crimes to preserve Gotham\'s hope.',
    keyCharacters: [
      'Bruce Wayne / Batman',
      'The Joker',
      'Harvey Dent / Two-Face',
      'James Gordon',
      'Rachel Dawes',
      'Lucius Fox',
    ],
    glossaryTerms: ['legacy-character'],
  },
  {
    id: 'the-dark-knight-rises-2012',
    title: 'The Dark Knight Rises',
    year: 2012,
    medium: 'Live-Action Film',
    universe: 'Nolanverse',
    canonStatus: 'Hard Canon',
    creators: ['Christopher Nolan', 'Jonathan Nolan'],
    beginnerSummary:
      'An older Bruce Wayne returns from retirement to stop Bane\'s siege of Gotham and confront the League of Shadows\' final reckoning.',
    deepLoreBreakdown:
      'The trilogy finale blends revolutionary imagery with legacy handoff themes, closing Nolan\'s grounded Batman saga through physical and symbolic rebirth. It also reinterprets comic elements tied to Knightfall and No Man\'s Land into a one-city war narrative.',
    spoilerEnding:
      'Bruce appears to sacrifice himself stopping a nuclear blast but survives in secret, leaving the Bat-symbol to inspire Gotham\'s future protectors.',
    keyCharacters: [
      'Bruce Wayne / Batman',
      'Bane',
      'Selina Kyle / Catwoman',
      'Miranda Tate / Talia al Ghul',
      'James Gordon',
      'John Blake',
    ],
    glossaryTerms: ['legacy-character', 'lazarus-pit'],
  },
  {
    id: 'the-penguin-2024',
    title: 'The Penguin',
    year: 2024,
    medium: 'Live-Action Series',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Elseworlds',
    creators: ['Lauren LeFranc'],
    beginnerSummary:
      'After Falcone\'s death in The Batman, Oz Cobb claws upward through Gotham\'s criminal power vacuum.',
    deepLoreBreakdown:
      'Set directly after Matt Reeves\'s The Batman, the series shifts focus from masked vigilantism to organized crime strategy and class politics. It deepens the Reevesverse as a crime-saga continuity where Gotham\'s institutions are as dangerous as its costumed villains.',
    spoilerEnding:
      'Oz consolidates power at enormous personal and moral cost, setting up Gotham\'s underworld for the next Reeves Batman chapter.',
    keyCharacters: [
      'Oswald Cobb / Penguin',
      'Sofia Falcone',
      'Victor Aguilar',
      'Sal Maroni',
    ],
    glossaryTerms: ['elseworlds', 'legacy-character'],
  },
  {
    id: 'supergirl-2015-series',
    title: 'Supergirl',
    year: 2015,
    medium: 'Live-Action Series',
    universe: 'Arrowverse',
    canonStatus: 'Hard Canon',
    creators: ['Greg Berlanti', 'Ali Adler', 'Andrew Kreisberg'],
    beginnerSummary:
      'Kara Danvers embraces her Kryptonian heritage on Earth-38 while balancing journalism, family secrets, and alien threats.',
    deepLoreBreakdown:
      'Initially separate from Arrow and The Flash by universe, Supergirl later merged into full Arrowverse crossover architecture through annual events and Crisis on Infinite Earths. The show expanded live-action Kryptonian mythology on TV, including the Phantom Zone, Fortress lore, and legacy House of El tensions.',
    spoilerEnding:
      'Kara helps create Earth-Prime after Crisis and publicly reveals her civilian identity, reframing heroism as both transparency and service.',
    keyCharacters: [
      'Kara Danvers / Supergirl',
      'Alex Danvers',
      'J\'onn J\'onzz / Martian Manhunter',
      'Lena Luthor',
      'Mon-El',
      'Lex Luthor',
    ],
    glossaryTerms: ['phantom-zone', 'multiverse', 'crisis'],
  },
  {
    id: 'legends-of-tomorrow-2016',
    title: 'DC\'s Legends of Tomorrow',
    year: 2016,
    medium: 'Live-Action Series',
    universe: 'Arrowverse',
    canonStatus: 'Hard Canon',
    creators: ['Greg Berlanti', 'Marc Guggenheim', 'Phil Klemmer'],
    beginnerSummary:
      'A rotating team of misfit heroes and reformed villains time-travels to protect history from reality-breaking threats.',
    deepLoreBreakdown:
      'Spinning out of Arrow and The Flash, Legends embraced tonal experimentation and continuity repair, often cleaning up timeline damage caused by larger crossover events. It became the Arrowverse\'s multiversal pressure-release valve, bridging comedy with major Crisis-era stakes.',
    spoilerEnding:
      'The Legends repeatedly save the timeline through improvisation rather than perfection, proving that flawed heroes can still anchor continuity.',
    keyCharacters: [
      'Sara Lance / White Canary',
      'Ray Palmer / The Atom',
      'Mick Rory / Heat Wave',
      'Nate Heywood / Steel',
      'John Constantine',
      'Ava Sharpe',
    ],
    glossaryTerms: ['multiverse', 'crisis', 'retcon'],
  },
  {
    id: 'watchmen-2019-series',
    title: 'Watchmen',
    year: 2019,
    medium: 'Live-Action Series',
    universe: 'Elseworlds / Standalone',
    canonStatus: 'Elseworlds',
    creators: ['Damon Lindelof'],
    beginnerSummary:
      'Set decades after the 1986 comic, masked detective Angela Abar uncovers white supremacist conspiracies tied to Doctor Manhattan and Ozymandias.',
    deepLoreBreakdown:
      'Rather than remaking Alan Moore\'s plot, HBO\'s Watchmen functions as a thematic sequel rooted in historical trauma, state power, and inherited identity. It recontextualizes legacy symbolism while preserving core comic outcomes such as the squid event and Manhattan\'s detachment from human institutions.',
    spoilerEnding:
      'Doctor Manhattan is destroyed by the Seventh Kavalry\'s technology, but his powers may pass to Angela in the closing moment, leaving her future ambiguous.',
    keyCharacters: [
      'Angela Abar / Sister Night',
      'Doctor Manhattan',
      'Adrian Veidt / Ozymandias',
      'Laurie Blake',
      'Looking Glass',
    ],
    glossaryTerms: ['legacy-character', 'elseworlds', 'retcon'],
  },
  {
    id: 'infinite-crisis-2005',
    title: 'Infinite Crisis',
    year: 2005,
    medium: 'Comic Arc',
    universe: 'DC Comics Continuity',
    canonStatus: 'Source Material',
    creators: ['Geoff Johns', 'Phil Jimenez', 'Ivan Reis', 'George Pérez'],
    beginnerSummary:
      'Survivors from the original Crisis return believing modern heroes have lost their way, igniting a war over what the DC Universe should be.',
    deepLoreBreakdown:
      'A direct sequel to Crisis on Infinite Earths with heavy ties to Identity Crisis, Countdown, and multiple tie-ins, Infinite Crisis reintroduced multiversal architecture after years of single-Earth continuity. It reset core status quos for Superman, Batman, and Wonder Woman while launching One Year Later and 52.',
    spoilerEnding:
      'Superboy-Prime and Alexander Luthor\'s reality-tuning plan fails, the Multiverse re-emerges in limited form, and the Trinity step away before returning one year later.',
    keyCharacters: [
      'Superman',
      'Batman',
      'Wonder Woman',
      'Superboy-Prime',
      'Alexander Luthor Jr.',
      'Power Girl',
    ],
    glossaryTerms: ['crisis', 'reboot', 'retcon', 'multiverse'],
  },
];

export const CONNECTION_EDGES: ConnectionEdge[] = [
  {
    id: 'edge-flashpoint-comic-to-paradox',
    sourceId: 'flashpoint-comic',
    targetId: 'flashpoint-paradox-2013',
    relationType: 'DIRECT_ADAPTATION',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Retains Barry Allen’s mother-rescue catalyst, Thomas Wayne’s lethal Batman, and the Atlantean-Amazonian world war.',
      'Preserves Reverse-Flash’s time-boom explanation and Thomas Wayne’s farewell letter to Bruce.',
    ],
    whatChangedOnScreen: [
      'Trims several comic tie-in subplots (such as Grifter’s Resistance and Shade) to fit an 81-minute runtime.',
      'Uses the ending reset to launch the animated DCAMU continuity rather than the comics’ New 52.',
    ],
  },
  {
    id: 'edge-flashpoint-comic-to-flash-2023',
    sourceId: 'flashpoint-comic',
    targetId: 'the-flash-2023',
    relationType: 'LOOSE_INSPIRATION',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Uses Barry Allen traveling back to save Nora Allen and fracturing the timeline as the central premise.',
      'Includes an alternate-reality Batman and an emaciated, imprisoned Kryptonian rescued from a black site.',
    ],
    whatChangedOnScreen: [
      'Replaces Thomas Wayne with Michael Keaton’s 1989 Bruce Wayne and replaces Kal-El with Sasha Calle’s Supergirl.',
      'Drops Aquaman, Wonder Woman’s war, and Reverse-Flash in favor of General Zod’s invasion and a corrupted future Barry.',
    ],
  },
  {
    id: 'edge-paradox-to-flash-2023',
    sourceId: 'flashpoint-paradox-2013',
    targetId: 'the-flash-2023',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Mirrors the tragic grocery-store motif and Barry learning he cannot rewrite his mother’s death without destroying the world.',
      'Positions a Flashpoint story as an end-of-era continuity pivot.',
    ],
    whatChangedOnScreen: [
      'Trades the animated film’s R-adjacent war brutality for buddy-comedy beats between two Barrys.',
      'Centers multiversal legacy film cameos instead of the DCAMU’s grim Justice League breakdown.',
    ],
  },
  {
    id: 'edge-dkr-comic-to-animated',
    sourceId: 'dkr-comic',
    targetId: 'dkr-animated-2012',
    relationType: 'DIRECT_ADAPTATION',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Adapts almost every major arc beat-for-beat, from the Mutant Leader mud pit fight to the Crime Alley duel with Superman.',
      'Preserves Frank Miller’s satirical TV news pundits and Carrie Kelley’s recruitment as Robin.',
    ],
    whatChangedOnScreen: [
      'Condenses internal monologue boxes into visual action and spare dialogue.',
      'Splits the four-issue book cleanly into two animated parts with an original synth-driven score.',
    ],
  },
  {
    id: 'edge-dkr-comic-to-bvs',
    sourceId: 'dkr-comic',
    targetId: 'bvs-2016',
    relationType: 'LOOSE_INSPIRATION',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Draws directly on Bruce Wayne’s older, scarred aesthetic, powered armor suit, and Kryptonite-assisted battle against Superman.',
      'Echoes the comic’s warehouse rescue choreography and media debates over superhuman accountability.',
    ],
    whatChangedOnScreen: [
      'Sets the conflict early in Superman’s career rather than after decades of shared friendship and Batman’s retirement.',
      'Replaces the comic’s anti-government climax with Lex Luthor’s manipulation, Martha’s rescue, and Doomsday.',
    ],
  },
  {
    id: 'edge-dkr-comic-to-the-batman',
    sourceId: 'dkr-comic',
    targetId: 'the-batman-2022',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Shares a gritty, cynical Gotham plagued by decaying infrastructure, media commentary, and street-level escalation.',
      'Reimagines the Batmobile as a stripped-down, roaring muscle car rather than a sleek jet.',
    ],
    whatChangedOnScreen: [
      'Focuses on a Year-Two detective Bruce Wayne instead of a 55-year-old retired veteran.',
      'Grounds the threat entirely in human corruption and terrorism with no Superman or sci-fi armor.',
    ],
  },
  {
    id: 'edge-dkr-comic-to-btas',
    sourceId: 'dkr-comic',
    targetId: 'batman-tas-1992',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Inherited Miller’s brooding, shadow-drenched Gotham revival and directly homaged the comic in the episode "Legends of the Dark Knight."',
      'Elevated Batman’s seriousness beyond 1960s camp while keeping iconic rogues larger-than-life.',
    ],
    whatChangedOnScreen: [
      'Restores a prime-age, compassionate Batman who refuses lethal force and works closely with the GCPD.',
      'Trades 1980s political cynicism for timeless 1940s Art Deco noir.',
    ],
  },
  {
    id: 'edge-all-star-to-superman-2025',
    sourceId: 'all-star-superman',
    targetId: 'superman-2025',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Captures Grant Morrison and Frank Quitely’s earnest, brightly colored Silver Age optimism and deep affection between Clark and Lois.',
      'Showcases Krypto, fantastical sci-fi threats, and Lex Luthor’s obsessive jealousy of an alien savior.',
    ],
    whatChangedOnScreen: [
      'Replaces the dying-Superman twelve-labors structure with a younger Clark navigating public backlash and an active DCU metahuman world.',
      'Integrates the Justice Gang and geopolitical conflict in place of Solaris and Bizarro World.',
    ],
  },
  {
    id: 'edge-supergirl-wot-to-2026',
    sourceId: 'supergirl-wot',
    targetId: 'supergirl-2026',
    relationType: 'DIRECT_ADAPTATION',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Centers Kara Zor-El’s 21st-birthday space odyssey alongside Ruthye Marye Knoll and Krypto hunting Krem of the Yellow Hills.',
      'Preserves Kara’s hardened grief from watching Argo City perish, contrasting sharply with Clark’s Kansas upbringing.',
    ],
    whatChangedOnScreen: [
      'Integrates Lobo into the cosmic bounty-hunting pursuit, an element Tom King originally pitched but left out of the comic.',
      'Positions Kara’s journey directly within the new DCU continuity following Superman (2025).',
    ],
  },
  {
    id: 'edge-year-one-to-long-halloween',
    sourceId: 'batman-year-one',
    targetId: 'long-halloween',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Continues directly from Year One’s Post-Crisis status quo with Carmine Falcone’s mob empire and Jim Gordon’s alliance with Batman.',
      'Expands Harvey Dent’s crusading District Attorney role established at the end of Year One.',
    ],
    whatChangedOnScreen: [
      'Shifts from grounded street crime toward a year-long gothic whodunit bridging mobsters and costumed supervillains.',
      'Replaces David Mazzucchelli’s crisp realism with Tim Sale’s expressionistic shadows.',
    ],
  },
  {
    id: 'edge-year-one-to-btas',
    sourceId: 'batman-year-one',
    targetId: 'batman-tas-1992',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Adopted Year One’s grounded detective procedural feel, corrupt Gotham policing, and human vulnerability for Bruce Wayne.',
      'Established James Gordon as a weary, incorruptible ally in a gritty urban landscape.',
    ],
    whatChangedOnScreen: [
      'Presents an already-established Batman rather than retelling his rookie mistakes in detail.',
      'Stylizes the setting into Dark Deco and softens adult content for afternoon television.',
    ],
  },
  {
    id: 'edge-year-one-to-the-batman',
    sourceId: 'batman-year-one',
    targetId: 'the-batman-2022',
    relationType: 'CHARACTER_ORIGIN',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Borrows Bruce’s first-person journal voiceover, flawed rookie physicality, and makeshift Batcave/equipment.',
      'Mirrors Selina Kyle’s street-level grit and an honest Lieutenant Gordon surrounded by crooked officers.',
    ],
    whatChangedOnScreen: [
      'Updates the setting to Year Two rather than Year One and skips Bruce’s overseas training flashback.',
      'Makes the Wayne family itself part of Gotham’s compromised legacy rather than purely spotless victims.',
    ],
  },
  {
    id: 'edge-long-halloween-to-the-batman',
    sourceId: 'long-halloween',
    targetId: 'the-batman-2022',
    relationType: 'LOOSE_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Follows a serial-killer mystery dismantling Carmine Falcone’s entrenched mob empire while testing Batman’s detective skills.',
      'Highlights Catwoman’s secret personal connection to Carmine Falcone.',
    ],
    whatChangedOnScreen: [
      'Replaces the Holiday killer and Harvey Dent’s fall into Two-Face with the Riddler’s anti-corruption campaign.',
      'Moves the story across one rain-soaked election week instead of twelve monthly holidays.',
    ],
  },
  {
    id: 'edge-btas-to-jlu',
    sourceId: 'batman-tas-1992',
    targetId: 'jlu-2004',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Preserves exact DCAU character continuity, voice casting (including Kevin Conroy), and Bruce Timm’s shared visual language.',
      'Carries forward Batman’s guarded paranoia, which directly informs the Watchtower’s Cadmus controversy.',
    ],
    whatChangedOnScreen: [
      'Scales up from intimate Gotham detective stories to cosmic ensemble geopolitics featuring dozens of heroes.',
      'Transitions from standalone episodic mysteries to season-long serialized arcs.',
    ],
  },
  {
    id: 'edge-jlu-to-superman-2025',
    sourceId: 'jlu-2004',
    targetId: 'superman-2025',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Shares JLU’s lived-in universe philosophy where heroes like Mister Terrific, Hawkgirl, and Green Lantern already coexist with Superman.',
      'Balances colorful comic-book action with moral questions about how governments view powerful metahumans.',
    ],
    whatChangedOnScreen: [
      'Launches a brand-new live-action cinematic continuity rather than capping off a decade-long animated universe.',
      'Centers Clark Kent’s personal journalism and heritage rather than rotating an anthology cast.',
    ],
  },
  {
    id: 'edge-commandos-to-superman-2025',
    sourceId: 'creature-commandos-2024',
    targetId: 'superman-2025',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Maintains hard DCU continuity, shared world-building, and crossover characters such as Rick Flag Sr. across animation and live action.',
      'Reflects James Gunn’s cohesive oversight of DCU Chapter One: Gods and Monsters.',
    ],
    whatChangedOnScreen: [
      'Shifts from R-rated monster black-ops comedy to an earnest, family-accessible theatrical superhero epic.',
      'Moves focus from Amanda Waller’s Task Force M to Metropolis and Superman’s public heroism.',
    ],
  },
  {
    id: 'edge-superman-2025-to-supergirl-2026',
    sourceId: 'superman-2025',
    targetId: 'supergirl-2026',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Carries forward Milly Alcock’s Kara Zor-El and Krypto directly from their DCU introduction in Superman (2025).',
      'Maintains hard DCU canon while expanding the universe beyond Earth.',
    ],
    whatChangedOnScreen: [
      'Replaces Metropolis’s sunlit optimism with harsh, red-sun spacefaring grit and cosmic Western tone.',
      'Hands directing and writing duties to Craig Gillespie and Ana Nogueira for a character-driven solo quest.',
    ],
  },
  {
    id: 'edge-bvs-to-flash-2023',
    sourceId: 'bvs-2016',
    targetId: 'the-flash-2023',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Directly revisits the Battle of Metropolis and General Zod’s Man of Steel/BvS-era footprint within the DCEU.',
      'Continues Ben Affleck’s Bruce Wayne mentoring Ezra Miller’s Barry Allen before the timeline splits.',
    ],
    whatChangedOnScreen: [
      'Replaces Zack Snyder’s mythic, operatic tragedy with multiversal adventure and retro nostalgia.',
      'Uses time travel to write out the original DCEU continuity rather than building toward Darkseid’s Knightmare.',
    ],
  },
  {
    id: 'edge-flash-2023-to-commandos-2024',
    sourceId: 'the-flash-2023',
    targetId: 'creature-commandos-2024',
    relationType: 'MULTIVERSE_CROSSOVER',
    fidelityScore: 1,
    whatStayedFaithful: [
      'Acts as the cinematic multiversal hinge separating the concluding DCEU (2013–2023) from the rebooted DCU (2024–Present).',
      'Preserves selective soft-canon threads (such as Amanda Waller and Project Butterfly fallout) across the continuity reset.',
    ],
    whatChangedOnScreen: [
      'Replaces the DCEU’s fractured Justice League timeline with a clean slate led by Task Force M and Rick Flag Sr.',
      'Establishes a unified cross-medium DCU canon spanning animation, television, and film.',
    ],
  },
  {
    id: 'edge-kingdom-come-to-superman-2025',
    sourceId: 'kingdom-come',
    targetId: 'superman-2025',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Contrasts Superman’s unwavering moral compass against a generation of flashy, morally compromised heroes like the Justice Gang.',
      'Directly echoes Kingdom Come’s iconic geometric yellow-and-black-accented "S" shield design on David Corenswet’s suit.',
    ],
    whatChangedOnScreen: [
      'Focuses on a younger, active Superman early in his public career rather than a grieving veteran returning from retirement.',
      'Replaces Norman McCay’s apocalyptic prophecy with Lex Luthor’s geopolitical scheming in Metropolis.',
    ],
  },
  {
    id: 'edge-kingdom-come-to-bvs-2016',
    sourceId: 'kingdom-come',
    targetId: 'bvs-2016',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Channels Alex Ross’s mythic, painterly framing of Superman as a towering figure both worshipped and feared by humanity.',
      'Reflects a weary, armored Batman relying on technology and contingency plans when confronting superhumans.',
    ],
    whatChangedOnScreen: [
      'Places Superman and Batman at odds near the start of their alliance rather than after decades of shared Justice League history.',
      'Substitutes Doomsday and Lex Luthor’s manipulation for the comic’s Magog conflict and Gulag crisis.',
    ],
  },
  {
    id: 'edge-year-one-to-batman-begins',
    sourceId: 'batman-year-one',
    targetId: 'batman-begins-2005',
    relationType: 'LOOSE_INSPIRATION',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Adapts Bruce Wayne’s return to Gotham after years abroad, his early tactical mistakes, and his sonar call summoning a swarm of bats during a SWAT siege.',
      'Builds on Carmine Falcone’s stranglehold over Gotham and Bruce’s foundational trust with honest cop Jim Gordon.',
    ],
    whatChangedOnScreen: [
      'Fills in Bruce’s overseas training through Henri Ducard and the League of Shadows rather than leaving it off-panel.',
      'Replaces Year One’s Catwoman subplot with Rachel Dawes and Scarecrow’s fear toxin conspiracy.',
    ],
  },
  {
    id: 'edge-long-halloween-to-batman-begins',
    sourceId: 'long-halloween',
    targetId: 'batman-begins-2005',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Preserves the grounded Gotham crime-drama atmosphere centered on Carmine Falcone’s dockside smuggling empire and compromised judges.',
      'Features Scarecrow operating in Gotham’s underworld alongside corrupt Arkham Asylum doctors.',
    ],
    whatChangedOnScreen: [
      'Shifts the central threat from the Holiday serial killer to Ra’s al Ghul’s League of Shadows plot.',
      'Saves Harvey Dent’s rise and tragic fall into Two-Face for the sequel, The Dark Knight.',
    ],
  },
  {
    id: 'edge-batman-begins-to-the-batman-2022',
    sourceId: 'batman-begins-2005',
    targetId: 'the-batman-2022',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Shares a grounded, tactile approach to Batman’s suit, Batmobile engineering, and dismantling Carmine Falcone’s corruption.',
      'Traces Bruce Wayne’s evolution from trauma-driven fear into a protector who inspires Gotham.',
    ],
    whatChangedOnScreen: [
      'Skips the origin and League of Shadows training to focus on Year-Two noir detective work.',
      'Moves from Nolanverse blockbuster realism to Matt Reeves’s rain-soaked procedural thriller.',
    ],
  },
  {
    id: 'edge-gl-earth-one-to-lanterns-2026',
    sourceId: 'green-lantern-earth-one',
    targetId: 'lanterns-2026',
    relationType: 'LOOSE_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Embraces a grounded, hard-edged sci-fi mystery tone rather than bright, whimsical space-opera spectacle.',
      'Pairs Hal Jordan and John Stewart in an investigative mystery uncovering concealed secrets about the power rings and the Corps.',
    ],
    whatChangedOnScreen: [
      'Sets the investigation in rural America inside an active DCU rather than deep-space asteroid mining with an extinct Corps.',
      'Frames Hal Jordan as a seasoned veteran mentoring rookie John Stewart instead of an astronaut discovering the first ring.',
    ],
  },
  {
    id: 'edge-superman-2025-to-lanterns-2026',
    sourceId: 'superman-2025',
    targetId: 'lanterns-2026',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Continues directly within James Gunn’s hard-canon DCU (2024–Present) following Guy Gardner’s Green Lantern debut in Superman (2025).',
      'Carries forward the DCU’s lived-in superhero world where Green Lanterns operate publicly alongside Earth’s metahumans.',
    ],
    whatChangedOnScreen: [
      'Shifts from Metropolis’s optimistic theatrical blockbuster scale to a serialized, terrestrial detective mystery in the American heartland.',
      'Centers veteran Hal Jordan and recruit John Stewart instead of Clark Kent and the Justice Gang.',
    ],
  },
  {
    id: 'edge-supergirl-2026-to-lanterns-2026',
    sourceId: 'supergirl-2026',
    targetId: 'lanterns-2026',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Advances the shared DCU Chapter One ("Gods and Monsters") continuity across cosmic and Earth-bound stories in 2026.',
      'Maintains unified DCU canon linking deep-space lore with terrestrial consequences.',
    ],
    whatChangedOnScreen: [
      'Moves from a cosmic space-Western feature film to an episodic mystery-thriller television series.',
      'Focuses on Green Lantern Corps jurisdiction and Earth-based crime rather than Kryptonian survivor grief.',
    ],
  },
  {
    id: 'edge-crisis-1985-to-arrowverse-2019',
    sourceId: 'crisis-1985-comic',
    targetId: 'crisis-on-infinite-earths-2019',
    relationType: 'DIRECT_ADAPTATION',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Adapts the Anti-Monitor’s antimatter wave erasing parallel Earths, Pariah, Harbinger, and the Flash’s cosmic treadmill sacrifice (fulfilled by Earth-90’s John Wesley Shipp).',
      'Recreates iconic George Pérez cover imagery and collapses separate worlds into a unified Earth-Prime.',
    ],
    whatChangedOnScreen: [
      'Replaces Marv Wolfman’s 1985 comic Justice League roster with Arrowverse TV leads and multiversal screen cameos.',
      'Shifts the central heroic sacrifice from Supergirl and Earth-1 Barry Allen to Oliver Queen becoming the Spectre.',
    ],
  },
  {
    id: 'edge-crisis-1985-to-tomorrow-2024',
    sourceId: 'crisis-1985-comic',
    targetId: 'crisis-tomorrow-2024',
    relationType: 'DIRECT_ADAPTATION',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Preserves the Monitor and Anti-Monitor conflict, Psycho-Pirate’s multiversal role, and Supergirl’s pivotal emotional sacrifice.',
      'Uses the story to consolidate scattered animated continuities into a single clean timeline.',
    ],
    whatChangedOnScreen: [
      'Ties the multiversal collapse directly to Constantine’s Flashpoint-era timeline meddling in the Tomorrowverse.',
      'Expands John Stewart, Kamandi, and time-displaced Flash sequences across a three-part animated structure.',
    ],
  },
  {
    id: 'edge-crisis-1985-to-year-one',
    sourceId: 'crisis-1985-comic',
    targetId: 'batman-year-one',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Directly prompted DC Comics’ Post-Crisis continuity reset, making Batman: Year One the canonical new origin of Bruce Wayne on New Earth.',
      'Stripped away decades of contradictory Golden and Silver Age Bat-history so new readers could start fresh.',
    ],
    whatChangedOnScreen: [
      'Trades Crisis’s cosmic multiversal scale for an intimate, grounded street-level crime noir.',
      'Focuses exclusively on Gotham City’s corruption rather than cosmic threats.',
    ],
  },
  {
    id: 'edge-arrow-2012-to-flash-2014',
    sourceId: 'arrow-2012-series',
    targetId: 'the-flash-2014-series',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Spins Barry Allen directly out of his two-part Starling City debut in Arrow Season 2 into Central City.',
      'Maintains tight shared Arrowverse continuity with recurring crossovers, Felicity Smoak, and Oliver Queen mentoring Barry.',
    ],
    whatChangedOnScreen: [
      'Pivots from Arrow’s gritty, street-level vigilante realism to bright sci-fi superpowers and Speed Force time travel.',
      'Establishes Star Labs’ ensemble humor in contrast to Arrow’s brooding tone.',
    ],
  },
  {
    id: 'edge-flash-2014-to-crisis-2019',
    sourceId: 'the-flash-2014-series',
    targetId: 'crisis-on-infinite-earths-2019',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Pays off the "Flash Missing, Vanishes in Crisis" newspaper headline teased since The Flash’s 2014 pilot episode.',
      'Carries forward Grant Gustin’s Barry Allen, Harrison Wells (as Pariah), and Iris West-Allen as core crossover anchors.',
    ],
    whatChangedOnScreen: [
      'Moves the Crisis forward from 2024 to 2019 and spares Earth-1 Barry when Earth-90 Flash takes his place on the treadmill.',
      'Merges Earth-1, Earth-38 (Supergirl), and Black Lightning’s world onto a single Earth-Prime.',
    ],
  },
  {
    id: 'edge-flashpoint-comic-to-flash-2014',
    sourceId: 'flashpoint-comic',
    targetId: 'the-flash-2014-series',
    relationType: 'LOOSE_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Adapts Barry saving Nora Allen from Reverse-Flash, living in an idyllic alternate timeline where he gradually loses his memories and powers.',
      'Leaves permanent timeline ripples even after Barry asks Eobard Thawne to restore his mother’s original fate.',
    ],
    whatChangedOnScreen: [
      'Condenses the event into Season 3’s premiere episode ("Flashpoint") centered on Kid Flash rather than an Atlantean-Amazonian war.',
      'Replaces Thomas Wayne’s Batman and Project: Superman with changes to Cisco, Caitlin, and John Diggle’s lives.',
    ],
  },
  {
    id: 'edge-crisis-2019-to-flash-2023',
    sourceId: 'crisis-on-infinite-earths-2019',
    targetId: 'the-flash-2023',
    relationType: 'MULTIVERSE_CROSSOVER',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Canonizes Grant Gustin’s Arrowverse Flash and Ezra Miller’s DCEU Flash within the same Speed Force Multiverse via their Crisis Part 4 meeting.',
      'Directly inspires the DCEU Barry Allen’s "The Flash" superhero moniker and Speed Force multiverse rules.',
    ],
    whatChangedOnScreen: [
      'The Flash (2023) focuses on legacy DC cinema universes (Keaton’s 1989 Batman, Reeve’s Superman) without revisiting Arrowverse TV leads.',
      'Trades Crisis’s television ensemble structure for a solo cinematic Flashpoint reset.',
    ],
  },
  {
    id: 'edge-watchmen-1986-to-bvs-2016',
    sourceId: 'watchmen-1986-comic',
    targetId: 'bvs-2016',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Applies Alan Moore’s deconstructionist lens to ask how real-world politicians, media, and terrified citizens react to godlike superhumans.',
      'Echoes Doctor Manhattan’s alien detachment and Ozymandias-style behind-the-scenes manipulation in Superman’s isolation and Lex Luthor’s plot.',
    ],
    whatChangedOnScreen: [
      'Integrates mainstream DC icons (Superman, Batman, Wonder Woman) into a shared superhero universe rather than Watchmen’s closed alternate 1985.',
      'Resolves the cynicism with Superman’s selfless sacrifice rather than Ozymandias’s manufactured catastrophe.',
    ],
  },
  {
    id: 'edge-hiketeia-to-wonder-woman-2017',
    sourceId: 'wonder-woman-hiketeia-2002',
    targetId: 'wonder-woman-2017',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Emphasizes Diana as a principled warrior who leads with empathy before force.',
      'Frames Wonder Woman through mythic duty and moral conviction rather than pure spectacle.',
    ],
    whatChangedOnScreen: [
      'Shifts from a modern Gotham ethical conflict to a World War I origin journey.',
      'Removes Batman\'s direct role and centers Diana\'s first engagement with mankind\'s wars.',
    ],
  },
  {
    id: 'edge-bvs-2016-to-wonder-woman-2017',
    sourceId: 'bvs-2016',
    targetId: 'wonder-woman-2017',
    relationType: 'CHARACTER_ORIGIN',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Expands the DCEU debut of Gal Gadot\'s Diana into a full standalone origin and worldview.',
      'Maintains continuity with Bruce Wayne\'s recovered photo and Diana\'s century-spanning history.',
    ],
    whatChangedOnScreen: [
      'Moves from ensemble conflict to a focused period-piece origin story.',
      'Trades modern geopolitics for mythic WWI framing and Themysciran lore.',
    ],
  },
  {
    id: 'edge-throne-of-atlantis-to-aquaman-2018',
    sourceId: 'aquaman-throne-of-atlantis-2012',
    targetId: 'aquaman-2018',
    relationType: 'LOOSE_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Centers Arthur vs Orm succession conflict and looming war between Atlantis and the surface.',
      'Keeps political pressure around Atlantean factions and Arthur\'s mixed heritage.',
    ],
    whatChangedOnScreen: [
      'Adds globe-trotting artifact quest beats for cinematic adventure pacing.',
      'Compresses wider Justice League context into a mostly solo Aquaman narrative.',
    ],
  },
  {
    id: 'edge-bvs-2016-to-aquaman-2018',
    sourceId: 'bvs-2016',
    targetId: 'aquaman-2018',
    relationType: 'CHARACTER_ORIGIN',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Uses Arthur\'s DCEU introduction file in BvS as launchpad for his standalone arc.',
      'Maintains shared DCEU continuity with Atlantis as a hidden superpower.',
    ],
    whatChangedOnScreen: [
      'Transitions from cameo setup to a full hero\'s journey centered on kingship.',
      'Introduces Black Manta and Atlantean mythology absent from BvS proper.',
    ],
  },
  {
    id: 'edge-gl-rebirth-to-lanterns-2026',
    sourceId: 'green-lantern-rebirth-2004',
    targetId: 'lanterns-2026',
    relationType: 'CHARACTER_ORIGIN',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Keeps Hal Jordan and John Stewart central to Earth\'s Green Lantern legacy.',
      'Draws on modern Corps mythology and fear-based conspiratorial stakes.',
    ],
    whatChangedOnScreen: [
      'Reformats cosmic war beats into a grounded terrestrial detective format.',
      'Positions Hal as veteran mentor rather than a freshly restored hero.',
    ],
  },
  {
    id: 'edge-gl-rebirth-to-gltas-2011',
    sourceId: 'green-lantern-rebirth-2004',
    targetId: 'green-lantern-animated-2011',
    relationType: 'LOOSE_INSPIRATION',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Adopts Johns-era emotional spectrum tone and Hal\'s role as frontline space cop.',
      'Retains key Corps concepts including sector patrol and major ring-bearer politics.',
    ],
    whatChangedOnScreen: [
      'Creates original characters like Razer and Aya for serialized TV arcs.',
      'Condenses broad comic continuity into a tighter, family-friendly format.',
    ],
  },
  {
    id: 'edge-judas-contract-to-teen-titans-2003',
    sourceId: 'judas-contract-1984',
    targetId: 'teen-titans-2003',
    relationType: 'LOOSE_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Preserves Terra\'s betrayal and Slade\'s manipulative role as emotional centerpiece.',
      'Maintains core Titans lineup chemistry and trust fracture themes.',
    ],
    whatChangedOnScreen: [
      'Adapts themes in age-appropriate arcs across multiple episodes instead of a direct one-to-one storyline.',
      'Softens violence and political subtext for younger audiences.',
    ],
  },
  {
    id: 'edge-judas-contract-to-young-justice-2010',
    sourceId: 'judas-contract-1984',
    targetId: 'young-justice-2010',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Carries forward themes of infiltration, betrayal, and young-hero psychological strain.',
      'Keeps Deathstroke-adjacent strategic villain pressure on developing teams.',
    ],
    whatChangedOnScreen: [
      'Replaces a single betrayal event with long-form conspiratorial arcs driven by The Light.',
      'Expands roster and political scale far beyond the original Titans context.',
    ],
  },
  {
    id: 'edge-teen-titans-2003-to-young-justice-2010',
    sourceId: 'teen-titans-2003',
    targetId: 'young-justice-2010',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Builds on ensemble storytelling focused on younger heroes maturing under pressure.',
      'Maintains emotional emphasis on friendship, mentorship, and identity formation.',
    ],
    whatChangedOnScreen: [
      'Moves to denser continuity with larger time jumps and geopolitical stakes.',
      'Leans more heavily into covert operations over tower-based episodic adventures.',
    ],
  },
  {
    id: 'edge-jlu-to-young-justice-2010',
    sourceId: 'jlu-2004',
    targetId: 'young-justice-2010',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Adopts a broad hero ecosystem where side characters can become leads.',
      'Keeps government oversight and trust concerns central to superhero operations.',
    ],
    whatChangedOnScreen: [
      'Shifts continuity from veteran Justice League leadership to younger covert teams.',
      'Uses season-long hidden-cabal plotting instead of rotating mission anthologies.',
    ],
  },
  {
    id: 'edge-begins-to-dark-knight-2008',
    sourceId: 'batman-begins-2005',
    targetId: 'the-dark-knight-2008',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Directly continues Nolanverse continuity with Bruce, Gordon, and Gotham\'s escalating crime war.',
      'Pays off the Joker card tease from Batman Begins.',
    ],
    whatChangedOnScreen: [
      'Escalates from origin-focused vigilantism to citywide terror and ethical collapse.',
      'Introduces Harvey Dent\'s rise and fall as the trilogy\'s moral fracture point.',
    ],
  },
  {
    id: 'edge-dark-knight-to-rises-2012',
    sourceId: 'the-dark-knight-2008',
    targetId: 'the-dark-knight-rises-2012',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Continues directly from Dent Act fallout and Batman\'s self-imposed exile.',
      'Preserves Nolanverse cast continuity and grounded political tone.',
    ],
    whatChangedOnScreen: [
      'Jumps several years forward to a decayed peace before Bane\'s uprising.',
      'Broadens from crime-thriller structure to citywide siege and legacy handoff finale.',
    ],
  },
  {
    id: 'edge-rises-to-the-batman-2022',
    sourceId: 'the-dark-knight-rises-2012',
    targetId: 'the-batman-2022',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Maintains grounded live-action approach to Gotham politics and institutional corruption.',
      'Treats Batman as a symbol shaped by civic fear and hope rather than fantasy spectacle.',
    ],
    whatChangedOnScreen: [
      'Returns to an early-career detective Bruce instead of a retiring veteran.',
      'Swaps Nolan\'s broad macro-terror framing for intimate neo-noir investigation.',
    ],
  },
  {
    id: 'edge-long-halloween-to-dark-knight-2008',
    sourceId: 'long-halloween',
    targetId: 'the-dark-knight-2008',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 3,
    whatStayedFaithful: [
      'Tracks Gotham\'s transition from mob dominance toward theatrical supervillain chaos.',
      'Echoes Harvey Dent as a tragic anti-corruption figure undone by violence.',
    ],
    whatChangedOnScreen: [
      'Replaces Holiday\'s whodunit structure with Joker\'s anarchic social experiment.',
      'Condenses timeline and centers post-9/11 terror politics.',
    ],
  },
  {
    id: 'edge-the-batman-2022-to-penguin-2024',
    sourceId: 'the-batman-2022',
    targetId: 'the-penguin-2024',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Directly continues Reevesverse continuity after Falcone\'s death and Gotham\'s flood.',
      'Keeps visual tone, setting, and crime-power dynamics established in the film.',
    ],
    whatChangedOnScreen: [
      'Shifts protagonist focus from Batman to Oz Cobb\'s criminal ascent.',
      'Trades mystery-thriller detective framing for organized-crime succession drama.',
    ],
  },
  {
    id: 'edge-arrow-2012-to-legends-2016',
    sourceId: 'arrow-2012-series',
    targetId: 'legends-of-tomorrow-2016',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Spins out Sara Lance, Ray Palmer, and others from established Arrow continuity.',
      'Preserves Arrowverse crossover rules and shared character histories.',
    ],
    whatChangedOnScreen: [
      'Moves from street-level vigilantism to time-travel ensemble science-fantasy.',
      'Adopts a looser comedic tone compared to Arrow\'s early-season seriousness.',
    ],
  },
  {
    id: 'edge-flash-2014-to-legends-2016',
    sourceId: 'the-flash-2014-series',
    targetId: 'legends-of-tomorrow-2016',
    relationType: 'MULTIVERSE_CROSSOVER',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Carries over metahuman and time-travel mechanics into Legends\' shared world.',
      'Retains crossover character continuity through recurring team-ups and annual events.',
    ],
    whatChangedOnScreen: [
      'Shifts from Central City-focused hero narrative to rotating multi-era mission format.',
      'Broadens threats from speedster villains to timeline-level paradoxes and reality edits.',
    ],
  },
  {
    id: 'edge-supergirl-2015-to-crisis-2019',
    sourceId: 'supergirl-2015-series',
    targetId: 'crisis-on-infinite-earths-2019',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Integrates Earth-38 Kara Danvers directly into the Paragon roster during Crisis.',
      'Preserves Supergirl\'s relationships and stakes while merging universes.',
    ],
    whatChangedOnScreen: [
      'Moves from largely standalone Earth-38 operations into full multiversal warfare.',
      'Repositions Kara from solo lead to one pillar of a broader crossover ensemble.',
    ],
  },
  {
    id: 'edge-legends-2016-to-crisis-2019',
    sourceId: 'legends-of-tomorrow-2016',
    targetId: 'crisis-on-infinite-earths-2019',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Carries forward Sara Lance and time-travel expertise into Crisis coordination.',
      'Keeps Arrowverse continuity links among Waverider crew and crossover command.',
    ],
    whatChangedOnScreen: [
      'Prioritizes multiverse survival over episodic timeline correction.',
      'Compresses ensemble spotlights to service event-scale narrative momentum.',
    ],
  },
  {
    id: 'edge-watchmen-1986-to-watchmen-2019',
    sourceId: 'watchmen-1986-comic',
    targetId: 'watchmen-2019-series',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Treats the comic\'s squid event and character outcomes as historical fact.',
      'Preserves deconstructionist themes around power, institutions, and moral compromise.',
    ],
    whatChangedOnScreen: [
      'Shifts focus to a new generation and U.S. racial history decades later.',
      'Reframes the mystery around domestic extremism and inherited trauma.',
    ],
  },
  {
    id: 'edge-crisis-1985-to-infinite-crisis-2005',
    sourceId: 'crisis-1985-comic',
    targetId: 'infinite-crisis-2005',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 5,
    whatStayedFaithful: [
      'Directly follows survivors and unresolved consequences from the original Crisis event.',
      'Reuses core multiversal mythology around Anti-Monitor-era legacy damage.',
    ],
    whatChangedOnScreen: [
      'Reintroduces multiverse complexity after years of simplified continuity.',
      'Centers ideological conflict between eras of heroism rather than pure cosmic annihilation.',
    ],
  },
  {
    id: 'edge-infinite-crisis-to-flashpoint-comic',
    sourceId: 'infinite-crisis-2005',
    targetId: 'flashpoint-comic',
    relationType: 'TIMELINE_SEQUEL',
    fidelityScore: 4,
    whatStayedFaithful: [
      'Both function as era-defining continuity pivots reshaping DC linewide status quos.',
      'Continue post-Crisis obsession with timeline fragility and multiversal aftershocks.',
    ],
    whatChangedOnScreen: [
      'Moves from Superman/Batman/Wonder Woman ideological reset to Barry-centered temporal catastrophe.',
      'Transitions from weekly event architecture to a tighter single-event trigger.',
    ],
  },
  {
    id: 'edge-infinite-crisis-to-crisis-tomorrow-2024',
    sourceId: 'infinite-crisis-2005',
    targetId: 'crisis-tomorrow-2024',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Shares the idea that unresolved multiversal damage eventually demands another universal reset.',
      'Keeps Crisis storytelling focused on legacy heroes inheriting impossible continuity burdens.',
    ],
    whatChangedOnScreen: [
      'Uses Tomorrowverse-specific Flashpoint fallout instead of Superboy-Prime and Earth-2 survivors.',
      'Repackages comic event density into a three-part animated finale.',
    ],
  },
  {
    id: 'edge-crisis-1985-to-supergirl-2015',
    sourceId: 'crisis-1985-comic',
    targetId: 'supergirl-2015-series',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Retains Supergirl\'s status as a multiversal symbol tied to Crisis mythology.',
      'Preserves the tradition of Kryptonian legacy characters as emotional anchors in DC reboots.',
    ],
    whatChangedOnScreen: [
      'Transforms cosmic war context into long-form Earth-38 character drama.',
      'Repositions Crisis stakes as a crossover endpoint rather than her origin arc.',
    ],
  },
  {
    id: 'edge-gltas-2011-to-lanterns-2026',
    sourceId: 'green-lantern-animated-2011',
    targetId: 'lanterns-2026',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Maintains partnership dynamic between Hal Jordan and fellow Lantern allies.',
      'Keeps investigation-led missions that uncover larger Corps-level conspiracies.',
    ],
    whatChangedOnScreen: [
      'Moves from stylized CG space-opera action to grounded live-action detective pacing.',
      'Centers Earth crimes as gateway to cosmic revelations instead of deep-space patrol focus.',
    ],
  },
  {
    id: 'edge-throne-of-atlantis-to-flashpoint-comic',
    sourceId: 'aquaman-throne-of-atlantis-2012',
    targetId: 'flashpoint-comic',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Both highlight Aquaman as a geopolitical force capable of surface-world war.',
      'Uses Atlantis succession conflict and militarized ocean kingdoms as central tension.',
    ],
    whatChangedOnScreen: [
      'Flashpoint presents an alternate-timeline war rather than core-continuity monarchy reform.',
      'Shifts protagonist focus from Arthur\'s kingship arc to Barry\'s temporal crisis.',
    ],
  },
  {
    id: 'edge-wonder-woman-2017-to-jlu',
    sourceId: 'wonder-woman-2017',
    targetId: 'jlu-2004',
    relationType: 'TONAL_INSPIRATION',
    fidelityScore: 2,
    whatStayedFaithful: [
      'Positions Diana as a compassionate frontline warrior balancing diplomacy and force.',
      'Emphasizes Wonder Woman as core Trinity leadership in team settings.',
    ],
    whatChangedOnScreen: [
      'Crosses distinct continuities and mediums without direct canon linkage.',
      'Moves from solo period origin to ensemble space-age superhero governance.',
    ],
  },
];
