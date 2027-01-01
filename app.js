// The page: tabs for the plan, the 3D house, the contractor's package and the cost, and tabs for versions once there are two. Rooms and drawings: plans.js, prices: costs.js, sheets: files.js (written by ./home build).
// The address holds what is open: #plan, #walk, #build or #cost, with /v3 behind it for any version but the main one.
{
const $ = id => document.getElementById(id), all = Object.keys(PLANS), FLOORS = ['الدور الأرضي', 'الدور الأول', 'السطح'];
const ar = n => String(n).replace(/[0-9.]/g, c => c === '.' ? '٫' : '٠١٢٣٤٥٦٧٨٩'[c]);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
let ver, mode, floor = 0, turn = 0, scrolled = false;

// ------------------------------------------------------------------- tabs
function slide() {      // puts the light patch behind the chosen tab
  document.querySelectorAll('.seg').forEach(g => {
    const on = g.querySelector('[aria-pressed=true]'); if (!on?.offsetWidth) return;
    g.style.setProperty('--x', on.offsetLeft + 'px'); g.style.setProperty('--w', on.offsetWidth + 'px'); if (!g.classList.contains('set')) requestAnimationFrame(() => g.classList.add('set'));
  });
}
const press = (q, f) => document.querySelectorAll(q).forEach(b => b.setAttribute('aria-pressed', String(f(b))));
const go = (m, v) => { const h = '#' + m + (v === all[0] ? '' : '/' + v); if (location.hash !== h) location.hash = h; };

// ------------------------------------------------------------------- plan
const pics = new Map();      // drawings already loaded, so a second look is instant
function drawing(v, f) {
  const src = PLANS[v].img[f]; let img = pics.get(src);
  if (!img) { img = el('img', { src, alt: 'مخطط ' + FLOORS[f], width: 1760, height: 3060, decoding: 'async' }); img.onerror = () => pics.delete(src); pics.set(src, img); }
  return img;
}
const at = (n, x, y, turn = 0) => { n.style.left = (x + .3) / 17.6 * 100 + '%'; n.style.top = (30.3 - y) / 30.6 * 100 + '%'; n.style.setProperty('--r', turn + 'deg'); return n; };      // metres on the plot -> place on the drawing
function plan() {
  const P = PLANS[ver], f = floor = Math.min(floor, P.img.length - 1), mine = ++turn, img = drawing(ver, f);
  $('floors').replaceChildren(...P.img.map((_, i) => el('button', { textContent: FLOORS[i], onclick: () => { floor = i; plan(); } }))); press('#floors button', b => b.textContent === FLOORS[f]);
  $('facts').replaceChildren(...P.facts.map(([name, area]) => el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: ar(area) + ' م²' }))), ...Cost.facts(ver).map(([name, sar]) => el('div', { className: 'sar' }, el('dt', { textContent: name }), el('dd', { textContent: sar + ' ريال' })))); slide();
  // the old drawing stays until the new one can be shown whole
  const show = () => {
    if (mine !== turn) return;
    $('sheet').replaceChildren(img,
      ...Object.values(P.rooms).filter(r => r.floor === f && r.label).map(r => {
        const n = el('span', { className: 'room' + (r.size && r.size.split('×').reduce((a, x) => a * parseFloat(x), 1) < 7 ? ' tiny' : '') }, el('b', { textContent: (r.short || r.ar).replace(' / ', '\n') })); n.box = r.box; if (r.size) n.append(el('small', { textContent: ar(r.size) }));
        return at(n, ...r.label);
      }),
      ...P.notes.filter(n => n.floor === f).map(n => at(el('span', { className: n.gate ? 'mark gate' : 'mark', textContent: n.ar.replace(' / ', '\n') }), ...n.at, n.turn)),      // gates, ramps, roof equipment
      ...[[8.5, 30, '17.00'], [17, 15, '30.00', 90], [0, 17, '26.00', 90], [13.5, 0, '13.00'], [3.2, .8, '5.66', 45]].map(([x, y, t, r]) => at(el('span', { className: 'dim', textContent: ar(t) + ' م' }), x, y, r)));      // sides of the plot
    fit();
    if (!scrolled && mode === 'plan') { scrolled = true; const extra = $('sheet').getBoundingClientRect().bottom - $('plan').getBoundingClientRect().bottom + 12; if (extra > 0) $('plan').scrollTop += extra; }      // opens on the street side
  };
  if (!$('sheet').children.length) show(); else Promise.race([img.decode().catch(() => {}), new Promise(ok => setTimeout(ok, 150))]).then(show);
}
function fit() {      // a label wider than its room shows the name only
  const metre = $('sheet').clientWidth / 17.6, names = [...document.querySelectorAll('#sheet .room')]; if (!metre) return;
  names.forEach(n => n.classList.remove('bare')); names.filter(n => n.box && n.offsetWidth > (n.box[2] - n.box[0] + .2) * metre).forEach(n => n.classList.add('bare'));
}

