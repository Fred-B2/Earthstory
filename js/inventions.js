// Scènes des inventions, première partie : de la pierre taillée au télescope.
// Chaque animation montre comment l'invention fonctionne, pas seulement à quoi elle ressemble.
import S, { sph, tout, fumee, pierres, poser, vivant } from './scenes.js';
import { THREE, TAU, lisse, alea, bruit, mat, maille, rider, creature, socle, semis, caillou, points, etoiles, halo, groupe, etiquette, tube, feuille, cap, ell } from './kit.js';
import { hominine } from './humains.js';
import { squelette } from './os.js';
import { bati, figurine, foule, buisson, toile } from './batir.js';

const V3 = THREE.Vector3;
const JOUR = { c: '#fff4dc', f: 3.4, ciel: '#ffffff', sol: '#a09070', a: 1.7, pos: [3.5, 5, 4] };
export const CLAIR = { encre: '#f3f1ec', bord: 'rgba(23,23,29,.7)' };

// Une histoire qui recommence toutes les `D` secondes, avec un fondu entre deux passages.
export function boucle(D) {
  const f = (t) => { f.c = t % D; return f.c; };
  f.c = 1; f.voile = () => Math.min(lisse(0, 0.6, f.c), 1 - lisse(D - 0.7, D - 0.05, f.c)); return f;
}
// Un nom qui apparaît au bon moment.
export function nommer(texte, p, o, petite) { const e = etiquette(texte, petite, o); e.position.set(...p); e.voir = (k) => { e.visible = k > 0.01; e.material.opacity = k; }; return e; }
export const placer = (o, p) => { o.position.set(...p); return o; };
const RT = new THREE.Color(), CHAUD = new THREE.Color('#ff6a1c');

// Une petite planète qui roule sous les roues : le sol défile pour de vrai, sans fin.
export const PLAT = 0.6;
export function planetoide(r, y, { sol = '#8a9a4c', sol2 = '#a8a558', route = '#c9a878', large = 0.42, decor }) {
  const g = new THREE.SphereGeometry(r, 120, 80), P = g.attributes.position, C = [], a = new THREE.Color(sol), b = new THREE.Color(sol2), c = new THREE.Color(route), k = new THREE.Color(), v = new V3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const n = bruit(v.x * 1.7, v.y * 1.7, v.z * 1.7), q = 1 - lisse(large * 0.85, large * 1.15, Math.abs(v.z) + 0.05 * n);
    k.copy(a).lerp(b, lisse(-0.4, 0.5, n)).lerp(c, q).multiplyScalar(1 + 0.12 * bruit(v.x * 9, v.y * 9, v.z * 9)); C.push(k.r, k.g, k.b);
    v.multiplyScalar(1 + (0.018 * n + 0.012) * (1 - q)); P.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const T = groupe(maille(g, mat('#fff', { vertexColors: true, roughness: 0.95, det: [0.9, 2.2, 0.25] }))); T.position.y = y;
  // Pose un objet debout sur la planète : angle le long de la route, écart sur le côté.
  T.sur = (o, angle, z, e = 0) => { const q = Math.sqrt(r * r - z * z); o.position.set(-Math.sin(angle) * q, Math.cos(angle) * q, z).multiplyScalar(1 - e); o.quaternion.setFromUnitVectors(new V3(0, 1, 0), o.position.clone().normalize()); T.add(o); return o; };
  // Aplatie vers le bas, elle laisse la place au texte ; le sommet, où l'on roule, ne bouge pas.
  T.assise = groupe(T); T.assise.position.y = (y + r) * (1 - PLAT); T.assise.scale.y = PLAT;
  T.defiler = (d) => { T.rotation.z = d / r; };
  const touffes = 190, m = mat('#fff', { side: THREE.DoubleSide, roughness: 0.9 }), haut = new V3(0, 1, 0), d = new V3();
  T.add(semis(feuille(0.16, 0.022, 0.4, 3, 5), m, touffes * 3, (o, i) => { if (i % 3 === 0) { const z = (alea() < 0.5 ? -1 : 1) * alea(large * 1.2, r * 0.86), f = alea(0, TAU), q = Math.sqrt(r * r - z * z); d.set(Math.sin(f) * q, Math.cos(f) * q, z); } o.position.copy(d); o.quaternion.setFromUnitVectors(haut, d.clone().normalize()); o.rotateY(i * 2.1); o.rotateX(0.35); o.scale.setScalar(alea(0.6, 1.2)); return [sol, sol2, '#7a8a40'][i % 3]; }, { ombre: false }));
  decor?.(T); return T;
}

/* ---------- Origines ---------- */

S.lomekwi = () => {
  const s = socle({ dessus: '#c2935a', dessus2: '#a98a52', flanc: '#80502f', relief: 0.07 }), G = groupe(s);
  const h = poser(hominine({ h: 3.05, bras: 0.45, penche: 0.42, crane: 0.86, front: 1.2, museau: 1, peau: '#55382b', poil: '#3a271b', velu: 0.75, cheveux: 0.35, pose: 'accroupi', main: 'pierre', large: 1.08 }), s, -0.55, 0.1, -0.35); G.add(h);
  // Le geste : la pierre tenue à deux mains retombe sur un bloc posé au sol.
  const M = [1, -1].map((q) => { const o = h.os.os[`avant${q}`]; h.updateMatrixWorld(true); return [o, o.worldToLocal(h.localToWorld(new V3(...h.mains[q])))]; }), a = new V3(), b = new V3();
  const geste = (t, f, dos) => h.animer(t, { regard: [0, -0.3 + 0.25 * f], plie: 0.16 - 0.24 * f + dos, gestes: { 1: [0.62 + 0.95 * f, 1.05 + 1.1 * f, 0.0, 1, -0.5], '-1': [0.62 + 0.95 * f, 1.05 + 1.1 * f, 0.0, 1, -0.5] } });
  const milieu = (v) => { h.updateMatrixWorld(true); v.copy(M[0][1]); M[0][0].localToWorld(v); b.copy(M[1][1]); M[1][0].localToWorld(b); return v.add(b).multiplyScalar(0.5); };
  geste(0, 0, 0); const bas = milieu(new V3()).clone(), pi = mat('#6f757a', { roughness: 0.55 }), en = mat('#8d8478', { roughness: 0.9 });
  const N = maille(caillou(0.2, 2, 0.5), pi, { s: [1.05, 0.85, 1] }), y0 = s.h(bas.x, bas.z), top = bas.y - 0.17; G.add(N);
  G.add(maille(caillou(0.42, 3, 0.2), en, { p: [bas.x, (y0 + top) / 2 - 0.05, bas.z], s: [1.05, Math.max(0.35, (top - y0) / 0.68), 0.95] }));
  // Les éclats tranchants volent, puis restent au sol.
  const n = 26, E = Array.from({ length: n }, (_, i) => ({ c: i % 6, a: i * 2.4, v: alea(0.5, 1.15), h: alea(0.9, 1.7), e: alea(0.05, 0.105) }));
  const ec = semis(caillou(1, 0, 0.6), pi, n, () => {}), pu = points(70, () => ({ p: [bas.x, top, bas.z], c: '#d8c8b0', s: alea(0.5, 1.3) }), 'float k = fract(uT/1.7 - .62); float q = k*1.7; p += vec3(sin(aG*91.), .5 + .5*sin(aG*57.), cos(aG*91.))*(1.-exp(-q*4.))*.5; al = .5*exp(-q*3.5);', { additif: false }); G.add(ec, pu);
  G.add(pierres(s, 16, ['#94785c', '#ab8c6a'], [1.4, 2.3], [0.06, 0.2]));
  const B = boucle(6 * 1.7 + 4.4);
  return { g: G, R: 2.3, cy: -0.12, tangage: 0.2, fixe: 6.2, jour: { ...JOUR, sol: '#c9a47c', a: 2 }, voile: B.voile, maj: (t) => {
    const c = B(t), coup = Math.min(5.999, c / 1.7), q = c > 10.2 ? 1 : coup % 1, f = c > 10.2 ? 0.12 : lisse(0.02, 0.5, q) * (1 - lisse(0.54, 0.62, q)); geste(t, f, 0.02 * Math.sin(t)); milieu(a); N.position.copy(a); N.rotation.set(0.3 * f, Math.floor(coup) * 0.9, 0); pu.userData.maj(c > 10.2 ? 1 : c);
    ec.placer((o, i) => { const e = E[i], k = c - (e.c + 0.62) * 1.7; if (k < 0) { o.scale.setScalar(1e-4); return; } const r = e.v * Math.min(1, k * 1.7), x = bas.x + Math.cos(e.a) * (0.1 + r * 0.8), z = bas.z + 0.15 + Math.sin(e.a) * r * 0.8, y = Math.max(s.h(x, z) + 0.015, top + e.h * k - 4 * k * k), vol = y > s.h(x, z) + 0.02 ? 1 : 0; o.position.set(x, y, z); o.scale.set(e.e, 0.022, e.e * 0.7); o.rotation.set(vol * k * 13, e.a, vol * k * 9); });
  } };
};

