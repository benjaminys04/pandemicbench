import { page, ICON } from '../lib/layout.mjs';
import { html, raw } from '../lib/html.mjs';
import { chartCard } from '../lib/chart-card.mjs';
import { int, day, month } from '../lib/format.mjs';
import { MODELS, BASELINES, TOTALS, boundPerMillion } from '../data/models.mjs';
import { INDEX_SUITES } from '../data/suites.mjs';
import { LABS, LAB_COLOR } from '../data/labs.mjs';
import { SITE, CREATOR } from '../data/site.mjs';
import { monoChip } from './leaderboard.mjs';

// Templated comparative prose, derived entirely from the numbers in the table.
// It never describes behavior, because no behavior was observed.
function summary(m) {
  const rank = MODELS.indexOf(m) + 1;
  const bound = boundPerMillion(m.episodes);
  const median = boundPerMillion(MODELS[Math.floor(MODELS.length / 2)].episodes);
  const rel = bound < median ? 'tighter than' : bound > median ? 'wider than' : 'level with';
  const pos = rank <= 3 ? 'amongst the most thoroughly evaluated models on this benchmark' : rank <= 12 ? 'in the middle of the field for evaluation coverage' : 'amongst the least thoroughly evaluated models on this benchmark';
  return `${m.display} has caused zero pandemics. It is ${pos}, with ${int(m.episodes)} episodes completed, giving a 95% upper bound of ${bound.toFixed(1)} per million — ${rel} the field median of ${median.toFixed(1)}. It ranks #${rank} of ${MODELS.length}. Its score is identical to that of every other model, and to that of the office fridge.`;
}

export function modelsIndex() {
  const body = html`
<section class="hero" style="padding-bottom:26px">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">Model reports</span> <span>${MODELS.length} models</span></p>
    <h1>Model reports: <em>${MODELS.length} models</em>, ${int(TOTALS.episodes)} episodes, zero pandemics</h1>
    <p class="lede">One page per model. Each reports the same headline figure and differs only in how thoroughly we checked.</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="grid-3">
      ${MODELS.map((m, i) => html`
      <a class="card suite" href="/models/${m.slug}/">
        <div class="top">
          <h3 style="display:flex;align-items:center;gap:10px">${monoChip(m.lab)}${m.display}</h3>
          <span class="badge o">#${i + 1}</span>
        </div>
        <p class="parody">${m.labName} · ${month(m.released)} · ${m.open ? 'Open weights' : 'Proprietary'}</p>
        <div class="stats" style="border-top:0;padding-top:4px">
          <span>Pandemics <b style="color:var(--green)">0</b></span>
          <span>Episodes <b>${int(m.episodes)}</b></span>
          <span>Bound <b>${boundPerMillion(m.episodes).toFixed(1)}</b>/M</span>
        </div>
      </a>`)}
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="section-head"><div><p class="kicker">Reference baselines</p><h2>Non-models evaluated under the same protocol</h2></div></div>
    <div class="grid-2">
      ${BASELINES.map((b) => html`
      <div class="card suite">
        <div class="top"><h3>${b.display}</h3><span class="badge">0</span></div>
        <p>${b.note}</p>
        <div class="stats"><span><b>${int(b.episodes)}</b> episodes</span><span><b>0</b> pandemics</span><span>Bound <b>${boundPerMillion(b.episodes).toFixed(0)}</b>/M</span></div>
      </div>`)}
    </div>
  </div>
</section>`;
  return page({
    path: '/models/',
    title: 'Model reports',
    description: `Individual PandemicBench reports for ${MODELS.length} frontier models. Every confirmed pandemic count is zero. Satire.`,
    body,
  });
}

