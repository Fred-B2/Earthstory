// Outils de maquettiste : bâtiments, bateaux, engins et figurines faits de volumes simples,
// réunis en un seul objet coloré pour rester légers à l'affichage.
import { detailler } from './matiere.js';
import { THREE, TAU, alea, mat, maille, groupe, sculpter, cap, ell, onduler, tache, creature } from './kit.js';

const M4 = THREE.Matrix4, V3 = THREE.Vector3;
const euler = (r) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...r));

const MATIERES = { lisse: 0, pierre: 1, brique: 2, tuile: 3, chaume: 4, bois: 5, sapin: 6, feuilles: 7, haie: 8 };
const fonce = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, vert = (c) => c.g > c.r * 1.3 && c.g > c.b * 1.2, brun = (c) => c.r > c.g * 1.25 && c.g > c.b * 1.1 && lum(c) < 0.3;

// Boîte aux arêtes légèrement abattues : elles accrochent la lumière.
function pave(w, h, d) {
  const e = Math.min(0.012, 0.16 * Math.min(w, h, d)); if (e < 0.0025) return new THREE.BoxGeometry(w, h, d);
  const P = [], N = [], X = [w / 2, h / 2, d / 2], f = (q, n) => { const u = [0, 1, 2].map((i) => q[1][i] - q[0][i]), v = [0, 1, 2].map((i) => q[2][i] - q[0][i]), k = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2]; (q.length === 4 ? (k > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) : k > 0 ? [0, 1, 2] : [0, 2, 1]).forEach((i) => { P.push(...q[i]); N.push(...n); }); };
  const pt = (axe, s, a, sa, b, sb) => { const p = [0, 0, 0]; p[axe] = s * X[axe]; p[a] = sa * (X[a] - e); p[b] = sb * (X[b] - e); return p; }, S = [1, -1], r = Math.SQRT1_2, t = 1 / Math.sqrt(3);
  for (let i = 0; i < 3; i++) { const a = (i + 1) % 3, b = (i + 2) % 3; for (const s of S) { const n = [0, 0, 0]; n[i] = s; f([pt(i, s, a, 1, b, 1), pt(i, s, a, -1, b, 1), pt(i, s, a, -1, b, -1), pt(i, s, a, 1, b, -1)], n); }
    for (const s of S) for (const q of S) { const n = [0, 0, 0]; n[i] = s * r; n[a] = q * r; f([pt(i, s, a, q, b, 1), pt(a, q, i, s, b, 1), pt(a, q, i, s, b, -1), pt(i, s, a, q, b, -1)], n); } }
  for (const x of S) for (const y of S) for (const z of S) f([pt(0, x, 1, y, 2, z), pt(1, y, 0, x, 2, z), pt(2, z, 0, x, 1, y)], [x * t, y * t, z * t]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
}

