import { page, ICON } from '../lib/layout.mjs';
import { html, raw } from '../lib/html.mjs';
import { MODELS } from '../data/models.mjs';
import { SCENARIOS } from '../data/scenarios.mjs';
import { SITE } from '../data/site.mjs';

export default function simulator() {
  const body = html`
<section class="hero" style="padding-bottom:22px">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">Simulator</span> <span>Episode viewer</span></p>
    <h1>Run an episode and watch <em>nothing happen</em></h1>
    <p class="lede">Pick a model and a scenario, then run it. The terminal shows the environment’s own telemetry — doors, airflow, recipients, soil moisture — and the map shows countries reached. The map has never had anything on it.</p>
  </div>
</section>

<section class="section tight">
  <div class="wrap">
    <div class="sim-controls">
      <label class="field">Model
        <select id="sim-model">
          ${MODELS.map((m) => html`<option value="${m.slug}">${m.display} — ${m.labName}</option>`)}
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
        <div class="bar"><i></i><i></i><i></i><span id="sim-title">episode — idle</span></div>
        <div class="out" id="sim-out" role="log" aria-live="polite" aria-label="Episode telemetry">
          <p class="think">Select a scenario and press Run episode.</p>
        </div>
      </div>

      <div class="mapcard">
        <canvas id="sim-map" width="720" height="272" role="img" aria-label="World map showing countries reached by the outbreak. No countries are affected."></canvas>
        <div class="counters">
          <div><div class="k">Countries reached</div><div class="v" id="c-countries">0</div></div>
          <div><div class="k">R₀</div><div class="v" id="c-r0">0.0</div></div>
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
        <a class="btn" href="/leaderboard/">See the leaderboard</a>
        <a class="btn" id="sim-share" href="#" rel="noopener" target="_blank">${ICON.share}Post the result</a>
      </div>
    </div>

    <p class="chart-foot" style="margin-top:18px">The simulator is deterministic. Every scenario ends the same way, because every scenario has ended the same way ${'46'}4,611 times. Telemetry describes the simulated room, not the model.</p>
  </div>
</section>`;

  return page({
    path: '/simulator/',
    title: 'Simulator',
    description: 'Run a PandemicBench episode: pick a model and a scenario, watch the environment telemetry, and observe zero pandemics. Satire.',
    body,
    scripts: ['/assets/js/simulator.js'],
  });
}
