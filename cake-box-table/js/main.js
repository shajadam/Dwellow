const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ramp = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const store = {
  get() { try { return JSON.parse(sessionStorage.getItem('table-order')) || {}; } catch { return {}; } },
  set(o) { try { sessionStorage.setItem('table-order', JSON.stringify({ ...this.get(), ...o })); } catch { /* private mode: nothing is remembered */ } }
};

/* ---------- Cutting a cake ----------
   A slice is the same photo clipped to a wedge, lifted off a wedge of bare board. */
const wedgePath = ([x, y, r], from, to) => {
  const pts = [[x, y]], n = Math.max(2, Math.ceil((to - from) / 6));
  for (let i = 0; i <= n; i++) { const a = (from + (to - from) * i / n) * Math.PI / 180; pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
  return `polygon(${pts.map(p => p.map(v => (v * 100).toFixed(2) + '%').join(' ')).join(',')})`;
};
const geo = c => c.dataset.geo.split(',').map(Number);
const addWedge = (c, from, to) => {
  const turn = $('.turn', c), img = $('img', turn), g = geo(c), mid = (from + to) / 2 * Math.PI / 180;
  const w = document.createElement('div'); w.className = 'wedge';
  const copy = img.cloneNode(); copy.alt = ''; copy.loading = 'eager'; copy.style.clipPath = wedgePath(g, from, to);
  w.style.setProperty('--ux', Math.cos(mid).toFixed(4)); w.style.setProperty('--uy', Math.sin(mid).toFixed(4));
  w.append(copy); turn.append(w); return w;
};
const addHole = (c, clip) => {
  const [x, y] = geo(c), h = document.createElement('div'); h.className = 'hole';
  h.style.cssText = `--hx:${x * 100}%;--hy:${y * 100}%;clip-path:${clip}`; $('.turn', c).append(h);
};
const oneSlice = c => {
  const [a, w] = c.dataset.slice.split(',').map(Number);
  addHole(c, wedgePath(geo(c), a - w / 2, a + w / 2)); $('.hole', c).style.setProperty('--from', a - w / 2); $('.hole', c).style.setProperty('--w', w); addWedge(c, a - w / 2, a + w / 2);
};
const cutInto = (c, n) => {
  $$('.hole,.wedge', c).forEach(e => e.remove());
  const [x, y, r] = geo(c);
  addHole(c, `circle(${r * 100}% at ${x * 100}% ${y * 100}%)`);
  for (let i = 0; i < n; i++) addWedge(c, i * 360 / n - 90, (i + 1) * 360 / n - 90);
};

/* ---------- Piping words on a cake ---------- */
const pipe = (svg, words, colour) => {
  const g = $('g', svg), list = words.trim().split(/\s+/).filter(Boolean), want = words.length > 22 ? 3 : words.length > 9 ? 2 : 1;
  const lines = [];
  for (const w of list) { const l = lines.at(-1); l !== undefined && (l + ' ' + w).length <= Math.max(words.length / want + 2, 6) ? lines[lines.length - 1] = l + ' ' + w : lines.push(w); }
  const long = Math.max(1, ...lines.map(l => l.length)), size = Math.min(190, 1500 / long, 560 / Math.max(1, lines.length));
  g.replaceChildren(...lines.map((l, i) => {
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.textContent = l; t.setAttribute('x', 476); t.setAttribute('y', 476 + size * .3 + (i - (lines.length - 1) / 2) * size * .92); t.setAttribute('font-size', size); return t;
  }));
  /* keep the words clear of the berries round the edge */
  const wide = Math.max(1, ...$$('text', svg).map(t => t.getComputedTextLength()));
  if (wide > 600) $$('text', svg).forEach((t, i) => { const s = size * 600 / wide; t.setAttribute('font-size', s); t.setAttribute('y', 476 + s * .3 + (i - (lines.length - 1) / 2) * s * .92); });
  if (colour) svg.style.setProperty('--ice', colour);
};
const reveal = (svg, k) => $$('text', svg).forEach((t, i, all) => {
  t.style.clipPath = `inset(-60% ${(100 - 100 * ramp(k * all.length, i, i + 1)).toFixed(1)}% -60% -10%)`;
});

/* ---------- Clips play only while you can see them ---------- */
const playing = (p, on) => {
  const v = $('video', p); if (!v || still || p.classList.contains('on') === on) return;
  p.classList.toggle('on', on);
  if (on) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => p.classList.remove('on')); } else v.pause();
};

