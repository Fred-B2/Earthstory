// Outils de maquettiste : bâtiments, bateaux, engins et figurines faits de volumes simples,
// réunis en un seul objet coloré pour rester légers à l'affichage.
import { detailler, greffer, TEMPS } from './matiere.js';
import { squelette } from './os.js';
import { THREE, TAU, alea, mat, maille, groupe, sculpter, cap, ell, onduler, tache, creature, lisse, bouffees } from './kit.js';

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
  const P = [], N = [], C = [], U = [], I = [], pile = [new M4()], cones = mur !== 'lisse' || toit !== 'tuile'; const FI = [], SEG = []; let feuillu = false, membre = null; const c = new THREE.Color(), v = new V3(), m3 = new THREE.Matrix3();
  const b = {
    // Ajoute une géométrie. `vif` évite la légère variation de teinte.
    geo(g, coul, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], vif = false, mt = 'lisse') {
      const e = Array.isArray(s) ? s : [s, s, s], m = new M4().compose(new V3(...p), euler(r), new V3(...e)).premultiply(pile[pile.length - 1]);
      const a = g.attributes.position, n = g.attributes.normal, k = vif ? 1 : alea(0.93, 1.06), q = g.attributes.color, uv = g.attributes.aU, z = m.elements, L = [0, 4, 8].map((i) => Math.hypot(z[i], z[i + 1], z[i + 2])); m3.getNormalMatrix(m); c.set(coul).multiplyScalar(k);
      const M = MATIERES[mt]; if (M === 6 || M === 7) feuillu = true; const gr = (k * 977) % 1, deb = P.length / 3; if (membre) SEG.push([deb, a.count, membre]);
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
    // Ce que `f` construit suit un membre de la figurine en cours : 'corps', 'tete', 'droit' ou 'gauche'.
    membre(m, f) { const a = membre; membre = { n: FI.length - 1, m }; f(b); membre = a; return b; },
    figure(o) { const m = pile[pile.length - 1], e = m.elements, h = Math.hypot(e[4], e[5], e[6]); FI.push({ x0: e[12], y0: e[13], z0: e[14], h, ry: Math.atan2(-e[2], e[0]), ph: (FI.length * 0.618 + 0.13) % 1, ...o }); return b; },
    fini(o = {}) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(U, 4)); g.setIndex(I);
      if (FI.length) { const A = new Float32Array(P.length).map((_, i) => (i % 3 ? 0 : -1)); SEG.forEach(([d, n, q]) => { const w = typeof q.m === 'string' ? MEMBRES[q.m] : -1; for (let i = 0, j = d * 3; i < n; i++, j += 3) { A[j] = q.n; A[j + 1] = w < 0 ? q.m[i * 2] : w; A[j + 2] = w < 0 ? q.m[i * 2 + 1] : 1; } }); g.setAttribute('aF', new THREE.BufferAttribute(A, 3)); }
      const { det, ...reste } = o, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, ...(feuillu && { side: THREE.DoubleSide }), ...reste });
      detailler(m, det || [0.5 * Math.min(1, m.roughness * 1.2) * (m.metalness > 0.3 ? 0.3 : 1), 3, 0.12], true); return FI.length ? animer(g, m, FI) : maille(g, m);
    },
  };
  return b;
}

