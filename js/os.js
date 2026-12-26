// Squelettes : donne des articulations aux formes sculptées, puis les fait marcher, respirer et regarder.
// Repère : l'animal regarde vers +x, y est la hauteur, z la largeur. Les angles tournent autour de z ; 0 = membre pendant.
import { THREE, TAU, lisse } from './kit.js';

const V3 = THREE.Vector3, borner = (v, a, b) => Math.min(b, Math.max(a, v));
const mel = (a, b, k) => a + (b - a) * k;
const pente = (a, b) => Math.atan2(b[0] - a[0], a[1] - b[1]), long = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// Poids de chaque sommet : l'os le plus proche, fondu avec ses voisins sur une bande de largeur `doux`.
function peser(geo, os, doux, cote = 3) {
  const P = geo.attributes.position, n = P.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4), D = new Float32Array(os.length);
  const L = os.map((o) => { const v = [0, 1, 2].map((i) => o.b[i] - o.p[i]); return [v, v[0] ** 2 + v[1] ** 2 + v[2] ** 2 || 1e-9]; });
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i); let m = 1e9;
    for (let j = 0; j < os.length; j++) {
      const o = os[j], [v, l2] = L[j], a = x - o.p[0], b = y - o.p[1], c = z - o.p[2], t = borner((a * v[0] + b * v[1] + c * v[2]) / l2, 0, 1);
      let d = Math.hypot(a - v[0] * t, b - v[1] * t, c - v[2] * t) - o.r; if (o.cote && z * o.cote < 0) d += -z * o.cote * cote;
      D[j] = d; if (d < m) m = d;
    }
    let s = 0;
    for (let k = 0; k < 4; k++) { let q = -1, w = 0; for (let j = 0; j < os.length; j++) { const e = 1 - (D[j] - m) / doux; if (e > w) { w = e; q = j; } } if (q < 0) break; D[q] = 1e9; w = w * w; I[i * 4 + k] = q; W[i * 4 + k] = w; s += w; }
    for (let k = 0; k < 4; k++) W[i * 4 + k] /= s;
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4));
}

// os : [{ nom, de (parent), p (articulation), b (bout), r (épaisseur), cote }], le premier est la racine.
// pattes : [{ os: ['cuisse', 'tibia', 'pied'] ou avec un canon en plus, pts: [hanche, genou, (jarret), cheville, bout], ph (décalage du pas) }]
export function squelette(m, os, { doux = 0.04, pattes = [], foulee = 0.6, appui = 0.62, leve = 0.08, balance = 0.012, tombe = 0.015 } = {}) {
  const B = {}, liste = os.map((o) => { const b = new THREE.Bone(), q = os.find((x) => x.nom === o.de); b.position.set(...o.p.map((v, i) => v - (q ? q.p[i] : 0))); b.name = o.nom; B[o.nom] = b; if (q) B[o.de].add(b); return b; });
  const S = { os: B, socles: Object.fromEntries(os.map((o) => [o.nom, o.p])) }; let sq = null;
  // Remplace un maillage par sa version articulée.
  S.vetir = (x, d = doux, ample) => {
    peser(x.geometry, ample ? os.map((o) => ({ ...o, r: o.r + (ample[o.nom.replace(/-?1$/, '')] || 0) })) : os, d, ample ? 0.8 : 3); const y = new THREE.SkinnedMesh(x.geometry, x.material);
    y.position.copy(x.position); y.quaternion.copy(x.quaternion); y.scale.copy(x.scale); y.castShadow = x.castShadow; y.receiveShadow = x.receiveShadow; y.frustumCulled = false; y.userData = x.userData; y.renderOrder = x.renderOrder;
    if (!sq) { y.add(liste[0]); y.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(y.matrixWorld).invert(); sq = new THREE.Skeleton(liste, liste.map((b) => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).invert())); }
    y.bind(sq, new THREE.Matrix4()); return y;
  };
  // Attache un objet (tête, outil) placé dans le repère du corps.
  S.lier = (nom, x) => { x.position.sub(new V3(...S.socles[nom])); B[nom].add(x); return x; };
  S.corps = S.vetir(m);
  const racine = liste[0], y0 = racine.position.y;
  const J = pattes.map((q) => {
    const P = q.pts, n = P.length, [h, g] = P, c = P[n - 2], b = P[n - 1], canon = n === 5 ? P[2] : null, a = canon || c;
    return { ...q, h, c, canon, l1: long(h, g), l2: long(g, a), l3: canon ? long(canon, c) : 0, a1: pente(h, g), a2: pente(g, a), a3: canon ? pente(canon, c) : 0, sens: q.sens ?? ((g[0] - (h[0] + (a[0] - h[0]) * ((h[1] - g[1]) / (h[1] - a[1] || 1e-6)))) >= 0 ? 1 : -1), pied: long(c, b), sol: q.sol ?? 0, x0: q.x0 ?? c[0], bas: q.bas ?? c[1] };
  });
  // Pose les pattes : u = avancée en foulées, w = part de marche (0 = immobile), haut = décalage du bassin.
  S.pattes = (u, w, dy = 0, dx = 0) => {
    racine.position.y = y0 + dy; racine.position.x = S.socles[os[0].nom][0] + dx;
    J.forEach((j) => {
      const p = (((u + j.ph) % 1) + 1) % 1, F = foulee * (j.foulee ?? 1), pas = p < appui ? 0.5 - p / appui : -0.5 + lisse(appui, 1, p), v = Math.max(0, (p - appui) / (1 - appui));
      let f = p < appui ? -0.75 * lisse(appui * 0.62, appui, p) * lisse(appui * 0.62, appui, p) : mel(-0.75, 0.22, lisse(0, 0.75, v)); if (p < 0.08) f = 0.22 * (1 - p / 0.08); f *= w * (j.deroule ?? 1);
      const cx = j.x0 + pas * F * appui * w + Math.max(0, -f) * j.pied * 0.18, cy = j.bas + (p >= appui ? leve * (j.leve ?? 1) * Math.sin(Math.PI * Math.min(1, v * 1.02)) * w : 0) + Math.sin(Math.max(0, -f)) * j.pied * 0.85;
      let ax = cx, ay = cy, a3 = 0; if (j.canon) { a3 = j.a3 + w * ((p >= appui ? (j.plie ?? -0.9) * Math.sin(Math.PI * Math.min(1, v * 1.1)) : 0) - 0.25 * pas); ax -= Math.sin(a3) * j.l3; ay += Math.cos(a3) * j.l3; }
      const X = ax - (j.h[0] + dx), Y = j.h[1] + dy - ay, d = borner(Math.hypot(X, Y), Math.abs(j.l1 - j.l2) + 1e-4, (j.l1 + j.l2) * 0.9995), base = Math.atan2(X, Y);
      const a1 = base + j.sens * Math.acos(borner((j.l1 ** 2 + d * d - j.l2 ** 2) / (2 * j.l1 * d), -1, 1)), a2 = base - j.sens * Math.acos(borner((j.l2 ** 2 + d * d - j.l1 ** 2) / (2 * j.l2 * d), -1, 1));
      const r1 = a1 - j.a1, r2 = a2 - j.a2, N = j.os; B[N[0]].rotation.z = r1 - racine.rotation.z; B[N[1]].rotation.z = r2 - r1; let r = r2; if (j.canon) { B[N[2]].rotation.z = a3 - j.a3 - r2; r = a3 - j.a3; } B[N[N.length - 1]].rotation.z = f - r;
    });
  };
  S.hauteur = (u, w) => -w * (tombe + balance * Math.cos(2 * TAU * u));
  // Tourne un os à partir de sa pose d'origine.
  S.tourner = (nom, x = 0, y = 0, z = 0) => { B[nom].rotation.set(x, y, z, 'YXZ'); };
  S.foulee = foulee;
  return S;
}

