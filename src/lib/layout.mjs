import { html, raw, esc } from './html.mjs';
import { logoSvg } from './logo.mjs';
import { SITE, CREATOR } from '../data/site.mjs';
import { SUITES } from '../data/suites.mjs';
import { TICKER } from '../data/changelog.mjs';

export const ICON = {
  link: raw('<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6.5 9.5l3-3M7 4.5l1.2-1.2a2.6 2.6 0 013.7 3.7L10.7 8.2M9 11.5l-1.2 1.2a2.6 2.6 0 01-3.7-3.7L5.3 7.8"/></svg>'),
  table: raw('<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 6.5h12M2 9.8h12M6.5 6.5V13"/></svg>'),
  share: raw('<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M9.3 6.9L14.2 1h-1.2L8.8 6.1 5.4 1H1.5l5.1 7.4L1.5 15h1.2l4.5-5.2 3.6 5.2h3.9L9.3 6.9zm-1.6 1.9l-.5-.7-4.1-5.9h1.8l3.3 4.7.5.7 4.3 6.2h-1.8L7.7 8.8z"/></svg>'),
  download: raw('<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5v8M4.8 7.5L8 10.7l3.2-3.2M3 13.5h10"/></svg>'),
  arrow: raw('<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5"/></svg>'),
  vial: raw('<svg viewBox="0 0 11 14" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M3 1h5M3.8 1v7.2a1.7 1.7 0 003.4 0V1"/><path d="M3.8 6h3.4" stroke-width="1"/></svg>'),
  github: raw('<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 .2a8 8 0 00-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.5 7.5 0 014 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.6 3.9.3.3.5.8.5 1.5v2.2c0 .2.1.5.6.4A8 8 0 008 .2z"/></svg>'),
};

const NAV = [
  ['/leaderboard/', 'Leaderboard'],
  ['/models/', 'Incident reports'],
  ['/evaluations/', 'Evaluations'],
  ['/simulator/', 'Simulator'],
  ['/methodology/', 'Methodology'],
  ['/about/', 'About'],
];

const vialButton = () => html`<button type="button" class="vial-btn" data-vial aria-label="Do not open (opens a fictional vial)">${ICON.vial}Do not open</button>`;

function header(path) {
  const cur = (href) => (path === href || (href !== '/' && path.startsWith(href)) ? raw(' aria-current="page"') : '');
  return html`
<a class="skip" href="#main">Skip to content</a>
<div class="status" role="note" aria-label="Status">
  <div class="wrap">
    <span class="dot" aria-hidden="true"></span><span class="hide-sm"><b>All systems contagious</b></span>
    <span class="sep hide-sm">/</span><span>Confirmed pandemics: <b class="green">0</b></span>
    <span class="sep hide-sm">/</span>
    <span class="ticker hide-sm" aria-hidden="true"><span>${TICKER.map((t) => html`${t}<i>·</i>`)}${TICKER.map((t) => html`${t}<i>·</i>`)}</span></span>
  </div>
</div>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/" aria-label="PandemicBench home">${raw(logoSvg({ size: 24, label: '' }))}<span class="wordmark">PandemicBench</span></a>
    <button type="button" class="menu-btn" aria-expanded="false" aria-controls="site-nav" data-menu>Menu</button>
    <nav class="nav" id="site-nav" aria-label="Primary">
      ${NAV.map(([href, label]) => html`<a href="${href}"${cur(href)}>${label}</a>`)}
      ${vialButton()}
    </nav>
    ${vialButton()}
  </div>
</header>`;
}

