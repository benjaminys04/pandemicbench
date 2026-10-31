// Server-side chart cards. Each card renders once at a default width and ships
// its config as JSON; the browser re-renders it at the container's real width.
import { html, raw } from './html.mjs';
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
    ${table ? html`<div class="tools"><button type="button" class="tool" data-tool="table" aria-pressed="false" aria-label="Show the data as a table" title="Show data table">${ICON.table}</button></div>` : ''}
  </div>
  ${legend ? html`<div class="legend">${legend}</div>` : ''}
  <div class="viz" data-chart="${kind}" data-cfg="${cfgId}">${raw(RENDERERS[kind](cfg, width))}</div>
  ${table ? html`<div class="data-table">${table}</div>` : ''}
  <div class="watermark"><b>pandemicbench.com</b> · satire</div>
  ${foot ? html`<p class="chart-foot">${foot}</p>` : ''}
  <script type="application/json" id="${cfgId}">${raw(JSON.stringify(cfg).replace(/</g, '\\u003c'))}</script>
</figure>`;
}
