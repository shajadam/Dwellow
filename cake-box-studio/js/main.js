const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ramp = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a))), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const store = {
  get() { try { return JSON.parse(sessionStorage.getItem('studio-order')) || {}; } catch { return {}; } },
  set(o) { try { sessionStorage.setItem('studio-order', JSON.stringify({ ...this.get(), ...o })); } catch { /* private mode: nothing is remembered */ } }
};
const scenes = [];

/* ---------- A giant word always fills its section, edge to edge ---------- */
const fit = () => $$('.word').forEach(w => {
  w.style.fontSize = '100px';
  const box = w.parentElement.clientHeight, tall = innerWidth > 820 ? .86 : .5;
  w.style.fontSize = Math.min(100 * innerWidth * .92 / w.offsetWidth, box * tall) + 'px';
});
fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit);

/* ---------- Clips play only while you can see them ---------- */
const play = (box, on) => {
  const v = $('video', box); if (!v || still) return;
  if (on) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
};
const eye = new IntersectionObserver(es => es.forEach(e => { e.target.classList.toggle('on', e.isIntersecting && !still); play(e.target, e.isIntersecting); }), { threshold: .3 });
$$('.clip').forEach(c => eye.observe(c));

/* ---------- Home ---------- */
const hero = $('#hero');
if (hero) {
  const INFO = {
    velvet: ['Red velvet', 'Three crimson layers with whipped cream between every one.'],
    chocolate: ['Chocolate', 'Dark, moist crumb under a glossy pour of warm chocolate.'],
    vanilla: ['Vanilla', 'Light sponge, smooth white cream and a ring of berries.']
  };
  const names = Object.keys(INFO), plinth = $('.plinth'), chart = $('.chart'), bits = $$('.bit');
  let now = 'velvet', people = 12, touched = false;

  const label = () => {
    const [t, text] = INFO[now];
    $('#blurb').textContent = text; $('#heroOrder').textContent = `Order ${t.toLowerCase()}`;
    $('#tName').textContent = `${t} for ${people}`; $('#tText').textContent = text;
    $$('.chart img').forEach(i => { i.src = `img/${now}.webp`; i.parentElement.dataset.c = now; });
    $$('[data-pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === now));
  };
  const show = next => {
    if (next === now) return;
    const from = now; now = next;
    [['.hero .word', 'w'], ['.plinth .c', 'c']].forEach(([sel, key]) => $$(sel).forEach(el => {
      const n = el.dataset[key];
      if (n === next) { el.style.transition = 'none'; el.classList.remove('gone'); el.classList.add('next'); el.offsetWidth; el.style.transition = ''; el.classList.remove('next'); }
      else if (n === from) el.classList.add('gone');
    }));
    bits.forEach(b => b.classList.toggle('off', b.dataset.for !== next));
    label();
  };
  $('.pick').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) { touched = true; show(b.dataset.pick); } });
  const pickSize = b => {
    people = +b.dataset.n;
    $$('.chart button').forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
    $$('.marks b').forEach(m => m.classList.toggle('on', +m.dataset.m === people)); label();
  };
  $$('.chart button').forEach((b, i, all) => {
    b.tabIndex = i === 1 ? 0 : -1; b.addEventListener('click', () => pickSize(b));
    b.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const t = all[(i + d + all.length) % all.length]; pickSize(t); t.focus();
    });
  });
  ['#heroOrder', '#tGo'].forEach(s => $(s).addEventListener('click', () => store.set({ f: INFO[now][0], k: 'Birthday cake', ...(s === '#tGo' ? { n: String(people) } : {}) })));
  /* the flavours introduce themselves until somebody chooses or scrolls */
  if (!still) setInterval(() => { if (!touched && scrollY < 40 && !document.hidden && !hero.matches(':focus-within')) show(names[(names.indexOf(now) + 1) % 3]); }, 4600);

  let mx = 0, my = 0, sx = 0, sy = 0;
  hero.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  if (still) chart.classList.remove('wait');
  else scenes.push(t => {
    /* the hero cake travels down the page and takes its place in the line-up */
    const slot = $('.chart button:nth-child(2) .c'), a = { x: plinth.offsetLeft, y: hero.offsetTop + plinth.offsetTop, w: plinth.offsetWidth };
    const r = slot.getBoundingClientRect(), bx = r.left, by = r.top + scrollY, land = Math.max(200, by + r.height - innerHeight * .86);
    const k = ease(ramp(scrollY, 0, land)), s = mix(1, r.width / a.w, k), home = k >= 1;
    chart.classList.toggle('wait', !home); plinth.style.visibility = home ? 'hidden' : '';
    plinth.style.transform = `translate(${(k ** 2.5 * (bx + r.width / 2 - a.x - a.w / 2)).toFixed(1)}px,${(k * (by + r.height - a.y - a.w)).toFixed(1)}px) scale(${s.toFixed(4)})`;
    if (scrollY > innerHeight) return;
    sx += (mx - sx) * .06; sy += (my - sy) * .06;
    bits.forEach((b, i) => {
      const d = +b.dataset.depth, up = scrollY * (d / 11);
      b.style.setProperty('--mx', (-sx * d * 5).toFixed(1) + 'px'); b.style.setProperty('--my', (-sy * d * 5 - up + Math.sin(t / 1300 + i * 1.7) * d * .7).toFixed(1) + 'px');
      b.style.setProperty('--r', (+b.dataset.r + scrollY * .06 * (i % 2 ? 1 : -1) + Math.sin(t / 1900 + i) * 5).toFixed(2) + 'deg');
    });
  });

  const paper = $('.paper');
  scenes.push(() => { const b = paper.getBoundingClientRect(); paper.style.setProperty('--tilt', mix(-4, 0, ramp(b.top, innerHeight, innerHeight * .1)).toFixed(2) + 'deg'); });

  /* the ring fills as you scroll and the clip inside changes with it */
  const dial = $('.dial'), steps = $$('.steps div'), lens = $$('.lens div'), arc = $('#arc'), ticks = $('#ticks');
  ticks.innerHTML = Array.from({ length: 72 }, (_, i) => `<line x1="200" y1="${i % 18 ? 4 : -4}" x2="200" y2="10" transform="rotate(${i * 5} 200 200)"${i % 18 ? '' : ' stroke="#fff" stroke-width="3"'}/>`).join('');
  let step = -1;
  scenes.push(() => {
    const b = dial.getBoundingClientRect(), seen = b.top < innerHeight && b.bottom > 0, p = still ? 1 : ramp(-b.top, 0, b.height - innerHeight), n = Math.min(3, Math.floor(p * 4));
    if (!seen) { if (step >= 0) { play(lens[step], false); step = -1; } return; }
    arc.setAttribute('stroke-dasharray', `${(p * 100).toFixed(2)} 100`); ticks.setAttribute('transform', `rotate(${(-p * 90).toFixed(2)} 200 200)`);
    if (n === step) return;
    step = n; steps.forEach((s, i) => s.classList.toggle('on', i === n)); lens.forEach((l, i) => { l.classList.toggle('on', i === n); play(l, i === n); });
  });
}

