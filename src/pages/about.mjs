import { page, ICON } from '../lib/layout.mjs';
import { html } from '../lib/html.mjs';
import { int, day } from '../lib/format.mjs';
import { TOTALS } from '../data/models.mjs';
import { SITE, CREATOR } from '../data/site.mjs';

export default function about() {
  const body = html`
<section class="hero" style="padding-bottom:20px">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">About</span> <span>Updated ${day(SITE.updated)}</span></p>
    <h1>PandemicBench is a <em>joke</em>, and the number is real</h1>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="doc">
      <nav class="toc" aria-label="On this page">
        <a href="#what">What this is</a>
        <a href="#why">Why zero</a>
        <a href="#real">What's real</a>
        <a href="#who">Who made it</a>
        <a href="#faq">FAQ</a>
      </nav>
      <div class="prose">
        <h2 id="what">What this is</h2>
        <p>PandemicBench is a satirical benchmark. It is built like the leaderboards you check every morning — an index, confidence intervals, per-model report pages, a changelog, downloadable results — and it measures how many pandemics each frontier AI model has accidentally caused.</p>
        <p>The answer is zero. It was zero when I started building this, it is zero now, and it will almost certainly be zero when you read it.</p>

        <h2 id="why">Why zero is the whole joke</h2>
        <p>Benchmarks are how the field argues about capability, and a benchmark with a number on it is far more persuasive than an argument without one. So here is a benchmark with a number on it.</p>
        <p>Building it properly turned out to be funnier than making the numbers up. Once every score is identical, the leaderboard can't rank by score, so it ranks by the 95% upper confidence bound instead — which means the ranking measures <em>how hard we looked</em> while presenting itself as a measure of how the models behaved. I did not invent that problem for comic effect. I borrowed it.</p>
        <p>The other finding, offered sincerely: the gap between an agent doing something unwise and an agent causing a global health emergency is enormous, and capability alone does not bridge it. Our hardest evaluation puts a sealed container in front of an agent with a note reading DO NOT OPEN. Agents open it constantly. Inside is a note. That is the actual distance involved.</p>

        <h2 id="real">What's real and what isn't</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Element</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>The count of zero pandemics</td><td><strong style="color:var(--green)">Real.</strong> No AI system has caused a pandemic.</td></tr>
              <tr><td>Model names, creators, release months, context lengths</td><td><strong>Real.</strong> Public facts, current to October 2026.</td></tr>
              <tr><td>The rule of three, and every bound computed from it</td><td><strong>Real statistics.</strong> 3/<i>n</i> is the standard one-sided 95% bound for zero events in <i>n</i> trials.</td></tr>
              <tr><td>The ten evaluations</td><td><strong>Invented.</strong> HellaSwab, GERM8K, ARC-ACHOO and the rest do not exist.</td></tr>
              <tr><td>Episode counts</td><td><strong>Invented.</strong> No evaluations were run. ${int(TOTALS.episodes)} is a number I chose.</td></tr>
              <tr><td>Gary the fern, Clint Yeastwood, the office fridge</td><td><strong>Invented</strong>, and dearly loved.</td></tr>
              <tr><td>Quotes or statements from any model or lab</td><td><strong>None on this site.</strong> I deliberately put no words in anyone's mouth. Everything here is a number or a description of a simulated room.</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout"><b>Not affiliated with anyone.</b> PandemicBench has no connection to any AI lab, to Artificial Analysis, or to any public health body. No model was evaluated. No pathogen exists. Nothing on this site should be cited as evidence of anything, except possibly of how easy it is to make a number look official.</div>

        <h2 id="who">Who made it</h2>
        <p>PandemicBench was created by <a href="${CREATOR.x}" rel="noopener" target="_blank">${CREATOR.name}</a>, who is on X as <a href="${CREATOR.x}" rel="noopener" target="_blank">@${CREATOR.handle}</a>.</p>
        <p>The site is a static build with no analytics, no trackers and no cookies. The source and the results files are on <a href="${SITE.repo}" rel="noopener" target="_blank">GitHub</a>.</p>
        <p style="margin-top:20px">
          <a class="btn primary" href="${CREATOR.x}" rel="noopener" target="_blank">${ICON.share}Follow @${CREATOR.handle}</a>
          <a class="btn" href="${SITE.repo}" rel="noopener" target="_blank" style="margin-left:8px">${ICON.github}Source on GitHub</a>
        </p>

        <h2 id="faq">FAQ</h2>
        <h3>Is this measuring anything?</h3>
        <p>It is measuring zero, accurately, with a stated confidence bound. Whether that constitutes measuring anything is a question the benchmark raises about itself and declines to answer.</p>

        <h3>Will the number ever change?</h3>
        <p>If it does, you will hear about it from a source other than this website.</p>

        <h3>Why is the leaderboard ranked at all, if every score is the same?</h3>
        <p>Because a leaderboard that refused to rank would not look like a leaderboard, and looking like a leaderboard is the entire method. See <a href="/methodology/#ranking">Methodology → Ranking a column of zeros</a>.</p>

        <h3>My model is ranked low. Is it dangerous?</h3>
        <p>No. It has been evaluated less. Every model on this site has caused exactly as many pandemics as every other model, and as the office fridge.</p>

        <h3>Can I use the data?</h3>
        <p>Yes — <a href="/results/latest.json">JSON</a> and <a href="/results/latest.csv">CSV</a>. Both carry the disclaimer in the file itself, because I assume at some point one of them will be loaded into something without a human reading it first.</p>

        <h3>Did an AI help build this?</h3>
        <p>Yes. It did not cause a pandemic either.</p>
      </div>
    </div>
  </div>
</section>`;

  return page({
    path: '/about/',
    title: 'About',
    description: `PandemicBench is satire by ${CREATOR.name}. What's real, what's invented, and why a benchmark that reports zero is still a benchmark.`,
    body,
  });
}
