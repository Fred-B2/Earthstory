// Silhouettes d'hominines : une seule recette, des proportions différentes.
import { tete } from './visage.js';
import { THREE, sculpter, cap, ell, mat, maille, groupe, bruit, TAU, lisse } from './kit.js';
import { squelette, trajet } from './os.js';

const V = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function hominine({
  h = 2.6, jambe = 0.47, bras = 0.4, penche = 0.05, crane = 1, front = 0.5, museau = 0.3, large = 1,
  peau = '#8a5a3c', poil = '#3a2a20', velu = 0, habit = null, levres = null, iris = '#4a2a16', cheveux = 0.6, barbe = false,
  pose = 'marche', main = null,
} = {}) {
  const F = [], corps = velu ? poil : peau, L = jambe, z0 = 0.062 * large, pattes = [], os = [];
  let hanche = [0, L, 0];
  if (pose === 'accroupi') hanche = [-0.05, 0.17, 0];
  const dir = [Math.sin(penche), Math.cos(penche)], T = 0.31;
  const ep = [hanche[0] + dir[0] * T, hanche[1] + dir[1] * T, 0];
  const membre = (a, b, c, ra, rb, rc, col, col2 = col) => { F.push(cap(a, b, ra, rb, col, { k: 0.025 }), cap(b, c, rb, rc, col2, { k: 0.02 })); };

  // Tronc
  const vet = corps;
  F.push(ell([hanche[0], hanche[1] + 0.02, 0], [0.068, 0.075, 0.094 * large], vet, { k: 0.03 }));
  F.push(cap([hanche[0] + 0.005, hanche[1] + 0.05, 0], V(hanche, ep, 0.75), 0.076, 0.082, corps, { k: 0.05 }), ell(V(hanche, ep, 0.42), [0.066, 0.1, 0.098 * large], corps, { k: 0.05 }));
  // Pectoraux, omoplates, deltoïdes
  if (velu < 0.5 && !habit) F.push(ell([ep[0] + 0.052 - dir[0] * 0.06, ep[1] - 0.058, 0.046 * large], [0.03, 0.036, 0.046], corps, { m: 1, k: 0.022 }), ell([ep[0] - 0.05 - dir[0] * 0.07, ep[1] - 0.06, 0.05 * large], [0.03, 0.05, 0.042], corps, { m: 1, k: 0.03 }));
  F.push(ell(V(hanche, ep, 0.78), [0.075, 0.1, 0.112 * large], corps, { k: 0.05, rot: -penche }));
  F.push(cap([ep[0] - 0.005, ep[1] - 0.02, 0.105 * large], [ep[0], ep[1] + 0.02, 0], 0.042, 0.04, corps, { k: 0.05, m: 1 }));

  // Jambes
  if (pose === 'accroupi') {
    F.push(...[1, -1].flatMap((s) => {
      const H = [hanche[0], hanche[1], s * z0], G = [hanche[0] + 0.2, hanche[1] + 0.13, s * (z0 + 0.075)], C = [hanche[0] + 0.07, 0.04, s * (z0 + 0.05)];
      os.push({ nom: `cuisse${s}`, de: 'bassin', p: H, b: G, r: 0.05, cote: s }, { nom: `tibia${s}`, de: `cuisse${s}`, p: G, b: C, r: 0.03, cote: s }, { nom: `pied${s}`, de: `tibia${s}`, p: C, b: [C[0] + 0.1, 0.022, C[2] + s * 0.02], r: 0.03, cote: s });
      return [cap(H, G, 0.062, 0.043, corps, { k: 0.03 }), cap(G, C, 0.043, 0.028, corps, { k: 0.02 }), cap(C, [C[0] + 0.1, 0.022, C[2] + s * 0.02], 0.028, 0.02, peau, { k: 0.02 })];
    }));
  } else {
    const pas = pose === 'marche' ? 0.13 : 0.03, fl = velu * 0.045;
    [[1, pas], [-1, -pas]].forEach(([s, d]) => {
      const H = [hanche[0], hanche[1], s * z0], G = [d * 0.55 + 0.03 + fl, L * 0.53, s * z0 * 1.02], C = [d - (d < 0 ? 0.03 : 0), d < 0 ? 0.055 : 0.035, s * z0];
      membre(H, G, C, habit ? 0.048 : 0.062, 0.042, 0.026, corps); const bout = [C[0] + 0.095, 0.018, C[2] + s * 0.012];
      os.push({ nom: `cuisse${s}`, de: 'bassin', p: H, b: G, r: 0.05, cote: s }, { nom: `tibia${s}`, de: `cuisse${s}`, p: G, b: C, r: 0.032, cote: s }, { nom: `pied${s}`, de: `tibia${s}`, p: C, b: bout, r: 0.022, cote: s });
      pattes.push({ os: [`cuisse${s}`, `tibia${s}`, `pied${s}`], pts: [H, G, C, bout], ph: s > 0 ? 0 : 0.5, x0: s * 0.018, bas: 0.036 });
      F.push(ell([G[0] - 0.02 + (C[0] - G[0]) * 0.35, L * 0.36, s * z0], [0.036, 0.07, 0.034], corps, { k: 0.03 }));
      F.push(cap([C[0] - 0.02, C[1] - 0.012, C[2]], [C[0] + 0.095, 0.018, C[2] + s * 0.012], 0.026, 0.018, peau, { k: 0.02 }));
    });
  }

  // Bras
  const b = bras / 2, mains = {}, bouts = {};
  [1, -1].forEach((s) => {
    const E = [ep[0], ep[1] - 0.012, s * 0.125 * large], ec = habit ? 0.022 * s : 0;
    let co, ma;
    if (pose === 'accroupi') { co = [E[0] + 0.07, E[1] - b * 0.85, s * 0.15 * large]; ma = [E[0] + 0.24, E[1] - b * 1.25, s * 0.06]; }
    else if (s === 1 && main === 'lance') { co = [E[0] + 0.05, E[1] - b * 0.9, E[2] + 0.05]; ma = [E[0] + 0.16, E[1] - b * 0.45, E[2] + 0.08]; }
    else if (s === 1 && main) { co = [E[0] - 0.01, E[1] - b * 0.97, E[2] + 0.03]; ma = [E[0] + 0.15, E[1] - b * 1.35, E[2] + 0.02]; }
    else { const d = pose === 'marche' ? -s * 0.1 : 0.02; co = [E[0] + d * 0.6 - 0.01, E[1] - b * 0.98, E[2] + s * 0.02 + ec]; ma = [E[0] + d * 1.3 + 0.05, E[1] - b * 1.93, E[2] + s * 0.01 + ec * 1.6]; }
    membre(E, co, ma, 0.038, 0.028, 0.02, corps); bouts[s] = [E, co, ma];
    // Paume, quatre doigts à demi repliés et un pouce.
    const v = [ma[0] - co[0], ma[1] - co[1], ma[2] - co[2]], l = Math.hypot(...v), av = v.map((x) => x / l), tenu = main && s === 1, P = av.map((x, i) => ma[i] + x * 0.02);
    F.push(ell(P, [0.019, 0.024, 0.014], peau, { k: 0.012 }));
    for (let i = 0; i < 4; i++) { const d = (i - 1.5) * 0.0095, A = [P[0] + av[0] * 0.012 + d * (1 - Math.abs(av[0])), P[1] + av[1] * 0.014 + d * Math.abs(av[0]), P[2] + av[2] * 0.012], L2 = 0.026 - 0.003 * Math.abs(i - 1.3), B = [A[0] + av[0] * L2, A[1] + av[1] * L2, A[2] - s * 0.004], q = tenu ? [B[0] - av[0] * 0.012 + 0.012, B[1] + 0.012, B[2] - s * 0.018] : [B[0] + av[0] * 0.013, B[1] + av[1] * 0.017, B[2] - s * 0.011]; F.push(cap(A, B, 0.0062, 0.0056, peau, { k: 0.003 }), cap(B, q, 0.0056, 0.0046, peau, { k: 0.002 })); }
    F.push(cap([P[0] + 0.01, P[1] + 0.008, P[2] - s * 0.004], [P[0] + 0.03, P[1] - 0.014, P[2] - s * 0.012], 0.0075, 0.0055, peau, { k: 0.006 }));
    mains[s] = ma;
  });

  // Cou, puis la tête, sculptée à part pour la finesse du visage.
  const q = crane, cou = [ep[0] + dir[0] * 0.06 + 0.01, ep[1] + 0.058, 0], t = [cou[0] + 0.016 + penche * 0.08, cou[1] + 0.078, 0];
  F.push(cap([ep[0], ep[1], 0], cou, 0.044, 0.032, corps, { k: 0.04 }), cap(cou, [t[0] - 0.02, t[1] - 0.045, 0], 0.031, 0.029, corps, { k: 0.02 }));
  const geo = sculpter(F, { n: 165, motif: (c, x, y, z) => { const k = 1 + (velu ? 0.3 : 0.05) * bruit(x * 70, y * (velu ? 26 : 40), z * 70); return c.map((v) => v * k); } });
  // La peau cachée sous l'habit est retirée : elle ne risque plus de le traverser pendant la marche.
  if (habit && pose !== 'accroupi') {
    const P = geo.attributes.position, haut = V(hanche, ep, 0.45)[1], cache = (i) => { const y = P.getY(i); return y > hanche[1] - 0.09 && y < haut && Math.abs(P.getZ(i)) < 0.108 * large && Math.abs(P.getX(i) - hanche[0]) < 0.17; };
    geo.setIndex(Array.from(geo.index.array).filter((_, i, A) => { const k = i - i % 3; return !(cache(A[k]) && cache(A[k + 1]) && cache(A[k + 2])); }));
  }
  const chair = maille(geo, mat('#fff', { vertexColors: true, roughness: velu > 0.5 ? 0.9 : 0.62, det: velu > 0.5 ? [0.5, 9, 0.3] : [0.12, 6, 0.06] }));
  const taille = V(hanche, ep, 0.35);
  const S = squelette(chair, [{ nom: 'bassin', p: hanche, b: V(hanche, ep, 0.2), r: 0.075 }, { nom: 'tronc', de: 'bassin', p: taille, b: V(hanche, ep, 0.92), r: 0.085 },
    { nom: 'tete', de: 'tronc', p: [ep[0], ep[1] + 0.03, 0], b: [t[0], t[1] + 0.05, 0], r: 0.03 },
    ...[1, -1].flatMap((s) => { const [E, co, ma] = bouts[s], d = ma.map((v, i) => v + (v - co[i]) * 0.3); return [{ nom: `bras${s}`, de: 'tronc', p: E, b: co, r: 0.03, cote: s }, { nom: `avant${s}`, de: `bras${s}`, p: co, b: d, r: 0.022, cote: pose === 'accroupi' ? 0 : s }]; }), ...os], { doux: 0.035, pattes, foulee: 0.6, leve: 0.05 });
  const g = groupe(S.corps);
  const T3 = tete({ front, museau, peau, poil, velu, levres, cheveux: velu > 0.5 ? 1 : cheveux, barbe, iris }); T3.scale.setScalar(0.152 * q); T3.position.set(t[0] - 0.006, t[1] - 0.004, 0); T3.rotation.z = -0.02; S.lier('tete', T3);

  // Vêtement de peau : une seconde forme, posée par-dessus le corps, pour des bords nets.
  if (habit) {
    const H = pose === 'accroupi'
      ? [ell([hanche[0] - 0.005, hanche[1] + 0.03, 0], [0.095, 0.09, 0.118 * large], habit), cap([hanche[0], hanche[1] + 0.06, 0], V(hanche, ep, 0.7), 0.092, 0.092, habit, { k: 0.05 }), ell(V(hanche, ep, 0.78), [0.098, 0.12, 0.138 * large], habit, { k: 0.05, rot: -penche }), cap([ep[0], ep[1] - 0.01, 0.1 * large], [ep[0], ep[1] - 0.12, 0.07], 0.058, 0.07, habit, { m: 1, k: 0.04 })]
      : [cap([hanche[0], hanche[1] + 0.06, 0.012], [hanche[0] + 0.012, hanche[1] - 0.12, 0.055 * large], 0.095, 0.112, habit, { k: 0.03, m: 1 }), cap([hanche[0] + 0.02, hanche[1], 0.06 * large], [hanche[0] + 0.05, hanche[1] - 0.15, 0.064 * large], 0.08, 0.092, habit, { k: 0.03, m: 1 }), ell(V(hanche, ep, 0.5), [0.094, 0.14, 0.117 * large], habit, { k: 0.05 }), ell(V(hanche, ep, 0.76), [0.09, 0.095, 0.124 * large], habit, { k: 0.04 }), cap([ep[0] - 0.005, ep[1] - 0.02, 0.1 * large], [ep[0], ep[1] + 0.022, 0.03], 0.053, 0.05, habit, { k: 0.03 }), ell([ep[0] + 0.02, ep[1] + 0.055, -0.075], [0.2, 0.085, 0.085], habit, { creux: 1, k: 0.01 }), ell([hanche[0], hanche[1] - 0.235, 0], [0.3, 0.085, 0.3], habit, { creux: 1, k: 0.01 })];
    // Plis de la jupe, du bassin à l'ourlet.
    if (pose !== 'accroupi') for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * Math.PI + 0.2 * Math.sin(i * 5), c = Math.cos(a), d = Math.sin(a) * large, r = 0.012 + 0.004 * Math.sin(i * 3); H.splice(-2, 0, cap([hanche[0] + c * 0.082, hanche[1] + 0.05, d * 0.094], [hanche[0] + 0.014 + c * 0.122, hanche[1] - 0.17, d * 0.158], r * 0.6, r * 1.5, habit, { k: 0.022 })); }
    g.add(S.vetir(maille(sculpter(H, { n: 112, motif: (c, x, y, z) => { const k = 1 + 0.1 * bruit(x * 26, y * 26, z * 26); return c.map((v) => v * k); } }), mat('#fff', { vertexColors: true, roughness: 0.92, det: [0.4, 10, 0.14] })), 0.07, { cuisse: 0.05, bras: -0.05, avant: -0.2, tibia: -0.05 }));
  }
  g.scale.setScalar(h);
  g.mains = mains; g.tete = t; g.os = S; g.taille = h;
  // Met un objet dans la main (1 : celle du côté z > 0) ; il suit alors l'avant-bras.
  g.prendre = (s, ...x) => { x.forEach((o) => S.lier(`avant${s}`, o)); return g; };
  const angle = (a, c) => Math.atan2(c[0] - a[0], a[1] - c[1]), A0 = [1, -1].reduce((o, s) => { const [E, co, ma] = bouts[s]; o[s] = [angle(E, co), angle(co, ma)]; return o; }, {}), assis = pose === 'accroupi', porte = main === 'lance';
  // u : avancée du pas, w : part de marche, regard : [côté, haut], gestes : { 1: [épaule, avant-bras, écart, poids], … }, plie : flexion du dos.
  g.animer = (t, { u = 0, w = 0, regard = [0, 0], gestes = {}, plie = 0, bas = 0 } = {}) => {
    const c = Math.cos(u * TAU), souffle = Math.sin(t * 1.7), pd = Math.sin(t * 0.45) * (1 - w);
    if (!assis) S.pattes(u, w, S.hauteur(u, w) - 0.004 - bas, -bas * 0.35 + 0.006 * pd);
    S.os.bassin.rotation.y = 0.1 * c * w; S.tourner('tronc', 0.012 * pd, -0.24 * c * w + 0.03 * pd, -plie - 0.035 * w + 0.012 * souffle);
    S.tourner('tete', 0.015 * Math.sin(t * 0.6), 0.14 * c * w + regard[0], plie * 0.55 + 0.03 * w + regard[1] - 0.008 * souffle);
    [1, -1].forEach((s) => {
      let a = A0[s][0], b = A0[s][1];
      if (!assis && !(porte && s === 1)) { const v = -s * c; a = 0.02 + v * 0.42 * w + 0.015 * souffle; b = a + 0.16 + w * (0.22 + 0.2 * Math.max(0, v)); if (main && s === 1) { a = a * 0.4 - 0.05; b = 0.95 + 0.06 * v * w; } } else { a += 0.02 * souffle; b += 0.02 * souffle; }
      let e = 0.02 * s; if (gestes[s]) { const [x, y, z = 0, k = 1] = gestes[s]; a += (x - a) * k; b += (y - b) * k; e += (z * s - e) * k; }
      S.os[`bras${s}`].rotation.set(-e, 0, a - A0[s][0], 'XYZ'); S.os[`avant${s}`].rotation.z = b - A0[s][1] - (a - A0[s][0]);
    });
  };
  g.animer(0);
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