// Un trajet fermé que l'on parcourt avec des haltes. `haltes` : [[position de 0 à 1, durée en secondes], …]
export function trajet(points, { v = 0.4, haltes = [], elan = 0.7, depart = 0, derriere = 0 } = {}) {
  const c = new THREE.CatmullRomCurve3(points.map(([x, z]) => new V3(x, 0, z)), true, 'centripetal'); c.arcLengthDivisions = 300; const L = c.getLength(), H = [...haltes].sort((a, b) => a[0] - b[0]);
  const T = [], bornes = H.length ? H.map((h, i) => [h[0], h[1], (i + 1 < H.length ? H[i + 1][0] : H[0][0] + 1) - h[0]]) : [[0, 0, 1]]; let duree = 0;
  bornes.forEach(([a, pause, part]) => { const d = part * L, e = H.length ? Math.min(elan, d / v / 2) : 0; T.push({ a, pause, d, e, t0: duree, tm: d / v + e }); duree += pause + d / v + e; });
  const p = new V3(), q = new V3();
  const suivre = (t) => {
    const tours = Math.floor((t + depart) / duree); let k = (t + depart) - tours * duree, i = T.length - 1; while (i && T[i].t0 > k) i--; const s = T[i]; k -= s.t0;
    let d = 0, w = 0, halte = null; if (k < s.pause) halte = { i, k, duree: s.pause }; else { k -= s.pause; const e = s.e; if (!e) { d = v * k; w = 1; } else if (k < e) { d = v * k * k / (2 * e); w = k / e; } else if (k < s.tm - e) { d = v * (k - e / 2); w = 1; } else { const r = Math.max(0, s.tm - k); d = s.d - v * r * r / (2 * e); w = r / e; } }
    const u = (((s.a + (d - derriere) / L) % 1) + 1) % 1; c.getPointAt(u, p); c.getTangentAt(u, q);
    let avant = 0; for (let j = 0; j < i; j++) avant += T[j].d; return { x: p.x, z: p.z, cap: Math.atan2(-q.z, q.x), d: tours * L + avant + d - derriere, w, halte, pos: u * L };
  };
  suivre.a = (d) => { c.getTangentAt((((d / L) % 1) + 1) % 1, q); return Math.atan2(-q.z, q.x); };
  return suivre;
}

// Fait avancer un animal le long d'un trajet fermé ; `plus` anime le reste du corps (dos, cou, queue).
// `virage` : ce que le trajet tourne devant l'animal, pour courber le corps.
export function cheminer(g, S, sol, points, { avance = 0.5, ...o } = {}, plus) {
  const suivre = trajet(points, o), k = g.scale.x, e = 0.14;
  return (t) => {
    const p = suivre(t), q = suivre.a(p.pos + avance), u = p.d / (S.foulee * k); let v = q - p.cap; v = Math.atan2(Math.sin(v), Math.cos(v));
    g.position.set(p.x, (sol(p.x, p.z) * 2 + sol(p.x + e, p.z) + sol(p.x - e, p.z) + sol(p.x, p.z + e) + sol(p.x, p.z - e)) / 6, p.z); g.rotation.y = p.cap;
    S.pattes(u, p.w, S.hauteur(u, p.w)); plus?.({ t, u, w: p.w, virage: v, halte: p.halte });
  };
}
