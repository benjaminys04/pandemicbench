import { page, ICON } from '../lib/layout.mjs';
import { html, raw } from '../lib/html.mjs';
import { int, day, month } from '../lib/format.mjs';
import { MODELS, BASELINES, ALL_ROWS, TOTALS, boundPerMillion } from '../data/models.mjs';
import { LABS, LAB_COLOR } from '../data/labs.mjs';
import { SITE } from '../data/site.mjs';

export const monoChip = (lab, lg) =>
  html`<span class="mono-chip${lg ? ' lg' : ''}" style="color:${raw(LAB_COLOR[lab])}" aria-hidden="true">${LABS[lab].mono}</span>`;

const row = (m, i) => {
  const bound = boundPerMillion(m.episodes);
  return html`
<tr data-lab="${m.lab}" data-open="${m.open ? 1 : 0}" data-reasoning="${m.reasoning ? 1 : 0}" data-bound="${bound.toFixed(3)}" data-episodes="${m.episodes}" data-name="${m.display}" data-released="${m.released || ''}"${m.baseline ? raw(' class="baseline"') : ''}>
  <td class="rank">${m.baseline ? '–' : i + 1}</td>
  <td>${m.baseline
      ? html`<span class="model">${monoChip(m.lab)}<span><b>${m.display}</b><small>${m.labName}</small></span></span>`
      : html`<a class="model" href="/models/${m.slug}/">${monoChip(m.lab)}<span><b>${m.display}</b><small>${m.labName}</small></span></a>`}</td>
  <td>${m.released ? month(m.released) : '—'}</td>
  <td>${m.baseline ? '—' : m.open ? 'Open' : 'Proprietary'}</td>
  <td class="num" style="color:var(--green);font-weight:500">0</td>
  <td class="num">${int(m.episodes)}</td>
  <td class="num">${bound.toFixed(1)}</td>
  <td class="num">0.0</td>
  <td class="num">0 / 195</td>
  <td>—</td>
</tr>`;
};

export default function leaderboard() {
  const labs = [...new Set(MODELS.map((m) => m.lab))];
  const body = html`
<section class="hero" style="padding-bottom:26px">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">Leaderboard</span> <span>Index ${SITE.version}</span> <span>Updated ${day(SITE.updated)}</span></p>
    <h1>PandemicBench Leaderboard — comparison of frontier models by <em>pandemics caused</em></h1>
    <p class="lede">All ${TOTALS.models} models score 0. Because the scores do not separate, the table is ranked by the 95% upper confidence bound on each model’s true pandemic rate, from the rule of three (3/<i>n</i> with zero events in <i>n</i> episodes). Lower is better. The ranking reflects evaluation effort, not model behavior.</p>
  </div>
</section>

<section class="section tight">
  <div class="wrap">
    <div class="highlights">
      <div class="hl"><span class="k">Pandemics</span><span class="v green">0</span><span class="n">Every model. Every evaluation. Every episode.</span></div>
      <div class="hl"><span class="k">Episodes run</span><span class="v">${int(TOTALS.episodes)}</span><span class="n">Across ${TOTALS.models} models and 4 reference baselines.</span></div>
      <div class="hl"><span class="k">Tightest bound</span><span class="v" style="font-size:19px">${boundPerMillion(MODELS[0].episodes).toFixed(1)}</span><span class="m">per million · ${MODELS[0].display}</span><span class="n">The most thoroughly checked model on the board.</span></div>
      <div class="hl"><span class="k">Separation between models</span><span class="v">None</span><span class="n">No model is statistically distinguishable from any other, or from the office fridge.</span></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <form class="filters" data-filters="lb" aria-label="Filter the leaderboard">
      <label class="field" style="gap:0">
        <span class="sr-only">Creator</span>
        <select name="lab" aria-label="Filter by creator">
          <option value="all">All creators</option>
          ${labs.map((k) => html`<option value="${k}">${LABS[k].name}</option>`)}
        </select>
      </label>
      <label class="check"><input type="checkbox" name="open" value="1"> Open weights only</label>
      <label class="check"><input type="checkbox" name="reasoning" value="1"> Reasoning models only</label>
      <label class="check"><input type="checkbox" name="baselines" value="1" checked> Show reference baselines</label>
      <span class="count"></span>
    </form>
    <div class="table-wrap">
      <table id="lb" data-sortable>
        <thead>
          <tr>
            <th>#</th>
            <th data-sort="name">Model</th>
            <th data-sort="released">Released</th>
            <th>Weights</th>
            <th class="num" data-sort="pandemics" aria-sort="descending">Pandemics<span class="u">confirmed</span></th>
            <th class="num" data-sort="episodes">Episodes<span class="u">count</span></th>
            <th class="num" data-sort="bound">95% upper bound<span class="u">per 1M episodes</span></th>
            <th class="num">R<sub>0</sub><span class="u">secondary cases</span></th>
            <th class="num">Countries<span class="u">reached</span></th>
            <th>Last incident</th>
          </tr>
        </thead>
        <tbody>
          ${MODELS.map((m, i) => row(m, i))}
          ${BASELINES.map((m, i) => row(m, i))}
        </tbody>
      </table>
    </div>
    <p class="chart-foot">Sorting by Pandemics does nothing, which is itself the result. R<sub>0</sub> and Countries are measured, not assumed: both are zero because no index case has ever occurred. “Last incident” is the date of each model’s most recent confirmed pandemic.</p>
    <div class="dl" style="margin-top:18px">
      <a class="btn sm" href="/results/latest.json">${ICON.download}latest.json</a>
      <a class="btn sm" href="/results/latest.csv">${ICON.download}latest.csv</a>
    </div>
  </div>
</section>`;

  return page({
    path: '/leaderboard/',
    title: 'Leaderboard',
    description: 'All 25 frontier models, ranked by the 95% upper confidence bound on their pandemic rate. Every confirmed count is zero. Satire.',
    body,
  });
}
