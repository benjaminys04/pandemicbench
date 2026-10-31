import { page } from '../lib/layout.mjs';
import { html } from '../lib/html.mjs';

export default function notFound() {
  const body = html`
<section class="lost">
  <div class="wrap">
    <p class="eyebrow"><span class="pill">404</span> <span>Not found</span></p>
    <h1>This page has caused <em>zero</em> pandemics, but it also doesn’t exist.</h1>
    <p class="lede">Which, by the standards of this benchmark, still puts it level with every frontier model.</p>
    <p style="margin-top:24px">
      <a class="btn primary" href="/">Back to the leaderboard</a>
      <a class="btn" href="/evaluations/" style="margin-left:8px">Evaluations</a>
    </p>
  </div>
</section>`;
  return page({
    path: '/404.html',
    title: 'Not found',
    description: 'Page not found.',
    body,
  });
}
