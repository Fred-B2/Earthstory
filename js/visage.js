// Les têtes, sculptées à part et de près. L'unité est la hauteur de la tête, le regard va vers +x,
// l'origine est entre les deux yeux, au milieu du crâne.
import { THREE, sculpter, cap, ell, mat, maille, groupe, bruit, lisse } from './kit.js';
import { pelage, touffe } from './pelage.js';

const OEIL = [0.268, 0, 0.112], BALLE = 0.068;

// Le globe de l'œil : pupille, iris rayonné, blanc jamais tout à fait blanc.
function oeil(iris, sclere = '#e2d6c8') {
  const g = new THREE.SphereGeometry(BALLE, 28, 32).rotateZ(-Math.PI / 2), P = g.attributes.position, C = [], c = new THREE.Color(), i1 = new THREE.Color(iris), i2 = i1.clone().multiplyScalar(0.35), blanc = new THREE.Color(sclere), coin = new THREE.Color('#b98a78');
  for (let i = 0; i < P.count; i++) {
    const a = Math.acos(Math.min(1, P.getX(i) / BALLE)), t = Math.atan2(P.getZ(i), P.getY(i));
    if (a < 0.21) c.set('#070504'); else if (a < 0.56) c.copy(i1).multiplyScalar(0.8 + 0.35 * Math.sin(t * 17) * Math.sin(t * 5 + 1)).lerp(i2, lisse(0.45, 0.56, a)); else c.copy(blanc).lerp(coin, lisse(0.6, 1.2, a));
    C.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}

// Le bord de la paupière du haut, où sont plantés les cils.
const CILS = [0.066, 0.085, 0.108, 0.13, 0.15, 0.17], cil = (z) => { const e = (z - 0.117) / 0.057, y = 0.0225 * Math.sqrt(Math.max(0, 1 - e * e)) - 0.006; return [OEIL[0] + Math.sqrt(Math.max(0, (BALLE + 0.0125) ** 2 - y * y - (z - OEIL[2]) ** 2)), y, z]; };

// Tête des espèces anciennes : front fuyant, bourrelet au-dessus des yeux, face large et projetée, pas de menton.
// a va de 0 (Homo erectus) à 1 (Toumaï).
function teteAncienne({ museau, peau, poil, velu, cheveux, iris, barbe }) {
  const a = lisse(0.3, 1.1, museau) , F = [], add = (...q) => F.push(...q), C = new THREE.Color(peau), teint = (k) => '#' + C.clone().multiplyScalar(k).getHexString(), S = teint(0.5);
  add(ell([-0.13, 0.13 - 0.08 * a, 0], [0.4 - 0.05 * a, 0.33 - 0.08 * a, 0.305 - 0.04 * a], peau, { k: 0.05 }), ell([0.06, 0.1 - 0.05 * a, 0], [0.235, 0.24 - 0.07 * a, 0.25 - 0.015 * a], peau, { k: 0.07 }));
  // Bourrelet des sourcils
  add(cap([0.3 + 0.015 * a, 0.098, 0.03], [0.285, 0.112, 0.12], 0.038 + 0.01 * a, 0.042 + 0.01 * a, peau, { m: 1, k: 0.035 }), cap([0.285, 0.112, 0.12], [0.2, 0.085, 0.222], 0.042 + 0.01 * a, 0.03, peau, { m: 1, k: 0.03 }));
  // Face, pommettes, museau, mâchoire
  const cx = 0.235 + 0.13 * a, rx = 0.175 + 0.035 * a, rz = 0.165 + 0.012 * a, by = -0.29 + 0.005 * a;
  add(ell([0.11, -0.13, 0], [0.205, 0.25, 0.225], peau, { k: 0.07 }), ell([0.2, -0.095, 0.16], [0.07, 0.06, 0.066], peau, { m: 1, k: 0.09 }), cap([0.17, -0.09, 0.195], [-0.02, -0.05, 0.25], 0.034, 0.022, peau, { m: 1, k: 0.1 }));
  add(ell([cx, -0.235, 0], [rx, 0.125, rz], peau, { k: 0.07 }), ell([cx - 0.035, -0.365, 0], [rx - 0.005, 0.095, rz - 0.02], peau, { k: 0.05 }), cap([-0.03, -0.17, 0.2], [0.13 + 0.08 * a, -0.37, 0.115], 0.075, 0.07, peau, { m: 1, k: 0.08 }));
  // Orbites
  add(ell([0.365, 0.0, 0.108], [0.085, 0.046, 0.07], peau, { creux: 1, m: 1, k: 0.045 }));
  // Nez large et plat, un peu plus saillant chez erectus
  const nx = 0.385 + 0.075 * a, nz = 0.058;
  add(cap([0.305, 0.05, 0], [nx - 0.035, -0.09, 0], 0.03, 0.042, peau, { k: 0.04 }), ell([nx + 0.012 * (1 - a), -0.128, 0], [0.045, 0.034, 0.046], peau, { k: 0.022 }), ell([nx - 0.018, -0.138, nz], [0.04, 0.03, 0.03], peau, { m: 1, k: 0.016 }));
  add(ell([nx + 0.026, -0.152, 0.032], [0.022, 0.0135, 0.0185], '#160a07', { creux: 1, m: 1, k: 0.007 }));
  // Paupières et fente des yeux
  add(ell(OEIL, [BALLE + 0.012, BALLE + 0.006, BALLE + 0.01], peau, { m: 1, k: 0.022 }), ell([0.365, -0.006, 0.116], [0.075, 0.023 - 0.003 * a, 0.053], S, { creux: 1, m: 1, k: 0.004 }));
  // Bouche : une longue ligne qui suit le museau, des lèvres minces
  const arc = (y, r, e, o) => { const n = 6, p = (i) => { const w = i / n * 1.12; return [cx + (rx + e) * Math.cos(w) - 0.012 * i / n, y - 0.018 * (i / n) ** 2, (rz + e) * Math.sin(w)]; }; for (let i = 0; i < n; i++) add(cap(p(i), p(i + 1), r * (1 - 0.09 * i), r * (1 - 0.09 * (i + 1)), o.c || peau, { m: 1, k: 0.012, ...o })); };
  const L = '#' + C.clone().lerp(new THREE.Color('#7a3a34'), 0.3).multiplyScalar(0.85).getHexString();
  arc(by + 0.018, 0.018, -0.01, { c: L }); arc(by - 0.019, 0.02, -0.015, { c: L }); arc(by, 0.0085, 0.006, { c: teint(0.18), creux: 1, k: 0.007 });
  // Rides : sous les yeux, autour du nez et du museau
  const ride = (p, q, r = 0.005) => add(cap(p, q, r, r * 0.6, teint(0.62), { creux: 1, m: 1, k: 0.013 }));
  ride([0.335, -0.052, 0.062], [0.292, -0.064, 0.165]); ride([nx - 0.02, -0.105, 0.098], [cx + rx * 0.62, -0.25, 0.158], 0.006); ride([0.352, 0.055, 0.0], [0.35, 0.06, 0.05], 0.006);
  // Oreilles et nuque
  const g = 1 + 0.35 * a;
  add(ell([-0.05, 0.0, 0.275], [0.06 * g, 0.092 * g, 0.03], peau, { m: 1, k: 0.02, rot: 0.15 }), ell([-0.036, 0.004, 0.306], [0.037 * g, 0.064 * g, 0.02], S, { creux: 1, m: 1, k: 0.012, rot: 0.15 }), cap([-0.16, -0.08, 0], [-0.17, -0.4, 0], 0.22, 0.21, peau, { k: 0.08 }));
  // Où commence le poil : le visage reste nu.
  const nu = (x, y, z) => { const w = Math.abs(z), oreille = w > 0.27 && Math.abs(y) < 0.13 && x > -0.13 && x < 0.04; if (oreille) return 0; const bord = y > 0.1 ? 0.2 + 0.09 * (1 - a) * lisse(0.12, 0.22, y) - 0.35 * (y - 0.1) + 0.03 * bruit(z * 12, y * 12, 3) : 0.06 + 0.16 * lisse(0, 0.1, y) - 0.05 * lisse(-0.1, -0.3, y) * (1 - a); return lisse(bord + 0.015, bord - 0.05, x); };
  const pc = new THREE.Color(poil), sc = (c, x, y, z) => {
    let k = 1 + 0.07 * bruit(x * 9, y * 9, z * 9) + 0.06 * bruit(x * 40, y * 40, z * 40); const m = nu(x, y, z) * (y > 0.05 || velu > 0.5 ? 0.85 : 0), mu = 1 + 0.16 * lisse(0.25, 0.4, x) * lisse(-0.05, -0.2, y), or = 1 - 0.3 * Math.exp(-(((y - 0.01) / 0.05) ** 2 + ((Math.abs(z) - 0.11) / 0.08) ** 2)) * lisse(0.15, 0.3, x); k *= mu * or;
    return [pc.r, pc.g, pc.b].map((p, i) => (c[i] + (p * 0.6 - c[i]) * m) * k);
  };
  const m = maille(sculpter(F, { n: 112, motif: sc, net: true }), mat('#fff', { vertexColors: true, roughness: 0.56, det: [0.2, 15, 0.1] })), G = groupe(m), yeux = oeil(iris, a > 0.2 ? '#6b4a34' : '#cdbba6'), my = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12 });
  [1, -1].forEach((k) => G.add(maille(yeux, my, { p: [OEIL[0], OEIL[1], OEIL[2] * k], r: [0, -k * 0.09, -0.03], ombre: false })));
  const Y = CILS.map(cil).slice(1).map((p, i) => cap(cil(CILS[i]), p, 0.0055, 0.0055, teint(0.22), { k: 0.004 })), cils = maille(sculpter(Y, { n: 48 }), mat('#fff', { vertexColors: true, roughness: 0.9 }), { ombre: false }), autres = cils.clone(); autres.scale.z = -1; G.add(cils, autres);
  const lc = 0.05 + 0.1 * cheveux, crepu = velu < 0.5;
  G.add(pelage(m, { n: 6500, large: crepu ? 0.011 : 0.013, leve: crepu ? 0.7 : 0.35, fou: crepu ? 0.9 : 0.3, couleur: poil, racine: 0.55, pointe: 1.45, courbe: 0.7,
    long: (x, y, z) => { const n = nu(x, y, z); if (n < 0.12) return 0; const joue = y < 0.05 && x > -0.12; return n * touffe(x, y, z, 14) * (joue ? (velu > 0.5 ? 0.13 : barbe ? 0.07 : 0) : y < -0.2 && crepu ? 0 : lc); },
    sens: (x, y, z) => (y < 0.06 ? [-0.7, -1, 0.35 * Math.sign(z)] : [-1, 0.1 - 1.2 * lisse(0.05, -0.35, x), 0.25 * Math.sign(z)]) }));
  // Quelques poils sur l'arcade et au menton
  G.add(pelage(m, { n: Math.round(560 - 300 * a), large: 0.0045, leve: 0.45, fou: 0.35, couleur: poil, racine: 0.6, pointe: 1.1, long: (x, y, z) => (x > 0.22 && Math.abs(y - 0.125) < 0.022 && Math.abs(z) > 0.035 && Math.abs(z) < 0.2 ? 0.03 - 0.006 * a : x > 0.1 && y < -0.4 && velu > 0.2 ? 0.05 : 0), sens: (x, y, z) => (y > 0 ? [-0.2, 0.3, Math.sign(z)] : [0.2, -1, 0]) }));
  return G;
}

