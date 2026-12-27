// Page for proposal 4: pictures, a walk through the house and a clickable plan. The walk itself is walk.js (built from walk/src).
{
const $ = id => document.getElementById(id), { rooms, stills } = DATA;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const ar = n => n.toLocaleString('ar-SA');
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
const go = i => { shot = (i + stills.length) % stills.length; $('reel').children[shot].scrollIntoView({ behavior: still ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); caption(); };
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { shot = [...$('reel').children].indexOf(e.target); caption(); } }), { root: $('reel'), threshold: .6 });
[...$('reel').children].forEach(f => seen.observe(f)); caption();
$('prev').onclick = () => go(shot - 1); $('next').onclick = () => go(shot + 1); $('enter').onclick = () => enter(stills[shot].room || 'gate');
addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (mode === 'out' && s) { e.preventDefault(); go(shot + s); } });

// -------------------------------------------------------------------- walk
let script, request = 0;
const fetchWalk = () => script ||= new Promise((ok, no) => { const s = el('script', { src: 'walk.js', onload: ok, onerror: () => { script = null; s.remove(); no(new Error('walk.js')); } }); document.head.append(s); });
const hash = h => { if (location.hash !== h) history.replaceState(history.state, '', h); };
const links = id => (rooms[id]?.to || []).map(t => t.id);
function failed(e) { console.warn('walk:', e?.message || e); if (mode !== 'tour') return; if (!$('list').hidden) closed(); set('out', true); $('note').hidden = false; }
async function walk(id) {
  const current = ++request; room = id; $('note').hidden = true;
  try {
    await fetchWalk(); if (current !== request || mode !== 'tour') return;
    await window.Walk.open(id, { data: 'data/', links, fail: failed, room: r => { if (mode === 'tour') { room = r; hash('#' + r); } } });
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
  const show = () => { $('pick').replaceChildren(...Object.entries(h).filter(([id, r]) => (r.level ?? r.floor) === f && rooms[id]).map(([id, r]) => { const b = el('button', {}, el('b', { textContent: r.ar })); if (r.size) b.append(el('small', { textContent: r.size })); if (id === room) b.setAttribute('aria-current', 'true'); b.onclick = () => shut(() => window.Walk.jump(id)); return b; })); document.querySelectorAll('#list [data-lv]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.lv === f))); $('pick').scrollTop = 0; };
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
  $('sheet').replaceChildren(el('img', { src: `img/plan${f}.webp`, alt: f ? 'مخطط الدور الأول مفروش' : 'مخطط الدور الأرضي مفروش', width: 1760, height: 3060 }),
    ...Object.entries(rooms).filter(([, r]) => r.floor === f && r.label).map(([id, r]) => {
      const b = el('button', { className: r.size && r.size.split('×').reduce((a, n) => a * parseFloat(n), 1) < 7 ? 'tiny' : '' }, r.short || r.ar); if (r.size) b.append(el('small', { textContent: r.size }));
      b.style.left = (r.label[0] + .3) / 17.6 * 100 + '%'; b.style.top = (30.3 - r.label[1]) / 30.6 * 100 + '%'; b.onclick = () => enter(id); return b;
    }));
}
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