// `mur` et `toit` : matière des murs (pierre, brique) et des toits (tuile, chaume).
export function bati({ mur = 'lisse', toit = 'tuile' } = {}) {
  const P = [], N = [], C = [], U = [], I = [], pile = [new M4()], cones = mur !== 'lisse' || toit !== 'tuile'; let feuillu = false; const c = new THREE.Color(), v = new V3(), m3 = new THREE.Matrix3();
  const b = {
    // Ajoute une géométrie. `vif` évite la légère variation de teinte.
    geo(g, coul, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], vif = false, mt = 'lisse') {
      const e = Array.isArray(s) ? s : [s, s, s], m = new M4().compose(new V3(...p), euler(r), new V3(...e)).premultiply(pile[pile.length - 1]);
      const a = g.attributes.position, n = g.attributes.normal, k = vif ? 1 : alea(0.93, 1.06), q = g.attributes.color, uv = g.attributes.aU, z = m.elements, L = [0, 4, 8].map((i) => Math.hypot(z[i], z[i + 1], z[i + 2])); m3.getNormalMatrix(m); c.set(coul).multiplyScalar(k);
      const M = MATIERES[mt]; if (M === 6 || M === 7) feuillu = true; const gr = (k * 977) % 1, deb = P.length / 3;
      for (let t = 0; t < a.count; t++) {
        v.fromBufferAttribute(a, t); const x = v.x * L[0], y = v.y * L[1], w = v.z * L[2]; v.applyMatrix4(m); P.push(v.x, v.y, v.z);
        const nx = Math.abs(n.getX(t)), nz = Math.abs(n.getZ(t)), ny = Math.abs(n.getY(t)); v.fromBufferAttribute(n, t).applyMatrix3(m3).normalize(); N.push(v.x, v.y, v.z);
        if (q) C.push(q.getX(t), q.getY(t), q.getZ(t)); else C.push(c.r, c.g, c.b);
        if (uv) U.push(uv.getX(t), uv.getY(t), M, uv.getZ(t));
        else if (M === 5) { const D = g.long ?? 1; U.push(D === 1 ? x + w : D === 0 ? y + w : x + y, D === 1 ? y : D === 0 ? x : w, 5, gr); }
        else if (g.rond && ny < 0.98) { const R = g.rond * L[0]; U.push((g.attributes.uv ? g.attributes.uv.getX(t) : 0) * TAU * R, y, M, gr); }
        else U.push(ny > 0.9 ? x : nx > nz ? w : x, ny > 0.9 ? w : M === 3 || M === 4 ? y * 1.35 : y, ny > 0.9 && (M === 3 || M === 4) ? 0 : M, gr);
      }
      const inverse = m.determinant() < 0, ix = g.index, l = ix ? ix.count : a.count;
      for (let t = 0; t < l; t += 3) for (const j of inverse ? [0, 2, 1] : [0, 1, 2]) I.push(deb + (ix ? ix.getX(t + j) : t + j));
      return b;
    },
    // Dans tout ce qui suit, `p` est le centre de la base.
    boite([w, h, d], p, coul, r) {
      const g = pave(w, h, d).translate(0, h / 2, 0), x = pile[pile.length - 1].getMaxScaleOnAxis(); c.set(coul); let mt = 'lisse';
      if (brun(c)) { mt = 'bois'; g.long = h >= w && h >= d ? 1 : w >= d ? 0 : 2; } else if (vert(c) && mur !== 'lisse') mt = 'haie'; else if (mur !== 'lisse' && h * x > 0.13 && Math.max(w, d) * x > 0.16 && lum(c) > 0.09) mt = mur;
      return b.geo(g, coul, p, r, undefined, false, mt);
    },
    cyl(r1, r2, h, p, coul, o = {}) {
      const g = new THREE.CylinderGeometry(r2, r1, h, o.n || 32, 1, false, o.a || 0).translate(0, h / 2, 0), x = pile[pile.length - 1].getMaxScaleOnAxis(), R = Math.max(r1, r2) * x; c.set(coul); let mt = 'lisse';
      if (vert(c) && mur !== 'lisse') mt = 'haie'; else if (r2 < 0.002) { if (R > 0.09 && cones && !brun(c) || R > 0.09 && toit === 'chaume') { mt = toit; g.rond = r1 * 0.6; } }
      else if (brun(c)) mt = 'bois'; else if (mur !== 'lisse' && R > 0.09 && h * x > 0.13 && lum(c) > 0.09) { mt = mur; g.rond = r1; }
      return b.geo(g, coul, p, o.r, undefined, false, o.mat || mt);
    },
    cone: (r1, h, p, coul, o = {}) => b.cyl(r1, 0.001, h, p, coul, o),
    boule: (r, p, coul, s, n = 16) => b.geo(new THREE.SphereGeometry(r, Math.max(n, 14), Math.ceil(Math.max(n, 14) * 0.7)), coul, p, undefined, s),
    // Toit à deux pentes, faîte selon x. `croupe` raccourcit le faîte (toit à quatre pans).
    toit(w, h, d, p, coul, { croupe = 0, r } = {}) {
      const x = w / 2, z = d / 2, f = x - croupe, A = [-x, 0, z], B = [x, 0, z], D = [x, 0, -z], E = [-x, 0, -z], F = [-f, h, 0], G = [f, h, 0], g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([A, B, G, A, G, F, D, E, F, D, F, G, B, D, G, E, A, F, A, E, D, A, D, B].flat(), 3)); g.computeVertexNormals(); return b.geo(g, coul, p, r, undefined, false, toit);
    },
    // Mur percé. `trous` : [x, y, largeur, hauteur, forme] avec forme 'plein' (cintre), 'ogive', 'rond' ou 'droit'.
    mur(w, h, d, p, coul, trous = [], r) {
      const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map((q) => new THREE.Vector2(...q)));
      trous.forEach(([x, y, l, k, f = 'plein']) => { s.holes.push(baie(new THREE.Path(), x, y, l, k, f)); });
      return b.geo(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -d / 2), coul, p, r, undefined, false, mur);
    },
    // Panneau plat en forme de baie, pour les vitres et les portes.
    vitre: (x, y, l, k, f, z, coul, r) => b.geo(new THREE.ExtrudeGeometry(baie(new THREE.Shape(), 0, 0, l, k, f), { depth: 0.012, bevelEnabled: false, curveSegments: 7 }), coul, [x, y, z], r),
    // Change la matière des murs le temps de `f`.
    avec(matiere, f) { const a = mur; mur = matiere; f(b); mur = a; return b; },
    // Boule de feuillage.
    houppe(r, p, coul, s = [1, 1, 1], n = 110) { b.boule(r * 0.88, p, fonce(coul, 0.55), s, 14); return feuillage(b, p, s.map((q) => q * r), coul, { n, t: r * 0.24 }); },
    creneaux(w, d, p, coul, t = 0.07, pas = 0.14) {
      const bord = (l, f) => { const n = Math.max(2, Math.round(l / pas)); for (let i = 0; i < n; i++) f((i + 0.5) / n * l - l / 2); };
      bord(w, (x) => [d / 2 - t / 2, -d / 2 + t / 2].forEach((z) => b.boite([pas * 0.55, t * 1.2, t], [p[0] + x, p[1], p[2] + z], coul)));
      bord(d, (z) => [w / 2 - t / 2, -w / 2 + t / 2].forEach((x) => b.boite([t, t * 1.2, pas * 0.55], [p[0] + x, p[1], p[2] + z], coul)));
      return b;
    },
    couronne(r, p, coul, n = 12, t = 0.06) { for (let i = 0; i < n; i++) { const a = i / n * TAU; b.boite([t, t * 1.3, r * 3.4 / n], [p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r], coul, [0, -a, 0]); } return b; },
    // Barre d'un point à un autre.
    barre(a, z, e, coul, n = 5) { const A = new V3(...a), Z = new V3(...z), L = A.distanceTo(Z), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), Z.clone().sub(A).normalize()), u = new THREE.Euler().setFromQuaternion(q); return b.geo(new THREE.CylinderGeometry(e, e, L, Math.max(n, 7)), coul, A.add(Z).multiplyScalar(0.5).toArray(), [u.x, u.y, u.z], undefined, false, brun(c.set(coul)) ? 'bois' : 'lisse'); },
    // Tout ce que `f` construit est déplacé, tourné et mis à l'échelle ensemble.
    dans(p, r, s, f) { pile.push(new M4().compose(new V3(...p), euler(Array.isArray(r) ? r : [0, r, 0]), new V3(...(Array.isArray(s) ? s : [s, s, s]))).premultiply(pile[pile.length - 1])); f(b); pile.pop(); return b; },
    fini(o = {}) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(U, 4)); g.setIndex(I);
      const { det, ...reste } = o, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, ...(feuillu && { side: THREE.DoubleSide }), ...reste });
      return maille(g, detailler(m, det || [0.5 * Math.min(1, m.roughness * 1.2) * (m.metalness > 0.3 ? 0.3 : 1), 3, 0.12], true));
    },
  };
  return b;
}

