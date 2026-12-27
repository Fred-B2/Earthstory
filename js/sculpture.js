// Petit atelier de sculpture : on assemble des capsules et des ellipsoïdes
// qui se fondent les uns dans les autres, puis on en tire un maillage lisse.
// Repère : l'animal regarde vers +x, y est la hauteur, z la largeur.
import * as THREE from '../vendor/three.module.min.js';

const rgb = new Map();
const couleur = (c) => {
  if (!rgb.has(c)) { const k = new THREE.Color(c); rgb.set(c, [k.r, k.g, k.b]); }
  return rgb.get(c);
};

// Capsule de a vers b, rayon ra puis rb. Options : m = symétrie en z, k = fondu, creux = retire de la matière.
export const cap = (a, b, ra, rb, c, o = {}) => ({ a, b, ra, rb, c, k: 0.08, ...o });
// Ellipsoïde de centre p et de rayons r. Option : rot = rotation dans le plan xy.
export const ell = (p, r, c, o = {}) => ({ p, r, c, k: 0.08, ...o });

const miroir = (q) => (q.p
  ? { ...q, p: [q.p[0], q.p[1], -q.p[2]], m: 0 }
  : { ...q, a: [q.a[0], q.a[1], -q.a[2]], b: [q.b[0], q.b[1], -q.b[2]], m: 0 });

function boite(q) {
  if (q.p) { const R = q.rot ? Math.max(q.r[0], q.r[1]) : 0; return [0, 1, 2].map((i) => { const r = i < 2 && R ? R : q.r[i]; return [q.p[i] - r, q.p[i] + r]; }); }
  const r = Math.max(q.ra, q.rb);
  return [0, 1, 2].map((i) => [Math.min(q.a[i], q.b[i]) - r, Math.max(q.a[i], q.b[i]) + r]);
}

// Sur un écran de téléphone, un maillage un peu plus large suffit : un tiers de triangles en moins.
// `net` garde toute la finesse, pour les visages.
const FINESSE = globalThis.matchMedia?.('(pointer: coarse)').matches ? 0.82 : 1;