// Les figurines réunies dans une maquette restent articulées : chacune a sa ligne dans une petite
// texture (position, pas, gestes), et la carte graphique plie jambes, bras, dos et tête.
const MEMBRES = { corps: 0, droit: 3, gauche: 4, tete: 5 };
export const PAS = 0.78; // longueur d'une foulée, en tailles de figurine
const VIE = `attribute vec3 aF; uniform highp sampler2D uFo; uniform float uT;
vec4 foL(int i) { return texelFetch(uFo, ivec2(i, int(aF.x + .5)), 0); }
void foR(inout vec2 v, float a) { float c = cos(a), s = sin(a); v = vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
void foule(inout vec3 P, inout vec3 N) {
  if (aF.x < -.5) return;
  vec4 A = foL(0), B = foL(1), D = foL(2), M = foL(3), G = foL(4), E = foL(5);
  vec3 l = P - A.xyz, n = N; l.xz = mat2(B.x, B.y, -B.y, B.x) * l.xz; n.xz = mat2(B.x, B.y, -B.y, B.x) * n.xz; l /= A.w;
  float m = aF.y, k = aF.z, p = M.y * 6.28318 + (m > 1.5 && m < 2.5 ? 3.14159 : 0.), t = uT + B.z * 40.;
  if (m > .5 && m < 2.5) {
    float g = smoothstep(.32, .22, l.y), q = -(.95 * max(0., cos(p + .35)) * M.x + 1.9 * E.x) * g; l.y -= .27; foR(l.xy, q); l.y += .27; foR(n.xy, q);
    float a = (.46 * sin(p) * M.x + .95 * E.x) * k; l.y -= .47; foR(l.xy, a); l.y += .47; foR(n.xy, a);
  } else if (m > 5.5) l.x += k * (.075 * M.x * sin(p) * clamp(l.z * 9., -1., 1.) + .012 * G.z * sin(t * .9));
  else {
    if (m > 2.5 && m < 4.5) { float dr = m < 3.5 ? 1. : -1., a = ((dr > 0. ? M.z : M.w) - dr * .5 * sin(p) * M.x * (dr > 0. ? B.w : 1.) + G.z * .05 * sin(t * .8 + dr)) * k; l.y -= .785; foR(l.xy, a); l.y += .785; foR(n.xy, a); }
    if (m > 4.5) { float a = -(G.x + G.z * .55 * sin(t * .31) * sin(t * .83)) * k; foR(l.xz, a); foR(n.xz, a); }
    float h = m > 2.5 ? 1. : smoothstep(.38, .62, l.y), z = -(G.y + .05 * M.x) + G.z * .018 * sin(t * .7), x = G.z * .02 * sin(t * .53 + 1.), y = .1 * M.x * sin(p) + G.z * .07 * sin(t * .41);
    l.y -= .45; foR(l.xy, z * h); foR(l.yz, x * h); foR(l.xz, y * h); l.y += .45; foR(n.xy, z * h); foR(n.yz, x * h); foR(n.xz, y * h); l.y += h * .004 * G.z * sin(t * 1.9);
  }
  l.y += -M.x * .02 * (1. - cos(2. * p)) - .17 * E.x;
  float c = B.x * cos(D.w) - B.y * sin(D.w), s = B.y * cos(D.w) + B.x * sin(D.w);
  l.xz = mat2(c, -s, s, c) * l.xz; n.xz = mat2(c, -s, s, c) * n.xz; P = A.xyz + D.xyz + l * A.w * E.y; N = n;
}
`;
function animer(g, m, FI) {
  const L = 6, d = new Float32Array(FI.length * L * 4), t = new THREE.DataTexture(d, L, FI.length, THREE.RGBAFormat, THREE.FloatType), u = { value: t };
  const ecrire = () => { FI.forEach((f, i) => d.set([f.x0, f.y0, f.z0, f.h, Math.cos(f.ry), Math.sin(f.ry), f.ph, f.balance, f.x - f.x0, f.y - f.y0, f.z - f.z0, f.cap - f.ry, f.w, f.u % 1, f.droit, f.gauche, f.tete, f.penche, f.vie, 0, f.plie, f.e, 0, 0], i * L * 4)); t.needsUpdate = true; };
  FI.forEach((f) => { f.vie ??= 1; f.balance ??= 1; Object.assign(f, { x: f.x0, y: f.y0, z: f.z0, cap: f.ry, w: 0, u: f.ph, droit: 0, gauche: 0, tete: 0, penche: 0, plie: 0, e: 1 }); }); ecrire();
  const lien = (s) => { s.uniforms.uFo = u; s.uniforms.uT = TEMPS; };
  greffer(m, 'foule', (s) => { lien(s); s.vertexShader = VIE + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 foP = position; foule(foP, objectNormal);').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = foP;'); });
  const o = new THREE.MeshDepthMaterial(); greffer(o, 'foule', (s) => { lien(s); s.vertexShader = VIE + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 n = vec3(0., 1., 0.); foule(transformed, n); }'); });
  const x = maille(g, m); x.customDepthMaterial = o; x.frustumCulled = false; x.userData.gens = FI; x.userData.ecrire = ecrire; return x;
}
// Anime les figurines d'une maquette. `fait(f, i, t)` change la position (x, y, z, cap), la marche (w, u),
// les bras (droit, gauche), le dos (penche), les genoux (plie), la tête et la taille (e) de chacune.
export const foule = (m, fait) => (t) => { m.userData.gens.forEach((f, i) => fait(f, i, t)); m.userData.ecrire(); };
// Fait marcher une figurine jusqu'au point (x, z) : d = distance parcourue, w = part de marche.
export function aller(f, sol, x, z, cap, d, w = 1) { f.x = x; f.z = z; f.y = typeof sol === 'function' ? sol(x, z) : sol; f.cap = cap; f.w = w; f.u = 1000 + f.ph * 0.15 + d / (PAS * f.h); }

