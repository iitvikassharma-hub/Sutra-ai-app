export interface AcademyModule {
  id: string;
  index: string;
  system: 'Lal Kitab' | 'Bhrigu Nandi Nadi' | 'Numerology' | 'Pattern Psychology';
  readTime: string;
  title: string;
  subtitle: string;
  overview: string;
  keyPrinciples: { heading: string; explanation: string }[];
  practicalExample: string;
  reflectionPrompt: string;
}

export const ACADEMY_MODULES: AcademyModule[] = [
  {
    id: 'lal-kitab-foundations',
    index: '01',
    system: 'Lal Kitab',
    readTime: '6 min read',
    title: 'Lal Kitab Houses as Psychological Blueprints',
    subtitle: 'Understanding the fixed 12-house Kalapurusha framework without superstition.',
    overview:
      'Originating in northern India in the 19th–20th centuries, Lal Kitab treats the 12 astrological houses (Bhavas) as permanent domains of human psychology and daily conduct. Rather than focusing on fatalistic destiny, Lal Kitab observes how planetary energies behave inside each room of your life—and how conscious shifts in daily habits restore equilibrium.',
    keyPrinciples: [
      {
        heading: 'Pakka Ghar (Permanent Residences)',
        explanation:
          'Every planet has a natural home where its energy feels grounded—such as Jupiter in House 2, 5, 9, and 11, or Moon in House 4. When planets sit in unfamiliar houses, they express tension until given a healthy behavioral outlet.',
      },
      {
        heading: 'Sleeping & Awakened Houses',
        explanation:
          'An unoccupied house is not "empty" or unfortunate; it simply rests until activated by an annual Varshaphal cycle or a deliberate personal habit.',
      },
      {
        heading: 'Upaya as Symbolic Rewiring',
        explanation:
          'Authentic Lal Kitab remedies are simple, inexpensive symbolic actions—charity, mindful speech, care for nature, or disciplined routines—that interrupt unconscious behavioral loops.',
      },
    ],
    practicalExample:
      'When Saturn and Moon share intense focus around House 4 (Home & Emotional Base), a person may carry silent responsibility for family harmony. A grounded Lal Kitab balance action focuses on creating a quiet, clutter-free sanctuary and expressing needs openly rather than internalizing tension.',
    reflectionPrompt:
      'Which area of your life feels like you are constantly "over-working" to keep balanced, and what one gentle daily ritual could soften that pressure?',
  },
  {
    id: 'bhrigu-nandi-chains',
    index: '02',
    system: 'Bhrigu Nandi Nadi',
    readTime: '7 min read',
    title: 'Bhrigu Nandi Nadi Planetary Chains & Trines',
    subtitle: 'Reading directional momentum through East, South, West, and North trines.',
    overview:
      'Bhrigu Nandi Nadi (BNN) is a streamlined South Indian predictive and pattern-reading tradition attributed to Sage Bhrigu. Instead of complex house cusps, BNN reads planets in direct conversation across the four directional trines—grouping planets by sign element and ascending degree to reveal life narratives.',
    keyPrinciples: [
      {
        heading: 'Jupiter (Jeeva) & Saturn (Karma) Anchors',
        explanation:
          'In BNN, Jupiter represents the living individual (Jeeva) and inner wisdom, while Saturn represents vocation and sustained action (Karma). Reading the planets linked to Jupiter and Saturn reveals both inner motivation and career evolution.',
      },
      {
        heading: 'The Four Directional Axes',
        explanation:
          'East (1-5-9 Dharma) maps purpose; South (2-6-10 Artha) maps craft and resources; West (3-7-11 Kama) maps dialogue and partnerships; North (4-8-12 Moksha) maps emotional depth and inner transformation.',
      },
      {
        heading: 'Degree-Order Sequencing',
        explanation:
          'Planets in the same directional trine act like chapters in a story ordered by degree—showing what awakens first in your life and what matures later.',
      },
    ],
    practicalExample:
      'A Jupiter → Mercury → Venus directional chain in the West Trine often describes someone who grows through intellectual dialogue, creative collaboration, and harmonious partnerships—thriving once they stop isolating their ideas.',
    reflectionPrompt:
      'When you look back at your major turning points, were they catalyzed primarily by purpose (East), work (South), relationships (West), or inner reflection (North)?',
  },
  {
    id: 'loshu-grid-balance',
    index: '03',
    system: 'Numerology',
    readTime: '5 min read',
    title: 'The Lo Shu Grid: Missing & Repeated Energies',
    subtitle: 'Decoding your 3×3 mental, emotional, and practical energy planes.',
    overview:
      'The ancient Lo Shu magic square arranges digits 1 through 9 into three horizontal and three vertical planes where every row, column, and diagonal sums to 15. Mapping your birth date, Driver (Mulank), and Conductor (Bhagyank) reveals which cognitive and emotional strengths come naturally and which qualities invite conscious cultivation.',
    keyPrinciples: [
      {
        heading: 'Missing Numbers Are Invitations, Not Flaws',
        explanation:
          'A missing number simply means a skill is learned consciously over time rather than inherited on autopilot—for instance, a missing 4 invites building gentle structure and planning tools.',
      },
      {
        heading: 'Repeated Energies Amplify Focus',
        explanation:
          'When a number appears two or three times, its archetype runs high—such as multiple 2s amplifying empathy and intuition, which shine brightest when paired with healthy boundaries.',
      },
      {
        heading: 'Arrow Planes',
        explanation:
          'Completed lines like 9-5-1 (Will Plane) or 4-5-6 (Golden Execution Line) highlight natural leverage points you can lean on during uncertain transitions.',
      },
    ],
    practicalExample:
      'Someone with a strong Mental Plane (4-9-2) and an open Practical Plane (missing 6 or 8) often generates brilliant ideas quickly yet feels drained by administrative execution—solving this through structured weekly systems rather than self-criticism.',
    reflectionPrompt:
      'Looking at your Lo Shu Grid, which missing number represents a habit you have quietly been learning to master in adulthood?',
  },
  {
    id: 'chaldean-vs-pythagorean',
    index: '04',
    system: 'Numerology',
    readTime: '5 min read',
    title: 'Chaldean vs. Pythagorean Name Intelligence',
    subtitle: 'Comparing vibrational resonance with psychological archetypes.',
    overview:
      'Classical numerology draws on two complementary name frameworks. The Chaldean system (rooted in ancient Babylon) assigns numbers 1–8 based on phonetic vibration and emphasizes compound numbers, while the Pythagorean system (1–9) separates inner desire (Soul Urge from vowels) from outward expression (Personality from consonants).',
    keyPrinciples: [
      {
        heading: 'Chaldean Compound Signatures',
        explanation:
          'Rather than immediately collapsing a name to a single digit, Chaldean numerology examines the two-digit compound number to see the nuanced tension between inner intention and outward manifestation.',
      },
      {
        heading: 'Pythagorean Inner vs. Outer Alignment',
        explanation:
          'Comparing your Soul Urge (vowels) with your Personality number (consonants) shows whether how others experience you matches what genuinely fulfills you inside.',
      },
    ],
    practicalExample:
      'A Soul Urge of 7 (craving quiet depth) paired with a Personality of 3 (expressive and social) explains why someone can light up a room effortlessly yet urgently needs solitude afterward to recharge.',
    reflectionPrompt:
      'Where in your life do people perceive you as confident or effortless, while inwardly you are craving a slower, deeper rhythm?',
  },
  {
    id: 'planetary-cycles-timing',
    index: '05',
    system: 'Bhrigu Nandi Nadi',
    readTime: '6 min read',
    title: 'Timing Without Fear: Jupiter 12-Year & Personal Year Cycles',
    subtitle: 'Working with seasons of expansion, consolidation, and release.',
    overview:
      'Ancient systems never viewed time as uniform. Just as agriculture honors sowing, tending, harvesting, and resting, Bhrigu Nandi Nadi tracks Jupiter’s 12-year progression and Saturn’s 30-year structural cycle alongside Numerology’s 9-year Personal Year arc to identify the right season for each kind of effort.',
    keyPrinciples: [
      {
        heading: 'Expansion Years vs. Distillation Years',
        explanation:
          'Personal Years 1, 3, 5, and 8 favor visible action and outward momentum, while Personal Years 2, 4, 7, and 9 reward patience, craft refinement, inner clarity, and thoughtful completion.',
      },
      {
        heading: 'Varshaphal Annual House Focus',
        explanation:
          'In Lal Kitab, each birthday shifts emphasis to a fresh house theme—helping you channel attention where the current year actually yields traction.',
      },
    ],
    practicalExample:
      'Feeling frustrated by slow external results during a Personal Year 7 often dissolves once you recognize it as a research and refinement season laying the groundwork for a high-traction Personal Year 8.',
    reflectionPrompt:
      'If your current year were an agricultural season—sowing, weeding, harvesting, or resting—how would you adjust your expectations of yourself?',
  },
  {
    id: 'karmic-pattern-rewiring',
    index: '06',
    system: 'Pattern Psychology',
    readTime: '6 min read',
    title: 'From Karmic Loops to Conscious Agency',
    subtitle: 'Why awareness transforms ancient patterns into modern clarity.',
    overview:
      'Across both Lal Kitab and Bhrigu Nandi Nadi, "karma" is not punishment—it is momentum: repeated emotional reactions, relational defaults, and unspoken assumptions carried forward until consciously observed. When AI pattern synthesis mirrors these loops clearly, you regain choice.',
    keyPrinciples: [
      {
        heading: 'Tendency Is Not Destiny',
        explanation:
          'A chart maps weather patterns, not fixed sentences. Knowing it may rain lets you carry an umbrella or adjust your route with poise.',
      },
      {
        heading: 'Small Daily Shifts Outperform Grand Gestures',
        explanation:
          'Both behavioral psychology and Lal Kitab agree: consistent 10-minute grounding practices rewire deep emotional habits far more reliably than sporadic dramatic changes.',
      },
    ],
    practicalExample:
      'Noticing a recurring habit of over-committing at work during Saturn pressure phases enables a concrete behavioral remedy: pausing 24 hours before saying yes to any new obligation.',
    reflectionPrompt:
      'What single recurring life pattern feels ready to shift from unconscious reaction to conscious choice this month?',
  },
];
