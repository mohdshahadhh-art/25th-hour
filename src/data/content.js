export const CONCEPT_STEPS = [
  {
    number: '01',
    marker: '24:00 · THE PAUSE',
    title: 'The 24-hour world suspends',
    description:
      'At your chosen threshold, the momentum of ordinary clocks softens. Messages, meetings, and external urgency remain politely paused on the other side.',
    detail: 'Zero notifications. Zero guilt.',
  },
  {
    number: '02',
    marker: '60 MIN · THE POCKET',
    title: 'An unhurried hour unfolds',
    description:
      'Step into sixty private minutes engineered solely for your mind and rhythm—whether that means deep studio flow, a slow dinner, or uninterrupted sleep.',
    detail: 'Pure, sovereign time.',
  },
  {
    number: '03',
    marker: '00:00 · THE RETURN',
    title: 'Rejoin tomorrow ahead',
    description:
      'When your 25th hour closes, the standard day resumes exactly where it left off. Only you have changed—rested, inspired, and 60 minutes richer.',
    detail: '+365 hours reclaimed per year.',
  },
];

export const TIMEFRAMES = [
  { id: 'month', label: '30 Days', days: 30, unitLabel: '1 Month' },
  { id: 'year', label: '1 Year', days: 365, unitLabel: '1 Year' },
  { id: 'fiveYears', label: '5 Years', days: 1825, unitLabel: '5 Years' },
];

export const PILLARS = [
  {
    id: 'craft',
    name: 'Deep Craft',
    tagline: 'Work without the noise',
    headline: 'Build what never fits inside a 9-to-5.',
    description:
      'One distraction-free hour before anyone else is awake—or after the last Slack ping fades—turns scattered ambition into finished, meaningful work.',
    ritualPrompt: 'Write the book, ship the prototype, master the craft.',
    accentQuote: '“Sixty silent minutes beat four fragmented afternoon hours.”',
    milestones: {
      month: '4 deep-focus prototypes or 30,000 words drafted',
      year: '1 complete book, album, or flagship product shipped',
      fiveYears: '5 mastery-level bodies of work completed calmly',
    },
  },
  {
    id: 'rest',
    name: 'Unrushed Rest',
    tagline: 'Breathe & restore',
    headline: 'Sleep without borrowing from tomorrow.',
    description:
      'Reclaim the deep recovery modern schedules steal. Lie awake reading by lamplight, stretch, meditate, or simply sleep an extra hour with zero alarm anxiety.',
    ritualPrompt: 'Slow mornings, unhurried tea, full eight-hour sleep.',
    accentQuote: '“Rest stops feeling like a luxury when time finally slows down.”',
    milestones: {
      month: '30 mornings waking without rushing out the door',
      year: '15.2 extra full days of calm nervous-system recovery',
      fiveYears: '76+ days of deep, restorative stillness banked',
    },
  },
  {
    id: 'family',
    name: 'Present Love',
    tagline: 'Be truly there',
    headline: 'Dinners where nobody checks the clock.',
    description:
      'Stop giving the people you love only the exhausted leftovers of your day. Spend an unscheduled hour around the table, on the phone with parents, or reading bedtime stories.',
    ritualPrompt: 'Long walks, shared meals, undivided presence.',
    accentQuote: '“Children spell love T-I-M-E—especially when you are not watching the watch.”',
    milestones: {
      month: '30 unhurried conversations with the people who matter',
      year: '365 screen-free evenings & bedside stories never missed',
      fiveYears: '1,825 shared memories that busyness would have erased',
    },
  },
  {
    id: 'dreams',
    name: 'Forgotten Dreams',
    tagline: 'Start what you shelved',
    headline: 'Dust off the passion you parked years ago.',
    description:
      'The cello in the corner, the watercolor kit, learning Japanese, stargazing on the roof—The 25th Hour gives your “someday” a permanent daily address.',
    ritualPrompt: 'Paint, compose, train, explore without monetizing it.',
    accentQuote: '“You never lacked talent. You only lacked a quiet hour.”',
    milestones: {
      month: '12 sketches, songs, or language lessons unlocked',
      year: 'Conversational fluency or 50+ finished creative pieces',
      fiveYears: 'A second creative life lived alongside your first',
    },
  },
];

export const PLACEMENTS = [
  {
    id: 'dawn',
    slotHour: 5,
    timeLabel: '05:00 → 05:60',
    title: 'Golden Dawn',
    subtitle: 'Before the world wakes',
    description:
      'Inserted right before sunrise. Enjoy crisp coffee, journaling, or deep study while the rest of the city is still asleep.',
    mood: 'Quiet clarity · First light',
  },
  {
    id: 'midday',
    slotHour: 13,
    timeLabel: '13:00 → 13:60',
    title: 'Midday Sanctuary',
    subtitle: 'A calm seam in the afternoon',
    description:
      'Slip out between morning momentum and afternoon demands for a real lunch, a walk in the park, or an unhurried reset.',
    mood: 'Warm sun · Deep exhale',
  },
  {
    id: 'twilight',
    slotHour: 19,
    timeLabel: '19:00 → 19:60',
    title: 'Twilight Unwind',
    subtitle: 'Bridge work and home',
    description:
      'Decompress completely before stepping into your evening—so work stress never follows you to the dinner table.',
    mood: 'Amber dusk · Soft transition',
  },
  {
    id: 'velvet',
    slotHour: 24,
    timeLabel: '24:00 → 25:00',
    title: 'The Velvet Hour',
    subtitle: 'Between midnight & tomorrow',
    description:
      'Our signature placement. When ordinary clocks turn to 00:00, yours keeps glowing into a private celestial midnight.',
    mood: 'Midnight indigo · Starlight stillness',
  },
];

export const VIGNETTES = [
  {
    name: 'Elena V.',
    role: 'Cardiothoracic Resident · Hour 24:00',
    quote:
      'For six years my watercolor pencils sat unopened in a drawer. During my Velvet Hour, I painted 42 portraits of places I had never visited—before sleep, without stealing a minute from rounds.',
    tag: 'Forgotten Dreams',
  },
  {
    name: 'Arjun & Meera',
    role: 'Founders & Parents · Hour 19:00',
    quote:
      'We placed our 25th hour right before dinner. No phones, no pitch decks. Just sixty unhurried minutes to cook together and actually hear about our daughter’s day.',
    tag: 'Present Love',
  },
  {
    name: 'Kenji T.',
    role: 'Architectural Designer · Hour 05:00',
    quote:
      'I used to wake up already behind. Now I begin every day with a silent dawn hour on my balcony—reading philosophy while the city stays paused.',
    tag: 'Unrushed Rest',
  },
];

export const FAQS = [
  {
    question: 'Wait—how does The 25th Hour actually fit into a 24-hour day?',
    answer:
      'Think of it as a private pocket folded between standard minutes. While your 25th hour runs, external schedules, deliveries, and notifications wait seamlessly at the threshold—rejoining in perfect sync the instant your sixty minutes conclude.',
  },
  {
    question: 'Can I change when my extra hour happens each week?',
    answer:
      'Yes. Take Golden Dawn on weekdays for deep studio craft, and move your 25th hour to Twilight or Midnight on weekends for long dinners and unhurried rest.',
  },
  {
    question: 'What does 1 extra hour really add up to?',
    answer:
      'Sixty minutes a day equals 30 hours a month and 365 hours a year—over 15 full 24-hour days gifted back to your life every single year.',
  },
];
