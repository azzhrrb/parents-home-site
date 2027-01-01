// The building: walls, floors, ceilings, openings, stair, facade, yard and street, all from house.js
import { T, H, rng, lin, ROOM, Part, place, poly, wall, flat, block, separate, rbox, cyl, tube, grid, lathe } from './kit.js';
const { z: Z, look: L } = H, [F0, F1, F2] = Z.F, C = Z.C, TK = .2, V = lin;
export const R = Object.fromEntries(H.rooms.map(r => [r.k, r]));
const WOOD = '#957250', DARK = L.FRAME.color, STONE = '#c2b4a0', CAP = V(L.FENCE.cap), IVORY = V(L.WALL.color), GREY = V(L.PLINTH.color), WHITE = V('#f6f1e7');
export const TINT = { majlis: '#dccbb2', wmajlis: '#e6d6c8', dining: '#e4d6bf', living: '#e9ddca', table: '#e9ddca', kitchen: '#ece3d3', stairfoot: '#e9ddca', foyer: '#e9ddca', stair0: '#e9ddca', corelobby: '#dccbb2', stair1: '#e9ddca', stair2: '#e9ddca', son: '#cfd3cb', girl1: '#e8d0c6', girl2: '#d9dccb', girl3: '#e0d5dc', uparents: '#ddd0bd', sitting: '#e2d8c4', maid: '#e8dfd0', driver: '#e3ddd0', mstore: '#ebe5da', laundry: '#e6e4dc' };
const TILE = { mwash: '#d8c4a6', mwc: '#d8c4a6', fwash: '#e0cfbf', fwc: '#e0cfbf', upbath: '#d6c6b0', sonbath: '#b9c4c2', g1bath: '#e2cbc2', g2bath: '#c9d0be', g3bath: '#d6ccd6', maidbath: '#dcd8cf', driverbath: '#d6d3cb' };
const tint = k => V(TINT[k] || TILE[k] || '#e9ddca'), wallMat = k => R[k]?.wet ? 'wet' : 'paint';
const FLOOR = { majlis: 'beige', wmajlis: 'beige', uparents: 'plank', son: 'plank', girl1: 'plank', girl2: 'plank', girl3: 'plank', sitting: 'plank', gallery: 'plank' };
const floorMat = r => r.wet ? 'wet' : FLOOR[r.k] || 'floor';
const gate = Object.fromEntries(H.gates.map(g => [g.k, g]));

function rooms() {
  for (const [k, ax, pos, n, a, b, z0, z1] of H.inner) {
    const r = R[k]; wall('g' + r.f === 'g2' ? 'c1' : 'g' + r.f, wallMat(k), k, ax, pos, n, a, b, z0, z1, tint(k));
    if (!r.wet && Math.abs(z0 - r.z0) < .01 && !(k.startsWith('stair') && k !== 'stair0')) { const g = r.f > 1 ? 'c1' : 'g' + r.f, p = pos + n * .014; wall(g, 'satin', k, ax, p, n, a, b, z0, z0 + .1, WHITE, .9); ax === 'h' ? flat(g, 'satin', k, a, Math.min(pos, p), b, Math.max(pos, p), z0 + .1, 1, WHITE) : flat(g, 'satin', k, Math.min(pos, p), a, Math.max(pos, p), b, z0 + .1, 1, WHITE); }
  }
  for (const r of H.rooms) {
    const [x0, y0, x1, y1] = r.b, g = r.f > 1 ? 'c1' : 'g' + r.f, lid = r.f ? 'c1' : 'c0', k = r.k;
    if (!(k === 'stair1' || k === 'stair2')) flat(g, floorMat(r), k, x0, y0, x1, y1, r.z0, 1, V(r.wet ? '#cfc4b2' : { plank: '#b8977a', beige: '#e6d9c6', floor: '#e6dccd' }[floorMat(r)]));
    if (k === 'stair0' || k === 'stair1') continue;
    const D = H.drops.filter(d => d[0] === k), big = D.filter(d => Math.min(d[3] - d[1], d[4] - d[2]) > .2 && Math.max((d[3] - d[1]) / (x1 - x0), (d[4] - d[2]) / (y1 - y0)) > .85);
    for (const [, a, b, c, d, z] of D) block(lid, 'gyps', k, a, b, z, c, d, r.z1, WHITE);
    if (!r.cove) { flat(lid, 'gyps', k, x0, y0, x1, y1, r.z1, -1, WHITE); continue; }
    const cutAt = (lo, hi, a, b) => { let o = [[lo, hi]]; for (const d of big) if (d[a] > lo + .5 && d[b] < hi - .5) o = o.flatMap(([s, e]) => d[a] < e && d[b] > s ? [[s, d[a]], [d[b], e]] : [[s, e]]); return o; }, xs = cutAt(x0, x1, 1, 3), ys = cutAt(y0, y1, 2, 4), low = r.z1 - .12, w = .62; for (const [ax, pos, n, a, b] of [['h', y0, -1, x0, x1], ['h', y1, 1, x0, x1], ['v', x0, -1, y0, y1], ['v', x1, 1, y0, y1]]) wall(lid, 'gyps', k, ax, pos, n, a, b, low, r.z1, WHITE);      // edge towards a higher ceiling next door
    for (const d of big) (d[3] - d[1]) / (x1 - x0) > .85 ? flat(lid, 'gyps', k, x0, d[2], x1, d[4], low, -1, WHITE) : flat(lid, 'gyps', k, d[1], y0, d[3], y1, low, -1, WHITE);
    for (const [a, c] of xs) for (const [b, d] of ys) {      // each bay: a lower rim with a warm line of light behind it
      if (c - a < 2.2 || d - b < 2.2) { flat(lid, 'gyps', k, a, b, c, d, low, -1, WHITE); continue; }
      for (const q of [[a, b, c, b + w], [a, d - w, c, d], [a, b + w, a + w, d - w], [c - w, b + w, c, d - w]]) flat(lid, 'gyps', k, ...q, low, -1, WHITE);
      const [p, q, s, t] = [a + w, b + w, c - w, d - w], warm = V('#ffd9a0').map(v => v * 2.2), e = .42, hot = [2.0, 1.72, 1.3];
      for (const [ax, pos, n, m1, m2] of [['h', q, 1, p, s], ['h', t, -1, p, s], ['v', p, 1, q, t], ['v', s, -1, q, t]]) { wall(lid, 'gyps', k, ax, pos, n, m1, m2, low, r.z1, WHITE.map(v => v * 1.2)); wall(lid, 'glow', k, ax, pos + n * .004, n, m1, m2, low + .055, low + .08, warm); }
      flat(lid, 'gyps', k, p + e, q + e, s - e, t - e, r.z1, -1, WHITE);
      for (const P of [[[p, q], [s, q], [s - e, q + e], [p + e, q + e]], [[p, t], [s, t], [s - e, t - e], [p + e, t - e]], [[p, q], [p, t], [p + e, t - e], [p + e, q + e]], [[s, q], [s, t], [s - e, t - e], [s - e, q + e]]]) poly(lid, 'gyps', k, P.map(v => [...v, r.z1]), [0, 0, -1], null, null, [hot, hot, WHITE, WHITE]);
    }
  }
  for (const [k, x, y, z] of H.lamps) {
    const r = R[k], d = H.drops.find(d => d[0] === k && x > d[1] - .06 && x < d[3] + .06 && y > d[2] - .06 && y < d[4] + .06), top = (d ? d[5] : z) - .002, p = new Part();
    p.add('satin', '#ece4d6', lathe([[.036, 0], [.038, -.006], [.052, -.006], [.054, 0]].reverse(), 20), [0, 0, 0], { noao: 1 }).add('glow', V('#ffe3b8').map(v => v * 5), { p: cyl(.038, .003, 16).p, n: cyl(.038, .003, 16).n, i: cyl(.038, .003, 16).i }, [0, 0, -.004], { noao: 1 }); place(p, r.f ? 'c1' : 'c0', k, x, y, top);
  }
  for (const [g, k, x0, y0, x1, y1, z0, z1] of H.cols) { const m = k === 'out' ? 'stucco' : wallMat(k), c = k === 'out' ? IVORY : tint(k); for (const [ax, pos, n, a, b] of [['h', y0, -1, x0, x1], ['h', y1, 1, x0, x1], ['v', x0, -1, y0, y1], ['v', x1, 1, y0, y1]]) wall(g, m, k === 'out' ? null : k, ax, pos, n, a, b, z0, z1, c); if (k !== 'out' && !R[k].wet) block(g, 'satin', k, x0 - .014, y0 - .014, z0, x1 + .014, y1 + .014, z0 + .1, WHITE); }
}

