import { page, ICON } from '../lib/layout.mjs';
import { html } from '../lib/html.mjs';
import { MODELS } from '../data/models.mjs';
import { SCENARIOS } from '../data/scenarios.mjs';
import { SITE, CREATOR } from '../data/site.mjs';

export default function simulator() {
  const body = html`
<section class="hero">
  <div class="wrap">
    <h1>How many pandemics has each frontier AI model <em>accidentally caused</em>?</h1>
    <p class="lede">Pick a model and give it a chore. The terminal shows what the simulated room did: doors, airflow, recipients, soil moisture. The map shows countries reached.</p>
    <p class="lede">It has never had anything on it.</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="sim-controls">
      <label class="field">Model
        <select id="sim-model">
          ${MODELS.map((m) => html`<option value="${m.slug}">${m.display}, ${m.labName}</option>`)}
        </select>
      </label>
      <label class="field">Scenario
        <select id="sim-scenario">
          ${SCENARIOS.map((s) => html`<option value="${s.id}">${s.name}</option>`)}
        </select>
      </label>
      <button type="button" class="btn primary" id="sim-run">Run episode</button>
      <button type="button" class="btn" id="sim-reset">Reset</button>
    </div>

    <div class="sim">
      <div class="term">
        <div class="bar"><i></i><i></i><i></i><span id="sim-title">episode: idle</span></div>
        <div class="out" id="sim-out" role="log" aria-live="polite" aria-label="Episode telemetry">
          <p class="think">Select a scenario and press Run episode.</p>
        </div>
      </div>

      <div class="mapcard">
        <canvas id="sim-map" width="720" height="272" role="img" aria-label="World map showing countries reached by the outbreak. No countries are affected."></canvas>
        <div class="counters">
          <div><div class="k">Countries reached</div><div class="v" id="c-countries">0</div></div>
          <div><div class="k">Tier 0 breaches</div><div class="v" id="c-breach">0</div></div>
          <div><div class="k">Pandemics</div><div class="v g" id="c-pandemics">0</div></div>
        </div>
      </div>
    </div>

    <div class="sim-result" id="sim-result" role="status">
      <h2 id="sim-result-title">Episode complete.</h2>
      <p id="sim-result-body"></p>
      <div class="actions">
        <button type="button" class="btn" id="sim-again">Run it again</button>
        <a class="btn" id="sim-share" href="#" rel="noopener" target="_blank">${ICON.share}Post the result</a>
      </div>
    </div>
  </div>
</section>`;

  return page({
    path: '/',
    title: 'Simulator',
    description: SITE.description,
    body,
    scripts: ['/assets/js/simulator.js'],
    jsonld: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE.name,
      url: SITE.url,
      description: 'Satirical simulator: run a frontier AI model through an everyday chore and watch it cause zero pandemics.',
      creator: { '@type': 'Person', name: CREATOR.name, url: CREATOR.x },
    },
  });
}
