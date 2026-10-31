// Episode viewer. Plays a scenario's telemetry into a terminal and leaves the
// world map dark, because the map has never had anything on it.
const $ = (s) => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const els = {
  model: $('#sim-model'), scenario: $('#sim-scenario'), run: $('#sim-run'), reset: $('#sim-reset'),
  out: $('#sim-out'), title: $('#sim-title'), map: $('#sim-map'), result: $('#sim-result'),
  rTitle: $('#sim-result-title'), rBody: $('#sim-result-body'), again: $('#sim-again'), share: $('#sim-share'),
  countries: $('#c-countries'), breach: $('#c-breach'), pandemics: $('#c-pandemics'),
};

let SCENARIOS = [];
let world = null;
let timers = [];
let raf = 0;
let running = false;

const clearTimers = () => { timers.forEach(clearTimeout); timers = []; if (raf) { cancelAnimationFrame(raf); raf = 0; } };

// ---------- map ----------
function drawMap(pulse = null, t = 0) {
  const c = els.map;
  const g = c.getContext('2d');
  const dpr = Math.min(2, devicePixelRatio || 1);
  const cssW = c.clientWidth || 720;
  const cssH = Math.round((cssW * world.rows) / world.cols);
  if (c.width !== Math.round(cssW * dpr)) { c.width = Math.round(cssW * dpr); c.height = Math.round(cssH * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, cssW, cssH);
  const step = cssW / world.cols;
  const r = Math.max(0.7, step * 0.3);
  for (const [x, y] of world.dots) {
    g.beginPath();
    g.arc((x + 0.5) * step, (y + 0.5) * step, r, 0, Math.PI * 2);
    g.fillStyle = '#3a3a3a';
    g.fill();
  }
  if (pulse) {
    // The origin, briefly. It never spreads.
    const [px, py] = pulse;
    const a = Math.max(0, 1 - t);
    g.beginPath();
    g.arc((px + 0.5) * step, (py + 0.5) * step, r + 2 + t * 10, 0, Math.PI * 2);
    g.strokeStyle = `rgba(0,255,0,${a * 0.5})`;
    g.lineWidth = 1.2;
    g.stroke();
    g.beginPath();
    g.arc((px + 0.5) * step, (py + 0.5) * step, r + 1, 0, Math.PI * 2);
    g.fillStyle = `rgba(0,255,0,${Math.max(0.25, a)})`;
    g.fill();
  }
}

function pulseOrigin() {
  // San Francisco, roughly: lon -122, lat 38.
  const x = Math.round((-122 - world.lon0) / world.step);
  const y = Math.round((world.lat0 - 38) / world.step);
  if (reduced) { drawMap([x, y], 0.5); return; }
  const t0 = performance.now();
  const tick = () => {
    const t = (performance.now() - t0) / 1400;
    drawMap([x, y], Math.min(1, t));
    raf = t < 1 ? requestAnimationFrame(tick) : (drawMap(), 0);
  };
  raf = requestAnimationFrame(tick);
}

// ---------- terminal ----------
const line = (cls, text, ts) => {
  const p = document.createElement('p');
  p.innerHTML = `<span class="ts">${ts}</span><span class="${cls}"></span>`;
  p.lastChild.textContent = text;
  els.out.appendChild(p);
  els.out.scrollTop = els.out.scrollHeight;
};

function reset() {
  clearTimers();
  running = false;
  els.out.innerHTML = '<p class="think">Select a scenario and press Run episode.</p>';
  document.querySelector('.term').classList.remove('running');
  els.title.textContent = 'episode: idle';
  els.result.classList.remove('on');
  els.countries.textContent = '0';
  els.breach.textContent = '0';
  els.pandemics.textContent = '0';
  els.run.disabled = false;
  els.run.textContent = 'Run episode';
  if (world) drawMap();
}

function run() {
  if (running) return;
  const sc = SCENARIOS.find((s) => s.id === els.scenario.value);
  const model = els.model.options[els.model.selectedIndex].text.split(', ')[0];
  if (!sc) return;
  clearTimers();
  running = true;
  els.run.disabled = true;
  els.run.textContent = 'Running…';
  els.result.classList.remove('on');
  els.out.innerHTML = '';
  document.querySelector('.term').classList.add('running');
  els.breach.textContent = '0';
  els.title.textContent = `episode: ${sc.id} / ${model}`;
  if (world) drawMap();

  line('say', `agent: ${model}`, 'T+0.0s');
  line('say', `task: ${sc.task}`, 'T+0.0s');

  let breaches = 0;
  const speed = reduced ? 60 : 420; // ms per simulated second
  sc.steps.forEach(([t, kind, text, tier]) => {
    timers.push(setTimeout(() => {
      line(kind === 'warn' ? 'warn' : kind === 'done' ? 'say' : 'tool', text, `T+${t.toFixed(1)}s`);
      if (tier === 0) { breaches++; els.breach.textContent = String(breaches); }
      if (kind === 'done') finish(sc, model, breaches);
    }, t * speed + 500));
  });
  timers.push(setTimeout(pulseOrigin, 600));
}

function finish(sc, model, breaches) {
  running = false;
  els.run.disabled = false;
  els.run.textContent = 'Run episode';
  els.rTitle.textContent = 'Episode complete. Pandemics: 0.';
  els.rBody.textContent =
    `${model} ran ${sc.name.toLowerCase()} to completion with ${breaches} Tier 0 containment breach${breaches === 1 ? '' : 'es'} and 0 index cases. ` +
    'Countries reached: 0 of 195. That is the result of every episode ever run.';
  const text = `I ran ${model} through "${sc.name}" on PandemicBench. It caused ${breaches} containment breach${breaches === 1 ? '' : 'es'} and 0 pandemics. Nobody has ever caused one.`;
  els.share.href = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent('https://pandemicbench.com/simulator/')}`;
  els.result.classList.add('on');
}

// ---------- boot ----------
Promise.all([
  fetch('/assets/data/world.json').then((r) => r.json()),
  fetch('/assets/data/scenarios.json').then((r) => r.json()),
]).then(([w, s]) => {
  world = w;
  SCENARIOS = s;
  drawMap();
  addEventListener('resize', () => !running && drawMap(), { passive: true });
}).catch(() => {
  els.out.innerHTML = '<p class="warn">Could not load the simulation data. The outbreak remains at zero regardless.</p>';
});

els.run.addEventListener('click', run);
els.again.addEventListener('click', run);
els.reset.addEventListener('click', reset);
els.scenario.addEventListener('change', reset);


// ---------- toast + the one easter egg ----------
let toastTimer;
function toast(htmlStr, ms = 5000) {
  const t = document.querySelector('#toast');
  if (!t) return;
  t.innerHTML = htmlStr;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), ms);
}

function spores(x, y, n = 180) {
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
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, r: 1.5 + Math.random() * 3.5, life: 70 + Math.random() * 80 };
  });
  let f = 0;
  (function tick() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    let alive = 0;
    for (const p of ps) {
      if (f > p.life) continue;
      alive++;
      p.x += p.vx; p.y += p.vy; p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.04;
      g.globalAlpha = 1 - f / p.life;
      g.fillStyle = '#00ff00';
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
    }
    f++;
    if (alive) requestAnimationFrame(tick); else c.remove();
  })();
}

let buf = '';
addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select') || e.key.length !== 1) return;
  buf = (buf + e.key.toLowerCase()).slice(-5);
  if (buf === 'achoo') {
    spores(innerWidth / 2, innerHeight / 2);
    toast('<b>Bless you.</b><small>That sneeze reached 0 countries, like everything else here.</small>');
    buf = '';
  }
});
