// The PandemicBench mark: a virus whose spikes are a radial bar chart.
// Spike lengths rise clockwise from 12 o'clock, so it reads as both.
const SPIKES = [0.18, 0.3, 0.42, 0.53, 0.63, 0.72, 0.8, 0.88, 0.95];

function parts({ core = 4.6, stroke = 1.5, knob = 1.75, ring = 1.6 } = {}) {
  const c = 16;
  const reach = 16 - knob - 0.5 - core;
  const f = (v) => v.toFixed(2);
  const spikes = SPIKES.map((len, i) => {
    const a = (i / SPIKES.length) * Math.PI * 2 - Math.PI / 2;
    const r1 = core + 1.2 + reach * len;
    const x1 = c + Math.cos(a) * core, y1 = c + Math.sin(a) * core;
    const x2 = c + Math.cos(a) * r1, y2 = c + Math.sin(a) * r1;
    return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/><circle cx="${f(x2)}" cy="${f(y2)}" r="${f(knob)}" stroke="none"/>`;
  }).join('');
  return { c, core, stroke, ring, spikes };
}

const body = (color, p) =>
  `<g stroke="${color}" stroke-width="${p.stroke}" stroke-linecap="round" fill="${color}">${p.spikes}</g>` +
  `<circle cx="16" cy="16" r="${p.core}" fill="none" stroke="${color}" stroke-width="${p.ring}"/>` +
  `<circle cx="16" cy="16" r="${(p.core * 0.38).toFixed(2)}" fill="${color}"/>`;

// Inline SVG for the header and footer (inherits currentColor).
export function logoSvg({ size = 22, label = 'PandemicBench' } = {}) {
  return `<svg class="logo-mark" viewBox="0 0 32 32" width="${size}" height="${size}" role="img" aria-label="${label}">${body('currentColor', parts())}</svg>`;
}

// Standalone favicon: green mark on a black rounded square, chunkier for 16 px.
export function faviconSvg() {
  const p = parts({ core: 5, stroke: 2.1, knob: 2.3, ring: 2.2 });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#0a0a0a"/><g transform="translate(2.2 2.2) scale(0.8625)">${body('#00ff00', p)}</g></svg>`;
}

// Large mark for social cards (no background).
export function markSvg(color = '#00ff00', size = 120) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}">${body(color, parts())}</svg>`;
}
