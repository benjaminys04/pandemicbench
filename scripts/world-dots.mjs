// Generates src/static/assets/data/world.json: a dot-grid world map for the
// outbreak simulator, from Natural Earth 1:110m country outlines (public domain,
// via the world-atlas package). Run once; the output is committed.
//
//   curl -o countries-110m.json https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json
//   node scripts/world-dots.mjs countries-110m.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src) throw new Error('usage: node scripts/world-dots.mjs <countries-110m.json>');
const topo = JSON.parse(readFileSync(src, 'utf8'));
const [sx, sy] = topo.transform.scale;
const [tx, ty] = topo.transform.translate;

// Decode quantized, delta-encoded arcs into lon/lat points.
const arcs = topo.arcs.map((arc) => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * sx + tx, y * sy + ty]; });
});
const ring = (ids) => {
  const pts = [];
  ids.forEach((id, k) => {
    const a = id < 0 ? arcs[~id].slice().reverse() : arcs[id];
    pts.push(...(k ? a.slice(1) : a));
  });
  return pts;
};
const polygons = (g) =>
  g.type === 'Polygon' ? [g.arcs.map(ring)] : g.type === 'MultiPolygon' ? g.arcs.map((p) => p.map(ring)) : [];

// Even-odd ray casting over every ring of a polygon (holes included).
const inRing = (lon, lat, r) => {
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const inPolygon = (lon, lat, poly) => poly.reduce((acc, r) => (inRing(lon, lat, r) ? !acc : acc), false);

const countries = topo.objects.countries.geometries
  .filter((g) => g.properties?.name !== 'Antarctica')
  .map((g) => ({ name: g.properties?.name ?? '', polys: polygons(g) }));

const STEP = 2, LON0 = -180, LAT0 = 80, LAT1 = -56;
const cols = 360 / STEP, rows = (LAT0 - LAT1) / STEP;
const dots = [];
const used = new Set();
for (let y = 0; y < rows; y++) {
  const lat = LAT0 - (y + 0.5) * STEP;
  for (let x = 0; x < cols; x++) {
    const lon = LON0 + (x + 0.5) * STEP;
    const c = countries.findIndex((k) => k.polys.some((p) => inPolygon(lon, lat, p)));
    if (c >= 0) { dots.push([x, y, c]); used.add(c); }
  }
}
// Keep only countries that own at least one dot, and re-index.
const keep = [...used].sort((a, b) => a - b);
const remap = new Map(keep.map((c, i) => [c, i]));
const out = {
  source: 'Natural Earth 1:110m (public domain) via world-atlas@2.0.2',
  step: STEP, lon0: LON0, lat0: LAT0, cols, rows,
  countries: keep.map((c) => countries[c].name),
  dots: dots.map(([x, y, c]) => [x, y, remap.get(c)]),
};
const dest = fileURLToPath(new URL('../src/static/assets/data/world.json', import.meta.url));
writeFileSync(dest, JSON.stringify(out));
console.log(`${out.dots.length} dots, ${out.countries.length} countries, ${cols}x${rows} grid -> ${dest}`);
