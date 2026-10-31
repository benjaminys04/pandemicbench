// SVG chart renderers shared by the build (Node) and the browser.
// The build renders each chart once at a default width; the browser re-renders
// it at the container's real width so text stays at true pixel size.
// No dependencies; every config is plain JSON.

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const r0fmt = (v) => (v < 0.01 ? v.toFixed(4) : v < 0.1 ? v.toFixed(3) : v < 1 ? v.toFixed(2) : v < 10 ? v.toFixed(1) : v < 1e4 ? Math.round(v).toLocaleString('en-US') : compact(v));
const compact = (v) => (v >= 1e9 ? `${+(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${+(v / 1e3).toFixed(1)}K` : String(+v.toFixed(2)));
export const FMT = {
  int: (v) => Math.round(v).toLocaleString('en-US'),
  f1: (v) => v.toFixed(1),
  f2: (v) => v.toFixed(2),
  pct: (v) => `${Math.round(v)}%`,
  pct1: (v) => `${v.toFixed(1)}%`,
  usd: (v) => (v === 0 ? '$0' : v < 0.01 ? `$${v.toFixed(4)}` : v < 1 ? `$${v.toFixed(2)}` : v < 100 ? `$${v.toFixed(v < 10 ? 2 : 0)}` : `$${Math.round(v).toLocaleString('en-US')}`),
  secs: (v) => (v < 1 ? `${v.toFixed(1)}s` : `${Math.round(v)}s`),
  r0: r0fmt,
  compact,
  year: (v) => String(Math.round(v)),
};
const fmt = (k, v) => (FMT[k] || FMT.f1)(v);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CH = 0.6; // JetBrains Mono advance width, in em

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

const logTicks = (min, max) => {
  const out = [];
  for (let e = Math.ceil(Math.log10(min) - 1e-9); e <= Math.floor(Math.log10(max) + 1e-9); e++) out.push(10 ** e);
  return out;
};

const scale = (d0, d1, r0, r1, log) => {
  if (log) {
    const a = Math.log10(d0), b = Math.log10(d1);
    return (v) => r0 + ((Math.log10(v) - a) / (b - a)) * (r1 - r0);
  }
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
};

const rectsOverlap = (a, b, pad = 2) =>
  a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;

// Greedy label placement around points, nearest spots first, then leader lines.
function placeLabels(items, bounds, fontSize) {
  const placed = [];
  const obstacles = items.map((p) => ({ x: p.px - p.r, y: p.py - p.r, w: p.r * 2, h: p.r * 2, id: p.id }));
  const out = [];
  const order = [...items].sort((a, b) => (b.pri || 0) - (a.pri || 0));
  for (const p of order) {
    if (!p.label || p.pri < 0) continue;
    const w = p.label.length * fontSize * CH + 2;
    const h = fontSize + 3;
    const g = p.r + 5;
    const cands = [
      [g, -h / 2, 'start'], [-g - w, -h / 2, 'start'], [-w / 2, -g - h, 'start'], [-w / 2, g, 'start'],
      [g - 2, -g - h + 4, 'start'], [g - 2, g - 4, 'start'], [-g - w + 2, -g - h + 4, 'start'], [-g - w + 2, g - 4, 'start'],
    ];
    const far = [];
    for (const d of [30, 44, 60, 80]) {
      for (const ang of [-35, 35, -145, 145, -90, 90, 0, 180, -60, 60, -120, 120]) {
        const ax = Math.cos((ang * Math.PI) / 180) * d, ay = Math.sin((ang * Math.PI) / 180) * d;
        far.push([ax + (ax >= 0 ? 0 : -w), ay - h / 2, 'leader', ax, ay]);
      }
    }
    let hit = null;
    for (const c of [...cands, ...far]) {
      const rect = { x: p.px + c[0], y: p.py + c[1], w, h };
      if (rect.x < bounds.x0 || rect.x + w > bounds.x1 || rect.y < bounds.y0 || rect.y + h > bounds.y1) continue;
      if (placed.some((q) => rectsOverlap(rect, q))) continue;
      if (obstacles.some((o) => o.id !== p.id && rectsOverlap(rect, o, 1))) continue;
      hit = { rect, mode: c[2], ax: c[3], ay: c[4] };
      break;
    }
    if (!hit) continue;
    placed.push(hit.rect);
    out.push({ p, ...hit, h });
  }
  return out;
}

