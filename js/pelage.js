// Pelages et chevelures : des milliers de mèches plantées sur une forme sculptée, dessinées en une seule fois.
// Elles suivent les articulations de la forme qui les porte.
import { THREE, mat, bruit } from './kit.js';
import { deuxFaces, brins } from './matiere.js';

const TEL = globalThis.matchMedia?.('(pointer: coarse)').matches;

// n : nombre de mèches ; long(x, y, z, normale) : longueur, 0 pour laisser la peau nue ;
// sens(x, y, z, normale) : direction du poil ; leve : 0 couché, 1 dressé ; large : largeur d'une mèche ;
// fou : désordre ; teinte(couleur, x, y, z) : couleur de la mèche ; courbe : retombée de la pointe.
export function pelage(m, { n = 14000, long, sens = () => [-1, -0.4, 0], leve = 0.35, large = 0.006, fou = 0.35, couleur = null, teinte, courbe = 0.5, racine = 0.5, pointe = 1.25 } = {}) {
  const g = m.geometry, A = g.attributes, P = A.position.array, N = A.normal.array, K = A.color.array, I = g.index.array, nt = I.length / 3;
  let graine = 77; const h = () => { graine = (graine * 1664525 + 1013904223) >>> 0; return graine / 4294967296; };
  if (TEL) { n = Math.round(n * 0.72); large *= 1.22; }
  // Surface cumulée, limitée aux triangles poilus : les mèches se répartissent au plus juste.
  const cumul = new Float32Array(nt); let s = 0;
  for (let t = 0; t < nt; t++) {
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3;
    if (long(P[a], P[a + 1], P[a + 2], [N[a], N[a + 1], N[a + 2]]) > 0) {
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      s += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    }
    cumul[t] = s;
  }
  const pos = new Float32Array(n * 18), nor = new Float32Array(n * 18), cou = new Float32Array(n * 18), brin = new Float32Array(n * 18), idx = new Uint32Array(n * 12), si = A.skinIndex, JI = si && new Uint16Array(n * 24), JW = si && new Float32Array(n * 24), base = couleur && new THREE.Color(couleur).toArray();
  let q = 0, t = 0;
  for (let i = 0; i < n; i++) {
    const cible = (i + h()) / n * s; while (t < nt - 1 && cumul[t] < cible) t++;
    let u = h(), v = h(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const ia = I[t * 3], ib = I[t * 3 + 1], ic = I[t * 3 + 2], w = 1 - u - v, f = (T, k) => T[ia * 3 + k] * w + T[ib * 3 + k] * u + T[ic * 3 + k] * v;
    const x = f(P, 0), y = f(P, 1), z = f(P, 2), no = [f(N, 0), f(N, 1), f(N, 2)], l0 = long(x, y, z, no); if (!(l0 > 0)) continue;
    const L = l0 * (0.65 + 0.7 * h()), d = sens(x, y, z, no), dl = Math.hypot(...d) || 1;
    // Direction couchée sur la peau, puis relevée et un peu désordonnée.
    let r = [d[0] / dl + (h() - 0.5) * 2 * fou, d[1] / dl + (h() - 0.5) * 2 * fou, d[2] / dl + (h() - 0.5) * 2 * fou]; let k = r[0] * no[0] + r[1] * no[1] + r[2] * no[2];
    r = r.map((e, j) => e - no[j] * k); let rl = Math.hypot(...r) || 1; const lv = leve * (0.7 + 0.6 * h()); r = r.map((e, j) => e / rl * Math.sqrt(Math.max(0, 1 - lv * lv)) + no[j] * lv);
    // Largeur en travers du poil, un peu vrillée.
    const tr = (h() - 0.5) * 1.1, c = [no[1] * r[2] - no[2] * r[1], no[2] * r[0] - no[0] * r[2], no[0] * r[1] - no[1] * r[0]].map((e, j) => e + no[j] * tr), cl = Math.hypot(...c) || 1, e = large * (0.7 + 0.6 * h());
    const fr = L * courbe * 0.35, o = q * 18, gr = h(), B = base || [f(K, 0), f(K, 1), f(K, 2)], C = teinte ? teinte(B, x, y, z) : B, va = 0.78 + 0.44 * h();
    [[-0.06, 0.8, racine, 0], [-0.06, -0.8, racine, 0], [0.55, 0.85, (racine + pointe) / 2, 0.25], [0.55, -0.85, (racine + pointe) / 2, 0.25], [1, 0.6, pointe, 1], [1, -0.6, pointe, 1]].forEach(([a, b, ec, re], j) => {
      const p = o + j * 3; brin[p] = b > 0 ? 1 : -1; brin[p + 1] = Math.max(0, a); brin[p + 2] = gr; for (let m2 = 0; m2 < 3; m2++) { pos[p + m2] = (m2 ? m2 > 1 ? z : y : x) + r[m2] * L * a + c[m2] / cl * e * b - no[m2] * fr * re; nor[p + m2] = no[m2] * 0.85 + r[m2] * 0.3; cou[p + m2] = C[m2] * ec * va; }
    });
    const b6 = q * 6; idx.set([b6, b6 + 1, b6 + 2, b6 + 1, b6 + 3, b6 + 2, b6 + 2, b6 + 3, b6 + 4, b6 + 3, b6 + 5, b6 + 4], q * 12);
    if (si) { const g0 = w > u && w > v ? ia : u > v ? ib : ic; for (let j = 0; j < 6; j++) for (let m2 = 0; m2 < 4; m2++) { JI[(b6 + j) * 4 + m2] = si.array[g0 * 4 + m2]; JW[(b6 + j) * 4 + m2] = A.skinWeight.array[g0 * 4 + m2]; } }
    q++;
  }
  const G = new THREE.BufferGeometry(), at = (T, k) => new THREE.BufferAttribute(T.slice(0, q * 6 * k), k);
  G.setAttribute('position', at(pos, 3)); G.setAttribute('normal', at(nor, 3)); G.setAttribute('color', at(cou, 3)); G.setAttribute('aBrin', at(brin, 3)); G.setIndex(new THREE.BufferAttribute(idx.slice(0, q * 12), 1));
  const M = brins(deuxFaces(mat('#fff', { vertexColors: true, side: THREE.DoubleSide, roughness: 0.78, det: false })));
  let R;
  if (si) { G.setAttribute('skinIndex', at(JI, 4)); G.setAttribute('skinWeight', at(JW, 4)); R = new THREE.SkinnedMesh(G, M); R.frustumCulled = false; R.bind(m.skeleton, m.bindMatrix); } else R = new THREE.Mesh(G, M);
  R.position.copy(m.position); R.quaternion.copy(m.quaternion); R.scale.copy(m.scale); R.castShadow = false; R.receiveShadow = true;
  return R;
}

// Petites touffes : fait varier la longueur du poil d'un endroit à l'autre.
export const touffe = (x, y, z, f = 30) => 0.8 + 0.45 * bruit(x * f, y * f, z * f);
