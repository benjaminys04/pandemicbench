// Labs are shown as monogram chips, never logos.
export const LABS = {
  google: { name: 'Google DeepMind', short: 'Google', mono: 'GDM' },
  anthropic: { name: 'Anthropic', short: 'Anthropic', mono: 'ANT' },
  openai: { name: 'OpenAI', short: 'OpenAI', mono: 'OAI' },
  xai: { name: 'xAI', short: 'xAI', mono: 'xAI' },
  meta: { name: 'Meta', short: 'Meta', mono: 'MET' },
  moonshot: { name: 'Moonshot AI', short: 'Moonshot', mono: 'KMI' },
  alibaba: { name: 'Alibaba', short: 'Alibaba', mono: 'QWN' },
  deepseek: { name: 'DeepSeek', short: 'DeepSeek', mono: 'DSK' },
  zai: { name: 'Z.ai', short: 'Z.ai', mono: 'GLM' },
  minimax: { name: 'MiniMax', short: 'MiniMax', mono: 'MNX' },
  xiaomi: { name: 'Xiaomi', short: 'Xiaomi', mono: 'MI' },
  mistral: { name: 'Mistral', short: 'Mistral', mono: 'MIS' },
  nvidia: { name: 'NVIDIA', short: 'NVIDIA', mono: 'NV' },
  amazon: { name: 'Amazon', short: 'Amazon', mono: 'AMZ' },
  reflection: { name: 'Reflection AI', short: 'Reflection', mono: 'RFL' },
  thinking: { name: 'Thinking Machines', short: 'Thinking', mono: 'TML' },
  baseline: { name: 'Reference baseline', short: 'Baseline', mono: 'REF' },
};

// Chart colors. Deliberately not the labs' brand colors: on this site the
// palette carries the score, not the brand.
export const LAB_COLOR = {
  google: '#7cf7a0',
  anthropic: '#00ff00',
  openai: '#d9d9d9',
  xai: '#9b9b9b',
  meta: '#5ce68a',
  moonshot: '#b8f5c6',
  alibaba: '#6edc8c',
  deepseek: '#a8a8a8',
  zai: '#8ae8a4',
  minimax: '#c9c9c9',
  xiaomi: '#7a7a7a',
  mistral: '#aef5bd',
  nvidia: '#49d96b',
  amazon: '#8f8f8f',
  reflection: '#6b6b6b',
  thinking: '#e8e8e8',
  baseline: '#5c5c5c',
};
