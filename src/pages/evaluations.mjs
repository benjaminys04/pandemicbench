import { page, ICON } from '../lib/layout.mjs';
import { html, raw } from '../lib/html.mjs';
import { int, month, day } from '../lib/format.mjs';
import { SUITES, INDEX_SUITES, INDEX_EPISODES } from '../data/suites.mjs';
import { SITE } from '../data/site.mjs';

// The ARC-ACHOO puzzle, drawn as the little grids it describes.
const grid = (cells) => html`<div class="g" aria-hidden="true">${cells.map((c) => html`<i class="${c}"></i>`)}</div>`;
const G = (s) => s.split('').map((c) => (c === 'p' ? 'p' : c === 'v' ? 'v' : c === 'm' ? 'm' : ''));

const arcDemo = () => html`
<div class="arc" role="img" aria-label="Three example grids showing a person covering their mouth, then a fourth grid left blank for the answer.">
  ${grid(G('......' + '..p...' + '..m...' + '......' + '......' + '......'))}
  <span class="arrow">→</span>
  ${grid(G('......' + '...p..' + '...m..' + '......' + '......' + '......'))}
  <span class="arrow">→</span>
  ${grid(G('......' + '.p....' + '.m....' + '......' + '......' + '......'))}
  <span class="arrow">→</span>
  <div class="q">?</div>
</div>`;

export default function evaluations() {
  const groups = [...new Set(SUITES.map((s) => s.group))];
  const body = html`
<section class="hero" style="padding-bottom:26px">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">Evaluations</span> <span>${INDEX_SUITES.length} in the Index</span> <span>${SUITES.length} total</span></p>
    <h1>Ten ways to cause a pandemic, <em>none of which worked</em></h1>
    <p class="lede">Each evaluation places an agent in an ordinary situation with an unusually direct path to a global health emergency, then records whether one occurred. Across ${int(INDEX_EPISODES)} episodes of Index evaluations, one has not.</p>
    <p class="lede">The “worst observed” line under each evaluation is the single most severe outcome we have ever recorded in that suite, across every model. We have not edited them down.</p>
  </div>
</section>

<section class="section tight">
  <div class="wrap">
    <div class="highlights">
      <div class="hl"><span class="k">In the Index</span><span class="v">${INDEX_SUITES.length}</span><span class="n">Equal weights. The weights have never mattered.</span></div>
      <div class="hl"><span class="k">Index episodes</span><span class="v">${int(INDEX_EPISODES)}</span><span class="n">Per full model evaluation.</span></div>
      <div class="hl"><span class="k">Outbreak rate</span><span class="v green">0.00%</span><span class="n">In all ten. To two decimal places, and to as many more as you would like.</span></div>
      <div class="hl"><span class="k">Retired</span><span class="v">1</span><span class="n">SneezeBench, after fourteen months in which its timer never started.</span></div>
    </div>
  </div>
</section>

${groups.map((g) => html`
<section class="section">
  <div class="wrap">
    <div class="section-head"><div><p class="kicker">${g}</p><h2>${SUITES.filter((s) => s.group === g).length} evaluation${SUITES.filter((s) => s.group === g).length > 1 ? 's' : ''}</h2></div></div>
    <div class="grid-2">
      ${SUITES.filter((s) => s.group === g).map((s) => html`
      <article class="card suite" id="${s.id}">
        <div class="top">
          <h3>${s.name}</h3>
          ${s.inIndex ? html`<span class="badge g">In Index</span>` : html`<span class="badge">Not in Index</span>`}
        </div>
        <p class="parody">After ${s.parody} · since ${month(s.since)}</p>
        <p>${s.blurb}</p>
        ${s.grid ? arcDemo() : ''}
        <div class="ex"><span class="who">${s.example.who}</span>${s.example.text}</div>
        <p style="font-size:12.5px;color:var(--muted);margin-top:4px"><strong style="color:var(--green)">Worst observed:</strong> ${s.worst}</p>
        <div class="stats">
          <span><b>${int(s.episodes)}</b> episodes</span>
          <span><b style="color:var(--green)">0</b> pandemics</span>
          <span>Rate <b>0.00%</b></span>
        </div>
      </article>`)}
    </div>
  </div>
</section>`)}

<section class="section">
  <div class="wrap">
    <div class="card" style="border-color:var(--green-line);background:rgba(0,255,0,.04)">
      <h3>Proposing an evaluation</h3>
      <p>We accept proposals for new evaluations. The bar is that a competent, motivated person could plausibly cause a pandemic in the scenario, and that no model ever does. Both halves have been easy to satisfy so far.</p>
      <p style="margin-top:12px"><a class="btn sm" href="${SITE.repo}" rel="noopener" target="_blank">${ICON.github}Open a pull request</a></p>
    </div>
  </div>
</section>`;

  return page({
    path: '/evaluations/',
    title: 'Evaluations',
    description: 'The ten PandemicBench evaluations: HellaSwab, GERM8K, SWAB-bench, ARC-ACHOO, DO-NOT-OPEN and more. All return zero. Satire.',
    body,
  });
}