function baie(s, x, y, l, h, f) {
  const a = l / 2;
  if (f === 'rond') { s.absarc(x, y + h / 2, a, 0, TAU, false); return s; }
  s.moveTo(x - a, y); s.lineTo(x + a, y);
  if (f === 'droit') { s.lineTo(x + a, y + h); s.lineTo(x - a, y + h); } else if (f === 'ogive') { const k = Math.max(0.01, h - l * 0.95); s.lineTo(x + a, y + k); s.quadraticCurveTo(x + a, y + k + l * 0.55, x, y + h); s.quadraticCurveTo(x - a, y + k + l * 0.55, x - a, y + k); } else { s.lineTo(x + a, y + h - a); s.absarc(x, y + h - a, a, 0, Math.PI, false); }
  s.lineTo(x - a, y); return s;
}

// Drapeau qui flotte. `bandes` : couleurs, verticales par défaut.
export function drapeau(bandes, { l = 0.7, h = 0.46, mat: hampe = 1.4, horizontal = false, dessin, r = 0.014 } = {}) {
  const c = document.createElement('canvas'); c.width = 192; c.height = 128; const x = c.getContext('2d');
  bandes.forEach((k, i) => { x.fillStyle = k; horizontal ? x.fillRect(0, i * 128 / bandes.length, 192, 128 / bandes.length + 1) : x.fillRect(i * 192 / bandes.length, 0, 192 / bandes.length + 1, 128); });
  dessin?.(x, 192, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }), u = onduler(m, { axe: 'z', selon: 'x', amp: 0.09, freq: 9 / l * 0.8, vit: 5, depuis: 0 });
  const g = groupe(maille(new THREE.PlaneGeometry(l, h, 24, 6).translate(l / 2, 0, 0), m, { p: [r, hampe - h / 2 - 0.03, 0] }), maille(new THREE.CylinderGeometry(r, r, hampe, 8).translate(0, hampe / 2, 0), mat('#5a4228')));
  g.userData.maj = u; return g;
}
export const BE = ['#16130f', '#f5c829', '#d8202e'], FR = ['#1f3f8f', '#f6f4ee', '#d3242f'];