/* ---------- Giant words drift behind the cakes ---------- */
const drift = $$('.day,.flav').map(s => [s, $('.word', s)]);
if (drift.length && !still) scenes.push(() => drift.forEach(([s, w], i) => {
  const b = s.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return;
  w.style.setProperty('--dx', ((b.top / innerHeight) * (i % 2 ? -14 : 14)).toFixed(2) + 'vw');
}));

/* ---------- Links that fill in the order ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-flavour],a[data-kind]'); if (!a) return;
  store.set({ ...(a.dataset.flavour ? { f: a.dataset.flavour, k: a.dataset.kind || 'Birthday cake' } : { k: a.dataset.kind }), ...(a.dataset.note ? { i: a.dataset.note } : {}) });
});

/* ---------- Order ---------- */
const form = $('#order');
if (form) {
  const saved = store.get(), svg = $('.stand svg'), card = $('.card');
  const ICES = [['Red', '#9c1b2e'], ['Chocolate', '#4a2a20'], ['Pink', '#c2557c'], ['Gold', '#9a6b1c']];
  const KINDS = ['Birthday cake', 'Wedding or engagement', 'Christmas cake', 'Gift hamper', 'Cake and gift', 'Just because'];
  const chips = (id, name, list, on) => { $(id).innerHTML = list.map(([t, c]) => `<label><input type="radio" name="${name}" value="${t}"${t === on ? ' checked' : ''}><span>${c ? `<i style="--i:${c}"></i>` : ''}${t}</span></label>`).join(''); };
  chips('#ice', 'ice', ICES, ICES.some(i => i[0] === saved.c) ? saved.c : 'Red'); chips('#kind', 'kind', KINDS.map(k => [k]), KINDS.includes(saved.k) ? saved.k : 'Birthday cake');
  for (const [id, k] of [['#msg', 'm'], ['#flavour', 'f'], ['#people', 'n'], ['#note', 'i']]) if (saved[k]) $(id).value = saved[k];
  const t0 = new Date(); $('#date').min = new Date(t0 - t0.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); if (saved.d >= $('#date').min) $('#date').value = saved.d;

  /* words follow the curve of the cake's front */
  const pipe = (m, colour) => {
    const words = m.split(/\s+/); let best = [m, ''];
    if (m.length > 11 && words.length > 1) { let gap = 99; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), g = Math.abs(a.length - b.length); if (g < gap) { gap = g; best = [a, b]; } } }
    const two = !!best[1], paths = $$('path', svg), lines = $$('textPath', svg); svg.style.setProperty('--ice', colour);
    const ys = two ? [630, 770] : [700, 0];
    paths.forEach((p, i) => p.setAttribute('d', `M60 ${ys[i] - 34} Q429 ${ys[i] + 62} 798 ${ys[i] - 34}`));
    let size = two ? 150 : 190; lines.forEach((l, i) => { l.textContent = best[i]; l.parentElement.setAttribute('font-size', size); });
    const wide = Math.max(...lines.map(l => l.getComputedTextLength())); if (wide > 600) lines.forEach(l => l.parentElement.setAttribute('font-size', size * 600 / wide));
  };
  let text = '';
  const show = () => {
    const m = $('#msg').value.trim(), k = form.kind.value, c = form.ice.value, gift = k === 'Gift hamper', d = $('#date').value, n = $('#people').value;
    document.body.classList.toggle('gifting', gift); $('h1', form).textContent = gift ? 'Write on your gift' : 'Write on your cake'; $('#msgL').textContent = gift ? 'Message on the tag' : 'Message on the cake';
    pipe(m, ICES.find(i => i[0] === c)[1]); card.textContent = m || ' ';
    text = [`Hi Cake Box! I’d like to order: ${k}.`, !gift && `Flavour: ${$('#flavour').value}`, !gift && (n === 'more' ? 'For more than 24 people' : `For about ${n} people`), m && (gift ? `On the tag: “${m}”` : `Message: “${m}” in ${c.toLowerCase()} icing`),
      d && `Needed on: ${new Date(d + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, $('#note').value.trim() && `Note: ${$('#note').value.trim()}`].filter(Boolean).join('\n');
    $('#preview').textContent = text; store.set({ m: $('#msg').value, k, c, f: $('#flavour').value, d, i: $('#note').value, n });
  };
  form.addEventListener('input', show); form.addEventListener('submit', e => e.preventDefault());
  $('#send').addEventListener('click', async e => {
    const say = t => { $('#sent').textContent = t; };
    try { await navigator.clipboard.writeText(text); say('Copied. Paste it into the Instagram chat and send.'); }
    catch { e.preventDefault(); const r = document.createRange(); r.selectNodeContents($('#preview')); getSelection().removeAllRanges(); getSelection().addRange(r); say('Your browser didn’t allow copying. Copy the selected text above, then message us on Instagram.'); }
  });
  show(); document.fonts?.load('40px Sacramento').then(show);
}

if (scenes.length) (function loop(t) { scenes.forEach(f => f(t || 0)); requestAnimationFrame(loop); })();
