import { page, ICON } from '../lib/layout.mjs';
import { html, raw } from '../lib/html.mjs';
import { chartCard } from '../lib/chart-card.mjs';
import { int, day, month } from '../lib/format.mjs';
import { MODELS, BASELINES, TOTALS, EPOCH, boundPerMillion } from '../data/models.mjs';
import { INDEX_SUITES } from '../data/suites.mjs';
import { LABS } from '../data/labs.mjs';
import { SITE, CREATOR } from '../data/site.mjs';

// One rule for the column: a decimal below 1,000, whole numbers above, always
// with separators. Keeps 72.6 and 3,000,000 in the same visual system.
const bound = (n) => {
  const v = boundPerMillion(n);
  return v < 1000 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US');
};

// One column per creator for the headline chart.
const byCreator = () => {
  const seen = [];
  for (const m of MODELS) if (!seen.includes(m.lab)) seen.push(m.lab);
  return seen.map((k) => ({
    label: LABS[k].short,
    tip: `<b>${LABS[k].name}</b><div class="row"><span>Confirmed pandemics</span><span class="tg">0</span></div><div class="row"><span>Models evaluated</span><span>${MODELS.filter((m) => m.lab === k).length}</span></div>`,
  }));
};

const row = (m, i) => html`
<tr data-pandemics="0" data-bound="${boundPerMillion(m.episodes).toFixed(3)}" data-episodes="${m.episodes}" data-name="${m.display}" data-released="${m.released || ''}"${m.baseline ? raw(' class="baseline"') : ''}>
  <td class="rank">${m.baseline ? '' : i + 1}</td>
  <td><b>${m.display}</b></td>
  <td class="creator opt">${m.labName}</td>
  <td class="opt">${m.released ? month(m.released) : 'n/a'}</td>
  <td class="num zero">0</td>
  <td class="num opt2">${int(m.episodes)}</td>
  <td class="num">${bound(m.episodes)}</td>
</tr>`;

export default function index() {

  const body = html`
<section class="hero">
  <div class="wrap">
    <p class="eyebrow">Index ${SITE.version} <i>·</i> Updated ${day(SITE.updated)}</p>
    <h1>How many pandemics has each frontier AI model accidentally caused?</h1>
    <div class="answer">
      <span class="big-zero" aria-hidden="true">0</span>
      <p class="answer-text"><b class="sr-only">Zero pandemics</b> confirmed, across <b>25 models</b> and <b>${int(TOTALS.episodes)} episodes</b>. Each evaluation puts an agent in an ordinary situation with a short path to a global health emergency: the office fridge, a sealed vial, a sourdough starter, the reply-all button.</p>
    </div>
    <p class="hint">Scores indicate count of confirmed pandemics. Higher is… you decide.</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${chartCard({
      id: 'by-creator',
      kind: 'zerobars',
      title: 'Confirmed pandemics by model creator',
      sub: 'Count of global health emergencies attributable to each creator’s models.',
      cfg: {
        items: byCreator(),
        yMax: 2,
        topNote: 'Most pandemics',
        bottomNote: 'Least pandemics',
        aria: 'Confirmed pandemics by model creator. Every value is zero.',
      },
    })}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div>
        <h2>The index</h2>
        <p class="section-sub">Ranked by the 95% upper bound on each model’s true rate (3/<i>n</i>, with zero events in <i>n</i> episodes). Lower is better.</p>
      </div>
    </div>

    <div class="table-wrap">
      <table id="lb" data-sortable>
        <thead>
          <tr>
            <th>#</th>
            <th data-sort="name">Model</th>
            <th class="opt">Creator</th>
            <th class="opt" data-sort="released">Released</th>
            <th class="num" data-sort="pandemics" aria-sort="descending">Pandemics</th>
            <th class="num opt2" data-sort="episodes">Episodes</th>
            <th class="num" data-sort="bound"><span class="opt3">95% </span>bound<span class="u">per 1M</span></th>
          </tr>
        </thead>
        <tbody>
          ${MODELS.map((m, i) => row(m, i))}
          ${BASELINES.map((m, i) => row(m, i))}
        </tbody>
      </table>
    </div>
    <p class="chart-foot">Sorting by Pandemics does nothing. The last four rows are reference baselines: a summer intern, an unattended golden retriever, the office fridge and you.</p>
  </div>
</section>
`;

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