const labelSvg = (L, fontSize) => {
  const { p, rect, mode } = L;
  const ty = rect.y + rect.h / 2 + fontSize * 0.36;
  let line = '';
  if (mode === 'leader') {
    const lx = rect.x + (L.ax >= 0 ? 0 : rect.w);
    const ly = rect.y + rect.h / 2;
    const dx = lx - p.px, dy = ly - p.py, dist = Math.hypot(dx, dy) || 1;
    const sx = p.px + (dx / dist) * (p.r + 2), sy = p.py + (dy / dist) * (p.r + 2);
    line = `<path class="leader" d="M${sx.toFixed(1)},${sy.toFixed(1)}L${(lx - (L.ax >= 0 ? 3 : -3)).toFixed(1)},${ly.toFixed(1)}"/>`;
  }
  return `${line}<text class="lbl${p.hi ? ' hi' : ''}" x="${rect.x.toFixed(1)}" y="${ty.toFixed(1)}" style="font-size:${fontSize}px">${esc(p.label)}</text>`;
};

const point = (p, r, showMono) => {
  const inner = `<circle class="ring" cx="${p.px.toFixed(1)}" cy="${p.py.toFixed(1)}" r="${r}" style="stroke:${p.color}"/>` +
    (showMono && p.mono ? `<text class="mono" x="${p.px.toFixed(1)}" y="${(p.py + 0.5).toFixed(1)}" style="fill:${p.color}">${esc(p.mono)}</text>` : `<circle cx="${p.px.toFixed(1)}" cy="${p.py.toFixed(1)}" r="${(r * 0.38).toFixed(1)}" style="fill:${p.color}"/>`);
  const attrs = `class="pt" tabindex="0" data-tip="${esc(p.tip || p.label || '')}" aria-label="${esc(p.aria || p.label || '')}"`;
  return p.href ? `<a href="${esc(p.href)}" ${attrs}>${inner}</a>` : `<g ${attrs}>${inner}</g>`;
};

const wmark = (x, y, anchor = 'end') =>
  `<text class="wm" x="${x}" y="${y}" text-anchor="${anchor}">pandemicbench.com · satire</text>`;

