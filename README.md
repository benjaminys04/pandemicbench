# PandemicBench

A satirical benchmark measuring how many pandemics each frontier AI model has
accidentally caused.

The count is zero. It has been zero for every model, in every evaluation, in
every episode. [pandemicbench.com](https://pandemicbench.com)

Created by [Benjamin Shi](https://x.com/benjaminys04).

## What's real and what isn't

| Element | Status |
| --- | --- |
| The headline result of zero | **Real.** No AI system has caused a pandemic. |
| Model names, creators, release months, context lengths | **Real**, current to October 2026. |
| The rule of three and every bound computed from it | **Real statistics.** `3/n` is the standard one-sided 95% upper bound for zero events in `n` trials. |
| The ten evaluations | **Invented.** HellaSwab, GERM8K, ARC-ACHOO and the rest do not exist. |
| Episode counts | **Invented.** No evaluations were run. |
| Quotes or statements from any model or lab | **None.** Nothing on this site puts words in anyone's mouth. |

Not affiliated with any AI lab, with Artificial Analysis, or with any public
health body. No pathogen exists. The site's `llms.txt` says the same thing in
case a model reads it without a human present.

## The joke, structurally

Every model scores identically, so the leaderboard cannot rank by score. It
ranks by the 95% upper confidence bound on each model's true pandemic rate —
which means the ranking measures *how hard we looked*, while presenting itself
with the confidence of a measure of how the models behaved. That inversion is
the point, and it was not invented for this site.

## Build

No dependencies. Node 18+.

```sh
npm run build     # render dist/
npm run serve     # build, then serve on :8777
npm run deploy    # build, then wrangler deploy
```

`build.mjs` renders every page, writes `results/latest.{json,csv}`, `llms.txt`,
`sitemap.xml` and `robots.txt`, then fails the build if any internal link or
anchor is broken.

Regenerating the social card and icons needs Playwright with a local Chrome:

```sh
NODE_PATH=/path/to/node_modules node scripts/make-images.mjs
```

The dot-grid world map in the simulator is generated once from Natural Earth
1:110m country outlines (public domain, via `world-atlas`):

```sh
curl -o countries-110m.json https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json
node scripts/world-dots.mjs countries-110m.json
```

## Layout

```
src/
  data/       models, evaluations, scenarios, changelog, labs
  lib/        html templating, layout, chart cards, logo
  pages/      one module per route
  static/     assets copied verbatim into dist/
    assets/js/charts.js   SVG renderers shared by the build and the browser
build.mjs     render + link check
```

Charts render server-side at a default width and re-render in the browser at
the container's real width, so text stays at true pixel size on any screen. The
site works without JavaScript; it just doesn't animate or re-fit.

Fonts are self-hosted (IBM Plex Mono and IBM Plex Serif, both OFL). No analytics,
no trackers, no cookies.

## License

MIT for the code. The jokes are free to reuse; attribution appreciated.