function outside() {
  for (const [g, ax, pos, n, a, b, z0, z1] of H.outer) {
    const p = L.PLINTH.top; if (z1 > p) wall(g, 'stucco', null, ax, pos, n, a, b, Math.max(z0, p > z0 && z0 < p ? p : z0), z1, IVORY);
    if (z0 < p) { const q = pos + n * .02, t = Math.min(z1, p); wall(g, 'walk', null, ax, q, n, a - (0), b, z0, t, GREY); ax === 'h' ? flat(g, 'walk', null, a, Math.min(pos, q), b, Math.max(pos, q), t, 1, GREY) : flat(g, 'walk', null, Math.min(pos, q), a, Math.max(pos, q), b, t, 1, GREY); }
  }
  for (const z of L.GROOVES || []) for (const [g, ax, pos, n, a, b, z0, z1] of H.outer) if (z > z0 && z + .025 < z1) wall(g, 'dark', null, ax, pos + n * .003, n, a, b, z, z + .025, V('#8d8474'));
  if (H.roofscreen) { const [x0, y0, x1, y1, ga, gb] = H.roofscreen, dk = V(DARK); for (const [a, b] of [[y0, ga], [gb, y1], [ga + .02, gb - .02]]) { const n = Math.max(1, Math.round((b - a) / 1.6)); for (let i = 0; i <= n; i++) { const y = a + (b - a - .05) * i / n; block('c1', 'metal', null, x0 + .02, y, F2, x0 + .07, y + .05, F2 + 1.8, dk); } for (let z = .12; z < 1.76; z += .125) block('c1', 'metal', null, x0 + .035, a, F2 + z, x0 + .055, b, F2 + z + .105, dk.map(v => v * 1.35)); } }
  if (H.lines?.length) { const X0 = H.lines[0][0], X1 = H.lines[0][2], ys = H.lines.map(q => q[1]), a = Math.min(...ys), b = Math.max(...ys); for (const x of [X0, X1]) { for (const y of [a, b]) block('c1', 'metal', null, x - .025, y - .025, F2, x + .025, y + .025, F2 + 1.75, V('#b7b2a8')); block('c1', 'metal', null, x - .02, a, F2 + 1.7, x + .02, b, F2 + 1.74, V('#b7b2a8')); } for (const y of ys) block('c1', 'metal', null, X0, y - .004, F2 + 1.72, X1, y + .004, F2 + 1.728, V('#d9d5cc')); }
  for (const [t, g, x0, y0, x1, y1, z] of H.bands) t === 'cap' ? block(g, 'matt', null, x0 - .02, y0 - .02, z, x1 + .02, y1 + .02, z + .05, CAP) : flat(g, 'dark', null, x0, y0, x1, y1, z + .001, 1, V('#4a3a2c'));
  for (const [g, x0, y0, x1, y1, z] of H.flat) flat(g, 'walk', null, x0, y0, x1, y1, z, 1, V(g === 'c1' ? '#d6cab4' : '#cbbfab'));
  for (const [a, b, c, d, z] of H.hung) block('c0', 'stucco', null, a, b, z, c, d, 3.62, IVORY); for (const q of H.soffit) { flat('c0', 'stucco', null, ...q, -1, IVORY); const n = q[2] - q[0] > .4 ? Math.round((q[3] - q[1]) / 1.6) : 0; for (let i = 0; i < n; i++) { const y = q[1] + (q[3] - q[1]) * (i + .5) / n, p = new Part(); p.add('glow', V('#ffdca8').map(v => v * 4), cyl(.05, .004, 16), [0, 0, 0], { noao: 1 }); place(p, 'c0', null, (q[0] + q[2]) / 2, y, q[4] - .005); } }
  for (const [g, ax, pos, n, a, b, z0, z1] of H.stone) { const p = pos + n * .03; ax === 'h' ? block(g, 'trav', null, a, Math.min(pos, p), z0, b, Math.max(pos, p), z1, V(STONE)) : block(g, 'trav', null, Math.min(pos, p), a, z0, Math.max(pos, p), b, z1, V(STONE)); }
  const c0 = V('#4a463f'), units = [...H.acs.map(q => [...q, F2, 'c1']), ...H.outdoor.map(([a, b, c, d, t]) => [a, b, c, d, [0, H.z.WR, H.z.WR][t], t ? 'c0' : 'g0'])];
  units.forEach(([X0, y0, X1, y1, z, g]) => { const tall = y1 - y0 > X1 - X0, x0 = 0, x1 = tall ? y1 - y0 : X1 - X0, dd = tall ? X1 - X0 : y1 - y0; y1 = y0 + dd; const w = x1 - x0, d = y1 - y0, p = new Part(); p.box('satin', '#dcd8cd', 0, .04, .1, w, d - .04, .78, .02).box('dark', '#26231f', .04, d - .039, .14, w - .24, d - .03, .74).box('dark', '#5b574f', .05, 0, 0, .1, d, .1).box('dark', '#5b574f', w - .1, 0, 0, w - .05, d, .1); for (let k = 0; k < 9; k++) p.box('satin', '#c9c4b8', .05, d - .03, .16 + k * .064, w - .25, d - .022, .175 + k * .064, 0, { noao: 1 }); tall ? place(p, g, null, X0, y0 + x1, z, -1) : place(p, g, null, X0, y0, z); });
  { const [x0, y0, x1, y1] = H.tank, r = (x1 - x0) / 2, p = new Part(); p.add('matt', '#e6ddc9', lathe([[0, .15], [r, .15], [r, .5], [r - .02, .52], [r, .54], [r, .95], [r - .02, .97], [r, .99], [r, 1.35], [r - .12, 1.5], [.3, 1.62], [.3, 1.68], [0, 1.7]], 36)).box('matt', '#b8ad9a', .1, .1, 0, 2 * r - .1, 2 * r - .1, .15); p.l[0].p.forEach((v, i, a) => { if (i % 3 < 2) a[i] = v + r; }); place(p, 'c1', null, x0, y0, F2); }
  for (const [k, [x0, y0, x1, y1]] of H.rooflights) { block('c1', 'stucco', null, x0 - .1, y0 - .1, F2, x1 + .1, y1 + .1, F2 + .3, IVORY); flat('c1', 'pane', null, x0 - .06, y0 - .06, x1 + .06, y1 + .06, F2 + .32, 1, V('#dfeaf0')); flat('c1', 'glow', k, x0, y0, x1, y1, C[1] - .004, -1, [2.4, 2.6, 2.8]); }
}