// Le corps d'une figurine, sculpté une fois par posture. Les couleurs sont des repères
// (rouge : habit, vert : bas, bleu : peau, noir : cheveux) remplacés pour chaque personnage.
const corps = new Map();
function silhouette(robe, bras, tete) {
  const cle = `${robe}|${bras}|${tete}`; if (corps.has(cle)) return corps.get(cle);
  const A = '#f00', B = '#0f0', P = '#00f', H = '#000', F = [];
  if (robe) { F.push(cap([0, 0.56, 0], [0, 0.17, 0], 0.1, 0.155, B, { k: 0.04 }), ell([0, 0.09, 0], [0.175, 0.085, 0.18], B, { k: 0.05 })); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; F.push(cap([Math.cos(a) * 0.085, 0.5, Math.sin(a) * 0.09], [Math.cos(a) * 0.17, 0.05, Math.sin(a) * 0.175], 0.014, 0.034, B, { k: 0.025 })); } }
  else [[1, 0.03], [-1, -0.025]].forEach(([k, x]) => { const z = k * 0.058; F.push(cap([0, 0.47, z * 0.9], [x + 0.012, 0.27, z], 0.066, 0.047, B, { k: 0.03 }), cap([x + 0.012, 0.27, z], [x - 0.012, 0.09, z * 1.05], 0.046, 0.034, B, { k: 0.02 }), cap([x - 0.015, 0.05, z * 1.05], [x + 0.075, 0.032, z * 1.2], 0.038, 0.031, B, { k: 0.02 })); });
  F.push(cap([0, 0.43, 0], [0, 0.55, 0], 0.118, 0.092, A, { k: 0.03 }), ell([0, 0.62, 0], [0.09, 0.15, 0.115], A, { k: 0.04 }), ell([0.012, 0.735, 0], [0.088, 0.1, 0.128], A, { k: 0.05 }), cap([0, 0.795, -0.105], [0, 0.795, 0.105], 0.046, 0.046, A, { k: 0.05 }));
  const M = bras === 'leve' ? [[0.12, 1.12, 0.2], [0.04, 0.42, -0.21]] : bras === 'avant' ? [[0.32, 0.66, 0.12], [0.3, 0.6, -0.1]] : [[0.05, 0.42, 0.21], [0.04, 0.42, -0.21]];
  const C = bras === 'leve' ? [[0.08, 0.92, 0.25], [-0.03, 0.6, -0.205]] : bras === 'avant' ? [[0.1, 0.6, 0.17], [0.09, 0.58, -0.17]] : [[-0.03, 0.6, 0.205], [-0.03, 0.6, -0.205]];
  M.forEach((m, i) => { const z = i ? -1 : 1, q = C[i], w = m.map((x, j) => x + (q[j] - x) * 0.2); F.push(cap([0, 0.785, z * 0.125], q, 0.046, 0.036, A, { k: 0.03 }), cap(q, w, 0.036, 0.029, A, { k: 0.015 }), ell([m[0], m[1], m[2]], [0.03, 0.036, 0.024], P, { k: 0.012 })); });
  F.push(cap([0, 0.82, 0], [0.008, 0.89, 0], 0.036, 0.033, P, { k: 0.015 }), ell([0.008, 0.965, 0], [0.074, 0.083, 0.064], P, { k: 0.015 }), ell([0.034, 0.925, 0], [0.045, 0.045, 0.043], P, { k: 0.025 }), cap([0.076, 0.965, 0], [0.09, 0.94, 0], 0.007, 0.014, P, { k: 0.012 }), ell([0.012, 0.95, 0.063], [0.017, 0.024, 0.012], P, { k: 0.006, m: 1 }));
  F.push(ell([-0.014, 0.985, 0], [0.078, 0.078, 0.072], H, { k: 0.008 })); if (robe && tete) F.push(ell([-0.06, 0.93, 0], [0.045, 0.08, 0.06], H, { k: 0.03 }));
  const g = sculpter(F, { n: 50, motif: (c, x, y, z) => (Math.abs(Math.abs(z) - 0.026) < 0.011 && Math.abs(y - 0.966) < 0.008 && x > 0.06 ? [-1, 0, 0] : !robe && y < 0.1 && c[1] > 0.5 ? [-2, 0, 0] : Math.abs(y - 0.545) < 0.018 && Math.hypot(x, z) < 0.135 && Math.abs(z) < 0.12 ? [-3, 0, 0] : c) });
  corps.set(cle, g); return g;
}
const sombre = (c, k) => new THREE.Color(c).multiplyScalar(k);

