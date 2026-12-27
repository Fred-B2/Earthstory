// Silhouettes d'hominines : une seule recette, des proportions différentes.
import { tete } from './visage.js';
import { THREE, sculpter, cap, ell, mat, maille, groupe, bruit, TAU, lisse } from './kit.js';
import { squelette, trajet } from './os.js';
import { pelage, touffe } from './pelage.js';

const X3 = new THREE.Vector3(1, 0, 0), Z3 = new THREE.Vector3(0, 0, 1), Q2 = new THREE.Quaternion();
const V = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// Le poil d'une peau de bête, sur un vêtement déjà articulé.
const toison = (v, n) => pelage(v, { n: Math.round(n * 1.35), large: 0.0045, leve: 0.35, fou: 0.5, racine: 0.6, pointe: 1.45, long: (x, y, z) => 0.036 * touffe(x, y, z), sens: () => [0, -1, 0], teinte: (c, x, y, z) => { const k = 1 + 0.5 * bruit(x * 11, y * 7, z * 11); return c.map((e) => e * k); } });

// Écart des bras pendant la sculpture : loin du corps, la peau des bras et du tronc ne se colle pas.
const ECART = 0.85, CE = Math.cos(ECART), SE = Math.sin(ECART);

// Une main : le poignet à l'origine, les doigts vers le bas, le pouce vers +x, la paume vers -z.
function main3(peau, tenu, long) {
  const F = [cap([0, 0.016, 0], [0, -0.014, 0], 0.0165, 0.0165, peau, { k: 0.01 }), ell([0, -0.034, 0], [0.0235, 0.029, 0.0125], peau, { k: 0.014 }), ell([0.014, -0.026, -0.006], [0.012, 0.02, 0.01], peau, { k: 0.01 })];
  [0.043, 0.05, 0.046, 0.035].forEach((L, i) => {
    let p = [(1.5 - i) * 0.0118, -0.052 - 0.003 * (1 - Math.abs(i - 1.3)), 0], c = tenu ? 0.75 : 0.12 + 0.03 * i;
    [0.46, 0.31, 0.25].forEach((q, j) => { const l = L * q * long, n = [p[0] + (1.5 - i) * 0.0008, p[1] - Math.cos(c) * l, p[2] - Math.sin(c) * l]; F.push(cap(p, n, 0.0069 - j * 0.0006, 0.0065 - j * 0.0007, peau, { k: 0.0035 })); p = n; c += tenu ? 0.95 : 0.3; });
  });
  const T = tenu ? [[0.019, -0.016, -0.005], [0.033, -0.032, -0.022], [0.022, -0.046, -0.036]] : [[0.019, -0.014, -0.004], [0.035, -0.036, -0.013], [0.037, -0.058, -0.019]];
  F.push(cap(T[0], T[1], 0.0095, 0.0075, peau, { k: 0.009 }), cap(T[1], T[2], 0.0074, 0.0056, peau, { k: 0.003 }));
  return sculpter(F, { n: 54, motif: (c, x, y, z) => { const k = 1 + 0.3 * lisse(-0.002, -0.012, z) * lisse(-0.01, -0.03, y) + 0.06 * bruit(x * 160, y * 160, z * 160); return c.map((v) => v * k); } });
}

// Un pied : la cheville à l'origine, le gros orteil vers -z ; `singe` écarte le gros orteil et allonge les autres.
function pied3(peau, singe) {
  const y = -0.036, F = [cap([0, 0.02, 0], [-0.004, -0.008, 0], 0.0195, 0.021, peau, { k: 0.014 }), ell([-0.024, y + 0.018, 0.001], [0.022, 0.018, 0.019], peau, { k: 0.016 }), cap([0.0, -0.012, 0], [0.056, y + 0.015, -0.002], 0.02, 0.014, peau, { k: 0.02 }), ell([0.062, y + 0.012, 0.002], [0.026, 0.0125, 0.029], peau, { k: 0.014 }), cap([-0.02, y + 0.013, 0.012], [0.055, y + 0.011, 0.02], 0.013, 0.011, peau, { k: 0.012 })];
  F.push(cap([0.07, y + 0.012, -0.018 - 0.006 * singe], [0.102 - 0.012 * singe, y + 0.0105, -0.02 - 0.022 * singe], 0.0115, 0.0098, peau, { k: 0.005 }));
  [0, 1, 2, 3].forEach((i) => { const z = -0.001 + i * 0.0098, x = 0.08 - i * 0.006, L = (0.024 - 0.0025 * i) * (1 + 0.4 * singe); F.push(cap([x, y + 0.0115, z], [x + L * 0.6, y + 0.0125, z + 0.001 * i], 0.0066, 0.0062, peau, { k: 0.0035 }), cap([x + L * 0.6, y + 0.0125, z + 0.001 * i], [x + L, y + 0.007, z + 0.0015 * i], 0.0062, 0.0058, peau, { k: 0.002 })); });
  return sculpter(F, { n: 54, motif: (c, x, yy, z) => { const k = 1 + 0.06 * bruit(x * 130, yy * 130, z * 130); return c.map((v) => v * k); } });
}