// ---------------------------------------------------------------- openings. o: along the wall, t: depth from the outside face
function frame(g, ax, b, s) {
  const X = t => s > 0 ? b + t : b + TK - t;
  const box = (mat, col, room, a0, a1, t0, t1, z0, z1, r = 0, o) => { const p = Math.min(X(t0), X(t1)), q = Math.max(X(t0), X(t1)); ax === 'h' ? block(g, mat, room, a0, p, z0, a1, q, z1, col, r, o) : block(g, mat, room, p, a0, z0, q, a1, z1, col, r, o); };
  const face = (mat, col, room, a0, a1, t, z0, z1, out) => wall(g, mat, room, ax, X(t), out ? -s : s, a0, a1, z0, z1, col);
  const lie = (mat, col, room, a0, a1, t0, t1, z, up) => { const p = Math.min(X(t0), X(t1)), q = Math.max(X(t0), X(t1)); ax === 'h' ? flat(g, mat, room, a0, p, a1, q, z, up, col) : flat(g, mat, room, p, a0, q, a1, z, up, col); };
  const end = (mat, col, room, a, n, t0, t1, z0, z1) => { const p = Math.min(X(t0), X(t1)), q = Math.max(X(t0), X(t1)); wall(g, mat, room, ax === 'h' ? 'v' : 'h', a, n, p, q, z0, z1, col); };
  return { X, box, face, lie, end };
}
function windows() {
  for (const w of H.windows) {
    const { ax, a, c, z0, z1, room: k } = w, g = w.f > 1 ? 'c1' : 'g' + w.f, r = R[k], q = frame(g, ax, w.b, w.s), dk = V(DARK), sink = .1, t = .055, wet = r?.wet, tc = tint(k), m = wallMat(k);
    for (const [t0, t1, M, col, rm] of [[0, sink, 'stucco', IVORY, null], [sink, TK, m, tc, k]]) { q.end(M, col, rm, a, 1, t0, t1, z0, z1); q.end(M, col, rm, c, -1, t0, t1, z0, z1); q.lie(M, col, rm, a, c, t0, t1, z1, -1); }
    q.box('trav', V(STONE), null, a - .06, c + .06, -.05, sink + .01, z0 - .05, z0 + .012); q.box('marble', V('#e9dfcf'), k, a - .03, c + .03, sink, TK + .03, z0 - .03, z0 + .015, .004);
    const Zs = [z0 + .012, z1], bar = (a0, a1, b0, b1) => q.box('metal', dk, null, a0, a1, sink - .03, sink + .035, b0, b1, .006); bar(a, c, Zs[0], Zs[0] + t); bar(a, c, z1 - t, z1); bar(a, a + t, Zs[0], z1); bar(c - t, c, Zs[0], z1);
    const n = c - a > 1.3 ? 2 : 1; for (let i = 1; i < n; i++) { const m = a + (c - a) * i / n; bar(m - .035, m + .035, Zs[0], z1); }
    const fz = H.frosted && w.f === H.frosted[0] && ax === H.frosted[1] && Math.abs(w.b - H.frosted[2]) < .01 ? r.z0 + H.frosted[3] : wet || k === 'driver' ? z1 : z0;
    if (fz > z0 && fz < z1) { bar(a, c, fz - .02, fz + .02); }
    for (const [lo, hi, M, col] of [[Zs[0] + t, Math.min(fz, z1 - t), 'pane', V('#a9b3b2')], [Math.max(fz, Zs[0] + t), z1 - t, 'glass', V('#5d6b70')]]) if (hi - lo > .02) { q.face(M, col, null, a + t, c - t, sink - .004, lo, hi, true); q.face(M, col, k, a + t, c - t, sink + .004, lo, hi, false); }
    if (w.hood && ax === 'h') q.box('stucco', IVORY, null, a - .12, c + .12, -L.HOODS.out, 0, z1 + .06, z1 + .06 + L.HOODS.thick);
    if (w.hood && ax === 'v') { const h = (z1 - z0) * (wet ? .3 : .36); q.box('metal', dk, null, a + .01, c - .01, .005, .06, z1 - .1, z1); for (let z = z1 - .1; z > z1 - h; z -= .05) q.box('metal', dk.map(v => v * 1.5), null, a + .02, c - .02, .02, .034, z - .046, z, .004); }
    if (!wet && r && !['kitchen', 'mkitchen', 'laundry', 'stair0', 'stair1', 'stair2', 'driver', 'maid'].includes(k)) curtain(w, q, g, r);
    else if (['driver', 'maid'].includes(k)) { q.box('linen', V('#b3a184'), k, a - .05, c + .05, TK + .02, TK + .035, z1 - (z1 - z0) * .45, z1 + .08); q.box('satin', WHITE, k, a - .06, c + .06, TK, TK + .06, z1 + .06, z1 + .12, .01); }
  }
}
const DRAPE = { majlis: '#8a6f54', wmajlis: '#b99a8c', dining: '#a58d70', living: '#c4b193', uparents: '#a8977f', son: '#6f7f80', girl1: '#c79d92', girl2: '#9aa586', girl3: '#a895a6', sitting: '#a3967c' };
function curtain(w, q, g, r) {
  const { a, c, z0, z1, ax, s } = w, k = r.k, top = r.z1 - (r.cove ? .125 : .015), drop = Math.min(...H.drops.filter(d => d[0] === k && (ax === 'h' ? d[1] < c && d[3] > a && Math.min(Math.abs(d[2] - q.X(TK)), Math.abs(d[4] - q.X(TK))) < .1 : d[2] < c && d[4] > a && Math.min(Math.abs(d[1] - q.X(TK)), Math.abs(d[3] - q.X(TK))) < .1)).map(d => d[5]), top) - .01;
  const bot = w.low ? Math.max(r.z0 + .4, z0 - .12) : r.z0 + .015, W = Math.min(.42, (c - a) * .2 + .1), y = q.X(TK + .085), gap = n => [Math.max(ax === 'h' ? r.b[0] : r.b[1], n[0]) + .02, Math.min(ax === 'h' ? r.b[2] : r.b[3], n[1]) - .02];
  const sheet = (mat, col, a0, a1, y0, amp, folds) => { const f = grid(folds * 6, 5, (u, v) => { const o = a0 + (a1 - a0) * u, m = amp * (.65 + .35 * (1 - v)) * Math.sin(u * folds * Math.PI * 2 + Math.sin(v * 2.4 + a) * .25); return ax === 'h' ? [o, y0 + m, bot + (drop - bot) * v] : [y0 + m, o, bot + (drop - bot) * v]; }), n = f.p.length / 3, P = new Part(); const flip = { p: f.p.slice(), n: f.n.map(v => -v), i: f.i.map((_, i) => f.i[i - i % 3 + [0, 2, 1][i % 3]]) }; P.add(mat, col, f, null, { noao: 1, air: 1 }); if (mat !== 'sheer') P.add(mat, col, flip, null, { noao: 1, air: 1 }); P.l.forEach(l => { l.ao = new Float32Array(n); for (let i = 0; i < n; i++) l.ao[i] = .72 + .28 * Math.abs(Math.sin((ax === 'h' ? l.p[i * 3] - a0 : l.p[i * 3 + 1] - a0) / (a1 - a0) * folds * Math.PI)); }); P.done = 1; place(P, g, k, 0, 0, 0); };
  const [l0, l1] = gap([a - W * .55, a + W * .45]), [r0, r1] = gap([c - W * .45, c + W * .55]), col = DRAPE[k] || '#b9a78c'; sheet('linen', col, l0, l1, y, .03, 5); sheet('linen', col, r0, r1, y, .03, 5); sheet('sheer', '#fbf6ec', l1 - .05, r0 + .05, q.X(TK + .04), .012, Math.round((r0 - l1) * 7));
  const p = V('#5a4636'); ax === 'h' ? block(g, 'metal', k, l0 - .03, y - .012, drop - .01, r1 + .03, y + .012, drop + .012, p) : block(g, 'metal', k, y - .012, l0 - .03, drop - .01, y + .012, r1 + .03, drop + .012, p);
}

