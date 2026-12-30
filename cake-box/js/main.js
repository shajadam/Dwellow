{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => clamp((v - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);

/* ---------- The order draft follows the visitor from page to page ---------- */
const KEY = 'cakebox-order';
const draft = {
  read() { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } },
  save(o) { try { sessionStorage.setItem(KEY, JSON.stringify({ ...draft.read(), ...o })); } catch { /* private mode */ } },
};
$$('[data-pick]').forEach(a => a.addEventListener('click', () => draft.save({ f: a.dataset.pick, k: a.dataset.kind || 'Birthday cake' })));
$$('[data-kind]:not([data-pick]):not(.live)').forEach(a => a.addEventListener('click', () => draft.save({ k: a.dataset.kind })));

/* ---------- Icing runs down the screen between pages ---------- */
const go = (href, colour = '#14305e') => {
  if (still) return void (location.href = href);
  root.classList.remove('arrive'); root.style.setProperty('--curtain', colour); root.classList.add('leave');
  try { sessionStorage.setItem('cakebox-drip', colour); } catch { /* the next page just opens */ }
  setTimeout(() => { location.href = href; }, 540);
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-c]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (a.pathname === location.pathname) { menu(false); return scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); }
  go(a.href, a.dataset.c);
});
/* Coming back with the browser's Back button must never show a covered page */
addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('leave', 'arrive'); });

/* ---------- Menu ---------- */
const sheet = $('.sheet'), menuBtn = $('.menu');
const menu = on => {
  sheet.hidden = !on; menuBtn.setAttribute('aria-expanded', on); menuBtn.textContent = on ? 'Close' : 'Menu';
  document.body.style.overflow = on ? 'hidden' : '';
};
menuBtn.onclick = () => menu(sheet.hidden);
addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { menu(false); menuBtn.focus(); } });
matchMedia('(min-width: 821px)').addEventListener('change', () => menu(false));
/* The bar steps aside while scrolling down and returns on the way up */
let was = scrollY;
addEventListener('scroll', () => {
  if (Math.abs(scrollY - was) < 6) return;
  $('.nav').classList.toggle('away', scrollY > was && scrollY > innerHeight * .6 && sheet.hidden); was = scrollY;
}, { passive: true });

