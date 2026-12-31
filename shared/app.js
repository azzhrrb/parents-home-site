// The page of all versions: pictures, a walk through the house, a clickable plan and the cost. The walk itself is each version's own walk.js.
// Each version's index.html and data.js stay the source of its texts and rooms. Switching version swaps them in place, without loading a new page.
{
const $ = id => document.getElementById(id);
const ALL = ['proposal-4', 'version-2', 'version-3'], folder = () => ALL.find(v => location.pathname.includes('/' + v)) || ALL[0], root = new URL('../', location.href.split(/[?#]/)[0]).href, base = v => root + v + '/';
let ver = folder(), { rooms, stills, notes = [], plan: drawn } = DATA;      // drawn: a newer plan than the one the pictures and the walk were made from
const onPlan = () => drawn?.rooms || rooms, marks = () => drawn?.notes || notes, flatOnly = () => noTour() || !!drawn;
// a version without 3D yet has no stills: its plan and cost work, pictures and walk say so
const waiting = () => !stills.length, walks = list => list.some(s => s.room), noTour = () => !walks(stills);      // no pictures yet; pictures but no tour and no 3D plan
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
// Keep measurements numeric for the plan's label sizing and localize only the displayed text.
const ar = n => String(n).replace(/[0-9.]/g, c => c === '.' ? '٫' : '٠١٢٣٤٥٦٧٨٩'[c]);
const FRESH = 'd10b393f';      // change when a plan changes: browsers then drop their old copies of the drawings and rooms
const digits = n => ver === 'proposal-4' ? n : ar(n), FLOORS = ['الدور الأرضي', 'الدور الأول', 'السطح'];
let mode = 'out', room = null, planFloor = 0, flat = false;

// ------------------------------------------------------------------- tabs
// the light patch behind the chosen tab slides; groups on a hidden screen are placed when it opens
function thumbs() {
  document.querySelectorAll('.seg').forEach(g => {
    const on = g.querySelector('[aria-pressed=true],[aria-current]'); if (!on?.offsetWidth) return;
    g.style.setProperty('--x', on.offsetLeft + 'px'); g.style.setProperty('--w', on.offsetWidth + 'px'); if (!g.classList.contains('set')) requestAnimationFrame(() => g.classList.add('set'));
  });
}
const press = (q, f) => { document.querySelectorAll(q).forEach(b => b.setAttribute('aria-pressed', String(f(b)))); thumbs(); };
addEventListener('resize', thumbs); document.fonts?.ready.then(thumbs);

// ---------------------------------------------------------------- pictures
let shot = 0, seen;
$('where').append(el('p', { id: 'old', textContent: 'المخطط السابق' }));
const picture = (s, i) => {
  // upright phones get a crop around the best part (.p), small wide screens a lighter file (.m)
  const u = base(ver) + 'img/' + s.id, img = el('img', { alt: s.ar, loading: i ? 'lazy' : 'eager', decoding: 'async', sizes: 'max(100vw, 160vh)', srcset: `${u}.m.webp 1200w, ${u}.webp 1920w`, src: `${u}.webp` });
  const f = el('figure', {}, el('picture', {}, el('source', { media: '(max-aspect-ratio: 3/5)', srcset: `${u}.p.webp` }), img));
  f.style.setProperty('--p', (s.focus ?? 50) + '%'); return f;
};
function pictures(id) {
  seen?.disconnect(); arrived(); const w = waiting(); $('prev').hidden = $('next').hidden = w; $('enter').hidden = document.querySelector('nav [data-mode=tour]').disabled = document.querySelector('#kind [data-flat="0"]').disabled = noTour();
  // a version without pictures offers the plan and the cost only
  for (const q of ['nav [data-mode=out]', 'nav [data-mode=tour]', '#kind']) document.querySelector(q).hidden = w; $('kind').hidden = w || !!drawn; $('old').hidden = !drawn; thumbs();
  if (w) { shot = 0; $('reel').replaceChildren(); $('cap').textContent = ''; return; }
  shot = Math.max(0, stills.findIndex(s => s.id === id));
  $('reel').replaceChildren(...stills.map(picture)); const at = $('reel').children[shot]; at.querySelector('img').loading = 'eager';
  if (shot) at.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'nearest' }); else $('reel').scrollLeft = 0;
  seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const i = [...$('reel').children].indexOf(e.target); if (target >= 0 && i !== target) return; arrived(); shot = i; caption(); }), { root: $('reel'), threshold: .6 });
  [...$('reel').children].forEach(f => seen.observe(f)); caption();
}
const caption = () => { $('cap').replaceChildren(stills[shot].ar + ' ', el('span', { textContent: `${ar(shot + 1)} من ${ar(stills.length)}` })); };
// while the reel slides to a picture the buttons asked for, the ones it passes must not change the count
let target = -1, timer;
const arrived = () => { target = -1; clearTimeout(timer); };
const go = i => {
  const from = shot; shot = (i + stills.length) % stills.length; target = shot; clearTimeout(timer); timer = setTimeout(arrived, 1500);
  $('reel').children[shot].scrollIntoView({ behavior: still || Math.abs(shot - from) > 1 ? 'instant' : 'smooth', inline: 'center', block: 'nearest' }); caption();
};
for (const t of ['pointerdown', 'wheel']) $('reel').addEventListener(t, arrived, { passive: true });
$('prev').onclick = () => go(shot - 1); $('next').onclick = () => go(shot + 1); $('enter').onclick = () => enter(stills[shot].room || 'gate');
addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (mode === 'out' && s && !waiting()) { e.preventDefault(); go(shot + s); } });