export function hominine({
  h = 2.6, jambe = 0.47, bras = 0.4, penche = 0.05, crane = 1, front = 0.5, museau = 0.3, allonge = 0, neandertal = 0, large = 1,
  peau = '#8a5a3c', poil = '#3a2a20', velu = 0, habit = null, levres = null, iris = '#4a2a16', cheveux = 0.6, barbe = false,
  pose = 'marche', main = null, pagne = null, fourrure = false, prehensile = 0,
} = {}) {
  const F = [], L = jambe, z0 = 0.054 * large, pattes = [], os = [], assis = pose === 'accroupi', singe = lisse(0.35, 1, museau);
  // Sous le pelage, la peau prend la couleur du poil.
  const corps = velu > 0.5 ? '#' + new THREE.Color(peau).lerp(new THREE.Color(poil), 0.75).getHexString() : peau;
  let hanche = [0, L, 0];
  if (assis) hanche = [-0.05, 0.17, 0];
  const dir = [Math.sin(penche), Math.cos(penche)], T = 0.31, rot = -penche;
  const ep = [hanche[0] + dir[0] * T, hanche[1] + dir[1] * T, 0];
  // Un point du tronc : k de la hanche (0) aux épaules (1), d vers l'avant, z sur le côté.
  const sp = (k, d = 0, z = 0) => [hanche[0] + dir[0] * T * k + dir[1] * d, hanche[1] + dir[1] * T * k - dir[0] * d, z * large];
  const E1 = (s) => sp(0.955, -0.004, s * 0.112), zl = (v) => v * large, add = (...q) => F.push(...q);

  // Tronc : bassin, taille, cage thoracique, puis les muscles.
  add(ell(sp(0.06), [0.064, 0.07, zl(0.086)], corps, { k: 0.03, rot }), ell(sp(0.33, 0.002 + 0.014 * singe), [0.056 + 0.014 * singe, 0.1, zl(0.075 + 0.014 * singe)], corps, { k: 0.05, rot }));
  add(ell(sp(0.68, 0.002), [0.069, 0.108, zl(0.094)], corps, { k: 0.05, rot }), cap(sp(0.92, -0.008, 0.02), sp(0.95, -0.006, 0.095), 0.038, 0.034, corps, { m: 1, k: 0.035 }));
  add(ell(sp(0.76, 0.05, 0.043), [0.024, 0.034, zl(0.042)], corps, { m: 1, k: 0.022, rot }), ell(sp(0.74, -0.048, 0.054), [0.026, 0.06, zl(0.036)], corps, { m: 1, k: 0.03, rot }));
  add(cap(sp(1.13, -0.012, 0.018), sp(0.98, -0.014, 0.085), 0.024, 0.026, corps, { m: 1, k: 0.035 }), cap(sp(0.12, -0.082), sp(0.86, -0.088), 0.012, 0.012, corps, { creux: 1, k: 0.02 }));
  if (velu < 0.5) add(cap(sp(0.2, 0.066), sp(0.72, 0.082), 0.006, 0.007, corps, { creux: 1, k: 0.016 }), cap(sp(0.95, 0.034, 0.012), sp(0.985, 0.022, 0.092), 0.0085, 0.0075, corps, { m: 1, k: 0.012 }));

  // Jambes
  const jambes = (s, H, G, C, r1) => {
    const mi = V(H, G, 0.4), mo = V(G, C, 0.3), v = [C[0] - G[0], C[1] - G[1]], l = Math.hypot(...v), ar = [v[1] / l, -v[0] / l], bout = [C[0] + 0.095, 0.018, C[2] + s * 0.012];
    add(cap(H, G, r1, 0.036, corps, { k: 0.026 }), cap(G, C, 0.035, 0.0195, corps, { k: 0.016 }), ell([mo[0] + ar[0] * 0.013, mo[1] + ar[1] * 0.013, mo[2]], [0.031, assis ? 0.045 : 0.062, 0.031], corps, { k: 0.026, rot: assis ? Math.atan2(v[1], v[0]) + Math.PI / 2 : 0 }));
    if (!assis) add(ell([mi[0] + 0.012, mi[1], mi[2]], [0.044, 0.085, 0.043], corps, { k: 0.03 }), ell([G[0] + 0.012, G[1], G[2]], [0.027, 0.031, 0.027], corps, { k: 0.016 }), ell([hanche[0] - 0.04, hanche[1] - 0.012, s * zl(0.043)], [0.046, 0.056, 0.044], corps, { k: 0.024 }));
    os.push({ nom: `cuisse${s}`, de: 'bassin', p: H, b: G, r: 0.045, cote: s }, { nom: `tibia${s}`, de: `cuisse${s}`, p: G, b: C, r: 0.03, cote: s }, { nom: `pied${s}`, de: `tibia${s}`, p: C, b: bout, r: 0.02, cote: s });
    pattes.push({ os: [`cuisse${s}`, `tibia${s}`, `pied${s}`], pts: [H, G, C, bout], ph: s > 0 ? 0 : 0.5, x0: s * 0.014, bas: 0.036 });
  };
  [1, -1].forEach((s) => (assis
    ? jambes(s, [hanche[0], hanche[1], s * z0], [hanche[0] + 0.2, hanche[1] + 0.13, s * (z0 + 0.075)], [hanche[0] + 0.07, 0.036, s * (z0 + 0.05)], 0.058)
    : jambes(s, [hanche[0], hanche[1] - 0.005, s * z0], [0.018 + 0.03 * singe, L * 0.53, s * z0 * 1.06], [0, 0.036, s * z0], habit ? 0.046 : 0.056)));

  // Bras, sculptés écartés du corps
  const b = bras / 2, bouts = {}, mains = {};
  [1, -1].forEach((s) => {
    const E = E1(s), v = [0, -CE, s * SE], pt = (d, x = 0) => [E[0] + x, E[1] + v[1] * d, E[2] + v[2] * d], co = pt(b * 0.98), ma = pt(b * 1.93);
    add(ell([E[0], E[1] - 0.004, E[2] + s * 0.004], [0.035, 0.04, 0.034], corps, { k: 0.026 }), cap(E, co, 0.031, 0.0235, corps, { k: 0.02 }), cap(pt(b * 0.38, 0.007), pt(b * 0.66, 0.007), 0.026, 0.024, corps, { k: 0.02 }));
    add(cap(co, ma, 0.0235, 0.0165, corps, { k: 0.014 }), cap(pt(b * 1.12, 0.003), pt(b * 1.32, 0.002), 0.0262, 0.023, corps, { k: 0.018 }));
    bouts[s] = [E, co, ma];
  });

  // Cou, puis la tête, sculptée à part pour la finesse du visage.
  const q = crane, cou = sp(1.17, 0.006), t = [cou[0] + 0.016 + penche * 0.08 + 0.026 * singe, cou[1] + 0.082 - 0.02 * singe, 0];
  add(cap(sp(0.98, -0.004), cou, 0.044, 0.034, corps, { k: 0.04 }), cap(cou, [t[0] - 0.022, t[1] - 0.04, 0], 0.033 + 0.007 * singe, 0.032 + 0.008 * singe, corps, { k: 0.02 }));
  const geo = sculpter(F, { n: 150, motif: (c, x, y, z) => { const k = 1 + 0.07 * bruit(x * 14, y * 14, z * 14) + 0.05 * bruit(x * 70, y * 40, z * 70); return c.map((v) => v * k); } });
  // La peau cachée sous l'habit est retirée : elle ne risque plus de le traverser pendant la marche.
  if (habit && !assis) {
    const P = geo.attributes.position, haut = V(hanche, ep, 0.45)[1], cache = (i) => { const y = P.getY(i); return y > hanche[1] - 0.09 && y < haut && Math.abs(P.getZ(i)) < 0.108 * large && Math.abs(P.getX(i) - hanche[0]) < 0.17; };
    geo.setIndex(Array.from(geo.index.array).filter((_, i, A) => { const k = i - i % 3; return !(cache(A[k]) && cache(A[k + 1]) && cache(A[k + 2])); }));
  }
  const cuir = mat('#fff', { vertexColors: true, roughness: velu > 0.5 ? 0.85 : 0.6, det: velu > 0.5 ? [0.4, 9, 0.3] : [0.14, 6, 0.08] }), chair = maille(geo, cuir), taille = V(hanche, ep, 0.35);
  const S = squelette(chair, [{ nom: 'bassin', p: hanche, b: V(hanche, ep, 0.2), r: 0.075 }, { nom: 'tronc', de: 'bassin', p: taille, b: V(hanche, ep, 0.92), r: 0.085 },
    { nom: 'tete', de: 'tronc', p: [ep[0], ep[1] + 0.03, 0], b: [t[0], t[1] + 0.05, 0], r: 0.03 },
    ...[1, -1].flatMap((s) => { const [E, co, ma] = bouts[s]; return [{ nom: `bras${s}`, de: 'tronc', p: E, b: co, r: 0.03, cote: s }, { nom: `avant${s}`, de: `bras${s}`, p: co, b: ma, r: 0.022, cote: s }]; }), ...os], { doux: 0.038, pattes, foulee: 0.6, leve: 0.05 });
  const g = groupe(S.corps), paume = '#' + new THREE.Color(peau).multiplyScalar(0.94).getHexString();
  // Mains et pieds, l'un étant le reflet de l'autre.
  const relache = main3(paume, false, 1 + 0.22 * singe), prise = main ? main3(paume, true, 1 + 0.12 * singe) : relache, plante = pied3(paume, prehensile);
  [1, -1].forEach((s) => {
    const m = maille(s > 0 ? prise : relache, cuir, { p: bouts[s][2], r: [-s * ECART, 0, 0], s: [1, 1, s] }); S.lier(`avant${s}`, m);
    S.lier(`pied${s}`, maille(plante, cuir, { p: S.socles[`pied${s}`], s: [1, 1, s] }));
  });
  const T3 = tete({ front, museau, allonge, neandertal, peau, poil, velu, levres, cheveux, barbe, iris }); T3.scale.setScalar(0.152 * q); T3.position.set(t[0] - 0.006, t[1] - 0.004, 0); T3.rotation.z = -0.02; S.lier('tete', T3);
  // Pelage : dense chez les plus anciens, puis de plus en plus rare.
  if (velu > 0.05 && !habit) {
    const dos = (x, y) => (x - hanche[0]) * dir[1] - (y - hanche[1]) * dir[0];
    g.add(pelage(S.corps, { n: Math.round(6000 + 17000 * velu), large: 0.0004 + 0.0036 * velu, leve: 0.3, fou: 0.4, couleur: velu > 0.5 ? poil : '#' + new THREE.Color(poil).lerp(new THREE.Color(peau), 0.55).getHexString(), racine: 0.6, pointe: 1.75, courbe: 0.6,
      long: (x, y, z, n) => { const d = dos(x, y), av = y > hanche[1] && Math.abs(z) < 0.09 * large && n[0] > 0.45 ? 0.45 : 1; return y < 0.05 ? 0 : (0.018 + 0.021 * velu) * av * touffe(x, y, z) * (Math.abs(z) > 0.13 * large ? 1.25 : 1) * (y > ep[1] + 0.05 ? 0.55 : 1) * (d < -0.04 ? 1.2 : 1); },
      sens: (x, y, z) => (Math.abs(z) > 0.125 * large && y > hanche[1] - 0.08 ? [-0.35, -CE, Math.sign(z) * SE] : [-0.25, -1, 0.12 * Math.sign(z)]),
      teinte: (c, x, y, z) => { const k = 1 + 0.35 * bruit(x * 9, y * 9, z * 9); return [c[0] * k * 1.05, c[1] * k, c[2] * k]; } }));
  }
  // Pagne ou manteau de fourrure
  if (pagne) {
    const c = pagne, yb = hanche[1], H = [ell([hanche[0] - 0.002, yb + 0.02, 0], [0.083, 0.075, zl(0.104)], c, { k: 0.03 }), cap([hanche[0], yb - 0.01, zl(0.03)], [hanche[0] + 0.004, yb - 0.12, zl(0.055)], 0.078, 0.082, c, { m: 1, k: 0.03 }), ell([hanche[0], yb + 0.128, 0], [0.3, 0.075, 0.3], c, { creux: 1, k: 0.008 }), ell([hanche[0], yb - 0.215, 0], [0.3, 0.085, 0.3], c, { creux: 1, k: 0.008 })];
    const v = S.vetir(maille(sculpter(H, { n: 60 }), mat('#fff', { vertexColors: true, roughness: 0.95 })), 0.07, { cuisse: 0.05, bras: -0.1, avant: -0.3, tibia: -0.05, tronc: -0.03 }); g.add(v, toison(v, 9000));
  }

  // Vêtement de peau : une seconde forme, posée par-dessus le corps, pour des bords nets.
  if (habit) {
    const H = pose === 'accroupi'
      ? [ell([hanche[0] - 0.005, hanche[1] + 0.03, 0], [0.095, 0.09, 0.118 * large], habit), cap([hanche[0], hanche[1] + 0.06, 0], V(hanche, ep, 0.7), 0.092, 0.092, habit, { k: 0.05 }), ell(V(hanche, ep, 0.78), [0.098, 0.12, 0.138 * large], habit, { k: 0.05, rot: -penche }), cap([ep[0], ep[1] - 0.01, 0.1 * large], [ep[0], ep[1] - 0.12, 0.07], 0.058, 0.07, habit, { m: 1, k: 0.04 })]
      : [cap([hanche[0], hanche[1] + 0.06, 0.012], [hanche[0] + 0.012, hanche[1] - 0.12, 0.055 * large], 0.095, 0.112, habit, { k: 0.03, m: 1 }), cap([hanche[0] + 0.02, hanche[1], 0.06 * large], [hanche[0] + 0.05, hanche[1] - 0.15, 0.064 * large], 0.08, 0.092, habit, { k: 0.03, m: 1 }), ell(V(hanche, ep, 0.5), [0.094, 0.14, 0.117 * large], habit, { k: 0.05 }), ell(V(hanche, ep, 0.76), [0.09, 0.095, 0.124 * large], habit, { k: 0.04 }), cap([ep[0] - 0.005, ep[1] - 0.02, 0.1 * large], [ep[0], ep[1] + 0.022, 0.03], 0.058, 0.052, habit, { k: 0.03 }), ell([ep[0] + 0.02, ep[1] + 0.055, -0.075], [0.2, 0.085, 0.085], habit, { creux: 1, k: 0.01 }), ell([hanche[0], hanche[1] - 0.235, 0], [0.3, 0.085, 0.3], habit, { creux: 1, k: 0.01 })];
    // Plis de la jupe, du bassin à l'ourlet.
    if (pose !== 'accroupi') for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * Math.PI + 0.2 * Math.sin(i * 5), c = Math.cos(a), d = Math.sin(a) * large, r = 0.012 + 0.004 * Math.sin(i * 3); H.splice(-2, 0, cap([hanche[0] + c * 0.082, hanche[1] + 0.05, d * 0.094], [hanche[0] + 0.014 + c * 0.122, hanche[1] - 0.17, d * 0.158], r * 0.6, r * 1.5, habit, { k: 0.022 })); }
    const v = S.vetir(maille(sculpter(H, { n: 96, motif: (c, x, y, z) => { const k = 1 + 0.1 * bruit(x * 26, y * 26, z * 26); return c.map((v) => v * k); } }), mat('#fff', { vertexColors: true, roughness: 0.92, det: [0.4, 10, 0.14] })), 0.07, { cuisse: 0.05, bras: -0.05, avant: -0.2, tibia: -0.05 }); g.add(v); if (fourrure) g.add(toison(v, 15000));
  }
  g.mains = mains; g.tete = t; g.os = S; g.taille = h;
  const porte = main === 'lance', A0 = [1, -1].reduce((o, s) => { o[s] = assis ? [0.4, 1.13, 0.1, -0.3] : porte && s === 1 ? [0.35, 1.5, 0.2, 0.05] : habit ? [0.02, 0.18, 0.2, 0.12] : [0.02, 0.18, 0.13, 0.02]; return o; }, {});
  const Q = (e, a, s, q) => q.setFromAxisAngle(X3, -e).multiply(Q2.setFromAxisAngle(Z3, a)).multiply(Q2.setFromAxisAngle(X3, s * ECART)), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  // Tourne le bras (angle a) et l'avant-bras (angle b), 0 = pendant, avec leur écart e et f.
  const plier = (s, a, b, e, f) => { Q(e * s, a, s, q1); Q(f * s, b, s, q2); S.os[`bras${s}`].quaternion.copy(q1); S.os[`avant${s}`].quaternion.copy(q1.invert().multiply(q2)); };
  // u : avancée du pas, w : part de marche, regard : [côté, haut], plie : flexion du dos,
  // gestes : { 1: [épaule, avant-bras, écart, poids, écart de l'avant-bras], … }.
  g.animer = (t, { u = 0, w = 0, regard = [0, 0], gestes = {}, plie = 0, bas = 0 } = {}) => {
    const c = Math.cos(u * TAU), souffle = Math.sin(t * 1.7), pd = Math.sin(t * 0.45) * (1 - w);
    if (!assis) S.pattes(u, w, S.hauteur(u, w) - 0.004 - bas, -bas * 0.35 + 0.006 * pd);
    S.os.bassin.rotation.y = 0.1 * c * w; S.os.bassin.rotation.x = 0.035 * Math.sin(u * TAU) * w; S.tourner('tronc', 0.012 * pd - 0.03 * Math.sin(u * TAU) * w, -0.24 * c * w + 0.03 * pd, -plie - 0.035 * w + 0.012 * souffle);
    S.tourner('tete', 0.015 * Math.sin(t * 0.6), 0.14 * c * w + regard[0], plie * 0.55 + 0.03 * w + regard[1] - 0.008 * souffle);
    [1, -1].forEach((s) => {
      let [a, b, e, f] = A0[s];
      if (!assis && !(porte && s === 1)) { const v = -s * c; a += v * 0.42 * w + 0.015 * souffle; b = a + 0.16 + w * (0.22 + 0.2 * Math.max(0, v)); if (main && s === 1) { a = a * 0.4 - 0.05; b = 0.95 + 0.06 * v * w; } } else { a += 0.02 * souffle; b += 0.02 * souffle; }
      if (gestes[s]) { const [x, y, z = 0, k = 1, zf = z] = gestes[s]; a += (x - a) * k; b += (y - b) * k; e += (z - e) * k; f += (zf - f) * k; }
      plier(s, a, b, e, f);
    });
  };
  g.animer(0);
  // Où se trouve le creux de chaque main dans la pose de départ, puis de quoi y mettre un objet.
  g.updateMatrixWorld(true);
  [1, -1].forEach((s) => { const [, co, ma] = bouts[s], d = 0.045; mains[s] = S.os[`avant${s}`].localToWorld(new THREE.Vector3(0, ma[1] - co[1] - CE * d - SE * 0.02, ma[2] - co[2] + s * (SE * d - CE * 0.02))).toArray(); });
  const inv = [1, -1].reduce((o, s) => { o[s] = S.os[`avant${s}`].matrixWorld.clone().invert(); return o; }, {});
  // Met un objet dans la main (1 : celle du côté z > 0) ; il suit alors l'avant-bras.
  g.prendre = (s, ...x) => { x.forEach((o) => { o.updateMatrix(); o.applyMatrix4(inv[s]); S.os[`avant${s}`].add(o); }); return g; };
  g.scale.setScalar(h);
  return g;
}