export function figurine(b, { p = [0, 0, 0], ry = 0, h = 0.6, habit = '#8a3a2a', bas = '#4a3a30', peau = '#d9a27c', coiffe = null, coiffeC = '#5a4030', robe = false, bras = 'long', outil = null, outilC = '#6a4a30', penche = 0 }) {
  const main = bras === 'leve' ? [0.12, 1.12, 0.2] : bras === 'avant' ? [0.32, 0.66, 0.12] : [0.05, 0.42, 0.21];
  const s = silhouette(robe, bras, !coiffe), S = s.attributes.color, K = [habit, bas, peau, coiffe ? '#3a281c' : coiffeC].map((c) => new THREE.Color(c)), col = new Float32Array(S.count * 3), oeil = new THREE.Color('#17100c'), botte = new THREE.Color('#2b1e16'), cuir = sombre(habit, 0.42), c = new THREE.Color();
  for (let i = 0; i < S.count; i++) { const [r, v, u] = [S.getX(i), S.getY(i), S.getZ(i)]; if (r < 0) c.copy(r === -1 ? oeil : r === -2 ? botte : cuir); else { const n = Math.max(0, 1 - r - v - u); c.setRGB(0, 0, 0); [r, v, u, n].forEach((w, j) => { c.r += K[j].r * w; c.g += K[j].g * w; c.b += K[j].b * w; }); } col.set([c.r, c.g, c.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', s.attributes.position); g.setAttribute('normal', s.attributes.normal); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(s.index);
  b.dans(p, [0, ry, penche], h, () => {
    b.geo(g, '#fff');
    if (coiffe === 'casque') b.geo(new THREE.SphereGeometry(0.096, 22, 12, 0, TAU, 0, 1.75), coiffeC, [-0.004, 0.98, 0], undefined, [1, 0.98, 0.93]).geo(new THREE.TorusGeometry(0.095, 0.007, 6, 24), coiffeC, [-0.004, 0.965, 0], [Math.PI / 2, 0, 0], [1, 0.95, 1]);
    else if (coiffe === 'chapeau') b.geo(new THREE.LatheGeometry([[0, 0.1], [0.06, 0.1], [0.072, 0.09], [0.078, 0.012], [0.095, 0.004], [0.142, 0.012], [0.146, 0.006], [0.09, -0.006], [0, -0.006]].map((q) => new THREE.Vector2(...q)).reverse(), 24), coiffeC, [0, 1.0, 0]);
    else if (coiffe === 'bicorne') b.geo(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 20, 1, false, 0, Math.PI), coiffeC, [0, 1.0, 0], [Math.PI / 2, 0, Math.PI / 2]);
    else if (coiffe === 'bonnet') b.boule(0.09, [-0.012, 1.0, 0], coiffeC, [1, 0.8, 0.95], 16).cone(0.06, 0.12, [-0.04, 1.03, 0], coiffeC, { r: [0, 0, 0.6] });
    if (outil === 'pique') b.barre([main[0], 0, main[2]], [main[0], 1.75, main[2]], 0.013, outilC).cone(0.026, 0.16, [main[0], 1.72, main[2]], '#c8ccd0', { n: 4 });
    else if (outil === 'goedendag') b.barre([main[0], 0, main[2]], [main[0], 1.2, main[2]], 0.026, outilC, 8).cyl(0.045, 0.05, 0.14, [main[0], 1.1, main[2]], '#8f979c').cone(0.022, 0.16, [main[0], 1.23, main[2]], '#d4d8da', { n: 6 });
    else if (outil === 'fusil') b.barre([0.12, 0.45, 0.17], [0.05, 0.98, 0.156], 0.02, outilC).barre([0.05, 0.98, 0.156], [0.02, 1.3, 0.15], 0.011, '#4a4c50').barre([0.02, 1.28, 0.15], [0.0, 1.5, 0.147], 0.005, '#c8ccd0');
    else if (outil === 'pic') b.barre([main[0] - 0.2, main[1] - 0.15, main[2]], [main[0] + 0.12, main[1] + 0.25, main[2]], 0.02, outilC).barre([main[0] - 0.04, main[1] + 0.3, main[2]], [main[0] + 0.26, main[1] + 0.16, main[2]], 0.022, '#d8cdb8');
    else if (outil === 'bouclier') b.geo(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 16, 1, false, -0.8, 1.6), outilC, [-0.02, 0.62, 0], [0, Math.PI / 2, 0]).boule(0.05, [0.23, 0.62, 0], '#d8b040', [0.6, 1, 1], 10);
  });
  return b;
}

// Feuilles : de petits plans découpés par la carte graphique, tournés vers l'extérieur du houppier.
const tirage = (n) => { let g = (n * 7919 + 17) % 2147483647; return (a = 0, z = 1) => { g = (g * 16807) % 2147483647; return a + (z - a) * g / 2147483647; }; };
export function feuillage(b, p, r, c, { n = 80, t = 0.08 } = {}) {
  const d = tirage(Math.round(p[0] * 971 + p[2] * 613 + n + 5000)), P = [], N = [], C = [], U = [], I = [], k = new THREE.Color(c), v = new V3(), a = new V3(), e = new V3();
  for (let i = 0; i < n; i++) {
    const y = d(-0.75, 1), q = Math.sqrt(1 - y * y), f = d(0, TAU); v.set(q * Math.cos(f), y, q * Math.sin(f)); const m = d(0.82, 1.06), o = [p[0] + v.x * r[0] * m, p[1] + v.y * r[1] * m, p[2] + v.z * r[2] * m];
    a.set(d(-1, 1), d(-1, 1), d(-1, 1)).cross(v).normalize(); e.crossVectors(v, a).normalize().addScaledVector(v, d(-0.5, 0.7)).normalize();
    const s = t * d(0.7, 1.25), g = d(), l = (0.72 + 0.4 * (y + 0.75) / 1.75) * d(0.82, 1.18), z = P.length / 3;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, w]) => { P.push(o[0] + (a.x * x + e.x * w) * s, o[1] + (a.y * x + e.y * w) * s, o[2] + (a.z * x + e.z * w) * s); N.push(v.x, v.y, v.z); C.push(k.r * l, k.g * l, k.b * l * 0.9); U.push(x, w, g); }); I.push(z, z + 1, z + 2, z, z + 2, z + 3);
  }
  return b.geo(planche(P, N, C, U, I), c, undefined, undefined, undefined, true, 'feuilles');
}
function planche(P, N, C, U, I) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(U, 3)); g.setIndex(I); return g; }