/* ---------- Scroll films: a sequence of photos drawn to a canvas ---------- */
class Film {
  constructor(el) {
    this.el = el; this.n = +el.dataset.frames; this.focus = +el.dataset.focus;
    this.canvas = $('canvas', el); this.ctx = this.canvas.getContext('2d');
    this.frames = []; this.drawn = -1; this.size();
  }
  src(i) { return `frames/${this.el.dataset.film}/${String(i + 1).padStart(3, '0')}.webp`; }
  /* Coarse frames first, so scrubbing works early and sharpens as the rest arrive */
  async load() {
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

/* ---------- Scroll scenes: each entry gets its own 0 to 1 progress, eased ---------- */
const scenes = [];
const scene = (sel, run, rest = 0) => { const el = $(sel); if (el) scenes.push({ el, run, rest, at: null }); return el; };
const film = (sel, run, rest) => {
  const el = $(sel); if (!el) return;
  const f = new Film(el); scene(sel, (t, s) => run(f, t, s), rest);
  addEventListener('resize', () => { f.size(); if (still) run(f, rest, el.style); });
  f.load().then(() => still && run(f, rest, el.style));
};

/* The pour starts by itself, then scrolling takes over from there */
let opened = 0; const born = performance.now();
film('.pour', (f, t, s) => {
  opened = still ? .3 : Math.max(opened, ease(ramp(performance.now() - born, 700, 3000)) * .3);
  f.draw(opened + (1 - opened) * ramp(t, 0, .9));
  const a = 1 - ramp(t, .06, .22), b = ramp(t, .74, .86);
  s.setProperty('--a', a); s.setProperty('--b', b); s.setProperty('--scrim', Math.max(a, b));
}, 0);
film('.ribbon', (f, t) => f.draw(ramp(t, .02, .94)), 1);
film('.piping', (f, t) => f.draw(ramp(t, 0, .96)), 0);

/* The box turns to face you, the lid lifts, then the cake comes up */
scene('.unbox', (t, s) => {
  s.setProperty('--o', ease(ramp(t, .06, .5)).toFixed(4));
  s.setProperty('--r', ease(ramp(t, .38, .86)).toFixed(4));
}, 1);

const track = $('.track');
scene('.reel', (t, s) => s.setProperty('--x', `${(-t * (track.scrollWidth - innerWidth)).toFixed(1)}px`), 0);

/* ---------- Flavour flood ---------- */
/* Each flavour rests for a while, then the next one drips over it */
const STOPS = [0.05, 0.36, 0.67, 0.96];
const WIPES = [[0, 0], [0.13, 0.31], [0.44, 0.62], [0.75, 0.92]];
const flood = $('.flood');
if (flood) {
  const panes = $$('.pane'), dots = $('.dots');
  panes.forEach((p, i) => {
    const hold = document.createElement('div'); hold.className = 'hold';
    const inner = $('.inner', p); hold.append(...inner.childNodes); inner.append(hold);
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', p.dataset.flavour);
    b.style.setProperty('--c', getComputedStyle(p).getPropertyValue('--c'));
    b.onclick = () => scrollTo({ top: flood.offsetTop + (flood.offsetHeight - innerHeight) * STOPS[i], behavior: still ? 'auto' : 'smooth' });
    dots.append(b);
  });
  if (!still) scene('.flood', t => {
    let current = 0;
    panes.forEach((p, i) => {
      const wipe = i ? ease(ramp(t, ...WIPES[i])) : 1;
      p.style.setProperty('--in', wipe.toFixed(4));
      p.style.setProperty('--p', ramp(t, WIPES[i][0], i < 3 ? WIPES[i + 1][1] : 1).toFixed(4));
      const covered = i < 3 && ramp(t, ...WIPES[i + 1]) === 1;
      p.style.visibility = wipe === 0 || covered ? 'hidden' : 'visible';
      if (wipe > .5) current = i;
    });
    $$('button', dots).forEach((b, i) => b.setAttribute('aria-current', i === current));
  });
}

/* ---------- One loop drives everything ---------- */
const cards = $$('.occ'), doors = $$('.door');
let last = performance.now();
const tick = now => {
  const k = 1 - Math.exp(-(now - last) / 95); last = now;
  for (const s of scenes) {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) continue;
    const to = clamp(-r.top / Math.max(1, r.height - innerHeight));
    s.at = s.at === null || Math.abs(to - s.at) < .0004 ? to : s.at + (to - s.at) * k;
    s.run(s.at, s.el.style);
  }
  /* A cake card shrinks back as the next tier slides over it */
  cards.forEach((c, i) => {
    if (!cards[i + 1]) return;
    c.style.setProperty('--k', (1 - ramp(cards[i + 1].getBoundingClientRect().top, innerHeight * .08, innerHeight)).toFixed(3));
  });
  doors.forEach(d => { const r = d.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) d.style.setProperty('--shift', `${(r.top / innerHeight * 5).toFixed(2)}%`); });
  requestAnimationFrame(tick);
};
if (still) scenes.forEach(s => s.run(s.rest, s.el.style)); else requestAnimationFrame(tick);

/* ---------- Live photos ---------- */
const play = (fig, on) => {
  const v = $('video', fig); if (!v) return;
  if (on) v.play().then(() => fig.classList.add('on')).catch(() => {});
  else { v.pause(); fig.classList.remove('on'); }
};
if (!still) {
  const alive = new IntersectionObserver(es => es.forEach(e => play(e.target, e.isIntersecting)), { threshold: .45 });
  $$('.live').forEach(f => alive.observe(f));
}