// Scatter with optional highlighted quadrant and Pareto frontier.
export function renderScatter(cfg, W = 1000) {
  W = Math.max(300, Math.round(W));
  const small = W < 560;
  const H = Math.round(clamp(W * (small ? 0.95 : 0.52), 320, 540));
  const fs = small ? 11 : 11.5;
  const m = { l: small ? 46 : 58, r: 12, t: 14, b: small ? 44 : 50 };
  const X = cfg.x, Y = cfg.y;
  const sx = scale(X.min, X.max, m.l, W - m.r, X.log);
  const sy = scale(Y.min, Y.max, H - m.b, m.t, Y.log);
  const xt = X.ticks || (X.log ? logTicks(X.min, X.max) : niceTicks(X.min, X.max, small ? 4 : 6));
  const yt = Y.ticks || (Y.log ? logTicks(Y.min, Y.max) : niceTicks(Y.min, Y.max, 5));
  const r = small ? 8 : 10.5;
  let s = `<svg class="svgchart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(cfg.aria || '')}">`;
  for (const t of yt) s += `<line class="gridline dash" x1="${m.l}" x2="${W - m.r}" y1="${sy(t).toFixed(1)}" y2="${sy(t).toFixed(1)}"/><text x="${m.l - 8}" y="${(sy(t) + 4).toFixed(1)}" text-anchor="end">${esc(fmt(Y.fmt, t))}</text>`;
  for (const t of xt) s += `<line class="gridline dash" y1="${m.t}" y2="${H - m.b}" x1="${sx(t).toFixed(1)}" x2="${sx(t).toFixed(1)}"/><text x="${sx(t).toFixed(1)}" y="${H - m.b + 18}" text-anchor="middle">${esc(fmt(X.fmt, t))}</text>`;
  if (cfg.quad) {
    const q = cfg.quad;
    const x0 = sx(q.x0 ?? X.min), x1 = sx(q.x1 ?? X.max), y0 = sy(q.y1 ?? Y.max), y1 = sy(q.y0 ?? Y.min);
    s += `<rect class="quad" x="${Math.min(x0, x1).toFixed(1)}" y="${Math.min(y0, y1).toFixed(1)}" width="${Math.abs(x1 - x0).toFixed(1)}" height="${Math.abs(y1 - y0).toFixed(1)}" rx="4"/>`;
    s += `<text class="quad-label" x="${(Math.min(x0, x1) + 10).toFixed(1)}" y="${(Math.min(y0, y1) + 18).toFixed(1)}">${esc(small ? q.short || q.label : q.label)}</text>`;
  }
  s += `<line class="axisline" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H - m.b}"/><line class="axisline" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`;
  const pts = cfg.points.map((p, i) => ({ ...p, id: i, px: sx(p.x), py: sy(p.y), r }));
  if (cfg.frontier) {
    // Lowest x for a given y going up: sort by x asc, keep running max y.
    const f = [...pts].filter((p) => !p.noFrontier).sort((a, b) => a.x - b.x);
    let best = -Infinity; const keep = [];
    for (const p of f) if (p.y > best) { best = p.y; keep.push(p); }
    if (keep.length > 1) s += `<path class="frontier" d="${keep.map((p, i) => `${i ? 'L' : 'M'}${p.px.toFixed(1)},${p.py.toFixed(1)}`).join('')}"/>`;
  }
  const labels = placeLabels(pts.map((p) => ({ ...p, pri: small && (p.pri || 0) < (cfg.smallMinPri ?? 2) ? -1 : p.pri || 0 })), { x0: m.l + 2, x1: W - m.r - 2, y0: m.t, y1: H - m.b - 2 }, fs);
  s += labels.map((L) => labelSvg(L, fs)).join('');
  s += pts.map((p) => point(p, r, !small)).join('');
  s += `<text class="axis-title" x="${((m.l + W - m.r) / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle">${esc(X.title)}</text>`;
  s += `<text class="axis-title" transform="translate(${small ? 11 : 14} ${((m.t + H - m.b) / 2).toFixed(1)}) rotate(-90)" text-anchor="middle">${esc(Y.title)}</text>`;
  s += wmark(W - m.r - 6, H - m.b - 8);
  return s + '</svg>';
}