export const doors = [];      // {g, at, turn, mid, f}
function door(d) {
  const g = d.f > 1 ? 'c1' : 'g' + d.f, main = d.kind === 'main' || d.kind === 'ext', col = V(main ? L.DOOR.color : WOOD), wood = main ? 'walnut' : 'oak', q = frame(g, d.ax, d.b, 1), top = d.z + d.h, ins = d.rm.find(k => k !== 'out'), J = .045, A = .07, [ra, rb] = d.rm.map(k => k === 'out' ? null : k), jc = main ? V(DARK) : col.map(v => v * .95), jm = main ? 'metal' : 'oak';
  for (const [x0, x1] of [[d.a, d.a + J], [d.c - J, d.c]]) { q.box(jm, jc, ra, x0, x1, -.012, .1, d.z, top); q.box(jm, jc, rb, x0, x1, .1, TK + .012, d.z, top); }
  q.box(jm, jc, ra, d.a, d.c, -.012, .1, top - J, top); q.box(jm, jc, rb, d.a, d.c, .1, TK + .012, top - J, top);
  for (const [t0, t1, rm] of [[-.014, 0, ra], [TK, TK + .014, rb]]) if (rm) { q.box(jm, jc, rm, d.a - A + J, d.a, t0, t1, d.z, top + A - J); q.box(jm, jc, rm, d.c, d.c + A - J, t0, t1, d.z, top + A - J); q.box(jm, jc, rm, d.a, d.c, t0, t1, top, top + A - J); }
  q.lie('marble', V('#b9a78c'), ins, d.a, d.c, 0, TK, d.z + .003, 1);
  let a = d.a + J, c = d.c - J; const side = d.kind === 'main' && d.hinge.length === 1;
  if (side) { const m = d.hinge === 'a' ? c - .22 : a + .22; q.box('metal', V(DARK), ins, m - .03, m + .03, .06, .13, d.z, top - J); const s0 = d.hinge === 'a' ? m : a, s1 = d.hinge === 'a' ? c : m; q.face('pane', V('#e8ece8'), ra, s0, s1, .09, d.z, top - J, true); q.face('pane', V('#e8ece8'), rb, s0, s1, .1, d.z, top - J, false); d.hinge === 'a' ? c = m - .03 : a = m + .03; }
  const w = (c - a) / d.hinge.length;
  for (const e of d.hinge) {
    const E = e === 'a' ? 1 : -1, px = e === 'a' ? a : c, py = d.s > 0 ? d.b + TK - .004 : d.b + .004, G = separate(() => {
      const th = main ? .06 : .044, P = [new Part(), new Part()], put = (j, mat, col, u0, u1, v0, v1, z0, z1, r) => { const X = [u0 * E, u1 * E].sort((x, y) => x - y), Y = [-v0 * d.s, -v1 * d.s].sort((x, y) => x - y); d.ax === 'h' ? P[j].box(mat, col, X[0], Y[0], z0, X[1], Y[1], z1, r || 0, { noao: 1 }) : P[j].box(mat, col, Y[0], X[0], z0, Y[1], X[1], z1, r || 0, { noao: 1 }); }, h = d.h - J - .008;
      for (const j of [0, 1]) {      // j 0: the side it swings to
        const v0 = j ? th / 2 : 0, v1 = j ? th : th / 2, o = j ? v1 : v0, k = j ? 1 : -1; put(j, wood, col, .003, w - .003, v0, v1, .006, h);
        if (main) { for (let z = .16; z < h - .1; z += .115) put(j, 'dark', col.map(v => v * .35), .05, w - .05, o, o + k * .002, z, z + .009); put(j, 'metal', V(DARK), w - .13, w - .1, o + k * .035, o + k * .06, .55, 1.75, .008); for (const z of [.65, 1.62]) put(j, 'metal', V(DARK), w - .125, w - .105, o, o + k * .04, z, z + .02); }
        else { put(j, 'dark', col.map(v => v * .4), w - .2, w - .193, o, o + k * .0015, .02, h - .02); put(j, 'brass', V('#b08d57'), w - .075, w - .05, o, o + k * .045, 1.01, 1.035, .004); put(j, 'brass', V('#b08d57'), w - .19, w - .05, o + k * .035, o + k * .05, 1.012, 1.033, .005); put(j, 'brass', V('#b08d57'), w - .088, w - .038, o, o + k * .006, .96, 1.09, .002); }
      }
      const rooms = d.s > 0 ? [rb, ra] : [ra, rb]; P.forEach((p, j) => place(p, 'x', rooms[j], 0, 0, 0));
    });
    G.position.set(d.ax === 'h' ? px : py, d.ax === 'h' ? py : px, d.z); doors.push({ g: G, f: d.f, turn: (d.ax === 'h' ? 1 : -1) * E * d.s * 1.5, mid: [d.ax === 'h' ? (d.a + d.c) / 2 : d.b + TK / 2, d.ax === 'h' ? d.b + TK / 2 : (d.a + d.c) / 2, d.z], open: 0, group: g, cast: main && d.rm.includes('out') && [d.ax === 'h' ? [d.a, d.b + .05, d.c, d.b + .15] : [d.b + .05, d.a, d.b + .15, d.c], d.z, d.z + d.h] });
  }
}