// `allonge` : crâne long et bas, front fuyant (1 : Néandertal). `neandertal` : grand nez large, milieu du visage avancé,
// double bourrelet au-dessus des yeux, chignon à l'arrière du crâne et pas de menton.
export function tete({ front = 0.1, museau = 0, allonge = 0, neandertal = 0, peau = '#8a5a3c', poil = '#1c120d', velu = 0, levres = null, cheveux = 1, barbe = false, iris = '#4a2a16' } = {}) {
  if (museau >= 0.4) return teteAncienne({ museau, peau, poil, velu, cheveux, iris, barbe });
  const u = Math.min(1.1, museau), f = Math.max(0, front - 0.15), s = 1 - Math.min(1, u), F = [], S = '#' + new THREE.Color(peau).multiplyScalar(0.62).getHexString();
  const L = levres || '#' + new THREE.Color(peau).lerp(new THREE.Color('#a03a3a'), 0.3).multiplyScalar(0.86).getHexString(), M = 0.24 * u, A = allonge, N = neandertal, add = (...q) => F.push(...q);
  // Crâne, front, tempes
  add(ell([-0.075 - 0.02 * u - 0.07 * A, 0.14 - 0.05 * u - 0.045 * A, 0], [0.41 + 0.045 * A, 0.36 - 0.06 * u - 0.075 * A, 0.315 + 0.012 * A], peau, { k: 0.05 }), ell([0.09 - 0.04 * u - 0.05 * A, 0.14 - 0.06 * u - 0.05 * A, 0], [0.245, 0.27 - 0.07 * u - 0.07 * A, 0.255], peau, { k: 0.08 }));
  if (N) add(ell([-0.5, 0.05, 0], [0.1, 0.1, 0.16], peau, { k: 0.1 }));
  // Face, pommettes, mâchoire, menton
  add(ell([0.12, -0.16, 0], [0.225, 0.29, 0.24], peau, { k: 0.08 }), ell([0.2, -0.125, 0.155], [0.07, 0.06, 0.07], peau, { m: 1, k: 0.09 }));
  add(cap([0.01, -0.25, 0.165], [0.22, -0.4, 0.05], 0.075, 0.075, peau, { m: 1, k: 0.09 }), ell([0.27 + 0.1 * u - 0.06 * N, -0.41 + 0.03 * u + 0.01 * N, 0], [0.07, 0.06, 0.08 + 0.03 * u + 0.03 * N], peau, { k: 0.06 }));
  if (N) add(ell([0.27, -0.14, 0], [0.115, 0.17, 0.13], peau, { k: 0.08 }));
  if (u > 0.05) add(cap([0.16, -0.25, 0], [0.25 + M * 0.9, -0.28, 0], 0.17, 0.13 + 0.02 * u, peau, { k: 0.1 }));
  add(ell([0.255 + M + 0.025 * N, -0.26, 0], [0.105, 0.1, 0.125], peau, { k: 0.06 }));
  // Arcade sourcilière, plus forte chez les espèces anciennes
  add(cap([0.3 + 0.03 * f, 0.075, 0.045], [0.235 + 0.03 * f, 0.085, 0.2], 0.026 + 0.026 * f, 0.022 + 0.022 * f, peau, { m: 1, k: 0.05 }));
  if (N) add(cap([0.33, 0.085, 0.025], [0.325, 0.118, 0.11], 0.036, 0.042, peau, { m: 1, k: 0.03 }), cap([0.325, 0.118, 0.11], [0.235, 0.08, 0.225], 0.042, 0.032, peau, { m: 1, k: 0.03 }));
  // Orbites
  add(ell([0.375, -0.005, 0.12], [0.09, 0.05, 0.078], peau, { creux: 1, m: 1, k: 0.05 }));
  // Nez
  const nx = 0.05 * u + 0.062 * N;
  add(cap([0.315 + 0.02 * N, 0.045, 0], [0.375 + 0.02 * s + nx, -0.125, 0], 0.026 + 0.012 * N, 0.034 + 0.016 * N, peau, { k: 0.045 }), ell([0.39 + 0.025 * s + nx, -0.14, 0], [0.036 + 0.01 * s, 0.034 + 0.01 * N, 0.044 + 0.014 * N], peau, { k: 0.02 }), ell([0.362 + 0.01 * s + nx, -0.152, 0.043 + 0.03 * N], [0.036 + 0.012 * N, 0.028 + 0.01 * N, 0.026 + 0.008 * u + 0.014 * N], peau, { m: 1, k: 0.016 + 0.018 * N }));
  add(ell([0.385 + 0.015 * s + nx, -0.18 - 0.008 * N, 0.026 + 0.012 * N], [0.019, 0.012, 0.012 + 0.006 * N], '#2a130d', { creux: 1, m: 1, k: 0.006 }));
  // Paupières : une coque sur l'œil, puis une fente en amande
  add(ell(OEIL, [BALLE + 0.012, BALLE + 0.006, BALLE + 0.01], peau, { m: 1, k: 0.02 }));
  add(ell([0.365, -0.008, 0.117], [0.075, 0.023, 0.058], S, { creux: 1, m: 1, k: 0.004 }));
  // Bouche : deux lèvres et la ligne entre elles
  const bx = 0.36 + 0.02 * lisse(0, 0.15, u) + M + 0.028 * N, by = -0.265 - 0.02 * u, la = 0.08 + 0.05 * u, fine = 1 - 0.45 * u;
  add(cap([bx + 0.004, by + 0.018, 0.018], [bx - 0.045 - 0.02 * u, by + 0.002, la], 0.021 * fine, 0.008, L, { m: 1, k: 0.01 }), cap([bx, by - 0.024, 0], [bx - 0.04 - 0.02 * u, by - 0.006, la * 0.9], 0.026 * fine, 0.009, L, { m: 1, k: 0.01 }));
  add(cap([bx + 0.03, by - 0.002, 0], [bx - 0.028 - 0.02 * u, by - 0.001, la * 1.02], 0.009, 0.007, L, { creux: 1, m: 1, k: 0.007 }));
  // Oreilles
  const g = 1 + 0.35 * velu;
  add(ell([-0.03, -0.03, 0.305], [0.062 * g, 0.105 * g, 0.03], peau, { m: 1, k: 0.02, rot: 0.15 }), ell([-0.018, -0.02, 0.338], [0.036 * g, 0.07 * g, 0.02], S, { creux: 1, m: 1, k: 0.012, rot: 0.15 }), ell([-0.01, -0.11 * g, 0.3], [0.03, 0.028, 0.02], peau, { m: 1, k: 0.02 }));
  // Nuque
  add(cap([-0.13, -0.1, 0], [-0.17, -0.42, 0], 0.22, 0.19, peau, { k: 0.08 }));
  const sc = ([r, v, b], x, y, z) => {
    let k = 1 + 0.05 * bruit(x * 9, y * 9, z * 9) + 0.035 * bruit(x * 34, y * 34, z * 34);
    const joue = Math.exp(-(((x - 0.24) / 0.12) ** 2 + ((y + 0.13) / 0.09) ** 2 + ((Math.abs(z) - 0.17) / 0.07) ** 2)) + 0.6 * Math.exp(-(((x - 0.41) / 0.06) ** 2 + ((y + 0.14) / 0.05) ** 2 + (z / 0.05) ** 2));
    const h = Math.abs(z) < la * 1.12 && x > bx - 0.09 ? Math.exp(-(((y - by + 0.001 + 0.02 * (z / la) ** 2 * 0.3) / 0.0085) ** 2)) : 0; k *= 1 - 0.72 * h;
    return [r * k * (1 + 0.12 * joue), v * k * (1 - 0.05 * joue), b * k * (1 - 0.04 * joue)];
  };
  const visage = maille(sculpter(F, { n: 112, motif: sc, net: true }), mat('#fff', { vertexColors: true, roughness: 0.58, det: [0.17, 15, 0.09] })), G = groupe(visage);
  const yeux = oeil(iris), my = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12 });
  [1, -1].forEach((k) => G.add(maille(yeux, my, { p: [OEIL[0], OEIL[1], OEIL[2] * k], r: [0, -k * 0.09, -0.03], ombre: false })));
  // Poils : cils, sourcils, chevelure, dans une matière plus rêche
  const K = [], arc = (pts, r, o) => pts.slice(1).forEach((p, i) => K.push(cap(pts[i], p, r[i], r[i + 1], poil, { k: 0.004, ...o })));
  arc(CILS.map(cil), [0.004, 0.0065, 0.0075, 0.0075, 0.007, 0.004]);
  const av = 0.026 * f + 0.022 * N, ay = 0.02 * N, sourcil = [[0.042, 0.082], [0.09, 0.098], [0.14, 0.103], [0.2, 0.084]];
  const hautSourcil = (z) => { const i = z < sourcil[1][0] ? 0 : z < sourcil[2][0] ? 1 : 2, [a, b] = [sourcil[i], sourcil[i + 1]]; return ay + a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); };
  G.add(pelage(visage, { n: 620, large: 0.0055, leve: 0.2, fou: 0.22, couleur: poil, racine: 0.7, pointe: 1.1,
    long: (x, y, z) => { const w = Math.abs(z); return x > 0.18 && w > 0.036 && w < 0.205 && Math.abs(y - hautSourcil(w)) < 0.0105 - 0.005 * lisse(0.12, 0.2, w) ? 0.034 : 0; }, sens: (x, y, z) => [-0.3, 0.5 - 4 * Math.abs(z), Math.sign(z)] }));
  const meche = (q, n, det) => maille(sculpter(q, { n, motif: (c, x, y, z) => { const k = 0.75 + 0.6 * Math.abs(bruit(x * 26, y * 11, z * 26)); return c.map((v) => v * k); } }), mat('#fff', { vertexColors: true, roughness: 0.9, det }));
  const cote = meche(K, 64, [0.3, 14, 0.2]), autre = cote.clone(); autre.scale.z = -1; G.add(cote, autre);
  if (barbe) { const B = meche([
    cap([-0.01, -0.13, 0.225], [0.06, -0.3, 0.19], 0.03, 0.065, poil, { m: 1, k: 0.03 }), cap([0.06, -0.31, 0.18], [0.24 - 0.04 * N, -0.43, 0.06], 0.07, 0.1, poil, { m: 1, k: 0.05 }), ell([0.27 + 0.08 * u - 0.05 * N, -0.46, 0], [0.11, 0.1, 0.12], poil, { k: 0.05 }),
    cap([bx + 0.004, by + 0.052, 0.008], [bx - 0.04, by + 0.032, 0.09], 0.017, 0.02, poil, { m: 1, k: 0.012 }), cap([bx - 0.04, by + 0.032, 0.09], [bx - 0.1, by - 0.1, 0.13], 0.02, 0.04, poil, { m: 1, k: 0.03 }),
    ell([bx + 0.04, by - 0.006, 0], [0.09, 0.03, 0.062], poil, { creux: 1, k: 0.012 }),
  ], 64, [0.9, 12, 0.4]); G.add(B, pelage(B, { n: 2600, large: 0.009, leve: 0.4, fou: 0.55, couleur: poil, racine: 0.55, pointe: 1.3, long: (x, y, z) => (x > bx - 0.02 && y > by - 0.06 ? 0.035 : 0.075) * touffe(x, y, z, 16), sens: (x, y, z) => [0.25, -1, 0.1 * Math.sign(z)] })); }
  if (cheveux > 0) {
    const H = [ell([-0.1 - 0.02 * u - 0.07 * A, 0.165 - 0.06 * u - 0.05 * A, 0], [0.42 + 0.045 * A + 0.02 * N, 0.37 - 0.06 * u - 0.075 * A, 0.335 + 0.012 * A], poil, { k: 0.03 }), cap([-0.2, 0.02, 0], [-0.2, -0.16 - 0.1 * Math.min(1.7, cheveux), 0], 0.26, 0.19, poil, { k: 0.06 })];
    if (cheveux > 1.3) H.push(cap([-0.15, 0.06, 0.15], [-0.2, -0.24 - 0.13 * cheveux, 0.13], 0.2, 0.13, poil, { m: 1, k: 0.09 }));
    // Dégager le visage et les oreilles
    H.push(ell([0.36, -0.13, 0], [0.34, 0.42 - 0.04 * u, 0.42], poil, { creux: 1, k: 0.02 }));
    if (cheveux <= 1.3) H.push(ell([-0.01, -0.09, 0.36], [0.085, 0.15, 0.1], poil, { creux: 1, m: 1, k: 0.02 }));
    const M = meche(H, 62, [1.1, 11, 0.45]), longs = cheveux > 1.3; G.add(M);
    // Des mèches sur toute la chevelure : crépues et courtes, ou longues et tombantes.
    G.add(pelage(M, { n: longs ? 5200 : 6000, large: longs ? 0.012 : 0.01, leve: longs ? 0.16 : 0.75, fou: longs ? 0.22 : 0.9, couleur: poil, racine: 0.6, pointe: 1.35, courbe: longs ? 1 : 0.6, long: (x, y, z, n) => (n[0] > 0.8 && y < 0.2 ? 0 : (longs ? 0.17 : 0.035 + 0.045 * cheveux) * touffe(x, y, z, 14)), sens: (x, y, z) => (longs ? [-0.9 * lisse(-0.1, 0.4, y), -1 + 0.9 * lisse(0.15, 0.5, y), 0.8 * Math.sign(z) * lisse(0.15, 0.5, y)] : [-0.6, 0.1, 0]) }));
  }
  return G;
}
