{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => clamp((v - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);

/* How far a tall section has scrolled past its pinned stage, 0 to 1 */
const progress = el => {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - innerHeight));
};

/* ---------- Scroll films: a sequence of photos drawn to a canvas ---------- */
class Film {
  constructor(el) {
    this.el = el; this.n = +el.dataset.frames; this.focus = +el.dataset.focus;
    this.canvas = $('canvas', el); this.ctx = this.canvas.getContext('2d');
    this.frames = []; this.at = 0; this.drawn = -1; this.started = false;
  }
  src(i) { return `frames/${this.el.dataset.film}/${String(i + 1).padStart(3, '0')}.webp`; }
  /* Coarse frames first, so scrubbing works early and sharpens as the rest arrive */
  async load() {
    if (this.started) return; this.started = true;
    const order = [], seen = new Set();
    for (const step of still ? [this.n - 1] : [16, 8, 4, 2, 1])
      for (let i = 0; i < this.n; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
    const worker = async () => {
      while (order.length) {
        const i = order.shift(), img = new Image(); img.src = this.src(i);
        try { await img.decode(); this.frames[i] = img; this.drawn = -1; } catch { /* a missing frame is skipped */ }
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
  }
  size() {
    const d = Math.min(devicePixelRatio || 1, 2), c = this.canvas;
    c.width = c.clientWidth * d; c.height = c.clientHeight * d; this.drawn = -1;
  }
  nearest(i) {
    for (let k = 0; k < this.n; k++) { if (this.frames[i - k]) return i - k; if (this.frames[i + k]) return i + k; }
    return -1;
  }
  draw(t) {
    const i = this.nearest(Math.round(t * (this.n - 1)));
    if (i < 0 || i === this.drawn) return;
    const m = this.frames[i], { width: W, height: H } = this.canvas;
    const s = Math.max(W / m.width, H / m.height), w = m.width * s, h = m.height * s;
    this.ctx.drawImage(m, clamp(W / 2 - w * this.focus, W - w, 0), (H - h) / 2, w, h);
    this.drawn = i;
  }
}
const films = $$('.film').map(el => new Film(el));
const near = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { films.find(f => f.el === e.target).load(); near.unobserve(e.target); }
}), { rootMargin: '150% 0px' });
films.forEach(f => { f.size(); near.observe(f.el); });

/* ---------- Flavour flood ---------- */
const flood = $('.flood'), panes = $$('.pane'), dots = $('.dots');
panes.forEach((p, i) => {
  const hold = document.createElement('div'); hold.className = 'hold';
  const inner = $('.inner', p); hold.append(...inner.childNodes); inner.append(hold);
  const b = document.createElement('button');
  b.type = 'button'; b.setAttribute('aria-label', p.dataset.flavour);
  b.style.setProperty('--c', getComputedStyle(p).getPropertyValue('--c'));
  b.onclick = () => scrollTo({ top: flood.offsetTop + (flood.offsetHeight - innerHeight) * STOPS[i], behavior: still ? 'auto' : 'smooth' });
  dots.append(b);
});
/* Each flavour rests for a while, then the next one drips over it */
const STOPS = [0.05, 0.36, 0.67, 0.96];
const WIPES = [[0, 0], [0.13, 0.31], [0.44, 0.62], [0.75, 0.92]];
const flow = t => {
  let current = 0;
  panes.forEach((p, i) => {
    const wipe = i ? ease(ramp(t, ...WIPES[i])) : 1;
    const from = WIPES[i][0], to = i < 3 ? WIPES[i + 1][1] : 1;
    p.style.setProperty('--in', wipe.toFixed(4));
    p.style.setProperty('--p', ramp(t, from, to).toFixed(4));
    const covered = i < 3 && ramp(t, ...WIPES[i + 1]) === 1;
    p.style.visibility = wipe === 0 || covered ? 'hidden' : 'visible';
    if (wipe > .5) current = i;
  });
  $$('button', dots).forEach((b, i) => b.setAttribute('aria-current', i === current));
};