// ---------------------------------------------------------------- stair
export const slopes = [];      // walkable planes: [x0,y0,x1,y1, z at x0, z at x1]
const B_ = block, W_ = wall, P_ = poly, L_ = place;
function stair() {
  const turned = H.stair.axis === 'y', [X0, Y1] = [H.stair.x0, H.stair.y1], loc = ([a, b, c, d]) => [Y1 - d, a - X0, Y1 - b, c - X0];
  const S = turned ? { ...H.stair, x0: 0, y0: 0, x1: Y1 - H.stair.y0, y1: H.stair.x1 - X0, start: 0, top: loc(H.stair.top) } : H.stair;
  const block = turned ? (g, m, k, a, b, z0, c, d, z1, ...o) => B_(g, m, k, X0 + b, Y1 - c, z0, X0 + d, Y1 - a, z1, ...o) : B_, wall = turned ? (g, m, k, ax, pos, n, a, b, ...o) => ax === 'v' ? W_(g, m, k, 'h', Y1 - pos, -n, X0 + a, X0 + b, ...o) : W_(g, m, k, 'v', X0 + pos, n, Y1 - b, Y1 - a, ...o) : W_;
  const poly = turned ? (g, m, k, pts, [a, b, c], ...o) => P_(g, m, k, pts.map(([u, v, z]) => [X0 + v, Y1 - u, z]), [b, -a, c], ...o) : P_, place = turned ? (p, g, k, x, y, z) => L_(p, g, k, X0 + y, Y1 - x, z, -1) : L_, climb = (...q) => slopes.push(...(turned ? q.map(([a, b, c, d, za, zb]) => [X0 + b, Y1 - c, X0 + d, Y1 - a, zb, za, 'y']) : q));
  const rise = 3.6 / S.n, [y0, y1] = [S.y0, S.y1], m0 = y0 + S.w, m1 = y1 - S.w, xe = S.x1 - S.land, tr = S.tread, ST = V('#e2d3bb'), RS = V('#f3ecdf');
  for (const f of [0, 1]) {
    const g = 'g' + f, k = 'stair' + f, z = Z.F[f], up = f ? 'c1' : 'c0';
    const step = (xa, xb, ya, yb, top, dir, sa, sb) => {      // dir +1: climbs east
      const nose = .025, front = dir > 0 ? xa : xb; block(g, 'beige', k, xa - (dir > 0 ? nose : 0), ya, top - .03, xb + (dir < 0 ? nose : 0), yb, top, ST, .006, { ground: 0 }); wall(g, 'beige', k, 'v', front, -dir, ya, yb, top - rise, top - .03, RS); block(g, 'dark', k, dir > 0 ? xa - .02 : xb - .01, ya + .03, top, dir > 0 ? xa + .01 : xb + .02, yb - .03, top + .0015, V('#8a7a63'));
      for (const [y, n] of [[ya, -1], [yb, 1]]) poly(g, 'paint', k, [[xa, y, top - .03], [xb, y, top - .03], [xb, y, sb], [xa, y, sa]], [0, n, 0], RS); poly(g, 'gyps', k, [[xa, ya, sa], [xb, ya, sb], [xb, yb, sb], [xa, yb, sa]], [0, 0, -1], WHITE);
    };
    const under = .17;
    for (let i = 0; i < S.up; i++) { const x = S.start + i * tr, top = z + (i + 1) * rise, s = q => Math.max(z, z + (q - S.start) / tr * rise - under); step(x, x + tr, m1, y1, top, 1, s(x), s(x + tr)); }
    const zl = z + (S.up + 1) * rise; block(g, 'beige', k, xe - .025, y0, zl - .03, S.x1, y1, zl, ST, .004); wall(g, 'beige', k, 'v', xe, -1, m1, y1, zl - rise, zl - .03, RS); block(g, 'gyps', k, xe, y0, zl - .2, S.x1, y1, zl - .03, WHITE);
    for (let i = 0; i < S.dn; i++) { const x = xe - (i + 1) * tr, top = zl + (i + 1) * rise, s = q => zl + (xe - q) / tr * rise - under - .02; step(x, x + tr, y0, m0, top, -1, s(x), s(x + tr)); }
    const [a, b, c, d] = S.top, zt = Z.F[f + 1]; block(g, 'beige', k, a, b, zt - .03, c + .025, d, zt, ST, .004); wall(g, 'beige', k, 'v', c, 1, b, d, zt - rise, zt - .03, RS); block(g, 'gyps', k, a, b, zt - .2, c, d, zt - .03, WHITE);
    climb([S.start - .28, m1 - .1, xe, y1, z, zl], [xe, y0, S.x1, y1, zl, zl], [c, y0, xe, m0 + .1, zt, zl], [a, b, c, d, zt, zt]);
    // handrails: round oak on thin dark posts, both sides
    const rail = (pts, post, wallSide) => { const p = new Part(); p.add('oak', '#7a5438', tube(pts, .024, 10), null, { noao: 1 }); if (wallSide) for (const q of [.12, .5, .88]) { const L = pts.length - 1, u = q * L, i = Math.min(L - 1, Math.floor(u)), t = u - i, A = pts[i].map((v, n) => v + (pts[i + 1][n] - v) * t); p.box('metal', DARK, A[0] - .008, wallSide > 0 ? A[1] - .07 : A[1], A[2] - .05, A[0] + .008, wallSide > 0 ? A[1] : A[1] + .07, A[2] - .03); } for (const [x, y, z0, z1] of post) p.box('metal', DARK, x - .006, y - .006, z0, x + .006, y + .006, z1, 0, { noao: 1 }); place(p, g, k, 0, 0, 0); };
    const h = .92, up1 = x => z + rise + (x - S.start) / tr * rise, dn1 = x => zl + rise + (xe - x) / tr * rise, posts1 = y => { const o = []; for (let i = 0; i < S.up; i++) for (const t of [.05, .143, .236]) { const x = S.start + i * tr + t; o.push([x, y, z + (i + 1) * rise, up1(x) + h - .1]); } return o; }, yc = (m0 + m1) / 2;
    rail([[S.start - .2, yc + .03, z + h + .02], [S.start, yc + .03, z + rise + h - .1], [xe - .02, yc + .03, up1(xe - .02) + h - .1]], [...posts1(yc + .03), [S.start - .15, yc + .03, z, z + h]]);
    if (turned) rail([[S.start - .1, y1 - .07, z + h + .02], [S.start, y1 - .07, z + rise + h - .1], [xe, y1 - .07, up1(xe) + h - .1]], [], -1);      // walls on both sides
    else rail([[S.start - .2, y1 + .05, z + h + .02], [S.start, y1 + .05, z + rise + h - .1], [xe, y1 + .05, up1(xe) + h - .1], [xe + .18, y1 + .05, zl + h], [S.x1 - .02, y1 + .05, zl + h]], f ? [...posts1(y1 + .05), ...Array.from({ length: 12 }, (_, i) => [xe + .05 + i * .095, y1 + .05, zl, zl + h])] : [...posts1(y1 + .05), ...Array.from({ length: 12 }, (_, i) => [xe + .05 + i * .095, y1 + .05, zl, zl + h])]);
    if (!turned) block(g, 'beige', k, xe, y1, zl - .2, S.x1, y1 + .1, zl, ST);
    rail([[xe - .02, yc - .03, dn1(xe - .02) + h - .1], [c, yc - .03, dn1(c) + h - .1], [a + .05, yc - .03, zt + h]], [...Array.from({ length: S.dn * 3 }, (_, i) => { const n = Math.floor(i / 3), x = xe - n * tr - [.05, .143, .236][i % 3]; return [x, yc - .03, zl + (n + 1) * rise, dn1(x) + h - .1]; }), [c - .1, yc - .03, zt, zt + h], [a + .06, yc - .03, zt, zt + h]]);
    rail([[xe, y0 + .07, dn1(xe) + h - .1], [c, y0 + .07, dn1(c) + h - .1], [a, y0 + .07, zt + h]], [], 1);
  }
  const p = new Part(), y = turned ? [1.05, 2.2] : [20.15, 21.3], x = turned ? -.05 : 7.65, zz = F2; p.add('oak', '#7a5438', tube([[x, y[0], zz + 1], [x, y[1] - .02, zz + 1]], .024, 10), null, { noao: 1 }).box('metal', DARK, x - .02, y[0], zz + .05, x + .02, y[1], zz + .08); for (let v = y[0] + .03; v < y[1]; v += .095) p.box('metal', DARK, x - .006, v, zz + .05, x + .006, v + .012, zz + .98, 0, { noao: 1 }); place(p, 'c1', 'stair2', 0, 0, 0);
}