// -------------------------------------------------------------------- walk
let script, request = 0, walkVer = null;     // the walk of one version stays loaded; the other version's walk needs a fresh page
const fetchWalk = () => script ||= new Promise((ok, no) => { walkVer = ver; const s = el('script', { src: base(ver) + 'walk.js', onload: ok, onerror: () => { script = walkVer = null; s.remove(); no(new Error('walk.js')); } }); document.head.append(s); });
const hash = h => { if (location.hash !== h) history.replaceState(history.state, '', h); };
function failed(e) { console.warn('walk:', e?.message || e); if (mode !== 'tour') return; if (!$('list').hidden) closed(); set('out', true); $('note').hidden = false; }
// The tour loads its own room labels. Use the plan's wording on signs and in the room list too.
let labelledRooms;
function labelTour(id) {
  const h = window.Walk.w?.rooms;
  if (ver === 'proposal-4' || !h?.[id] || h === labelledRooms) return;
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
  const current = ++request, here = rooms; room = id; $('note').hidden = true;
  try {
    await fetchWalk(); if (current !== request || mode !== 'tour') return;
    await window.Walk.open(id, { data: base(ver) + 'data/', links: id => (here[id]?.to || []).map(t => t.id), fail: failed, room: r => { labelTour(r); if (mode === 'tour') { room = r; hash('#' + r); } } });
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
  const show = () => { $('pick').replaceChildren(...Object.entries(h).filter(([id, r]) => (r.level ?? r.floor) === f && rooms[id]).map(([id, r]) => { const b = el('button', {}, el('b', { textContent: r.ar })); if (r.size) b.append(el('small', { textContent: digits(r.size) })); if (id === room) b.setAttribute('aria-current', 'true'); b.onclick = () => shut(() => window.Walk.jump(id)); return b; })); press('#list [data-lv]', b => +b.dataset.lv === f); $('pick').scrollTop = 0; };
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
const pics = new Map();       // plan drawings already fetched, so a second look is instant
function drawing(v, f, simple) {
  const src = base(v) + (simple ? `img/flat${f}.svg?v=${FRESH}` : `img/plan${f}.webp`); let img = pics.get(src);
  if (!img) { img = el('img', { src, alt: `مخطط ${FLOORS[f]} ${simple ? 'بدون 3D' : 'مع الأثاث'}`, width: 1760, height: 3060, decoding: 'async' }); img.onerror = () => pics.delete(src); if (!simple) img.style.background = `url("${base(v)}img/plan${f}.s.webp") 0 0/100% 100%`; pics.set(src, img); }
  return img;
}
let turn = 0;
const floors = () => Math.max(...Object.values(onPlan()).map(r => r.floor)) + 1;
function plan(f) {
  f = Math.min(f, floors() - 1); if (flatOnly()) flat = true; document.querySelectorAll('#floors [data-floor="2"],#list [data-lv="2"]').forEach(b => { b.hidden = floors() < 3; });
  planFloor = f; press('#floors button', b => +b.dataset.floor === f); press('#kind button', b => !!+b.dataset.flat === flat);
  // the old drawing stays until the new one can be shown whole; on a slow line a small preview comes first
  const current = ++turn, img = drawing(ver, f, flat), show = () => { if (current === turn) { sheet(img, f); place(); } };
  if (!$('sheet').children.length) return show();
  Promise.race([img.decode().catch(() => {}), new Promise(ok => setTimeout(ok, 150))]).then(show);
}
// a plan taller than the screen opens on the house and its entrances, not on the empty back yard
let placed;
function place() {
  if (placed === ver) return; placed = ver; if (!flatOnly()) return;
  const p = $('plan'), extra = $('sheet').getBoundingClientRect().bottom - p.getBoundingClientRect().bottom + 12; if (extra > 0) p.scrollTop += extra;
}
function sheet(img, f) {
  $('sheet').className = flat ? 'flat' : '';
  $('sheet').replaceChildren(img,
    ...Object.entries(onPlan()).filter(([, r]) => r.floor === f && r.label).map(([id, r]) => {
      const b = el('button', { className: r.size && r.size.split('×').reduce((a, n) => a * parseFloat(n), 1) < 7 ? 'tiny' : '' }, el('b', { textContent: (r.short || r.ar).replace(' / ', '\n') })); b.dataset.id = id; b.setAttribute('aria-label', r.ar + (r.size ? '، ' + digits(r.size) : '')); if (r.size) b.append(el('small', { textContent: digits(r.size) }));
      b.style.left = (r.label[0] + .3) / 17.6 * 100 + '%'; b.style.top = (30.3 - r.label[1]) / 30.6 * 100 + '%'; return b;
    }),
    // gates, ramps and roof equipment: names only
    ...marks().filter(n => n.floor === f).map(n => { const s = el('span', { className: n.gate ? 'mark gate' : 'mark', textContent: n.ar.replace(' / ', '\n') }); s.style.left = (n.at[0] + .3) / 17.6 * 100 + '%'; s.style.top = (30.3 - n.at[1]) / 30.6 * 100 + '%'; s.style.setProperty('--r', (n.turn || 0) + 'deg'); return s; }),
    // sides of the plot, in metres
    ...[[8.5, 30, '17.00', 0], [17, 15, '30.00', 90], [0, 17, '26.00', 90], [marks().length ? 13.5 : 10.5, 0, '13.00', 0], marks().length ? [3.2, .8, '5.66', 45] : [2, 2, '5.66', 45]].map(([x, y, t, r]) => { const d = el('span', { className: 'dim', textContent: digits(t) + ' م' }); d.style.left = (x + .3) / 17.6 * 100 + '%'; d.style.top = (30.3 - y) / 30.6 * 100 + '%'; d.style.setProperty('--r', r + 'deg'); return d; }));
  fit();
}
// a label wider than its room shows the name only
function fit() {
  const metre = $('sheet').clientWidth / 17.6; if (!metre) return;
  const labels = [...$('sheet').querySelectorAll('button')]; labels.forEach(b => b.classList.remove('bare'));
  labels.filter(b => { const box = onPlan()[b.dataset.id]?.box; return box && b.offsetWidth > (box[2] - box[0] + .2) * metre; }).forEach(b => b.classList.add('bare'));
}
new ResizeObserver(fit).observe($('sheet')); document.fonts?.ready.then(fit);
// a tap opens the label under the finger, or else the room it lands in, or else the closest label within reach
$('sheet').onclick = e => {
  if (drawn) return;      // the walk shows the older plan, so a room here does not lead into it
  const near = e.target.closest('button'); if (!e.detail) { if (near) enter(near.dataset.id); return; }
  const s = $('sheet').getBoundingClientRect(), x = (e.clientX - s.left) / s.width * 17.6 - .3, y = 30.3 - (e.clientY - s.top) / s.height * 30.6;
  const on = [...$('sheet').querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
  const inside = Object.keys(rooms).find(id => { const b = rooms[id].box; return b && rooms[id].floor === planFloor && x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; });
  const id = on?.dataset.id || inside || near?.dataset.id; if (id) enter(id);
};
document.querySelectorAll('#floors button').forEach(b => { b.onclick = () => plan(+b.dataset.floor); });
document.querySelectorAll('#kind button').forEach(b => { b.onclick = () => { flat = !!+b.dataset.flat; plan(planFloor); if (location.hash !== spot()) history.replaceState(history.state, '', spot()); }; });
$('map').onclick = () => { plan(rooms[room]?.floor || 0); set('plan'); };

// ---------------------------------------------------------------- versions
const homes = { [ver]: Promise.resolve({ data: DATA, doc: null }) };
const text = u => fetch(`${u}?v=${FRESH}`).then(r => { if (!r.ok) throw new Error(u); return r.text(); });
function home(v) {
  return homes[v] ||= Promise.all([text(base(v)), text(base(v) + 'data.js')]).then(([h, d]) => ({ doc: new DOMParser().parseFromString(h, 'text/html'), data: JSON.parse(d.slice(d.indexOf('{'), d.lastIndexOf('}') + 1)) })).catch(e => { delete homes[v]; throw e; });
}
const TEXTS = ['#out h1', '#enter', '#facts'], words = () => ({ title: document.title, ...Object.fromEntries(TEXTS.map(q => [q, document.querySelector(q)?.innerHTML || ''])) });
homes[ver].then(h => { h.words = words(); });
let pending = null, wanted = ver;
const mark = v => { document.querySelectorAll('.ver a').forEach(a => { if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); thumbs(); };
function change(v, push) {
  wanted = v; mark(v); if (v === ver) { pending = null; return Promise.resolve(); }
  const mine = pending = home(v).then(h => {
    if (mine !== pending) return pending;
    const shown = stills[shot]?.id; h.words ||= { title: h.doc.title, ...Object.fromEntries(TEXTS.map(q => [q, h.doc.querySelector(q)?.innerHTML || ''])) };
    const only = !h.data.stills.length && mode === 'out';      // no pictures there: its plan opens instead
    if (push) history.pushState(null, '', base(v) + (mode === 'plan' || only ? (walks(h.data.stills) && !h.data.plan ? spot() : '#flat') : mode === 'cost' ? '#cost' : '#out'));
    ver = v; ({ rooms, stills, notes = [], plan: drawn } = h.data); if (!rooms[room]) room = null; pending = null;
    document.title = h.words.title; for (const q of TEXTS) { const n = document.querySelector(q); if (n) { n.innerHTML = h.words[q]; n.hidden = !h.words[q]; } }
    $('note').hidden = true; $('wload').style.backgroundImage = `url("${base(v)}img/front.webp")`;
    pictures(shown); if (only) { flat = true; plan(0); set('plan', true); } else if (mode === 'plan') plan(planFloor); else $('sheet').replaceChildren(); if (mode === 'cost') cost(); ahead();
  }).catch(() => { if (mine === pending) location.href = base(v) + (mode === 'plan' ? spot() : mode === 'cost' ? '#cost' : ''); });
  return mine;
}
document.querySelectorAll('.ver a').forEach(a => {
  a.dataset.v = a.getAttribute('href').replace(/[./]/g, '');
  a.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); if (a.dataset.v !== wanted) change(a.dataset.v, true); };
});
// get the next likely clicks ready while nothing else is going on: the drawings of this version, then the other versions
const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 2500 }) : f => setTimeout(f, 400), load = i => i.decode().catch(() => {});
let ready = '';
function ahead() {
  if (navigator.connection?.saveData || mode === 'tour') return; const v = ver; if (ready === v + mode) return; ready = v + mode;
  idle(async () => {
    const got = await Promise.all(ALL.map(o => home(o).then(h => [o, h.data], () => null))), left = () => mode === 'tour' || ver !== v;
    for (const [o, d] of got.filter(Boolean).sort((a, b) => (b[0] === v) - (a[0] === v))) {
      if (mode === 'plan') { const n = Math.max(...Object.values(d.plan?.rooms || d.rooms).map(r => r.floor)) + 1; for (const simple of walks(d.stills) && !d.plan ? [flat, !flat] : [true]) for (let f = 0; f < n; f++) { if (left()) return void (ready = ''); await load(drawing(o, f, simple)); } }
      if (mode === 'out' && o !== v && d.stills.length) { if (left()) return void (ready = ''); const s = d.stills.find(s => s.id === stills[shot]?.id) || d.stills[0], p = document.createElement('img'), u = base(o) + 'img/' + s.id; p.sizes = 'max(100vw, 160vh)'; if (matchMedia('(max-aspect-ratio: 3/5)').matches) p.src = u + '.p.webp'; else { p.srcset = `${u}.m.webp 1200w, ${u}.webp 1920w`; p.src = u + '.webp'; } await load(p); }
    }
  });
}

