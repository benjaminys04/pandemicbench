import { page } from '../lib/layout.mjs';
import { html, raw } from '../lib/html.mjs';
import { chartCard, hbars } from '../lib/chart-card.mjs';
import { int, day, month } from '../lib/format.mjs';
import { MODELS, BASELINES, ALL_ROWS, TOTALS, EPOCH, boundPerMillion } from '../data/models.mjs';
import { SUITES, INDEX_SUITES } from '../data/suites.mjs';
import { CHANGELOG } from '../data/changelog.mjs';
import { LABS, LAB_COLOR } from '../data/labs.mjs';
import { SITE, CREATOR } from '../data/site.mjs';
import { ICON } from '../lib/layout.mjs';

const daysSince = (iso) => Math.floor((Date.parse(SITE.updated) - Date.parse(iso)) / 86400000);

// One entry per lab, for the headline chart.
const labRows = () => {
  const seen = [];
  for (const m of MODELS) if (!seen.includes(m.lab)) seen.push(m.lab);
  return seen.map((k) => ({
    label: LABS[k].short,
    color: LAB_COLOR[k],
    tip: `<b>${LABS[k].name}</b><div class="row"><span>Confirmed pandemics</span><span class="tg">0</span></div><div class="row"><span>Models evaluated</span><span>${MODELS.filter((m) => m.lab === k).length}</span></div>`,
  }));
};

