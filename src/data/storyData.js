export const HOURS_24 = [
  { index: 0, label: 'Sleep', category: 'sleep', time: '00:00' },
  { index: 1, label: 'Sleep', category: 'sleep', time: '01:00' },
  { index: 2, label: 'Sleep', category: 'sleep', time: '02:00' },
  { index: 3, label: 'Sleep', category: 'sleep', time: '03:00' },
  { index: 4, label: 'Sleep', category: 'sleep', time: '04:00' },
  { index: 5, label: 'Sleep', category: 'sleep', time: '05:00' },
  { index: 6, label: 'Sleep', category: 'sleep', time: '06:00' },
  { index: 7, label: 'Wake & Prep', category: 'chores', time: '07:00' },
  { index: 8, label: 'Commute', category: 'commute', time: '08:00' },
  { index: 9, label: 'Work', category: 'work', time: '09:00' },
  { index: 10, label: 'Work', category: 'work', time: '10:00' },
  { index: 11, label: 'Work', category: 'work', time: '11:00' },
  { index: 12, label: 'Meals', category: 'meals', time: '12:00' },
  { index: 13, label: 'Work', category: 'work', time: '13:00' },
  { index: 14, label: 'Work', category: 'work', time: '14:00' },
  { index: 15, label: 'Work', category: 'work', time: '15:00' },
  { index: 16, label: 'Work', category: 'work', time: '16:00' },
  { index: 17, label: 'Work', category: 'work', time: '17:00' },
  { index: 18, label: 'Commute', category: 'commute', time: '18:00' },
  { index: 19, label: 'Chores', category: 'chores', time: '19:00' },
  { index: 20, label: 'Meals', category: 'meals', time: '20:00' },
  { index: 21, label: 'Screens', category: 'screens', time: '21:00' },
  { index: 22, label: 'Screens', category: 'screens', time: '22:00' },
  { index: 23, label: 'Screens', category: 'screens', time: '23:00' },
]

export const SQUEEZE_GROUPS = [
  {
    id: 'sleep',
    label: 'Sleep',
    hours: '7 hrs',
    note: 'Seven hours just to keep the engine running.',
  },
  {
    id: 'work',
    label: 'Work',
    hours: '8 hrs',
    note: 'Eight hours traded before you look up.',
  },
  {
    id: 'commute',
    label: 'Commute',
    hours: '2 hrs',
    note: 'Two hours suspended between places.',
  },
  {
    id: 'chores',
    label: 'Chores & Meals',
    hours: '4 hrs',
    note: 'Errands, dishes, groceries, and dinner.',
  },
  {
    id: 'screens',
    label: 'Screens',
    hours: '3 hrs',
    note: 'The quiet drift at the end of the night.',
  },
]

export const HOUR_CHOICES = [
  {
    id: 'call',
    title: 'Call someone you miss',
    plateLabel: 'Call home',
    example:
      'Sixty unhurried minutes with your grandfather on the porch—long enough to hear the story you have never asked for.',
    tag: 'Connection',
  },
  {
    id: 'learn',
    title: 'Learn something',
    plateLabel: 'Learn',
    example:
      'One piano etude, twenty pages of a language, or a single craft practiced every night until your hands remember.',
    tag: 'Craft',
  },
  {
    id: 'move',
    title: 'Move your body',
    plateLabel: 'Move',
    example:
      'A slow five-mile run before the streetlamps click off, with nowhere you are late to be afterward.',
    tag: 'Vitality',
  },
  {
    id: 'create',
    title: 'Create',
    plateLabel: 'Create',
    example:
      'Open the notebook, set up the darkroom, or build the small strange thing you have been sketching in margins.',
    tag: 'Studio',
  },
  {
    id: 'rest',
    title: 'Rest',
    plateLabel: 'Rest',
    example:
      'Sit by a window with tea and a paper book while the world is paused, answering to nobody for sixty minutes.',
    tag: 'Stillness',
  },
]

export const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Choose when it opens',
    body: 'Anchor your 25th hour at dawn before the noise starts, or at midnight after the city settles.',
  },
  {
    number: '02',
    title: 'The world pauses cleanly',
    body: 'Notifications, clocks, and obligations hold still for sixty calibrated minutes while your hour runs.',
  },
  {
    number: '03',
    title: 'Return right on time',
    body: 'When the brass ring clicks shut, you step back into the exact second you left—rested, finished, whole.',
  },
]
