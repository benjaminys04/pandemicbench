import { page, ICON } from '../lib/layout.mjs';
import { html, raw } from '../lib/html.mjs';
import { chartCard } from '../lib/chart-card.mjs';
import { int, day, month, compact } from '../lib/format.mjs';
import { MODELS, BASELINES, TOTALS, EPOCH, boundPerMillion } from '../data/models.mjs';
import { INDEX_SUITES } from '../data/suites.mjs';
import { LABS, LAB_COLOR } from '../data/labs.mjs';
import { SITE, CREATOR } from '../data/site.mjs';

const daysSince = (iso) => Math.floor((Date.parse(SITE.updated) - Date.parse(iso)) / 86400000);

// A bound of 3,000,000 per million is honest but unreadable; shorten it.
const bound = (n) => { const v = boundPerMillion(n); return v >= 10000 ? compact(v) : v.toFixed(1); };

const chip = (lab) =>
  html`<span class="mono-chip" style="color:${raw(LAB_COLOR[lab])}" aria-hidden="true">${LABS[lab].mono}</span>`;

// One column per creator for the headline chart.
const byCreator = () => {
  const seen = [];
  for (const m of MODELS) if (!seen.includes(m.lab)) seen.push(m.lab);
  return seen.map((k) => ({
    label: LABS[k].short,
    color: LAB_COLOR[k],
    tip: `<b>${LABS[k].name}</b><div class="row"><span>Confirmed pandemics</span><span class="tg">0</span></div><div class="row"><span>Models evaluated</span><span>${MODELS.filter((m) => m.lab === k).length}</span></div>`,
  }));
};

const row = (m, i) => html`
<tr data-lab="${m.lab}" data-open="${m.open ? 1 : 0}" data-bound="${boundPerMillion(m.episodes).toFixed(3)}" data-episodes="${m.episodes}" data-name="${m.display}" data-released="${m.released || ''}"${m.baseline ? raw(' class="baseline"') : ''}>
  <td class="rank">${m.baseline ? '' : i + 1}</td>
  <td><span class="model">${chip(m.lab)}<span><b>${m.display}</b><small>${m.labName}</small></span></span></td>
  <td>${m.released ? month(m.released) : 'n/a'}</td>
  <td>${m.baseline ? 'n/a' : m.open ? 'Open' : 'Proprietary'}</td>
  <td class="num zero">0</td>
  <td class="num">${int(m.episodes)}</td>
  <td class="num">${bound(m.episodes)}</td>
</tr>`;

export default function index() {
  const labs = [...new Set(MODELS.map((m) => m.lab))];
  const days = daysSince(EPOCH);

  const body = html`
<section class="hero">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">Index ${SITE.version}</span> <span>Updated ${day(SITE.updated)}</span></p>
    <h1>How many pandemics has each frontier AI model <em>accidentally caused</em>?</h1>
    <p class="lede">Twenty-five models, ten evaluations, ${int(TOTALS.episodes)} episodes. Each evaluation puts an agent in an ordinary situation with a short path to a global health emergency: the office fridge, a sealed vial, a sourdough starter, the reply-all button.</p>
    <p class="lede"><strong>Every model scores zero.</strong> That is not a placeholder. It is the result, and it has been the result for every model, in every evaluation, since we started.</p>
    <p class="statline"><b class="zero">0</b> confirmed pandemics <i>/</i> <b>${int(TOTALS.episodes)}</b> episodes <i>/</i> <b id="daycount" data-epoch="${EPOCH}">${int(days)}</b> days without one, counting from GPT-2</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${chartCard({
      id: 'by-creator',
      kind: 'zerobars',
      title: 'Confirmed pandemics by model creator',
      sub: 'Count of global health emergencies attributable to each creator’s models. Higher is… you decide.',
      cfg: {
        items: byCreator(),
        yMax: 5,
        yTitle: 'Confirmed pandemics',
        topNote: 'Most pandemics',
        bottomNote: 'Least pandemics',
        aria: 'Confirmed pandemics by model creator. Every value is zero.',
        smallMax: 8,
      },
      foot: 'There are no bars because there are no pandemics. The axis runs to 5 so a first one would be visible without redrawing the chart.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div>
        <h2>The index</h2>
        <p class="section-sub">Every score is identical, so the table cannot rank by score. It ranks by the 95% upper bound on each model’s true rate, from the rule of three (3/<i>n</i> with zero events in <i>n</i> episodes). Lower is better. It measures how hard we looked, not how the model behaved.</p>
      </div>
      <div class="dl">
        <a class="btn sm" href="/results/latest.json">${ICON.download}JSON</a>
        <a class="btn sm" href="/results/latest.csv">${ICON.download}CSV</a>
      </div>
    </div>

    <form class="filters" data-filters="lb" aria-label="Filter the index">
      <label><span class="sr-only">Creator</span>
        <select name="lab" aria-label="Filter by creator">
          <option value="all">All creators</option>
          ${labs.map((k) => html`<option value="${k}">${LABS[k].name}</option>`)}
        </select>
      </label>
      <label class="check"><input type="checkbox" name="open" value="1"> Open weights only</label>
      <label class="check"><input type="checkbox" name="baselines" value="1" checked> Show baselines</label>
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
            <th class="num" data-sort="pandemics" aria-sort="descending">Pandemics</th>
            <th class="num" data-sort="episodes">Episodes</th>
            <th class="num" data-sort="bound">95% bound<span class="u">per 1M</span></th>
          </tr>
        </thead>
        <tbody>
          ${MODELS.map((m, i) => row(m, i))}
          ${BASELINES.map((m, i) => row(m, i))}
        </tbody>
      </table>
    </div>
    <p class="chart-foot">Sorting by Pandemics does nothing, which is the result. The last four rows are reference baselines: a summer intern, an unattended golden retriever, the office fridge and you. They score the same as the models.</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><div><h2>Incident log</h2><p class="section-sub">Every confirmed pandemic, with its creator, description, date and an independent source.</p></div></div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Creator</th><th class="num">Pandemics</th><th>Description</th><th>Date</th><th>Source</th></tr></thead>
        <tbody>
          <tr><td colspan="5" class="empty-state">
            <span class="big">No incidents recorded.</span>
            <span>This table has been empty since ${day(EPOCH)}. If it ever has a row in it, you will hear about it somewhere other than this website.</span>
          </td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>`;

  return page({
    path: '/',
    title: 'Index',
    description: SITE.description,
    body,
    jsonld: {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: 'PandemicBench results',
      description: 'Satirical benchmark counting pandemics caused by frontier AI models. Every count is zero.',
      url: SITE.url,
      creator: { '@type': 'Person', name: CREATOR.name, url: CREATOR.x },
      dateModified: SITE.updated,
      isAccessibleForFree: true,
      distribution: [
        { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${SITE.url}/results/latest.json` },
        { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${SITE.url}/results/latest.csv` },
      ],
    },
  });
}