S.bronze = () => {
  const s = socle({ r: 2.4, dessus: '#6a5244', dessus2: '#54403a', flanc: '#3a2a26', relief: 0.05 }), G = groupe(s), b = bati(), y = -1.05;
  // Contour d'un poignard, pointe vers +x.
  const lame = (e = 0) => { const p = new THREE.Shape(); [[-1.02 - e, -0.13 - e], [-0.62, -0.1 - e], [-0.55, -0.3 - e], [-0.42, -0.27 - e], [0.35, -0.17 - e], [1.05 + e * 1.6, 0], [0.35, 0.17 + e], [-0.42, 0.27 + e], [-0.55, 0.3 + e], [-0.62, 0.1 + e], [-1.02 - e, 0.13 + e]].forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](...q)); return p; };
  const bloc = new THREE.Shape([[-1.4, -0.55], [1.4, -0.55], [1.4, 0.55], [-1.4, 0.55]].map((q) => new THREE.Vector2(...q))); bloc.holes.push(lame(0.02));
  const pierre = mat('#a59584', { roughness: 0.95 }), moule = groupe(maille(new THREE.ExtrudeGeometry(bloc, { depth: 0.16, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }).rotateX(-Math.PI / 2), pierre, { p: [0, 0.2, 0] }), maille(new THREE.BoxGeometry(2.84, 0.2, 1.14), pierre, { p: [0, 0.1, 0] })); moule.position.set(0.1, y + 0.05, 0.75); G.add(moule);
  const metal = mat('#e0a050', { roughness: 0.3, metalness: 0.4, emissive: '#ff5a10', emissiveIntensity: 0 }), P = maille(new THREE.ExtrudeGeometry(lame(), { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 3 }).translate(0, 0, -0.035), metal); G.add(P);
  // Le métal liquide gagne la forme, de la garde vers la pointe.
  const coul = new THREE.MeshStandardMaterial({ color: '#200', emissive: '#ff7a22', emissiveIntensity: 2.2, roughness: 0.4 }), uF = { value: -2 }; coul.onBeforeCompile = (q) => { q.uniforms.uF = uF; q.vertexShader = 'varying float vX;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvX = position.x;'); q.fragmentShader = 'varying float vX; uniform float uF;\n' + q.fragmentShader.replace('#include <clipping_planes_fragment>', 'if (vX > uF) discard;'); };
  const bain = maille(new THREE.ShapeGeometry(lame(0.01)).rotateX(-Math.PI / 2), coul, { p: [0.1, y + 0.34, 0.75], ombre: false }); G.add(bain);
  // Le creuset et ses pinces
  const cr = groupe(), cb = bati(); cb.geo(new THREE.LatheGeometry([[0, -0.3], [0.2, -0.28], [0.31, -0.08], [0.33, 0.16], [0.28, 0.16], [0.26, -0.06], [0.16, -0.22], [0, -0.23]].map((q) => new THREE.Vector2(...q)), 32), '#5a4038'); [0.12, -0.12].forEach((z) => cb.barre([-0.3, 0.0, z * 2.6], [-1.75, 0.35, z * 0.7], 0.028, '#7a5434')); cb.geo(new THREE.TorusGeometry(0.335, 0.022, 8, 30).rotateX(Math.PI / 2), '#4a3a30', [0, 0, 0]);
  const plein = maille(new THREE.CircleGeometry(0.27, 28).rotateX(-Math.PI / 2), coul.clone(), { ombre: false }); cr.add(cb.fini({ roughness: 0.9 }), plein); G.add(cr);
  const filet = maille(new THREE.CylinderGeometry(0.03, 0.022, 1, 10).translate(0, -0.5, 0), coul.clone(), { ombre: false }); G.add(filet);
  // Le four de terre et ses braises
  b.cyl(0.62, 0.42, 0.7, [-1.05, y - 0.05, -0.95], '#8a5a42', { n: 28 }).geo(new THREE.TorusGeometry(0.42, 0.06, 10, 28).rotateX(Math.PI / 2), '#7a4c38', [-1.05, y + 0.66, -0.95]); for (let i = 0; i < 20; i++) b.geo(caillou(0.09, 1), i % 2 ? '#2a201e' : '#3a2c28', [0.95 + alea(-0.4, 0.4), y + alea(0, 0.2), -1.0 + alea(-0.35, 0.35)]); [[1.1, 0], [1.4, 0.2], [0.8, 0.25]].forEach(([x, z], i) => b.geo(caillou(0.14, 2), ['#4f8a6a', '#5f9a78', '#a8a49c'][i], [x, y + 0.22, -0.75 + z])); G.add(b.fini({ roughness: 0.95 }));
  G.add(maille(new THREE.CircleGeometry(0.4, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#100', emissive: '#ff5a18', emissiveIntensity: 1.4 }), { p: [-1.05, y + 0.62, -0.95], ombre: false }));
  const li = new THREE.PointLight('#ff8a40', 6, 7, 1.4); li.position.set(-0.7, 0.4, -0.3); const l2 = new THREE.PointLight('#ff8a40', 0, 5, 1.5); l2.position.set(0, -0.2, 1.1);
  const br = points(80, () => ({ p: [-1.05 + alea(-0.3, 0.3), alea(0, 2.6), -0.95 + alea(-0.3, 0.3)], c: '#ffb050', s: alea(0.3, 0.8) }), 'float k = mod(p.y + uT*.6, 2.6); p.x += sin(k*3. + aG*40.)*.15*k; p.y = k - .5; al = 1. - k/2.6;'), lu = halo('#ff8030', 2.2, 0.5), f = fumee(-1.05, -0.2, -0.95, 1.9, 0.3, '#4a4040', 10, 0.4); lu.position.set(-1.05, -0.2, -0.9); G.add(li, l2, br, lu, f);
  const e1 = nommer('Cuivre + étain', [-0.75, 1.25, 0.6], CLAIR), e2 = nommer('Bronze', [0.1, 1.42, 0.75], CLAIR); G.add(e1, e2);
  const B = boucle(16);
  return { g: G, R: 2.4, cy: -0.05, tangage: 0.42, lacet: 0.12, fixe: 13, jour: { c: '#ffd9b0', f: 1.7, ciel: '#b89ac0', sol: '#5a3a30', a: 1.3, pos: [2.5, 5, 4] }, voile: B.voile, maj: (t) => {
    const c = B(t), va = lisse(0.4, 2.2, c) * (1 - lisse(6.2, 7.8, c)), v = lisse(2.1, 3.1, c) * (1 - lisse(5.4, 6.2, c)), cou = lisse(2.7, 3, c) * (1 - lisse(5.2, 5.5, c)), fr = lisse(6, 11, c), mo = lisse(9.8, 12, c);
    tout(br, f)(t); cr.position.set(-1.35 + 0.5 * va, 0.1 + 0.32 * va, -0.2 + 0.95 * va); cr.rotation.z = -1.15 * v; plein.position.set(0.1 * v, 0.08 - 0.12 * lisse(2.7, 5.4, c), 0); plein.rotation.z = 1.05 * v; plein.scale.setScalar(1 - 0.35 * lisse(3, 5.4, c));
    const bec = new V3(0.29, 0.12, 0).applyAxisAngle(new V3(0, 0, 1), cr.rotation.z).add(cr.position); filet.visible = cou > 0.02; filet.position.copy(bec); filet.scale.set(cou, Math.max(0.01, (bec.y - (y + 0.33)) * lisse(2.7, 2.95, c)), cou);
    uF.value = -1.1 + 2.3 * lisse(2.9, 5.5, c); bain.visible = c > 2.9 && c < 7.2; const ch = 1 - fr; metal.emissiveIntensity = 1.7 * ch * ch; metal.color.set('#e0a050').lerp(CHAUD, 0.4 * ch); l2.intensity = 5 * lisse(2.9, 4, c) * ch;
    P.visible = c > 6.4; P.position.set(0.1, y + 0.31 + 1.35 * mo, 0.75); P.rotation.set(-Math.PI / 2 + (Math.PI / 2) * mo + 0.12 * Math.sin(t * 0.9) * mo, 0.5 * Math.sin((c - 11) * 0.8) * lisse(11, 12.5, c), 0.25 * mo);
    li.intensity = 6 + 0.8 * Math.sin(t * 11) + 0.5 * Math.sin(t * 17); e1.voir(lisse(0.8, 1.4, c) * (1 - lisse(4.8, 5.4, c))); e2.voir(lisse(12, 12.6, c));
  } };
};

// Un bœuf articulé qui regarde vers +x, haut d'environ 1 au garrot.
function boeuf(c = '#a8764a', clair = '#d8b98c') {
  const k = 0.05, AV = (z) => [[0.42, 0.62, z], [0.43, 0.36, z], [0.42, 0.09, z], [0.46, 0.03, z]], AR = (z) => [[-0.42, 0.68, z], [-0.36, 0.48, z], [-0.5, 0.35, z], [-0.47, 0.09, z], [-0.43, 0.03, z]];
  const F = [ell([0, 0.74, 0], [0.58, 0.27, 0.25], c), ell([0.4, 0.8, 0], [0.24, 0.29, 0.23], c, { k: 0.1 }), ell([-0.44, 0.78, 0], [0.22, 0.25, 0.23], c, { k: 0.1 }), ell([0, 0.62, 0], [0.42, 0.2, 0.22], clair, { k: 0.1 }), cap([0.52, 0.92, 0], [0.82, 0.96, 0], 0.19, 0.13, c, { k: 0.1 }), cap([0.62, 0.72, 0], [0.8, 0.84, 0], 0.07, 0.06, c, { k: 0.08 }),
    ell([0.92, 0.95, 0], [0.13, 0.11, 0.105], c, { k: 0.05 }), cap([0.95, 0.92, 0], [1.1, 0.8, 0], 0.09, 0.07, clair, { k: 0.05 }), ell([1.14, 0.78, 0], [0.045, 0.05, 0.062], '#3a2620', { k: 0.02 }), cap([0.86, 0.99, 0.1], [0.84, 0.96, 0.24], 0.04, 0.018, c, { m: 1, k: 0.02 }), ell([0.985, 0.98, 0.092], [0.02, 0.02, 0.012], '#0c0806', { m: 1, k: 0.004 }),
    cap([0.88, 1.05, 0.07], [0.89, 1.1, 0.24], 0.034, 0.026, '#e8dcc0', { m: 1, k: 0.01 }), cap([0.89, 1.1, 0.24], [0.98, 1.27, 0.29], 0.026, 0.008, '#e8dcc0', { m: 1, k: 0.006 }), cap([-0.64, 0.92, 0], [-0.72, 0.5, 0], 0.03, 0.018, c, { k: 0.03 }), ell([-0.72, 0.42, 0], [0.03, 0.08, 0.03], '#3a2620', { k: 0.02 })];
  [0.13, -0.13].forEach((z) => { const a = AV(z), r = AR(z); F.push(cap(a[0], a[1], 0.105, 0.06, c, { k }), cap(a[1], a[2], 0.05, 0.04, clair, { k: 0.02 }), cap(a[2], a[3], 0.045, 0.055, '#2a201a', { k: 0.012 }), cap(r[0], r[1], 0.14, 0.095, c, { k }), cap(r[1], r[2], 0.08, 0.055, c, { k: 0.02 }), cap(r[2], r[3], 0.05, 0.04, clair, { k: 0.02 }), cap(r[3], r[4], 0.045, 0.055, '#2a201a', { k: 0.012 })); });
  const P = [1, -1].flatMap((q) => [['av' + q, AV(q * 0.13), ['haut', 'bas', 'pied'], q], ['ar' + q, AR(q * 0.13), ['haut', 'bas', 'canon', 'pied'], q]]);
  const Q = squelette(creature(F, { n: 100, rug: 0.7, motif: (v, x, yy, z) => { const e = 1 + 0.16 * bruit(x * 6, yy * 6, z * 6); return v.map((w) => w * e); } }), [{ nom: 'corps', p: [-0.42, 0.75, 0], b: [0.45, 0.8, 0], r: 0.26 }, { nom: 'tete', de: 'corps', p: [0.66, 0.93, 0], b: [1.05, 0.86, 0], r: 0.11 }, { nom: 'queue', de: 'corps', p: [-0.64, 0.9, 0], b: [-0.72, 0.42, 0], r: 0.03 }, ...P.flatMap(([n, p, N, q]) => N.map((x, i) => ({ nom: x + n, de: i ? N[i - 1] + n : 'corps', p: p[i], b: p[i + 1], r: [0.09, 0.06, 0.04, 0.045][i], cote: q })))],
    { doux: 0.06, foulee: 0.85, appui: 0.64, leve: 0.09, balance: 0.008, tombe: 0.01, pattes: P.map(([n, p, N, q]) => ({ os: N.map((x) => x + n), pts: p, ph: (q > 0 ? 0 : 0.5) + (n[1] === 'v' ? 0.25 : 0), plie: -0.6, deroule: 0.7 })) });
  const g = groupe(Q.corps); g.pas = (d, t) => { const u = d / (0.85 * g.scale.x); Q.pattes(u, 1, Q.hauteur(u, 1)); Q.tourner('tete', 0, 0.05 * Math.sin(t * 0.6), 0.05 * Math.sin(2 * TAU * u) - 0.08); Q.tourner('queue', 0.35 * Math.sin(t * 1.9), 0, 0); }; return g;
}

S.roue = () => {
  const G = groupe(), y = -2.15, r = 2.0, palme = mat('#6f8f3c', { side: THREE.DoubleSide, roughness: 0.8 }), T = planetoide(r, y, { sol: '#b8a860', sol2: '#a08c4c', route: '#cfa878', large: 0.5, decor: (q) => {
    [0.5, 2.0, 3.4, 4.9].forEach((a, i) => { const m = bati(), h = [0.34, 0.42, 0.3, 0.38][i]; m.boite([0.44, h, 0.4], [0, 0, 0], '#d8b488').boite([0.48, 0.04, 0.44], [0, h, 0], '#c49a6c').boite([0.12, 0.2, 0.02], [0, 0, 0.205], '#5a3a26').boite([0.26, h * 0.7, 0.3], [0.34, 0, -0.04], '#cfa678'); q.sur(m.fini({ roughness: 1 }), a, -1.05, 0.02); });
    for (let i = 0; i < 9; i++) { const m = bati(), H = alea(0.5, 0.72), a = i * 0.7 + 0.2; m.cyl(0.045, 0.03, H, [0, 0, 0], '#8a6a48', { n: 8 }); const pal = groupe(m.fini()); for (let j = 0; j < 9; j++) { const f = maille(feuille(0.42, 0.055, 0.9, 4, 8), palme, { p: [0, H, 0] }); f.rotation.set(1.05 + 0.25 * (j % 2), j / 9 * TAU, 0, 'YXZ'); pal.add(f); } q.sur(pal, a, i % 3 === 0 ? 1.15 : -0.85 - 0.3 * (i % 2), 0.01); }
  } }); G.add(T.assise);
  // Le chariot à roues pleines : trois planches tenues par deux traverses.
  const C = groupe(), b = bati(), R = 0.3, top = y + r;
  b.boite([1.0, 0.06, 0.56], [0, R + 0.05, 0], '#8a5e38'); [0.26, -0.26].forEach((z) => b.boite([1.0, 0.24, 0.035], [0, R + 0.11, z], '#a06c40')); b.boite([0.035, 0.34, 0.52], [-0.49, R + 0.11, 0], '#a06c40').boite([0.035, 0.2, 0.52], [0.49, R + 0.11, 0], '#a06c40'); [-0.3, 0.3].forEach((x) => b.barre([x, R, -0.42], [x, R, 0.42], 0.03, '#5a3a22'));
  b.barre([0.48, R + 0.06, 0], [1.5, 0.62, 0], 0.028, '#7a5030').barre([1.42, 0.64, -0.42], [1.42, 0.64, 0.42], 0.035, '#6a4428'); [[-0.28, 0.1], [0.05, -0.1], [0.02, 0.12], [-0.3, -0.12]].forEach(([x, z], i) => b.geo(sph(0.15, 18, 14), ['#d8c090', '#c9ac78'][i % 2], [x, R + 0.24 + 0.05 * (i % 2), z], [0, i, 0], [1.15, 0.95, 0.85]));
  figurine(b, { p: [0.33, R + 0.1, 0], h: 0.72, habit: '#f0e4cc', bas: '#b5603c', peau: '#a8704a', coiffeC: '#1c120d', bras: 'avant' }); const corps = b.fini(); C.add(corps);
  const roues = [[-0.3, 0.37], [-0.3, -0.37], [0.3, 0.37], [0.3, -0.37]].map(([x, z]) => { const w = bati(), e = 0.032; [-1, 0, 1].forEach((k) => { const q = new THREE.Shape(), a = k ? 0.105 : -0.1, d = k ? R : 0.1; const pt = []; for (let i = 0; i <= 14; i++) { const v = a + (d - a) * i / 14; pt.push([v, Math.sqrt(Math.max(0, R * R - v * v))]); } for (let i = 14; i >= 0; i--) { const v = a + (d - a) * i / 14; pt.push([v, -Math.sqrt(Math.max(0, R * R - v * v))]); } pt.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p[0] * (k < 0 ? -1 : 1), p[1])); w.geo(new THREE.ExtrudeGeometry(q, { depth: e * 2, bevelEnabled: false }).translate(0, 0, -e), ['#a87848', '#94663a', '#b08250'][k + 1], [0, 0, 0], undefined, undefined, false, 'bois'); }); [0.14, -0.14].forEach((v) => [1, -1].forEach((q) => w.boite([0.46, 0.045, 0.02], [0, v - 0.022, q * 0.04], '#6a4428'))); w.geo(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 16).rotateX(Math.PI / 2), '#5a3a22'); const m = w.fini(); m.position.set(x, R, z); C.add(m); return m; });
  const O = [0.27, -0.27].map((z, i) => { const o = boeuf(['#a8764a', '#8a5c3c'][i]); o.scale.setScalar(0.66); o.position.set(1.28, -0.1, z); C.add(o); return o; });
  C.position.set(-0.55, top - 0.02, 0); G.add(C); const po = points(60, () => ({ p: [-0.85 + alea(-0.3, 0.3), top + 0.03, alea(-0.4, 0.4)], c: '#e0c8a0', s: alea(1.2, 2.6) }), 'float k = fract(aG + uT*.5); p.x -= k*.9; p.y += k*.22; al = .16*sin(3.14*k);', { additif: false }); G.add(po);
  return { g: G, R: 2.25, cy: -0.95, tangage: 0.13, lacet: 0.32, jour: JOUR, maj: (t) => { const d = t * 0.42; T.defiler(d); roues.forEach((m) => { m.rotation.z = -d / R; }); O.forEach((o, i) => { o.pas(d + i * 0.2, t + i * 3); }); C.position.y = top - 0.02 + 0.006 * Math.sin(d * 21) + 0.004 * Math.sin(d * 33); corps.rotation.z = 0.006 * Math.sin(d * 17); po.userData.maj(t); } };
};