// Va-et-vient sans fin de A vers B : la figurine apparaît au départ et s'efface à l'arrivée.
export function passage(f, sol, A, B, v, depart, t) { const x = B[0] - A[0], z = B[1] - A[1], L = Math.hypot(x, z), d = (v * (t + depart)) % L, k = d / L; aller(f, sol, A[0] + x * k, A[1] + z * k, Math.atan2(-z, x), v * t); f.e = lisse(0, 0.07, k) * (1 - lisse(0.93, 1, k)); }
// Avance une seule fois de A à B entre les instants t0 et t1, puis s'arrête.
export function avancer(f, sol, A, B, t0, t1, t) { const k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), a = 0.12, L = Math.hypot(B[0] - A[0], B[1] - A[1]), q = (k < a ? k * k / (2 * a) : k > 1 - a ? 1 - a - (1 - k) ** 2 / (2 * a) : k - a / 2) / (1 - a), w = Math.min(1, k / a, (1 - k) / a); aller(f, sol, A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q, L > 0.01 ? Math.atan2(A[1] - B[1], B[0] - A[0]) : f.ry, L * q, Math.max(0, w)); return k; }
// Coups de feu : un petit nuage qui sort d'un seul côté, gonfle et se dissipe. tirs : [{ p, d: [x, z], dep, per, r }]
export function salves(tirs, c = '#efeae0', n = 9) {
  const x = bouffees(tirs.length * n, mat(c, { roughness: 1 }), (o) => { o.scale.setScalar(0.001); });
  x.userData.maj = (t) => x.placer((o, i) => { const q = tirs[Math.floor(i / n)], j = i % n, k = (t < q.dep ? 9 : (t - q.dep) % q.per) / (q.vie || 2.4), a = j * 2.4, e = 1 - Math.exp(-k * 7), s = (0.35 + 0.65 * j / n) * e; if (k >= 1) { o.scale.setScalar(0.0001); return; } o.position.set(q.p[0] + q.d[0] * s * q.r * 3 + Math.cos(a) * q.r * 0.3 * e, q.p[1] + q.r * (0.25 * Math.sin(a) * e + 0.9 * k * k), q.p[2] + q.d[1] * s * q.r * 3 + Math.sin(a) * q.r * 0.3 * e); o.scale.setScalar(q.r * (0.2 + 0.9 * e + 0.6 * k) * (1 - lisse(0.35, 1, k)) + 0.0001); });
  return x;
}
export const recul = (t, { dep, per }) => { const k = t < dep ? 9 : (t - dep) % per; return k < 1.6 ? Math.min(1, k * 14) * (1 - lisse(0.25, 1.6, k)) : 0; };
// Coupe un objet au-delà d'une limite mobile : construction qui s'élève, train qui sort du décor.
export function couper(x, test, cle) { const u = { value: 0 }; (Array.isArray(x) ? x : [x]).forEach((q) => greffer(q.material, `coupe${cle}`, (s) => { s.uniforms.uCo = u; s.vertexShader = 'varying vec3 vCo;\n' + s.vertexShader.replace('#include <project_vertex>', 'vCo = transformed;\n#include <project_vertex>'); s.fragmentShader = 'varying vec3 vCo; uniform float uCo;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif (${test}) discard;`); })); return u; }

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
function silhouette(robe, bras, tete, fin = 50) {
  const cle = `${robe}|${bras}|${tete}|${fin}`; if (corps.has(cle)) return corps.get(cle);
  const A = '#f00', B = '#0f0', P = '#00f', H = '#000', F = [];
  if (robe) { F.push(cap([0, 0.56, 0], [0, 0.17, 0], 0.1, 0.155, B, { k: 0.04 }), ell([0, 0.09, 0], [0.175, 0.085, 0.18], B, { k: 0.05 })); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; F.push(cap([Math.cos(a) * 0.085, 0.5, Math.sin(a) * 0.09], [Math.cos(a) * 0.17, 0.05, Math.sin(a) * 0.175], 0.014, 0.034, B, { k: 0.025 })); } }
  else [[1, 0.03], [-1, -0.025]].forEach(([k, x]) => { const z = k * 0.058; F.push(cap([0, 0.47, z * 0.9], [x + 0.012, 0.27, z], 0.066, 0.047, B, { k: 0.03 }), cap([x + 0.012, 0.27, z], [x - 0.012, 0.09, z * 1.05], 0.046, 0.034, B, { k: 0.02 }), cap([x - 0.015, 0.05, z * 1.05], [x + 0.075, 0.032, z * 1.2], 0.038, 0.031, B, { k: 0.02 })); });
  F.push(cap([0, 0.43, 0], [0, 0.55, 0], 0.118, 0.092, A, { k: 0.03 }), ell([0, 0.62, 0], [0.09, 0.15, 0.115], A, { k: 0.04 }), ell([0.012, 0.735, 0], [0.088, 0.1, 0.128], A, { k: 0.05 }), cap([0, 0.795, -0.105], [0, 0.795, 0.105], 0.046, 0.046, A, { k: 0.05 }));
  const M = bras === 'oreille' ? [[0.045, 0.93, 0.112], [0.04, 0.42, -0.21]] : bras === 'leve' ? [[0.12, 1.12, 0.2], [0.04, 0.42, -0.21]] : bras === 'avant' ? [[0.32, 0.66, 0.12], [0.3, 0.6, -0.1]] : [[0.05, 0.42, 0.21], [0.04, 0.42, -0.21]];
  const C = bras === 'oreille' ? [[0.13, 0.665, 0.215], [-0.03, 0.6, -0.205]] : bras === 'leve' ? [[0.08, 0.92, 0.25], [-0.03, 0.6, -0.205]] : bras === 'avant' ? [[0.1, 0.6, 0.17], [0.09, 0.58, -0.17]] : [[-0.03, 0.6, 0.205], [-0.03, 0.6, -0.205]];
  M.forEach((m, i) => { const z = i ? -1 : 1, q = C[i], w = m.map((x, j) => x + (q[j] - x) * 0.2); F.push(cap([0, 0.785, z * 0.125], q, 0.046, 0.036, A, { k: 0.03 }), cap(q, w, 0.036, 0.029, A, { k: 0.015 }), ell([m[0], m[1], m[2]], [0.03, 0.036, 0.024], P, { k: 0.012 })); });
  F.push(cap([0, 0.82, 0], [0.008, 0.89, 0], 0.036, 0.033, P, { k: 0.015 }), ell([0.008, 0.965, 0], [0.074, 0.083, 0.064], P, { k: 0.015 }), ell([0.034, 0.925, 0], [0.045, 0.045, 0.043], P, { k: 0.025 }), cap([0.076, 0.965, 0], [0.09, 0.94, 0], 0.007, 0.014, P, { k: 0.012 }), ell([0.012, 0.95, 0.063], [0.017, 0.024, 0.012], P, { k: 0.006, m: 1 }));
  F.push(ell([-0.014, 0.985, 0], [0.078, 0.078, 0.072], H, { k: 0.008 })); if (robe && tete) F.push(ell([-0.06, 0.93, 0], [0.045, 0.08, 0.06], H, { k: 0.03 }));
  const g = sculpter(F, { n: fin, motif: (c, x, y, z) => (Math.abs(Math.abs(z) - 0.026) < 0.011 && Math.abs(y - 0.966) < 0.008 && x > 0.06 ? [-1, 0, 0] : !robe && y < 0.1 && c[1] > 0.5 ? [-2, 0, 0] : Math.abs(y - 0.545) < 0.018 && Math.hypot(x, z) < 0.135 && Math.abs(z) < 0.12 ? [-3, 0, 0] : c) });
  const Q = g.attributes.position, Z = new Float32Array(Q.count * 2), a = new V3(), q = new V3(), e = new V3(), se = (x, y) => { q.copy(y).sub(x); const t = Math.min(1, Math.max(0, e.copy(a).sub(x).dot(q) / q.lengthSq())); return e.copy(x).addScaledVector(q, t).distanceTo(a); }, ligne = M.map((m, i) => [new V3(0, 0.785, i ? -0.125 : 0.125), new V3(...C[i]), new V3(...m)]);
  for (let i = 0; i < Q.count; i++) {
    a.fromBufferAttribute(Q, i); let p = 0, k = 1; if (a.y > 0.84 && Math.abs(a.z) < 0.09) { p = 5; k = lisse(0.84, 0.9, a.y); }
    const j = a.z < 0 ? 1 : 0, [x, y, z] = ligne[j], D = Math.min(se(x, y), se(y, z)), w = (1 - lisse(0.046, 0.07, D)) * lisse(0.02, 0.09, a.distanceTo(x)); if (w > 0.02 && a.y > 0.3) { p = 3 + j; k = w; }
    else if (robe && a.y < 0.56) { p = 6; k = 1 - lisse(0.02, 0.56, a.y); } else if (!robe && a.y < 0.5) { p = 1 + j; k = 1 - lisse(0.4, 0.5, a.y); }
    Z[i * 2] = p; Z[i * 2 + 1] = k;
  }
  g.userData.membres = Z; corps.set(cle, g); return g;
}
const sombre = (c, k) => new THREE.Color(c).multiplyScalar(k);

export function figurine(b, { p = [0, 0, 0], ry = 0, h = 0.6, habit = '#8a3a2a', bas = '#4a3a30', peau = '#d9a27c', coiffe = null, coiffeC = '#5a4030', robe = false, bras = 'long', outil = null, outilC = '#6a4a30', penche = 0, vie = 1, fige = false, plus }) {
  const main = bras === 'leve' ? [0.12, 1.12, 0.2] : bras === 'avant' ? [0.32, 0.66, 0.12] : [0.05, 0.42, 0.21];
  const s = silhouette(robe, bras, !coiffe, fige && h < 0.12 ? 18 : h < 0.3 ? 36 : 46), S = s.attributes.color, K = [habit, bas, peau, coiffe ? '#3a281c' : coiffeC].map((c) => new THREE.Color(c)), col = new Float32Array(S.count * 3), oeil = new THREE.Color('#17100c'), botte = new THREE.Color('#2b1e16'), cuir = sombre(habit, 0.42), c = new THREE.Color();
  for (let i = 0; i < S.count; i++) { const [r, v, u] = [S.getX(i), S.getY(i), S.getZ(i)]; if (r < 0) c.copy(r === -1 ? oeil : r === -2 ? botte : cuir); else { const n = Math.max(0, 1 - r - v - u); c.setRGB(0, 0, 0); [r, v, u, n].forEach((w, j) => { c.r += K[j].r * w; c.g += K[j].g * w; c.b += K[j].b * w; }); } col.set([c.r, c.g, c.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', s.attributes.position); g.setAttribute('normal', s.attributes.normal); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(s.index);
  b.dans(p, [0, ry, penche], h, () => {
    const pour = fige ? (m, f) => f() : b.membre; if (!fige) b.figure({ vie, balance: outil ? 0.12 : 1 });
    pour(s.userData.membres, () => b.geo(g, '#fff'));
    pour('tete', () => {
    if (coiffe === 'casque') b.geo(new THREE.SphereGeometry(0.096, 22, 12, 0, TAU, 0, 1.75), coiffeC, [-0.004, 0.98, 0], undefined, [1, 0.98, 0.93]).geo(new THREE.TorusGeometry(0.095, 0.007, 6, 24), coiffeC, [-0.004, 0.965, 0], [Math.PI / 2, 0, 0], [1, 0.95, 1]);
    else if (coiffe === 'chapeau') b.geo(new THREE.LatheGeometry([[0, 0.1], [0.06, 0.1], [0.072, 0.09], [0.078, 0.012], [0.095, 0.004], [0.142, 0.012], [0.146, 0.006], [0.09, -0.006], [0, -0.006]].map((q) => new THREE.Vector2(...q)).reverse(), 24), coiffeC, [0, 1.0, 0]);
    else if (coiffe === 'bicorne') b.geo(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 20, 1, false, 0, Math.PI), coiffeC, [0, 1.0, 0], [Math.PI / 2, 0, Math.PI / 2]);
    else if (coiffe === 'bonnet') b.boule(0.09, [-0.012, 1.0, 0], coiffeC, [1, 0.8, 0.95], 16).cone(0.06, 0.12, [-0.04, 1.03, 0], coiffeC, { r: [0, 0, 0.6] });
    });
    pour(outil === 'bouclier' ? 'corps' : 'droit', () => {
    if (outil === 'pique') b.barre([main[0], 0, main[2]], [main[0], 1.75, main[2]], 0.013, outilC).cone(0.026, 0.16, [main[0], 1.72, main[2]], '#c8ccd0', { n: 4 });
    else if (outil === 'goedendag') b.barre([main[0], 0, main[2]], [main[0], 1.2, main[2]], 0.026, outilC, 8).cyl(0.045, 0.05, 0.14, [main[0], 1.1, main[2]], '#8f979c').cone(0.022, 0.16, [main[0], 1.23, main[2]], '#d4d8da', { n: 6 });
    else if (outil === 'fusil') b.barre([0.12, 0.45, 0.17], [0.05, 0.98, 0.156], 0.02, outilC).barre([0.05, 0.98, 0.156], [0.02, 1.3, 0.15], 0.011, '#4a4c50').barre([0.02, 1.28, 0.15], [0.0, 1.5, 0.147], 0.005, '#c8ccd0');
    else if (outil === 'pic') b.barre([main[0] - 0.2, main[1] - 0.15, main[2]], [main[0] + 0.12, main[1] + 0.25, main[2]], 0.02, outilC).barre([main[0] - 0.04, main[1] + 0.3, main[2]], [main[0] + 0.26, main[1] + 0.16, main[2]], 0.022, '#d8cdb8');
    else if (outil === 'bouclier') b.geo(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 16, 1, false, -0.8, 1.6), outilC, [-0.02, 0.62, 0], [0, Math.PI / 2, 0]).boule(0.05, [0.23, 0.62, 0], '#d8b040', [0.6, 1, 1], 10);
    });
    plus?.(b, pour);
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

// Un cheval articulé qui regarde vers +x. Hauteur au garrot : environ 1. Rend un groupe avec
// `.pas(u, w)` (marche), `.cabrer(k)` et `.monter(objets)` pour le cavalier.
export function cheval(c = '#8a5a3a', cri = '#2c1c14') {
  const k = 0.05, F = [
    ell([0, 0.88, 0], [0.5, 0.24, 0.2], c), ell([-0.34, 0.92, 0], [0.24, 0.26, 0.21], c, { k: 0.1 }), ell([0.32, 0.92, 0], [0.22, 0.25, 0.19], c, { k: 0.1 }),
    cap([0.4, 1.0, 0], [0.7, 1.42, 0], 0.17, 0.09, c, { k: 0.1 }), cap([0.7, 1.44, 0], [0.98, 1.2, 0], 0.09, 0.055, c, { k: 0.05 }), ell([1.0, 1.18, 0], [0.06, 0.055, 0.052], c, { k: 0.03 }),
    cap([0.68, 1.5, 0.045], [0.67, 1.62, 0.055], 0.028, 0.01, c, { m: 1, k: 0.02 }), ell([0.79, 1.42, 0.066], [0.02, 0.018, 0.012], '#0a0706', { m: 1, k: 0.004 }),
    cap([0.3, 1.16, 0], [0.62, 1.55, 0], 0.045, 0.045, cri, { k: 0.03 }), cap([0.62, 1.55, 0], [0.74, 1.52, 0], 0.035, 0.02, cri, { k: 0.02 }),
    cap([-0.54, 1.0, 0], [-0.72, 0.72, 0], 0.06, 0.075, cri, { k: 0.04 }), cap([-0.72, 0.72, 0], [-0.74, 0.36, 0], 0.075, 0.03, cri, { k: 0.04 }),
  ], AV = (z) => [[0.36, 0.82, z], [0.38, 0.46, z], [0.36, 0.11, z], [0.41, 0.04, z]], AR = (z) => [[-0.34, 0.88, z], [-0.26, 0.62, z], [-0.46, 0.44, z], [-0.42, 0.11, z], [-0.37, 0.04, z]];
  [0.11, -0.11].forEach((z) => {
    const a = AV(z), r = AR(z);
    F.push(cap(a[0], a[1], 0.09, 0.05, c, { k }), cap(a[1], a[2], 0.044, 0.034, c, { k: 0.02 }), cap(a[2], a[3], 0.036, 0.05, '#2a201a', { k: 0.015 }), ell([0.405, 0.03, z], [0.062, 0.035, 0.05], '#2a201a', { k: 0.01 }));
    F.push(cap(r[0], r[1], 0.13, 0.085, c, { k }), cap(r[1], r[2], 0.075, 0.046, c, { k: 0.025 }), cap(r[2], r[3], 0.044, 0.034, c, { k: 0.02 }), cap(r[3], r[4], 0.036, 0.05, '#2a201a', { k: 0.015 }), ell([-0.375, 0.03, z], [0.062, 0.035, 0.05], '#2a201a', { k: 0.01 }));
  });
  const P = [1, -1].flatMap((q) => [['av' + q, AV(q * 0.11), ['haut', 'bas', 'pied'], q], ['ar' + q, AR(q * 0.11), ['haut', 'bas', 'canon', 'pied'], q]]);
  const S = squelette(creature(F, { n: 104, rug: 0.6, motif: tache(7, 0.14) }), [
    { nom: 'corps', p: [-0.34, 0.88, 0], b: [0.36, 0.95, 0], r: 0.24 }, { nom: 'cou', de: 'corps', p: [0.42, 1.05, 0], b: [0.7, 1.44, 0], r: 0.1 }, { nom: 'tete', de: 'cou', p: [0.7, 1.45, 0], b: [0.98, 1.2, 0], r: 0.07 },
    { nom: 'queue', de: 'corps', p: [-0.54, 1.0, 0], b: [-0.72, 0.72, 0], r: 0.05 }, { nom: 'bout', de: 'queue', p: [-0.72, 0.72, 0], b: [-0.74, 0.36, 0], r: 0.05 },
    ...P.flatMap(([n, p, N, q]) => N.map((x, i) => ({ nom: x + n, de: i ? N[i - 1] + n : 'corps', p: p[i], b: p[i + 1], r: [0.08, 0.055, 0.035, 0.04][i], cote: q })))],
  { doux: 0.07, foulee: 1.15, appui: 0.6, leve: 0.13, balance: 0.012, tombe: 0.012, pattes: P.map(([n, p, N, q]) => ({ os: N.map((x) => x + n), pts: p, ph: (q > 0 ? 0 : 0.5) + (n[1] === 'v' ? 0.25 : 0), plie: -0.7, deroule: 0.8 })) });
  const g = groupe(S.corps), T = TAU; g.os = S.os; g.S = S;
  g.pas = (u, w, t = 0) => {
    S.os.corps.rotation.z = 0; S.pattes(u, w, S.hauteur(u, w)); const d = Math.sin(2 * T * u) * w;
    S.tourner('cou', 0, 0.06 * Math.sin(t * 0.5), -0.05 * d - 0.05 * w + 0.035 * Math.sin(t * 0.8)); S.tourner('tete', 0, 0, 0.05 * d + 0.05 * Math.sin(t * 0.8 + 1)); S.tourner('queue', 0.12 * Math.sin(t * 1.3), 0, -0.1 * w); S.tourner('bout', 0.22 * Math.sin(t * 1.3 - 0.8), 0, -0.1 * w);
  };
  // Cabrer : le corps pivote sur les hanches, les jambes de derrière restent au sol.
  g.cabrer = (a, t = 0) => {
    S.os.corps.rotation.z = a * 0.72; S.pattes(0, 0, -0.07 * a); [1, -1].forEach((q) => { const m = a * (0.16 * Math.sin(t * 5 + q)); S.os['hautav' + q].rotation.z = a * (q > 0 ? 0.75 : 0.45) + m; S.os['basav' + q].rotation.z = -a * (q > 0 ? 1.55 : 1.25) - m; S.os['piedav' + q].rotation.z = -a * 0.5; });
    S.tourner('cou', 0, 0, -0.22 * a + 0.03 * Math.sin(t * 0.8)); S.tourner('tete', 0, 0, -0.3 * a + 0.05 * Math.sin(t * 1.7)); S.tourner('queue', 0.2 * Math.sin(t * 2), 0, -0.45 * a); S.tourner('bout', 0.3 * Math.sin(t * 2 - 0.8), 0, -0.3 * a);
  };
  g.monter = (...o) => { o.forEach((x) => S.lier('corps', x)); return g; };
  return g;
}

// Un cavalier arrive au pas par `pts`, s'arrête, puis `fin(t, temps écoulé depuis l'arrivée)` prend le relais.
export function chevauchee(g, sol, pts, { v = 0.3, dep = 0.4, fin } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new V3(x, 0, z)), false, 'centripetal'), L = c.getLength(), D = L / v * 1.15, p = new V3(), q = new V3(), F = g.S.foulee * g.scale.x;
  return (t) => {
    const k = Math.min(1, Math.max(0, (t - dep) / D)), a = 0.13, e = (k < a ? k * k / (2 * a) : k > 1 - a ? 1 - a - (1 - k) ** 2 / (2 * a) : k - a / 2) / (1 - a), w = Math.max(0, Math.min(1, k / a, (1 - k) / a)); c.getPointAt(e, p); c.getTangentAt(e, q);
    g.position.set(p.x, sol(p.x, p.z), p.z); g.rotation.y = Math.atan2(-q.z, q.x); if (k >= 1 && fin) fin(t, t - dep - D); else g.pas(e * L / F, w, t);
  };
}
// Corde tendue entre deux points mobiles.
export function corde(r = 0.006, c = '#c9a878') { const x = maille(new THREE.CylinderGeometry(r, r, 1, 6).translate(0, 0.5, 0), mat(c)), a = new V3(), h = new V3(0, 1, 0); x.tendre = (p, q) => { x.position.set(...p); a.set(...q).sub(x.position); x.scale.y = a.length(); x.quaternion.setFromUnitVectors(h, a.normalize()); }; return x; }

// Peinture ou dessin sur un panneau.
export function toile(L, H, peindre, k = 256) { const c = document.createElement('canvas'); c.width = Math.round(L * k); c.height = Math.round(H * k); peindre(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// Grande roue à rayons.
export const roue = (b, r, p, c = '#6a4a30', e = 0.05, n = 8) => { b.geo(new THREE.TorusGeometry(r, e * 0.5, 8, 28), c, p); for (let i = 0; i < n; i++) { const a = i / n * TAU; b.barre(p, [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]], e * 0.28, c); } return b.geo(new THREE.CylinderGeometry(e, e, e * 2, 12), c, p, [Math.PI / 2, 0, 0]); };
export const canon = (b, p, ry, s = 1, c = '#4a5a50') => b.dans(p, ry, s, () => { roue(b, 0.16, [0, 0.16, 0.13], '#6a4a34'); roue(b, 0.16, [0, 0.16, -0.13], '#6a4a34'); b.barre([0, 0.16, -0.14], [0, 0.16, 0.14], 0.02, '#4a3024'); b.geo(new THREE.CylinderGeometry(0.045, 0.065, 0.62, 14), c, [0.12, 0.25, 0], [0, 0, -Math.PI / 2 + 0.12]); b.barre([0, 0.2, 0], [-0.5, 0.02, 0], 0.035, '#6a4a34'); });