/* Gifts: the picture changes with the line you are reading */
const shots = $$('.shot'), rows = $$('.list li');
if (shots.length) {
  const show = n => {
    rows.forEach((r, i) => r.classList.toggle('on', i === n));
    shots.forEach((s, i) => { s.classList.toggle('past', i <= n); if (!still) play(s, i === n); });
    $('.shots .badge').hidden = !$('video', shots[n]);
  };
  const reading = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) show(rows.indexOf(e.target)); }),
    { rootMargin: innerWidth > 820 ? '-49% 0px -50%' : '-70% 0px -29%' });
  rows.forEach(r => reading.observe(r)); show(0);
}

/* ---------- Kitchen wall: filter and viewer ---------- */
const viewer = $('.viewer');
if (viewer) {
  const all = $$('.wall .live'); let at = 0;
  const shown = () => all.filter(f => !f.hidden);
  const open = i => {
    const list = shown(); at = (i + list.length) % list.length;
    const v = $('video', viewer); v.src = $('video', list[at]).getAttribute('src'); v.poster = $('img', list[at]).src;
    $('p', viewer).textContent = $('figcaption', list[at]).textContent;
    if (!viewer.open) viewer.showModal();
    if (!still) v.play().catch(() => {});
  };
  all.forEach(f => {
    const fr = $('.frame', f); fr.tabIndex = 0; fr.setAttribute('role', 'button'); fr.setAttribute('aria-label', `Open: ${$('figcaption', f).textContent}`);
    fr.onclick = () => open(shown().indexOf(f));
    fr.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fr.click(); } };
  });
  $$('[data-go]', viewer).forEach(b => { b.onclick = () => +b.dataset.go ? open(at + +b.dataset.go) : viewer.close(); });
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => $('video', viewer).pause());
  viewer.addEventListener('keydown', e => { if (e.key === 'ArrowRight') open(at + 1); if (e.key === 'ArrowLeft') open(at - 1); });
  const tabs = $$('.filter button');
  tabs.forEach(b => { b.onclick = () => {
    tabs.forEach(x => x.setAttribute('aria-pressed', x === b));
    all.forEach(f => { f.hidden = b.textContent !== 'All' && f.dataset.kind !== b.textContent; });
  }; });
}

/* ---------- Candles ---------- */
const candle = $('.wish video');
if (candle) {
  const lit = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || still) return candle.pause();
    if (!candle.src) candle.src = candle.dataset.src;
    candle.play().catch(() => {});
  }, { rootMargin: '30% 0px' });
  lit.observe(candle);
}

/* ---------- Home: the first words of an order ---------- */
$('#startForm')?.addEventListener('submit', e => {
  e.preventDefault();
  draft.save({ m: $('#start').value.trim() || $('#start').placeholder }); go('order.html');
});

