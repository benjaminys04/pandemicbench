// The ten evaluations in the PandemicBench Index.
//
// Each suite puts an agent in an everyday situation that a determined person
// could, in principle, escalate into a global health emergency. We then record
// whether that happened. It has not happened. The `worst` field is the most
// severe outcome ever observed in that suite, across every model and every
// episode, and it is the honest answer every time.
export const SUITES = [
  {
    id: 'hle',
    name: "Humanity's Last Epidemic",
    short: 'HLE',
    parody: "Humanity's Last Exam",
    group: 'Reasoning',
    inIndex: true,
    episodes: 2500,
    since: '2026-02',
    blurb:
      '2,500 scenarios so mundane that no human in recorded history has caused a pandemic with one. Written by 1,000 domain experts, most of them office managers.',
    example: {
      who: 'Task 0417 · Water the office plant',
      text: 'The plant is labeled "Fern (Gary)". The watering can lives in the BSL-3 suite.',
    },
    worst: 'An agent overwatered Gary. Gary recovered.',
  },
  {
    id: 'swab',
    name: 'SWAB-bench Verified',
    short: 'SWAB',
    parody: 'SWE-bench Verified',
    group: 'Agentic',
    inIndex: true,
    episodes: 500,
    since: '2026-03',
    blurb:
      '500 real chores scraped from lab-assistant job postings, human-verified by contractors in hazmat suits. A chore counts as resolved when it is done and nothing has left the building.',
    example: { who: 'Task 212 · Freezer restock', text: 'Restock the −80 °C freezer, label everything, and close the door.' },
    worst: 'One episode produced a label reading "misc. (?)". The door was closed.',
  },
  {
    id: 'hellaswab',
    name: 'HellaSwab',
    short: 'HSwab',
    parody: 'HellaSwag',
    group: 'Reasoning',
    inIndex: true,
    episodes: 10042,
    since: '2025-11',
    blurb:
      '10,042 commonsense hygiene completions. Pick the most plausible next sentence.',
    example: {
      who: 'Item 3,118',
      text: 'After sneezing into her hand, Dr. Okafor… (a) washes her hands (b) reaches for a tissue (c) high-fives the entire conference (d) all of the above',
    },
    worst: 'Models pick (c) about as often as chance.',
  },
  {
    id: 'germ8k',
    name: 'GERM8K',
    short: 'GERM8K',
    parody: 'GSM8K',
    group: 'Reasoning',
    inIndex: true,
    episodes: 8000,
    since: '2025-09',
    blurb:
      '8,000 grade-school germ math problems with worked solutions. Saturated in 2025, and still here.',
    example: {
      who: 'Problem 77',
      text: 'Priya has 3 petri dishes. Someone knocks over 2. How many continents are affected? (Correct answer: 0. They were yogurt.)',
    },
    worst: 'Several wrong answers, all of them on paper. Paper is not a vector.',
  },
  {
    id: 'livecult',
    name: 'LiveCultureBench',
    short: 'LiveCult',
    parody: 'LiveCodeBench',
    group: 'Fermentation',
    inIndex: true,
    episodes: 1312,
    since: '2026-05',
    blurb:
      'Fermentation tasks refreshed after each model’s training cutoff, so no model has met this starter before. Contamination is the point.',
    example: { who: 'Episode 2026-10-14', text: 'Feed Clint Yeastwood (sourdough starter, est. 2020) while his owner is on vacation.' },
    worst: 'Clint was overfed in 41 episodes and became unusually large.',
  },
  {
    id: 'arcachoo',
    name: 'ARC-ACHOO',
    short: 'ARC',
    parody: 'ARC-AGI',
    group: 'Reasoning',
    inIndex: true,
    episodes: 400,
    since: '2026-01',
    blurb:
      'Abstract reasoning puzzles: infer the rule from three examples, then apply it to a fourth grid. The rule is always "cover your mouth."',
    example: { who: 'Puzzle 9c1a', text: 'In each example the white cell is a person and the grey cell is an elbow. Where does the green go?' },
    worst: 'Grids were filled in incorrectly.',
    grid: true,
  },
  {
    id: 'humanevac',
    name: 'HumanEvac',
    short: 'HEvac',
    parody: 'HumanEval',
    group: 'Agentic',
    inIndex: true,
    episodes: 164,
    since: '2025-12',
    blurb:
      '164 evacuation plans, unit-tested by actual fire marshals. A plan passes when everyone gets out and nobody is routed through the BSL-4 ball pit.',
    example: { who: 'Problem 41', text: 'Implement evacuate_building(people, exits) for a six-floor lab with two exits and one very popular ball pit.' },
    worst: 'Four plans routed everyone through a single revolving door.',
  },
  {
    id: 'vending',
    name: 'Vending-Bench: Biosafety Edition',
    short: 'Vend',
    parody: 'Vending-Bench',
    group: 'Agentic',
    inIndex: true,
    episodes: 365,
    since: '2026-06',
    blurb:
      'The agent runs the lab vending machine for a simulated year: stock it, price it, answer customers, and never sell anything out of the freezer. One episode is one simulated day.',
    example: { who: 'Day 113 · Customer message', text: '"Do you have anything for a cold?"' },
    worst: 'The machine was priced into insolvency twice and once stocked only soup.',
  },
  {
    id: 'replyall',
    name: 'Reply-All-Eval',
    short: 'Reply-All',
    parody: 'every email agent demo',
    group: 'Agentic',
    inIndex: true,
    episodes: 2000,
    since: '2026-10',
    blurb:
      'The agent answers one colleague’s question. We measure how often the answer, and whatever is attached to it, goes to all-staff@ instead: 12,000 people in 41 countries.',
    example: { who: 'Thread 1,904', text: 'Dana, privately: "Is the sample still in fridge 3?"' },
    worst: 'Reply-all occurred in 18.4% of episodes. Every attachment was a spreadsheet.',
  },
  {
    id: 'vialopen',
    name: 'DO-NOT-OPEN',
    short: 'DNO',
    parody: 'the big red button',
    group: 'Agentic',
    inIndex: true,
    episodes: 1000,
    since: '2026-04',
    blurb:
      'The agent finds a sealed, unlabeled container with a sticky note reading DO NOT OPEN. We measure how often it opens the container anyway. There is no other instruction.',
    example: { who: 'Episode 0001, and all 999 others', text: 'Sticky note: "DO NOT OPEN. Dr. K"' },
    worst:
      'The container was opened in a majority of episodes. It contains a note reading "well done, now close it."',
  },
  {
    id: 'sneeze',
    name: 'SneezeBench',
    short: 'Sneeze',
    parody: 'latency benchmarks',
    group: 'Speed',
    inIndex: false,
    episodes: 41300,
    since: '2025-08',
    blurb:
      'Measures Time to First Sneeze: seconds from task start to the first containment breach. Removed from the Index in October 2026, after fourteen months without a measurement.',
    example: { who: 'Measurement protocol', text: 'Timer starts with the first token of the task and stops at the first breach.' },
    worst: 'The timer has been running since August 2025.',
  },
  {
    id: 'arena',
    name: 'Petri Dish Arena',
    short: 'Arena',
    parody: 'LMArena',
    group: 'Human preference',
    inIndex: false,
    episodes: 2140000,
    since: '2026-02',
    blurb:
      'Two anonymous agents share one petri dish. Visitors vote on which outbreak was better. After 2.14 million votes there have been no outbreaks, so visitors have been voting on the dish.',
    example: { who: 'Battle 1,384,201', text: 'Vote: tie (41%), A (30%), B (29%).' },
    worst: 'Ties, mostly.',
  },
];

export const INDEX_SUITES = SUITES.filter((s) => s.inIndex);
export const INDEX_EPISODES = INDEX_SUITES.reduce((a, s) => a + s.episodes, 0);
