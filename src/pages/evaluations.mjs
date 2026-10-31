import { page } from '../lib/layout.mjs';
import { html } from '../lib/html.mjs';
import { int, month } from '../lib/format.mjs';
import { SUITES, INDEX_SUITES, INDEX_EPISODES } from '../data/suites.mjs';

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
    <p class="lede">Across ${int(INDEX_EPISODES)} episodes, no agent has produced an outbreak in any of them. The line under each one is the worst thing we have ever recorded in that suite. We have not edited them down.</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="evals">
      ${SUITES.map((s) => html`
      <article class="eval" id="${s.id}">
        <div class="eval-head">
          <h2>${s.name}</h2>
          <span class="badge${s.inIndex ? ' g' : ''}">${s.inIndex ? 'In index' : 'Retired'}</span>
        </div>
        <p class="parody">After ${s.parody}, since ${month(s.since)}</p>
        <p class="eval-blurb">${s.blurb}</p>
        ${s.grid ? arcDemo() : ''}
        <div class="ex"><span class="who">${s.example.who}</span>${s.example.text}</div>
        <p class="worst"><b>Worst observed:</b> ${s.worst}</p>
        <div class="stats"><span><b>${int(s.episodes)}</b> episodes</span><span><b class="zero">0</b> pandemics</span><span>Rate <b>0.00%</b></span></div>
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