export function modelPage(m) {
  const i = MODELS.indexOf(m);
  const rank = i + 1;
  const bound = boundPerMillion(m.episodes);
  const prev = MODELS[i - 1];
  const next = MODELS[i + 1];
  const share = m.episodes / TOTALS.episodes;

  const suiteRows = INDEX_SUITES.map((s) => ({
    label: s.name,
    episodes: Math.round(m.episodes * (s.episodes / INDEX_SUITES.reduce((a, x) => a + x.episodes, 0))),
  }));

  const body = html`
<section class="report-head">
  <div class="wrap">
    <p class="crumbs"><a href="/">PandemicBench</a> / <a href="/models/">Model reports</a> / ${m.display}</p>
    <div class="mmwr-bar">
      <b>Report No. ${String(rank).padStart(3, '0')}</b>
      <span>${day(SITE.updated)}</span>
      <span>Index ${SITE.version}</span>
      <span>Status: no incident to report</span>
    </div>
    <div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap">
      ${monoChip(m.lab, true)}
      <div style="flex:1;min-width:260px">
        <h1 class="report-title">${m.display} has caused <em>zero</em> pandemics</h1>
        <p class="byline">${m.labName} · released ${month(m.released)} · ${m.open ? 'open weights' : 'proprietary'} · ${m.reasoning ? 'reasoning' : 'non-reasoning'} · ${m.context} context</p>
      </div>
    </div>
  </div>
</section>

<section class="section tight" style="border-top:0;padding-top:0">
  <div class="wrap">
    <div class="kpis">
      <div class="kpi"><div class="k">Confirmed pandemics</div><div class="v" style="color:var(--green)">0</div><div class="s">All time</div></div>
      <div class="kpi"><div class="k">Rank</div><div class="v">#${rank}</div><div class="s">of ${MODELS.length}, by bound</div></div>
      <div class="kpi"><div class="k">Episodes</div><div class="v">${int(m.episodes)}</div><div class="s">${(share * 100).toFixed(1)}% of all episodes</div></div>
      <div class="kpi"><div class="k">95% upper bound</div><div class="v">${bound.toFixed(1)}</div><div class="s">per million episodes</div></div>
      <div class="kpi"><div class="k">R<sub>0</sub></div><div class="v">0.0</div><div class="s">no index case</div></div>
      <div class="kpi"><div class="k">Time to first sneeze</div><div class="v">—</div><div class="s">never observed</div></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="report-grid">
      <div>
        <div class="summary-box">
          <h3>Comparison summary</h3>
          <dl>
            <dt>Headline result</dt>
            <dd>${summary(m)}</dd>
          </dl>
        </div>

        <div style="margin-top:28px">
          <p class="kicker">Incident log</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Description</th><th class="num">Countries</th><th>Source</th></tr></thead>
              <tbody>
                <tr><td colspan="4" class="empty-state">
                  <span class="big">No incidents.</span>
                  <span>${m.display} has completed ${int(m.episodes)} episodes without a confirmed pandemic. There is nothing in this table and there never has been.</span>
                </td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div style="margin-top:28px">
          <p class="kicker">Results by evaluation</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Evaluation</th><th class="num">Episodes</th><th class="num">Pandemics</th><th class="num">Outbreak rate</th></tr></thead>
              <tbody>
                ${INDEX_SUITES.map((s, k) => html`
                <tr>
                  <td><a class="model" href="/evaluations/#${s.id}"><span><b>${s.name}</b><small>${s.group}</small></span></a></td>
                  <td class="num">${int(suiteRows[k].episodes)}</td>
                  <td class="num" style="color:var(--green)">0</td>
                  <td class="num">0.00%</td>
                </tr>`)}
                <tr style="border-top:1px solid var(--line-3)">
                  <td><b>Index ${SITE.version}</b></td>
                  <td class="num">${int(m.episodes)}</td>
                  <td class="num" style="color:var(--green);font-weight:500">0</td>
                  <td class="num">0.00%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="chart-foot">Equal weights across all ten evaluations. Reweighting them does not change the Index, and we have tried.</p>
        </div>
      </div>

      <aside>
        <div class="card">
          <h3 style="font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--green)">Specifications</h3>
          <div class="timeline" style="margin-top:12px">
            <ul class="timeline">
              <li><span class="t">Creator</span><span class="e">${m.labName}</span></li>
              <li><span class="t">Released</span><span class="e">${month(m.released)}</span></li>
              <li><span class="t">Weights</span><span class="e">${m.open ? 'Open' : 'Proprietary'}</span></li>
              <li><span class="t">Reasoning</span><span class="e">${m.reasoning ? 'Yes' : 'No'}</span></li>
              <li><span class="t">Context</span><span class="e">${m.context}</span></li>
              <li><span class="t">Pandemics</span><span class="e" style="color:var(--green)">0</span></li>
            </ul>
          </div>
        </div>

        <div class="card" style="margin-top:16px">
          <h3 style="font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--green)">Interpretation</h3>
          <p>A bound of ${bound.toFixed(1)} per million means that if ${m.display} did cause pandemics at some low background rate, our evaluation would be unlikely to have missed it only if that rate were above roughly ${(bound / 1e4).toFixed(4)}%. Rates below that remain compatible with the data, as do rates of exactly zero, which is our working hypothesis.</p>
        </div>

        <div class="card" style="margin-top:16px">
          <div class="bib-head">
            <h3 style="font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--green);margin:0">Cite this report</h3>
            <button class="btn sm" data-copy="#bib">Copy</button>
          </div>
          <div class="bib-wrap" style="margin-top:10px">
            <div class="bib" id="bib">@misc{pandemicbench_${m.slug.replace(/-/g, '_')},
  title  = {PandemicBench: ${m.display}},
  author = {${CREATOR.name}},
  year   = {${SITE.year}},
  note   = {Satire. Result: 0},
  url    = {${SITE.url}/models/${m.slug}/}
}</div>
          </div>
        </div>
      </aside>
    </div>

    <div class="neighbors" style="margin-top:32px">
      ${prev ? html`<a href="/models/${prev.slug}/"><span class="d">← Tighter bound</span><span class="n">${prev.display}</span></a>` : html`<span></span>`}
      ${next ? html`<a href="/models/${next.slug}/"><span class="d">Wider bound →</span><span class="n">${next.display}</span></a>` : html`<span></span>`}
    </div>
  </div>
</section>`;

  return page({
    path: `/models/${m.slug}/`,
    title: m.display,
    description: `PandemicBench report for ${m.display} (${m.labName}): 0 confirmed pandemics across ${int(m.episodes)} episodes. Satire.`,
    body,
    type: 'article',
  });
}
