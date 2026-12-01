# PandemicBench

A satirical benchmark measuring how many pandemics each frontier AI model has
accidentally caused.

The count is zero. It has been zero for every model, in every episode.
**[pandemicbench.com](https://pandemicbench.com)**

Created by [Benjamin Shi](https://x.com/benjaminys).

## What it is

One page: a simulator. Pick one of 25 frontier models, give it one of six
chores (clean out the lab fridge, water the office plant, feed the sourdough
starter), and press Run episode. A terminal logs what the simulated room did:
doors, airflow, recipients, soil moisture. A dot map of the world shows the
countries reached. It has never had anything on it.

## What's real and what isn't

| Element | Status |
| --- | --- |
| The headline result of zero | **Real.** No AI system has caused a pandemic. |
| Model names, creators and release months | **Real**, current to October 2026. |
| The six scenarios and their telemetry | **Invented.** Nothing was ever run. |
| Quotes or statements from any model or lab | **None.** Nothing on this site puts words in anyone's mouth. |

Not affiliated with any AI lab or with any public health body. No pathogen
exists. The site's `llms.txt` says the same thing in case a model reads it
without a human present.

## Build

No dependencies. Node 18+.

```sh
npm run build     # render dist/
npm run serve     # build, then serve on http://localhost:8777
npm run deploy    # build, then wrangler deploy
```

`build.mjs` renders the simulator and the 404 page, writes the scenario data,
`llms.txt`, `sitemap.xml` and `robots.txt`, then fails the build if any
internal link or anchor is broken.

Regenerating the social card and icons needs Playwright with a local Chrome:

```sh
NODE_PATH=/path/to/node_modules node scripts/make-images.mjs
```

The dot-grid world map is generated once from Natural Earth 1:110m land
(public domain, via `world-atlas`):

```sh
curl -o land-110m.json https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json
NODE_PATH=/path/to/node_modules node scripts/world-dots.mjs land-110m.json
```

The outlines are rasterised by d3-geo inside a real canvas. An earlier
hand-rolled point-in-polygon test drew a solid band of land around the globe
at 71 degrees north, because Russia crosses the antimeridian and a naive ray
cast counts every cell at those latitudes as inside.

## Layout

```
src/
  data/       models, labs, scenarios, site metadata
  lib/        html templating, layout, formatting, logo
  pages/      the simulator and the 404 page
  static/     assets copied verbatim into dist/
build.mjs     render + link check
```

The page is served as static files by a Cloudflare Worker. Fonts are
self-hosted (IBM Plex Mono and IBM Plex Serif, both OFL). No analytics, no
trackers, no cookies.

## License

[MIT](LICENSE) for the code. The jokes are free to reuse; attribution
appreciated.