// Un regard qui se pose ici et là, avec de petits sursauts, comme chez un être vivant.
export function regard(t, n = 0, k = 1) {
  const f = (i) => { const s = Math.sin(i * 91.7 + n * 37.3) * 4375.85; return (s - Math.floor(s)) * 2 - 1; }, i = Math.floor(t / 2.6 + n * 0.37), q = t / 2.6 + n * 0.37 - i, e = lisse(0, 0.16, q);
  return [k * 0.55 * (f(i - 1) + (f(i) - f(i - 1)) * e), k * 0.14 * (f(i + 50 - 1) + (f(i + 50) - f(i + 49)) * e)];
}

// Fait marcher quelqu'un le long d'un trajet fermé, au ras du sol.
export function promener(h, s, points, { n = 0, halte, ...o } = {}) {
  const suivre = trajet(points, { v: 0.3 * h.taille / 2, ...o }), base = 0.6 * h.taille;
  return (t) => {
    const p = suivre(t), e = 0.09, y = (s.h(p.x, p.z) * 2 + s.h(p.x + e, p.z) + s.h(p.x - e, p.z) + s.h(p.x, p.z + e) + s.h(p.x, p.z - e)) / 6;
    h.position.set(p.x, y - 0.004, p.z); h.rotation.y = p.cap; const r = regard(t, n, 1 - 0.6 * p.w), k = p.halte ? lisse(0, 0.6, p.halte.k) * (1 - lisse(p.halte.duree - 0.6, p.halte.duree, p.halte.k)) : 0;
    h.animer(t, { u: p.d / base, w: p.w, regard: r, ...(p.halte && halte ? halte(p.halte, k, t) : {}) });
  };
}
