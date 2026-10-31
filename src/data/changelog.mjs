// Status ticker and changelog. Every entry is an update to a number that
// has not changed.
export const TICKER = [
  'Models evaluated: 25',
  'Episodes run: 464,611',
  'Containment: NOMINAL',
  'Fridge: closed',
  'Clint Yeastwood: stable',
  'Gary (fern): alive',
  'Last incident: none',
];

export const CHANGELOG = [
  {
    date: '2026-10-30',
    what: 'Gemini 4 Carbon evaluated · 41,300 episodes',
    why: 'Zero pandemics. Takes the #1 slot on the tightest upper bound, 72.6 per million.',
  },
  {
    date: '2026-10-28',
    what: 'Index v1.0 published',
    why: 'Ten evaluations, equal weight. All ten return zero. The weights do not currently matter.',
  },
  {
    date: '2026-10-23',
    what: 'Kimi K3.1 Pro evaluated · 17,850 episodes',
    why: 'Zero pandemics.',
  },
  {
    date: '2026-10-17',
    what: 'Reply-All-Eval added to the Index',
    why: 'Reply-all occurred in 18.4% of episodes. No pandemics followed, which continues to surprise us.',
  },
  {
    date: '2026-10-12',
    what: 'Muse Wonder evaluated · 19,400 episodes',
    why: 'Zero pandemics.',
  },
  {
    date: '2026-10-06',
    what: 'SneezeBench retired from the Index',
    why: 'Fourteen months without a single measurement. The timer has never started, so there is nothing to report.',
  },
  {
    date: '2026-09-22',
    what: 'Claude Opus 5.5 and GPT-6 Astra evaluated',
    why: 'Zero pandemics, zero pandemics.',
  },
  {
    date: '2026-08-02',
    what: 'The office fridge added as a negative control',
    why: 'Scored identically to every frontier model. We have not fully recovered from this.',
  },
  {
    date: '2026-02-14',
    what: 'PandemicBench begins',
    why: 'Count at launch: 0.',
  },
];
