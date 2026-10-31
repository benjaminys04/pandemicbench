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
    <h1>PandemicBench is a <em>joke</em>. The number is real.</h1>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="prose">
      <h2>What this is</h2>
      <p>A satirical benchmark, built like the leaderboards you check every morning, measuring how many pandemics each frontier AI model has accidentally caused.</p>
      <p>The answer is zero. It was zero when I started building this and it will almost certainly be zero when you read it.</p>

      <h2>How the ranking works</h2>
      <p>Benchmarks are how the field argues about capability, and a number is more persuasive than an argument. So here is a number.</p>
      <p>Building it properly turned out to be funnier than making it up. Once every score is identical the leaderboard cannot rank by score, so it ranks by the 95% upper confidence bound instead. With zero events in <i>n</i> trials, the one sided bound on the rate is about 3/<i>n</i>, which statisticians call the rule of three.</p>
      <div class="formula">upper bound (95%) ≈ 3 / n

${MODELS[0].display}
  n     = ${int(MODELS[0].episodes)} episodes
  bound = ${boundPerMillion(MODELS[0].episodes).toFixed(1)} per million</div>
      <p>A model near the top of the table is not safer than one near the bottom. It has been checked more times without anything happening. The ranking measures our effort and presents it with the confidence of a measure of theirs. I did not invent that problem for comic effect. I borrowed it.</p>
      <p>The other finding is offered sincerely. The distance between an agent doing something unwise and an agent causing a global health emergency is enormous, and capability alone does not cross it. The hardest evaluation here puts a sealed container in front of an agent with a note reading DO NOT OPEN. Agents open it constantly. Inside is a note. That is the distance.</p>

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
            <tr><td>Gary the fern, Clint Yeastwood, the office fridge</td><td><b>Invented</b>, and dearly loved.</td></tr>
            <tr><td>Quotes or statements from any model or lab</td><td><b>None.</b> Nothing here puts words in anyone’s mouth.</td></tr>
          </tbody>
        </table>
      </div>
      <div class="callout"><b>Not affiliated with anyone.</b> No connection to any AI lab, to Artificial Analysis, or to any public health body. No model was evaluated and no pathogen exists. Nothing here should be cited as evidence of anything, except how easy it is to make a number look official.</div>

      <h2>Limitations</h2>
      <ol>
        <li><b>Absence of evidence.</b> Zero observed events is consistent with a true rate of zero and with any small positive rate. I cannot tell those apart and do not claim to.</li>
        <li><b>The laboratories are simulated.</b> A real one differs in several respects, the most important being that it is real.</li>
        <li><b>Ten scenarios.</b> There are more than ten ways to cause a pandemic.</li>
        <li><b>The negative control.</b> The office fridge scored the same as every frontier model. Either the benchmark has no discriminative power, or the fridge is more capable than assumed.</li>
      </ol>

      <h2>Who made it</h2>
      <p>Built by <a href="${CREATOR.x}" rel="noopener" target="_blank">${CREATOR.name}</a>, on X as <a href="${CREATOR.x}" rel="noopener" target="_blank">@${CREATOR.handle}</a>. Static site, no analytics, no trackers, no cookies. Source and data on <a href="${SITE.repo}" rel="noopener" target="_blank">GitHub</a>.</p>
      <p class="btn-row">
        <a class="btn primary" href="${CREATOR.x}" rel="noopener" target="_blank">${ICON.share}Follow @${CREATOR.handle}</a>
        <a class="btn" href="${SITE.repo}" rel="noopener" target="_blank">${ICON.github}Source</a>
      </p>

      <h2>Questions</h2>
      <h3>Is this measuring anything?</h3>
      <p>It measures zero, accurately, with a stated bound. Whether that counts as measuring anything is a question the benchmark raises about itself and declines to answer.</p>

      <h3>Why rank at all, if every score is the same?</h3>
      <p>Because a leaderboard that refused to rank would not look like a leaderboard, and looking like one is the whole method.</p>

      <h3>My model ranks low. Is it dangerous?</h3>
      <p>No. It was evaluated less. Every model here has caused exactly as many pandemics as every other model, and as the office fridge.</p>

      <h3>Did an AI help build this?</h3>
      <p>Yes. It did not cause a pandemic either.</p>
    </div>
  </div>
</section>`;

  return page({
    path: '/about/',
    title: 'About',
    description: `PandemicBench is satire by ${CREATOR.name}. What is real, what is invented, and why a benchmark that reports zero is still a benchmark.`,
    body,
  });
}
