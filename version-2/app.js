// Page for version 2: pictures, a walk through the house and a clickable plan. The walk itself is walk.js (built from walk/src).
{
const $ = id => document.getElementById(id), { rooms, stills } = DATA;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
// Keep measurements numeric for the plan's label sizing and localize only the displayed text.
const ar = n => String(n).replace(/[0-9.]/g, c => c === '.' ? '٫' : '٠١٢٣٤٥٦٧٨٩'[c]);
let mode = 'out', room = null, planFloor = 0;

// ---------------------------------------------------------------- pictures
stills.forEach((s, i) => {
  // upright phones get a crop around the best part (.p), small wide screens a lighter file (.m)
  const img = el('img', { alt: s.ar, loading: i ? 'lazy' : 'eager', decoding: 'async', sizes: 'max(100vw, 160vh)', srcset: `img/${s.id}.m.webp 1200w, img/${s.id}.webp 1920w`, src: `img/${s.id}.webp` });
  const f = el('figure', {}, el('picture', {}, el('source', { media: '(max-aspect-ratio: 3/5)', srcset: `img/${s.id}.p.webp` }), img));
  f.style.setProperty('--p', (s.focus ?? 50) + '%'); $('reel').append(f);
});
let shot = 0;
const caption = () => { $('cap').replaceChildren(stills[shot].ar + ' ', el('span', { textContent: `${ar(shot + 1)} من ${ar(stills.length)}` })); };
// while the reel slides to a picture the buttons asked for, the ones it passes must not change the count
let target = -1, timer;
const arrived = () => { target = -1; clearTimeout(timer); };
const go = i => {
  const from = shot; shot = (i + stills.length) % stills.length; target = shot; clearTimeout(timer); timer = setTimeout(arrived, 1500);
  $('reel').children[shot].scrollIntoView({ behavior: still || Math.abs(shot - from) > 1 ? 'instant' : 'smooth', inline: 'center', block: 'nearest' }); caption();
};
for (const t of ['pointerdown', 'wheel']) $('reel').addEventListener(t, arrived, { passive: true });
const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const i = [...$('reel').children].indexOf(e.target); if (target >= 0 && i !== target) return; arrived(); shot = i; caption(); }), { root: $('reel'), threshold: .6 });
[...$('reel').children].forEach(f => seen.observe(f)); caption();
$('prev').onclick = () => go(shot - 1); $('next').onclick = () => go(shot + 1); $('enter').onclick = () => enter(stills[shot].room || 'gate');
addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (mode === 'out' && s) { e.preventDefault(); go(shot + s); } });

// -------------------------------------------------------------------- walk
let script, request = 0;
const fetchWalk = () => script ||= new Promise((ok, no) => { const s = el('script', { src: 'walk.js', onload: ok, onerror: () => { script = null; s.remove(); no(new Error('walk.js')); } }); document.head.append(s); });
const hash = h => { if (location.hash !== h) history.replaceState(history.state, '', h); };
const links = id => (rooms[id]?.to || []).map(t => t.id);
function failed(e) { console.warn('walk:', e?.message || e); if (mode !== 'tour') return; if (!$('list').hidden) closed(); set('out', true); $('note').hidden = false; }
// The tour loads its own room labels. Use the plan's wording on signs and in the room list too.
let labelledRooms;
function labelTour(id) {
  const h = window.Walk.w?.rooms;
  if (!h?.[id] || h === labelledRooms) return;
  labelledRooms = h;
  for (const [key, r] of Object.entries(h)) {
    if (rooms[key]) r.ar = rooms[key].ar;
    if (r.size) r.size = ar(r.size);
  }
  // The first room heading has already been displayed when the tour calls us.
  $('name').textContent = h[id].ar;
  if (h[id].size) $('floor').textContent = h[id].size;
}
async function walk(id) {
  const current = ++request; room = id; $('note').hidden = true;
  try {
    await fetchWalk(); if (current !== request || mode !== 'tour') return;
    await window.Walk.open(id, { data: 'data/', links, fail: failed, room: r => { labelTour(r); if (mode === 'tour') { room = r; hash('#' + r); } } });
    if (current === request && mode === 'tour' && history.state?.list) list();
  } catch (e) { if (current === request) failed(e); }
}
$('again').onclick = () => enter(room || 'gate'); $('hide').onclick = () => { $('note').hidden = true; };