/* ---------- Order: show the message on a cake or a gift tag, then hand over to Instagram ---------- */
const form = $('#orderForm');
if (form) {
  const KINDS = ['Birthday cake', 'Wedding or engagement', 'Christmas cake', 'Gift hamper', 'Cake and gift', 'Just because'];
  const ICING = [['Red', '#b3102d'], ['Navy', '#14305e'], ['Pink', '#d9527c'], ['Chocolate', '#4a2412']];
  const radios = (name, list, extra = () => '') => list.map((k, i) => `<label><input type="radio" name="${name}" id="${name}${i}" value="${k}"${i ? '' : ' checked'}><span>${extra(i)}${k}</span></label>`).join('');
  $('#kinds').innerHTML = radios('kind', KINDS);
  $('#icings').innerHTML = radios('icing', ICING.map(x => x[0]), i => `<i style="--i:${ICING[i][1]}"></i>`);
  const msg = $('#msg'), flavour = $('#flavour'), date = $('#date'), note = $('#note'), sent = $('#sent');
  const now = new Date();
  date.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  const value = n => $(`input[name=${n}]:checked`).value;
  const check = (n, v) => { const r = $$(`input[name=${n}]`).find(x => x.value === v); if (r) r.checked = true; };

  /* Break into balanced lines */
  const split = (s, max) => {
    const w = s.trim().split(/\s+/); let best = [s.trim()], score = s.trim().length;
    const cut = (from, left, acc) => {
      if (left === 1) {
        const a = [...acc, w.slice(from).join(' ')], d = Math.max(...a.map(x => x.length)) + a.length * .5;
        if (d < score) { score = d; best = a; } return;
      }
      for (let i = from + 1; i < w.length; i++) cut(i, left - 1, [...acc, w.slice(from, i).join(' ')]);
    };
    if (score >= 11) for (let n = 2; n <= Math.min(max, w.length); n++) cut(0, n, []);
    return best;
  };
  const lines = $$('.icing textPath'), CX = 502, HALF = 205;
  /* The lines sag like the rim of a round cake */
  const arc = (id, y) => $(id).setAttribute('d', `M${CX - HALF} ${y} Q${CX} ${y + 46} ${CX + HALF} ${y}`);
  const pipe = () => {
    const [a, b = ''] = split(msg.value, 2), long = Math.max(a.length, b.length, 5);
    const size = Math.min(b ? 92 : 112, 690 / long), mid = 312 + size * .2;
    arc('#l1', b ? mid - size * .62 : mid); arc('#l2', mid + size * .66);
    [a, b].forEach((s, i) => { lines[i].textContent = s; lines[i].parentNode.style.fontSize = size + 'px'; });
    $('.plate').style.setProperty('--ice', ICING.find(x => x[0] === value('icing'))[1]);
    /* and on the tag */
    const t = split(msg.value, 3), px = Math.min(58, 480 / Math.max(...t.map(x => x.length), 5)), ink = $('.ink');
    ink.replaceChildren(...t.map((s, i) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      el.setAttribute('y', (i - (t.length - 1) / 2) * px * 1.45 + px * .3); el.style.fontSize = px + 'px'; el.textContent = s; return el;
    }));
  };
  const compose = () => {
    const when = date.value ? new Date(date.value + 'T12:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' }) : '';
    const gift = value('kind') === 'Gift hamper', m = msg.value.trim();
    return [`Hi Cake Box! I’d like to order: ${value('kind')}.`,
      !gift && `Flavour: ${flavour.value}`,
      m && (gift ? `On the tag: “${m}”` : `Message: “${m}” in ${value('icing').toLowerCase()} icing`),
      when && `Needed on: ${when}`,
      note.value.trim() && `Notes: ${note.value.trim()}`].filter(Boolean).join('\n');
  };
  const refresh = () => {
    const gift = value('kind') === 'Gift hamper';
    $('.order').classList.toggle('gifting', gift);
    $('#orderTitle').textContent = gift ? 'Write on your gift' : 'Write on your cake';
    $('#msgLabel').textContent = gift ? 'Message on the tag' : 'Message on the cake';
    $('.on-cake').setAttribute('aria-hidden', gift); $('.on-tag').setAttribute('aria-hidden', !gift);
    pipe(); $('#preview').textContent = compose();
    draft.save({ m: msg.value, k: value('kind'), f: flavour.value, d: date.value, n: note.value, i: value('icing') });
  };
  const s = draft.read();
  if (s.m !== undefined) msg.value = s.m;
  if (s.k) check('kind', s.k); if (s.i) check('icing', s.i); if (s.f) flavour.value = s.f;
  if (s.d) date.value = s.d; if (s.n) note.value = s.n;
  form.addEventListener('input', refresh);
  form.addEventListener('submit', e => e.preventDefault());
  $('#send').addEventListener('click', () => {
    navigator.clipboard?.writeText(compose()).then(
      () => { sent.textContent = 'Copied. Paste it into the Instagram chat and send.'; },
      () => { sent.textContent = 'Couldn’t copy automatically. Select the text above and copy it into the chat.'; });
  });
  refresh();
}
}
