// Shapes, materials and the light lookup. Everything is built in plan coordinates: x east, y north, z up, metres.
import * as T from './three/three.module.min.js';
const at = new URLSearchParams(location.search).get('v'); export const BASE = /^v\d+$/.test(at || '') && at !== 'v2' ? at + '/' : '';      // version 2 lives here, every other version in its own folder
const { default: H } = await import(`./${BASE}house.js`);
export { T, H };
export const rng = (s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296)(77);
export const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// ---------------------------------------------------------------- shapes: {p, n, i, uv?}
export function flatbox(w, d, h) {
  const p = [], n = [], i = [], P = [[0, 0, 0], [w, d, h]];
  for (let a = 0; a < 3; a++) for (const s of [0, 1]) {
    const u = (a + 1) % 3, v = (a + 2) % 3, k = p.length / 3;
    for (const [x, y] of s ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0, 0], [0, 1], [1, 1], [1, 0]]) { const q = [0, 0, 0]; q[a] = P[s][a]; q[u] = P[x][u]; q[v] = P[y][v]; p.push(...q); const m = [0, 0, 0]; m[a] = s ? 1 : -1; n.push(...m); }
    i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  return { p, n, i };
}
export function rbox(w, d, h, r = .02, s = 1, bend) {      // box with rounded edges; bend(p) moves points
  r = Math.min(r, w / 2 - .001, d / 2 - .001, h / 2 - .001); if (r < .002) return flatbox(w, d, h);
  const p = [], n = [], i = [], A = [w / 2, d / 2, h / 2], ticks = a => { const o = []; for (let k = 0; k <= s; k++) o.push(-a + r * (1 - Math.cos(k / s * Math.PI / 2)) * 1); const m = bend ? Math.max(1, Math.round(a / .12)) : 1; for (let k = 1; k < m; k++) o.push((-a + r) + (2 * a - 2 * r) * k / m); return [...o, ...o.slice(0, s + 1).map(v => -v).reverse()]; };
  const tk = A.map(ticks);
  for (let a = 0; a < 3; a++) for (const g of [-1, 1]) {
    const u = (a + 1) % 3, v = (a + 2) % 3, k = p.length / 3, U = tk[u], V = tk[v];
    for (const y of V) for (const x of U) {
      const q = [0, 0, 0]; q[a] = A[a] * g; q[u] = x; q[v] = y; const c = q.map((t, j) => clamp(t, -A[j] + r, A[j] - r)), m = q.map((t, j) => t - c[j]), l = Math.hypot(...m) || 1, e = m.map(t => t / l);
      p.push(...c.map((t, j) => t + e[j] * r + A[j])); n.push(...e);
    }
    for (let y = 0; y < V.length - 1; y++) for (let x = 0; x < U.length - 1; x++) { const b = k + y * U.length + x, c = b + 1, e = b + U.length, f = e + 1; g > 0 ? i.push(b, c, f, b, f, e) : i.push(b, f, c, b, e, f); }
  }
  const o = { p, n, i }; if (bend) { for (let k = 0; k < p.length; k += 3) { const q = bend(p[k], p[k + 1], p[k + 2]); p[k] = q[0]; p[k + 1] = q[1]; p[k + 2] = q[2]; } smooth(o); } return o;
}
function smooth(o) {      // normals from the faces, joined where points meet
  const { p, i } = o, m = new Map(), key = k => `${Math.round(p[k * 3] * 2e3)},${Math.round(p[k * 3 + 1] * 2e3)},${Math.round(p[k * 3 + 2] * 2e3)}`, ks = []; for (let k = 0; k < p.length / 3; k++) { ks.push(key(k)); m.set(ks[k], [0, 0, 0]); }
  for (let t = 0; t < i.length; t += 3) { const [a, b, c] = [i[t] * 3, i[t + 1] * 3, i[t + 2] * 3], u = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], v = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const k of [i[t], i[t + 1], i[t + 2]]) { const q = m.get(ks[k]); q[0] += n[0]; q[1] += n[1]; q[2] += n[2]; } }
  o.n = []; for (const k of ks) { const q = m.get(k), l = Math.hypot(...q) || 1; o.n.push(q[0] / l, q[1] / l, q[2] / l); } return o;
}
export function grid(nu, nv, f, wrap) {      // surface from a formula
  const o = { p: [], i: [], uv: [] }; for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { o.p.push(...f(u / nu, v / nv)); o.uv.push(u / nu, v / nv); }
  for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const a = v * (nu + 1) + u, b = a + 1, c = a + nu + 1, d = c + 1; o.i.push(a, b, d, a, d, c); } return smooth(o);
}
export const pillow = (w, d, h, e = 3) => { const f = s => (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, k = (1 - Math.abs(x) ** e) * (1 - Math.abs(y) ** e), pin = 1 - .06 * (1 - Math.abs(x * y)) * (x * x + y * y) / 2; return [x * w / 2 * pin, y * d / 2 * pin, s * h / 2 * Math.max(0, k) ** .42]; }; const a = grid(9, 9, f(1)), b = grid(9, 9, (u, v) => f(-1)(1 - u, v)), k = a.p.length / 3; return smooth({ p: [...a.p, ...b.p], i: [...a.i, ...b.i.map(t => t + k)] }); };      // lies flat, centred
export function lathe(pr, s = 20) { const o = { p: [], n: [], i: [] }; for (let j = 0; j < pr.length; j++) { const a = pr[Math.max(0, j - 1)], b = pr[Math.min(pr.length - 1, j + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1; for (let k = 0; k <= s; k++) { const t = k / s * Math.PI * 2, c = Math.cos(t), e = Math.sin(t); o.p.push(pr[j][0] * c, pr[j][0] * e, pr[j][1]); o.n.push(tz / l * c, tz / l * e, -tx / l); } } for (let j = 0; j < pr.length - 1; j++) for (let k = 0; k < s; k++) { const a = j * (s + 1) + k, b = a + 1, c = a + s + 1, d = c + 1; o.i.push(a, b, d, a, d, c); } return o; }
export const cyl = (r, h, s = 16, r2 = r) => { const a = [[0, 0], [r, 0]], o = lathe([[r, 0], [r2, h]], s), c = o.p.length / 3; for (const [z, R, g] of [[0, r, -1], [h, r2, 1]]) { const k = o.p.length / 3; o.p.push(0, 0, z); o.n.push(0, 0, g); for (let j = 0; j <= s; j++) { const t = j / s * Math.PI * 2; o.p.push(R * Math.cos(t), R * Math.sin(t), z); o.n.push(0, 0, g); } for (let j = 1; j <= s; j++) g > 0 ? o.i.push(k, k + j, k + j + 1) : o.i.push(k, k + j + 1, k + j); } return o; };
export function tube(pts, r, s = 8) {      // round bar along points
  const o = { p: [], n: [], i: [] }, V = pts.map(q => new T.Vector3(...q)); let up = new T.Vector3(.123, .456, .879).normalize();
  V.forEach((q, j) => { const t = V[Math.min(V.length - 1, j + 1)].clone().sub(V[Math.max(0, j - 1)]).normalize(), a = up.clone().cross(t).normalize(), b = t.clone().cross(a); up = b.clone(); for (let k = 0; k <= s; k++) { const e = k / s * Math.PI * 2, n = a.clone().multiplyScalar(Math.cos(e)).addScaledVector(b, Math.sin(e)); o.n.push(n.x, n.y, n.z); o.p.push(q.x + n.x * r, q.y + n.y * r, q.z + n.z * r); } });
  for (let j = 0; j < V.length - 1; j++) for (let k = 0; k < s; k++) { const a = j * (s + 1) + k, b = a + 1, c = a + s + 1, d = c + 1; o.i.push(a, b, d, a, d, c); } return o;
}

// ---------------------------------------------------------------- a thing made of parts, in its own frame
const DIRS = (() => { const o = []; for (let i = 0; i < 18; i++) { const z = 1 - 2 * (i + .5) / 18, t = i * 2.39996, s = Math.sqrt(1 - z * z); o.push([Math.cos(t) * s, Math.sin(t) * s, z]); } return o; })();
export class Part {
  constructor() { this.l = []; this.occ = []; }
  add(mat, col, g, m, o = {}) {      // m: [x,y,z] or a Matrix4
    const M = m?.isMatrix4 ? m : new T.Matrix4().makeTranslation(...(m || [0, 0, 0])), N = new T.Matrix3().getNormalMatrix(M), v = new T.Vector3(), n = g.p.length / 3, P = new Float32Array(n * 3), Q = new Float32Array(n * 3), b = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9];
    for (let k = 0; k < n; k++) { v.fromArray(g.p, k * 3).applyMatrix4(M); P.set([v.x, v.y, v.z], k * 3); for (let a = 0; a < 3; a++) { const t = v.getComponent(a); b[a] = Math.min(b[a], t); b[a + 3] = Math.max(b[a + 3], t); } v.fromArray(g.n, k * 3).applyMatrix3(N).normalize(); Q.set([v.x, v.y, v.z], k * 3); }
    this.l.push({ mat, col: typeof col === 'string' ? lin(col) : col || [1, 1, 1], p: P, n: Q, i: g.i, uv: o.fit ? g.uv : null, o, flip: M.determinant() < 0 });
    if (!o.air) { const s = o.soft || .02; this.occ.push([0, 1, 2].map(a => b[a] + (b[a + 3] - b[a]) * s + .004).concat([3, 4, 5].map(a => b[a] - (b[a] - b[a - 3]) * s - .004))); } return this;
  }
  box(mat, col, x0, y0, z0, x1, y1, z1, r = 0, o) { return this.add(mat, col, r ? rbox(x1 - x0, y1 - y0, z1 - z0, r, o?.seg || 1, o?.bend) : flatbox(x1 - x0, y1 - y0, z1 - z0), [x0, y0, z0], o); }
  shade() {      // how much of the sky each point sees past the other parts
    if (this.done) return; this.done = 1; const occ = this.occ;
    for (const q of this.l) {
      const n = q.p.length / 3; q.ao = new Float32Array(n).fill(1); if (q.o.noao) continue;
      for (let k = 0; k < n; k++) {
        const nx = q.n[k * 3], ny = q.n[k * 3 + 1], nz = q.n[k * 3 + 2], x = q.p[k * 3] + nx * .015, y = q.p[k * 3 + 1] + ny * .015, z = q.p[k * 3 + 2] + nz * .015; let w = 0, h = 0;
        for (const [dx, dy, dz] of DIRS) {
          const c = nx * dx + ny * dy + nz * dz; if (c < .08) continue; w += c; let near = dz < -.01 && z > 0 ? z / -dz : 9; const ix = 1 / (dx || 1e-6), iy = 1 / (dy || 1e-6), iz = 1 / (dz || 1e-6);
          for (const b of occ) { const a0 = (b[0] - x) * ix, a1 = (b[3] - x) * ix, b0 = (b[1] - y) * iy, b1 = (b[4] - y) * iy, c0 = (b[2] - z) * iz, c1 = (b[5] - z) * iz, lo = Math.max(Math.min(a0, a1), Math.min(b0, b1), Math.min(c0, c1)), hi = Math.min(Math.max(a0, a1), Math.max(b0, b1), Math.max(c0, c1)); if (hi > lo && hi > 0 && lo < near) near = Math.max(0, lo); }
          if (near < .6) h += c * (1 - near / .6);
        }
        q.ao[k] = 1 - .82 * h / (w || 1);
      }
    }
  }
}

// ---------------------------------------------------------------- merged geometry: one mesh per group, material and side (inside, outside)
export const ROOM = { out: 0 }; H.rooms.forEach((r, i) => ROOM[r.k] = i + 1);
const sinks = new Map(); let own = null;
const sink = (g, mat, inside) => { const S = own || sinks, k = `${g}|${mat}|${inside ? 1 : 0}`; let s = S.get(k); if (!s) S.set(k, s = { p: [], n: [], u: [], c: [], x: [], i: [] }); return s; };
export function place(part, g, room, x, y, z, a = 0) {      // a: turn in quarter circles
  part.shade(); const c = Math.cos(a * Math.PI / 2), s = Math.sin(a * Math.PI / 2), R = ROOM[room] ?? 0;
  for (const q of part.l) {
    const t = sink(g, q.mat, R), k0 = t.p.length / 3, sc = 1 / (MAT[q.mat].size || 1), of = MAT[q.mat].loose ? [rng(), rng()] : [0, 0], n = q.p.length / 3;
    for (let k = 0; k < n; k++) {
      const px = q.p[k * 3], py = q.p[k * 3 + 1], pz = q.p[k * 3 + 2], nx = q.n[k * 3], ny = q.n[k * 3 + 1], nz = q.n[k * 3 + 2]; t.p.push(x + px * c - py * s, y + px * s + py * c, z + pz); t.n.push(nx * c - ny * s, nx * s + ny * c, nz);
      if (q.uv) t.u.push(q.uv[k * 2], q.uv[k * 2 + 1]); else { const X = Math.abs(nx), Y = Math.abs(ny), Z = Math.abs(nz); let u, v; if (Z >= X && Z >= Y) [u, v] = [px, py]; else if (X > Y) [u, v] = [py, pz]; else [u, v] = [px, pz]; if (q.o.swap) [u, v] = [v, u]; t.u.push(u * sc + of[0], v * sc + of[1]); }
      t.c.push(q.col[0], q.col[1], q.col[2]); t.x.push(R, q.ao[k]);
    }
    for (let k = 0; k < q.i.length; k += 3) q.flip ? t.i.push(k0 + q.i[k], k0 + q.i[k + 2], k0 + q.i[k + 1]) : t.i.push(k0 + q.i[k], k0 + q.i[k + 1], k0 + q.i[k + 2]);
  }
}
// flat pieces of the building, straight in plan coordinates
export function poly(g, mat, room, pts, n, col = [1, 1, 1], uv, cols, ao = 1) {
  const R = ROOM[room] ?? 0, t = sink(g, mat, R), k0 = t.p.length / 3, sc = 1 / (MAT[mat].size || 1);
  pts.forEach((q, k) => { t.p.push(...q); t.n.push(...n); if (uv) t.u.push(...uv[k]); else if (Math.abs(n[2]) > .7) t.u.push(q[0] * sc, q[1] * sc); else if (Math.abs(n[0]) > .7) t.u.push(q[1] * sc, q[2] * sc); else t.u.push(q[0] * sc, q[2] * sc); t.c.push(...(cols ? cols[k] : col)); t.x.push(R, ao); });
  const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], ok = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0;
  for (let k = 1; k < pts.length - 1; k++) ok ? t.i.push(k0, k0 + k, k0 + k + 1) : t.i.push(k0, k0 + k + 1, k0 + k);
}
export const wall = (g, mat, room, ax, pos, n, a, b, z0, z1, col, ao) => ax === 'h' ? poly(g, mat, room, [[a, pos, z0], [b, pos, z0], [b, pos, z1], [a, pos, z1]], [0, n, 0], col, null, null, ao) : poly(g, mat, room, [[pos, a, z0], [pos, b, z0], [pos, b, z1], [pos, a, z1]], [n, 0, 0], col, null, null, ao);
export const flat = (g, mat, room, x0, y0, x1, y1, z, n = 1, col, uv) => poly(g, mat, room, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, n], col, uv);
export const block = (g, mat, room, x0, y0, z0, x1, y1, z1, col, r = 0, o) => { const p = new Part().box(mat, col, 0, 0, 0, x1 - x0, y1 - y0, z1 - z0, r, { noao: 1, ...o }); place(p, g, room, x0, y0, z0); };