/* ---------- Live photos ---------- */
const LIVE = [
  ['live-piping', '600 / 796', 'Piping a birthday message', 1],
  ['live-birthday', '600 / 634', 'Birthday cake with cream flowers'],
  ['live-bride', '560 / 992', 'Bride-to-be red velvet'],
  ['live-hamper', '600 / 834', 'Roses and chocolates', 1],
  ['live-sponges', '560 / 988', 'Sponges on the rack'],
  ['live-engaged', '560 / 992', 'Just engaged hamper'],
];
$('.wall').innerHTML = [0, 2, 4].map(k => `<div class="col">${LIVE.slice(k, k + 2).map(([f, r, c, w]) => `<figure class="live${w ? ' wide' : ''}"><div class="frame" style="aspect-ratio:${r}">
  <img src="img/${f}.webp" alt="${c}" loading="lazy"><video src="video/${f}.mp4" muted loop playsinline preload="none"></video>
  <span class="badge"><i></i>Live</span></div><figcaption>${c}</figcaption></figure>`).join('')}</div>`).join('');
const lives = $$('.live');
const play = (fig, on) => {
  const v = $('video', fig);
  if (on) v.play().then(() => fig.classList.add('on')).catch(() => {});
  else { v.pause(); fig.classList.remove('on'); }
};
if (still) lives.forEach(f => { const v = $('.frame', f); v.onclick = () => play(f, !f.classList.contains('on')); });
else {
  const alive = new IntersectionObserver(es => es.forEach(e => play(e.target, e.isIntersecting)), { threshold: .45 });
  lives.forEach(f => alive.observe(f));
}

/* ---------- Candles ---------- */
const candle = $('.wish video');
const lit = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting || still) return candle.pause();
  if (!candle.src) candle.src = candle.dataset.src;
  candle.play().catch(() => {});
}, { rootMargin: '30% 0px' });
lit.observe(candle);

/* ---------- One loop drives everything, eased so wheel steps feel smooth ---------- */
const [pour, ribbon] = films, gifts = $$('.gift li');
const soft = new Map();
const follow = (key, target, k) => {
  const v = soft.has(key) ? soft.get(key) + (target - soft.get(key)) * k : target;
  const out = Math.abs(target - v) < .0004 ? target : v; soft.set(key, out); return out;
};
const onScreen = el => { const r = el.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 200; };
let last = performance.now();
const tick = now => {
  const k = 1 - Math.exp(-(now - last) / 95); last = now;
  if (onScreen(pour.el)) {
    const t = follow('pour', progress(pour.el), k), s = pour.el.style;
    pour.draw(ramp(t, 0, .9));
    const a = 1 - ramp(t, .06, .22), b = ramp(t, .74, .86);
    s.setProperty('--a', a); s.setProperty('--b', b); s.setProperty('--scrim', Math.max(a, b));
  }
  if (onScreen(flood)) flow(follow('flood', progress(flood), k));
  if (onScreen(ribbon.el)) {
    const t = follow('ribbon', progress(ribbon.el), k);
    ribbon.draw(ramp(t, .04, .92));
    gifts.forEach((li, i) => li.style.setProperty('--on', t > .1 + i * .17 ? 1 : 0));
  }
  if (innerWidth > 720) lives.forEach((f, i) => {
    if (!onScreen(f)) return;
    const r = $('.wall').getBoundingClientRect();
    f.style.setProperty('--y', `${((r.top + r.height / 2 - innerHeight / 2) * [.02, .09, .05][i >> 1]).toFixed(1)}px`);
  });
  requestAnimationFrame(tick);
};
if (still) {
  $('.pour').style.setProperty('--b', 0);
  const paint = () => { films.forEach(f => f.draw(f === ribbon ? 1 : 0)); };
  films.forEach(f => f.load().then(paint)); addEventListener('resize', () => { films.forEach(f => f.size()); paint(); });
} else {
  requestAnimationFrame(tick);
  addEventListener('resize', () => films.forEach(f => f.size()));
}