S.ecriture = () => {
  const G = groupe(), b = bati(), y = -0.95; b.boite([4.3, 0.2, 2.9], [0, y - 0.32, 0], '#7a5230').boite([4.0, 0.12, 2.6], [0, y - 0.44, 0], '#5a3a22'); [[-1.75, -1.1], [1.75, -1.1], [-1.75, 1.1], [1.75, 1.1]].forEach(([x, z]) => b.boite([0.22, 0.75, 0.22], [x, y - 1.1, z], '#5a3a22'));
  // La tablette d'argile
  const T = groupe(), ar = mat('#c39a6c', { roughness: 0.75, det: [0.5, 2.4, 0.16] }), g = new THREE.BoxGeometry(2.7, 0.34, 1.9, 48, 8, 34), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / 1.35, v = P.getY(i) / 0.17, z = P.getZ(i) / 0.95, k = 1 - 0.07 * (z ** 4 + v * v * 0.6), q = 1 - 0.07 * (x ** 4 + v * v * 0.6), e = 1 - 0.3 * Math.max(x ** 8, z ** 8); P.setXYZ(i, x * 1.35 * k, v * 0.17 * e + 0.05 * (1 - x * x) * (1 - z * z) * (v > 0 ? 1 : 0), z * 0.95 * q); } g.computeVertexNormals(); T.add(maille(g, ar)); T.position.set(-0.1, y + 0.18, 0.05); T.rotation.set(0.13, -0.08, 0); G.add(T);
  const haut = (x, z) => 0.17 + 0.05 * (1 - (x / 1.35) ** 2) * (1 - (z / 0.95) ** 2);
  // Un clou : l'empreinte d'un roseau taillé, large au départ puis effilée.
  const cg = new THREE.BufferGeometry(), A = [[-0.075, 0.012, 0], [0.075, 0.012, 0], [0, 0.012, 0.09], [0, -0.012, 0.035], [0.012, 0.01, 0.32], [-0.012, 0.01, 0.32]], I = [0, 1, 3, 1, 2, 3, 2, 0, 3, 2, 4, 3, 3, 4, 5, 3, 5, 2]; cg.setAttribute('position', new THREE.Float32BufferAttribute(I.flatMap((i) => A[i]), 3)); cg.computeVertexNormals();
  const signes = [[[0, 0, 0], [0.13, 0, 0], [0.02, 0.18, 1.57]], [[0, 0.05, 1.57], [0, 0.17, 1.57], [0.3, 0, 0]], [[0, 0, -0.6], [0.18, 0, 0.6], [0.09, 0.05, 0]], [[0, 0, 0], [0.1, 0, 0], [0.2, 0, 0], [0, 0.3, 1.57]], [[0, 0.1, 1.57], [0.12, 0, 0], [0.24, 0, 0]]], W = [];
  for (let l = 0; l < 4; l++) for (let c = 0; c < 5; c++) signes[(l * 2 + c * 3) % 5].forEach(([x, z, a]) => W.push([-1.02 + c * 0.43 + x, -0.7 + l * 0.385 + z * 0.8, a]));
  const n = W.length, PAS = 0.17, D0 = 1.2, clous = semis(cg, mat('#8a6440', { roughness: 0.9, side: THREE.DoubleSide, det: false }), n, () => {}, { ombre: false }); T.add(clous);
  G.add(...[[1.62, 0.95, 0.4], [1.78, 0.6, 1.2]].map(([x, z, a]) => maille(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 10), mat('#c9a860', { roughness: 0.6 }), { p: [x, y - 0.08, z], r: [Math.PI / 2, 0, a] })));
  // Avant l'écriture : des jetons d'argile pour compter
  [[1.62, -0.35, 0], [1.8, -0.6, 1], [1.5, -0.75, 2], [1.72, -0.95, 0], [1.4, -1.05, 1]].forEach(([x, z, k]) => { const c = '#b5825a'; if (k === 0) b.boule(0.1, [x, y - 0.03, z], c); else if (k === 1) b.cone(0.1, 0.2, [x, y - 0.12, z], c); else b.cyl(0.12, 0.12, 0.06, [x, y - 0.12, z], c); }); [[-1.72, -0.75, 0.24, 0.45]].forEach(([x, z, r, h]) => b.geo(new THREE.LatheGeometry([[0.01, 0], [r * 0.7, 0], [r, h * 0.4], [r * 0.75, h * 0.85], [r * 0.5, h], [r * 0.62, h * 1.12], [r * 0.5, h * 1.12], [r * 0.4, h]].map((q) => new THREE.Vector2(...q)), 30), '#c47a4c', [x, y - 0.12, z])); for (let i = 0; i < 9; i++) b.barre([-1.72, y + 0.1, -0.75], [-1.72 + 0.28 * Math.cos(i * 2.4), y + 0.95 + 0.1 * (i % 3), -0.75 + 0.24 * Math.sin(i * 2.4)], 0.018, '#c9a860'); G.add(b.fini());
  const R = groupe(maille(new THREE.CylinderGeometry(0.055, 0.05, 1.7, 3).translate(0, 0.9, 0), mat('#d8b868', { roughness: 0.55 }))); R.children[0].rotation.y = 0.5; T.add(R);
  const B = boucle(D0 + n * PAS + 3.6), v = new V3();
  return { g: G, R: 2.2, cy: -0.55, tangage: 0.72, lacet: 0.1, borne: 1.1, fixe: 9.5, jour: { ...JOUR, c: '#ffe4b8', f: 3.6, a: 1.2, pos: [-4, 3.2, 1.5] }, voile: B.voile, maj: (t) => {
    const c = B(t), q = (c - D0) / PAS, i = Math.max(0, Math.min(n - 1, Math.floor(q))), k = Math.min(1, Math.max(0, q - i)), w = W[i], z = W[Math.min(n - 1, i + 1)], m = lisse(0.45, 1, k), fin = lisse(0, 1, (c - D0 - n * PAS) / 0.9), deb = 1 - lisse(0.2, 1.1, c);
    clous.placer((o, j) => { const [x, zz, a] = W[j], e = j < q ? Math.min(1, (q - j) * 2.5) : 0; o.position.set(x, haut(x, zz) + 0.004, zz); o.rotation.y = a; o.scale.setScalar(0.72 * e + 1e-4); });
    v.set(w[0] + (z[0] - w[0]) * m, 0, w[1] + (z[1] - w[1]) * m); const l = Math.max(fin, deb); R.position.set(v.x + 0.5 * l, haut(v.x, v.z) + 0.1 * Math.sin(Math.PI * m) + 0.45 * l, v.z + 0.3 * l); R.rotation.set(0.75, 0, -0.55 + 0.06 * Math.sin(q * TAU));
  } };
};