export function mesh(t, mat, cast) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(t.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(t.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(t.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(t.c, 3)); g.setAttribute('aux', new T.Float32BufferAttribute(t.x, 2)); g.setIndex(t.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(t.i, 1) : new T.Uint16BufferAttribute(t.i, 1));
  const m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; return m;
}
export function flush(groups) {
  for (const [k, t] of sinks) { const [g, mat, inside] = k.split('|'), D = MAT[mat], m = mesh(t, material(mat, +inside), !D.nocast && !['paint', 'gyps'].includes(mat) && !(mat === 'stucco' && g !== 'site')); if (D.see) m.renderOrder = D.see; if (D.lit) m.receiveShadow = false; m.name = k; groups[g].add(m); } sinks.clear();
}
export function separate(f) {      // things that move get their own meshes
  own = new Map(); f(); const g = new T.Group(); for (const [k, t] of own) { const [, mat, inside] = k.split('|'); g.add(mesh(t, material(mat, +inside), false)); } own = null; return g;
}

// ---------------------------------------------------------------- materials. gain: textures are stored light and neutral, the colour comes from the piece
export const MAT = {
  stucco: { map: 'stucco', nor: 'stucco_n', size: 1.6, rough: .92, bump: .9, gain: 1.16 }, paint: { nor: 'stucco_n', size: 1.1, rough: .82, bump: .22 }, gyps: { rough: .95 },
  trav: { map: 'trav', nor: 'trav_n', size: 1.2, rough: .62, bump: 1.2, gain: 1.6 }, pave: { map: 'pave', nor: 'pave_n', size: 1.5, rough: .9, bump: 1.1, gain: 1.6, ground: 1 }, road: { map: 'road', nor: 'road_n', size: 3, rough: .96, bump: 1, gain: 1.6, ground: 1 }, walk: { map: 'walk', nor: 'walk_n', size: 2, rough: .9, bump: 1, gain: 1.6, ground: 1 },
  floor: { map: 'floor', nor: 'floor_n', size: 1.6, rough: .2, bump: .5, gain: 1.42, ground: 1 }, beige: { map: 'beige', nor: 'beige_n', size: 1.6, rough: .24, bump: .5, gain: 1.4, ground: 1 }, plank: { map: 'plank', nor: 'plank_n', size: 1.2, rough: .42, bump: .5, gain: 1.9, ground: 1 }, wet: { map: 'wet', nor: 'wet_n', size: 1.2, rough: .16, bump: .6, gain: 1.45 },
  marble: { map: 'marble', size: 1.4, rough: .16, gain: 1.4, loose: 1 }, walnut: { map: 'walnut', size: 1.3, rough: .42, gain: 1.8, loose: 1 }, oak: { map: 'oak', size: 1.1, rough: .5, gain: 1.8, loose: 1 },
  linen: { map: 'linen', nor: 'linen_n', size: .5, rough: .95, bump: 1.4, gain: 1.6, loose: 1 }, velvet: { map: 'velvet', nor: 'velvet_n', size: .7, rough: .72, bump: 1, gain: 1.6, loose: 1, sheen: 1 }, jacq: { map: 'jacq', nor: 'jacq_n', size: .42, rough: .78, bump: 1.6, gain: 1.6, loose: 1, sheen: 1 }, boucle: { map: 'boucle', nor: 'boucle_n', size: .55, rough: .96, bump: 1, gain: 1.6, loose: 1, sheen: 1 }, teddy: { map: 'teddy', nor: 'teddy_n', size: .8, rough: 1, bump: 1.2, gain: 1.6, loose: 1, sheen: 1 },
  bark: { rough: .8, nocast: 1 }, post: { rough: .45, metal: .35, nocast: 1 },      // their long evening shadows would lie across the fence
  matt: { rough: .62 }, satin: { rough: .36 }, gloss: { rough: .1 }, chrome: { rough: .16, metal: 1 }, brass: { rough: .28, metal: 1 }, metal: { rough: .45, metal: .35 }, steel: { rough: .32, metal: .9 }, mirror: { rough: .02, metal: 1, nocast: 1 }, screen: { rough: .08 },
  leaf: { rough: .7, two: 1 }, rug: { map: 'rug*', nor: 'teddy_n', rough: 1, bump: .8, nocast: 1, gain: 1 }, sadu: { map: 'sadu*', nor: 'teddy_n', rough: 1, bump: .8, nocast: 1 }, art: { map: 'art*', rough: .7, nocast: 1 },
  glass: { rough: .03, see: 3, alpha: .1, nocast: 1 }, pane: { rough: .3, see: 3, alpha: .84, nocast: 1 }, sheer: { rough: 1, see: 2, alpha: .42, two: 1, nocast: 1 }, glow: { lit: 1, nocast: 1 }, dark: { rough: .9 },
};
export const U = {      // shared by every material
  uIn: { value: null }, uOut: { value: null }, uRooms: { value: null }, uFloor: { value: null }, uSize: { value: new T.Vector3(H.light.w, H.light.h, H.light.n) }, uON: { value: new T.Vector3(...H.light.out.slice(0, 3)) }, uOLo: { value: new T.Vector3(...H.light.out.slice(3, 6)) }, uOHi: { value: new T.Vector3(...H.light.out.slice(6, 9)) },
  uBoxA: { value: new T.Vector3() }, uBoxB: { value: new T.Vector3() }, uBoxP: { value: new T.Vector3() }, uGain: { value: new T.Vector2(1, 1) }, uSpec: { value: new T.Vector2(1, 1) }, uFog: { value: new T.Vector3() }, uGlow: { value: 1 },
};
{ const n = H.rooms.length + 1, d = new Float32Array(n * 12); H.light.rooms.forEach((r, i) => d.set([r[0], r[1], r[2], r[3], r[4], r[5], r[6], 0, r[7], r[8], r[9], 0], (i + 1) * 12)); const t = new T.DataTexture(d, 3, n, T.RGBAFormat, T.FloatType); t.needsUpdate = true; U.uRooms.value = t; }
const LOOK = `
uniform highp sampler3D uIn, uOut; uniform highp sampler2D uRooms; uniform sampler2D uFloor; uniform vec3 uSize, uON, uOLo, uOHi, uBoxA, uBoxB, uBoxP; uniform vec2 uGain, uSpec; varying vec3 vP; varying vec2 vAux;
vec3 lit( vec3 n ) {
  vec3 w = n * n, f = vec3( n.x < 0. ? 1. : 0., n.y < 0. ? 3. : 2., n.z < 0. ? 5. : 4. ), a, b, c; int r = int( vAux.x + .5 );
  if ( r == 0 ) { vec3 u = clamp( ( vP + n * .35 - uOLo ) / ( uOHi - uOLo ), 0., 1. ) * ( uON - 1. ) + .5, s = vec3( uON.xy, uON.z * 6. ); a = texture( uOut, ( u + vec3( 0, 0, f.x * uON.z ) ) / s ).rgb; b = texture( uOut, ( u + vec3( 0, 0, f.y * uON.z ) ) / s ).rgb; c = texture( uOut, ( u + vec3( 0, 0, f.z * uON.z ) ) / s ).rgb; }
  else { vec4 q = texelFetch( uRooms, ivec2( 0, r ), 0 ); vec3 lo = texelFetch( uRooms, ivec2( 1, r ), 0 ).xyz, hi = texelFetch( uRooms, ivec2( 2, r ), 0 ).xyz, u = clamp( ( vP - lo ) / ( hi - lo ), 0., 1. ) * vec3( q.zw - 1., uSize.z - 1. ) + .5 + vec3( q.xy, 0. ), s = vec3( uSize.xy, uSize.z * 6. ); a = texture( uIn, ( u + vec3( 0, 0, f.x * uSize.z ) ) / s ).rgb; b = texture( uIn, ( u + vec3( 0, 0, f.y * uSize.z ) ) / s ).rgb; c = texture( uIn, ( u + vec3( 0, 0, f.z * uSize.z ) ) / s ).rgb; }
  vec3 e = a * a * w.x + b * b * w.y + c * c * w.z; e = mix( e, vec3( dot( e, vec3( .2126, .7152, .0722 ) ) ), r == 0 ? .7 : .38 );
  if ( r == 0 ) e *= vec3( 1.04, 1., .93 );
  return e * ${H.light.max.toFixed(1)} * ( r == 0 ? uGain.x : uGain.y );
}
`;
export const TEX = {}; const mats = new Map(), wait = [];
const loader = new T.ImageLoader(), base = new URL('./tex/', import.meta.url).href;
export let anis = 4; export const setAnis = v => { anis = v; };
function texture(n, colour) {
  if (TEX[n]) return TEX[n]; const star = n.endsWith('*'), t = TEX[n] = new T.Texture(star ? draw[n.slice(0, -1)]() : (() => { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.fillStyle = colour ? '#ccc' : '#8080ff'; x.fillRect(0, 0, 1, 1); return c; })()); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = anis; if (colour) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true;
  if (!star) wait.push(new Promise(ok => loader.load(base + n + '.webp', im => { t.dispose(); t.image = im; t.needsUpdate = true; ok(); }, undefined, ok))); return t;
}
export const texturesReady = () => Promise.all(wait);
export function material(name, inside) {
  const key = name + (inside ? 1 : 0); if (mats.has(key)) return mats.get(key); const D = MAT[name]; let m;
  if (D.lit) { m = new T.MeshBasicMaterial({ vertexColors: true }); m.onBeforeCompile = s => { s.uniforms.uGlow = U.uGlow; s.fragmentShader = 'uniform float uGlow;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= uGlow;\n#include <opaque_fragment>'); }; mats.set(key, m); return m; }
  m = new T.MeshStandardMaterial({ vertexColors: true, roughness: D.rough, metalness: D.metal || 0, side: D.two ? T.DoubleSide : T.FrontSide }); if (D.gain) m.color.setScalar(D.gain);
  if (D.map) m.map = texture(D.map, true); if (D.nor) { m.normalMap = texture(D.nor); m.normalScale.setScalar(D.bump); }
  if (D.see) { m.transparent = true; m.opacity = D.alpha; m.depthWrite = false; m.premultipliedAlpha = true; }
  m.onBeforeCompile = s => {
    for (const k in U) s.uniforms[k] = U[k];
    s.vertexShader = 'attribute vec2 aux; varying vec2 vAux; varying vec3 vP;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wp_ = modelMatrix * vec4( transformed, 1. ); vP = vec3( wp_.x, - wp_.z, wp_.y ); vAux = aux;');
    let f = LOOK + 'uniform vec3 uFog;\n' + s.fragmentShader.replace('#include <fog_fragment>', '').replace('#include <tonemapping_fragment>', '#ifdef USE_FOG\ngl_FragColor.rgb = mix( gl_FragColor.rgb, uFog * gl_FragColor.a, smoothstep( fogNear, fogFar, vFogDepth ) );\n#endif\n#include <tonemapping_fragment>');
    f = f.replace('#include <lights_fragment_maps>', `
      vec3 wn_ = inverseTransformDirection( geometryNormal, viewMatrix ), pn_ = vec3( wn_.x, - wn_.z, wn_.y ); float ao_ = vAux.y;
      ${D.ground ? 'ao_ *= texture2D( uFloor, vec2( ( vP.x + .5 ) / 18., ( ( vP.y + .5 ) / 31. + ( vP.z < 3. ? 0. : 1. ) ) * .5 ) ).r * ( vP.z < 7.2 ? 1. : 0. ) + ( vP.z < 7.2 ? 0. : 1. );' : ''}
      vec3 e_ = lit( normalize( pn_ ) ); irradiance += e_ * ao_;
      ${name === 'paint' || name === 'wet' ? '{ vec3 lo_ = texelFetch( uRooms, ivec2( 1, int( vAux.x + .5 ) ), 0 ).xyz; irradiance *= 1. - .3 * exp( - max( vP.z - lo_.z, 0. ) * 7. ); }' : ''}
      ${D.sheen ? 'irradiance *= 1. + .35 * pow( 1. - saturate( dot( geometryNormal, geometryViewDir ) ), 2.5 );' : ''}
      #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
        float so_ = saturate( pow( saturate( dot( geometryNormal, geometryViewDir ) ) + ao_, exp2( - 12. * material.roughness - 1. ) ) - 1. + ao_ );
        radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * so_ * ${inside ? 'uSpec.y' : 'uSpec.x'};
      #endif`);
    if (inside) f = f.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace('directionalLightShadow.shadowBias', '( directionalLightShadow.shadowBias + .0006 )'));      // indoors the shade reaches a little further: no light through corners
    if (inside) f = f.replace('#include <envmap_physical_pars_fragment>', T.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', `reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
      if ( uBoxB.x > uBoxA.x ) { vec3 w_ = vec3( vP.x, vP.z, - vP.y ), q_ = clamp( w_, uBoxA, uBoxB ), t_ = max( ( uBoxA - q_ ) / ( reflectVec + 1e-5 ), ( uBoxB - q_ ) / ( reflectVec + 1e-5 ) ); reflectVec = normalize( q_ + reflectVec * min( min( t_.x, t_.y ), t_.z ) - uBoxP ); }`));
    if (name === 'glass' || name === 'pane') f = f.replace('#include <opaque_fragment>', 'float fr_ = pow( 1. - saturate( dot( normal, normalize( vViewPosition ) ) ), 4. ); diffuseColor.a = mix( diffuseColor.a, 1., fr_ * .8 ); gl_FragColor = vec4( totalDiffuse * opacity + totalSpecular * 1.4, diffuseColor.a );').replace('#include <premultiplied_alpha_fragment>', '');
    s.fragmentShader = f;
  };
  const code = [inside ? 1 : 0, D.ground ? 1 : 0, D.sheen ? 1 : 0, name === 'paint' || name === 'wet' ? 1 : 0, name === 'glass' || name === 'pane' ? 1 : 0].join(''); m.customProgramCacheKey = () => code; m.inside = inside; mats.set(key, m); return m;
}
export function setEnv(inside, tex) { for (const m of mats.values()) if (m.isMeshStandardMaterial && !!m.inside === !!inside) { const fresh = !m.envMap; m.envMap = tex; if (fresh) m.needsUpdate = true; } }

// ---------------------------------------------------------------- drawn patterns
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const wool = (x, w, h) => { const d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { const k = .9 + rng() * .16; d.data[i] *= k; d.data[i + 1] *= k; d.data[i + 2] *= k; } x.putImageData(d, 0, 0); };
const draw = {
  sadu: () => canvas(1024, 1024, (x, w, h) => {      // woven bands and triangles
    const C = { r: '#6e2c20', k: '#2b211b', c: '#e6d6b8', o: '#b8763a' }; x.fillStyle = C.r; x.fillRect(0, 0, w, h);
    const tri = (y, s, a, b) => { for (let i = 0; i < w; i += s) { x.fillStyle = a; x.beginPath(); x.moveTo(i, y + s); x.lineTo(i + s / 2, y); x.lineTo(i + s, y + s); x.fill(); x.fillStyle = b; x.beginPath(); x.moveTo(i + s * .3, y + s); x.lineTo(i + s / 2, y + s * .55); x.lineTo(i + s * .7, y + s); x.fill(); } }, bar = (y, t, c) => { x.fillStyle = c; x.fillRect(0, y, w, t); }, dia = (y, s, a, b) => { for (let i = s / 2; i < w; i += s) for (const [k, c] of [[.5, a], [.32, b], [.15, a]]) { x.fillStyle = c; x.beginPath(); x.moveTo(i - s * k, y); x.lineTo(i, y - s * k); x.lineTo(i + s * k, y); x.lineTo(i, y + s * k); x.fill(); } };
    const half = up => { const Y = v => up ? v : h - v; x.save(); if (!up) { x.translate(0, h); x.scale(1, -1); } bar(0, 22, C.k); bar(22, 10, C.c); tri(40, 64, C.c, C.k); bar(108, 8, C.o); bar(116, 20, C.k); bar(136, 8, C.o); dia(200, 102.4, C.k, C.c); bar(256, 8, C.o); bar(264, 20, C.k); bar(284, 8, C.c); tri(300, 32, C.o, C.r); bar(336, 6, C.c); x.restore(); }; half(1); half(0); dia(512, 204.8, C.k, C.o); x.fillStyle = C.c; for (let i = 0; i < w; i += 204.8) { x.fillRect(i - 6, 506, 12, 12); } bar(400, 5, C.c); bar(619, 5, C.c); bar(392, 4, C.k); bar(628, 4, C.k); wool(x, w, h);
  }),
  rug: () => canvas(1024, 1024, (x, w, h) => {      // quiet cream rug, soft lines
    x.fillStyle = '#d9cdb9'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b5a48b'; for (const [m, t] of [[40, 10], [62, 3]]) { x.lineWidth = t; x.strokeRect(m, m, w - 2 * m, h - 2 * m); } x.lineWidth = 5; x.strokeStyle = '#c3b39a'; x.beginPath(); x.rect(80, 80, w - 160, h - 160); x.clip(); for (let i = -h; i < w; i += 108) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke(); } wool(x, w, h);
  }),
  art: () => canvas(2048, 512, x => {      // eight quiet pictures side by side
    const P = [['#e9dfcc', '#a8481f', '#c99a5b', '#4b3a2c'], ['#e6ddd0', '#6f7f6b', '#b9b391', '#3f463c'], ['#ece2d6', '#b98a7c', '#d8b9a5', '#6d4b44'], ['#e2dfd6', '#5d7386', '#a9b4b8', '#2f3d49']], put = (i, f) => { x.save(); x.beginPath(); x.rect(i * 256, 0, 256, 512); x.clip(); x.translate(i * 256, 0); f(P[i >> 1]); x.restore(); }, fill = c => { x.fillStyle = c; x.fillRect(0, 0, 256, 512); };
    P.forEach((_, i) => { put(i * 2, c => { fill(c[0]); if (i % 2) { x.fillStyle = c[2]; x.beginPath(); x.arc(150, 170, 74, 0, 7); x.fill(); for (let k = 0; k < 4; k++) { x.fillStyle = [c[1], c[3], c[2], c[1]][k]; x.globalAlpha = .88; const y = 270 + k * 62; x.beginPath(); x.moveTo(0, y + 20); x.bezierCurveTo(70, y - 60 + k * 20, 150, y + 70 - k * 14, 256, y - 10); x.lineTo(256, 512); x.lineTo(0, 512); x.fill(); } } else { for (const [X, Y, w, h, k, r] of [[48, 70, 110, 200, 2, 55], [120, 190, 90, 220, 1, 45], [60, 330, 80, 110, 3, 40]]) { x.fillStyle = c[k]; x.globalAlpha = .9; x.beginPath(); x.roundRect(X, Y, w, h, [r, r, 0, 0]); x.fill(); } } });
      put(i * 2 + 1, c => { fill(c[0]); if (i % 2) { x.strokeStyle = c[3]; x.lineWidth = 2.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(128, 470); x.quadraticCurveTo(118, 300, 136, 90); x.stroke(); for (let k = 0; k < 13; k++) for (const s of [-1, 1]) { const y = 440 - k * 27, X = 124 + k * .9, l = 84 - k * 4.5; x.fillStyle = c[k % 3 ? 1 : 2]; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + s * l * .5, y - 46, X + s * l, y - 40); x.quadraticCurveTo(X + s * l * .5, y - 10, X, y); x.fill(); } } else { x.translate(128, 256); const star = (R, n, w, col) => { x.strokeStyle = col; x.lineWidth = w; for (const t of [0, Math.PI / n]) { x.beginPath(); for (let k = 0; k <= n; k++) { const a = k * Math.PI * 2 * 3 / n + t; x[k ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } x.stroke(); } }; star(98, 8, 3, c[1]); star(66, 8, 3, c[3]); x.beginPath(); x.arc(0, 0, 98, 0, 7); x.lineWidth = 3; x.stroke(); x.beginPath(); x.arc(0, 0, 14, 0, 7); x.fillStyle = c[1]; x.fill(); for (const y of [-190, 190]) { x.fillStyle = c[2]; x.fillRect(-90, y - 2, 180, 4); } } }); });
  }),
};