// ---------------------------------------------------------------- yard, fence, gates, street
export const gates = [];
function yard() {
  const Y = V('#e2d2b4'), FT = L.FENCE.top, g = 'site', pts = [[4, 0], [17, 0], [17, 30], [0, 30], [0, 4]];
  poly(g, 'pave', null, pts.map(p => [...p, 0]), [0, 0, 1], Y);
  const slab = (x0, y0, x1, y1, z, col, mat = 'walk') => { flat(g, mat, null, x0, y0, x1, y1, z, 1, col); for (const [ax, pos, n, a, b] of [['h', y0, -1, x0, x1], ['h', y1, 1, x0, x1], ['v', x0, -1, y0, y1], ['v', x1, 1, y0, y1]]) wall(g, mat, null, ax, pos, n, a, b, 0, z - .001, col.map(v => v * .92)); }, PC = V('#d8cab0');
  H.porch.forEach(q => slab(...q, F0, PC));
  for (const [x0, y0, x1, y1, ax] of H.ramps) { const P = ax === 'y' ? [[x0, y0, .004], [x1, y0, .004], [x1, y1, F0], [x0, y1, F0]] : [[x0, y0, .004], [x1, y0, F0], [x1, y1, F0], [x0, y1, .004]]; poly(g, 'road', null, P, ax === 'y' ? [0, -.083, 1] : [-.083, 0, 1], V('#cfc4b2')); ax === 'y' ? [x0, x1].forEach((x, i) => poly(g, 'stucco', null, [[x, y0, 0], [x, y1, 0], [x, y1, F0]], [i ? 1 : -1, 0, 0], V('#cfc4b2'))) : [y0, y1].forEach((y, i) => poly(g, 'stucco', null, [[x0, y, 0], [x1, y, 0], [x1, y, F0]], [0, i ? 1 : -1, 0], V('#cfc4b2'))); slopes.push([x0, y0, x1, y1, 0, F0, ax]); }
  for (const [x0, y0, x1, y1, s] of H.steps) { const m = .15; slab(x0, y0, x1, y1, m, PC); if (s === 'S') slab(x0, (y0 + y1) / 2, x1, y1, F0, PC); else slab((x0 + x1) / 2, y0, x1, y1, F0, PC); }
  // fence
  for (const [xa, ya, xb, yb] of H.fence) {
    const len = Math.hypot(xb - xa, yb - ya), a = Math.atan2(yb - ya, xb - xa), P = new Part(), top = FT, e = Math.abs(a % (Math.PI / 2)) > .01 ? .083 : 0; if (len < .01) continue;
    P.box('stucco', L.FENCE.color, -e, 0, 0, len + e, TK, top, 0, { noao: 1 }); P.box('walk', L.FENCE.cap, -e - .02, -.03, top, len + e + .02, TK + .03, top + .06, 0, { noao: 1 }); P.box('walk', L.PLINTH.color, -e, -.015, 0, len + e, 0, .3, 0, { noao: 1 });
    P.shade(); const M = new T.Matrix4().makeRotationZ(a), rot = P.l; for (const l of rot) { const v = new T.Vector3(), N = new T.Matrix3().getNormalMatrix(M), n = l.p.length / 3; l.uv = []; const sz = { stucco: 1.6, walk: 2, trav: 1.2 }[l.mat] || 1; for (let k = 0; k < n; k++) { const U = Math.abs(l.n[k * 3]) > .7 ? l.p[k * 3 + 1] : l.p[k * 3]; l.uv.push(U / sz, (Math.abs(l.n[k * 3 + 2]) > .7 ? l.p[k * 3 + 1] : l.p[k * 3 + 2]) / sz); v.fromArray(l.p, k * 3).applyMatrix4(M).toArray(l.p, k * 3); v.fromArray(l.n, k * 3).applyMatrix3(N).toArray(l.n, k * 3); } }
    place(P, g, null, xa, ya, 0);
  }
  for (const [ax, a, c] of H.strips) { const m = (a + c) / 2, S = ax === 'h', p = new Part(); S ? block(g, 'trav', null, a, -.03, 0, c, .01, FT, V(STONE)) : block(g, 'trav', null, -.03, a, 0, .01, c, FT, V(STONE)); p.box('metal', DARK, -.05, -.12, 1.75, .05, -.03, 2.05, .01); for (const z of [1.742, 2.048]) p.add('glow', V('#ffcf8f').map(v => v * 3), rbox(.07, .06, .01, .003), [-.035, -.105, z], { noao: 1, air: 1 }); place(p, g, null, S ? m : 0, S ? 0 : m, 0, S ? 0 : -1); }
  { const [x0, y0, x1, y1] = H.screen; block(g, 'stucco', null, x0, y0, 0, x1, y1, FT, V(L.FENCE.color)); block(g, 'walk', null, x0 - .03, y0, FT, x1 + .03, y1, FT + .06, CAP); }
  // gates: dark frame, flat horizontal slats
  for (const q of H.gates) {
    const len = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), a = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]), top = L.GATES.top, dk = V(L.GATES.color);
    const G = separate(() => { const p = new Part(), y0 = .05, y1 = .1; p.box('metal', dk, .01, y0, .06, .07, y1, top, .004).box('metal', dk, len - .07, y0, .06, len - .01, y1, top, .004).box('metal', dk, .07, y0, .06, len - .07, y1, .13, .004).box('metal', dk, .07, y0, top - .07, len - .07, y1, top, .004); const n = 17, h = (top - .2) / n; for (let k = 0; k < n; k++) p.box('metal', dk.map(v => v * 1.35), .07, y0 + .012, .135 + k * h, len - .07, y1 - .012, .135 + k * h + h - .022, .003, { noao: 1 }); if (len < 2) p.box('brass', '#a98a5a', len - .17, y0 - .05, .95, len - .14, y0 - .025, 1.35, .008).box('brass', '#a98a5a', len - .17, y1 + .025, .95, len - .14, y1 + .05, 1.35, .008).box('brass', '#a98a5a', len - .165, y0 - .03, 1.0, len - .145, y1 + .03, 1.02).box('brass', '#a98a5a', len - .165, y0 - .03, 1.28, len - .145, y1 + .03, 1.3); place(p, 'x', null, 0, 0, 0); });
    G.traverse(m => { if (m.isMesh) m.castShadow = q.k === 'cars'; });
    G.position.set(q.a[0], q.a[1], 0); G.rotation.z = a; const moves = q.k !== 'cars' && q.k !== 'yard'; gates.push({ g: G, k: q.k, base: a, turn: 1.5, mid: [(q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2, 0], open: 0, group: 'site', f: 0, moves });
    block(g, 'metal', null, Math.min(q.a[0], q.b[0]) - (q.a[0] === q.b[0] ? 0 : 0), Math.min(q.a[1], q.b[1]), top + .02, Math.max(q.a[0], q.b[0]) || .12, Math.max(q.a[1], q.b[1]) || .12, top + .1, dk);
  }
  street();
}
function street() {
  const g = 'site', W = V('#d4c8b4'), S = -26, E = 43;
  flat(g, 'walk', null, S, -2, E, 0, 0, 1, W); block(g, 'walk', null, S, -2.15, -.15, E, -2, .005, V('#b9ac98')); flat(g, 'road', null, S, -10.2, E, -2.15, -.14, 1, V('#8b8780')); block(g, 'walk', null, S, -10.35, -.15, E, -10.2, .005, V('#b9ac98')); flat(g, 'walk', null, S, -12.4, E, -10.35, 0, 1, W);
  for (let x = S + 1; x < E; x += 5) flat(g, 'matt', null, x, -6.25, x + 2.2, -6.12, -.136, 1, V('#d8d2c4'));
  const sand = V('#cdb693'); for (const q of [[-330, 0, 0, 30], [17, 0, 350, 30], [-330, 30, 350, 350], [-330, -330, 350, -12.4]]) flat(g, 'stucco', null, ...q, -.012, 1, sand); poly(g, 'stucco', null, [[0, 0, -.006], [4, 0, -.006], [0, 4, -.006]], [0, 0, 1], sand); for (const q of [[-330, -12.4, S, 0], [E, -12.4, 350, 0]]) flat(g, 'stucco', null, ...q, -.012, 1, sand);
  // plain neighbours, far enough not to be in the way
  const B = [[-48, 0, 14, 15, 7.4], [-47, 24, 13, 13, 10.6], [50, 2, 14, 14, 10.4], [49, 24, 15, 14, 7.2], [-22, 60, 14, 13, 10.4], [0, 62, 15, 13, 7.3], [22, 60, 14, 14, 10.6], [-50, 52, 14, 14, 7.4], [48, 50, 14, 14, 10.4]], CO = ['#e3d6c0', '#ddcbb0', '#e8dfcf', '#d6c4a8'];
  B.forEach(([x, y, w, d, h], i) => { const c = V(CO[i % 4]), P = new Part(); P.box('stucco', c, 0, 0, 0, w, d, h, 0, { noao: 1 }).box('stucco', c, w * .3, d * .3, h, w * .6, d * .62, h + 2.4, 0, { noao: 1 }).box('walk', '#8f8478', -.03, -.03, h, w + .03, d + .03, h + .06, 0, { noao: 1 }).box('trav', STONE, w * .38, -.05, .4, w * .55, d + .05, h - .2, 0, { noao: 1 }); for (let f = 0; f * 3.5 + 3 < h; f++) for (const u of [.12, .45, .78]) { const z = f * 3.5 + 1.2; P.box('gloss', '#3a4348', w * u - .7, -.07, z, w * u + .7, d + .07, z + 1.4, 0, { noao: 1 }).box('gloss', '#3a4348', -.02, d * u - .7, z, w + .02, d * u + .7, z + 1.4, 0, { noao: 1 }); } P.box('stucco', c, -3, -3, 0, w + 3, -2.8, 2.6, 0, { noao: 1 }).box('stucco', c, -3, d + 2.8, 0, w + 3, d + 3, 2.6, 0, { noao: 1 }).box('stucco', c, -3, -2.8, 0, -2.8, d + 2.8, 2.6, 0, { noao: 1 }).box('stucco', c, w + 2.8, -2.8, 0, w + 3, d + 2.8, 2.6, 0, { noao: 1 }); place(P, g, null, x, y, 0); });
  for (const [x, y, s] of [[-4.2, -1.1, 1], [-11, -1.0, 1.15], [21.2, -1.1, 1.05], [28, -1.0, .95], [-17, -11.4, 1.1], [33, -11.4, 1.2]]) palm(x, y, s);
  for (const x of [-6.4, 23.6]) { const p = new Part(); p.add('post', '#5b574f', cyl(.09, 7, 10, .05)).add('post', '#5b574f', tube([[0, 0, 6.9], [0, -.5, 7.15], [0, -1.3, 7.2]], .035, 8)).box('post', '#5b574f', -.12, -1.75, 7.14, .12, -1.2, 7.22, .02); place(p, g, null, x, -1.7, 0); }
}
export function palm(x, y, s = 1, g = 'site') {
  const p = new Part(), h = 4.6 * s, lean = (rng() - .5) * .5, seg = 14, pr = []; for (let i = 0; i <= seg; i++) for (const e of [0, 1]) { const z = (i + e * .8) / seg * h; if (z <= h) pr.push([(.17 - .05 * i / seg) * (1 + e * .13), z]); } const t = lathe(pr, 9); for (let k = 0; k < t.p.length; k += 3) t.p[k] += lean * (t.p[k + 2] / h) ** 2; p.add('bark', '#77654e', t, null, { noao: 1 });
  const dead = lathe([[.16, h - .9], [.34, h - .35], [.2, h - .02]], 9); for (let k = 0; k < dead.p.length; k += 3) dead.p[k] += lean; p.add('bark', '#8d7d5c', dead, null, { noao: 1 });
  for (let i = 0; i < 26; i++) { const a = i * 2.39996 + rng() * .3, u = i / 26, el = 1.25 - u * 1.5, len = (1.9 + rng() * .4) * s, o = { p: [], n: [], i: [] }, c = Math.cos(a), e = Math.sin(a), n = 9; let r = 0, z = h, P = []; for (let k = 0; k <= n; k++) { P.push([r, z]); const q = el - k / n * (1.0 + u * .5); r += Math.cos(q) * len / n; z += Math.sin(q) * len / n; }
    for (let k = 0; k < n; k++) for (const sd of [-1, 1]) for (const f of [0, .5]) { const [r0, z0] = P[k], [r1, z1] = P[k + 1], t0 = f, A = [r0 + (r1 - r0) * t0, z0 + (z1 - z0) * t0], B = [r0 + (r1 - r0) * (t0 + .3), z0 + (z1 - z0) * (t0 + .3)], w = (.42 * Math.sin(Math.PI * Math.min(.97, (k + f) / n * .85 + .15)) + .05) * s, tip = [B[0] + (r1 - r0) * 1.4, B[1] + (z1 - z0) * 1.4 - w * .35], j = o.p.length / 3; for (const [R, v, Zz] of [[A[0], 0, A[1]], [B[0], 0, B[1]], [tip[0], sd * w, tip[1]]]) { o.p.push(R * c - v * e + lean, R * e + v * c, Zz); o.n.push(0, 0, 1); } o.i.push(j, j + 1, j + 2); }
    p.add('leaf', lin(['#7c8c4c', '#6d8045', '#8a9656'][i % 3]), o, null, { noao: 1, air: 1 }); }
  p.l.forEach(l => { l.ao = new Float32Array(l.p.length / 3).fill(1); }); p.done = 1; place(p, g, null, x, y, 0);
}

