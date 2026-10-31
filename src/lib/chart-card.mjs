// Server-side chart cards. Each card renders once at a default width and ships
// its config as JSON; the browser re-renders it at the container's real width.
import { html, raw, esc } from './html.mjs';
import { ICON } from './layout.mjs';
import { RENDERERS } from '../static/assets/js/charts.js';

let n = 0;

export function chartCard({ id, kind, cfg, title, sub, legend, foot, table, width = 1000 }) {
  const cfgId = `cfg-${id || `c${++n}`}`;
  const cardId = id || cfgId;
  return html`
<figure class="chart" id="${cardId}">
  <div class="chart-head">
    <div>
      <figcaption class="chart-title">${title}</figcaption>
      ${sub ? html`<p class="chart-sub">${sub}</p>` : ''}
    </div>
    <div class="tools">
      ${table ? html`<button type="button" class="tool" data-tool="table" aria-pressed="false" aria-label="Show the data as a table" title="Show data table">${ICON.table}</button>` : ''}
      <button type="button" class="tool" data-tool="link" aria-label="Copy a link to this chart" title="Copy link">${ICON.link}</button>
    </div>
  </div>
  ${legend ? html`<div class="legend">${legend}</div>` : ''}
  <div class="viz" data-chart="${kind}" data-cfg="${cfgId}">${raw(RENDERERS[kind](cfg, width))}</div>
  ${table ? html`<div class="data-table">${table}</div>` : ''}
  <div class="watermark"><b>pandemicbench.com</b> · satire · 0 confirmed</div>
  ${foot ? html`<p class="chart-foot">${foot}</p>` : ''}
  <script type="application/json" id="${cfgId}">${raw(JSON.stringify(cfg).replace(/</g, '\\u003c'))}</script>
</figure>`;
}

// Horizontal bar list, rendered as HTML so it stays readable without JS.
export function hbars({ rows, max, fmt, axisLabel, ticks, labelWidth }) {
  const tickVals = ticks || [0, max / 4, max / 2, (max * 3) / 4, max];
  return html`
<div class="hbars"${labelWidth ? raw(` style="--label-w:${labelWidth}"`) : ''}>
  <div class="grid" aria-hidden="true">${tickVals.map((t) => html`<i style="left:${((t / max) * 100).toFixed(2)}%"></i>`)}</div>
  <ol>
    ${rows.map((r, i) => html`
    <li>
      <a class="hbar${i === 0 ? ' top' : ''}" href="${r.href}" style="color:${raw(r.color)}" data-tip="${r.tip || ''}">
        <span class="val" style="color:${raw(r.valueColor || r.color)}">${fmt(r.value)}</span>
        <span class="track"><i class="bar${r.hatch ? ' hatch' : ''}" style="width:${Math.max(0.6, (r.value / max) * 100).toFixed(2)}%"></i></span>
        <span class="lab"><b>${r.label}</b>${r.sub ? html`<small>${r.sub}</small>` : ''}</span>
      </a>
    </li>`)}
  </ol>
  <div class="axis" aria-hidden="true"><span></span><span class="ticks">${tickVals.map((t) => html`<span style="left:${((t / max) * 100).toFixed(2)}%">${fmt(t)}</span>`)}</span><span></span></div>
  ${axisLabel ? html`<div class="axis-label">${axisLabel}</div>` : ''}
</div>`;
}