// the 3D house loads when it is first opened and rests while another tab is in front
function walk(on) {
  let f = $('walk').firstChild; if (on && f?.dataset.v !== ver) { f = el('iframe', { src: 'walk/?embed=1' + (ver === 'v2' ? '' : '&v=' + ver), title: 'مجسّم البيت', allow: 'fullscreen; gyroscope; accelerometer' }); f.dataset.v = ver; $('walk').replaceChildren(f); }      // one house in memory at a time
  f?.contentWindow?.postMessage(on ? 'run' : 'rest', '*');
}

// ------------------------------------------------------------------- open what the address says
function open() {
  const [m, v] = location.hash.slice(1).split('/'); ver = all.includes(v) ? v : all[0]; mode = $(m)?.tagName === 'SECTION' ? m : 'plan';
  const only = m => PLANS[ver].hide.includes(m); if (only(mode)) mode = 'plan';      // some versions have a plan and a cost only
  document.querySelectorAll('nav button').forEach(b => { b.hidden = only(b.dataset.mode); });
  document.querySelectorAll('main>section').forEach(s => { s.hidden = s.id !== mode; }); press('nav button', b => b.dataset.mode === mode); press('.versions [data-v]', b => b.dataset.v === ver); last[PLANS[ver].tab] = ver; press('.versions [data-g]', b => b.dataset.g === PLANS[ver].tab);
  document.querySelectorAll('.subs').forEach(g => { g.hidden = g.dataset.g !== PLANS[ver].tab; });
  if (mode === 'plan') plan(); else if (mode === 'cost') Cost.show($('bill')); else if (mode === 'walk') walk(true); else Pack.build($('pack'), ver);
  if (mode !== 'walk') walk(false); slide();
}
document.querySelectorAll('nav button').forEach(b => { b.onclick = () => go(b.dataset.mode, ver); });
// a tab for each name; versions that share a name get a second row of buttons
const last = {}, groups = [...new Set(all.map(v => PLANS[v].tab))], of = g => all.filter(v => PLANS[v].tab === g);
document.querySelectorAll('.versions').forEach(box => {
  const button = (text, key, val, onclick) => { const b = el('button', { textContent: text, onclick }); b.dataset[key] = val; return b; };
  box.append(el('div', { className: 'seg' }, ...groups.map(g => of(g).length > 1 ? button(g, 'g', g, () => go(mode, last[g] || of(g)[0])) : button(g, 'v', of(g)[0], () => go(mode, of(g)[0])))),
    ...groups.filter(g => of(g).length > 1).map(g => { const s = el('div', { className: 'seg subs', hidden: true }, ...of(g).map(v => button(PLANS[v].sub, 'v', v, () => go(mode, v)))); s.dataset.g = g; return s; }));
});
new ResizeObserver(fit).observe($('sheet')); addEventListener('resize', slide); document.fonts?.ready.then(() => { slide(); fit(); });
addEventListener('hashchange', open); open();
addEventListener('load', () => { for (const v of all) PLANS[v].img.forEach((_, f) => drawing(v, f)); });      // the other floors, ready before they are asked for
}