/* The menu steps aside while scrolling down and returns on the way up */
let was = scrollY;
addEventListener('scroll', () => {
  if (Math.abs(scrollY - was) < 6) return;
  $('.nav').classList.toggle('away', scrollY > was && scrollY > innerHeight); was = scrollY;
}, { passive: true });

/* ---------- Order: pipe the message on the cake, then hand over to Instagram ---------- */
const KINDS = ['Birthday cake', 'Wedding or engagement', 'Christmas cake', 'Gift hamper', 'Just because'];
$('#kinds').innerHTML = KINDS.map((k, i) => `<label><input type="radio" name="kind" id="kind${i}" value="${k}"${i ? '' : ' checked'}><span>${k}</span></label>`).join('');
const msg = $('#msg'), flavour = $('#flavour'), date = $('#date'), note = $('#note'), sent = $('#sent');
const local = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
date.min = local(new Date());
const KEY = 'cakebox-order';
const kind = () => $('input[name=kind]:checked').value;

/* Break into two balanced lines when the message is long */
const split = s => {
  const w = s.trim().split(/\s+/); if (s.trim().length < 11 || w.length < 2) return [s.trim(), ''];
  let best = null;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), d = Math.max(a.length, b.length);
    if (!best || d < best.d) best = { d, a, b };
  }
  return [best.a, best.b];
};
const lines = $$('.icing textPath'), CX = 502, HALF = 205;
/* The lines sag like the rim of a round cake */
const arc = (id, y) => $(id).setAttribute('d', `M${CX - HALF} ${y} Q${CX} ${y + 46} ${CX + HALF} ${y}`);
const pipe = () => {
  const [a, b] = split(msg.value), long = Math.max(a.length, b.length, 5);
  const size = Math.min(b ? 92 : 112, 690 / long), mid = 312 + size * .2;
  arc('#l1', b ? mid - size * .62 : mid); arc('#l2', mid + size * .66);
  [a, b].forEach((s, i) => { lines[i].textContent = s; lines[i].parentNode.style.fontSize = size + 'px'; });
};
const compose = () => {
  const when = date.value ? new Date(date.value + 'T12:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' }) : '';
  const gift = kind() === 'Gift hamper';
  return [`Hi Cake Box! I’d like to order: ${kind()}.`,
    !gift && `Flavour: ${flavour.value}`,
    msg.value.trim() && `Message: “${msg.value.trim()}”`,
    when && `Needed on: ${when}`,
    note.value.trim() && `Notes: ${note.value.trim()}`].filter(Boolean).join('\n');
};
const refresh = () => {
  pipe(); $('#preview').textContent = compose();
  try { sessionStorage.setItem(KEY, JSON.stringify({ m: msg.value, k: kind(), f: flavour.value, d: date.value, n: note.value })); } catch { /* private mode */ }
};
const pickKind = k => { const r = $$('input[name=kind]').find(x => x.value === k); if (r) r.checked = true; };
try {
  const s = JSON.parse(sessionStorage.getItem(KEY));
  if (s) { msg.value = s.m; pickKind(s.k); flavour.value = s.f; date.value = s.d; note.value = s.n; }
} catch { /* nothing saved */ }
$('#orderForm').addEventListener('input', refresh);
$('#orderForm').addEventListener('submit', e => e.preventDefault());
$$('[data-pick]').forEach(a => a.addEventListener('click', () => { flavour.value = a.dataset.pick; refresh(); }));
$$('[data-kind]').forEach(a => a.addEventListener('click', () => { pickKind(a.dataset.kind); refresh(); }));
$('#send').addEventListener('click', () => {
  navigator.clipboard?.writeText(compose()).then(
    () => { sent.textContent = 'Copied. Paste it into the Instagram chat and send.'; },
    () => { sent.textContent = 'Couldn’t copy automatically. Select the text above and copy it into the chat.'; });
});
refresh();
}
