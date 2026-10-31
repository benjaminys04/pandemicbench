// PandemicBench client: charts at true width, tabs, tooltips, tables, easter eggs.
import { RENDERERS } from './charts.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- responsive SVG charts ----------
const hosts = $$('[data-chart]').map((el) => {
  const cfg = JSON.parse($(`#${el.dataset.cfg}`).textContent);
  return { el, cfg, kind: el.dataset.chart, w: 0 };
});
const draw = (h) => {
  const w = Math.round(h.el.clientWidth);
  if (!w || Math.abs(w - h.w) < 2) return;
  h.w = w;
  h.el.innerHTML = RENDERERS[h.kind](h.cfg, w);
};
const ro = new ResizeObserver((entries) => entries.forEach((e) => { const h = hosts.find((x) => x.el === e.target); if (h) draw(h); }));
hosts.forEach((h) => { draw(h); ro.observe(h.el); });

// ---------- bar entrance ----------
const io = 'IntersectionObserver' in window && !reduced
  ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 })
  : null;
$$('.hbars').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

// ---------- tabs ----------
$$('[data-tabs]').forEach((group) => {
  const tabs = $$('[role="tab"]', group);
  const scope = group.closest('[data-tabscope]') || document;
  const select = (t, focus) => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      const p = $(`#${x.getAttribute('aria-controls')}`, scope);
      if (p) p.hidden = !on;
    });
    if (focus) t.focus();
    const p = $(`#${t.getAttribute('aria-controls')}`);
    if (p) {
      $$('[data-chart]', p).forEach((el) => { const h = hosts.find((x) => x.el === el); if (h) { h.w = 0; draw(h); } });
      $$('.hbars', p).forEach((el) => el.classList.add('in'));
    }
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
});

// ---------- tooltips ----------
const tip = $('#tip');
let tipFor = null;
const showTip = (el, x, y) => {
  const t = el.getAttribute('data-tip');
  if (!t) return;
  tip.innerHTML = t;
  tip.hidden = false;
  tipFor = el;
  const r = tip.getBoundingClientRect();
  let left = x + 14, top = y + 14;
  if (left + r.width > innerWidth - 8) left = x - r.width - 14;
  if (top + r.height > innerHeight - 8) top = y - r.height - 14;
  tip.style.left = `${Math.max(8, left)}px`;
  tip.style.top = `${Math.max(8, top)}px`;
  requestAnimationFrame(() => tip.classList.add('on'));
};
const hideTip = () => { tip.classList.remove('on'); tipFor = null; };
document.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  const el = e.target.closest?.('[data-tip]');
  if (el) showTip(el, e.clientX, e.clientY); else if (tipFor) hideTip();
});
document.addEventListener('focusin', (e) => {
  const el = e.target.closest?.('[data-tip]');
  if (el) { const r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.bottom); }
});
document.addEventListener('focusout', hideTip);
document.addEventListener('click', (e) => {
  const el = e.target.closest?.('[data-tip]');
  if (el && matchMedia('(hover: none)').matches) {
    if (tipFor !== el && !el.matches('a')) { e.preventDefault(); showTip(el, e.clientX, e.clientY); }
  } else if (!el && tipFor) hideTip();
});
addEventListener('scroll', () => tipFor && hideTip(), { passive: true });

// ---------- chart tools ----------
document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-tool]');
  if (!t) return;
  const card = t.closest('.chart');
  if (t.dataset.tool === 'table') {
    const on = card.classList.toggle('show-table');
    t.setAttribute('aria-pressed', on);
  } else if (t.dataset.tool === 'link') {
    const url = `${location.origin}${location.pathname}#${card.id}`;
    try { await navigator.clipboard.writeText(url); toast('<b>Link copied.</b> Share responsibly.'); } catch { location.hash = card.id; }
  }
});