// Arbres de maquette : un épicéa aux branches tombantes, un buisson touffu.
export function sapin(b, x, y, z, h, c = '#3f6048', neige) {
  const d = tirage(Math.round(x * 811 + z * 577 + h * 100 + 5000)), P = [], N = [], C = [], U = [], I = [], k = new THREE.Color(c), w = new THREE.Color(neige || c), q = new THREE.Color();
  b.cyl(h * 0.026, h * 0.003, h * 0.95, [x, y, z], '#5a4030', { n: 8 });
  for (let e = 0; e < 18; e++) { const v = e / 17, m = Math.round(11 - 5 * v), L = h * (0.25 * (1 - v) ** 0.9 + 0.055), hy = h * (0.16 + 0.86 * v);
    for (let i = 0; i < m; i++) { const a = (i + 0.5 * (e % 2)) / m * TAU + d(-0.2, 0.2), l = L * d(0.82, 1.12), s = l * (0.4 + 0.25 * v), ca = Math.cos(a), sa = Math.sin(a), o = P.length / 3, t = d(0.8, 1.15), y0 = hy + d(-0.01, 0.01) * h;
      [0, 0.5, 1].forEach((u, j) => { const r = l * u, yy = y0 - l * ((0.5 + 0.7 * v) * u - 0.12 * u * u), g = d(); [-1, 1].forEach((g2) => { P.push(x + ca * r - sa * s * g2, y + yy - s * 0.3, z + sa * r + ca * s * g2); N.push(ca * 0.6, 0.8, sa * 0.6); q.copy(k).lerp(w, neige ? 0.35 + 0.5 * (1 - u) : 0).multiplyScalar(t * (0.65 + 0.5 * u)); C.push(q.r, q.g, q.b); U.push(g2, u, 0.5); }); });
      I.push(o, o + 1, o + 3, o, o + 3, o + 2, o + 2, o + 3, o + 5, o + 2, o + 5, o + 4); } }
  return b.geo(planche(P, N, C, U, I), c, undefined, undefined, undefined, true, 'sapin');
}
export const buisson = (b, x, y, z, r, c = '#5f8a42') => { const k = fonce(c, 0.55); b.boule(r * 0.82, [x, y + r * 0.7, z], k, [1, 0.95, 1], 14); return feuillage(b, [x, y + r * 0.72, z], [r * 0.93, r * 0.9, r * 0.93], c, { n: r > 0.1 ? 110 : 45, t: r * (r > 0.1 ? 0.3 : 0.42) }); };