// list of rooms: opening it adds a history step, so the phone's back button closes it
let after = null, closing = false;
function list() {
  if (!window.Walk?.ready || !$('list').hidden) return;
  window.Walk.stop();
  const h = window.Walk?.w?.rooms || rooms; let f = 0;
  const show = () => { $('pick').replaceChildren(...Object.entries(h).filter(([id, r]) => (r.level ?? r.floor) === f && rooms[id]).map(([id, r]) => { const b = el('button', {}, el('b', { textContent: r.ar })); if (r.size) b.append(el('small', { textContent: ar(r.size) })); if (id === room) b.setAttribute('aria-current', 'true'); b.onclick = () => shut(() => window.Walk.jump(id)); return b; })); document.querySelectorAll('#list [data-lv]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.lv === f))); $('pick').scrollTop = 0; };
  f = (h[room]?.level ?? rooms[room]?.floor) || 0; document.querySelectorAll('#list [data-lv]').forEach(b => { b.onclick = () => { f = +b.dataset.lv; show(); }; }); show(); $('list').hidden = false; if (!history.state?.list) history.pushState({ list: 1 }, '', location.hash); $('shut').focus({ preventScroll: true });
}
const shut = f => { if (closing) return; closing = true; after = f || null; if (history.state?.list) history.back(); else closed()?.(); };
const closed = () => { $('list').hidden = true; closing = false; const f = after; after = null; $(f ? 'gl' : 'rooms').focus({ preventScroll: true }); return f; };
$('rooms').onclick = list; $('shut').onclick = () => shut(); $('list').onclick = e => { if (e.target === $('list')) shut(); };
addEventListener('keydown', e => {
  if ($('list').hidden) return;
  if (e.key === 'Escape') shut();
  if (e.key === 'Tab') {
    const buttons = [...$('list').querySelectorAll('button')], i = buttons.indexOf(document.activeElement);
    e.preventDefault(); buttons[(i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
  }
});

// -------------------------------------------------------------------- plan
function plan(f) {
  planFloor = f; document.querySelectorAll('#floors button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.floor === f)));
  $('sheet').replaceChildren(el('img', { src: `img/plan${f}.webp`, alt: f ? 'مخطط الدور الأول مع الأثاث' : 'مخطط الدور الأرضي مع الأثاث', width: 1760, height: 3060 }),
    ...Object.entries(rooms).filter(([, r]) => r.floor === f && r.label).map(([id, r]) => {
      const b = el('button', { className: r.size && r.size.split('×').reduce((a, n) => a * parseFloat(n), 1) < 7 ? 'tiny' : '' }, el('b', { textContent: (r.short || r.ar).replace(' / ', '\n') })); b.dataset.id = id; b.setAttribute('aria-label', r.ar + (r.size ? '، ' + ar(r.size) : '')); if (r.size) b.append(el('small', { textContent: ar(r.size) }));
      b.style.left = (r.label[0] + .3) / 17.6 * 100 + '%'; b.style.top = (30.3 - r.label[1]) / 30.6 * 100 + '%'; return b;
    }),
    // sides of the plot, in metres
    ...[[8.5, 30, '17.00', 0], [17, 15, '30.00', 90], [0, 17, '26.00', 90], [10.5, 0, '13.00', 0], [2, 2, '5.66', 45]].map(([x, y, t, r]) => { const d = el('span', { className: 'dim', textContent: ar(t) + ' م' }); d.style.left = (x + .3) / 17.6 * 100 + '%'; d.style.top = (30.3 - y) / 30.6 * 100 + '%'; d.style.setProperty('--r', r + 'deg'); return d; }));
  fit();
}
// a label wider than its room shows the name only
function fit() {
  const metre = $('sheet').clientWidth / 17.6; if (!metre) return;
  const labels = [...$('sheet').querySelectorAll('button')]; labels.forEach(b => b.classList.remove('bare'));
  labels.filter(b => { const box = rooms[b.dataset.id].box; return box && b.offsetWidth > (box[2] - box[0] + .2) * metre; }).forEach(b => b.classList.add('bare'));
}
new ResizeObserver(fit).observe($('sheet')); document.fonts?.ready.then(fit);
// a tap opens the label under the finger, or else the room it lands in, or else the closest label within reach
$('sheet').onclick = e => {
  const near = e.target.closest('button'); if (!e.detail) { if (near) enter(near.dataset.id); return; }
  const s = $('sheet').getBoundingClientRect(), x = (e.clientX - s.left) / s.width * 17.6 - .3, y = 30.3 - (e.clientY - s.top) / s.height * 30.6;
  const on = [...$('sheet').querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
  const inside = Object.keys(rooms).find(id => { const b = rooms[id].box; return b && rooms[id].floor === planFloor && x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; });
  const id = on?.dataset.id || inside || near?.dataset.id; if (id) enter(id);
};
document.querySelectorAll('#floors button').forEach(b => { b.onclick = () => plan(+b.dataset.floor); });
$('map').onclick = () => { plan(rooms[room]?.floor || 0); set('plan'); };

// ----------------------------------------------------------------- routing
function set(m, swap) {
  mode = m; for (const k of ['out', 'tour', 'plan']) $(k).hidden = k !== m; if (m !== 'tour') window.Walk?.close();
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
  const h = m === 'tour' ? '#' + room : m === 'plan' ? '#plan' : '#out'; if (location.hash !== h) history[swap ? 'replaceState' : 'pushState'](null, '', h);
}
function enter(id) { room = id; set('tour'); walk(id); }
document.querySelectorAll('nav button').forEach(b => { b.onclick = () => { const m = b.dataset.mode; if (m === mode) return; if (m === 'tour') return enter(room || 'gate'); if (m === 'plan') plan(room ? rooms[room]?.floor || 0 : planFloor); set(m); }; });
const route = () => {
  const h = location.hash.slice(1);
  if (!$('list').hidden && !history.state?.list) {
    const choose = closed(); if (choose && mode === 'tour' && h === room) return choose();
  }
  if (Object.prototype.hasOwnProperty.call(rooms, h)) {
    if (mode !== 'tour' || room !== h) enter(h);
    else if (history.state?.list) list();
  } else if (h === 'plan') { plan(planFloor); set('plan'); } else set('out', true);
};
addEventListener('popstate', route); addEventListener('hashchange', route); route();
}
