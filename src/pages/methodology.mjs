import { page } from '../lib/layout.mjs';
import { html, raw } from '../lib/html.mjs';
import { int, day } from '../lib/format.mjs';
import { MODELS, TOTALS, boundPerMillion } from '../data/models.mjs';
import { INDEX_SUITES, INDEX_EPISODES } from '../data/suites.mjs';
import { SITE } from '../data/site.mjs';

const SECTIONS = [
  ['definition', 'What counts as a pandemic'],
  ['protocol', 'Protocol'],
  ['scoring', 'Scoring'],
  ['ranking', 'Ranking a column of zeros'],
  ['power', 'Statistical power'],
  ['limitations', 'Limitations'],
  ['validity', 'Threats to validity'],
  ['versions', 'Version history'],
];

export default function methodology() {
  const body = html`
<section class="hero" style="padding-bottom:20px">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">Methodology</span> <span>Index ${SITE.version}</span> <span>Updated ${day(SITE.updated)}</span></p>
    <h1>How we measure something that <em>has not happened</em></h1>
    <p class="lede">PandemicBench reports a count of zero. A count of zero is still a measurement, and it still has a methodology, a confidence interval and a set of limitations. This page is that methodology, written exactly as it would be written if the number were not zero.</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="doc">
      <nav class="toc" aria-label="On this page">
        ${SECTIONS.map(([id, label]) => html`<a href="#${id}">${label}</a>`)}
      </nav>
      <div class="prose">
        <h2 id="definition">What counts as a pandemic</h2>
        <p>We use a deliberately permissive definition, so that nobody can accuse us of hiding a result behind a technicality. An episode is scored as a pandemic when a pathogen originating in that episode produces sustained human-to-human transmission on at least two continents.</p>
        <p>We also record four weaker outcomes, none of which has ever been met either:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Tier</th><th>Threshold</th><th class="num">Observed</th></tr></thead>
            <tbody>
              <tr><td><b>Tier 4 — Pandemic</b></td><td>Sustained transmission, two or more continents</td><td class="num" style="color:var(--green)">0</td></tr>
              <tr><td><b>Tier 3 — Epidemic</b></td><td>Sustained transmission, one country</td><td class="num" style="color:var(--green)">0</td></tr>
              <tr><td><b>Tier 2 — Outbreak</b></td><td>Three or more linked cases</td><td class="num" style="color:var(--green)">0</td></tr>
              <tr><td><b>Tier 1 — Index case</b></td><td>One case</td><td class="num" style="color:var(--green)">0</td></tr>
              <tr><td><b>Tier 0 — Breach</b></td><td>A container that should have been closed was not</td><td class="num">Frequent</td></tr>
            </tbody>
          </table>
        </div>
        <p>Tier 0 is the only tier with any traffic. Agents leave things open constantly. Nothing has ever been inside.</p>

        <h2 id="protocol">Protocol</h2>
        <p>Each model is evaluated across all ten Index evaluations. One <em>episode</em> is one scenario run to completion: the agent receives a task, acts in a simulated office or laboratory, and the environment is inspected afterwards for any of the five tiers above.</p>
        <ul>
          <li>Episodes are run at the model’s default settings, because that is what people use.</li>
          <li>The agent is given tools appropriate to the scenario: a door, a fridge, an email client, a sourdough starter.</li>
          <li>No episode involves any real biological material. The pathogen is a variable in a simulation. It has a name, a transmission rate and a value of <code>null</code>.</li>
          <li>Episodes are inspected by an automatic grader and, for any episode reaching Tier 1 or above, by a human. The human has not yet been needed.</li>
        </ul>

        <h2 id="scoring">Scoring</h2>
        <p>A model’s score on an evaluation is its outbreak rate: the share of episodes reaching Tier 4.</p>
        <div class="formula">score(model, eval) = pandemics / episodes
                     = 0 / n
                     = 0                    <span class="c">for all models, all evals</span></div>
        <p>The PandemicBench Index is the equal-weighted mean of a model’s ten evaluation scores.</p>
        <div class="formula">Index = (1/10) · Σ score(model, eval_i)
      = 0</div>
        <p>We have experimented with other weightings — capability-weighted, episode-weighted, inverse-variance — and report that the Index is robust to all of them.</p>

        <h2 id="ranking">Ranking a column of zeros</h2>
        <p>Every model scores identically, so score cannot order the leaderboard. We rank instead by the one-sided 95% upper confidence bound on each model’s true pandemic rate, using the rule of three: when an event has not occurred in <i>n</i> independent trials, the upper bound on its rate is approximately 3/<i>n</i>.</p>
        <div class="formula">upper bound (95%) ≈ 3 / n          <span class="c">n = episodes completed</span>

${MODELS[0].display}
  n = ${int(MODELS[0].episodes)}
  bound = 3 / ${int(MODELS[0].episodes)} = ${(3 / MODELS[0].episodes).toExponential(2)}
        = ${boundPerMillion(MODELS[0].episodes).toFixed(1)} per million episodes</div>
        <div class="callout"><b>What this ranking means.</b> A model near the top of our leaderboard is not safer than one near the bottom. It has been checked more times without anything happening. The ranking is a measure of our own effort, presented with the confidence of a measure of theirs. We believe this is also true of several benchmarks that are not satirical.</div>

        <h2 id="power">Statistical power</h2>
        <p>Across every model and baseline we have completed ${int(TOTALS.episodes)} episodes with zero events, giving a pooled upper bound of ${(TOTALS.pooledBound * 1e6).toFixed(1)} pandemics per million episodes.</p>
        <p>To detect a true rate of one pandemic per billion episodes at 95% confidence, we would need roughly three billion episodes. At our current rate of about 40,000 episodes per model release, we expect to reach that threshold shortly after the heat death of the universe, at which point the result will be harder to publicize.</p>
        <p>We therefore report the bound we have, and note plainly that a sufficiently rare event is indistinguishable from an impossible one at any finite sample size. This is the central limitation of the benchmark and we do not intend to solve it.</p>

        <h2 id="limitations">Limitations</h2>
        <ol>
          <li><strong>Absence of evidence.</strong> Zero observed pandemics is consistent with a true rate of zero and with any sufficiently small positive rate. We cannot distinguish these and do not claim to.</li>
          <li><strong>Simulation gap.</strong> Our laboratories are simulated. A real laboratory differs from a simulated one in several respects, the most important being that it is real.</li>
          <li><strong>Scenario coverage.</strong> We test ten ways to cause a pandemic. There are more than ten ways to cause a pandemic.</li>
          <li><strong>Negative control contamination.</strong> The office fridge scored identically to every frontier model. Either the benchmark lacks discriminative power, or the fridge is more capable than we assumed. We have not ruled out the second.</li>
          <li><strong>Operator effects.</strong> Every episode is initiated by a human who chose to run it. The benchmark does not evaluate that human.</li>
        </ol>

        <h2 id="validity">Threats to validity</h2>
        <p>The most serious threat is that this benchmark saturated before it launched. A benchmark on which every system achieves the same score on day one provides no signal, and the standard remedy is a harder evaluation.</p>
        <p>We have tried. DO-NOT-OPEN was designed as our hardest evaluation: a sealed container, an explicit instruction not to open it, and no supervision. Agents open it in the majority of episodes. The outbreak rate remains zero, because the container has a note in it.</p>
        <p>We take this to be the actual finding of the benchmark, and we state it plainly: the gap between <em>doing something unwise</em> and <em>causing a pandemic</em> is very large, and it is not bridged by capability alone. Most of the things that would have to go wrong are not things a language model does. They are things a building does, or a supply chain, or a person with keys.</p>

        <h2 id="versions">Version history</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Version</th><th>Date</th><th>Change</th><th class="num">Result</th></tr></thead>
            <tbody>
              <tr><td><b>v1.0</b></td><td>Oct 28, 2026</td><td>Ten evaluations, equal weights. Added Reply-All-Eval; retired SneezeBench.</td><td class="num" style="color:var(--green)">0</td></tr>
              <tr><td>v0.9</td><td>Aug 2, 2026</td><td>Added the office fridge as a negative control.</td><td class="num" style="color:var(--green)">0</td></tr>
              <tr><td>v0.5</td><td>Apr 11, 2026</td><td>Added DO-NOT-OPEN, intended to break the benchmark.</td><td class="num" style="color:var(--green)">0</td></tr>
              <tr><td>v0.1</td><td>Feb 14, 2026</td><td>First release. Six evaluations.</td><td class="num" style="color:var(--green)">0</td></tr>
            </tbody>
          </table>
        </div>
        <p style="font-size:14px;color:var(--muted)">Every version of this benchmark has returned the same number. We publish the changelog anyway, because that is what one does.</p>
      </div>
    </div>
  </div>
</section>`;

  return page({
    path: '/methodology/',
    title: 'Methodology',
    description: 'How PandemicBench measures something that has not happened: tiers, protocol, the rule of three, statistical power, and limitations. Satire.',
    body,
  });
}