function footer() {
  const groups = [...new Set(SUITES.filter((s) => s.inIndex).map((s) => s.group))];
  return html`
<section class="cta" aria-label="Simulator">
  <div class="wrap">
    <div>
      <h2>Cause your own <span class="green">(fictional)</span> pandemic.</h2>
      <p>Pick a model, give it a chore, and watch the outbreak in the simulator.</p>
    </div>
    <div class="actions"><a class="btn primary" href="/simulator/">Open the simulator</a><a class="btn" href="/leaderboard/">Full leaderboard</a></div>
  </div>
</section>
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="brand" href="/" aria-label="PandemicBench home">${raw(logoSvg({ size: 22, label: '' }))}<span class="wordmark">PandemicBench</span></a>
        ${groups.map((g) => html`
        <div class="group">${g}</div>
        <ul>${SUITES.filter((s) => s.inIndex && s.group === g).map((s) => html`<li><a href="/evaluations/#${s.id}">${s.name}</a><span class="sep">·</span><a class="sub" href="${SITE.repo}">GitHub</a><span class="sep">·</span><a class="sub" href="/methodology/#scoring">Method</a></li>`)}</ul>`)}
      </div>
      <div>
        <h3 class="foot-h">Contribute</h3>
        <p>Open a pull request with results (wear gloves), or DM <a href="${CREATOR.x}" rel="noopener" target="_blank">@${CREATOR.handle}</a> to have your model quarantined.</p>
        <h3 class="foot-h" style="margin-top:22px">Data</h3>
        <ul>
          <li><a href="/results/latest.json">results/latest.json</a></li>
          <li><a href="/results/latest.csv">results/latest.csv</a></li>
          <li><a href="/llms.txt">llms.txt</a> <span class="dim">(for visiting models)</span></li>
        </ul>
      </div>
      <div>
        <h3 class="foot-h">Colophon</h3>
        <p>Newsreader &amp; JetBrains Mono. Numbers from <code>/results</code>. Format lovingly borrowed from the benchmark sites we refresh every morning. Built in a BSL-1 facility (a laptop).</p>
        <h3 class="foot-h" style="margin-top:22px">Created by</h3>
        <div class="made-by">
          <p style="margin:0"><a href="${CREATOR.x}" rel="noopener" target="_blank">${CREATOR.name}</a><br><a class="x-link dim" href="${CREATOR.x}" rel="noopener" target="_blank">${ICON.share}@${CREATOR.handle}</a></p>
        </div>
        <p style="margin-top:12px"><a class="x-link" href="${SITE.repo}" rel="noopener" target="_blank">${ICON.github}Source on GitHub</a></p>
      </div>
    </div>
    <div class="legal">
      <p><strong>PandemicBench is satire.</strong> The ten evaluations and every episode count are invented; no evaluation was ever run and no pathogen exists. The one figure that is not invented is the result: no AI system has caused a pandemic, so every count on this site is zero. Model names, creators and release dates are public fact, and nothing here quotes, paraphrases or attributes any statement to a model or a lab. Not affiliated with or endorsed by any AI lab, Artificial Analysis, the WHO or the CDC.</p>
      <p class="nowrap">© ${SITE.year} ${CREATOR.name}</p>
    </div>
  </div>
</footer>
<div class="tip" role="tooltip" id="tip" hidden></div>
<div class="toast" role="status" aria-live="polite" id="toast"></div>`;
}

export function page({ path, title, description, body, ogImage = '/og/default.png', scripts = [], jsonld = null, type = 'website' }) {
  const url = SITE.url + path;
  const fullTitle = path === '/' ? `${SITE.name}: ${SITE.tagline}` : `${title} · ${SITE.name}`;
  const img = SITE.url + ogImage;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#0a0a0a">
<meta name="color-scheme" content="dark">
<meta name="author" content="${esc(CREATOR.name)}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(path === '/' ? SITE.ogTitle : `${title} · ${SITE.name}`)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(SITE.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@${CREATOR.handle}">
<meta name="twitter:title" content="${esc(path === '/' ? SITE.ogTitle : `${title} · ${SITE.name}`)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(img)}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="describedby" href="/llms.txt">
<link rel="alternate" type="application/json" href="/results/latest.json">
<link rel="alternate" type="text/csv" href="/results/latest.csv">
<link rel="preload" href="/assets/fonts/jetbrains-mono-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/newsreader-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${SITE.build}">
<script>document.documentElement.classList.add('js')</script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
${header(path)}
<main id="main">
${body}
</main>
${footer()}
<script type="module" src="/assets/js/app.js?v=${SITE.build}"></script>
${scripts.map((s) => `<script type="module" src="${s}?v=${SITE.build}"></script>`).join('\n')}
</body>
</html>
`;
}
