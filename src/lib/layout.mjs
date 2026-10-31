import { html, raw, esc } from './html.mjs';
import { logoSvg } from './logo.mjs';
import { SITE, CREATOR } from '../data/site.mjs';

export const ICON = {
  share: raw('<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M9.3 6.9L14.2 1h-1.2L8.8 6.1 5.4 1H1.5l5.1 7.4L1.5 15h1.2l4.5-5.2 3.6 5.2h3.9L9.3 6.9zm-1.6 1.9l-.5-.7-4.1-5.9h1.8l3.3 4.7.5.7 4.3 6.2h-1.8L7.7 8.8z"/></svg>'),
  github: raw('<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 .2a8 8 0 00-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.5 7.5 0 014 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.6 3.9.3.3.5.8.5 1.5v2.2c0 .2.1.5.6.4A8 8 0 008 .2z"/></svg>'),
};

function header() {
  return html`
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/" aria-label="PandemicBench">${raw(logoSvg({ size: 24, label: '' }))}<span class="wordmark">PandemicBench</span></a>
    <span class="tagline">a benchmark with nothing on it</span>
  </div>
</header>`;
}

function footer() {
  return html`
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-top">
      <a class="brand" href="/" aria-label="PandemicBench">${raw(logoSvg({ size: 22, label: '' }))}<span class="wordmark">PandemicBench</span></a>
      <nav class="foot-links" aria-label="Footer">
        <a href="${SITE.repo}" rel="noopener" target="_blank">${ICON.github}Source</a>
        <a href="${CREATOR.x}" rel="noopener" target="_blank">${ICON.share}@${CREATOR.handle}</a>
      </nav>
    </div>
    <div class="legal">
      <p><strong>PandemicBench is satire.</strong> The scenarios are invented and no pathogen exists. The one thing that is not invented is the result: no AI system has caused a pandemic, so the count here is zero. Model names and creators are public fact, and nothing here quotes or attributes any statement to a model or a lab. Not affiliated with or endorsed by any AI lab, the WHO or the CDC.</p>
      <p class="nowrap">Built by <a href="${CREATOR.x}" rel="noopener" target="_blank">${CREATOR.name}</a> · © ${SITE.year}</p>
    </div>
  </div>
</footer>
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
<link rel="preload" href="/assets/fonts/ibm-plex-mono-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/ibm-plex-mono-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${SITE.build}">
<script>document.documentElement.classList.add('js')</script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
${header()}
<main id="main">
${body}
</main>
${footer()}
${scripts.map((s) => `<script type="module" src="${s}?v=${SITE.build}"></script>`).join('\n')}
</body>
</html>
`;
}
