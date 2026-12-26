// Viewer for proposal 4: exterior photos, 360 degree rooms and a clickable plan.
{
const $ = id => document.getElementById(id), { rooms, stills } = DATA;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
let mode = 'out', room = null, planFloor = 0;

// ---------------------------------------------------------------- exterior
stills.forEach((s, i) => {
  const f = el('figure', {}, el('img', { src: `img/${s.id}.webp`, alt: s.ar, loading: i ? 'lazy' : 'eager' }));
  f.style.setProperty('--p', (s.focus ?? 50) + '%'); $('reel').append(f);
});
let shot = 0;
const caption = () => { $('cap').textContent = `${stills[shot].ar} · ${(shot + 1).toLocaleString('ar-SA')}\u00a0من\u00a0${stills.length.toLocaleString('ar-SA')}`; };
const go = i => { shot = (i + stills.length) % stills.length; $('reel').children[shot].scrollIntoView({ behavior: still ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); caption(); };
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { shot = [...$('reel').children].indexOf(e.target); caption(); } }), { root: $('reel'), threshold: .6 });
[...$('reel').children].forEach(f => seen.observe(f)); caption();
$('prev').onclick = () => go(shot - 1); $('next').onclick = () => go(shot + 1); $('enter').onclick = () => enter('entry');