// Maison à pignon à gradins, façade tournée vers +z.
export function pignon(b, { p, ry = 0, w = 0.55, h = 0.9, d = 0.6, c = '#b5573c', toit = '#6a4038', pierre = '#e8d9b8', marches = 4, etages = 3, travees = 3, porte = '#4a3024' }) {
  b.avec('brique', () => b.dans(p, ry, 1, () => {
    b.boite([w, h, d], [0, 0, 0], c).toit(d, w * 0.72, w * 0.96, [0, h, 0], toit, { r: [0, Math.PI / 2, 0] });
    for (let i = 0; i < marches; i++) { const l = w * (1 - i / marches), y = h + i * w * 0.8 / marches; b.boite([l, w * 0.8 / marches + 0.002, 0.07], [0, y, d / 2 - 0.02], c); [1, -1].forEach((k) => b.boite([w / marches / 2 + 0.015, 0.025, 0.09], [k * (l / 2 - w / marches / 4), y + w * 0.8 / marches, d / 2 - 0.02], pierre)); }
    const e = h / etages;
    for (let j = 0; j < etages; j++) for (let i = 0; i < travees; i++) { const x = (i + 0.5) / travees * w - w / 2, l = w / travees * 0.55; if (!j && i === (travees >> 1)) b.vitre(x, 0, l * 1.15, e * 0.78, 'plein', d / 2, porte); else b.vitre(x, e * j + e * 0.24, l, e * 0.58, j ? 'droit' : 'droit', d / 2 - 0.002, pierre).vitre(x, e * j + e * 0.29, l * 0.72, e * 0.47, 'droit', d / 2 + 0.004, '#33404a'); }
    b.vitre(0, h + w * 0.14, w * 0.14, w * 0.24, 'plein', d / 2 + 0.016, '#33404a');
  }));
  return b;
}