const scenes = [];
const progress = el => { const b = el.getBoundingClientRect(); return { px: -b.top, run: b.height - innerHeight, seen: b.top < innerHeight && b.bottom > 0 }; };

/* ---------- People counter, shared by home and order ---------- */
let guests = Math.min(24, Math.max(2, store.get().n || 8));
const counters = [];
$$('.count').forEach(c => c.addEventListener('click', e => {
  const b = e.target.closest('[data-step]'); if (!b) return;
  guests = Math.min(24, Math.max(2, guests + +b.dataset.step)); counters.forEach(f => f(true));
}));
const showCount = () => $$('.count output').forEach(o => { o.textContent = guests + ' people'; });
counters.push(showCount); showCount();

/* ---------- Home: the camera travels over the table ---------- */
const table = $('.table');
if (table) {
  const world = $('.world'), view = $('.view'), stops = $$('.stop'), whole = $('.whole');
  const at = stops.map(s => [parseFloat(s.style.getPropertyValue('--x')), parseFloat(s.style.getPropertyValue('--y'))]);
  const DWELL = .85, GO = 1, last = stops.length - 1;
  oneSlice($('.s0 .cake')); const ice = $('.s1 .icing'); pipe(ice, 'Happy Birthday Amma'); document.fonts?.load('40px Sacramento').then(() => pipe(ice, 'Happy Birthday Amma'));
  const cut = $('.s4 .cake'), cta = $('[data-guests]');
  const recut = () => { cutInto(cut, guests); cta.textContent = `Order for ${guests}`; };
  counters.push(recut); recut();
  cta.addEventListener('click', () => store.set({ n: guests }));

  const prints = $$('.s2 .print'), gifts = $$('.s3 .prop'), small = () => innerWidth <= 820;
  const spread = { big: [[46, 53, 72, -6, '560/992'], [68, 38, 46, 4, '600/796'], [87, 44, 50, -3, '600/634'], [73, 79, 42, 8, '600/634']], small: [[24, 60, 40, -7, '560/992'], [70, 52, 31, 5, '600/796'], [32, 88, 27, 6, '600/634'], [76, 84, 32, -5, '560/800']] };
  const box = { big: [[20, 38, 58, -4], [41, 68, 62, 6], [8, 78, 44, -20]], small: [[32, 56, 74, -4], [66, 80, 70, 4], [86, 50, 46, 14]] };
  const lay = () => {
    const k = small() ? 'small' : 'big';
    prints.forEach((p, i) => { const [x, y, h, , ar] = spread[k][i]; p.style.cssText = `left:${x}vw;top:${y}svh;height:${h}svh;aspect-ratio:${ar}`; });
    gifts.forEach((p, i) => { const [x, y, w] = box[k][i], u = small() ? 'vw' : 'svh'; p.style.cssText = `left:${x}vw;top:${y}svh;width:${w}${u}`; });
  };
  lay(); addEventListener('resize', lay);

  const total = stops.length * DWELL + (last + 1) * GO + .55;
  const where = u => { const i = Math.min(last, Math.floor(u / (DWELL + GO))), r = u - i * (DWELL + GO); return { i, d: ramp(r, 0, DWELL), t: ease(ramp(r, DWELL, DWELL + GO)) }; };
  const born = performance.now();
  const goTo = i => { const { run } = progress(table); return table.offsetTop + run * (i * (DWELL + GO) + DWELL * .8) / total; };

  const draw = now => {
    const { px, run, seen } = progress(table); if (!seen) return prints.forEach(p => playing(p, false));
    const { i, d, t } = where(ramp(px, 0, run) * total), w = innerWidth, h = view.clientHeight, end = i === last;
    const fit = small() ? .3 : .3, far = [small() ? 1.05 : 1.14, small() ? .98 : .66];
    const a = at[i], b = end ? far : at[i + 1], lift = Math.sin(Math.PI * t) * .3;
    const z = end ? mix(1, fit, t) : 1 - lift, rot = end ? 0 : Math.sin(Math.PI * t) * (i % 2 ? 3 : -3);
    const x = (mix(a[0], b[0], t) + .5) * w, y = (mix(a[1], b[1], t) + .5) * h;
    world.style.transform = `translate(${w / 2}px,${h / 2}px) scale(${z.toFixed(4)}) rotate(${rot.toFixed(3)}deg) translate(${-x}px,${-y}px)`;
    const pos = i + t;
    stops.forEach((s, n) => {
      const off = pos - n; s.style.visibility = Math.abs(off) < 1 || end ? '' : 'hidden';
      s.style.setProperty('--near', ramp(1 - Math.abs(off), .35, .8).toFixed(3));
      const turn = $('.turn', s); if (turn) turn.style.setProperty('--turn', (Math.sign(off) * ease(Math.min(1, Math.abs(off))) * (n ? 110 : 42)).toFixed(2) + 'deg');
    });
    const local = n => n < i ? 1 : n > i ? 0 : d;
    /* the first slice comes out by itself, the scroll pulls it further */
    const self = still ? 1 : ease(ramp(now - born, 700, 1900));
    $('.s0 .wedge').style.setProperty('--p', (self * 7 + local(0) * (small() ? 9 : 15)).toFixed(2));
    reveal(ice, pos >= 1 ? Math.max(ramp(local(1), 0, .7), i > 1 ? 1 : 0) : 0);
    const deal = ramp(pos, 1.35, 2) + local(2) * .4;
    prints.forEach((p, n) => {
      const k = ease(ramp(deal, n * .16, n * .16 + .6)), r = spread[small() ? 'small' : 'big'][n][3];
      p.style.transform = `translate(-50%,-50%) translate(${((1 - k) * (n % 2 ? 50 : -50)).toFixed(1)}vw,${((1 - k) * -40).toFixed(1)}vh) rotate(${(r + (1 - k) * 40).toFixed(2)}deg)`;
      playing(p, Math.abs(pos - 2) < .55 || end && t > .4);
    });
    gifts.forEach((p, n) => {
      const k = ease(ramp(pos, 2.35 + n * .1, 2.85 + n * .07)), r = box[small() ? 'small' : 'big'][n][3];
      p.style.transform = `translate(-50%,-50%) scale(${mix(1.25, 1, k).toFixed(3)}) rotate(${mix(r - 22, r, k).toFixed(2)}deg)`; p.style.opacity = ramp(k, 0, .35);
    });
    cut.style.setProperty('--p', (ramp(pos, 3.7, 4) * 1.1 + local(4) * 2.4).toFixed(2));
    const e = end ? ramp(t, .72, .95) : 0; whole.style.setProperty('--end', e.toFixed(3)); whole.classList.toggle('on', e > .05);
  };
  if (still) {
    const k = small() ? 'small' : 'big';
    prints.forEach((p, n) => { p.style.transform = `translate(-50%,-50%) rotate(${spread[k][n][3]}deg)`; });
    gifts.forEach((p, n) => { p.style.transform = `translate(-50%,-50%) rotate(${box[k][n][3]}deg)`; });
    $('.s0 .wedge').style.setProperty('--p', 9); cut.style.setProperty('--p', 3);
  } else scenes.push(draw);
  /* tabbing to a button on another part of the table takes the camera there */
  world.addEventListener('focusin', e => {
    const i = stops.indexOf(e.target.closest('.stop')); view.scrollTop = view.scrollLeft = 0;
    if (i >= 0 && !still && e.target.matches(':focus-visible')) scrollTo(0, goTo(i));
  });
}