// Log-y trend over time with a fitted exponential, CI band and extrapolation.
export function renderTrend(cfg, W = 1000) {
  W = Math.max(300, Math.round(W));
  const small = W < 560;
  const H = Math.round(clamp(W * (small ? 1.0 : 0.5), 330, 520));
  const fs = small ? 10.5 : 11.5;
  const m = { l: small ? 52 : 64, r: small ? 12 : 18, t: 16, b: small ? 40 : 46 };
  const X = cfg.x, Y = cfg.y;
  const sx = scale(X.min, X.max, m.l, W - m.r, false);
  const sy = scale(Y.min, Y.max, H - m.b, m.t, true);
  const yt = logTicks(Y.min, Y.max).filter((_, i, a) => !small || a.length < 8 || i % 2 === 0);
  const xt = (X.ticks || niceTicks(X.min, X.max, 6)).filter((t, i) => !small || i % 2 === 0);
  let s = `<svg class="svgchart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(cfg.aria || '')}"><defs><clipPath id="clip-${cfg.id}"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></clipPath></defs>`;
  for (const t of yt) s += `<line class="gridline dash" x1="${m.l}" x2="${W - m.r}" y1="${sy(t).toFixed(1)}" y2="${sy(t).toFixed(1)}"/><text x="${m.l - 8}" y="${(sy(t) + 4).toFixed(1)}" text-anchor="end">${esc(fmt(Y.fmt, t))}</text>`;
  for (const t of xt) s += `<line class="gridline dash" y1="${m.t}" y2="${H - m.b}" x1="${sx(t).toFixed(1)}" x2="${sx(t).toFixed(1)}"/><text x="${sx(t).toFixed(1)}" y="${H - m.b + 18}" text-anchor="middle">${esc(String(t))}</text>`;
  const fit = cfg.fit; // log2(v) = a + b * (t - t0)
  const fv = (t) => 2 ** (fit.a + fit.b * (t - fit.t0));
  const path = (t0, t1, k = 0) => {
    const n = 60; let d = '';
    for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n; d += `${i ? 'L' : 'M'}${sx(t).toFixed(1)},${sy(fv(t) * 2 ** k).toFixed(1)}`; }
    return d;
  };
  const tEnd = cfg.fitEnd ?? X.max;
  s += `<g clip-path="url(#clip-${cfg.id})">`;
  if (fit.band) {
    const n = 60; let up = '', dn = '';
    for (let i = 0; i <= n; i++) {
      const t = fit.from + ((X.max - fit.from) * i) / n;
      const wdt = fit.band * (1 + Math.max(0, t - tEnd) * 0.9);
      up += `${i ? 'L' : 'M'}${sx(t).toFixed(1)},${sy(fv(t) * 2 ** wdt).toFixed(1)}`;
      dn = `L${sx(t).toFixed(1)},${sy(fv(t) / 2 ** wdt).toFixed(1)}` + dn;
    }
    s += `<path class="band" d="${up}${dn}Z"/>`;
  }
  s += `<path class="fit" d="${path(fit.from, tEnd)}"/><path class="fit extrap" d="${path(tEnd, X.max)}"/>`;
  s += '</g>';
  s += `<line class="axisline" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H - m.b}"/><line class="axisline" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`;
  for (const n of cfg.notes || []) {
    if (small && n.big) continue;
    const x = sx(n.t), y = sy(n.v);
    s += `<text class="note${n.g ? ' g' : ''}" x="${(x + (n.dx || 0)).toFixed(1)}" y="${(y + (n.dy || 0)).toFixed(1)}" text-anchor="${n.anchor || 'start'}" style="font-size:${fs}px">${esc(n.text)}</text>`;
  }
  const r = small ? 4.5 : 5.5;
  const pts = cfg.points.map((p, i) => ({ ...p, id: i, px: sx(p.t), py: sy(p.v), r: r + 1 }));
  const labels = placeLabels(pts.map((p) => ({ ...p, pri: small && (p.pri || 0) < 2 ? -1 : p.pri || 0 })), { x0: m.l + 2, x1: W - m.r - 2, y0: m.t, y1: H - m.b - 2 }, fs);
  s += labels.map((L) => labelSvg(L, fs)).join('');
  for (const p of pts) {
    s += `<g class="pt" tabindex="0" data-tip="${esc(p.tip || '')}" aria-label="${esc(p.label)}"><circle cx="${p.px.toFixed(1)}" cy="${p.py.toFixed(1)}" r="${r}" style="fill:${p.color || '#e5e5e5'};stroke:#0a0a0a;stroke-width:2"/></g>`;
  }
  s += `<text class="axis-title" x="${((m.l + W - m.r) / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${esc(X.title)}</text>`;
  s += `<text class="axis-title" transform="translate(${small ? 12 : 15} ${((m.t + H - m.b) / 2).toFixed(1)}) rotate(-90)" text-anchor="middle">${esc(Y.title)}</text>`;
  s += wmark(W - m.r - 6, H - m.b - 8);
  return s + '</svg>';
}

