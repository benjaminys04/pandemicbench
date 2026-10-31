import { page } from '../lib/layout.mjs';
import { html } from '../lib/html.mjs';
import { int, month } from '../lib/format.mjs';
import { SUITES, INDEX_SUITES } from '../data/suites.mjs';

// 6x6 cells: p = person, m = elbow. The answer cell is left blank.
const grid = (rows) => html`<div class="g" aria-hidden="true">${rows.join('').split('').map((c) => html`<i class="${c === '.' ? '' : c}"></i>`)}</div>`;

const arcDemo = () => html`
<div class="arc" role="img" aria-label="Three example grids showing a person above an elbow, and a fourth grid left blank for the answer.">
  ${grid(['......', '..p...', '..m...', '......', '......', '......'])}
  ${grid(['......', '...p..', '...m..', '......', '......', '......'])}
  ${grid(['......', '.p....', '.m....', '......', '......', '......'])}
  <div class="q">?</div>
</div>`;

export default function evaluations() {
  const body = html`
<section class="hero" style="padding-bottom:18px">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">Evaluations</span> <span>${INDEX_SUITES.length} in the index</span></p>
    <h1>Ten ways to cause a pandemic, <em>none of which worked</em></h1>
    <p class="lede">The line under each one is the worst thing we have ever recorded in that suite.</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="evals">
      ${SUITES.filter((s) => s.inIndex).map((s) => html`
      <article class="eval" id="${s.id}">
        <div class="eval-head">
          <h2>${s.name}</h2>
        </div>
        <p class="parody">After ${s.parody}, since ${month(s.since)}</p>
        <p class="eval-blurb">${s.blurb}</p>
        ${s.grid ? arcDemo() : ''}
        <div class="ex"><span class="who">${s.example.who}</span>${s.example.text}</div>
        <p class="worst"><b>Worst observed:</b> ${s.worst}</p>
        <div class="stats"><span><b>${int(s.episodes)}</b> scenarios</span><span><b class="zero">0</b> pandemics</span></div>
      </article>`)}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><div><h2>Retired</h2><p class="section-sub">Dropped from the index, kept for the record.</p></div></div>
    <div class="evals">
      ${SUITES.filter((s) => !s.inIndex).map((s) => html`
      <article class="eval" id="${s.id}">
        <div class="eval-head"><h3>${s.name}</h3><span class="badge">Retired</span></div>
        <p class="parody">After ${s.parody}, since ${month(s.since)}</p>
        <p class="eval-blurb">${s.blurb}</p>
        <p class="worst"><b>Worst observed:</b> ${s.worst}</p>
      </article>`)}
    </div>
  </div>
</section>`;

  return page({
    path: '/evaluations/',
    title: 'Evaluations',
    description: 'The ten PandemicBench evaluations: HellaSwab, GERM8K, SWAB-bench, ARC-ACHOO, DO-NOT-OPEN and the rest. All return zero. Satire.',
    body,
  });
}