// ------------------------------------------------------------------- cost
const cost = () => window.Cost?.show($('bill'), ver);
if (window.Cost) window.Cost.pick = v => { if (v !== wanted) change(v, true); };

// ----------------------------------------------------------------- routing
const spot = () => flat ? '#flat' : '#plan';
function set(m, swap) {
  mode = m; for (const k of ['out', 'tour', 'plan', 'cost']) $(k).hidden = k !== m; if (m !== 'tour') window.Walk?.close();
  press('nav button', b => b.dataset.mode === m); if (m === 'out') $('reel').children[shot]?.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'nearest' });
  const h = m === 'tour' ? '#' + room : m === 'plan' ? spot() : m === 'cost' ? '#cost' : '#out'; if (location.hash !== h) history[swap ? 'replaceState' : 'pushState'](null, '', h);
  ahead();
}
function enter(id) {
  if (noTour() && !pending) return;
  if (pending) { const wait = pending; wait.then(() => enter(rooms[id] ? id : 'gate')); return; }
  room = id; if (walkVer && walkVer !== ver) { if (location.hash !== '#' + id) history.pushState(null, '', '#' + id); location.reload(); return; }
  set('tour'); walk(id);
}
document.querySelectorAll('nav button').forEach(b => { b.onclick = () => { const m = b.dataset.mode; if (m === mode) return; if (m === 'tour') return enter(room || 'gate'); if (m === 'cost') cost(); if (m === 'plan') plan(room ? rooms[room]?.floor || 0 : planFloor); set(m); }; });
const route = async () => {
  if (folder() !== wanted) { await change(folder(), false); if (folder() !== ver) return; }
  const h = location.hash.slice(1);
  if (!$('list').hidden && !history.state?.list) {
    const choose = closed(); if (choose && mode === 'tour' && h === room) return choose();
  }
  if (h === 'cost') { cost(); set('cost'); }
  else if (Object.prototype.hasOwnProperty.call(rooms, h) && !noTour()) {
    if (mode !== 'tour' || room !== h) enter(h);
    else if (history.state?.list) list();
  } else if (h === 'plan' || h === 'flat' || waiting() || (drawn && h !== 'out')) { flat = h === 'flat' || flatOnly(); if (mode !== 'plan') $('sheet').replaceChildren(); set('plan'); plan(planFloor); } else set('out', true);
};
addEventListener('popstate', route); addEventListener('hashchange', route); mark(ver); pictures(); route();
}