// Multi-series line chart (memetic prevalence over time).
export function renderLines(cfg, W = 1000) {
  W = Math.max(300, Math.round(W));
  const small = W < 560;
  const H = Math.round(clamp(W * (small ? 0.85 : 0.42), 280, 440));
  const fs = small ? 10.5 : 11.5;
  const m = { l: small ? 40 : 50, r: small ? 12 : 130, t: 14, b: 40 };
  const X = cfg.x, Y = cfg.y;
  const sx = scale(X.min, X.max, m.l, W - m.r, false);
  const sy = scale(Y.min, Y.max, H - m.b, m.t, false);
  const yt = niceTicks(Y.min, Y.max, 4);
  const xt = (X.ticks || niceTicks(X.min, X.max, 5)).filter((t, i) => !small || i % 2 === 0);
  let s = `<svg class="svgchart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(cfg.aria || '')}">`;
  for (const t of yt) s += `<line class="gridline dash" x1="${m.l}" x2="${W - m.r}" y1="${sy(t).toFixed(1)}" y2="${sy(t).toFixed(1)}"/><text x="${m.l - 8}" y="${(sy(t) + 4).toFixed(1)}" text-anchor="end">${esc(fmt(Y.fmt, t))}</text>`;
  for (const t of xt) s += `<text x="${sx(t).toFixed(1)}" y="${H - m.b + 18}" text-anchor="middle">${esc(String(t))}</text>`;
  s += `<line class="axisline" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`;
  const ends = [];
  for (const ser of cfg.series) {
    const d = ser.pts.map(([t, v], i) => `${i ? 'L' : 'M'}${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join('');
    s += `<path class="series" d="${d}" style="stroke:${ser.color};${ser.dash ? 'stroke-dasharray:5 4;' : ''}"/>`;
    const [lt, lv] = ser.pts[ser.pts.length - 1];
    ends.push({ y: sy(lv), x: sx(lt), ser });
    for (const [t, v, note] of ser.pts) if (note && !small) s += `<circle cx="${sx(t).toFixed(1)}" cy="${sy(v).toFixed(1)}" r="3.5" style="fill:${ser.color}"/><text class="note" x="${(sx(t) + 7).toFixed(1)}" y="${(sy(v) - 8).toFixed(1)}" style="font-size:${fs - 0.5}px">${esc(note)}</text>`;
  }
  if (!small) {
    ends.sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 16) ends[i].y = ends[i - 1].y + 16;
    for (const e of ends) s += `<circle cx="${e.x.toFixed(1)}" cy="${sy(e.ser.pts[e.ser.pts.length - 1][1]).toFixed(1)}" r="3.5" style="fill:${e.ser.color}"/><text x="${(e.x + 10).toFixed(1)}" y="${(e.y + 4).toFixed(1)}" style="fill:${e.ser.color};font-size:${fs}px">${esc(e.ser.name)}</text>`;
  }
  s += wmark(W - m.r - 6, m.t + 12);
  return s + '</svg>';
}

// Radar ("symptom profile") with the field median as a dashed outline.
export function renderRadar(cfg, W = 360) {
  const H = W, c = W / 2, R = W / 2 - 62, n = cfg.axes.length;
  const ang = (i) => (i / n) * Math.PI * 2 - Math.PI / 2;
  const pt = (i, v) => [c + Math.cos(ang(i)) * R * (v / 100), c + Math.sin(ang(i)) * R * (v / 100)];
  let s = `<svg class="svgchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(cfg.aria || '')}">`;
  for (const k of [25, 50, 75, 100]) s += `<polygon class="gridline" fill="none" points="${cfg.axes.map((_, i) => pt(i, k).map((v) => v.toFixed(1)).join(',')).join(' ')}"/>`;
  cfg.axes.forEach((a, i) => {
    const [x, y] = pt(i, 100), [lx, ly] = pt(i, 122);
    const anchor = Math.abs(lx - c) < 8 ? 'middle' : lx > c ? 'start' : 'end';
    s += `<line class="gridline" x1="${c}" y1="${c}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/><text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" style="font-size:10.5px">${esc(a)}</text>`;
  });
  const poly = (vals) => vals.map((v, i) => pt(i, v).map((q) => q.toFixed(1)).join(',')).join(' ');
  s += `<polygon points="${poly(cfg.median)}" style="fill:none;stroke:#8a8a8a;stroke-dasharray:3 3;stroke-width:1.2"/>`;
  s += `<polygon points="${poly(cfg.values)}" style="fill:rgba(0,255,0,.12);stroke:${cfg.color || '#00ff00'};stroke-width:1.8"/>`;
  cfg.values.forEach((v, i) => { const [x, y] = pt(i, v); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" style="fill:${cfg.color || '#00ff00'}"/>`; });
  return s + '</svg>';
}

