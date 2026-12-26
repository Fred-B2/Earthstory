// Silhouettes d'hominines : une seule recette, des proportions différentes.
import { THREE, sculpter, cap, ell, mat, maille, groupe, bruit } from './kit.js';

const V = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function hominine({
  h = 2.6, jambe = 0.47, bras = 0.4, penche = 0.05, crane = 1, front = 0.5, museau = 0.3, large = 1,
  peau = '#8a5a3c', poil = '#3a2a20', velu = 0, habit = null, levres = '#6e3a2c', cheveux = 0.6, barbe = false,
  pose = 'marche', main = null,
} = {}) {
  const F = [], corps = velu ? poil : peau, L = jambe, z0 = 0.062 * large;
  let hanche = [0, L, 0];
  if (pose === 'accroupi') hanche = [-0.05, 0.17, 0];
  const dir = [Math.sin(penche), Math.cos(penche)], T = 0.31;
  const ep = [hanche[0] + dir[0] * T, hanche[1] + dir[1] * T, 0];
  const membre = (a, b, c, ra, rb, rc, col, col2 = col) => { F.push(cap(a, b, ra, rb, col, { k: 0.025 }), cap(b, c, rb, rc, col2, { k: 0.02 })); };

  // Tronc
  const vet = corps;
  F.push(ell([hanche[0], hanche[1] + 0.02, 0], [0.068, 0.075, 0.094 * large], vet, { k: 0.03 }));
  F.push(cap([hanche[0] + 0.005, hanche[1] + 0.05, 0], V(hanche, ep, 0.75), 0.07, 0.078, corps, { k: 0.05 }));
  F.push(ell(V(hanche, ep, 0.78), [0.075, 0.1, 0.112 * large], corps, { k: 0.05, rot: -penche }));
  F.push(cap([ep[0] - 0.005, ep[1] - 0.02, 0.105 * large], [ep[0], ep[1] + 0.02, 0], 0.042, 0.04, corps, { k: 0.05, m: 1 }));

  // Jambes
  if (pose === 'accroupi') {
    F.push(...[1, -1].flatMap((s) => {
      const H = [hanche[0], hanche[1], s * z0], G = [hanche[0] + 0.2, hanche[1] + 0.13, s * (z0 + 0.075)], C = [hanche[0] + 0.07, 0.04, s * (z0 + 0.05)];
      return [cap(H, G, 0.062, 0.043, corps, { k: 0.03 }), cap(G, C, 0.043, 0.028, corps, { k: 0.02 }), cap(C, [C[0] + 0.1, 0.022, C[2] + s * 0.02], 0.028, 0.02, peau, { k: 0.02 })];
    }));
  } else {
    const pas = pose === 'marche' ? 0.13 : 0.03, fl = velu * 0.045;
    [[1, pas], [-1, -pas]].forEach(([s, d]) => {
      const H = [hanche[0], hanche[1], s * z0], G = [d * 0.55 + 0.03 + fl, L * 0.53, s * z0 * 1.02], C = [d - (d < 0 ? 0.03 : 0), d < 0 ? 0.055 : 0.035, s * z0];
      membre(H, G, C, 0.062, 0.042, 0.026, corps);
      F.push(ell([G[0] - 0.02 + (C[0] - G[0]) * 0.35, L * 0.36, s * z0], [0.036, 0.07, 0.034], corps, { k: 0.03 }));
      F.push(cap([C[0] - 0.02, C[1] - 0.012, C[2]], [C[0] + 0.095, 0.018, C[2] + s * 0.012], 0.026, 0.018, peau, { k: 0.02 }));
    });
  }

  // Bras
  const b = bras / 2, mains = {};
  [1, -1].forEach((s) => {
    const E = [ep[0], ep[1] - 0.012, s * 0.125 * large], ec = habit ? 0.022 * s : 0;
    let co, ma;
    if (pose === 'accroupi') { co = [E[0] + 0.07, E[1] - b * 0.85, s * 0.15 * large]; ma = [E[0] + 0.24, E[1] - b * 1.25, s * 0.06]; }
    else if (s === 1 && main === 'lance') { co = [E[0] + 0.05, E[1] - b * 0.9, E[2] + 0.05]; ma = [E[0] + 0.16, E[1] - b * 0.45, E[2] + 0.08]; }
    else if (s === 1 && main) { co = [E[0] - 0.01, E[1] - b * 0.97, E[2] + 0.03]; ma = [E[0] + 0.15, E[1] - b * 1.35, E[2] + 0.02]; }
    else { const d = pose === 'marche' ? -s * 0.1 : 0.02; co = [E[0] + d * 0.6 - 0.01, E[1] - b * 0.98, E[2] + s * 0.02 + ec]; ma = [E[0] + d * 1.3 + 0.05, E[1] - b * 1.93, E[2] + s * 0.01 + ec * 1.6]; }
    membre(E, co, ma, 0.038, 0.028, 0.02, corps);
    // Paume, quatre doigts à demi repliés et un pouce.
    const v = [ma[0] - co[0], ma[1] - co[1], ma[2] - co[2]], l = Math.hypot(...v), av = v.map((x) => x / l), tenu = main && s === 1, P = av.map((x, i) => ma[i] + x * 0.02);
    F.push(ell(P, [0.019, 0.024, 0.014], peau, { k: 0.012 }));
    for (let i = 0; i < 4; i++) { const d = (i - 1.5) * 0.0095, A = [P[0] + av[0] * 0.012 + d * (1 - Math.abs(av[0])), P[1] + av[1] * 0.014 + d * Math.abs(av[0]), P[2] + av[2] * 0.012], L2 = 0.026 - 0.003 * Math.abs(i - 1.3), B = [A[0] + av[0] * L2, A[1] + av[1] * L2, A[2] - s * 0.004], q = tenu ? [B[0] - av[0] * 0.012 + 0.012, B[1] + 0.012, B[2] - s * 0.018] : [B[0] + av[0] * 0.013, B[1] + av[1] * 0.017, B[2] - s * 0.011]; F.push(cap(A, B, 0.0062, 0.0056, peau, { k: 0.003 }), cap(B, q, 0.0056, 0.0046, peau, { k: 0.002 })); }
    F.push(cap([P[0] + 0.01, P[1] + 0.008, P[2] - s * 0.004], [P[0] + 0.03, P[1] - 0.014, P[2] - s * 0.012], 0.0075, 0.0055, peau, { k: 0.006 }));
    mains[s] = ma;
  });

  // Tête. `museau` va de 0 (face plate, menton) à 1 (mâchoires projetées vers l'avant).
  const u = Math.min(1, museau), q = crane, cou = [ep[0] + dir[0] * 0.06 + 0.01, ep[1] + 0.058, 0], t = [cou[0] + 0.016 + penche * 0.08, cou[1] + 0.078, 0];
  const haut = (0.05 + 0.014 * (1 - u)) * q, long = (0.066 + 0.004 * u) * q, larg = 0.054 * q, yeux = t[1] - 0.004, fx = t[0] + 0.05;
  F.push(cap([ep[0], ep[1], 0], cou, 0.042, 0.033, corps, { k: 0.04 }));
  F.push(ell([t[0] - 0.006, t[1] + 0.012, 0], [long, haut, larg], velu > 0.5 ? poil : peau, { k: 0.02 }));
  F.push(ell([t[0] + 0.024, t[1] - 0.03, 0], [0.036, 0.046, 0.039], peau, { k: 0.018 }));
  if (front > 0.3) F.push(cap([fx + 0.005, yeux + 0.014, -0.022], [fx + 0.005, yeux + 0.014, 0.022], 0.006 + 0.008 * front, 0.006 + 0.008 * front, peau, { k: 0.012 }));
  F.push(cap([t[0] + 0.03, t[1] - 0.044, 0], [t[0] + 0.03 + 0.052 * u, t[1] - 0.05, 0], 0.028, 0.026, peau, { k: 0.016 }));
  if (u < 0.35) F.push(ell([fx - 0.002, t[1] - 0.066, 0], [0.014, 0.011, 0.015], peau, { k: 0.014 }), cap([fx + 0.004, t[1] - 0.045, -0.011], [fx + 0.004, t[1] - 0.045, 0.011], 0.0055, 0.0055, levres, { k: 0.007 }));
  F.push(cap([fx + 0.006, yeux - 0.002, 0], [fx + 0.012 + 0.006 * (1 - u) + 0.012 * u, yeux - 0.024, 0], 0.0055, 0.0095, peau, { k: 0.008 }));
  F.push(ell([t[0] - 0.004, t[1] - 0.014, larg * 0.97], [0.012, 0.018, 0.007], peau, { m: 1, k: 0.006 }));
  if (cheveux > 0) F.push(ell([t[0] - 0.016, t[1] + 0.022, 0], [long * 0.98, haut * 0.96, larg * 1.09], poil, { k: 0.005 }), cap([t[0] - 0.038, t[1], 0], [t[0] - 0.046, t[1] - 0.075 * cheveux, 0], 0.038, 0.034, poil, { k: 0.02 }));
  if (barbe) F.push(ell([t[0] + 0.03, t[1] - 0.07, 0], [0.031, 0.024, 0.034], poil, { k: 0.01 }), cap([t[0] + 0.012, t[1] - 0.02, larg * 0.86], [t[0] + 0.03, t[1] - 0.06, 0.024], 0.011, 0.013, poil, { m: 1, k: 0.01 }));

  const geo = sculpter(F, { n: 190, motif: (c, x, y, z) => { const k = 1 + (velu ? 0.3 : 0.07) * bruit(x * 70, y * (velu ? 26 : 60), z * 70); return c.map((v) => v * k); } });
  const g = groupe(maille(geo, mat('#fff', { vertexColors: true, roughness: 0.8 })));
  const oeil = mat('#0d0705', { roughness: 0.15 }), blanc = mat('#e6ddd2', { roughness: 0.4 });
  [1, -1].forEach((k) => { g.add(maille(BILLE(), velu > 0.5 ? oeil : blanc, { p: [fx + 0.0025, yeux, k * 0.0195], s: 0.0085 }), maille(BILLE(), oeil, { p: [fx + 0.0085, yeux, k * 0.0205], s: 0.0046 })); });

  // Vêtement de peau : une seconde forme, posée par-dessus le corps, pour des bords nets.
  if (habit) {
    const H = pose === 'accroupi'
      ? [ell([hanche[0] - 0.005, hanche[1] + 0.03, 0], [0.095, 0.09, 0.118 * large], habit), cap([hanche[0], hanche[1] + 0.06, 0], V(hanche, ep, 0.7), 0.092, 0.092, habit, { k: 0.05 }), ell(V(hanche, ep, 0.78), [0.098, 0.12, 0.138 * large], habit, { k: 0.05, rot: -penche }), cap([ep[0], ep[1] - 0.01, 0.1 * large], [ep[0], ep[1] - 0.12, 0.07], 0.058, 0.07, habit, { m: 1, k: 0.04 })]
      : [cap([hanche[0], hanche[1] + 0.06, 0.012], [hanche[0] + 0.012, hanche[1] - 0.12, 0.055 * large], 0.095, 0.112, habit, { k: 0.03, m: 1 }), cap([hanche[0] + 0.02, hanche[1], 0.06 * large], [hanche[0] + 0.05, hanche[1] - 0.15, 0.064 * large], 0.08, 0.092, habit, { k: 0.03, m: 1 }), ell(V(hanche, ep, 0.55), [0.09, 0.13, 0.108 * large], habit, { k: 0.05 }), ell(V(hanche, ep, 0.76), [0.09, 0.095, 0.124 * large], habit, { k: 0.04 }), cap([ep[0] - 0.005, ep[1] - 0.02, 0.1 * large], [ep[0], ep[1] + 0.022, 0.03], 0.053, 0.05, habit, { k: 0.03 }), ell([ep[0] + 0.02, ep[1] + 0.055, -0.075], [0.2, 0.085, 0.085], habit, { creux: 1, k: 0.01 }), ell([hanche[0], hanche[1] - 0.235, 0], [0.3, 0.085, 0.3], habit, { creux: 1, k: 0.01 })];
    g.add(maille(sculpter(H, { n: 90, motif: (c, x, y, z) => { const k = 1 + 0.16 * bruit(x * 26, y * 26, z * 26) + 0.12 * bruit(x * 90, y * 30, z * 90); return c.map((v) => v * k); } }), mat('#fff', { vertexColors: true, roughness: 0.95 })));
    if (pose !== 'accroupi') { const c = maille(new THREE.TorusGeometry(0.094, 0.007, 8, 40), mat('#4a2f1e'), { p: [hanche[0], hanche[1] + 0.075, 0], r: [Math.PI / 2, 0, 0], s: [1, 1.08 * large, 1] }); g.add(c); }
  }
  g.scale.setScalar(h);
  g.mains = mains; g.tete = t;
  return g;
}

const BILLE = () => new THREE.SphereGeometry(1, 14, 10);