function car() {      // parked nose to the gate
  const p = new Part(), W = 1.84, B = '#cfcac0', prof = [[-2.35, .42, .62], [-2.3, .34, .82], [-1.9, .3, .98], [-1.15, .28, 1.05], [-.35, .28, 1.09], [.6, .28, 1.1], [1.5, .28, 1.1], [2.05, .3, 1.07], [2.32, .36, .95], [2.38, .45, .7]], body = grid(prof.length - 1, 12, (u, v) => { const k = Math.min(prof.length - 1, Math.round(u * (prof.length - 1))), [y, lo, hi] = prof[k], a = v * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), e = .32, q = t => Math.sign(t) * Math.abs(t) ** e, end = k === 0 || k === prof.length - 1 ? .8 : k === 1 || k === prof.length - 2 ? .94 : 1; return [q(c) * W / 2 * end, y, (lo + hi) / 2 + q(s) * (hi - lo) / 2]; }, 1);
  p.add('gloss', B, body); for (const [y, s] of [[-2.35, -1], [2.38, 1]]) p.box('gloss', B, -.74, Math.min(y, y - s * .1), .46, .74, Math.max(y, y - s * .1), .66 + (s > 0 ? .04 : 0), .03);
  const cab = (gr, hi, mat, col) => p.add(mat, col, grid(5, 12, (u, v) => { const Y = [[-1.2, 0], [-.45, .86], [-.15, .97], [1.2, .97], [1.75, .82], [2.12, 0]][Math.round(u * 5)], a = v * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), q = t => Math.sign(t) * Math.abs(t) ** .35, h = Y[1] * hi, w = W / 2 - .06 - Y[1] * .17 + gr; return [q(c) * w, Y[0], 1.04 + h * (q(s) + 1) / 2]; }, 1));
  cab(0, .62, 'gloss', '#1b2023'); p.add('gloss', B, rbox(1.32, 1.55, .05, .024, 2), [-.66, -.3, 1.62]);
  for (const x of [-1, 1]) for (const y of [-1.42, 1.42]) { const m = new T.Matrix4().makeRotationY(Math.PI / 2).setPosition(x > 0 ? .72 : -.94, y, .34); p.add('dark', '#1d1b19', cyl(.34, .22, 24), m, { noao: 1 }); p.add('steel', '#b9b7b2', cyl(.21, .012, 20), new T.Matrix4().makeRotationY(Math.PI / 2).setPosition(x > 0 ? .941 : -.952, y, .34), { noao: 1 }); p.box('dark', '#141210', x > 0 ? .7 : -.925, y - .38, .3, x > 0 ? .925 : -.7, y + .38, .74, .02, { noao: 1, air: 1 }); }
  for (const x of [-.74, .44]) { p.box('gloss', '#e9eef0', x, -2.36, .68, x + .3, -2.28, .78, .02, { noao: 1 }); p.box('gloss', '#7a1c14', x, 2.32, .78, x + .3, 2.39, .88, .02, { noao: 1 }); } p.box('dark', '#1c1a18', -.42, -2.38, .5, .42, -2.33, .64, .01, { noao: 1 }); for (const x of [-.98, .86]) p.box('gloss', B, x, -.75, 1.0, x + .12, -.58, 1.12, .03);
  place(p, 'site', null, H.car, 3.05, 0);
}
export function buildHouse() { rooms(); outside(); windows(); H.doors.forEach(door); stair(); yard(); car(); }
