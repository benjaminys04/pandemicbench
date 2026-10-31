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
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tool]');
  if (!t) return;
  const card = t.closest('.chart');
  if (t.dataset.tool === 'table') {
    const on = card.classList.toggle('show-table');
    t.setAttribute('aria-pressed', on);
  }
});

// ---------- sortable table ----------
// Baselines (the intern, the retriever, the fridge, you) always sit at the
// bottom, whatever the sort, so the footnote about them stays true.
document.querySelectorAll('[data-sortable]').forEach((table) => {
  const tbody = table.tBodies[0];
  const ths = [...table.querySelectorAll('th[data-sort]')];
  const renumber = () => {
    let n = 0;
    [...tbody.rows].forEach((r) => {
      const c = r.querySelector('.rank');
      if (c) c.textContent = r.classList.contains('baseline') ? '' : ++n;
    });
  };
  ths.forEach((th) => {
    th.tabIndex = 0;
    const sort = () => {
      const k = th.dataset.sort;
      // First click on a column sorts ascending; clicking again reverses.
      const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
      ths.forEach((x) => x.removeAttribute('aria-sort'));
      th.setAttribute('aria-sort', dir);
      const val = (r) => { const v = r.dataset[k]; return v == null || v === '' ? null : isNaN(+v) ? v : +v; };
      [...tbody.rows].sort((a, b) => {
        const ab = a.classList.contains('baseline'), bb = b.classList.contains('baseline');
        if (ab !== bb) return ab ? 1 : -1;
        const va = val(a), vb = val(b);
        if (va === null) return 1;
        if (vb === null) return -1;
        const c = typeof va === 'string' ? va.localeCompare(vb) : va - vb;
        return dir === 'ascending' ? c : -c;
      }).forEach((r) => tbody.appendChild(r));
      renumber();
    };
    th.addEventListener('click', sort);
    th.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sort(); } });
  });
});

// ---------- menu ----------
const menu = $('[data-menu]');
menu?.addEventListener('click', () => {
  const nav = $('#site-nav');
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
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