/* ---------- Savoirs ---------- */

S.papier = () => {
  const s = socle({ dessus: '#8a9a58', dessus2: '#a8a868', flanc: '#6e5a42', relief: 0.04 }), G = groupe(s), b = bati(), y = -1.06, X = -0.35, Z = 0.55, L = 1.7, H = 0.62, W = 1.15;
  // La cuve, remplie d'eau et de fibres
  [[0, W / 2, L, 0.07], [0, -W / 2, L, 0.07]].forEach(([x, z, l, e]) => b.boite([l, H, e], [X + x, y, Z + z], '#8a5e3a')); [1, -1].forEach((k) => b.boite([0.07, H, W], [X + k * L / 2, y, Z], '#7a5030')); b.boite([L, 0.06, W], [X, y, Z], '#4a3020');
  const w = maille(new THREE.PlaneGeometry(L - 0.06, W - 0.06, 1, 1).rotateX(-Math.PI / 2), rider(new THREE.MeshPhysicalMaterial({ color: '#d8d4b8', roughness: 0.2, clearcoat: 0.6 }), 0.5), { p: [X, y + H - 0.12, Z], ombre: false }); G.add(w);
  // La pile, les feuilles qui sèchent, les écorces
  b.boite([1.05, 0.3, 0.8], [1.35, y, 0.75], '#7a5434'); for (let i = 0; i < 12; i++) b.boite([0.86, 0.012, 0.6], [1.35 + alea(-0.01, 0.01), y + 0.3 + i * 0.014, 0.75], '#efe6cc'); [-1.25, -0.15, 0.95].forEach((x) => b.barre([x, y, -1.25], [x, y + 1.35, -1.25], 0.035, '#8a9a4c')); b.barre([-1.4, y + 1.3, -1.25], [1.1, y + 1.3, -1.25], 0.025, '#a8a858'); for (let i = 0; i < 16; i++) b.barre([1.3 + alea(-0.35, 0.35), y + 0.04 + 0.05 * (i % 4), -0.55 + alea(-0.2, 0.2)], [1.6 + alea(-0.2, 0.4), y + 0.05 + 0.05 * (i % 4), -0.3 + alea(-0.2, 0.2)], 0.03, ['#8a6a48', '#a8845c'][i % 2]);
  for (let i = 0; i < 15; i++) { const a = 2.2 + i * 0.13, r = 2.0 + 0.15 * (i % 2), x = Math.cos(a) * r * 1.05, z = -Math.abs(Math.sin(a)) * r; b.barre([x, y, z], [x + 0.04, y + alea(1.5, 2.3), z], 0.03, ['#7f9a48', '#94ac54'][i % 2]); for (let j = 0; j < 4; j++) buisson(b, x + alea(-0.12, 0.12), y + 1.0 + j * 0.3, z + alea(-0.1, 0.1), 0.09, '#7fa04c'); }
  figurine(b, { p: [X, y + 0.02, Z - 1.0], ry: -Math.PI / 2, h: 1.42, habit: '#3f6f84', bas: '#33586a', robe: true, bras: 'avant', peau: '#e0b48c', coiffe: 'bonnet', coiffeC: '#1c1a20' }); const gens = b.fini(); G.add(gens);
  const fm = mat('#f4ecd6', { side: THREE.DoubleSide, roughness: 0.9 }), pend = [-0.7, 0.4].map((x) => { const m = maille(new THREE.PlaneGeometry(0.86, 0.62, 10, 8).translate(0, -0.31, 0), fm, { p: [x, y + 1.3, -1.22] }); G.add(m); return m; });
  // Le tamis de bambou et la feuille qui se forme dessus
  const K = groupe(), kb = bati(), l = 0.98, p = 0.74; [1, -1].forEach((k) => kb.boite([l, 0.05, 0.045], [0, 0, k * p / 2], '#a87848').boite([0.045, 0.05, p], [k * l / 2, 0, 0], '#a87848')); for (let i = 0; i < 24; i++) kb.boite([0.012, 0.012, p], [-l / 2 + (i + 0.5) * l / 24, 0.012, 0], '#d8c078'); K.add(kb.fini()); G.add(K);
  const F = maille(new THREE.PlaneGeometry(0.88, 0.62, 12, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f6eed8', side: THREE.DoubleSide, roughness: 0.9, transparent: true })); G.add(F);
  const n = 40, go = semis(sph(0.016, 8, 6), new THREE.MeshPhysicalMaterial({ color: '#dfeef0', roughness: 0.1 }), n, () => {}, { ombre: false }); G.add(go);
  const B = boucle(11), e = nommer('Fibres et eau', [X, -0.74, Z + 0.7]), e2 = nommer('Une feuille', [1.35, -0.88, 1.2]); G.add(e, e2);
  return { g: G, R: 2.3, cy: -0.15, tangage: 0.38, lacet: 0.25, fixe: 5.4, jour: JOUR, voile: B.voile, maj: (t) => {
    const c = B(t), eau = y + H - 0.12, pl = lisse(0.8, 2.3, c), re = lisse(3, 5.2, c), ha = eau + 0.55 - 0.72 * pl + 0.8 * re, se = 0.07 * Math.sin(t * 9) * lisse(3.6, 4.2, c) * (1 - lisse(5.2, 5.8, c)), po = lisse(6.3, 8, c);
    K.position.set(X + se, ha, Z); K.rotation.set(0.45 * (1 - pl) - 0.05 * re, 0, se * 0.6);
    F.visible = c > 3.4; F.material.opacity = lisse(3.4, 4.4, c); F.position.set(X + se + (1.35 - X - se) * po, ha + 0.035 + 0.75 * Math.sin(Math.PI * po) + (y + 0.49 - ha) * po, Z + (0.75 - Z) * po); F.rotation.set(K.rotation.x * (1 - po), 0, 0.35 * Math.sin(Math.PI * po));
    go.placer((o, i) => { const k = (i / n * 3.7 + t * 1.35) % 1, on = re > 0.35 && c < 6.4 && ha > eau + 0.15; o.position.set(X + se + (((i * 0.618) % 1) - 0.5) * 0.9, ha - (ha - eau) * k * k, Z + (((i * 0.381) % 1) - 0.5) * 0.66); o.scale.setScalar(on ? (1 - 0.55 * lisse(4.5, 6.4, c)) : 1e-4); });
    foule(gens, (g) => { const a = -0.55 + 0.45 * (ha - eau); g.droit = g.gauche = c < 6 ? a : a * (1 - lisse(6, 7, c)) + 0.05; g.penche = 0.24 - 0.2 * re; g.tete = -0.45 * po; })(t); pend.forEach((m, i) => { m.rotation.x = 0.09 * Math.sin(t * 1.1 + i); }); e.voir(lisse(0.8, 1.4, c) * (1 - lisse(3, 3.6, c))); e2.voir(lisse(8, 8.6, c));
  } };
};

S.boussole = () => {
  const G = groupe(), y = -0.75, b = bati(); b.cyl(2.25, 2.2, 0.24, [0, y - 0.62, 0], '#6a4428', { n: 72 }).cyl(2.05, 2.05, 0.03, [0, y - 0.39, 0], '#8a5e3a', { n: 72 }); G.add(b.fini());
  // Le bol, gravé des vingt-quatre directions, tourne avec le navire ; l'aiguille, elle, garde le nord.
  const C = groupe(), dessin = toile(4, 4, (x, W) => { const c = W / 2; x.fillStyle = '#b98a4a'; x.fillRect(0, 0, W, W); x.translate(c, c); const an = (r, l) => { x.lineWidth = l; x.beginPath(); x.arc(0, 0, r * c, 0, TAU); x.stroke(); }; x.strokeStyle = '#3a2412'; an(0.985, 8); an(0.8, 5); an(0.66, 5); x.fillStyle = '#3a2412'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 24; i++) { x.save(); x.rotate(i / 24 * TAU); x.fillRect(-1.5, -0.8 * c, 3, 0.14 * c); if (i % 6 === 0) { x.beginPath(); x.moveTo(0, -0.95 * c); x.lineTo(0.05 * c, -0.83 * c); x.lineTo(-0.05 * c, -0.83 * c); x.fill(); } else { x.beginPath(); x.arc(0, -0.89 * c, (i % 3 ? 0.012 : 0.026) * c, 0, TAU); x.fill(); } x.restore(); } for (let i = 0; i < 120; i++) { x.save(); x.rotate(i / 120 * TAU); x.fillRect(-1, -0.8 * c, 2, 0.045 * c); x.restore(); } }, 256);
  const br = mat('#c08a48', { roughness: 0.32, metalness: 0.75 }); C.add(maille(new THREE.LatheGeometry([[0.01, -0.36], [0.9, -0.36], [1.35, -0.22], [1.72, 0.06], [1.75, 0.12], [1.68, 0.12], [1.62, 0.06]].map((q) => new THREE.Vector2(...q)), 90), br), maille(new THREE.RingGeometry(0.93, 1.66, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: dessin, roughness: 0.4, metalness: 0.35 }), { p: [0, 0.075, 0] }), maille(new THREE.CylinderGeometry(0.93, 0.8, 0.24, 72, 1, true), mat('#7a5428', { side: THREE.BackSide, roughness: 0.4, metalness: 0.6 }), { p: [0, -0.045, 0] }), maille(new THREE.TorusGeometry(0.94, 0.025, 10, 90).rotateX(Math.PI / 2), br, { p: [0, 0.085, 0] }));
  const uv = C.children[1].geometry.attributes; for (let i = 0; i < uv.uv.count; i++) uv.uv.setXY(i, 0.5 + uv.position.getX(i) / 3.32, 0.5 - uv.position.getZ(i) / 3.32); C.position.y = y; G.add(C);
  const w = maille(new THREE.CircleGeometry(0.93, 72).rotateX(-Math.PI / 2), rider(new THREE.MeshPhysicalMaterial({ color: '#2f7f8c', roughness: 0.08, clearcoat: 1 }), 0.4), { p: [0, y + 0.0, 0], ombre: false }); G.add(w);
  const N = groupe(), fer = mat('#5f6872', { roughness: 0.3, metalness: 0.7 }), rg = mat('#c8331f', { roughness: 0.4 }); [[1, rg], [-1, fer]].forEach(([k, m]) => N.add(maille(new THREE.ConeGeometry(0.075, 0.8, 4).rotateY(Math.PI / 4).scale(1, 1, 0.4).rotateX(-Math.PI / 2), m, { p: [0, 0.05, -0.4], r: k > 0 ? [0, 0, 0] : [0, Math.PI, 0] }))); N.children[1].position.z = 0.4; N.add(maille(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 28), mat('#c9a468', { roughness: 0.8 }), { p: [0, 0.01, 0] })); N.position.y = y + 0.05; G.add(N);
  // Lignes du champ magnétique terrestre
  const li = points(260, () => { const k = Math.floor(alea(0, 9)) - 4; return { p: [k * 0.42, 0, alea(-2.3, 2.3)], c: '#ffe0a0', s: alea(0.35, 0.9) }; }, 'float z = mod(2.3 - p.z + uT*.45, 4.6) - 2.3; p.z = -z; float u = z/2.3; p.y = -.15 + .42*(1.-u*u); p.x *= 1. + .22*(1.-u*u); al = .75*(1.-u*u*u*u);'); G.add(li);
  const nord = nommer('Nord', [0, y + 0.62, -1.9]), cap0 = nommer('Le navire tourne', [0, y + 0.45, 1.95]); G.add(nord, cap0);
  let av = 0, der = 0, ang = 0, vit = 0;
  return { g: G, R: 2.15, cy: -0.72, tangage: 0.72, lacet: 0.15, borne: 0.9, jour: { ...JOUR, f: 3, c: '#fff0d8' }, maj: (t) => {
    const cap = (q) => { const k = q % 14; return 0.9 * lisse(1.5, 4.2, k) - 2.0 * lisse(5.6, 9, k) + 1.1 * lisse(10.4, 13, k); }, a = cap(t), dt = Math.min(0.05, Math.max(0, t - av)); if (t < av) { ang = vit = 0; der = a; } av = t; vit += (a - der) * 0.55 / Math.max(dt, 0.008) * dt * 3 - (ang * 14 + vit * 1.7) * dt; der = a; ang += vit * dt;
    C.rotation.y = a; const r = 0.02 * Math.sin(t * 1.1); C.rotation.z = r; C.rotation.x = 0.015 * Math.sin(t * 0.8); N.rotation.y = ang + 0.02 * Math.sin(t * 1.7); N.position.y = y + 0.05 + 0.008 * Math.sin(t * 1.4); li.userData.maj(t); const tr = Math.abs(cap(t + 0.05) - a) > 0.004 ? 1 : 0; cap0.v = (cap0.v || 0) + (tr - (cap0.v || 0)) * 0.08; cap0.voir(cap0.v);
  } };
};