// ------------------------------------------------------------- 360 viewer
const cv = $('gl'), gl = cv.getContext('webgl', { antialias: false, alpha: false });
let yaw = 0, pitch = 0, fov = 78, base = 0, ready = false, idle = !still, dirty = true, U = {};
if (gl) {
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 f;uniform vec2 r;
    void main(){vec3 d=normalize(vec3(v.x*f.x,v.y*f.y,1.));float c=cos(r.y),s=sin(r.y);d=vec3(d.x,d.y*c+d.z*s,d.z*c-d.y*s);
    float u=fract(.5+(r.x+atan(d.x,d.z))/6.28318530718);float w=.5-asin(clamp(d.y,-1.,1.))/3.14159265359;gl_FragColor=texture2D(t,vec2(u,w));}`));
  gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  U = { f: gl.getUniformLocation(p, 'f'), r: gl.getUniformLocation(p, 'r') };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
}
const max = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 0, cache = new Map();
const load = src => { if (!cache.has(src)) cache.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { cache.delete(src); no(new Error(src)); }; i.src = src; })); return cache.get(src); };
function upload(img) {
  let s = img;
  if (img.naturalWidth > max) { s = el('canvas', { width: max, height: max / 2 }); s.getContext('2d').drawImage(img, 0, 0, max, max / 2); }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s); ready = dirty = true;
}
const rad = Math.PI / 180, tan = () => { const a = cv.clientWidth / cv.clientHeight, t = Math.tan(fov * rad / 2); return a > 1 ? [t, t / a] : [t * a * 1.6, t * 1.6]; };
function draw() {
  requestAnimationFrame(draw);
  if (mode !== 'tour' || !ready) return;
  if (idle) { yaw -= .035; dirty = true; }
  if (!dirty) return; dirty = false;
  const k = Math.min(devicePixelRatio || 1, 2), W = Math.round(cv.clientWidth * k), H = Math.round(cv.clientHeight * k);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
  const [fx, fy] = tan(); gl.uniform2f(U.f, fx, fy); gl.uniform2f(U.r, (base - yaw) * rad, pitch * rad); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const cp = Math.cos(pitch * rad), sp = Math.sin(pitch * rad), w = cv.clientWidth, h = cv.clientHeight;
  // a marker slides up its doorway to stay above the bottom bar; markers sharing a doorway stack
  const low = Math.min($('name').getBoundingClientRect().top, $('map').getBoundingClientRect().top) - 64, L = (1 - 2 * low / h) * fy, den = cp - L * sp, done = [];
  for (const s of $('spots').children) {
    const a = (yaw - s.th) * rad, c = Math.cos(a), t = Math.max(Math.tan(s.elev * rad), den > 0 ? c * (L * cp + sp) / den : -9), z = c * cp + t * sp;
    const on = c > .15 && z > .15 && t < .6; s.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue;
    s.w ||= s.offsetWidth; s.y = (1 - (t * cp - c * sp) / z / fy) * h / 2;
    for (const o of done) { const g = Math.abs((s.th - o.th + 540) % 360 - 180); if (g < 60 && Math.tan(g * rad) * w / 2 / fx < (s.w + o.w) / 2 + 6) s.y = Math.min(s.y, o.y - 84); }
    done.push(s); s.style.transform = `translate(${(Math.sin(a) / z / fx + 1) * w / 2}px,${s.y}px) translate(-50%,-22px)`;
  }
  const r = rooms[room], X = (r.at[0] + .3) * 10, Y = Math.min(296, (30.3 - r.at[1]) * 10), q = d => `${X + 46 * Math.cos((yaw + d) * rad)},${Y - 46 * Math.sin((yaw + d) * rad)}`;
  $('dot').setAttribute('cx', X); $('dot').setAttribute('cy', Y); $('cone').setAttribute('d', `M${X},${Y}L${q(32)}L${q(0)}L${q(-32)}Z`);
}
requestAnimationFrame(draw);
let ticket = 0;
async function show(id, dir) {
  const r = rooms[id], my = ++ticket; room = id; $('fade').classList.add('on'); $('load').hidden = false; $('load').textContent = 'يتم التحميل…';
  await new Promise(ok => setTimeout(ok, still ? 0 : 200)); if (my !== ticket) return;
  try {
    const small = await load(`img/360/${id}.s.webp`).catch(() => null); if (my !== ticket) return;
    base = r.yaw; yaw = dir ?? r.yaw; pitch = -4; fov = innerWidth > innerHeight ? 90 : 78;
    $('name').textContent = r.ar; $('floor').textContent = [r.size, r.floor ? 'الدور الأول' : 'الدور الأرضي'].filter(Boolean).join(' · '); $('map').firstChild.src = `img/plan${r.floor}.s.webp`;
    $('spots').replaceChildren(...r.to.filter(t => !rooms[t.id].soon).sort((a, b) => a.elev - b.elev).map(t => {
      const b = el('button', { className: 'spot' }, el('i'), el('b', { textContent: rooms[t.id].ar })); b.firstChild.innerHTML = '<svg viewBox="0 0 24 24"><path d="m5 14 7-7 7 7"/></svg>';
      b.th = t.dir; b.elev = t.elev; b.onclick = () => enter(t.id, t.face); return b;
    }));
    if (small) upload(small); else if (gl) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([58, 49, 40])); ready = true; }
    dirty = true; $('fade').classList.remove('on');
    const big = await load(`img/360/${id}.webp`); if (my !== ticket) return; upload(big); $('load').hidden = true;
    r.to.forEach(t => rooms[t.id].soon || load(`img/360/${t.id}.s.webp`).catch(() => {}));
    if (cache.size > 40) for (const k of [...cache.keys()].slice(0, 12)) cache.delete(k);
  } catch { if (my === ticket) { $('fade').classList.remove('on'); $('load').hidden = false; $('load').textContent = 'تعذّر تحميل الصورة، حاول مرة ثانية'; } }
}
const pts = new Map(); let pinch = 0;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); idle = false; pinch = 0; });
cv.addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId); if (!p) return;
  if (pts.size === 1) { const k = 2 * Math.atan(tan()[0]) / rad / cv.clientWidth; yaw += (e.clientX - p[0]) * k; pitch = Math.max(-80, Math.min(80, pitch + (e.clientY - p[1]) * k)); }
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; }
  dirty = true;
});
for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, e => { pts.delete(e.pointerId); pinch = 0; });
const zoom = f => { fov = Math.max(38, Math.min(95, fov * f)); dirty = true; };
cv.addEventListener('wheel', e => { e.preventDefault(); idle = false; zoom(Math.exp(e.deltaY * .0012)); }, { passive: false });
addEventListener('resize', () => { dirty = true; });
addEventListener('keydown', e => {
  const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
  if (mode === 'out' && s) { e.preventDefault(); go(shot + s); }
  if (mode === 'tour') { const v = { ArrowUp: 5, ArrowDown: -5 }[e.key]; if (s) yaw += s * 7; if (v) pitch = Math.max(-80, Math.min(80, pitch + v)); if (s || v) { e.preventDefault(); idle = false; dirty = true; } if (e.key === '+' || e.key === '=') zoom(.9); if (e.key === '-') zoom(1.1); }
});

// -------------------------------------------------------------------- plan
function plan(f) {
  planFloor = f; document.querySelectorAll('#floors button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.floor === f)));
  $('sheet').replaceChildren(el('img', { src: `img/plan${f}.webp`, alt: f ? 'مخطط الدور الأول مفروش' : 'مخطط الدور الأرضي مفروش', width: 1760, height: 3060 }),
    ...Object.entries(rooms).filter(([, r]) => r.floor === f && r.label).map(([id, r]) => {
      const b = el('button', { className: r.size && r.size.split('×').reduce((a, n) => a * parseFloat(n), 1) < 7 ? 'tiny' : '' }, r.short || r.ar); if (r.size) b.append(el('small', { textContent: r.size }));
      b.style.left = (r.label[0] + .3) / 17.6 * 100 + '%'; b.style.top = (30.3 - r.label[1]) / 30.6 * 100 + '%'; b.onclick = () => enter(id);
      if (r.soon) { b.disabled = true; b.append(el('small', { textContent: 'قريبًا' })); }      // picture not rendered yet
      return b;
    }));
}
document.querySelectorAll('#floors button').forEach(b => { b.onclick = () => plan(+b.dataset.floor); });
$('map').onclick = () => { plan(rooms[room].floor); set('plan'); };

// ----------------------------------------------------------------- routing
$('load').onclick = () => show(room, yaw);
function set(m, swap) {
  mode = m; for (const k of ['out', 'tour', 'plan']) $(k).hidden = k !== m;
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); dirty = true;
  const h = m === 'tour' ? '#' + room : m === 'plan' ? '#plan' : '#out'; if (location.hash !== h) history[swap ? 'replaceState' : 'pushState'](null, '', h);
}
function enter(id, dir) { room = id; set('tour'); show(id, dir); }
document.querySelectorAll('nav button').forEach(b => { b.onclick = () => b.dataset.mode === 'tour' ? (room ? set('tour') : enter('entry')) : (b.dataset.mode === 'plan' && plan(room ? rooms[room].floor : planFloor), set(b.dataset.mode)); });
const route = () => { const h = location.hash.slice(1); if (rooms[h] && !rooms[h].soon) { if (room !== h) enter(h); else set('tour'); } else if (h === 'plan') { plan(planFloor); set('plan'); } else set('out', true); };
addEventListener('hashchange', route); route();
}
