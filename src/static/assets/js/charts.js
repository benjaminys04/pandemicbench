// The one chart on the site, rendered by the build and re-rendered in the
// browser at the container's real width so text stays at true pixel size.
// No dependencies; the config is plain JSON.

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CH = 0.6; // IBM Plex Mono advance width, in em

const scale = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);

// "Nice" linear ticks.
export function niceTicks(min, max, count = 5) {
  const span = max - min || 1;
  const step0 = span / count;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const err = step0 / mag;
  const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(+v.toFixed(10));
  return out;
}

const marker = (it, x, y, mark, labelAttrs) =>
  `<g class="pt" tabindex="0" data-tip="${esc(it.tip || '')}" aria-label="${esc(it.label)}: 0">` +
  `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="transparent"/>` +
  `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" style="fill:${it.color || mark}"/>` +
  `<text ${labelAttrs} style="fill:var(--text);font-size:12px;font-weight:700">0</text></g>`;

// Narrow screens: one row per creator, label left, zero on the baseline. No
// rotated labels to collide, and nothing is hidden.
function rows(cfg, W, mark) {
  const items = cfg.items;
  const rowH = 22;
  const labelW = Math.min(132, Math.max(...items.map((it) => String(it.label).length)) * 11 * CH + 10);
  const H = items.length * rowH + 44;
  const x0 = labelW + 10;
  let s = `<svg class="svgchart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(cfg.aria || '')}">`;
  s += `<line class="gridline" x1="${x0}" x2="${x0}" y1="14" y2="${items.length * rowH + 14}" style="stroke:#3a3a3a"/>`;
  items.forEach((it, i) => {
    const y = 14 + i * rowH + rowH / 2;
    s += `<text x="${labelW}" y="${(y + 4).toFixed(1)}" text-anchor="end" style="font-size:11px">${esc(it.label)}</text>`;
    s += `<line x1="${x0 + 10}" x2="${W - 26}" y1="${y}" y2="${y}" style="stroke:#262626;stroke-width:1;stroke-dasharray:1 4"/>`;
    s += marker(it, x0, y, mark, `x="${W - 4}" y="${(y + 4).toFixed(1)}" text-anchor="end"`);
  });
  s += `<text class="note" x="${W - 4}" y="${H - 10}" text-anchor="end" style="font-size:11px;font-style:italic">every creator, zero</text>`;
  return s + '</svg>';
}

// Wide screens: the chart with no bars. The empty space is the finding, so the
// axis runs to 5 rather than hugging the data.
function columns(cfg, W, mark) {
  const items = cfg.items;
  const m = { l: 46, r: 104, t: 26, b: 0 };
  const bandW = (W - m.l - m.r) / Math.max(1, items.length);
  // Rotate every label or none: a mix of angles reads as a mistake.
  const rotated = items.some((it) => String(it.label).length * 10.5 * CH + 6 > bandW);
  m.b = rotated ? 92 : 56;
  const H = Math.round(clamp(W * 0.26, 200, 300));
  const yMax = cfg.yMax ?? 2;
  const sy = scale(0, yMax, H - m.b, m.t);
  let s = `<svg class="svgchart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(cfg.aria || '')}">`;
  for (const t of niceTicks(0, yMax, 5)) {
    s += `<line class="gridline${t ? ' dash' : ''}" x1="${m.l}" x2="${W - m.r}" y1="${sy(t).toFixed(1)}" y2="${sy(t).toFixed(1)}"${t ? '' : ' style="stroke:#3a3a3a"'}/>`;
    s += `<text x="${m.l - 8}" y="${(sy(t) + 4).toFixed(1)}" text-anchor="end">${t}</text>`;
  }
  s += `<text class="note" x="${m.l + 6}" y="${m.t - 9}" style="font-size:11px;font-style:italic">↖ ${esc(cfg.topNote)}</text>`;
  s += `<text class="note" x="${W - 10}" y="${(sy(0) - 24).toFixed(1)}" text-anchor="end" style="font-size:11px;font-style:italic">${esc(cfg.bottomNote)} ↘</text>`;
  items.forEach((it, i) => {
    const x = m.l + bandW * (i + 0.5);
    const y = sy(0);
    s += marker(it, x, y, mark, `x="${x.toFixed(1)}" y="${(y - 11).toFixed(1)}" text-anchor="middle"`);
    const ly = y + 20;
    s += rotated
      ? `<text transform="translate(${x.toFixed(1)} ${ly}) rotate(45)" text-anchor="start" style="font-size:10.5px">${esc(it.label)}</text>`
      : `<text x="${x.toFixed(1)}" y="${ly}" text-anchor="middle" style="font-size:10.5px">${esc(it.label)}</text>`;
  });
  return s + '</svg>';
}

export function renderZeroBars(cfg, W = 1000) {
  W = Math.max(300, Math.round(W));
  const mark = cfg.color || '#d4d4d4';
  return W < 620 ? rows(cfg, W, mark) : columns(cfg, W, mark);
}

export const RENDERERS = { zerobars: renderZeroBars };