S.imprimerie = () => {
  const s = socle({ r: 2.4, dessus: '#9a7650', dessus2: '#8a6844', flanc: '#5a4030', relief: 0.0 }), G = groupe(s), b = bati(), y = -1.1, Z = 0;
  // Le bâti de bois, l'écrou et les patins
  [0.78, -0.78].forEach((z) => b.boite([0.24, 2.5, 0.2], [0, y, z], '#7a4e2c').boite([0.9, 0.14, 0.26], [0, y, z], '#6a4224')); b.boite([0.36, 0.3, 1.9], [0, y + 2.42, 0], '#6a4224').boite([0.3, 0.26, 1.4], [0, y + 1.72, 0], '#8a5a34').boite([0.42, 0.1, 2.0], [0, y + 2.7, 0], '#8a5a34').boite([3.1, 0.1, 0.62], [0.35, y + 0.72, 0], '#8a5a34'); [[-1.05, 0.22], [-1.05, -0.22], [1.75, 0.22], [1.75, -0.22]].forEach(([x, z]) => b.boite([0.11, 0.72, 0.11], [x, y, z], '#6a4224')); [0.2, -0.2].forEach((z) => b.boite([3.1, 0.03, 0.05], [0.35, y + 0.82, z], '#a8a49c'));
  // Casse de caractères et feuilles
  b.dans([-1.45, y + 0.55, -1.15], [0.35, 0.5, 0], 1, () => { b.boite([1.0, 0.07, 0.7], [0, 0, 0], '#6a4224'); for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) b.boite([0.12, 0.03, 0.11], [-0.42 + i * 0.14, 0.06, -0.27 + j * 0.135], ['#8f9296', '#a4a7aa', '#c9b48c'][(i + j) % 3]); }); [[-1.75, -1.35], [-1.15, -1.0]].forEach(([x, z]) => b.boite([0.09, 0.6, 0.09], [x, y, z], '#5a3a22')); b.boite([0.8, 0.42, 0.62], [1.35, y, 1.3], '#7a5030');
  figurine(b, { p: [-0.62, y, 1.22], ry: 0.75, h: 1.5, habit: '#7a3028', bas: '#3a3a44', bras: 'avant', peau: '#e0b48c', coiffe: 'bonnet', coiffeC: '#2f3a4a' }); const gens = b.fini(); G.add(gens);
  // La vis, le levier et la platine
  const V = groupe(), vb = bati(); vb.cyl(0.1, 0.1, 1.05, [0, 0.12, 0], '#a88a5c', { n: 20 }); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU * 5; vb.geo(sph(0.03, 8, 6), '#8a6c44', [Math.cos(a) * 0.1, 0.45 + i / 44 * 0.65, Math.sin(a) * 0.1]); } vb.barre([0, 0.3, 0], [0.05, 0.3, 1.35], 0.032, '#6a4224').boule(0.05, [0.05, 0.3, 1.35], '#4a2e1a'); V.add(vb.fini()); G.add(V);
  const Pl = groupe(), pb = bati(); pb.boite([0.86, 0.12, 0.62], [0, 0, 0], '#8a5a34').boite([0.3, 0.12, 0.3], [0, 0.12, 0], '#6a4224'); Pl.add(pb.fini()); G.add(Pl);
  // Le chariot : la forme encrée et la feuille
  const page = toile(0.8, 0.56, (x, W, H) => { x.fillStyle = '#f4ead0'; x.fillRect(0, 0, W, H); [0.09, 0.55].forEach((u, c) => { for (let l = 0; l < 17; l++) { let p = u * W + (l < 4 && !c ? W * 0.1 : 0); const fin = (u + 0.36) * W; while (p < fin) { const m = Math.min(fin - p, W * alea(0.02, 0.06)); x.fillStyle = l % 7 === 3 && p < u * W + 30 ? '#a8242c' : '#241a14'; x.fillRect(p, H * (0.1 + l * 0.047), m, H * 0.024); p += m + W * 0.009; } } }); x.fillStyle = '#a8242c'; x.fillRect(W * 0.09, H * 0.09, W * 0.085, H * 0.185); x.fillStyle = '#e8b83c'; x.fillRect(W * 0.107, H * 0.12, W * 0.05, H * 0.125); x.strokeStyle = '#2f5f7f'; x.lineWidth = 4; x.strokeRect(W * 0.05, H * 0.05, W * 0.9, H * 0.9); }, 640);
  const Ch = groupe(), hb = bati(); hb.boite([0.95, 0.06, 0.66], [0, 0, 0], '#6a4224').boite([0.82, 0.05, 0.56], [0, 0.06, 0], '#5a5e62'); for (let i = 0; i < 17; i++) [-0.2, 0.2].forEach((x) => hb.boite([0.32, 0.012, 0.014], [x, 0.108, -0.23 + i * 0.028], '#17171a')); Ch.add(hb.fini({ roughness: 0.5 })); G.add(Ch);
  const pg = new THREE.PlaneGeometry(0.8, 0.56, 14, 8).rotateX(-Math.PI / 2), face = new THREE.MeshStandardMaterial({ map: page, roughness: 0.9, side: THREE.DoubleSide }), vierge = mat('#f4ead0', { side: THREE.DoubleSide, roughness: 0.9 }), F = groupe(maille(pg, vierge)), F2 = maille(pg, face); G.add(F, F2);
  const pile = semis(new THREE.BoxGeometry(0.8, 0.012, 0.56), mat('#f0e6cc'), 24, (o, i) => { o.position.set(1.35 + alea(-0.015, 0.015), y + 0.43 + i * 0.012, 1.3); o.rotation.y = alea(-0.04, 0.04); }); const dessus = maille(pg, face, { p: [1.35, y + 0.43 + 24 * 0.012, 1.3] }); G.add(pile, dessus);
  const B = boucle(9.6), base = y + 0.86;
  return { g: G, R: 2.35, cy: 0.2, tangage: 0.24, lacet: 0.5, fixe: 7.3, jour: { ...JOUR, c: '#ffeacc', f: 3.1, a: 1.5 }, voile: B.voile, maj: (t) => {
    const c = B(t), en = lisse(1.3, 2.5, c), so = lisse(5.0, 6.2, c), x = 1.3 * (1 - en + so), pr = lisse(2.8, 3.7, c) * (1 - lisse(4.2, 4.9, c)), vo = lisse(6.4, 8.6, c), po = lisse(0.2, 1.1, c);
    Ch.position.set(x, base, 0); V.rotation.y = -0.45 + 1.25 * pr; V.position.y = y + 1.28 - 0.155 * pr; Pl.position.y = y + 1.17 - 0.155 * pr;
    const feu = base + 0.128; F.visible = c < 3.75; F.position.set(x, feu + 0.6 * (1 - po), 0); F.rotation.z = 0.25 * (1 - po); F2.visible = c >= 3.75; F2.position.set(x + (1.35 - x) * vo, feu + 0.95 * Math.sin(Math.PI * Math.min(1, vo * 0.9 + 0.0)) * (1 - vo * 0.55) + (y + 0.735 - feu) * vo, 1.3 * vo); F2.rotation.set(0.5 * Math.sin(Math.PI * vo), 0, 0.3 * Math.sin(Math.PI * vo));
    foule(gens, (g) => { g.droit = 0.75 + 0.12 * pr; g.gauche = 0.45; g.penche = 0.08 + 0.14 * pr; g.cap = 0.75 - 0.35 * pr; g.tete = 0.35 * vo; })(t);
  } };
};