// ---------- leaderboard: sort + filter ----------
$$('[data-sortable]').forEach((table) => {
  const tbody = table.tBodies[0];
  const ths = $$('th[data-sort]', table);
  ths.forEach((th) => th.addEventListener('click', () => {
    const k = th.dataset.sort;
    const dir = th.getAttribute('aria-sort') === 'descending' ? 'ascending' : 'descending';
    ths.forEach((x) => x.removeAttribute('aria-sort'));
    th.setAttribute('aria-sort', dir);
    const rows = [...tbody.rows];
    const val = (r) => { const v = r.dataset[k]; return v === undefined || v === '' ? null : isNaN(+v) ? v : +v; };
    rows.sort((a, b) => {
      const va = val(a), vb = val(b);
      if (va === null) return 1; if (vb === null) return -1;
      const c = typeof va === 'string' ? va.localeCompare(vb) : va - vb;
      return dir === 'ascending' ? c : -c;
    });
    rows.forEach((r) => tbody.appendChild(r));
    renumber(table);
  }));
  th_keyboard(ths);
});
function th_keyboard(ths) {
  ths.forEach((th) => { th.tabIndex = 0; th.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); th.click(); } }); });
}
function renumber(table) {
  let n = 0;
  [...table.tBodies[0].rows].forEach((r) => { const c = $('.rank', r); if (!c) return; if (r.hidden || r.classList.contains('baseline')) { c.textContent = r.hidden ? '' : '–'; } else c.textContent = ++n; });
}
$$('[data-filters]').forEach((form) => {
  const table = $(`#${form.dataset.filters}`);
  const count = $('.count', form);
  const apply = () => {
    const f = Object.fromEntries(new FormData(form).entries());
    let shown = 0;
    [...table.tBodies[0].rows].forEach((r) => {
      const d = r.dataset;
      const hide = (f.lab && f.lab !== 'all' && d.lab !== f.lab) || (f.open && d.open !== '1') || (f.reasoning && d.reasoning !== '1') || (!f.baselines && r.classList.contains('baseline'));
      r.hidden = !!hide;
      if (!hide && !r.classList.contains('baseline')) shown++;
    });
    if (count) count.textContent = `${shown} model${shown === 1 ? '' : 's'}`;
    renumber(table);
  };
  form.addEventListener('change', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  apply();
});

// ---------- menu ----------
const menu = $('[data-menu]');
menu?.addEventListener('click', () => {
  const nav = $('#site-nav');
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
});

// ---------- copy buttons ----------
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const src = $(b.dataset.copy);
  try { await navigator.clipboard.writeText(src.textContent.trim()); b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1600); } catch { /* clipboard unavailable */ }
});

// ---------- toast ----------
let toastTimer;
function toast(htmlStr, ms = 5200) {
  const t = $('#toast');
  t.innerHTML = htmlStr;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), ms);
}

// ---------- the vial (do not open) ----------
function spores(x, y, n = 140) {
  if (reduced) return;
  const c = document.createElement('canvas');
  c.className = 'spores';
  const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  document.body.appendChild(c);
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  const ps = Array.from({ length: n }, () => {
    const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 7;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, r: 1.5 + Math.random() * 3.5, life: 70 + Math.random() * 80, spikes: Math.random() < 0.35 };
  });
  let f = 0;
  (function tick() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    let alive = 0;
    for (const p of ps) {
      if (f > p.life) continue;
      alive++;
      p.x += p.vx; p.y += p.vy; p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.04;
      const a = 1 - f / p.life;
      g.globalAlpha = a; g.fillStyle = '#00ff00'; g.strokeStyle = '#00ff00';
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      if (p.spikes) for (let k = 0; k < 6; k++) { const an = (k / 6) * Math.PI * 2 + f * 0.05; g.beginPath(); g.moveTo(p.x + Math.cos(an) * p.r, p.y + Math.sin(an) * p.r); g.lineTo(p.x + Math.cos(an) * p.r * 2.2, p.y + Math.sin(an) * p.r * 2.2); g.lineWidth = 1; g.stroke(); }
    }
    f++;
    if (alive) requestAnimationFrame(tick); else c.remove();
  })();
}
const VIAL_LINES = [
  'You opened it. So did 94.2% of frontier models.',
  'You opened it. Human interns: 100%. You: also 100%.',
  'You opened it. Claude would have refused for 47 turns, then opened it.',
  'You opened it. The sticky note said DO NOT OPEN. You read that as a typo.',
  'You opened it. Gemini is now apologizing on your behalf.',
];
let vialCount = 0;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-vial]');
  if (!b) return;
  const r = b.getBoundingClientRect();
  spores(r.left + r.width / 2, r.top + r.height / 2);
  document.body.classList.remove('infected'); void document.body.offsetWidth; document.body.classList.add('infected');
  const id = `PB-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
  toast(`<b>${VIAL_LINES[vialCount++ % VIAL_LINES.length]}</b><small>Incident ${id} logged. Your PandemicBench Index is now 100.0. Please wash your hands.</small>`);
});

// ---------- type "achoo" anywhere ----------
let buf = '';
addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select') || e.key.length !== 1) return;
  buf = (buf + e.key.toLowerCase()).slice(-5);
  if (buf === 'achoo') {
    spores(innerWidth / 2, innerHeight / 2, 220);
    toast('<b>Bless you.</b><small>That sneeze reached 41 countries. Time to first sneeze: you.</small>');
    buf = '';
  }
});

// ---------- section TOC highlight ----------
const toc = $('.toc');
if (toc && 'IntersectionObserver' in window) {
  const links = $$('a', toc);
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const obs = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { links.forEach((l) => l.classList.remove('on')); map.get(en.target.id)?.classList.add('on'); } }), { rootMargin: '-20% 0px -70% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) obs.observe(s); });
}