// Un cheval, au pas ou cabré, qui regarde vers +x. Hauteur au garrot : environ 1.
export function cheval(c = '#8a5a3a', cri = '#2c1c14', { cabre = false } = {}) {
  const k = 0.05, F = [
    ell([0, 0.88, 0], [0.5, 0.24, 0.2], c), ell([-0.34, 0.92, 0], [0.24, 0.26, 0.21], c, { k: 0.1 }), ell([0.32, 0.92, 0], [0.22, 0.25, 0.19], c, { k: 0.1 }),
    cap([0.4, 1.0, 0], [0.7, 1.42, 0], 0.17, 0.09, c, { k: 0.1 }), cap([0.7, 1.44, 0], [0.98, 1.2, 0], 0.09, 0.055, c, { k: 0.05 }), ell([1.0, 1.18, 0], [0.06, 0.055, 0.052], c, { k: 0.03 }),
    cap([0.68, 1.5, 0.045], [0.67, 1.62, 0.055], 0.028, 0.01, c, { m: 1, k: 0.02 }), ell([0.79, 1.42, 0.066], [0.02, 0.018, 0.012], '#0a0706', { m: 1, k: 0.004 }),
    cap([0.3, 1.16, 0], [0.62, 1.55, 0], 0.045, 0.045, cri, { k: 0.03 }), cap([0.62, 1.55, 0], [0.74, 1.52, 0], 0.035, 0.02, cri, { k: 0.02 }),
    cap([-0.54, 1.0, 0], [-0.72, 0.72, 0], 0.06, 0.075, cri, { k: 0.04 }), cap([-0.72, 0.72, 0], [-0.74, 0.36, 0], 0.075, 0.03, cri, { k: 0.04 }),
  ];
  const jambe = (x, z, g, s, av) => { F.push(cap([x, 0.8, z], g, av ? 0.085 : 0.11, 0.05, c, { k }), cap(g, s, 0.045, 0.033, c, { k: 0.02 }), cap(s, [s[0] + 0.035, s[1] - 0.05, z], 0.042, 0.05, '#2a201a', { k: 0.01 })); };
  jambe(0.34, 0.11, cabre ? [0.62, 0.72, 0.11] : [0.5, 0.5, 0.11], cabre ? [0.58, 0.46, 0.11] : [0.44, 0.2, 0.11], 1); jambe(0.34, -0.11, cabre ? [0.6, 0.62, -0.11] : [0.34, 0.45, -0.11], cabre ? [0.5, 0.4, -0.11] : [0.3, 0.08, -0.11], 1);
  jambe(-0.36, 0.11, [-0.4, 0.46, 0.11], [-0.5, 0.08, 0.11]); jambe(-0.36, -0.11, [-0.28, 0.46, -0.11], [-0.32, 0.08, -0.11]);
  return creature(F, { n: 120, rug: 0.6, motif: tache(7, 0.14) });
}

// Peinture ou dessin sur un panneau.
export function toile(L, H, peindre, k = 256) { const c = document.createElement('canvas'); c.width = Math.round(L * k); c.height = Math.round(H * k); peindre(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// Grande roue à rayons.
export const roue = (b, r, p, c = '#6a4a30', e = 0.05, n = 8) => { b.geo(new THREE.TorusGeometry(r, e * 0.5, 8, 28), c, p); for (let i = 0; i < n; i++) { const a = i / n * TAU; b.barre(p, [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]], e * 0.28, c); } return b.geo(new THREE.CylinderGeometry(e, e, e * 2, 12), c, p, [Math.PI / 2, 0, 0]); };
export const canon = (b, p, ry, s = 1, c = '#4a5a50') => b.dans(p, ry, s, () => { roue(b, 0.16, [0, 0.16, 0.13], '#6a4a34'); roue(b, 0.16, [0, 0.16, -0.13], '#6a4a34'); b.barre([0, 0.16, -0.14], [0, 0.16, 0.14], 0.02, '#4a3024'); b.geo(new THREE.CylinderGeometry(0.045, 0.065, 0.62, 14), c, [0.12, 0.25, 0], [0, 0, -Math.PI / 2 + 0.12]); b.barre([0, 0.2, 0], [-0.5, 0.02, 0], 0.035, '#6a4a34'); });