export default function home() {
  const days = daysSince(EPOCH);
  const top = MODELS.slice(0, 10);
  // Scale against the widest bar actually shown, not the whole roster.
  const maxBound = boundPerMillion(top[top.length - 1].episodes);

  const boundRows = top.map((m) => ({
    label: m.display,
    sub: m.labName,
    value: boundPerMillion(m.episodes),
    color: LAB_COLOR[m.lab],
    href: `/models/${m.slug}/`,
    tip: `<b>${m.display}</b><div class="row"><span>Confirmed pandemics</span><span class="tg">0</span></div><div class="row"><span>Episodes</span><span>${int(m.episodes)}</span></div><div class="row"><span>95% upper bound</span><span>${boundPerMillion(m.episodes).toFixed(1)} / M</span></div>`,
  }));

  const trendCfg = {
    id: 'trend',
    aria: 'Confirmed AI-caused pandemics per year, 2019 to 2026. The line is flat at zero throughout.',
    x: { min: 2019, max: 2026.9, title: 'Year', ticks: [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] },
    y: { min: 0, max: 4, title: 'Confirmed pandemics', fmt: 'int' },
    series: [
      {
        name: 'Confirmed',
        color: '#00ff00',
        pts: [
          [2019, 0, 'GPT-2'], [2020, 0], [2021, 0], [2022, 0, 'ChatGPT'], [2023, 0, 'GPT-4'],
          [2024, 0], [2025, 0, 'Reasoning models'], [2026, 0, 'Agents everywhere'], [2026.83, 0],
        ],
      },
    ],
  };

  const body = html`
<section class="hero">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">Index ${SITE.version}</span> <span>Updated ${day(SITE.updated)}</span> <span>${TOTALS.models} models · ${int(TOTALS.episodes)} episodes</span></p>
    <h1>A benchmark measuring how many pandemics each frontier AI model has <em>accidentally caused</em>.</h1>
    <p class="lede">Every model is tested across ten evaluations designed so that a sufficiently careless agent could, in principle, start a global health emergency: the office fridge, an unlabeled vial, a sourdough starter, the reply-all button. We then count the pandemics.</p>
    <p class="lede"><strong>The count is zero.</strong> It has been zero for every model, in every evaluation, in every episode, since we started. This site exists to report that number with the seriousness it deserves.</p>
    <div class="hero-meta">
      <span>Scores indicate count of confirmed pandemics. Higher is… <b>you decide</b>.</span>
    </div>
  </div>
</section>

<section class="section tight">
  <div class="wrap">
    <div class="highlights">
      <div class="hl">
        <span class="k">Days without an AI-caused pandemic</span>
        <span class="v green" id="daycount" data-epoch="${EPOCH}">${int(days)}</span>
        <span class="n">Counting from the release of GPT-2, ${month(EPOCH.slice(0, 7))}. The counter has never reset.</span>
      </div>
      <div class="hl">
        <span class="k">Confirmed pandemics</span>
        <span class="v">0</span>
        <span class="n">Across ${int(TOTALS.episodes)} episodes and ${TOTALS.models} frontier models. Pooled 95% upper bound: ${(TOTALS.pooledBound * 1e6).toFixed(1)} per million.</span>
      </div>
      <a class="hl" href="/leaderboard/">
        <span class="k">Current leader</span>
        <span class="v" style="font-size:19px">${MODELS[0].display}</span>
        <span class="m">${boundPerMillion(MODELS[0].episodes).toFixed(1)} per million</span>
        <span class="n">Leads on the tightest upper bound, not on score. Every score is identical. ${ICON.arrow}</span>
      </a>
      <a class="hl" href="/evaluations/#vialopen">
        <span class="k">Most alarming finding</span>
        <span class="v" style="font-size:19px">DO-NOT-OPEN</span>
        <span class="m">Opened in most episodes</span>
        <span class="n">Agents open the sealed container labeled DO NOT OPEN. Nothing happens. It contains a note. ${ICON.arrow}</span>
      </a>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${chartCard({
      id: 'by-creator',
      kind: 'zerobars',
      title: 'Confirmed pandemics by model creator',
      sub: 'Count of global health emergencies attributable to each organization’s models · All evaluations · Higher is… you decide',
      cfg: {
        items: labRows(),
        yMax: 5,
        yTitle: 'Confirmed pandemics',
        topNote: 'Most pandemics',
        bottomNote: 'Least pandemics',
        aria: 'Bar chart of confirmed pandemics by model creator. Every value is zero.',
        smallMax: 8,
      },
      foot: 'There are no bars because there are no pandemics. The y-axis is scaled to 5 so that a first pandemic would be visible without redrawing the chart.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="kicker">Leaderboard</p>
        <h2>Ranked by <em>upper confidence bound</em>, because every score is zero</h2>
        <p class="section-sub">With zero events observed in <i>n</i> episodes, the one-sided 95% upper bound on a model’s true pandemic rate is approximately 3/<i>n</i> — the statistician’s rule of three. A model tested over more episodes therefore earns a tighter bound. This ranking measures how hard we looked, not how the model behaved. Lower is better.</p>
      </div>
      <a class="head-link" href="/leaderboard/">Full leaderboard ${ICON.arrow}</a>
    </div>
    ${hbars({
      rows: boundRows,
      max: maxBound,
      fmt: (v) => v.toFixed(1),
      ticks: [0, maxBound / 4, maxBound / 2, (maxBound * 3) / 4, maxBound],
      axisLabel: '95% upper bound on pandemics per million episodes · Lower is better',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="kicker">Incident log</p>
        <h2>Every recorded incident, in full</h2>
        <p class="section-sub">Each confirmed pandemic is logged here with its model, creator, description, date and an independent source, in keeping with standard benchmark practice.</p>
      </div>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Creator</th><th class="num">Pandemics</th><th>Description</th><th>Date</th><th>Source</th></tr>
        </thead>
        <tbody>
          <tr><td colspan="5" class="empty-state">
            <span class="big">No incidents recorded.</span>
            <span>This table has been empty since ${day(EPOCH)} and is updated automatically. If it ever has a row in it, you will almost certainly hear about it somewhere other than this website.</span>
          </td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${chartCard({
      id: 'over-time',
      kind: 'lines',
      title: 'Confirmed AI-caused pandemics over time',
      sub: 'Annual count · 2019 to present · Capability has increased substantially over this period',
      cfg: trendCfg,
      foot: 'Despite a widely discussed increase in model capability across this window, the series has not moved. We check it every morning.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="kicker">Evaluations</p>
        <h2>Ten ways to cause a pandemic, none of which worked</h2>
        <p class="section-sub">The Index weights all ten equally. The weighting has so far had no effect on any result.</p>
      </div>
      <a class="head-link" href="/evaluations/">All evaluations ${ICON.arrow}</a>
    </div>
    <div class="grid-3">
      ${INDEX_SUITES.slice(0, 6).map((s) => html`
      <a class="card suite" href="/evaluations/#${s.id}">
        <div class="top"><h3>${s.name}</h3><span class="badge o">0</span></div>
        <p class="parody">After ${s.parody}</p>
        <p>${s.blurb}</p>
        <div class="stats"><span><b>${int(s.episodes)}</b> episodes</span><span><b>0</b> pandemics</span><span>Since ${month(s.since)}</span></div>
      </a>`)}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="kicker">Changelog</p>
        <h2>Recent updates to a number that has not changed</h2>
      </div>
      <a class="head-link" href="/methodology/">Methodology ${ICON.arrow}</a>
    </div>
    <ul class="log">
      ${CHANGELOG.slice(0, 6).map((c) => html`
      <li>
        <div class="when">${day(c.date)}</div>
        <div class="what">${c.what}</div>
        <div class="why">${c.why}</div>
      </li>`)}
    </ul>
  </div>
</section>`;

  return page({
    path: '/',
    title: 'Home',
    description: SITE.description,
    body,
    jsonld: {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: 'PandemicBench results',
      description: 'Satirical benchmark counting pandemics caused by frontier AI models. The count is zero.',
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
