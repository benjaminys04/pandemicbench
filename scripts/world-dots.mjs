// Generates src/static/assets/data/world.json: the dot-grid world map used by
// the simulator, from Natural Earth 1:110m land (public domain, via the
// world-atlas package).
//
//   curl -o land-110m.json https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json
//   NODE_PATH=<dir with playwright> node scripts/world-dots.mjs land-110m.json
//
// The land outlines are rasterised by d3-geo inside a real canvas rather than
// by a hand-rolled point-in-polygon test. The earlier hand-rolled version drew
// a solid band of land right around the globe at 71 degrees north, because
// Russia crosses the antimeridian and a naive even-odd ray cast counts every
// cell at those latitudes as inside. d3-geo cuts geometry at the antimeridian,
// and canvas fill handles holes and self-intersection, so both are correct here.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const src = process.argv[2];
if (!src) throw new Error('usage: node scripts/world-dots.mjs <land-110m.json>');
const topo = readFileSync(resolve(src), 'utf8');

// 2-degree cells. The latitude span is cropped to the inhabited world: north of
// 84 is ice, south of 56 is the Southern Ocean and Antarctica.
const STEP = 2;
const LON0 = -180, LAT0 = 84, LAT1 = -56;
const COLS = 360 / STEP;                  // 180
const ROWS = (LAT0 - LAT1) / STEP;        // 70
const SUB = 4;                            // subpixels per cell, per axis
const COVERAGE = 0.12;                    // land fraction of a cell to light it

const run = async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  await page.setContent('<canvas id="c"></canvas>');

  const dots = await page.evaluate(
    async ({ topoText, COLS, ROWS, SUB, COVERAGE }) => {
      const [d3, topojson] = await Promise.all([
        import('https://cdn.jsdelivr.net/npm/d3-geo@3.1.1/+esm'),
        import('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/+esm'),
      ]);
      const topo = JSON.parse(topoText);
      const land = topojson.feature(topo, topo.objects.land);

      const W = COLS * SUB, H = ROWS * SUB;
      const c = document.getElementById('c');
      c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);

      // Plate carree: scale is fixed by the full 360 degrees of longitude, and
      // the translate puts LAT0 on the top edge.
      const s = W / (2 * Math.PI);
      const projection = d3.geoEquirectangular()
        .scale(s)
        .translate([W / 2, s * (84 * Math.PI) / 180]);
      const path = d3.geoPath(projection, g);

      g.fillStyle = '#fff';
      g.beginPath();
      path(land);
      g.fill('evenodd');

      const px = g.getImageData(0, 0, W, H).data;
      const need = Math.ceil(SUB * SUB * COVERAGE);
      const out = [];
      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          let hit = 0;
          for (let dy = 0; dy < SUB; dy++) {
            for (let dx = 0; dx < SUB; dx++) {
              const i = ((row * SUB + dy) * W + col * SUB + dx) * 4;
              if (px[i] > 127) hit++;
            }
          }
          if (hit >= need) out.push([col, row]);
        }
      }
      return out;
    },
    { topoText: topo, COLS, ROWS, SUB, COVERAGE },
  );

  await browser.close();

  const out = {
    source: 'Natural Earth 1:110m land (public domain) via world-atlas@2.0.2',
    step: STEP, lon0: LON0, lat0: LAT0, cols: COLS, rows: ROWS,
    dots,
  };
  const dest = fileURLToPath(new URL('../src/static/assets/data/world.json', import.meta.url));
  writeFileSync(dest, JSON.stringify(out));
  console.log(`${dots.length} dots on a ${COLS}x${ROWS} grid -> ${dest}`);
};

run();