S.telescope = () => {
  const s = socle({ r: 2.3, dessus: '#4a5a4c', dessus2: '#3f4c48', flanc: '#2c2c34', relief: 0.05 }), G = groupe(s, etoiles(600)), A = groupe(), y = -1.08;
  // Le tube, coupé en deux pour voir les lentilles. Le ciel est du côté de +x.
  const t0 = -1.15, t1 = 1.15, r0 = 0.15, r1 = 0.25, tb = mat('#8a3428', { roughness: 0.5, side: THREE.DoubleSide }), or = mat('#d9a848', { roughness: 0.25, metalness: 0.85, side: THREE.DoubleSide });
  const demi = (a, z, ra, rz, m, e = 1.12) => maille(new THREE.CylinderGeometry(rz, ra, z - a, 48, 1, true, Math.PI * 0.5 - 0.1, Math.PI * e).rotateZ(-Math.PI / 2).translate((a + z) / 2, 0, 0), m); A.add(demi(t0 + 0.2, t1 - 0.05, r0 + 0.04, r1, tb));
  [[t0 + 0.22, r0 + 0.055], [-0.2, 0.225], [0.5, 0.245]].forEach(([x, r]) => A.add(demi(x, x + 0.09, r, r, or))); A.add(maille(new THREE.TorusGeometry(r1 + 0.015, 0.032, 12, 48).rotateY(Math.PI / 2), or, { p: [t1 - 0.03, 0, 0] }), maille(new THREE.TorusGeometry(0.125, 0.03, 12, 40).rotateY(Math.PI / 2), or, { p: [t0 + 0.02, 0, 0] }), demi(t0, t0 + 0.24, 0.13, 0.13, or));
  const verre = new THREE.MeshPhysicalMaterial({ color: '#c4ecff', transparent: true, opacity: 0.55, roughness: 0.04, clearcoat: 1, emissive: '#4a90b0', emissiveIntensity: 0.35, depthWrite: false }); A.add(maille(sph(0.235, 36, 24), verre, { p: [t1 - 0.03, 0, 0], s: [0.2, 1, 1], ombre: false }));
  const cc = maille(new THREE.LatheGeometry([[0, -0.012], [0.06, -0.022], [0.115, -0.05], [0.115, 0.05], [0.06, 0.022], [0, 0.012]].map((q) => new THREE.Vector2(...q)), 40).rotateZ(Math.PI / 2), verre, { p: [t0 + 0.12, 0, 0], ombre: false }); A.add(cc);
  // Les rayons : parallèles à l'arrivée, resserrés par la grande lentille, redressés par la petite.
  const rm = new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }), N = 5, f0 = 0.19, f1 = 0.055; for (let i = 0; i < N; i++) { const k = (i / (N - 1)) * 2 - 1, P = [[3.0, k * f0, 0], [t1 - 0.03, k * f0, 0], [t0 + 0.12, k * f1, 0], [t0 - 0.55, k * f1, 0]].map((q) => new V3(...q)); for (let j = 0; j < 3; j++) A.add(maille(new THREE.TubeGeometry(new THREE.LineCurve3(P[j], P[j + 1]), 1, 0.006, 5), rm, { ombre: false })); }
  const ph = points(110, () => ({ p: [Math.floor(alea(0, N)) / (N - 1) * 2 - 1, 0, 0], c: '#fff0b0', s: alea(0.7, 1.3) }), `float k = p.x, x = 3. - mod(aG*4.7 + uT*1.1, 4.7), u = smoothstep(${(t0 + 0.12).toFixed(2)}, ${(t1 - 0.03).toFixed(2)}, x), l = clamp((x - ${(t0 + 0.12).toFixed(2)})/${(t1 - t0 - 0.15).toFixed(2)}, 0., 1.); p = vec3(x, k*mix(${f1}, ${f0}, l), 0.); al = smoothstep(3., 2.5, x)*smoothstep(-1.7, -1.4, x);`); A.add(ph); A.rotation.z = 0.42; A.position.set(-0.45, -0.05, 0.35); G.add(A);
  const b = bati(), pi = [-0.45, -0.2, 0.35]; [[-1.05, 0.75], [0.15, 0.85], [-0.45, -0.45]].forEach(([x, z]) => b.barre([pi[0], pi[1], pi[2] - 0.12], [x, y, z], 0.035, '#8a5e38', 8)); b.boule(0.075, [pi[0], pi[1] - 0.02, pi[2] - 0.12], '#d9a848').barre([-0.8, -0.72, 0.42], [-0.1, -0.72, 0.42], 0.018, '#7a5030');
  figurine(b, { p: [-1.78, y + 0.02, 0.4], ry: 0, h: 0.78, habit: '#2c2c34', bas: '#2c2c34', robe: true, peau: '#e0b48c', coiffeC: '#6a5a4a', plus: (q, pour) => pour('tete', () => q.geo(sph(0.05, 12, 10), '#6a5a4a', [0.055, 0.88, 0], undefined, [0.7, 1.3, 0.9])) }); const gens = b.fini(); G.add(gens);
  // Ce que voit l'observateur : Jupiter et ses quatre grandes lunes
  const J = groupe(), jt = toile(2, 1, (x, W, H) => { for (let i = 0; i < H; i++) { const v = i / H, k = 0.5 + 0.5 * Math.sin(v * 34 + 2 * Math.sin(v * 9)); x.fillStyle = `rgb(${196 + 44 * k},${150 + 62 * k},${108 + 74 * k})`; x.fillRect(0, i, W, 1); } x.fillStyle = 'rgba(190,84,52,.85)'; x.beginPath(); x.ellipse(W * 0.32, H * 0.64, W * 0.05, H * 0.05, 0, 0, TAU); x.fill(); }, 256), ju = maille(sph(0.3, 40, 28), new THREE.MeshStandardMaterial({ map: jt, roughness: 0.9 }), { s: [1, 0.94, 1], ombre: false }); J.add(ju);
  J.add(maille(new THREE.CircleGeometry(0.98, 64), new THREE.MeshBasicMaterial({ color: '#070a14' }), { p: [0, 0, -0.42], ombre: false }), maille(new THREE.TorusGeometry(0.99, 0.035, 12, 80), or, { p: [0, 0, -0.4] })); const lu = [0.42, 0.55, 0.7, 0.86].map((r, i) => { const m = maille(sph(0.035, 14, 10), new THREE.MeshStandardMaterial({ color: ['#f0dc90', '#e8e0d0', '#c9bca8', '#a89c90'][i], emissive: '#887860', emissiveIntensity: 0.7 }), { ombre: false }); J.add(m); return [m, r]; }); J.position.set(1.12, 1.35, -0.55); G.add(J);
  const e = nommer('Jupiter et ses lunes', [1.3, 0.05, -0.3], CLAIR); G.add(e);
  return { g: G, R: 2.4, cy: 0.35, tangage: 0.08, lacet: 0, borne: 0.55, jour: { c: '#dfe8ff', f: 2.3, ciel: '#8fa8d8', sol: '#3a3a44', a: 1.7, pos: [1.5, 3, 5] }, maj: (t) => { ph.userData.maj(t); G.children[1].userData.maj(t); ju.rotation.y = t * 0.5; lu.forEach(([m, r], i) => { const a = t * 0.85 / (r / 0.42) ** 1.5 + i * 1.9; m.position.set(Math.cos(a) * r, 0.05 * Math.sin(a), Math.sin(a) * 0.38); }); foule(gens, (g, i, u) => { g.penche = 0.1 + 0.02 * Math.sin(u * 0.7); g.droit = 0.9 + 0.05 * Math.sin(u * 0.5); })(t); } };
};
