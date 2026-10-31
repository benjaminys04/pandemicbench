// Generates the favicon, apple-touch icon and Open Graph card into
// src/static/. Run after changing the logo or the headline numbers:
//
//   NODE_PATH=<a dir with playwright> node scripts/make-images.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { faviconSvg, markSvg } from '../src/lib/logo.mjs';
import { MODELS, TOTALS } from '../src/data/models.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = (p) => join(root, 'src/static', p);

const shot = async (page, html, width, height) => {
  await page.setViewportSize({ width, height });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot({ omitBackground: false });
};

// Minimal ICO container around a single PNG.
const ico = (png, size) => {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  header.writeUInt8(size === 256 ? 0 : size, 6); header.writeUInt8(size === 256 ? 0 : size, 7);
  header.writeUInt8(0, 8); header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14); header.writeUInt32LE(22, 18);
  return Buffer.concat([header, png]);
};

const FONT = `@font-face{font-family:"IBM Plex Mono";src:url("file://${root}/src/static/assets/fonts/ibm-plex-mono-latin-700-normal.woff2") format("woff2");font-weight:700}
@font-face{font-family:"IBM Plex Mono";src:url("file://${root}/src/static/assets/fonts/ibm-plex-mono-latin-400-normal.woff2") format("woff2");font-weight:400}
@font-face{font-family:"IBM Plex Serif";src:url("file://${root}/src/static/assets/fonts/ibm-plex-serif-latin-600-normal.woff2") format("woff2");font-weight:600}`;

const ogHtml = () => `<!doctype html><html><head><meta charset="utf-8"><style>${FONT}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0a0a0a;color:#fafafa;font-family:"IBM Plex Mono",monospace;overflow:hidden;position:relative}
.grid{position:absolute;inset:0;background-image:linear-gradient(#1d1d1d 1px,transparent 1px),linear-gradient(90deg,#1d1d1d 1px,transparent 1px);background-size:40px 40px;
 -webkit-mask-image:radial-gradient(ellipse 60% 80% at 80% 8%,#000 10%,transparent 70%)}
.pad{position:relative;padding:58px 64px;height:100%;display:flex;flex-direction:column}
.top{display:flex;align-items:center;gap:14px}
.wm{font-family:"IBM Plex Serif",serif;font-weight:600;font-size:30px}
.wm i{color:#8a8a8a;font-style:normal;font-weight:400}
.pill{margin-left:auto;font-size:15px;letter-spacing:.14em;color:#00ff00;border:1px solid rgba(0,255,0,.35);border-radius:99px;padding:6px 16px}
h1{font-size:50px;line-height:1.16;letter-spacing:-.02em;font-weight:400;margin-top:46px;max-width:19em}
h1 em{font-style:normal;color:#00ff00}
.big{margin-top:auto;display:flex;align-items:flex-end;gap:40px}
.n{font-size:172px;line-height:.82;font-weight:700;color:#00ff00;letter-spacing:-.04em;text-shadow:0 0 60px rgba(0,255,0,.35)}
.k{font-size:17px;letter-spacing:.14em;text-transform:uppercase;color:#8a8a8a;padding-bottom:16px;line-height:1.7}
.k b{display:block;color:#e5e5e5;font-weight:400;letter-spacing:.02em;text-transform:none;font-size:18px}
.foot{margin-top:34px;padding-top:20px;border-top:1px solid #262626;display:flex;justify-content:space-between;font-size:16px;color:#8a8a8a}
.foot b{color:#e5e5e5;font-weight:400}
svg{filter:drop-shadow(0 0 16px rgba(0,255,0,.45))}
</style></head><body><div class="grid"></div><div class="pad">
<div class="top">${markSvg('#00ff00', 38)}<span class="wm">PandemicBench<i>.com</i></span><span class="pill">SATIRE</span></div>
<h1>Which AI model has accidentally caused the <em>most pandemics</em>?</h1>
<div class="big"><span class="n">0</span><span class="k">confirmed pandemics<b>${MODELS.length} frontier models · ${TOTALS.episodes.toLocaleString('en-US')} episodes · every score identical</b></span></div>
<div class="foot"><span>Higher is… <b>you decide</b></span><span>by <b>Benjamin Shi</b> · @benjaminys04</span></div>
</div></body></html>`;

const iconHtml = (size, pad) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0}body{width:${size}px;height:${size}px;background:#0a0a0a;display:grid;place-items:center}
  img{width:${size - pad * 2}px;height:${size - pad * 2}px}</style></head><body><img src="data:image/svg+xml;base64,${Buffer.from(faviconSvg()).toString('base64')}"></body></html>`;

const run = async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ deviceScaleFactor: 1 });

  mkdirSync(out('og'), { recursive: true });
  writeFileSync(out('og/default.png'), await shot(page, ogHtml(), 1200, 630));

  writeFileSync(out('favicon.ico'), ico(await shot(page, iconHtml(32, 0), 32, 32), 32));
  writeFileSync(out('apple-touch-icon.png'), await shot(page, iconHtml(180, 16), 180, 180));

  await browser.close();
  console.log('wrote og/default.png, favicon.ico, apple-touch-icon.png');
};
run();