export function sculpter(formes, { n: finesse = 88, motif, net = false } = {}) {
  const n = Math.max(Math.min(finesse, 40), Math.round(finesse * (net ? 1 : FINESSE)));
  const P = [];
  for (const q of formes) { P.push(q); if (q.m) P.push(miroir(q)); }
  const B = [[9, -9], [9, -9], [9, -9]];
  for (const q of P) if (!q.creux) boite(q).forEach((b, i) => { B[i][0] = Math.min(B[i][0], b[0]); B[i][1] = Math.max(B[i][1], b[1]); });
  const pas = Math.max(...B.map((b) => b[1] - b[0])) / n;
  const O = B.map((b) => b[0] - 3 * pas);
  const N = B.map((b) => Math.ceil((b[1] - b[0]) / pas) + 7);
  const [X, Y, Z] = N, XY = X * Y;
  const D = new Float32Array(XY * Z).fill(1e3), C = new Float32Array(XY * Z * 3);

  for (const q of P) {
    const marge = q.k + 3 * pas, col = couleur(q.c);
    const [lo, hi] = [0, 1].map((s) => boite(q).map((b, i) => Math.min(N[i] - 1, Math.max(0, Math[s ? 'ceil' : 'floor']((b[s] + (s ? marge : -marge) - O[i]) / pas)))));
    const cs = Math.cos(q.rot || 0), sn = Math.sin(q.rot || 0);
    let ab, l2;
    if (!q.p) { ab = [0, 1, 2].map((i) => q.b[i] - q.a[i]); l2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1e-9; }
    const [c0, c1, c2] = col, K = q.k, creux = !!q.creux, boule = !!q.p, profond = -K - 4 * pas;
    const [px, py, pz] = q.p || q.a, [r0, r1, r2] = q.r || [1, 1, 1], rm = -Math.min(r0, r1, r2), ra = q.ra, rd = q.rb - q.ra, [bx, by, bz] = ab || [0, 0, 0];
    for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) {
      const v = O[1] + j * pas - py, w = O[2] + k * pas - pz;
      for (let i = lo[0], g = lo[0] + j * X + k * XY; i <= hi[0]; i++, g++) {
        const e = D[g];
        if (creux ? e > 100 : e < profond) continue; // hors de la matière, ou déjà bien au fond
        const u = O[0] + i * pas - px;
        let d, h;
        if (boule) {
          const a = (u * cs + v * sn) / r0, b = (-u * sn + v * cs) / r1, c = w / r2, m = a / r0, n2 = b / r1, o = c / r2;
          const k0 = Math.sqrt(a * a + b * b + c * c), k1 = Math.sqrt(m * m + n2 * n2 + o * o);
          d = k1 < 1e-6 ? rm : k0 * (k0 - 1) / k1;
        } else {
          let t = (u * bx + v * by + w * bz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const m = u - bx * t, n2 = v - by * t, o = w - bz * t;
          d = Math.sqrt(m * m + n2 * n2 + o * o) - ra - rd * t;
        }
        h = creux ? 0.5 - (e + d) / (2 * K) : 0.5 + (e - d) / (2 * K);
        if (h <= 0) continue;
        if (h > 1) h = 1;
        D[g] = creux ? e + (-d - e) * h + K * h * (1 - h) : e + (d - e) * h - K * h * (1 - h);
        const o = g * 3; C[o] += (c0 - C[o]) * h; C[o + 1] += (c1 - C[o + 1]) * h; C[o + 2] += (c2 - C[o + 2]) * h;
      }
    }
  }

  // Maillage par « surface nets » : un sommet par cellule traversée par la surface.
  const pos = [], nor = [], cou = [], idx = [], V = new Int32Array(XY * Z).fill(-1), flou = [];
  const coin = [0, 1, X, X + 1, XY, XY + 1, XY + X, XY + X + 1];
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    const g = i + j * X + k * XY;
    const loin = D[g]; if (loin > 2 * pas || loin < -4 * pas) continue;
    let m = 0;
    for (let s = 0; s < 8; s++) if (D[g + coin[s]] < 0) m |= 1 << s;
    if (!m || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, nb = 0;
    for (let s = 0; s < 8; s++) for (let b = 1; b < 8; b <<= 1) {
      const r = s | b;
      if (r === s || !((m >> s & 1) ^ (m >> r & 1))) continue;
      const da = D[g + coin[s]], t = da / (da - D[g + coin[r]]);
      sx += (s & 1) + (b === 1 ? t : 0); sy += (s >> 1 & 1) + (b === 2 ? t : 0); sz += (s >> 2 & 1) + (b === 4 ? t : 0); nb++;
    }
    V[g] = pos.length / 3;
    const p = [O[0] + (i + sx / nb) * pas, O[1] + (j + sy / nb) * pas, O[2] + (k + sz / nb) * pas];
    pos.push(...p);
    // Normale : la pente du volume, moyennée autour du sommet, plus douce que celle des facettes.
    const pente = (e, f) => D[g + e + f] - D[g + e - f];
    let nx = 0, ny = 0, nz = 0;
    if (i && j && k) for (let s = 0; s < 8; s++) { const w = (s & 1 ? sx / nb : 1 - sx / nb) * (s >> 1 & 1 ? sy / nb : 1 - sy / nb) * (s >> 2 & 1 ? sz / nb : 1 - sz / nb); nx += w * pente(coin[s], 1); ny += w * pente(coin[s], X); nz += w * pente(coin[s], XY); }
    const l = Math.hypot(nx, ny, nz); nor.push(nx / l, ny / l, nz / l); if (!(l > 0 && l < 10 * pas)) flou.push(pos.length / 3 - 1);
    let proche = 0;
    for (let s = 1; s < 8; s++) if (Math.abs(D[g + coin[s]]) < Math.abs(D[g + coin[proche]])) proche = s;
    const o = (g + coin[proche]) * 3;
    let c = [C[o], C[o + 1], C[o + 2]];
    if (motif) c = motif(c, ...p);
    cou.push(...c);
  }
  const face = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (inv) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const g = i + j * X + k * XY, s = D[g] < 0;
    if (s !== D[g + 1] < 0) face(V[g - X - XY], V[g - XY], V[g], V[g - X], !s);
    if (s !== D[g + X] < 0) face(V[g - 1 - XY], V[g - 1], V[g], V[g - XY], !s);
    if (s !== D[g + XY] < 0) face(V[g - 1 - X], V[g - X], V[g], V[g - 1], !s);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cou, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const Q = geo.attributes.normal, q = Float32Array.from(nor); for (const i of flou) q.set([Q.getX(i), Q.getY(i), Q.getZ(i)], i * 3);
  geo.setAttribute('normal', new THREE.BufferAttribute(q, 3));
  return geo;
}