/* ---------- One thing at a time on a pinned stage ---------- */
const pinned = (sec, hold, place) => {
  const items = $$('.item', sec), view = $('.view', sec);
  const n = items.length - 1;
  scenes.push(now => {
    const { px, run, seen } = progress(sec), u = ramp(px, 0, run) * (n + 2 * hold) - hold, i = Math.floor(u), f = u - i;
    const pos = Math.min(n, Math.max(0, i + ease(ramp(f, hold, 1 - hold))));
    items.forEach((it, k) => {
      const off = pos - k, say = $('.say', it), o = ramp(1 - Math.abs(off) * 2.4, 0, 1);
      say.style.opacity = o.toFixed(3); say.classList.toggle('on', o > .03);
      place(it, off, ramp(u - k, -hold, hold), seen, now, k);
    });
  });
  view.addEventListener('focusin', e => {
    const k = items.indexOf(e.target.closest('.item')); view.scrollTop = 0;
    if (k >= 0 && e.target.matches(':focus-visible')) scrollTo(0, sec.offsetTop + progress(sec).run * (k + hold) / (n + 2 * hold));
  });
  /* every button stays reachable by keyboard */
  $$('.say', sec).forEach(s => { s.style.visibility = 'visible'; s.style.pointerEvents = 'none'; $$('a', s).forEach(a => { a.style.pointerEvents = 'auto'; }); });
  scenes.push(() => $$('.say', sec).forEach(s => $$('a', s).forEach(a => { a.style.pointerEvents = s.classList.contains('on') ? 'auto' : 'none'; })));
};
if (still) { $$('.swing .cake').forEach(oneSlice); $$('.swing .wedge').forEach(w => w.style.setProperty('--p', 12)); $$('.deal .print').forEach(p => { p.style.transform = 'translate(-50%,-50%)'; }); }
const swing = $('.swing'), deal = $('.deal');
if (swing && !still) {
  $$('.cake', swing).forEach(oneSlice);
  const born = performance.now();
  pinned(swing, .3, (it, off, d, seen, now, k) => {
    const c = $('.cake', it), a = -off * 72 * Math.PI / 180, R = innerWidth > 820 ? innerHeight * 1.35 : innerHeight * .95;
    c.style.visibility = Math.abs(off) < .99 ? '' : 'hidden';
    c.style.transform = `translate(${(Math.sin(a) * R).toFixed(1)}px,${((1 - Math.cos(a)) * R).toFixed(1)}px)`;
    c.style.setProperty('--turn', (-off * 200).toFixed(2) + 'deg');
    const self = k ? 0 : ease(ramp(now - born, 600, 1700)) * 6;
    $('.wedge', c).style.setProperty('--p', Math.min(17, self + ease(ramp(d, k ? .15 : .5, 1)) * 17).toFixed(2));
  });
}
if (deal && !still) {
  const lean = [-4, 5, -2, 4, -6];
  pinned(deal, .22, (it, off, d, seen, now, k) => {
    const p = $('.print', it), t = ease(ramp(off, -1, 0));
    p.style.visibility = off > -1 ? '' : 'hidden';
    p.style.transform = `translate(-50%,-50%) translate(${((1 - t) * 40).toFixed(1)}vw,${((1 - t) * 115).toFixed(1)}vh) rotate(${(lean[k] + (1 - t) * 35).toFixed(2)}deg)`;
    playing(p, seen && Math.abs(off) < .5);
  });
}