// The headline chart. Every bar is zero, so there are no bars: each model is a
// dot sitting on the baseline with a 0 above it. The y-axis is kept generous on
// purpose, because the empty space is the finding.
export function renderZeroBars(cfg, W = 1000) {
  W = Math.max(300, Math.round(W));
  const small = W < 560;
  const H = Math.round(clamp(W * (small ? 0.92 : 0.46), 300, 470));
  // Reserve a right gutter on wide screens so the "least" annotation sits
  // clear of the last column's zero label.
  const ml = small ? 34 : 46, mr = small ? 14 : 104;
  const items = cfg.items.slice(0, small ? (cfg.smallMax ?? cfg.items.length) : cfg.items.length);
  // Rotate every label, or none: a mix of angles reads as a mistake.
  const bandW = (W - ml - mr) / Math.max(1, items.length);
  const rotated = small || items.some((it) => String(it.label).length * 10.5 * CH + 6 > bandW);
  const m = { l: ml, r: mr, t: 26, b: rotated ? 92 : 56 };
  const yMax = cfg.yMax ?? 5;
  const sy = scale(0, yMax, H - m.b, m.t, false);
  const band = (W - m.l - m.r) / items.length;
  let s = `<svg class="svgchart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(cfg.aria || '')}">`;
  for (const t of niceTicks(0, yMax, 5)) {
    s += `<line class="gridline${t ? ' dash' : ''}" x1="${m.l}" x2="${W - m.r}" y1="${sy(t).toFixed(1)}" y2="${sy(t).toFixed(1)}"${t ? '' : ' style="stroke:#3a3a3a"'}/>`;
    s += `<text x="${m.l - 8}" y="${(sy(t) + 4).toFixed(1)}" text-anchor="end">${t}</text>`;
  }
  s += `<text class="note" x="${m.l + 6}" y="${m.t - 9}" style="font-size:11px;font-style:italic">↖ ${esc(cfg.topNote)}</text>`;
  s += `<text class="note g" x="${(small ? W - m.r - 6 : W - 10).toFixed(0)}" y="${(sy(0) - 30).toFixed(1)}" text-anchor="end" style="font-size:11px;font-style:italic">${esc(cfg.bottomNote)} ↘</text>`;
  items.forEach((it, i) => {
    const x = m.l + band * (i + 0.5);
    const y = sy(0);
    s += `<g class="pt" tabindex="0" data-tip="${esc(it.tip || '')}" aria-label="${esc(it.label)}: 0">`;
    s += `<rect x="${(x - band * 0.34).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="${(band * 0.68).toFixed(1)}" height="3" rx="1.5" style="fill:${it.color}"/>`;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" style="fill:${it.color}"/>`;
    s += `<text x="${x.toFixed(1)}" y="${(y - 11).toFixed(1)}" text-anchor="middle" style="fill:var(--text);font-size:12px;font-weight:700">0</text></g>`;
    const labelY = y + 20;
    if (rotated) {
      s += `<text transform="translate(${x.toFixed(1)} ${labelY}) rotate(45)" text-anchor="start" style="font-size:10.5px">${esc(it.label)}</text>`;
    } else {
      s += `<text x="${x.toFixed(1)}" y="${labelY}" text-anchor="middle" style="font-size:10.5px">${esc(it.label)}</text>`;
    }
  });
  s += `<text class="axis-title" transform="translate(${small ? 11 : 14} ${((m.t + H - m.b) / 2).toFixed(1)}) rotate(-90)" text-anchor="middle">${esc(cfg.yTitle)}</text>`;
  s += wmark(W - m.r - 6, m.t + 12);
  return s + '</svg>';
}

export const RENDERERS = { scatter: renderScatter, trend: renderTrend, lines: renderLines, zerobars: renderZeroBars };
