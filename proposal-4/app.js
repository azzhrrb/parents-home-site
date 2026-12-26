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
  const img = el('img', { alt: s.ar, loading: i ? 'lazy' : 'eager', decoding: 'async', sizes: 'max(100vw, 160vh)', srcset: `img/${s.id}.m.webp 1360w, img/${s.id}.webp 2400w`, src: `img/${s.id}.webp` });
  const f = el('figure', {}, el('picture', {}, el('source', { media: '(max-aspect-ratio: 3/5)', srcset: `img/${s.id}.p.webp` }), img));
  f.style.setProperty('--p', (s.focus ?? 50) + '%'); $('reel').append(f);
});
let shot = 0;
const caption = () => { $('cap').textContent = `${stills[shot].ar} · ${ar(shot + 1)}\u00a0من\u00a0${ar(stills.length)}`; };
const go = i => { shot = (i + stills.length) % stills.length; $('reel').children[shot].scrollIntoView({ behavior: still ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); caption(); };
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { shot = [...$('reel').children].indexOf(e.target); caption(); } }), { root: $('reel'), threshold: .6 });
[...$('reel').children].forEach(f => seen.observe(f)); caption();
$('prev').onclick = () => go(shot - 1); $('next').onclick = () => go(shot + 1); $('enter').onclick = () => enter(stills[shot].room || 'gate');
addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (mode === 'out' && s) { e.preventDefault(); go(shot + s); } });

// -------------------------------------------------------------------- walk
let script;
const fetchWalk = () => script ||= new Promise((ok, no) => { const s = el('script', { src: 'walk.js', onload: ok, onerror: () => { script = null; s.remove(); no(new Error('walk.js')); } }); document.head.append(s); });
const hash = h => { if (location.hash !== h) history.replaceState(history.state, '', h); };
const links = id => (rooms[id]?.to || []).map(t => t.id);
function failed(e) { console.warn('walk:', e?.message || e); if (mode !== 'tour') return; set('out', true); $('note').hidden = false; }
async function walk(id) {
  room = id; $('note').hidden = true;
  try { await fetchWalk(); if (mode !== 'tour') return; await window.Walk.open(id, { data: 'data/', links, fail: failed, room: r => { room = r; if (mode === 'tour') hash('#' + r); } }); if (mode !== 'tour') window.Walk.close(); } catch (e) { failed(e); }
}
$('again').onclick = () => enter(room || 'gate'); $('hide').onclick = () => { $('note').hidden = true; };

// list of rooms: opening it adds a history step, so the phone's back button closes it
let after = null;
function list() {
  const h = window.Walk?.w?.rooms || rooms; let f = 0;
  const show = () => { $('pick').replaceChildren(...Object.entries(h).filter(([id, r]) => (r.level ?? r.floor) === f && rooms[id]).map(([id, r]) => { const b = el('button', {}, el('b', { textContent: r.ar })); if (r.size) b.append(el('small', { textContent: r.size })); if (id === room) b.setAttribute('aria-current', 'true'); b.onclick = () => shut(() => window.Walk.jump(id)); return b; })); document.querySelectorAll('#list [data-lv]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.lv === f))); $('pick').scrollTop = 0; };
  f = (h[room]?.level ?? rooms[room]?.floor) || 0; document.querySelectorAll('#list [data-lv]').forEach(b => { b.onclick = () => { f = +b.dataset.lv; show(); }; }); show(); $('list').hidden = false; history.pushState({ list: 1 }, '', location.hash); $('shut').focus({ preventScroll: true });
}
const shut = f => { after = f || null; if (history.state?.list) history.back(); else closed(); };
const closed = () => { $('list').hidden = true; const f = after; after = null; $('gl').focus({ preventScroll: true }); f?.(); };
$('rooms').onclick = list; $('shut').onclick = () => shut(); $('list').onclick = e => { if (e.target === $('list')) shut(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('list').hidden) shut(); });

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
  if (!$('list').hidden) return closed(); const h = location.hash.slice(1);
  if (rooms[h]) { if (mode !== 'tour' || room !== h) enter(h); } else if (h === 'plan') { plan(planFloor); set('plan'); } else set('out', true);
};
addEventListener('popstate', route); route();
}
