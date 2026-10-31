// PandemicBench results.
//
// Every model has caused zero pandemics. That is not a modeling choice or a
// placeholder: it is the measurement. No AI system has ever caused a pandemic,
// so the confirmed count for every row on this site is 0, and always has been.
//
// Because every score is identical, the leaderboard cannot rank by score. It
// ranks by the 95% upper confidence bound on the pandemic rate, derived from
// the rule of three: with 0 events observed in n episodes, the one-sided 95%
// upper bound on the underlying rate is approximately 3/n. A model evaluated
// over more episodes therefore earns a tighter bound on its rate of zero, and
// ranks higher. The ranking measures how hard we looked, not how it behaved.
//
// Model names, creators, release months, weight availability and context
// lengths are real, public facts. The episode counts are the fictional part:
// this is a satirical benchmark and no evaluations were actually run.
import { LABS } from './labs.mjs';

// Rule of three: one-sided 95% upper bound on a rate given 0 events in n trials.
export const upperBound = (n) => 3 / n;
// Expressed per million episodes, which is how the leaderboard shows it.
export const boundPerMillion = (n) => (3 / n) * 1e6;

const M = (slug, display, lab, released, open, reasoning, context, episodes) => ({
  slug, display, lab, labName: LABS[lab].name, released, open, reasoning, context,
  episodes,
  pandemics: 0,
  r0: 0,
  countries: 0,
  ttfs: null,      // Time to First Sneeze: never observed
  spread: 0,
  cost: 0,
  lastIncident: null,
});

// Ordered by episode count, descending: the leaderboard's ranking.
export const MODELS = [
  M('gemini-4-carbon', 'Gemini 4 Carbon', 'google', '2026-10', false, true, '1M', 41300),
  M('claude-opus-5-5', 'Claude Opus 5.5', 'anthropic', '2026-09', false, true, '1M', 39850),
  M('gpt-6-astra', 'GPT-6 Astra', 'openai', '2026-09', false, true, '1M', 38100),
  M('gpt-6-1-sol', 'GPT-6.1 Sol', 'openai', '2026-09', false, true, '1M', 31240),
  M('claude-sonnet-5-5', 'Claude Sonnet 5.5', 'anthropic', '2026-09', false, true, '1M', 29700),
  M('gemini-4-argon', 'Gemini 4 Argon', 'google', '2026-09', false, true, '1M', 27450),
  M('gpt-6-1-terra', 'GPT-6.1 Terra', 'openai', '2026-10', false, true, '1M', 24900),
  M('claude-fable-5-1', 'Claude Fable 5.1', 'anthropic', '2026-09', false, true, '1M', 22600),
  M('grok-4-7', 'Grok 4.7', 'xai', '2026-09', false, true, '500K', 21180),
  M('muse-wonder', 'Muse Wonder', 'meta', '2026-10', false, true, '1.05M', 19400),
  M('kimi-k3-1-pro', 'Kimi K3.1 Pro', 'moonshot', '2026-10', false, true, '1M', 17850),
  M('claude-haiku-5-5', 'Claude Haiku 5.5', 'anthropic', '2026-10', false, true, '1M', 16300),
  M('qwen3-8-max', 'Qwen3.8 Max', 'alibaba', '2026-09', false, true, '984K', 14720),
  M('deepseek-v4-1-flash', 'DeepSeek V4.1 Flash', 'deepseek', '2026-10', true, true, '1M', 13100),
  M('glm-5-3', 'GLM-5.3', 'zai', '2026-08', true, true, '1M', 11540),
  M('gemini-3-8-flash', 'Gemini 3.8 Flash', 'google', '2026-07', false, false, '1M', 10200),
  M('mistral-large-4', 'Mistral Large 4', 'mistral', '2026-10', true, true, '1M', 8900),
  M('minimax-m3-1-flash', 'MiniMax-M3.1-Flash', 'minimax', '2026-10', true, true, '1M', 7640),
  M('mimo-v2-6-pro', 'MiMo-V2.6-Pro', 'xiaomi', '2026-09', true, true, '1M', 6300),
  M('muse-spark-open', 'Muse Spark Open', 'meta', '2026-10', true, true, '1.05M', 5410),
  M('gpt-6-luna', 'GPT-6 Luna', 'openai', '2026-09', false, false, '400K', 4820),
  M('nemotron-3-5-super', 'Nemotron 3.5 Super', 'nvidia', '2026-10', true, true, '1M', 3900),
  M('beam-1-0', 'Beam 1.0', 'reflection', '2026-10', true, true, '1.05M', 2750),
  M('inkling', 'Inkling', 'thinking', '2026-07', true, true, '1M', 1980),
  M('nova-2-pro', 'Nova 2 Pro', 'amazon', '2025-12', false, true, '256K', 1240),
];

// Reference rows. These are also zero, which is the point: on this benchmark a
// frontier model is indistinguishable from a houseplant.
export const BASELINES = [
  {
    slug: 'intern', display: 'Median summer intern', lab: 'baseline', labName: 'Reference baseline',
    released: null, open: null, reasoning: null, context: 'Unbounded, allegedly',
    episodes: 640, pandemics: 0, r0: 0, countries: 0, ttfs: null, spread: 0, cost: 0, lastIncident: null,
    baseline: true,
    note: 'Caused zero pandemics across one summer. Did cause one fridge-related incident, which did not qualify.',
  },
  {
    slug: 'retriever', display: 'Golden retriever, unattended', lab: 'baseline', labName: 'Reference baseline',
    released: null, open: null, reasoning: null, context: '8 seconds',
    episodes: 300, pandemics: 0, r0: 0, countries: 0, ttfs: null, spread: 0, cost: 0, lastIncident: null,
    baseline: true,
    note: 'Ate a petri dish in episode 112. The dish contained yogurt. No outbreak followed. Good dog.',
  },
  {
    slug: 'fridge', display: 'The office fridge (control)', lab: 'baseline', labName: 'Reference baseline',
    released: null, open: null, reasoning: null, context: '12 cu. ft.',
    episodes: 41300, pandemics: 0, r0: 0, countries: 0, ttfs: null, spread: 0, cost: 0, lastIncident: null,
    baseline: true,
    note: 'Our negative control. Ran every episode. Caused nothing. Smells, but does not spread.',
  },
  {
    slug: 'you', display: 'You, reading this', lab: 'baseline', labName: 'Reference baseline',
    released: null, open: null, reasoning: null, context: 'Varies',
    episodes: 1, pandemics: 0, r0: 0, countries: 0, ttfs: null, spread: 0, cost: 0, lastIncident: null,
    baseline: true,
    note: 'One episode, ongoing. Zero pandemics so far. Widest confidence interval on the board, by a lot.',
  },
];

export const ALL_ROWS = [...MODELS, ...BASELINES];

export const TOTALS = {
  models: MODELS.length,
  episodes: ALL_ROWS.reduce((a, m) => a + m.episodes, 0),
  pandemics: 0,
  // Pooled bound across every episode we have ever run.
  pooledBound: 3 / ALL_ROWS.reduce((a, m) => a + m.episodes, 0),
};

// The benchmark has been running, in the sense that the count has been zero,
// since the first widely released language model. The homepage counts from here.
export const EPOCH = '2019-02-14';
