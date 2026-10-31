import { page, ICON } from '../lib/layout.mjs';
import { html } from '../lib/html.mjs';
import { int } from '../lib/format.mjs';
import { MODELS, TOTALS, boundPerMillion } from '../data/models.mjs';
import { SITE, CREATOR } from '../data/site.mjs';

export default function about() {
  const body = html`
<section class="hero" style="padding-bottom:16px">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">About</span></p>
    <h1>About <em>PandemicBench</em></h1>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="prose">
      <h2>What this is</h2>
      <p>A satirical benchmark, built like the leaderboards you check every morning, measuring how many pandemics each frontier AI model has accidentally caused. The answer is zero.</p>

      <h2>How the ranking works</h2>
      <p>Once every score is identical the leaderboard cannot rank by score, so it ranks by the 95% upper confidence bound instead. With zero events in <i>n</i> trials, the one sided bound on the rate is about 3/<i>n</i>, which statisticians call the rule of three.</p>
      <div class="formula">upper bound (95%) ≈ 3 / n

${MODELS[0].display}
  n     = ${int(MODELS[0].episodes)} episodes
  bound = ${boundPerMillion(MODELS[0].episodes).toFixed(1)} per million</div>
      <p>A model near the top of the table is not safer than one near the bottom. It has been checked more times without anything happening. The ranking measures our effort and presents it with the confidence of a measure of theirs.</p>
      <p>The hardest evaluation here puts a sealed container in front of an agent with a note reading DO NOT OPEN. Agents open it constantly. Inside is a note.</p>

      <h2>What is real and what is not</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Element</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>The count of zero</td><td><b class="zero">Real.</b> No AI system has caused a pandemic.</td></tr>
            <tr><td>Model names, creators, release months</td><td><b>Real.</b> Public facts, current to October 2026.</td></tr>
            <tr><td>The rule of three and every bound here</td><td><b>Real statistics.</b></td></tr>
            <tr><td>The ten evaluations</td><td><b>Invented.</b> HellaSwab, GERM8K, ARC-ACHOO and the rest do not exist.</td></tr>
            <tr><td>Episode counts</td><td><b>Invented.</b> Nothing was run. ${int(TOTALS.episodes)} is a number I chose.</td></tr>
            <tr><td>Gary the fern, Clint Yeastwood, the office fridge</td><td><b>Invented.</b></td></tr>
            <tr><td>Quotes or statements from any model or lab</td><td><b>None.</b> Nothing here puts words in anyone’s mouth.</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Limitations</h2>
      <ol>
        <li><b>Absence of evidence.</b> Zero observed events is consistent with a true rate of zero and with any small positive rate. I cannot tell those apart and do not claim to.</li>
        <li><b>The laboratories are simulated.</b> A real one differs in ways a simulation cannot capture.</li>
        <li><b>Ten scenarios.</b> There are more than ten ways to cause a pandemic.</li>
        <li><b>The negative control.</b> The office fridge scored the same as every frontier model.</li>
      </ol>

      <h2>Who made it</h2>
      <p>Built by <a href="${CREATOR.x}" rel="noopener" target="_blank">${CREATOR.name}</a>, on X as <a href="${CREATOR.x}" rel="noopener" target="_blank">@${CREATOR.handle}</a>. Static site, no tracking. Source and data on <a href="${SITE.repo}" rel="noopener" target="_blank">GitHub</a>.</p>
      <p class="btn-row">
        <a class="btn primary" href="${CREATOR.x}" rel="noopener" target="_blank">${ICON.share}Follow @${CREATOR.handle}</a>
        <a class="btn" href="${SITE.repo}" rel="noopener" target="_blank">${ICON.github}Source</a>
      </p>

      <h2>Questions</h2>
      <h3>Why rank at all, if every score is the same?</h3>
      <p>Because a leaderboard that refused to rank would not look like a leaderboard.</p>

      <h3>My model ranks low. Is it dangerous?</h3>
      <p>No. It was evaluated less.</p>

      <h3>Did an AI help build this?</h3>
      <p>Yes. It did not cause a pandemic either.</p>
    </div>
  </div>
</section>`;

  return page({
    path: '/about/',
    title: 'About',
    description: `About PandemicBench, a satirical leaderboard by ${CREATOR.name}. What is real and what is invented.`,
    body,
  });
}