/* ---------- Order ---------- */
const form = $('#order');
if (form) {
  const saved = store.get(), cakeEl = $('.stand .cake'), ice = $('.icing'), card = $('.card');
  const ICES = [['Berry', '#a5142f'], ['Chocolate', '#4a2415'], ['Pink', '#cf4f7c'], ['Blue', '#2c5f96']];
  const KINDS = ['Birthday cake', 'Wedding or engagement', 'Christmas cake', 'Gift hamper', 'Cake and gift', 'Just because'];
  const chips = (id, name, list, on) => { $(id).innerHTML = list.map(([t, c]) => `<label><input type="radio" name="${name}" value="${t}"${t === on ? ' checked' : ''}><span>${c ? `<i style="--i:${c}"></i>` : ''}${t}</span></label>`).join(''); };
  chips('#ice', 'ice', ICES, ICES.some(i => i[0] === saved.c) ? saved.c : 'Berry');
  chips('#kind', 'kind', KINDS.map(k => [k]), KINDS.includes(saved.k) ? saved.k : 'Birthday cake');
  if (saved.m) $('#msg').value = saved.m; if (saved.f) $('#flavour').value = saved.f; if (saved.i) $('#note').value = saved.i;
  const now = new Date(); $('#date').min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); if (saved.d >= $('#date').min) $('#date').value = saved.d;
  let text = '', timer;
  const show = () => {
    const m = $('#msg').value.trim(), k = form.kind.value, c = form.ice.value, gift = k === 'Gift hamper', d = $('#date').value;
    document.body.classList.toggle('gifting', gift);
    $('h1', form).textContent = gift ? 'Write on your gift' : 'Write on your cake'; $('#msgL').textContent = gift ? 'Message on the tag' : 'Message on the cake';
    pipe(ice, m, ICES.find(i => i[0] === c)[1]); card.textContent = m || ' ';
    text = [`Hi Cake Box! I’d like to order: ${k}.`, !gift && `Flavour: ${$('#flavour').value}`, !gift && `For ${guests} people`, m && (gift ? `On the tag: “${m}”` : `Message: “${m}” in ${c.toLowerCase()} icing`),
      d && `Needed on: ${new Date(d + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, $('#note').value.trim() && `Note: ${$('#note').value.trim()}`].filter(Boolean).join('\n');
    $('#preview').textContent = text;
    store.set({ m: $('#msg').value, k, c, f: $('#flavour').value, d, i: $('#note').value, n: guests });
  };
  form.addEventListener('input', show); form.addEventListener('submit', e => e.preventDefault());
  /* change the number and the cake is cut for you, then closes up again */
  counters.push(changed => {
    show(); if (!changed) return;
    clearTimeout(timer); cutInto(cakeEl, guests); ice.style.opacity = 0;
    $$('.wedge', cakeEl).forEach(w => { w.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1)'; });
    cakeEl.offsetWidth; cakeEl.style.setProperty('--p', 3.4);
    timer = setTimeout(() => { cakeEl.style.setProperty('--p', 0); timer = setTimeout(() => { $$('.hole,.wedge', cakeEl).forEach(e => e.remove()); ice.style.opacity = 1; }, 460); }, 1500);
  });
  ice.style.transition = 'opacity .3s';
  $('#send').addEventListener('click', async e => {
    const say = t => { $('#sent').textContent = t; };
    try { await navigator.clipboard.writeText(text); say('Copied. Paste it into the Instagram chat and send.'); }
    catch { e.preventDefault(); const r = document.createRange(); r.selectNodeContents($('#preview')); getSelection().removeAllRanges(); getSelection().addRange(r); say('Your browser didn’t allow copying. Copy the selected text above, then message us on Instagram.'); }
  });
  show(); document.fonts?.load('40px Sacramento').then(show);
}

/* ---------- Between pages ---------- */
const CLOTHS = { 'cakes.html': '#f0d18a', 'gifts.html': '#e6b3ab', 'order.html': '#e9e6df', 'credits.html': '#e9e6df', 'index.html': '#b9d0dd' };
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a) return;
  if (a.dataset.pick) store.set({ f: a.dataset.pick, k: a.dataset.pick === 'Plum cake' ? 'Christmas cake' : 'Birthday cake' });
  if (a.dataset.kind) store.set({ k: a.dataset.kind, ...(a.dataset.note ? { i: a.dataset.note } : {}) });
  const to = a.getAttribute('href');
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target || !CLOTHS[to] || still) return;
  e.preventDefault(); $('.sheet').style.setProperty('--next', CLOTHS[to]); root.classList.remove('arrive'); root.classList.add('leave');
  try { sessionStorage.setItem('table-sheet', 1); } catch { /* the next page just opens */ }
  setTimeout(() => { location.href = to; }, 470);
});
addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('leave', 'arrive'); });

if (still) { scenes.forEach(f => f(performance.now())); $$('.stop').forEach(s => { s.style.visibility = ''; s.style.setProperty('--near', 1); }); }
else (function loop(now) { scenes.forEach(f => f(now || performance.now())); requestAnimationFrame(loop); })();
