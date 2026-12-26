// Une fonction par scène. Chacune renvoie :
//   g      : le groupe d'objets 3D
//   maj    : (t) => animation, t en secondes (facultatif)
//   R      : rayon à faire tenir dans le cadre ; cy : hauteur visée
//   lacet, tangage : angle de vue de départ (radians)
//   jour   : { c, f, ciel, sol, a, pos } réglages de lumière (facultatif)
//   fixe   : instant montré quand les animations sont désactivées
import {
  THREE, TAU, lisse, semer, alea, bruit, mat, maille, onduler, creature, tache, socle, semis, caillou,
  bouffees, points, etoiles, plancton, halo, planete, rider, groupe, tube, feuille, sculpter, cap, ell,
} from './kit.js';
import { deuxFaces, detailler } from './matiere.js';
import { hominine } from './humains.js';
import { bati, feuillage, sapin } from './batir.js';

const S = {};
export default S;
const sph = (r, a = 32, b = 22) => new THREE.SphereGeometry(r, a, b);
const lueur = (c, i = 1, o = {}) => mat('#000', { emissive: c, emissiveIntensity: i, ...o });
const disque = (rmin, rmax) => { const f = alea(0, TAU), r = Math.sqrt(alea(rmin * rmin, rmax * rmax)); return [Math.cos(f) * r, Math.sin(f) * r]; };
const tout = (...l) => (t) => l.forEach((x) => (typeof x === 'function' ? x : x.userData.maj)(t));

/* ---------- Cosmos ---------- */

S.bigbang = () => {
  const C = ['#fff4d6', '#ffd08a', '#ff9d5c', '#ff6a4d', '#f04f6b', '#ffe7c4'];
  const p = points(9000, () => {
    const u = alea(-1, 1), f = alea(0, TAU), q = Math.sqrt(1 - u * u), r = Math.cbrt(alea(0.0004, 1)) * 3.1;
    const d = [q * Math.cos(f), u, q * Math.sin(f)], fil = 1 + 0.42 * bruit(d[0] * 2.6, d[1] * 2.6, d[2] * 2.6 + r);
    return { p: d.map((v) => v * r * fil), c: C[Math.floor(alea(0, 6))], s: alea(0.5, 1.7) * (alea() < 0.03 ? 2.6 : 1) };
  }, `float k = fract(uT/16. + .22); float e = 1.-pow(1.-k, 3.2); p *= e*1.12 + .012; float a = uT*.08/(length(position)*.6+.5); p.xz = mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
     s *= mix(2.4, 1., smoothstep(0.,.35,k)); al = (1.-smoothstep(.86,1.,k)) * (.5+.5*sin(aG*50.+uT*2.)*.5+.25); vC = mix(vec3(1.,.95,.85), aC, smoothstep(.02,.4,k));`);
  const a = halo('#ffd9a0', 7, 1), b = halo('#ff6a4d', 9, 0.5);
  return { g: groupe(b, a, p), R: 2.7, tangage: 0.25, fixe: 6, maj: (t) => { p.userData.maj(t); const k = (t / 16 + 0.22) % 1; a.force.value = 1.5 * Math.exp(-k * 5) + 0.12; b.force.value = 0.5 * (1 - k); } };
};

S.galaxie = () => {
  const C = ['#9fe3e6', '#d9f4ff', '#6fb9d6', '#ffffff', '#ff9fa8'];
  const p = points(12000, (i) => {
    if (i < 2600) { const r = Math.abs(alea(-1, 1) * alea()) * 0.95, u = alea(-1, 1), f = alea(0, TAU), q = Math.sqrt(1 - u * u); return { p: [r * q * Math.cos(f), r * u * 0.62, r * q * Math.sin(f)], c: ['#ffe9c4', '#ffd49a', '#fff6e6'][i % 3], s: alea(0.5, 1.4) }; }
    const r = 0.35 + 2.35 * Math.pow(alea(), 0.75), br = i % 2, e = (alea(-1, 1) ** 3) * 1.5 + alea(-0.12, 0.12), f = br * Math.PI + Math.log(r + 0.25) * 2.9 + e;
    return { p: [Math.cos(f) * r, alea(-1, 1) ** 3 * 0.17, Math.sin(f) * r], c: C[Math.floor(alea() ** 1.6 * 5)], s: alea(0.35, 1.25) * (alea() < 0.02 ? 2.6 : 1) };
  }, 'float a = uT*.055; p.xz = mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; al = .62+.3*sin(aG*80.+uT);');
  const loin = groupe(...[[-3.2, 2, -5], [3.6, 2.5, -7], [2.9, -2.1, -4]].map((q, i) => { const m = halo(['#a8e4ea', '#ffd9b0', '#b6d8ff'][i], 0.8, 0.9); m.position.set(...q); return m; }));
  return { g: groupe(p, halo('#ffdca8', 3, 0.8), loin, etoiles(350)), R: 2.75, tangage: 0.62, maj: p.userData.maj };
};

const disquePoussiere = (n, a, b, C) => points(n, () => { const r = a + (b - a) * alea() ** 0.8, f = alea(0, TAU); return { p: [Math.cos(f) * r, alea(-1, 1) ** 3 * 0.09 * r, Math.sin(f) * r], c: C[Math.floor(alea(0, C.length))], s: alea(0.4, 1.6) }; },
  'float r = length(p.xz); float a = uT*.55/pow(r,1.5); p.xz = mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; al = (.5+.5*smoothstep(.0,.4,abs(sin(r*5.2)))) * .8;');

S.soleil = () => {
  const s = planete('soleil', 0.95), d = disquePoussiere(9000, 1.35, 3.5, ['#ff9b52', '#ffcf8f', '#c9562a', '#ffe9c9', '#8a3a20']);
  const boules = semis(caillou(1, 1), mat('#a5623c', { roughness: 1 }), 26, () => {});
  const o = Array.from({ length: 26 }, () => [alea(1.6, 3.3), alea(0, TAU), alea(0.02, 0.075)]);
  const maj = (t) => { s.userData.maj(t); d.userData.maj(t); s.rotation.y = t * 0.08; boules.placer((x, i) => { const [r, f, k] = o[i], a = f + t * 0.55 / r ** 1.5; x.position.set(Math.cos(-a) * r, 0, Math.sin(-a) * r); x.scale.setScalar(k); x.rotation.set(t * 0.3, a, 0); }); };
  return { g: groupe(s, halo('#ff9a3c', 4.6, 0.85), halo('#ffe0a0', 2.7, 0.7), d, boules, etoiles(350)), R: 2.75, tangage: 0.42, maj };
};

const cailloux = (n, f, c = '#8a5a48') => semis(caillou(1, 1), mat(c, { roughness: 1 }), n, f);

S.terreFondue = () => {
  const p = planete('fondue', 1.55, { air: '#ff6a2c', aire: 0.75 });
  const o = Array.from({ length: 34 }, () => ({ f: alea(0, TAU), r: alea(2.1, 3.4), y: alea(-0.5, 0.5), k: alea(0.03, 0.13), v: alea(0.05, 0.12) }));
  const orb = cailloux(34, (x, i) => { x.scale.setScalar(o[i].k); });
  const M = Array.from({ length: 5 }, (_, i) => ({ d: new THREE.Vector3(alea(-1, 1), alea(-0.5, 0.8), alea(0.2, 1)).normalize(), q: i / 5, l: halo('#ffc070', 1, 0) }));
  const met = cailloux(5, () => {}, '#c77a4a');
  const maj = (t) => {
    p.userData.maj(t); p.rotation.y = t * 0.06;
    orb.placer((x, i) => { const a = o[i], f = a.f + t * a.v; x.position.set(Math.cos(f) * a.r, a.y * Math.sin(f + i), Math.sin(f) * a.r); x.rotation.set(f * 3, f * 2, 0); x.scale.setScalar(a.k); });
    met.placer((x, i) => { const m = M[i], k = (t * 0.16 + m.q) % 1, r = 4.2 - Math.min(k / 0.6, 1) * 2.65; x.position.copy(m.d).multiplyScalar(r); x.scale.setScalar(k < 0.6 ? 0.1 : 0.0001); m.l.position.copy(m.d).multiplyScalar(1.6); const z = Math.max(0, 1 - Math.abs(k - 0.63) / 0.14); m.l.force.value = z * 1.4; m.l.scale.setScalar(0.6 + (k > 0.6 ? (k - 0.6) * 5 : 0)); });
  };
  return { g: groupe(p, orb, met, ...M.map((m) => m.l), halo('#ff5a1c', 5.2, 0.4), etoiles(350)), R: 2.45, tangage: 0.2, fixe: 3.8, maj };
};

S.lune = () => {
  const T = planete('fondue', 1.25, { air: '#ff7a3c', aire: 0.6 }), th = planete('roche', 0.62, { air: '#ffb27a', aire: 0.3 }), L = planete('roche', 0.42, { air: '#fff', aire: 0.05 });
  const ec = halo('#ffe2b0', 6, 0), n = 420;
  const D = Array.from({ length: n }, () => { const f = alea(-1.1, 1.1) + 0.2, r = 1.75 + alea() ** 1.4 * 1.55; return { f, r, y: alea(-1, 1) ** 3 * 0.35, k: alea(0.012, 0.07), v: alea(0.8, 1.15) }; });
  const deb = cailloux(n, () => {}, '#b97a5a'), braise = deb.material; braise.emissive = new THREE.Color('#ff5a1c');
  const G = groupe(T, th, L, deb, ec, etoiles(450)), im = new THREE.Vector3(1.02, 0.62, 0.35);
  const maj = (t) => {
    const k = t % 18; T.userData.maj(t); T.rotation.y = t * 0.12;
    const a = Math.min(k / 3.2, 1); th.visible = k < 3.45;
    th.position.set(4.6 - (4.6 - im.x) * a, 2.2 - (2.2 - im.y) * a, 0.35); th.scale.setScalar(1 - lisse(3.1, 3.45, k)); th.rotation.y = t * 0.5;
    ec.position.copy(im); ec.force.value = 2.2 * lisse(2.95, 3.25, k) * (1 - lisse(3.3, 5.6, k));
    braise.emissiveIntensity = 1.6 * (1 - lisse(3.6, 8.5, k));
    const e = lisse(3.1, 5.2, k), c = lisse(8, 14, k), fL = 1.0 + (k - 3) * 0.24, pL = [Math.cos(fL) * 2.55, 0.18 * Math.sin(fL), -Math.sin(fL) * 2.55];
    deb.visible = k > 3.1;
    deb.placer((x, i) => { const d = D[i], f = d.f + (k - 3) * 0.62 * d.v / Math.sqrt(d.r / 2) + (k - 3) * 0.06 * i / n; const P = [Math.cos(f) * d.r, d.y, -Math.sin(f) * d.r], q = lisse(i / n * 0.55, i / n * 0.55 + 0.45, c); x.position.set(...P.map((v, j) => im.getComponent(j) + (v - im.getComponent(j)) * e).map((v, j) => v + (pL[j] - v) * q)); x.scale.setScalar(d.k * (q > 0.97 ? 0.001 : 1)); x.rotation.set(f * 4, f * 3, 0); });
    L.visible = c > 0.05; L.position.set(...pL); L.scale.setScalar(0.25 + 0.75 * lisse(0.05, 0.95, c)); L.rotation.y = -fL;
  };
  return { g: G, R: 2.7, tangage: 0.32, fixe: 6.5, maj };
};

const planeteScene = (genre, o = {}, extra = []) => () => {
  const p = planete(genre, 1.9, o), g = groupe(p, ...extra.map((f) => f()), etoiles(o.nb ?? 420));
  return { g, R: 2.2, tangage: 0.16, maj: (t) => { p.userData.maj(t); p.rotation.y = t * 0.05; } };
};
S.oceans = planeteScene('ocean', { air: '#7cd0f0', aire: 1.1 }, [() => { const l = planete('roche', 0.3, { aire: 0 }); l.position.set(-2.2, 1.55, -1.6); return l; }]);
S.neige = planeteScene('neige', { air: '#ffffff', aire: 0.7, nb: 0 });

/* ---------- Fonds marins ---------- */

const MER = { c: '#f6fff4', f: 3.0, ciel: '#c4ece8', sol: '#3a6a70', a: 1.7, pos: [2, 7, 3] };

S.sources = () => {
  const s = socle({ dessus: '#3d4a49', dessus2: '#6a6350', flanc: '#1f2c2e', relief: 0.2 });
  const ch = [[0, 0, 2.1, 0.42], [-0.95, 0.5, 1.35, 0.32], [0.9, -0.35, 1.6, 0.33], [0.75, 0.85, 0.75, 0.24], [-0.5, -0.9, 1.0, 0.28]];
  const G = groupe(s);
  ch.forEach(([x, z, h, r], i) => {
    const F = [cap([0, -0.2, 0], [0, h, 0], r * 1.25, r * 0.42, '#5a5148', { k: 0.1 })];
    for (let j = 0; j < 14; j++) { const f = alea(0, TAU), y = alea(0, h * 0.95), q = r * (1.15 - 0.75 * y / h); F.push(ell([Math.cos(f) * q, y, Math.sin(f) * q], [alea(0.06, 0.15), alea(0.08, 0.2), alea(0.06, 0.15)], ['#8a7a58', '#6b5a4a', '#b08a4c', '#4a4542'][j % 4], { k: 0.07 })); }
    F.push(ell([0, h + 0.03, 0], [r * 0.3, 0.12, r * 0.3], '#ff9a4a', { creux: 1, k: 0.04 }));
    const m = creature(F, { n: 70, motif: tache(8, 0.4), p: [x, s.h(x, z), z] }); G.add(m);
    const f = bouffees(12, mat('#26383a', { transparent: true, opacity: 0.55, roughness: 1, depthWrite: false }), (o, k, n) => { o.position.set(x + Math.sin(n * 2.1 + k * 4) * 0.16 * k, s.h(x, z) + h + 0.1 + k * (1.5 + r), z + Math.cos(n * 1.7 + k * 3) * 0.16 * k); o.scale.setScalar((0.07 + k * 0.32) * (1 - lisse(0.75, 1, k)) + 0.001); }, { vit: 0.13 + i * 0.012 });
    G.add(f, Object.assign(halo('#ff8a3c', 0.75, 0.55), {})); G.children.at(-1).position.set(x, s.h(x, z) + h + 0.05, z);
    G.userData[i] = f;
  });
  const v = points(500, () => { const f = alea(0, TAU), r = alea(0.3, 1.9); return { p: [Math.cos(f) * r, alea(-0.9, 1.9), Math.sin(f) * r], c: ['#9bffd2', '#d2ffe9', '#5fe0b8'][Math.floor(alea(0, 3))], s: alea(0.5, 1.5) }; }, 'p.x += sin(uT*.5+aG*50.)*.2; p.z += cos(uT*.4+aG*90.)*.2; p.y += sin(uT*.3+aG*30.)*.15; al = .35+.55*pow(.5+.5*sin(uT*1.3+aG*80.),3.);');
  return { g: groupe(G, v), R: 2.5, cy: 0.4, jour: { ...MER, f: 1.7 }, maj: tout(v, ...Object.values(G.userData)) };
};

S.cyanobacteries = () => {
  const G = groupe(), m = [];
  const C = ['#3fb98a', '#59d4a0', '#2f9d86', '#7be0a4'];
  for (let i = 0; i < 9; i++) {
    const nb = 20 + (i % 3) * 4, a = alea(0, TAU), yy = -1.5 + i * 0.38, zz = alea(-1.5, 1.2), ph = alea(0, 6);
    const mt = mat(C[i % 4], { roughness: 0.3, transparent: true, opacity: 0.93, emissive: C[i % 4], emissiveIntensity: 0.12 });
    const f = semis(sph(0.13, 18, 14), mt, nb, () => {});
    const heter = 5 + (i * 3) % 9;
    m.push((t) => f.placer((o, j) => { const u = (j - nb / 2) * 0.2; o.position.set(Math.cos(a) * u - Math.sin(a) * 0.28 * Math.sin(u * 1.5 + ph + t * 0.6), yy + 0.3 * Math.sin(u * 1.1 + ph * 2 + t * 0.45), zz + Math.sin(a) * u * 0.6 + 0.2 * Math.cos(u * 1.6 + t * 0.4)); o.scale.setScalar(j === heter ? 1.45 : 0.95 + 0.06 * Math.sin(j)); return j === heter ? '#fff6b8' : '#ffffff'; }));
    G.add(f);
  }
  const b = bouffees(60, new THREE.MeshPhysicalMaterial({ color: '#dffcff', transparent: true, opacity: 0.32, roughness: 0.05, clearcoat: 1, depthWrite: false }), (o, k, i) => { o.position.set(Math.sin(i * 12.9) * 2.2 + Math.sin(k * 9 + i) * 0.08, -2.3 + k * 5, Math.cos(i * 7.3) * 1.6); o.scale.setScalar((0.035 + 0.075 * ((i * 0.618) % 1)) * (0.5 + k * 0.7)); }, { vit: 0.09 });
  G.add(b, plancton(150));
  return { g: G, R: 2.3, jour: { c: '#fffbe0', f: 3, ciel: '#c8fff0', sol: '#0a5a50', a: 1.8, pos: [1, 7, 2] }, maj: tout(b, ...m) };
};

S.cellule = () => {
  const G = groupe(), peau = new THREE.MeshPhysicalMaterial({ color: '#ff9fb8', transparent: true, opacity: 0.2, roughness: 0.18, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const g = sph(2.05, 72, 48), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(P, i), k = 1 + 0.07 * bruit(v.x, v.y, v.z); P.setXYZ(i, v.x * k, v.y * k * 0.9, v.z * k); }
  g.computeVertexNormals();
  const memb = maille(g, peau, { ombre: false, recoit: false }); memb.renderOrder = 5;
  const noy = maille(sph(0.78, 48, 32), new THREE.MeshPhysicalMaterial({ color: '#8f3f8a', transparent: true, opacity: 0.55, roughness: 0.3, clearcoat: 0.6, depthWrite: false }), { p: [-0.25, 0.12, 0], ombre: false }); noy.renderOrder = 3;
  const adn = []; for (let i = 0; i < 90; i++) { const a = i * 0.62; adn.push([-0.25 + 0.5 * Math.sin(a) * Math.cos(a * 0.37), 0.12 + 0.5 * Math.sin(a * 0.53), 0.5 * Math.cos(a) * Math.cos(a * 0.29)]); }
  const fil = maille(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(adn.map((p) => new THREE.Vector3(...p))), 420, 0.028, 6), mat('#ffd3f0', { roughness: 0.4, emissive: '#c03a90', emissiveIntensity: 0.3 }), { ombre: false });
  const mito = groupe();
  for (let i = 0; i < 9; i++) {
    const f = i / 9 * TAU + 0.3, r = 1.32 + (i % 2) * 0.12, y = Math.sin(i * 2.3) * 0.75, q = Math.sqrt(Math.max(0.2, 1 - (y / 1.8) ** 2));
    const F = [cap([-0.17, 0, 0], [0.17, 0, 0], 0.16, 0.16, '#ff8a3c', { k: 0.02 })];
    for (let j = -2; j <= 2; j++) F.push(cap([j * 0.085, 0.15, (j % 2 ? 0.1 : -0.12)], [j * 0.085, 0.15, (j % 2 ? -0.16 : 0.16)], 0.026, 0.026, '#ffe0a0', { k: 0.012 }));
    const m = creature(F, { n: 44, rug: 0.35, p: [Math.cos(f) * r * q, y, Math.sin(f) * r * q], r: [f, f * 1.7, 0.5 * i], ombre: false }); mito.add(m);
  }
  const grains = semis(sph(0.045, 10, 8), mat('#ffd0dc', { roughness: 0.4 }), 150, (o, i) => { const u = alea(-1, 1), f = alea(0, TAU), q = Math.sqrt(1 - u * u), r = alea(0.95, 1.75); o.position.set(q * Math.cos(f) * r, u * r * 0.85, q * Math.sin(f) * r); o.scale.setScalar(alea(0.5, 1.4)); return ['#ffd0dc', '#ffe9b0', '#c9a0ff'][i % 3]; }, { ombre: false });
  G.add(fil, noy, mito, grains, memb);
  return { g: groupe(G, plancton(110, '#ffd7e2')), R: 2.25, jour: { c: '#fff', f: 2.6, ciel: '#ffd7e4', sol: '#5a1a3c', a: 2 }, maj: (t) => { mito.rotation.y = t * 0.07; grains.rotation.y = -t * 0.04; mito.children.forEach((m, i) => { m.rotation.x += 0.002 * Math.sin(t + i); }); memb.scale.set(1 + 0.018 * Math.sin(t * 0.9), 1 + 0.018 * Math.cos(t * 0.8), 1); } };
};

const algues = (s, n, c, zone, L = 0.8) => {
  const m = mat(c, { side: THREE.DoubleSide, roughness: 0.6 }), maj = onduler(m, { axe: 'x', selon: 'y', amp: 0.09, freq: 2.4, vit: 1.4, depuis: 0 });
  const x = semis(feuille(1, 0.07, 0.1), m, n, (o) => { const [a, b] = disque(...zone); o.position.set(a, s.h(a, b) - 0.03, b); o.rotation.y = alea(0, TAU); o.scale.setScalar(alea(0.5, 1) * L); });
  x.userData.maj = maj; return x;
};

S.ediacara = () => {
  const s = socle({ dessus: '#b7a67e', dessus2: '#8f9a80', flanc: '#4c5a52', relief: 0.1 });
  const dick = (k) => {
    const F = [ell([0, 0, 0], [1, 0.13, 0.72], '#b5563f', { k: 0.03 })];
    for (let i = -11; i <= 11; i++) { const x = i / 11.5, w = Math.sqrt(1 - x * x) * 0.7; F.push(cap([x * 0.72, 0.105 * (1 - x * x * 0.6), 0.03], [x * 0.98, 0.02, w], 0.03, 0.022, i % 2 ? '#d8795a' : '#c9674c', { m: 1, k: 0.012 })); }
    F.push(cap([-0.75, 0.09, 0], [0.8, 0.1, 0], 0.022, 0.028, '#8a3a2c', { k: 0.015 }));
    return creature(F, { n: 120, s: k, rug: 0.55, onde: { axe: 'y', amp: 0.02, freq: 4, vit: 1.2 } });
  };
  const d1 = dick(1.02), d2 = dick(0.5); d1.position.set(0.35, s.h(0.35, 0.75) + 0.07, 0.8); d1.rotation.y = -0.5; d2.position.set(-1.5, s.h(-1.5, 0.9) + 0.05, 1.0); d2.rotation.y = 1;
  const charnia = (H, c, c2) => {
    const F = [ell([0, 0.03, 0], [0.16, 0.08, 0.16], c, { k: 0.05 }), cap([0, 0, 0], [0, H, 0], 0.045, 0.02, c)];
    for (let i = 0; i < 13; i++) { const v = i / 13, y = H * (0.2 + 0.76 * v), w = H * 0.29 * Math.sin(Math.PI * (0.16 + 0.8 * v)); F.push(cap([0, y, 0], [0, y + w * 0.62, w], 0.055, 0.03, i % 2 ? c : c2, { m: 1, k: 0.02 })); for (let j = 1; j < 4; j++) F.push(cap([0.035, y + w * 0.62 * j / 4, w * j / 4], [0.05, y + w * 0.62 * j / 4 + 0.07, w * j / 4 - 0.02], 0.02, 0.016, c2, { m: 1, k: 0.01 })); }
    return creature(F, { n: 120, rug: 0.6, onde: { axe: 'x', selon: 'y', amp: 0.05, freq: 1.3, vit: 1.1, depuis: 0 } });
  };
  const G = groupe(s, d1, d2), T = [d1, d2];
  [[-0.45, -0.7, 2.2, '#c08a5a', '#e8bd86', 0.5], [0.95, -1.05, 1.7, '#a8657a', '#dca0a8', -0.35], [-1.55, -0.35, 1.45, '#c4a45a', '#efd58c', 0.9], [1.75, -0.1, 1.0, '#c08a5a', '#e8bd86', -0.8]].forEach(([x, z, H, a, b, r]) => { const c = charnia(H, a, b); c.position.set(x, s.h(x, z) - 0.03, z); c.rotation.y = r + 1.57; G.add(c); T.push(c); });
  const p = plancton(); G.add(p);
  return { g: G, R: 2.5, cy: -0.1, tangage: 0.42, jour: MER, maj: tout(p, ...T) };
};

const trilobite = (k = 1, c = '#a85f38', c2 = '#d39a5c') => {
  const F = [ell([0.62, 0.04, 0], [0.42, 0.2, 0.62], c, { k: 0.03 }), ell([0.66, 0.16, 0], [0.27, 0.16, 0.2], c2, { k: 0.05 }), ell([0.56, 0.17, 0.3], [0.11, 0.09, 0.07], '#1c1410', { m: 1, k: 0.02 }), cap([0.5, 0.02, 0.55], [-0.15, 0, 0.72], 0.06, 0.02, c, { m: 1, k: 0.04 })];
  for (let i = 0; i < 11; i++) { const x = 0.24 - i * 0.115, w = 0.56 * (1 - (i / 13) ** 2); F.push(cap([x, 0.14 - i * 0.006, 0], [x - 0.015, 0.1, w * 0.36], 0.075, 0.06, c2, { m: 1, k: 0.012 }), cap([x, 0.08, w * 0.4], [x - 0.09, -0.02, w], 0.057, 0.03, i % 2 ? c : '#95502e', { m: 1, k: 0.012 })); }
  F.push(ell([-1.06, 0.05, 0], [0.2, 0.09, 0.24], c, { k: 0.03 }), cap([-1.1, 0.03, 0], [-1.45, 0.02, 0], 0.04, 0.012, c));
  const g = groupe(creature(F, { n: 130, rug: 0.42, motif: tache(9, 0.18) })), m = mat('#7a4226', { roughness: 0.5 });
  [1, -1].forEach((s) => { g.add(tube([[0.95, 0, s * 0.12], [1.25, 0.12, s * 0.3], [1.65, 0.05, s * 0.62]], 0.014, m)); for (let i = 0; i < 8; i++) { const x = 0.45 - i * 0.18; g.add(tube([[x, 0, s * 0.3], [x - 0.02, -0.03, s * 0.62], [x - 0.08, -0.15, s * 0.8]], 0.018, m)); } });
  g.scale.setScalar(k); return g;
};

S.cambrien = () => {
  const s = socle({ dessus: '#a8a078', dessus2: '#7a8c74', flanc: '#3a5550', relief: 0.13 }), G = groupe(s);
  const t1 = trilobite(0.72), t2 = trilobite(0.42, '#6b5a78', '#a894b0'), t3 = trilobite(0.36, '#8a7a34', '#cdb865');
  t1.position.set(0.55, s.h(0.55, 1.05) + 0.12, 1.05); t1.rotation.y = -0.45; t2.position.set(-1.35, s.h(-1.35, 0.9) + 0.07, 0.95); t2.rotation.y = 0.7; t3.position.set(1.65, s.h(1.65, -0.5) + 0.06, -0.5); t3.rotation.y = 2;
  const A = '#d9503f', A2 = '#f2a35e', F = [ell([0, 0, 0], [1.05, 0.2, 0.3], A, { k: 0.06 }), ell([0.95, 0.02, 0], [0.32, 0.18, 0.24], A, { k: 0.08 })];
  for (let i = 0; i < 11; i++) { const x = 0.68 - i * 0.165, w = 0.72 * Math.sin(Math.PI * (0.22 + 0.68 * (1 - i / 12))); F.push(ell([x - 0.05, -0.02, 0.2 + w * 0.46], [0.11, 0.035, w * 0.55], i % 2 ? A2 : '#e8784e', { m: 1, k: 0.025 }), cap([x, 0.15, 0], [x, 0.12, 0.16], 0.055, 0.04, i % 2 ? '#a83428' : A, { m: 1, k: 0.02 })); }
  [0.15, 0.4, 0.65].forEach((a) => F.push(ell([-1.12 - 0.12 * a, 0.1 + 0.24 * a, 0.16 + 0.2 * a], [0.26, 0.035, 0.07], A2, { m: 1, rot: -0.55, k: 0.03 })));
  F.push(cap([1.05, 0.1, 0.18], [1.12, 0.24, 0.36], 0.05, 0.045, A, { m: 1 }), ell([1.14, 0.28, 0.4], [0.13, 0.12, 0.11], '#16100f', { m: 1, k: 0.01 }));
  const bras = [[1.2, -0.06], [1.42, -0.04], [1.62, -0.12], [1.76, -0.27], [1.8, -0.44], [1.72, -0.58]];
  bras.slice(1).forEach((p, i) => { const q = bras[i]; F.push(cap([q[0], q[1], 0.12], [p[0], p[1], 0.13], 0.085 - i * 0.011, 0.075 - i * 0.011, i % 2 ? A : '#b83c30', { m: 1, k: 0.015 }), cap([p[0] - 0.02, p[1], 0.13], [p[0] - 0.13, p[1] - 0.13, 0.09], 0.022, 0.006, A2, { m: 1, k: 0.01 })); });
  const an = creature(F, { n: 150, rug: 0.45, motif: tache(7, 0.2), onde: { axe: 'y', amp: 0.07, freq: 3.4, vit: 3.6 } }), nage = groupe(an); an.scale.setScalar(1.12);
  G.add(t1, t2, t3, nage);
  const ep = (x, z, h, c) => { const E = creature([cap([0, 0, 0], [0.05, h, 0], 0.1, 0.17, c), cap([0, h * 0.35, 0], [0.22, h * 0.75, 0.1], 0.07, 0.1, c), ell([0.05, h + 0.14, 0], [0.09, 0.16, 0.09], c, { creux: 1, k: 0.03 })], { n: 60, motif: tache(14, 0.45), p: [x, s.h(x, z) - 0.05, z] }); G.add(E); };
  ep(-1.6, -0.75, 0.9, '#e0b04c'); ep(-1.2, -1.25, 0.6, '#d98a5a'); ep(1.3, -1.4, 0.8, '#b98ac0'); ep(0.2, -1.8, 0.55, '#e0b04c');
  const al = algues(s, 60, '#4f9a5c', [1.5, 2.3], 0.75), p = plancton(); G.add(al, p);
  return { g: G, R: 2.45, cy: -0.05, tangage: 0.3, jour: MER, maj: (t) => { tout(p, al, an)(t); nage.position.set(-0.1 + 0.25 * Math.sin(t * 0.35), 0.75 + 0.12 * Math.sin(t * 0.8), 0.1); nage.rotation.set(0.12 * Math.sin(t * 0.5), -0.35 + 0.18 * Math.sin(t * 0.3), 0.07 * Math.sin(t * 0.7)); [t1, t2, t3].forEach((x, i) => { x.position.x += 0.0006 * Math.cos(t * 0.4 + i); }); } };
};

S.ordovicien = () => {
  const s = socle({ dessus: '#a9b4ad', dessus2: '#7f9198', flanc: '#46606c', relief: 0.12 }), G = groupe(s);
  const F = [cap([0.55, 0, 0], [-2.05, 0.2, 0], 0.4, 0.03, '#e6d3b0', { k: 0.03 }), ell([0.72, -0.02, 0], [0.36, 0.33, 0.33], '#a24b3a', { k: 0.05 }), ell([0.72, 0.1, 0.29], [0.1, 0.1, 0.05], '#f3e3b0', { m: 1, k: 0.02 }), ell([0.73, 0.1, 0.335], [0.055, 0.03, 0.025], '#120c0a', { m: 1, k: 0.005 })];
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, y = Math.sin(a) * 0.17, z = Math.cos(a) * 0.17, L = 0.55 + 0.25 * ((i * 0.618) % 1); F.push(cap([0.92, y, z], [0.95 + L * 0.6, y * 1.9, z * 2], 0.07, 0.05, '#b85a44', { k: 0.03 }), cap([0.95 + L * 0.6, y * 1.9, z * 2], [0.95 + L, y * 1.7 - 0.12, z * 2.7], 0.05, 0.018, '#cf7a5c', { k: 0.02 })); }
  const naut = creature(F, { n: 170, rug: 0.4, motif: (c, x, y, z) => (x < 0.5 && c[0] > 0.6 ? (Math.sin((x + 0.13 * Math.sin(Math.atan2(y, z) * 3)) * 17) > 0.25 && y > -0.06 ? [0.33, 0.1, 0.045] : c) : c.map((v) => v * (1 + 0.25 * bruit(x * 12, y * 12, z * 12)))) });
  const N = groupe(naut); N.scale.setScalar(1.12); G.add(N);
  const glace = new THREE.MeshPhysicalMaterial({ color: '#dff3fb', roughness: 0.18, transparent: true, opacity: 0.9, clearcoat: 0.6, flatShading: true });
  const gl = semis(caillou(1, 1, 0.5), glace, 13, (o, i) => { const [x, z] = i < 4 ? [[-0.9, -0.7], [0.5, -0.95], [1.5, 0.2], [-0.2, 0.25]][i] : disque(0.6, 2.5); o.position.set(x, 1.95 + alea(-0.05, 0.1), z); o.scale.set(alea(0.35, 0.8), alea(0.16, 0.42), alea(0.35, 0.7)); o.rotation.y = alea(0, 6); }); G.add(gl);
  for (let i = 0; i < 4; i++) { const t = trilobite(0.3, '#7a7d78', '#b0b2a8'), [x, z] = [[-1.3, 0.9], [0.9, 1.2], [1.6, -0.4], [-0.2, 1.55]][i]; t.position.set(x, s.h(x, z) + 0.05, z); t.rotation.set(i % 2 ? Math.PI : 0, i * 1.7, 0); G.add(t); }
  const lis = groupe(); [[-1.5, -0.5, 1.1], [-1.1, -1.1, 0.8], [1.2, -1.2, 1.0]].forEach(([x, z, h]) => { const L = [cap([0, 0, 0], [0.06, h, 0], 0.035, 0.03, '#cbbf9a'), ell([0.06, h + 0.07, 0], [0.1, 0.12, 0.1], '#d9a878')]; for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; L.push(cap([0.06, h + 0.12, 0], [0.06 + Math.cos(a) * 0.2, h + 0.42, Math.sin(a) * 0.2], 0.035, 0.015, '#e0b98c', { k: 0.03 })); } lis.add(creature(L, { n: 80, p: [x, s.h(x, z) - 0.03, z] })); }); G.add(lis);
  const p = plancton(200, '#f2fbff'); G.add(p);
  return { g: G, R: 2.55, cy: 0.25, tangage: 0.16, jour: { c: '#eaf7ff', f: 2.4, ciel: '#cbe6f2', sol: '#2c4a5a', a: 1.5, pos: [2, 6, 4] }, maj: (t) => { p.userData.maj(t); N.position.set(0.3 + 0.12 * Math.sin(t * 0.4), 0.45 + 0.1 * Math.sin(t * 0.6), 0.5); N.rotation.set(0, -0.3 + 0.08 * Math.sin(t * 0.3), 0.06 * Math.sin(t * 0.5) - 0.04); gl.position.y = 0.03 * Math.sin(t * 0.7); } };
};

S.devonien = () => {
  const s = socle({ dessus: '#5b6a4a', dessus2: '#8a8a60', flanc: '#263a2e', relief: 0.13 }), G = groupe(s);
  const A = '#8d7c5c', B = '#46584c', W = '#cfc9a4';
  const F = [ell([-0.35, 0, 0], [1.25, 0.46, 0.4], B, { k: 0.1 }), ell([-0.35, -0.16, 0], [1.1, 0.34, 0.36], W, { k: 0.1 }), cap([-1.3, 0.02, 0], [-2.05, 0.1, 0], 0.24, 0.07, B, { k: 0.1 }), cap([-2, 0.1, 0], [-2.55, 0.62, 0], 0.1, 0.02, B, { k: 0.08 }), cap([-2, 0.08, 0], [-2.3, -0.3, 0], 0.08, 0.02, B, { k: 0.08 }),
    ell([0.62, 0.08, 0], [0.62, 0.5, 0.48], A, { k: 0.03 }), ell([1.05, 0.02, 0], [0.36, 0.36, 0.38], A, { k: 0.05 }), cap([0.45, -0.37, 0], [1.12, -0.44, 0], 0.14, 0.12, A, { k: 0.04 }),
    ell([1.3, -0.19, 0], [0.42, 0.115, 0.6], '#3a1512', { creux: 1, k: 0.03 }), cap([1.28, -0.05, 0.1], [1.3, -0.25, 0.09], 0.055, 0.012, '#f0e6c4', { m: 1, k: 0.02 }), cap([1.17, -0.37, 0.07], [1.2, -0.17, 0.07], 0.05, 0.012, '#f0e6c4', { m: 1, k: 0.02 }),
    ell([1.02, 0.2, 0.34], [0.1, 0.1, 0.06], '#d9a13c', { m: 1, k: 0.015 }), ell([1.04, 0.2, 0.385], [0.055, 0.055, 0.03], '#0c0a08', { m: 1, k: 0.005 }), cap([0.3, 0.57, 0], [0.3, -0.4, 0.05], 0.012, 0.012, '#4a3d28', { k: 0.01 }),
    cap([0.1, -0.2, 0.36], [-0.3, -0.42, 0.85], 0.12, 0.03, B, { m: 1 }), cap([-0.55, 0.4, 0], [-0.95, 0.78, 0], 0.13, 0.03, B, { k: 0.1 }), cap([-1.1, -0.3, 0.14], [-1.4, -0.5, 0.35], 0.08, 0.02, B, { m: 1 })];
  const d = creature(F, { n: 180, rug: 0.5, motif: tache(5, 0.3), onde: { axe: 'z', amp: 0.055, freq: 1.6, vit: 2.4 } }), D = groupe(d); D.scale.setScalar(1.05); G.add(D);
  const cor = (x, z, h, c) => { const F2 = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.1 + 0.05 * i; F2.push(cap([0, 0, 0], [Math.cos(a) * r, h * alea(0.6, 1), Math.sin(a) * r], 0.08, 0.055, c, { k: 0.04 })); } G.add(creature(F2, { n: 60, motif: tache(16, 0.35), p: [x, s.h(x, z) - 0.05, z] })); };
  cor(-1.5, 0.9, 0.7, '#b9b49a'); cor(1.6, -0.6, 0.85, '#a8a78c'); cor(-0.9, -1.4, 0.9, '#c4b48e'); cor(0.8, 1.3, 0.45, '#b0ab94'); cor(1.3, 1.0, 0.35, '#c9c2a8'); cor(-1.7, -0.4, 0.5, '#a8a78c');
  const os = semis(sph(0.05, 10, 8), mat('#d8d2b4'), 22, (o) => { const [x, z] = disque(0.3, 2.2); o.position.set(x, s.h(x, z) + 0.02, z); o.scale.set(alea(1, 3), 0.5, 0.8); o.rotation.y = alea(0, 6); }); G.add(os);
  const p = plancton(260, '#c9d69a'); G.add(p);
  return { g: G, R: 2.5, cy: 0.1, tangage: 0.14, jour: { c: '#f0ffd0', f: 2.3, ciel: '#a8c48c', sol: '#1c2e20', a: 1.4, pos: [3, 6, 4] }, maj: (t) => { tout(p, d)(t); D.position.set(0.35 + 0.1 * Math.sin(t * 0.4), 0.62 + 0.09 * Math.sin(t * 0.6), 0.25); D.rotation.set(0, -0.42 + 0.12 * Math.sin(t * 0.33), 0.04 * Math.sin(t * 0.5)); } };
};

/* ---------- Terre ferme ---------- */

const eau = (y, r = 2.52, c = '#3f8f96', op = 0.72) => {
  const g = new THREE.CircleGeometry(r, 80, 0, TAU); g.rotateX(-Math.PI / 2);
  return maille(g, rider(new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: op, roughness: 0.12, metalness: 0.1 })), { p: [0, y, 0], ombre: false });
};
// Une touffe de cinq brins fins.
const touffe = (l) => {
  const P = [], N = [], I = [];
  for (let k = 0; k < 5; k++) { const g = feuille(1, l * 0.42, 0.15, 2, 4), a = k * 1.3, h = 0.55 + 0.45 * ((k * 0.618 + 0.4) % 1), e = P.length / 3, m = new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * 0.12 * k ** 0.5, 0, Math.sin(a) * 0.12 * k ** 0.5), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.16 * k, a * 1.9, 0, 'YXZ')), new THREE.Vector3(1, h, h)); g.applyMatrix4(m); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
};
const herbe = (s, n, c, zone, L = 0.2, l = 0.09) => {
  const m = deuxFaces(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85 })), maj = onduler(m, { axe: 'x', selon: 'y', amp: 0.12, freq: 1, vit: 1.7, depuis: 0 });
  const x = semis(touffe(l), m, n, (o, i) => { const [a, b] = disque(...zone); o.position.set(a, s.h(a, b) - 0.02, b); o.rotation.set(alea(-0.35, 0.35), alea(0, TAU), 0, 'YXZ'); o.scale.setScalar(L * alea(0.55, 1.3)); return c[i % c.length]; }, { ombre: false });
  x.userData.maj = maj; return x;
};
const pierres = (s, n, c, zone, k = [0.05, 0.2]) => semis(caillou(1, 2), mat('#fff', { roughness: 0.95 }), n, (o, i) => { const [a, b] = disque(...zone); o.position.set(a, s.h(a, b), b); o.scale.setScalar(alea(...k)); o.scale.y *= 0.65; o.rotation.y = alea(0, 6); return Array.isArray(c) ? c[i % c.length] : c; });
const fronde = (n, L, m, inc = 0.9) => { const g = groupe(); for (let i = 0; i < n; i++) { const p = maille(feuille(L, 0.13 * L, 0.55), m, { ombre: true }); p.rotation.set(inc + alea(-0.15, 0.15), i / n * TAU + alea(-0.15, 0.15), 0, 'YXZ'); g.add(p); } return g; };
// Suite de capsules le long d'une courbe, pour les défenses, les cornes et les branches.
const arc3 = (pts, r0, r1, c, o = {}, n = 12) => { const k = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))).getPoints(n).map((v) => v.toArray()); return k.slice(1).map((p, i) => cap(k[i], p, r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, { k: 0.004, ...o })); };
const fonce = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const touffu = (arbre, F, c, h, n, t) => { const b = bati(); F.filter((f) => f.p).forEach((f, i) => feuillage(b, f.p, f.r.map((v) => v * 1.12), c[i % c.length], { n, t: h * t })); arbre.add(b.fini({ roughness: 0.75 })); return arbre; };
const arbreRond = (h, c = ['#5c8a3a', '#73a04a'], tr = '#6a4a30') => {
  const F = arc3([[0, -0.05, 0], [0.03 * h, h * 0.2, 0.015 * h], [-0.01 * h, h * 0.4, 0], [0.02 * h, h * 0.62, 0]], 0.05 * h, 0.028 * h, tr, { k: 0.03 }), T = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; F.push(cap([Math.cos(a) * 0.09 * h, -0.04, Math.sin(a) * 0.09 * h], [0, 0.1 * h, 0], 0.014 * h, 0.035 * h, tr, { k: 0.04 })); }
  for (let i = 0; i < 17; i++) { const y = 1 - 1.72 * (i + 0.5) / 17, q = Math.sqrt(1 - y * y), a = i * 2.4, p = [Math.cos(a) * q * h * 0.27 + 0.02 * h, h * (0.74 + 0.19 * y), Math.sin(a) * q * h * 0.27], r = h * (0.115 + 0.03 * Math.sin(i * 2.7)); if (y < 0.2 && i % 2) F.push(cap([0, h * 0.42, 0], p, 0.018 * h, 0.01 * h, tr, { k: 0.02 })); T.push(ell(p, [r, r * 0.82, r], c[i % c.length], { k: 0.02 })); }
  const f = T.map((t) => ell(t.p, t.r.map((v) => v * 0.86), fonce(t.c, 0.5), { k: 0.04 }));
  return touffu(creature([...F, ...f], { n: 76, rug: 0.95, motif: tache(9, 0.3) }), T, c, h, 80, 0.034);
};
const acacia = (h, c = '#7f8f3f') => {
  const F = [cap([0, -0.05, 0], [0.04, h * 0.5, 0], 0.075 * h * 0.6, 0.045 * h * 0.6, '#6b4a30', { k: 0.05 })];
  for (let i = 0; i < 7; i++) { const a = i * 0.9, r = h * (0.18 + 0.16 * (i % 2)); F.push(cap([0.04, h * 0.48, 0], [Math.cos(a) * r, h * 0.82, Math.sin(a) * r], 0.022 * h, 0.012 * h, '#6b4a30', { k: 0.03 }), ell([Math.cos(a) * r, h * (0.86 + 0.03 * (i % 3)), Math.sin(a) * r], [h * 0.2, h * 0.045, h * 0.2], fonce(c, 0.6), { k: 0.05 })); }
  return touffu(creature(F, { n: 80, rug: 0.95, motif: tache(12, 0.3) }), F, [c], h, 130, 0.03);
};

S.stromatolites = () => {
  const s = socle({ dessus: '#c98f5a', dessus2: '#b0744a', flanc: '#7a4630', relief: 0.1, creux: 0.25 }), w = eau(-1.06, 2.42, '#3fa08c', 0.66), G = groupe(s, w);
  [[0, 0.1, 0.72], [-1.15, 0.55, 0.5], [1.12, 0.4, 0.55], [0.5, -1.0, 0.6], [-0.75, -0.85, 0.52], [0.35, 1.3, 0.38], [-1.75, -0.3, 0.36], [1.75, -0.5, 0.4], [-0.65, 1.45, 0.3], [1.3, 1.2, 0.27]].forEach(([x, z, r]) => {
    const h = r * 1.25, F = [cap([0, -0.3, 0], [0, h * 0.5, 0], r * 0.72, r * 0.86, '#8f7050', { k: 0.1 }), ell([0, h * 0.62, 0], [r, r * 0.72, r * 0.95], '#a4845c', { k: 0.12 })];
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + x; F.push(ell([Math.cos(a) * r * 0.55, h * 0.62 + r * 0.25, Math.sin(a) * r * 0.55], [r * 0.45, r * 0.4, r * 0.45], '#a4845c', { k: 0.12 })); }
    G.add(creature(F, { n: 60, rug: 0.95, motif: (c, X, Y, Z) => { const d = Math.hypot(X, Y * 1.1 - h * 0.2, Z) + 0.03 * bruit(X * 6, Y * 6, Z * 6), l = 0.5 + 0.5 * Math.sin(d * 75), v = lisse(h * 0.75, h * 1.2, Y); return [c[0] * (0.62 + 0.5 * l) * (1 - 0.35 * v), c[1] * (0.62 + 0.5 * l) * (1 - 0.18 * v), c[2] * (0.75 + 0.55 * l) * (1 - 0.2 * v)]; }, p: [x, -1.18, z] }));
  });
  const v = groupe(); [[-2.0, -1.5, 0.9]].forEach(([x, z, h]) => { const c = maille(new THREE.ConeGeometry(h, h * 1.2, 40, 6, true), mat('#6f4030', { roughness: 1 })); c.position.set(x, -0.85, z); v.add(c); });
  const so = maille(sph(0.5), new THREE.MeshBasicMaterial({ color: '#fff2cf' }), { p: [-2.6, 2.3, -5], ombre: false, recoit: false });
  G.add(so);
  return { g: G, R: 2.55, cy: -0.55, tangage: 0.36, jour: { c: '#ffe0b0', f: 3.4, ciel: '#ffd9a8', sol: '#8a4a30', a: 1.5, pos: [-4, 4, 2.5] }, maj: (t) => { w.position.y = -1.06 + 0.012 * Math.sin(t); } };
};

S.plantes = () => {
  const s = socle({ dessus: '#7f8a63', dessus2: '#a08d6a', flanc: '#6b5a48', relief: 0.16 }), G = groupe(s);
  const tige = mat('#6fa045', { roughness: 0.55 }), coupe = mat('#c9803a', { roughness: 0.5 });
  const M = onduler(tige, { axe: 'x', selon: 'y', amp: 0.03, freq: 1.4, vit: 1.3, depuis: 0 }), M2 = onduler(coupe, { axe: 'x', selon: 'y', amp: 0.0, freq: 1.4, vit: 1.3 });
  const F = [];
  const br = (p, dir, L, r, n) => { const q = p.clone().addScaledVector(dir, L); F.push([p, q, r]); if (!n) { return; } const ax = new THREE.Vector3(alea(-1, 1), 0, alea(-1, 1)).normalize(); [0.42, -0.42].forEach((a) => br(q, dir.clone().applyAxisAngle(ax, a), L * 0.72, r * 0.82, n - 1)); };
  const pieds = [[0, 0.1, 1.0, 3], [-0.7, 0.55, 0.75, 3], [0.75, 0.6, 0.7, 3], [0.55, -0.6, 0.95, 3], [-0.85, -0.5, 0.9, 3], [0.1, 1.15, 0.5, 2], [1.45, 0.05, 0.6, 2], [-1.5, 0.15, 0.6, 2], [-0.35, -1.3, 0.7, 2], [1.1, -1.25, 0.6, 2]];
  pieds.forEach(([x, z, L, n]) => {
    F.length = 0; br(new THREE.Vector3(0, 0, 0), new THREE.Vector3(alea(-0.1, 0.1), 1, alea(-0.1, 0.1)).normalize(), L, 0.045, n);
    const bouts = F.filter(([, q]) => !F.some(([p]) => p.distanceTo(q) < 1e-6));
    const P = F.map(([p, q, r]) => cap(p.toArray(), q.toArray(), r, r * 0.85, '#7bab4a', { k: 0.02 }));
    bouts.forEach(([, q]) => P.push(ell([q.x, q.y + 0.04, q.z], [0.095, 0.075, 0.095], '#d98a3c', { k: 0.015 }), ell([q.x, q.y + 0.1, q.z], [0.075, 0.03, 0.075], '#f3c67a', { k: 0.02 })));
    G.add(creature(P, { n: 120, rug: 0.5, motif: tache(9, 0.18), p: [x, s.h(x, z) - 0.03, z] }));
  });
  const mousse = semis(sph(1, 14, 10), mat('#fff', { roughness: 1 }), 120, (o, i) => { const [x, z] = disque(0, 2.35); o.position.set(x, s.h(x, z) - 0.02, z); o.scale.set(alea(0.08, 0.26), alea(0.04, 0.11), alea(0.08, 0.26)); return ['#6f9a45', '#87b04f', '#5a843c', '#a3bd5c'][i % 4]; });
  G.add(mousse, pierres(s, 14, ['#9a9288', '#b3a896'], [1, 2.3], [0.08, 0.24])); M(0); M2(0);
  return { g: G, R: 2.5, cy: 0.05, tangage: 0.2 };
};

S.tiktaalik = () => {
  const s = socle({ dessus: '#9a8a55', dessus2: '#7d8a4c', flanc: '#5f5236', relief: 0.12, creux: 0.12 }), w = eau(-1.08, 2.45, '#5f9a7c', 0.62), G = groupe(s, w);
  const A = '#6f7f48', B = '#c9bf86', D = '#4f5c34';
  const F = [ell([1.15, 0.1, 0], [0.55, 0.12, 0.36], A, { k: 0.06 }), ell([1.45, 0.07, 0], [0.32, 0.08, 0.2], A, { k: 0.08 }), ell([0.72, 0.12, 0], [0.3, 0.16, 0.36], A, { k: 0.08 }), ell([1.1, 0.0, 0], [0.5, 0.07, 0.3], B, { k: 0.05 }), cap([1.68, 0.045, 0.02], [1.15, 0.035, 0.32], 0.012, 0.012, '#38301c', { m: 1, k: 0.006 }),
    ell([0.98, 0.235, 0.1], [0.085, 0.07, 0.06], D, { m: 1, k: 0.03 }), ell([1.0, 0.265, 0.115], [0.05, 0.045, 0.04], '#0f0d08', { m: 1, k: 0.005 }),
    cap([0.6, 0.12, 0], [-0.7, 0.08, 0], 0.27, 0.25, A, { k: 0.1 }), cap([0.6, 0.0, 0], [-0.7, -0.03, 0], 0.22, 0.2, B, { k: 0.08 }), cap([-0.7, 0.06, 0], [-1.6, 0.0, 0.12], 0.23, 0.08, A, { k: 0.1 }), cap([-1.6, 0, 0.12], [-2.15, 0.02, 0.38], 0.08, 0.02, A, { k: 0.06 }),
    ell([-1.6, 0.1, 0.14], [0.42, 0.2, 0.025], D, { k: 0.05 }), cap([-0.85, 0.3, 0], [-1.1, 0.38, 0.02], 0.04, 0.02, D, { k: 0.08 })];
  [[0.42, 0.95, 0.15], [-0.75, 0.62, -0.1]].forEach(([x, L, av], n) => { F.push(cap([x, 0.02, 0.2], [x + 0.05, 0.0, 0.2 + L * 0.42], n ? 0.09 : 0.12, 0.075, A, { m: 1, k: 0.05 }), cap([x + 0.05, 0.0, 0.2 + L * 0.42], [x + 0.02 + av, -0.2, 0.2 + L * 0.58], 0.075, 0.055, A, { m: 1, k: 0.03 })); for (let i = 0; i < 6; i++) F.push(cap([x + 0.02 + av, -0.2, 0.2 + L * 0.58], [x + av + 0.14 - i * 0.075, -0.25, 0.2 + L * (0.92 - 0.035 * Math.abs(i - 2))], 0.035, 0.014, D, { m: 1, k: 0.022 })); });
  const tk = creature(F, { n: 190, rug: 0.38, motif: (c, x, y, z) => { const e = 0.9 + 0.22 * Math.sin(x * 46 + Math.sin(z * 42) * 1.1), k = e * (1 + 0.3 * bruit(x * 5, y * 5, z * 5)); return c.map((v) => v * k); }, onde: { axe: 'z', amp: 0.05, freq: 1.8, vit: 1.5 } });
  const T = groupe(tk); T.position.set(0.15, -0.79, 0.45); T.rotation.set(0, -0.5, 0.06); G.add(T);
  const ro = groupe(); for (let i = 0; i < 34; i++) { const a = alea(2.3, 5.6), r = alea(1.5, 2.3), x = Math.cos(a) * r, z = Math.sin(a) * r, h = alea(0.7, 2.0); const t = maille(new THREE.CylinderGeometry(0.018, 0.034, h, 7, 6), mat(['#6f9a4c', '#88ad58', '#567f3f'][i % 3]), { p: [x, s.h(x, z) + h / 2, z], r: [alea(-0.08, 0.08), 0, alea(-0.08, 0.08)] }); ro.add(t); for (let k = 1; k < 5; k++) { const v = fronde(7, 0.2, FEUIL(), 1.15); v.position.set(0, h * (k / 5 - 0.42), 0); t.add(v); } }
  G.add(ro, pierres(s, 16, ['#8a8068', '#a3987a'], [1.2, 2.3], [0.06, 0.2]));
  return { g: G, R: 2.45, cy: -0.35, tangage: 0.34, jour: { c: '#fff3c8', f: 3.2, ciel: '#dff0d8', sol: '#6a6038', a: 1.5, pos: [3, 5, 4] }, maj: (t) => { tk.userData.maj(t); T.position.y = -0.79 + 0.015 * Math.sin(t * 1.5); w.position.y = -1.08 + 0.01 * Math.sin(t); } };
};
let _f; const FEUIL = () => (_f ||= mat('#8fb85a', { side: THREE.DoubleSide }));

S.carbonifere = () => {
  _f = null;
  const s = socle({ dessus: '#5f7a3a', dessus2: '#6b5a34', flanc: '#3f3222', relief: 0.16, creux: 0.18 }), w = eau(-1.14, 2.4, '#4a6a48', 0.8), G = groupe(s, w);
  const ecorce = (c, x, y, z) => { const a = Math.atan2(z, x) * 5, l = Math.sin(a + y * 24) * Math.sin(a - y * 24); return c.map((v) => v * (0.78 + 0.45 * l)); };
  const vert = mat('#fff', { side: THREE.DoubleSide, roughness: 0.75 }), vent = onduler(vert, { axe: 'x', selon: 'y', amp: 0.05, freq: 1.3, vit: 1.2, depuis: 0 });
  [[-1.2, -0.75, 3.3, 0.19], [1.25, -0.9, 3.0, 0.18], [0.1, -1.6, 3.7, 0.2], [-1.95, 0.35, 2.4, 0.13], [1.95, 0.25, 2.2, 0.12]].forEach(([x, z, h, r]) => {
    const F = [cap([0, -0.1, 0], [0, h * 0.78, 0], r, r * 0.6, '#8f7a55', { k: 0.05 })]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; F.push(cap([0, 0.12, 0], [Math.cos(a) * r * 2.3, -0.06, Math.sin(a) * r * 2.3], r * 0.7, r * 0.3, '#7a6545', { k: 0.05 })); }
    const B = []; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + x, q = [Math.cos(a) * h * 0.13, h * 0.93, Math.sin(a) * h * 0.13]; F.push(cap([0, h * 0.76, 0], q, r * 0.55, r * 0.3, '#8f7a55', { k: 0.04 })); B.push(q); }
    const t = creature(F, { n: 130, rug: 0.9, motif: ecorce }); t.position.set(x, s.h(x, z) - 0.05, z); G.add(t);
    const n = 46 * 4; t.add(semis(feuille(1, 0.055, 0.55), vert, n, (o, i) => { const q = B[i % 4]; o.position.set(q[0] + alea(-0.04, 0.04), q[1] + alea(-0.12, 0.1), q[2] + alea(-0.04, 0.04)); o.rotation.set(alea(0.1, 2.1), alea(0, TAU), 0, 'YXZ'); o.scale.setScalar(h * alea(0.13, 0.22)); return ['#5d8f3c', '#78a84a', '#4a7a36'][i % 3]; }));
  });
  const fg = semis(feuille(1, 0.12, 0.5), vert, 130, (o, i) => { const k = Math.floor(i / 10), a = k * 2.4, r = 1.0 + (k % 4) * 0.36, x = Math.cos(a) * r, z = Math.sin(a) * r; o.position.set(x, s.h(x, z), z); o.rotation.set(0.75 + (i % 3) * 0.15, i % 10 / 10 * TAU, 0, 'YXZ'); o.scale.setScalar(0.42 + 0.18 * (k % 3)); return ['#79ad4e', '#8fc05a', '#5f9440'][k % 3]; }); G.add(fg);
  const L = groupe(), Fm = [ell([0.62, 0, 0], [0.13, 0.13, 0.15], '#7a3f1e', { k: 0.04 }), ell([0.68, 0.045, 0.09], [0.1, 0.1, 0.085], '#2f6a5a', { m: 1, k: 0.01 }), ell([0.36, 0.02, 0], [0.24, 0.17, 0.15], '#a8602a', { k: 0.05 })];
  for (let i = 0; i < 8; i++) Fm.push(cap([0.12 - i * 0.17, 0.01, 0], [0.0 - i * 0.17, 0.0, 0], 0.075 - i * 0.004, 0.068 - i * 0.004, i % 2 ? '#e0a83e' : '#8a4a20', { k: 0.012 }));
  for (let i = 0; i < 3; i++) Fm.push(cap([0.42 - i * 0.1, -0.1, 0.06], [0.5 - i * 0.16, -0.24, 0.2], 0.018, 0.014, '#5a2e14', { m: 1, k: 0.02 }), cap([0.5 - i * 0.16, -0.24, 0.2], [0.42 - i * 0.2, -0.38, 0.17], 0.014, 0.008, '#5a2e14', { m: 1, k: 0.01 }));
  L.add(creature(Fm, { n: 130, rug: 0.35 }));
  const aile = (L2, l, ar) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(L2 * 0.3, l * 0.5, L2 * 0.75, l * 0.55, L2, l * 0.12); sh.bezierCurveTo(L2 * 1.02, -l * 0.25, L2 * 0.7, -l * (ar ? 0.95 : 0.62), L2 * 0.25, -l * (ar ? 0.8 : 0.5)); sh.quadraticCurveTo(L2 * 0.05, -l * 0.3, 0, 0); const g = groupe(maille(new THREE.ShapeGeometry(sh, 20), new THREE.MeshPhysicalMaterial({ color: '#fff3cf', transparent: true, opacity: 0.5, roughness: 0.15, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })));
    const v = mat('#5a3214'); [[0.34, 0.36], [0.08, 0.16], [-0.2, -0.1], [-0.42, -0.3]].forEach(([a, b]) => g.add(tube([[0, 0, 0], [L2 * 0.4, l * a, 0.003], [L2 * 0.93, l * b * 0.55, 0]], 0.008, v))); return g; };
  const W = []; [[0.42, 1.5, 0.42, 0], [0.2, 1.38, 0.48, 1]].forEach(([x, a, b, ar], n) => [1, -1].forEach((sg) => { const p = groupe(aile(a, b, ar)); const c = p.children[0]; c.rotation.set(Math.PI / 2, 0, 0); c.rotation.set(-Math.PI / 2, 0, -sg * Math.PI / 2); if (sg === 1) { c.scale.y = 1; } else { c.scale.y = -1; } c.rotation.order = 'XYZ'; p.position.set(x, 0.13, sg * 0.06); L.add(p); W.push([p, sg, n]); }));
  L.scale.setScalar(0.95); G.add(L);
  return { g: G, R: 2.8, cy: 0.35, tangage: 0.24, jour: { c: '#fff6cf', f: 3.1, ciel: '#e8f4cf', sol: '#4a5a2c', a: 1.6, pos: [3, 6, 5] }, maj: (t) => { vent(t); W.forEach(([p, g, n]) => { p.rotation.x = g * -(0.1 + 0.32 * Math.sin(t * 9 + n * 1.6)); }); L.position.set(0.1 + 0.35 * Math.sin(t * 0.5), 0.35 + 0.12 * Math.sin(t * 0.9), 1.15 + 0.12 * Math.cos(t * 0.5)); L.rotation.set(0.32, 0.55 + 0.25 * Math.sin(t * 0.4), 0.1 + 0.06 * Math.sin(t * 0.7)); } };
};

const fumee = (x, y, z, h, r, c, n = 16, dx = 0.5, vit = 0.07) => bouffees(n, mat(c, { roughness: 1 }), (o, k, i) => { o.position.set(x + Math.sin(i * 2.3) * r * k + dx * k * k, y + h * k, z + Math.cos(i * 3.1) * r * k); o.scale.setScalar((0.1 + r * k ** 0.7) * (1 - lisse(0.7, 1, k)) + 0.001); o.rotation.y = i; }, { vit });
const laveMat = () => { const m = new THREE.MeshStandardMaterial({ color: '#200', emissive: '#ff5a14', emissiveIntensity: 1.7, roughness: 0.6 }); return m; };

S.permien = () => {
  const s = socle({ dessus: '#3c2a26', dessus2: '#5a3a2c', flanc: '#2a1a18', relief: 0.18 }), G = groupe(s), lv = laveMat(), M = [];
  const volcan = (x, z, h, r, nb) => {
    const g = new THREE.CylinderGeometry(r * 0.24, r, h, 64, 22, true), P = g.attributes.position, col = [], A = new THREE.Color('#4a322b'), B = new THREE.Color('#ff6a1c'), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const y = P.getY(i) / h + 0.5, a = Math.atan2(P.getZ(i), P.getX(i)), rr = (r * 0.24 + (r - r * 0.24) * Math.max(0, 1 - y) ** 1.7) * (1 + 0.1 * bruit(Math.cos(a) * 4, y * 3, Math.sin(a) * 4)); P.setX(i, Math.cos(a) * rr); P.setZ(i, Math.sin(a) * rr); c.copy(A).multiplyScalar(0.8 + 0.4 * bruit(Math.cos(a) * 6, y * 9, Math.sin(a) * 6)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const y0 = -1.18, v = maille(g, mat('#fff', { vertexColors: true, roughness: 1, side: THREE.DoubleSide }), { p: [x, y0 + h / 2, z] }); G.add(v, maille(new THREE.CircleGeometry(r * 0.24, 32), lv, { p: [x, y0 + h * 0.96, z], r: [-Math.PI / 2, 0, 0] }));
    for (let i = 0; i < nb; i++) { const a = i / nb * TAU + 0.9 + x, pts = []; for (let j = 0; j <= 9; j++) { const y = 1 - j / 9 * 1.0, rr = r * 0.24 + (r - r * 0.24) * Math.max(0, 1 - y) ** 1.7, b = a + 0.18 * Math.sin(j * 1.1 + i); pts.push([x + Math.cos(b) * rr, y0 + h * y + 0.015, z + Math.sin(b) * rr]); } G.add(maille(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 50, 0.05, 8), lv)); }
    const f = fumee(x, y0 + h, z, 2.3 * h / 1.9, 0.5 * h / 1.9, '#3a2a2a', 18, 0.8); G.add(f); M.push(f); const l = halo('#ff7a2c', 1.9 * h / 1.9, 0.9); l.position.set(x, y0 + h + 0.05, z); G.add(l);
  };
  volcan(-0.35, -0.4, 1.9, 1.25, 5); volcan(1.45, -0.55, 1.05, 0.75, 4); volcan(-1.75, 0.35, 0.8, 0.6, 3);
  const mort = (x, z, h) => { const F = [cap([0, -0.05, 0], [0.05, h, 0.02], 0.05, 0.02, '#1c1412')]; for (let i = 0; i < 6; i++) { const a = i * 2.2, y = h * (0.4 + i * 0.09); F.push(cap([0.02, y, 0], [Math.cos(a) * 0.24, y + 0.2, Math.sin(a) * 0.24], 0.022, 0.008, '#1c1412', { k: 0.02 })); } G.add(creature(F, { n: 70, p: [x, s.h(x, z), z] })); };
  mort(0.75, 1.1, 0.85); mort(-0.6, 1.4, 0.7); mort(1.6, 0.7, 0.6); mort(0.15, 1.75, 0.5);
  // Crâne de gorgonopsien, prédateur emporté par la crise
  const cr = creature([ell([0, 0.12, 0], [0.3, 0.12, 0.13], '#d8c9ab'), ell([-0.22, 0.15, 0], [0.16, 0.13, 0.17], '#d8c9ab'), ell([-0.13, 0.19, 0.13], [0.07, 0.06, 0.06], '#2a1c16', { creux: 1, m: 1, k: 0.02 }), cap([0.2, 0.08, 0.08], [0.2, -0.1, 0.08], 0.026, 0.006, '#f3e8cf', { m: 1, k: 0.01 }), cap([-0.25, 0.0, 0.1], [0.24, -0.02, 0.05], 0.035, 0.03, '#c9b897', { m: 1, k: 0.02 })], { n: 80, s: 1.35 }); cr.position.set(0.15, s.h(0.15, 1.25) + 0.12, 1.2); cr.rotation.y = -0.5; G.add(cr);
  const cen = points(420, () => ({ p: [alea(-3, 3), alea(-1, 3.4), alea(-2.5, 2.5)], c: ['#ffb060', '#ff7a30', '#ffd9a0'][Math.floor(alea(0, 3))], s: alea(0.25, 0.85) }), 'p.y = mod(p.y + uT*(.12+aG*.25) + 1., 4.4) - 1.; p.x += sin(uT*.6+aG*50.)*.25; al = .8;'); G.add(cen); M.push(cen);
  return { g: G, R: 2.65, cy: 0.35, tangage: 0.26, jour: { c: '#ffb285', f: 2.4, ciel: '#c9583a', sol: '#ff5a1c', a: 1.3, pos: [4, 4, 4] }, maj: (t) => { M.forEach((m) => m.userData.maj(t)); lv.emissiveIntensity = 1.6 + 0.35 * Math.sin(t * 2.1); } };
};

S.trias = () => {
  const G = groupe(), lv = laveMat(), M = [];
  const plaque = (sg) => {
    const g = new THREE.BoxGeometry(2.5, 0.9, 3.9, 44, 14, 60), P = g.attributes.position, col = [], c = new THREE.Color(), A = new THREE.Color('#8f9a52'), A2 = new THREE.Color('#b07a48'), F = new THREE.Color('#5c362a');
    const bord = (z) => 0.2 * Math.sin(z * 2.1) + 0.16 * bruit(4, 2, z * 2.2) + 0.05 * bruit(1, 5, z * 8);
    for (let i = 0; i < P.count; i++) {
      let x = P.getX(i) * sg + 1.25; const y = P.getY(i), z = P.getZ(i), haut = y > 0.44;
      const ex = Math.sqrt(Math.max(0.02, 1 - (z / 2.05) ** 2)), u = x / 2.5; x = bord(z) * (1 - u) + u * 2.45 * ex; const pr = 1 - 0.28 * (0.45 - y) * u;
      const t = haut ? 0.13 * bruit(x * 1.4 * sg + 7, 2, z * 1.4) + 0.32 * Math.max(0, bruit(x * 1.1 * sg + 2, 7, z * 1.1)) * u - 0.05 * lisse(0.86, 1, u) + 0.1 * Math.exp(-u * 9) : 0;
      P.setXYZ(i, x * sg * pr, y + t, z * (0.86 + 0.14 * ex) * pr); c.copy(haut ? A : F).lerp(haut ? A2 : A2, haut ? lisse(-0.2, 0.5, bruit(x * 1.8 * sg, 3, z * 1.8)) : 0.35 + 0.35 * Math.sin(y * 22 + 0.6 * bruit(x * 3, y, z * 3))); if (!haut) c.multiplyScalar(0.85); const ch = Math.exp(-u * 11); c.lerp(new THREE.Color('#2a1512'), ch * 0.75); col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = maille(g, mat('#fff', { vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); return m;
  };
  const a = plaque(-1), b = plaque(1);
  const rg = new THREE.PlaneGeometry(1.5, 3.1, 30, 60), RP = rg.attributes.position; for (let i = 0; i < RP.count; i++) RP.setZ(i, 0.07 * bruit(RP.getX(i) * 5, RP.getY(i) * 3)); rg.computeVertexNormals();
  const riv = maille(rg, lv, { p: [0, 0.03, 0], r: [-Math.PI / 2, 0, 0], ombre: false });
  G.add(a, b, riv);
  const jets = bouffees(70, new THREE.MeshStandardMaterial({ color: '#200', emissive: '#ff8a2c', emissiveIntensity: 2 }), (o, k, i) => { const z = -1.5 + 3 * ((i * 0.618) % 1); o.position.set(0.2 * Math.sin(z * 2.1) + Math.sin(i * 5) * 0.3 * k, 0.1 + 4 * k * (1 - k) * (0.5 + 0.5 * Math.sin(i * 1.3) ** 2), z); o.scale.setScalar(0.055 * (1 - k) + 0.008); }, { vit: 0.38 }); G.add(jets); M.push(jets);
  [-1.2, 1.2].forEach((z, i) => { const f = fumee(0.2 * Math.sin(z * 2.1), 0.5, z, 1.6, 0.24, '#6a4a44', 11, 0.5 * (i ? 1 : -1), 0.08); G.add(f); M.push(f); const l = halo('#ff7a2c', 1.7, 0.6); l.position.set(0, 0.35, z); G.add(l); });
  const con = semis(sapin(bati(), 0, -0.17, 0, 0.36, '#ffffff').fini({ roughness: 0.9 }).geometry, detailler(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 }), [0.3, 3, 0.1], true), 60, (o, i) => { const sg = i % 2 ? 1 : -1, z = alea(-1.5, 1.5), x = alea(0.9, 1.75); o.position.set(x, 0.6 + 0.13 * bruit(x * 1.4 * sg + 7, 2, z * 1.4) + 0.32 * Math.max(0, bruit(x * 1.1 * sg + 2, 7, z * 1.1)) * x / 2.3, z); o.scale.setScalar(alea(0.6, 1.2)); return ['#4a6a34', '#5f7f3c', '#3d5a30'][i % 3]; });
  const ca = new THREE.Matrix4(), ga = groupe(a), gb = groupe(b);
  [ga, gb].forEach((g, n) => { const l = []; for (let i = 0; i < 60; i++) if ((i % 2 ? 1 : 0) === n) { con.getMatrixAt(i, ca); l.push(ca.clone()); } const q = new THREE.InstancedMesh(con.geometry, mat(n ? '#5f7f3c' : '#4a6a34'), l.length); l.forEach((m, i) => { if (!n) m.elements[12] *= -1; q.setMatrixAt(i, m); }); q.castShadow = true; g.add(q); });
  G.add(ga, gb); G.position.y = -0.55;
  return { g: G, R: 2.55, cy: -0.3, tangage: 0.55, lacet: 0.35, jour: { c: '#ffd0a8', f: 2.8, ciel: '#e09a78', sol: '#ff5a1c', a: 1.2, pos: [4, 5, 3] }, maj: (t) => { M.forEach((m) => m.userData.maj(t)); const e = 0.16 + 0.1 * Math.sin(t * 0.35); ga.position.x = -e; gb.position.x = e; lv.emissiveIntensity = 1.6 + 0.3 * Math.sin(t * 2.4); } };
};

S.eoraptor = () => {
  const s = socle({ dessus: '#c08a55', dessus2: '#a9784a', flanc: '#7f4a30', relief: 0.12 }), G = groupe(s);
  const A = '#8f5a34', B = '#e2c08c', D = '#4f2f1e';
  const eo = () => {
    const F = [ell([0, 1.02, 0], [0.42, 0.2, 0.17], A, { rot: 0.05 }), ell([0.05, 0.95, 0], [0.36, 0.16, 0.145], B, { k: 0.06 }), cap([0.3, 1.08, 0], [0.62, 1.38, 0], 0.13, 0.075, A, { k: 0.08 }), cap([0.62, 1.38, 0], [0.72, 1.55, 0], 0.075, 0.075, A, { k: 0.05 }), ell([0.8, 1.6, 0], [0.17, 0.085, 0.075], A, { k: 0.05, rot: -0.08 }), cap([0.86, 1.585, 0], [1.03, 1.55, 0], 0.06, 0.035, A, { k: 0.04 }), cap([1.05, 1.535, 0.02], [0.8, 1.545, 0.07], 0.008, 0.008, '#2a160c', { m: 1, k: 0.004 }),
      ell([0.8, 1.635, 0.062], [0.032, 0.032, 0.02], '#f0c040', { m: 1, k: 0.006 }), ell([0.805, 1.636, 0.077], [0.018, 0.018, 0.01], '#0c0806', { m: 1, k: 0.003 }), cap([-0.3, 1.04, 0], [-1.0, 1.12, 0.03], 0.15, 0.075, A, { k: 0.1 }), cap([-1.0, 1.12, 0.03], [-1.95, 1.2, 0.12], 0.075, 0.012, A, { k: 0.05 }),
      cap([0.32, 1.0, 0.13], [0.36, 0.8, 0.19], 0.045, 0.034, A, { m: 1, k: 0.04 }), cap([0.36, 0.8, 0.19], [0.52, 0.72, 0.17], 0.03, 0.022, A, { m: 1, k: 0.02 })];
    [-0.03, 0, 0.03].forEach((q) => F.push(cap([0.52, 0.72, 0.17 + q * 0.5], [0.6, 0.67, 0.17 + q * 1.3], 0.013, 0.006, D, { m: 1, k: 0.008 })));
    [[1, 0.22, 0.02], [-1, -0.2, 0.09]].forEach(([g, d, l]) => { const z = g * 0.13, K = [0.12 + d * 0.8, 0.68, z * 1.15], C = [-0.12 + d, 0.36 + l, z * 1.1], P = [0.0 + d * 1.15, 0.06 + l, z * 1.1]; F.push(cap([-0.05, 0.98, z * 0.8], K, 0.14, 0.075, A, { k: 0.06 }), cap(K, C, 0.072, 0.032, A, { k: 0.02 }), cap(C, P, 0.03, 0.028, A, { k: 0.015 })); [-0.07, 0, 0.07].forEach((q) => F.push(cap(P, [P[0] + 0.17 - Math.abs(q), P[1] - 0.035, P[2] + q], 0.024, 0.01, D, { k: 0.015 }))); });
    return creature(F, { n: 210, rug: 0.62, motif: (c, x, y, z) => { const r = y > 0.98 && Math.sin(x * 21) > 0.35 ? 0.55 : 1; return c.map((v) => v * r * (1 + 0.16 * bruit(x * 16, y * 16, z * 16))); }, onde: { axe: 'z', amp: 0.018, freq: 2.2, vit: 2 } });
  };
  const e = eo(), E = groupe(e); E.position.set(0.15, s.h(0.2, 0.35) - 0.04, 0.35); E.rotation.y = -0.45; E.scale.setScalar(1.18); G.add(E);
  // Morganucodon : un petit parent des mammifères
  const mo = creature([ell([0, 0.12, 0], [0.24, 0.11, 0.1], '#6b4c38'), ell([0.27, 0.16, 0], [0.12, 0.075, 0.07], '#6b4c38'), cap([0.33, 0.145, 0], [0.45, 0.125, 0], 0.045, 0.016, '#8a6750'), ell([0.21, 0.24, 0.055], [0.022, 0.04, 0.035], '#b98a74', { m: 1, k: 0.01 }), ell([0.33, 0.18, 0.05], [0.017, 0.017, 0.012], '#0a0706', { m: 1, k: 0.003 }), cap([-0.2, 0.11, 0], [-0.62, 0.05, 0.16], 0.032, 0.01, '#a97f6c'), cap([0.14, 0.08, 0.07], [0.17, 0.0, 0.09], 0.032, 0.018, '#6b4c38', { m: 1 }), cap([-0.13, 0.08, 0.08], [-0.1, 0, 0.11], 0.045, 0.02, '#6b4c38', { m: 1 })], { n: 110, motif: tache(40, 0.35), s: 1.15 });
  mo.position.set(1.35, s.h(1.35, 1.35) + 0.0, 1.35); mo.rotation.y = 0.5; G.add(mo);
  const v = mat('#6f8f42', { side: THREE.DoubleSide }); [[-1.65, -0.5, 1], [1.55, -0.95, 1.2], [-0.9, -1.55, 0.9], [-1.3, 1.3, 0.55]].forEach(([x, z, k]) => { const t = groupe(maille(new THREE.CylinderGeometry(0.1, 0.17, 0.6, 12), mat('#7a5638', { roughness: 1 }), { p: [0, 0.25, 0] })), f = fronde(14, 0.85, v, 0.95); f.position.y = 0.55; const f2 = fronde(8, 0.7, v, 0.4); f2.position.y = 0.55; t.add(f, f2); t.position.set(x, s.h(x, z), z); t.scale.setScalar(k); G.add(t); });
  G.add(pierres(s, 22, ['#b07a50', '#93603f', '#caa070'], [0.8, 2.35], [0.05, 0.2]));
  return { g: G, R: 2.4, cy: 0.05, tangage: 0.17, jour: { c: '#fff0cc', f: 3.4, ciel: '#ffe6c0', sol: '#9a5a34', a: 1.4, pos: [3, 5, 4] }, maj: (t) => { e.userData.maj(t); E.rotation.z = 0.02 * Math.sin(t * 1.3); mo.position.x = 1.35 + 0.12 * lisse(0.2, 0.6, Math.sin(t * 0.9)); } };
};

S.jurassique = () => {
  const s = socle({ dessus: '#7f9a4a', dessus2: '#9aa858', flanc: '#6a5238', relief: 0.12 }), G = groupe(s);
  const A = '#7d8a72', B = '#c4c2a0', D = '#59665a';
  const F = [ell([0, 1.12, 0], [0.72, 0.42, 0.36], A, { rot: 0.18 }), ell([0.02, 1.0, 0], [0.62, 0.36, 0.32], B, { k: 0.1, rot: 0.18 }), cap([0.45, 1.32, 0], [0.9, 1.85, 0], 0.27, 0.16, A, { k: 0.14 }), cap([0.9, 1.85, 0], [1.2, 2.55, 0], 0.16, 0.105, A, { k: 0.08 }), cap([1.2, 2.55, 0], [1.38, 3.05, 0], 0.105, 0.085, A, { k: 0.06 }), ell([1.5, 3.12, 0], [0.18, 0.1, 0.095], A, { k: 0.06, rot: -0.2 }), cap([1.55, 3.08, 0], [1.68, 3.02, 0], 0.07, 0.055, A, { k: 0.04 }), ell([1.47, 3.2, 0], [0.07, 0.055, 0.045], A, { k: 0.04 }), ell([1.51, 3.14, 0.083], [0.018, 0.018, 0.012], '#0c0a08', { m: 1, k: 0.004 }), cap([1.7, 2.995, 0.02], [1.5, 3.035, 0.085], 0.007, 0.007, '#38402f', { m: 1, k: 0.004 }),
    cap([-0.55, 1.05, 0], [-1.25, 0.85, 0.05], 0.27, 0.13, A, { k: 0.14 }), cap([-1.25, 0.85, 0.05], [-2.15, 0.72, 0.3], 0.13, 0.015, A, { k: 0.08 })];
  [[0.42, 0.24, 0.12, 1.1], [-0.42, 0.25, -0.1, 0.95]].forEach(([x, z, d, h]) => [1, -1].forEach((g) => { const e = g * d; F.push(cap([x, h, g * z], [x + e * 0.5, 0.52, g * z * 1.05], 0.19, 0.12, A, { k: 0.1 }), cap([x + e * 0.5, 0.52, g * z * 1.05], [x + e, 0.08, g * z * 1.05], 0.115, 0.1, D, { k: 0.05 }), ell([x + e + 0.02, 0.05, g * z * 1.05], [0.135, 0.07, 0.125], D, { k: 0.04 })); }));
  const sa = creature(F, { n: 210, rug: 0.8, motif: (c, x, y, z) => { const k = (1 + 0.3 * bruit(x * 3.2, y * 3.2, z * 3.2)) * (1 + 0.09 * bruit(x * 24, y * 24, z * 24)) * (Math.sin(y * 6 + x * 5 + bruit(x * 3, y * 3, z * 3) * 2) > 0.55 && y > 1.15 ? 0.72 : 1); return c.map((v) => v * k); }, onde: { axe: 'z', selon: 'x', amp: 0.035, freq: 0.9, vit: 0.9 } });
  const Q = groupe(sa); Q.position.set(-0.15, s.h(0, 0.2) - 0.03, 0.2); Q.rotation.y = -0.38; Q.scale.setScalar(1.02); G.add(Q);
  const cf = mat('#fff', { roughness: 0.9 });
  const conifere = (x, z, h) => { const t = groupe(maille(new THREE.CylinderGeometry(0.03 * h, 0.055 * h, h * 0.75, 10), mat('#7a5a3c', { roughness: 1 }), { p: [0, h * 0.37, 0] })); t.add(semis(feuille(1, 0.16, 0.5), mat('#fff', { side: THREE.DoubleSide }), 90, (o, i) => { const k = i / 90; o.position.y = h * (0.42 + 0.58 * k); o.rotation.set(1.45 - 0.55 * k, i * 2.4, 0, 'YXZ'); o.scale.setScalar(h * (0.3 * (1 - k * 0.75))); return ['#4f7f3c', '#66954a', '#3f6c34'][i % 3]; })); t.position.set(x, s.h(x, z) - 0.03, z); G.add(t); };
  conifere(1.95, -0.65, 2.7); conifere(-1.35, -1.35, 2.3); conifere(0.55, -1.85, 2.9); conifere(-2.1, -0.2, 1.4);
  const fo = semis(feuille(1, 0.12, 0.5), mat('#fff', { side: THREE.DoubleSide }), 150, (o, i) => { const k = Math.floor(i / 10), a = k * 2.4 + 0.5, r = 1.35 + (k % 4) * 0.27, x = Math.cos(a) * r, z = Math.sin(a) * r; o.position.set(x, s.h(x, z), z); o.rotation.set(0.8, i % 10 / 10 * TAU, 0, 'YXZ'); o.scale.setScalar(0.3 + 0.08 * (k % 3)); return ['#6f9f42', '#86b352'][k % 2]; }); G.add(fo);
  // Archaeopteryx
  const N = '#23303c', oi = groupe(creature([ell([0, 0, 0], [0.24, 0.11, 0.1], N), cap([0.18, 0.04, 0], [0.34, 0.13, 0], 0.06, 0.045, N), ell([0.4, 0.15, 0], [0.075, 0.055, 0.05], N), cap([0.44, 0.145, 0], [0.55, 0.125, 0], 0.03, 0.012, '#b58a4c', { k: 0.02 }), ell([0.41, 0.17, 0.042], [0.013, 0.013, 0.01], '#f0c040', { m: 1, k: 0.003 }), cap([-0.2, 0, 0], [-0.8, 0.02, 0], 0.045, 0.015, N), ell([-0.68, 0.02, 0], [0.32, 0.015, 0.12], '#3d5564', { k: 0.02 }), cap([-0.08, -0.08, 0.05], [-0.28, -0.14, 0.06], 0.03, 0.013, '#b58a4c', { m: 1 })], { n: 100, rug: 0.6 }));
  const AI = [1, -1].map((g) => { const w = groupe(), f = mat('#2c3f4e', { side: THREE.DoubleSide }), f2 = mat('#d8dcd0', { side: THREE.DoubleSide }); w.add(maille(new THREE.CapsuleGeometry(0.03, 0.62, 4, 8), mat(N), { p: [0.05, 0, g * 0.32], r: [Math.PI / 2, 0, 0] })); for (let i = 0; i < 13; i++) { const k = i / 12, p = maille(feuille(0.34 + 0.22 * k, 0.06, 0.05), i % 4 === 3 ? f2 : f, { p: [0.06 - 0.03 * k, 0.004 * i, g * (0.06 + 0.6 * k)] }); p.rotation.set(-Math.PI / 2, 0, g * (Math.PI / 2 * 1 + 0) - g * 0.0 + 0, 'XYZ'); p.rotation.set(Math.PI / 2, 0, Math.PI / 2 - g * (k ** 2) * 1.05); w.add(p); } w.position.set(0.05, 0.05, g * 0.06); oi.add(w); return [w, g]; });
  oi.scale.setScalar(0.95); G.add(oi);
  return { g: G, R: 2.75, cy: 0.42, tangage: 0.14, jour: { c: '#fff6d8', f: 3.2, ciel: '#dff2ea', sol: '#6a7a3c', a: 1.6, pos: [3, 6, 5] }, maj: (t) => { sa.userData.maj(t); Q.rotation.z = 0.012 * Math.sin(t * 0.7); AI.forEach(([w, g]) => { w.rotation.x = -g * (0.15 + 0.6 * Math.sin(t * 6)); }); const a = t * 0.4 + 2.6; oi.position.set(-0.85 + 0.7 * Math.cos(a), 2.05 + 0.16 * Math.sin(t * 0.8) + 0.05 * Math.sin(t * 6 + 2), 0.9 + 0.35 * Math.sin(a)); oi.rotation.set(0.25, -0.25 + 0.2 * Math.sin(a), 0.12); } };
};

S.fleur = () => {
  const G = groupe(), P = [], pet = (L, l, b) => { const g = feuille(L, l, b), q = g.attributes.position, c = []; const a = new THREE.Color('#fff4ee'), d = new THREE.Color('#e8486e'), k = new THREE.Color(); for (let i = 0; i < q.count; i++) { const v = q.getY(i) / L; k.copy(d).lerp(a, lisse(0.05, 1.05, v)); c.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.45, sheen: 0.6, sheenColor: '#ffd0dc' }), fl = groupe();
  [[9, 1.8, 0.46, 1.32, 0.25], [8, 1.5, 0.42, 1.02, 0.35], [6, 0.95, 0.32, 0.72, 0.35]].forEach(([n, L, l, inc, b], r) => { const g = pet(L, l, b); for (let i = 0; i < n; i++) { const pv = new THREE.Group(), p = maille(g, m, { p: [0, 0, 0.12], recoit: false }); pv.rotation.set(0, (i + r * 0.5) / n * TAU, 0); p.rotation.x = inc; pv.add(p); fl.add(pv); P.push([p, inc, i + r * 3]); } });
  const co = [cap([0, -0.05, 0], [0, 0.42, 0], 0.17, 0.1, '#8fae3c')]; for (let i = 0; i < 46; i++) { const k = i / 46, a = i * 2.4, r = 0.185 - 0.09 * k; co.push(ell([Math.cos(a) * r, 0.02 + 0.44 * k, Math.sin(a) * r], [0.035, 0.045, 0.035], i % 2 ? '#b9cf5a' : '#a3bf48', { k: 0.012 })); }
  fl.add(creature(co, { n: 80, rug: 0.5 }));
  fl.add(semis(new THREE.CapsuleGeometry(0.02, 0.26, 4, 8), mat('#fff', { roughness: 0.5 }), 70, (o, i) => { const a = i * 2.4, r = 0.24 + 0.13 * ((i * 0.618) % 1); o.position.set(Math.cos(a) * r, 0.1 + 0.05 * (i % 3), Math.sin(a) * r); o.rotation.set(0.45 * Math.sin(a), 0, -0.45 * Math.cos(a)); return i % 3 ? '#ffd23c' : '#ffb02c'; }));
  fl.position.y = 0.25; fl.rotation.set(0.42, 0, -0.12);
  const tg = creature([cap([0, 0.2, 0], [0.1, -0.9, -0.12], 0.075, 0.085, '#6f8f3c'), cap([0.1, -0.9, -0.12], [-0.12, -2.3, -0.1], 0.085, 0.12, '#7a6a3c')], { n: 60 });
  const fe = mat('#3f7f46', { side: THREE.DoubleSide, roughness: 0.35 }), ff = groupe(); [[0.1, -0.75, 0.6, 1.25], [0.05, -0.95, 2.6, 1.15], [0.02, -1.2, 4.4, 1.3], [0, -1.5, 5.6, 1.05], [0, -1.7, 1.5, 1.1]].forEach(([x, y, a, i]) => { const pv = new THREE.Group(), p = maille(feuille(1.7, 0.42, 0.35), fe); p.rotation.x = i; pv.position.set(x, y, -0.1); pv.rotation.y = a; pv.add(p); ff.add(pv); });
  // Coléoptère pollinisateur
  const bt = groupe(creature([ell([0, 0.1, 0], [0.2, 0.11, 0.14], '#1f6a5c'), cap([0.16, 0.2, 0], [-0.2, 0.17, 0], 0.008, 0.008, '#0c2a26', { k: 0.006 }), ell([0.2, 0.09, 0], [0.08, 0.075, 0.1], '#14463e'), ell([0.29, 0.08, 0], [0.055, 0.05, 0.06], '#0f2f2a')], { n: 70, rug: 0.16 })); const pt = mat('#0c1f1c'); [1, -1].forEach((g) => { [-0.09, 0.03, 0.15].forEach((x) => bt.add(tube([[x, 0.06, g * 0.08], [x + 0.01, 0.11, g * 0.2], [x - 0.02, 0, g * 0.27]], 0.01, pt))); bt.add(tube([[0.32, 0.1, g * 0.02], [0.42, 0.17, g * 0.08], [0.5, 0.15, g * 0.14]], 0.007, pt)); });
  const bp = new THREE.Group(); bp.add(bt); bt.scale.setScalar(0.95); fl.add(bp);
  G.add(fl, tg, ff);
  const po = points(110, () => ({ p: [alea(-2.4, 2.4), alea(-1.6, 2.4), alea(-1.8, 1.8)], c: '#fff3b0', s: alea(0.35, 0.9) }), 'p.x += sin(uT*.3+aG*30.)*.4; p.y += sin(uT*.25+aG*50.)*.3; al = .75;', { additif: false }); G.add(po);
  return { g: G, R: 2.15, cy: 0.05, tangage: 0.5, jour: { c: '#fff6e6', f: 2.9, ciel: '#fff0f0', sol: '#c06a78', a: 1.7, pos: [3, 6, 3] }, maj: (t) => { po.userData.maj(t); P.forEach(([p, i, n]) => { p.rotation.x = i + 0.03 * Math.sin(t * 0.9 + n * 0.7); }); bt.position.set(-0.3 + 0.06 * Math.sin(t * 0.6), 0.3, 1.05 + 0.1 * Math.sin(t * 0.4)); bt.rotation.set(-0.35, 1.5 + 0.2 * Math.sin(t * 0.5), 0); } };
};

S.asteroide = () => {
  const p = planete('cretace', 1.75, { air: '#8fd0ff', aire: 0.9, soleil: [3, 2.5, 4] }), G = groupe(p);
  const n = new THREE.Vector3(0.42, 0.42, 0.8).normalize(), dir = new THREE.Vector3(0.55, 0.62, 0.35).normalize(), im = n.clone().multiplyScalar(1.75);
  const roc = maille(caillou(0.17, 4, 0.4), mat('#5a4238', { roughness: 1, emissive: '#ff5a1c', emissiveIntensity: 0.35 }), { ombre: false });
  const tr = points(700, () => { const k = alea() ** 1.4; return { p: [alea(-1, 1) * 0.16 * (1 - k * 0.5), k * 2.2, alea(-1, 1) * 0.16 * (1 - k * 0.5)], c: ['#fff0c0', '#ffb050', '#ff6a24'][Math.min(2, Math.floor(k * 3.4))], s: (1 - k) * 2.6 + 0.5 }; }, 'p.x += sin(uT*14.+aG*90.)*.03; p.y += fract(aG*9.+uT*1.5)*.25; al = .75*(1.-position.y/2.3);');
  tr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const ec = halo('#fff0d0', 1, 0), feu = halo('#ff7a2c', 1, 0);
  const Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  const onde = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 10, 90), new THREE.MeshBasicMaterial({ color: '#ffc080', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); onde.quaternion.copy(Q);
  const ej = points(1500, () => { const a = alea(0, TAU), e = alea(0.35, 1.25), v = alea(0.5, 1.7), q = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)).multiplyScalar(v).applyQuaternion(Q); return { p: q.toArray(), c: ['#ffd9a0', '#ff8a3c', '#ff5a24', '#fff'][Math.floor(alea(0, 4))], s: alea(0.5, 1.7) }; }, `float k = max(0., mod(uT,13.)-3.4); vec3 q = vec3(${im.toArray().map((v) => v.toFixed(4))}); float d = k*1.25; vec3 w = q + p*d - normalize(q)*d*d*.16; float L = length(w); p = L < 1.77 ? w/L*1.77 : w; al = step(.001,k)*(1.-smoothstep(4.5,8.5,k));`);
  const voile = new THREE.Mesh(sph(1.8, 64, 44), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, c: { value: n } }, vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vP; uniform float k; uniform vec3 c; void main(){ float a = acos(clamp(dot(vP,c),-1.,1.)); float b = 1.-smoothstep(k-.35, k, a + .12*sin(vP.x*14.)*sin(vP.y*11.)*sin(vP.z*13.)); gl_FragColor = vec4(mix(vec3(.2,.1,.07), vec3(1.,.38,.1), exp(-a*(2.+k*2.5))), b*.86); }' }));
  G.add(roc, tr, ec, feu, onde, ej, voile, etoiles(420));
  ec.position.copy(im).multiplyScalar(1.03); feu.position.copy(im).multiplyScalar(1.02);
  return { g: G, R: 2.5, cy: 0.15, tangage: 0.12, fixe: 2.6, maj: (t) => {
    const k = t % 13, a = k / 3.4, q = Math.max(0, k - 3.4); p.userData.maj(t); ej.userData.maj(t); tr.userData.maj(t);
    const pos = im.clone().addScaledVector(dir, Math.max(0, 1 - a) * 3.0); roc.position.copy(pos); tr.position.copy(pos); roc.rotation.set(t, t * 1.3, 0); roc.visible = tr.visible = k < 3.4;
    ec.force.value = q > 0 ? 2.4 * Math.exp(-q * 1.3) : 0; ec.scale.setScalar(1 + 6 * lisse(0, 0.6, q)); feu.force.value = q > 0 ? 1.4 * Math.exp(-q * 0.35) : 0; feu.scale.setScalar(0.6 + 2 * lisse(0, 1.5, q));
    const f = Math.min(1.5, q * 0.6); onde.visible = q > 0 && f < 1.5; onde.position.copy(n).multiplyScalar(1.79 * Math.cos(f)); onde.scale.setScalar(Math.max(0.001, 1.79 * Math.sin(f))); onde.material.opacity = Math.max(0, 1 - f / 1.5);
    voile.material.uniforms.k.value = q * 0.42 * (1 - lisse(8.6, 9.6, q)); } };
};

S.primate = () => {
  const G = groupe(), br = creature([cap([-2.6, -0.75, -0.1], [-0.6, -0.45, 0], 0.24, 0.2, '#6b4e36', { k: 0.1 }), cap([-0.6, -0.45, 0], [1.2, -0.5, 0.1], 0.2, 0.15, '#6b4e36', { k: 0.1 }), cap([1.2, -0.5, 0.1], [2.7, -0.1, -0.1], 0.15, 0.06, '#6b4e36', { k: 0.1 }), cap([-0.9, -0.5, 0], [-1.6, 0.9, -0.6], 0.13, 0.05, '#6b4e36', { k: 0.1 }), cap([1.1, -0.5, 0.05], [1.7, -1.3, 0.4], 0.09, 0.03, '#6b4e36', { k: 0.1 })], { n: 150, rug: 1, motif: (c, x, y, z) => c.map((v) => v * (1 + 0.45 * bruit(x * 3, y * 22, z * 22))) });
  const A = '#a8713c', B = '#f0d9ae', D = '#5c3a22';
  const F = [ell([-0.15, 0.13, 0], [0.42, 0.29, 0.24], A, { rot: 0.42 }), ell([-0.02, 0.05, 0], [0.34, 0.22, 0.2], B, { rot: 0.42, k: 0.05 }), ell([0.38, 0.56, 0], [0.24, 0.22, 0.235], A, { k: 0.08 }), ell([0.52, 0.5, 0], [0.14, 0.13, 0.15], B, { k: 0.05 }), cap([0.58, 0.46, 0], [0.71, 0.43, 0], 0.07, 0.035, B, { k: 0.04 }), ell([0.745, 0.445, 0], [0.025, 0.022, 0.028], '#3a1c16', { k: 0.01 }), ell([0.545, 0.6, 0.115], [0.1, 0.115, 0.1], D, { m: 1, k: 0.012 }),
    ell([0.24, 0.76, 0.18], [0.045, 0.12, 0.09], '#c98f6a', { m: 1, k: 0.03 }),
    cap([0.2, 0.2, 0.17], [0.42, -0.02, 0.27], 0.085, 0.055, A, { m: 1, k: 0.05 }), cap([0.42, -0.02, 0.27], [0.5, -0.3, 0.17], 0.052, 0.035, A, { m: 1, k: 0.02 }), cap([-0.38, 0.03, 0.17], [-0.02, -0.0, 0.33], 0.15, 0.08, A, { m: 1, k: 0.06 }), cap([-0.02, -0.0, 0.33], [-0.3, -0.24, 0.27], 0.07, 0.042, A, { m: 1, k: 0.02 }), cap([-0.3, -0.24, 0.27], [-0.02, -0.33, 0.2], 0.042, 0.032, D, { m: 1, k: 0.02 })];
  for (let i = 0; i < 4; i++) F.push(cap([0.5, -0.3, 0.17], [0.44 + i * 0.05, -0.45, 0.2 - 0.02 * i], 0.024, 0.016, D, { m: 1, k: 0.012 }), cap([-0.02, -0.33, 0.2], [0.03 + i * 0.035, -0.42, 0.24 - 0.02 * i], 0.022, 0.015, D, { m: 1, k: 0.012 }));
  const q = [[-0.5, 0.0], [-0.85, -0.12], [-1.15, -0.5], [-1.2, -0.95], [-1.0, -1.35], [-0.68, -1.45], [-0.52, -1.25]]; q.slice(1).forEach((p, i) => F.push(cap([...q[i], 0.05 + i * 0.09], [...p, 0.14 + i * 0.09], i < 4 ? 0.05 : 0.062, i < 3 ? 0.05 : 0.066, i > 3 ? D : A, { k: 0.03 })));
  const an = groupe(creature(F, { n: 200, rug: 0.95, motif: (c, x, y, z) => c.map((v) => v * (1 + 0.32 * bruit(x * 34, y * 22, z * 34))) })), ir = new THREE.MeshPhysicalMaterial({ color: '#e08a1c', roughness: 0.08, clearcoat: 1 }), pu = new THREE.MeshPhysicalMaterial({ color: '#080504', roughness: 0.05, clearcoat: 1 });
  [1, -1].forEach((s) => an.add(maille(sph(0.082), ir, { p: [0.588, 0.605, s * 0.126] }), maille(sph(0.05), pu, { p: [0.632, 0.61, s * 0.138] }), maille(sph(0.011, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' }), { p: [0.675, 0.635, s * 0.145], ombre: false })));
  an.position.set(-0.1, 0.17, 0.02); an.scale.setScalar(1.3); an.rotation.y = -0.25;
  const vert = mat('#fff', { side: THREE.DoubleSide, roughness: 0.55 }), vent = onduler(vert, { axe: 'x', selon: 'y', amp: 0.05, freq: 1.4, vit: 1.3, depuis: 0 });
  const fe = semis(feuille(1, 0.27, 0.25), vert, 95, (o, i) => { const z = [[2.2, -0.2, -0.05, 0.75], [-1.55, 0.85, -0.6, 0.65], [1.75, -1.3, 0.4, 0.55], [-2.3, -0.65, -0.1, 0.6]][i % 4]; o.position.set(z[0] + alea(-1, 1) * z[3], z[1] + alea(-0.6, 0.6) * z[3], z[2] + alea(-1, 1) * z[3]); o.rotation.set(alea(0.8, 2.3), alea(0, TAU), alea(-0.4, 0.4), 'YXZ'); o.scale.setScalar(alea(0.35, 0.72)); return ['#4f9440', '#6cb04c', '#3d7c3a', '#8cc25a'][(i >> 2) % 4]; });
  const fr = semis(sph(0.1, 18, 14), mat('#d8432f', { roughness: 0.3 }), 9, (o, i) => { const z = i % 2 ? [2.0, -0.45, 0.1] : [1.7, -1.45, 0.45]; o.position.set(z[0] + alea(-0.25, 0.25), z[1] + alea(-0.2, 0.1), z[2] + alea(-0.2, 0.2)); o.scale.setScalar(alea(0.7, 1.1)); });
  G.add(br, an, fe, fr);
  return { g: G, R: 1.95, cy: -0.05, tangage: 0.1, lacet: 0.35, jour: { c: '#fff8d8', f: 2.9, ciel: '#e0f4cc', sol: '#3f6a34', a: 1.7, pos: [4, 5, 4] }, maj: (t) => { vent(t); an.rotation.z = 0.015 * Math.sin(t * 1.4); an.rotation.y = -0.25 + 0.12 * Math.sin(t * 0.45); } };
};

/* ---------- Humains ---------- */

const poser = (x, s, a, b, r) => { x.position.set(a, s.h(a, b) - 0.01, b); x.rotation.y = r; return x; };
const SAV = { c: '#fff6e0', f: 3.9, ciel: '#ffffff', sol: '#c9a47c', a: 2.1, pos: [3.5, 5, 4] };
const flotte = (o, s, y0) => (t) => { o.scale.y = o.userData.h * (1 + 0.004 * Math.sin(t * 1.7)); o.rotation.z = 0.008 * Math.sin(t * 0.9); };
const vivant = (o) => { o.userData.h = o.scale.y; return flotte(o); };

S.toumai = () => {
  const s = socle({ dessus: '#93a055', dessus2: '#b09a5c', flanc: '#7a5a3c', relief: 0.12 }), G = groupe(s);
  const h = poser(hominine({ h: 2.35, jambe: 0.4, bras: 0.5, penche: 0.32, crane: 0.82, front: 1.5, museau: 1.1, peau: '#4a3026', poil: '#2c1d15', velu: 1, cheveux: 0.3, large: 1.12 }), s, 0.35, 0.55, -0.55); G.add(h);
  const a = arbreRond(3.0); a.position.set(-1.25, s.h(-1.25, -0.5), -0.55); const b = arbreRond(2.2, ['#6b9440', '#86a84e']); b.position.set(1.55, s.h(1.55, -1.1), -1.1); G.add(a, b);
  const e = herbe(s, 420, ['#a8b45a', '#c4bd6c', '#87a04a'], [0.4, 2.4], 0.3), w = eau(-1.12, 0.62, '#5f9ab0', 0.85); w.position.set(1.5, s.h(1.5, 1.2) + 0.07, 1.15); w.scale.set(1, 1, 0.7); G.add(e, w, pierres(s, 12, '#a08a68', [1.2, 2.3], [0.05, 0.16]));
  return { g: G, R: 2.35, cy: 0.1, tangage: 0.14, jour: SAV, maj: tout(e, vivant(h)) };
};

S.lucy = () => {
  const s = socle({ dessus: '#b9aa95', dessus2: '#a3937e', flanc: '#7a5a44', relief: 0.06 }), G = groupe(s);
  const P = { jambe: 0.43, bras: 0.45, penche: 0.12, crane: 0.88, front: 1.1, museau: 0.95, peau: '#5c3c2c', poil: '#3f2a1d', velu: 0.8, cheveux: 0.35, large: 1.08 };
  const a = poser(hominine({ ...P, h: 2.15 }), s, 0.7, 0.5, -0.35), b = poser(hominine({ ...P, h: 1.45, crane: 0.98 }), s, 0.35, 1.25, -0.35); G.add(a, b);
  const pas = semis(sph(1, 16, 10), mat('#75634f', { roughness: 1 }), 26, (o, i) => { const l = i % 2, j = Math.floor(i / 2), pt = i >= 14, d = (pt ? 0.35 : 0.4) + j % 7 * (pt ? 0.3 : 0.4), u = 0.35, x0 = pt ? 0.35 : 0.7, z0 = pt ? 1.25 : 0.5, x = x0 - Math.cos(u) * d + Math.sin(u) * (l ? 0.12 : -0.12), z = z0 - Math.sin(u) * d - Math.cos(u) * (l ? 0.12 : -0.12); const k = pt ? 0.7 : 1; o.position.set(x + (l ? 0.12 : 0), s.h(x, z) + 0.004, z); o.rotation.y = -u; o.scale.set(0.15 * k, 0.012, 0.065 * k); if (Math.hypot(x, z) > 2.35) o.scale.setScalar(0.0001); }, { ombre: false }); G.add(pas);
  const v = maille(new THREE.ConeGeometry(1.05, 1.25, 48, 8), mat('#7d6858', { roughness: 1 }), { p: [-1.05, -0.5, -1.35] }), f = fumee(-1.05, 0.1, -1.35, 1.6, 0.34, '#a8978a', 12, 0.7, 0.05); G.add(v, f);
  const ac = acacia(1.7); ac.position.set(1.6, s.h(1.6, -1.1), -1.1); G.add(ac); const e = herbe(s, 130, ['#c9b46a', '#b0a05c'], [1.7, 2.4], 0.24); G.add(e);
  return { g: G, R: 2.45, cy: -0.1, tangage: 0.24, jour: SAV, maj: tout(e, f, vivant(a), vivant(b)) };
};

const biface = (c = '#8a8f94') => creature([ell([0, 0, 0], [0.5, 0.7, 0.15], c), cap([0, 0.2, 0], [0, 0.85, 0], 0.27, 0.05, c, { k: 0.2 })], { n: 80, rug: 0.4, motif: (q, x, y, z) => { const k = 0.72 + 0.5 * (h3b(Math.floor(x * 7 + Math.sin(y * 5)), Math.floor(y * 6 + x * 2), z > 0 ? 1 : 0)); return q.map((v) => v * k); } });
const h3b = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

S.habilis = () => {
  const s = socle({ dessus: '#c2935a', dessus2: '#ad7c48', flanc: '#80502f', relief: 0.1 }), G = groupe(s);
  const h = hominine({ h: 3.15, bras: 0.42, penche: 0.42, crane: 0.95, front: 0.95, museau: 0.65, peau: '#6b4430', poil: '#33221a', velu: 0.35, cheveux: 0.6, pose: 'accroupi', large: 1.05 }); poser(h, s, -0.35, 0.2, -0.45); G.add(h);
  const st = mat('#9aa0a2', { roughness: 0.6, flatShading: true }), m = h.mains; h.add(maille(caillou(0.036, 1, 0.5), st, { p: [m[1][0] + 0.03, m[1][1] - 0.02, m[1][2] - 0.01] }), maille(caillou(0.042, 1, 0.5), mat('#6f5a50', { roughness: 0.6, flatShading: true }), { p: [m[-1][0] + 0.03, m[-1][1] - 0.035, m[-1][2] + 0.015] }));
  const ec = semis(caillou(1, 0, 0.6), st, 34, (o) => { const a = alea(0, TAU), r = 0.1 + 0.75 * alea(), x = 0.8 + Math.cos(a) * r, z = 0.75 + Math.sin(a) * r; o.position.set(x, s.h(x, z) + 0.02, z); o.scale.set(alea(0.04, 0.12), 0.025, alea(0.04, 0.09)); o.rotation.y = alea(0, 6); }); G.add(ec);
  const os = groupe(); [[1.35, 0.15, 0.4], [1.2, 1.35, 1.6], [0.35, 1.55, 2.6]].forEach(([x, z, r]) => { const b = creature([cap([-0.3, 0, 0], [0.3, 0, 0], 0.045, 0.045, '#eadfc6'), ell([-0.33, 0, 0.045], [0.07, 0.06, 0.06], '#eadfc6', { m: 1 }), ell([0.33, 0, 0.045], [0.07, 0.06, 0.06], '#eadfc6', { m: 1 })], { n: 50 }); b.position.set(x, s.h(x, z) + 0.05, z); b.rotation.y = r; os.add(b); }); G.add(os);
  const a = acacia(2.8); a.position.set(-1.35, s.h(-1.35, -1.1), -1.1); const e = herbe(s, 260, ['#d0ad5c', '#b89a50', '#a5a050'], [1.5, 2.4], 0.34); G.add(a, e, pierres(s, 16, ['#94785c', '#ab8c6a'], [1.3, 2.3], [0.07, 0.22]));
  return { g: G, R: 2.4, cy: -0.1, tangage: 0.22, jour: SAV, maj: (t) => { tout(e, vivant(h))(t); } };
};

S.erectus = () => {
  const s = socle({ dessus: '#c4ab5e', dessus2: '#a89a52', flanc: '#80603a', relief: 0.12 }), G = groupe(s);
  const h = poser(hominine({ h: 2.85, jambe: 0.49, bras: 0.39, penche: 0.06, crane: 1, front: 1.0, museau: 0.42, peau: '#6e432d', poil: '#22160f', cheveux: 0.7, main: 'biface', habit: null, velu: 0 }), s, 0.55, 0.45, -0.5); G.add(h);
  const b = biface('#8d8a80'); b.scale.setScalar(0.075); b.position.set(h.mains[1][0] + 0.03, h.mains[1][1] + 0.01, h.mains[1][2]); b.rotation.z = -0.5; h.add(b);
  const h2 = poser(hominine({ h: 2.6, jambe: 0.48, bras: 0.39, penche: 0.07, crane: 0.98, front: 0.8, museau: 0.4, peau: '#7a4c33', poil: '#22160f', cheveux: 1 }), s, -0.75, -0.25, -0.5); G.add(h2);
  const e = herbe(s, 620, ['#d8c06a', '#c4aa52', '#a8a550'], [0.9, 2.45], 0.34), a = acacia(2.5); a.position.set(1.65, s.h(1.65, -1.2), -1.2); const a2 = acacia(1.5); a2.position.set(-1.8, s.h(-1.8, 0.7), 0.5); G.add(e, a, a2, pierres(s, 10, '#a08a64', [1.2, 2.3], [0.06, 0.18]));
  return { g: G, R: 2.5, cy: 0.08, tangage: 0.13, jour: SAV, maj: tout(e, vivant(h), vivant(h2)) };
};

S.feu = () => {
  const s = socle({ dessus: '#5a5a48', dessus2: '#4a4a3c', flanc: '#2c2c30', relief: 0.1 }), G = groupe(s);
  const P = { jambe: 0.45, bras: 0.38, crane: 1.1, front: 0.95, museau: 0.32, peau: '#c08a68', poil: '#6b3a20', cheveux: 1.1, barbe: true, pose: 'accroupi', large: 1.22, habit: '#5c4432', penche: 0.38 };
  const a = poser(hominine({ ...P, h: 3.0 }), s, -1.15, 0.25, -0.1), b = poser(hominine({ ...P, h: 2.8, barbe: false, poil: '#4a2a1c', cheveux: 1.5, large: 1.12, peau: '#b67f5e' }), s, 1.2, 0.1, Math.PI + 0.15); G.add(a, b);
  const bo = mat('#4a3020', { roughness: 1 }), fx = 0.03, fz = 0.45, fy = s.h(fx, fz); for (let i = 0; i < 7; i++) { const r = i / 7 * TAU; G.add(maille(new THREE.CylinderGeometry(0.045, 0.055, 0.75, 9), bo, { p: [fx + Math.cos(r) * 0.17, fy + 0.15, fz + Math.sin(r) * 0.17], r: [Math.sin(r) * -0.95, 0, Math.cos(r) * 0.95] })); }
  for (let i = 0; i < 11; i++) { const r = i / 11 * TAU; G.add(maille(caillou(0.12, 2), mat('#7a766c', { roughness: 1 }), { p: [fx + Math.cos(r) * 0.52, fy + 0.03, fz + Math.sin(r) * 0.52], s: [1, 0.75, 1] })); }
  const C = [new THREE.Color('#fff0a0'), new THREE.Color('#ffa030'), new THREE.Color('#e03c10')], c = new THREE.Color();
  const fl = bouffees(46, new THREE.MeshBasicMaterial({ color: '#fff' }), (o, k, i) => { const a2 = i * 2.4, r = 0.2 * (1 - k) * ((i * 0.618) % 1); o.position.set(fx + Math.cos(a2) * r + 0.05 * Math.sin(k * 9 + i), fy + 0.12 + k * 1.05, fz + Math.sin(a2) * r); const z = 0.17 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.25)) * (1 - k * 0.75); o.scale.set(z, z * 1.6, z); k < 0.4 ? c.copy(C[0]).lerp(C[1], k / 0.4) : c.copy(C[1]).lerp(C[2], (k - 0.4) / 0.6); return c.getHex(); }, { vit: 0.75 });
  const br = points(90, () => ({ p: [fx + alea(-0.25, 0.25), alea(0, 3.4), fz + alea(-0.25, 0.25)], c: '#ffb050', s: alea(0.3, 0.8) }), 'float k = mod(p.y+uT*.7, 3.4); p.x += sin(k*3.+aG*40.)*.12*k; p.z += cos(k*2.+aG*60.)*.12*k; p.y = k - .9; al = 1.-k/3.4;');
  const li = new THREE.PointLight('#ff9a50', 7.5, 9, 1.4); li.position.set(fx, fy + 0.75, fz); li.castShadow = true; li.shadow.mapSize.set(512, 512); li.shadow.bias = -0.004; li.shadow.radius = 4;
  const ho = halo('#ff8a2c', 2.7, 0.5); ho.position.set(fx, fy + 0.5, fz);
  const pin = (x, z, h) => { const b = bati(); sapin(b, 0, 0, 0, h * 1.1, '#2c4a3c'); const t = b.fini(); t.position.set(x, s.h(x, z), z); G.add(t); };
  pin(-1.2, -1.45, 2.5); pin(0.35, -1.75, 3.0); pin(1.6, -1.25, 2.1); pin(-2.05, -0.65, 1.5);
  G.add(fl, br, li, ho, etoiles(420), pierres(s, 12, '#5f5f5a', [1.6, 2.35], [0.06, 0.18]));
  return { g: G, R: 2.35, cy: 0.05, tangage: 0.17, jour: { c: '#8fb0e0', f: 1.1, ciel: '#7a9ac8', sol: '#4a3a30', a: 1.3, pos: [-4, 6, 2] }, maj: (t) => { tout(fl, br, vivant(a), vivant(b))(t); li.intensity = 7.5 + 1.1 * Math.sin(t * 11) + 0.8 * Math.sin(t * 17.3); ho.force.value = 0.5 + 0.06 * Math.sin(t * 13); } };
};

S.sapiens = () => {
  const s = socle({ dessus: '#cf9a62', dessus2: '#b98550', flanc: '#8a5234', relief: 0.1 }), G = groupe(s);
  const P = { jambe: 0.48, bras: 0.37, crane: 1.06, museau: 0, penche: 0.0, velu: 0 };
  const a = poser(hominine({ ...P, h: 2.75, front: 0.4, peau: '#7a4a30', poil: '#17100c', cheveux: 0.7, barbe: true, main: 'lance', pose: 'debout', habit: '#d9b98a' }), s, 0.75, 0.25, -0.65);
  const b = poser(hominine({ ...P, h: 2.55, front: 0.15, peau: '#8a5636', poil: '#1c120d', cheveux: 1.6, pose: 'debout', habit: '#8f3b24' }), s, -0.35, 0.35, -0.4);
  const c = poser(hominine({ ...P, h: 1.65, front: 0, crane: 1.28, jambe: 0.45, peau: '#80502f', poil: '#17100c', cheveux: 0.8, pose: 'marche', habit: '#e6cfa2' }), s, 0.15, 1.05, -0.3);
  const m = a.mains[1], l = groupe(maille(new THREE.CylinderGeometry(0.0065, 0.0075, 1.12, 8), mat('#7a5638')), maille(new THREE.ConeGeometry(0.02, 0.085, 4), mat('#c9c6bb', { flatShading: true, roughness: 0.4 }), { p: [0, 0.6, 0], s: [1, 1, 0.4] })); l.position.set(m[0] + 0.012, 0.55, m[2]); a.add(l);
  G.add(a, b, c);
  // Entrée de grotte
  const F = [ell([-0.9, 0.5, -1.35], [1.25, 1.35, 0.6], '#b5784e', { k: 0.2 }), ell([0.75, 0.35, -1.5], [1.0, 1.05, 0.55], '#a86c46', { k: 0.2 }), ell([-0.1, 1.15, -1.5], [1.1, 0.7, 0.55], '#c08a5c', { k: 0.2 }), ell([-0.15, 0.0, -0.85], [0.62, 0.85, 0.75], '#38201a', { creux: 1, k: 0.1 })];
  G.add(creature(F, { n: 90, rug: 1, motif: (q, x, y, z) => q.map((v) => v * (0.88 + 0.16 * Math.sin(y * 13 + 2 * bruit(x * 2, y * 2, z * 2)) + 0.25 * bruit(x * 5, y * 5, z * 5))), p: [-0.1, -1.1, 0] }));
  const e = herbe(s, 170, ['#c4a85a', '#a8a254'], [1.5, 2.4], 0.26); G.add(e, pierres(s, 16, ['#b07a50', '#96623f'], [1.4, 2.35], [0.06, 0.2]));
  return { g: G, R: 2.45, cy: 0.02, tangage: 0.13, jour: SAV, maj: tout(e, vivant(a), vivant(b), vivant(c)) };
};

function toileMains() {
  const W = 1024, H = 768, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#d8bb9c'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${alea() < 0.5 ? '70,40,25' : '235,205,170'},${alea(0.02, 0.09)})`; x.beginPath(); x.ellipse(alea(0, W), alea(0, H), alea(3, 46), alea(2, 18), alea(0, 3), 0, TAU); x.fill(); }
  const fond = x.getImageData(0, 0, W, H);
  const main = (cx, cy, k, r, inv, op) => {
    const t = document.createElement('canvas'); t.width = W; t.height = H; const y = t.getContext('2d');
    const g = y.createRadialGradient(cx, cy, 30 * k, cx, cy, 215 * k); g.addColorStop(0, `rgba(150,38,20,${op})`); g.addColorStop(0.55, `rgba(150,38,20,${op * 0.8})`); g.addColorStop(1, 'rgba(150,38,20,0)'); y.fillStyle = g; y.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { const a = alea(0, TAU), d = 215 * k * alea() ** 0.6; y.fillStyle = `rgba(140,30,15,${alea(0.1, 0.6) * op})`; y.beginPath(); y.arc(cx + Math.cos(a) * d * 1.08, cy + Math.sin(a) * d * 1.08, alea(0.6, 3.2), 0, TAU); y.fill(); }
    y.globalCompositeOperation = 'destination-out'; y.translate(cx, cy); y.rotate(r); y.scale(inv * k, k); y.fillStyle = '#000'; y.lineCap = 'round'; y.lineJoin = 'round'; y.filter = 'blur(1.5px)';
    y.beginPath(); y.roundRect(-46, -34, 92, 112, 34); y.fill(); y.lineWidth = 44; y.beginPath(); y.moveTo(0, 60); y.lineTo(5, 175); y.stroke();
    [[-32, -10, -50, -92, 21], [-11, -20, -16, -118, 22], [12, -20, 20, -112, 21], [34, -8, 53, -78, 18], [-28, 48, -92, -2, 24]].forEach(([a, b, d, e, l]) => { y.lineWidth = l; y.beginPath(); y.moveTo(a, b); y.lineTo(d, e); y.stroke(); });
    x.drawImage(t, 0, 0);
  };
  x.putImageData(fond, 0, 0);
  main(510, 380, 1.18, -0.08, 1, 0.95); main(215, 250, 0.78, -0.35, -1, 0.75); main(810, 260, 0.82, 0.3, 1, 0.8); main(250, 575, 0.62, 0.15, 1, 0.6); main(800, 580, 0.66, -0.2, -1, 0.65);
  // Bords estompés : la paroi se perd dans l'obscurité
  x.globalCompositeOperation = 'destination-in'; x.save(); x.scale(1, H / W); const f = x.createRadialGradient(W / 2, W / 2, W * 0.27, W / 2, W / 2, W * 0.5); f.addColorStop(0, '#000'); f.addColorStop(0.6, 'rgba(0,0,0,.75)'); f.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = f; x.fillRect(0, 0, W, W); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

S.grotte = () => {
  const g = new THREE.PlaneGeometry(6.4, 4.8, 90, 70), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, 0.22 * bruit(x * 0.9, y * 0.9, 3) + 0.07 * bruit(x * 2.8, y * 2.8, 5) + 0.11 * (x * x * 0.5 + y * y * 0.55) - 0.25); } g.computeVertexNormals();
  const mur = maille(g, new THREE.MeshStandardMaterial({ map: toileMains(), roughness: 1, transparent: true }), { p: [0, 0.25, -0.6], ombre: false }), G = groupe(mur);
  const sol = socle({ r: 2.6, dessus: '#6b4a36', dessus2: '#5a3c2c', flanc: '#3a241a', relief: 0.1, y: -1.75 }); G.add(sol);
  const h = hominine({ h: 2.7, bras: 0.37, crane: 1.06, museau: 0, front: 0.2, peau: '#6b4029', poil: '#120c09', cheveux: 1.2, pose: 'debout', habit: '#8a5a3c' }); h.position.set(1.75, sol.h(1.6, 0.9), 0.85); h.rotation.y = 2.35; G.add(h);
  const t = groupe(maille(new THREE.CylinderGeometry(0.03, 0.045, 0.85, 9), mat('#4a2f1e'), { p: [0, 0, 0] })); t.position.set(-1.5, -1.25, 0.85); G.add(t);
  const fl = bouffees(26, new THREE.MeshBasicMaterial({ color: '#fff' }), (o, k, i) => { o.position.set(-1.5 + 0.05 * Math.sin(k * 8 + i), -0.85 + k * 0.62, 0.85 + 0.05 * Math.cos(i * 2.4)); const z = 0.1 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.25)) * (1 - k * 0.7); o.scale.set(z, z * 1.7, z); return k < 0.35 ? '#ffe99a' : k < 0.7 ? '#ffa838' : '#e8501a'; }, { vit: 0.8 });
  const l = new THREE.PointLight('#ffc48c', 17, 11, 1.5), ho = halo('#ff9a3c', 1.9, 0.6); l.position.set(-1.0, -0.2, 1.7); ho.position.set(-1.5, -0.55, 0.85); G.add(fl, l, ho);
  return { g: G, R: 2.1, cy: 0.1, tangage: 0.02, borne: 0.65, jour: { c: '#ffe4c8', f: 1.3, ciel: '#d8b89c', sol: '#5a3a28', a: 1.2, pos: [2, 3, 5] }, maj: (q) => { fl.userData.maj(q); vivant(h)(q); l.intensity = 17 + 2.6 * Math.sin(q * 10) + 1.7 * Math.sin(q * 16.7); } };
};

S.champ = () => {
  const s = socle({ dessus: '#b08a48', dessus2: '#9a7a3e', flanc: '#7a5030', relief: 0.07 }), G = groupe(s);
  const tm = mat('#fff', { side: THREE.DoubleSide }), v1 = onduler(tm, { axe: 'x', selon: 'y', amp: 0.09, freq: 1.2, vit: 1.6, depuis: 0 });
  const epi = sculpter([...Array.from({ length: 12 }, (_, i) => ell([0, 0.72 + i * 0.03, (i % 2 ? 0.03 : -0.03)], [0.024, 0.036, 0.024], '#f0c050', { k: 0.008 })), cap([0, 0, 0], [0, 0.75, 0], 0.009, 0.009, '#c9a040')], { n: 40 });
  const bm = mat('#fff', { vertexColors: true, roughness: 0.7 }), v2 = onduler(bm, { axe: 'x', selon: 'y', amp: 0.09, freq: 1.2, vit: 1.6, depuis: 0 });
  const E = []; for (let i = 0; i < 17; i++) for (let j = 0; j < 26; j++) { const x = -2.3 + i * 0.17, z = 1.95 - j * 0.105; if (Math.hypot(x, z) < 2.32 && x + z * 0.35 < 0.45 && !(z < -0.55)) E.push([x + alea(-0.04, 0.04), z + alea(-0.03, 0.03)]); }
  const bl = semis(epi, bm, E.length, (o, i) => { const [x, z] = E[i]; o.position.set(x, s.h(x, z) - 0.02, z); o.rotation.set(alea(-0.08, 0.08), alea(0, TAU), alea(-0.08, 0.08)); o.scale.setScalar(alea(0.85, 1.15) * 0.92); return ['#ffffff', '#ffe9b8', '#f4dca0'][i % 3]; });
  const fe = semis(feuille(0.5, 0.035, 0.3), tm, E.length, (o, i) => { const [x, z] = E[i]; o.position.set(x, s.h(x, z), z); o.rotation.set(0.35, i * 2.4, 0, 'YXZ'); return ['#c9b050', '#a8a848'][i % 2]; }, { ombre: false }); G.add(bl, fe);
  const mai = (x, z, r, h) => { const t = groupe(maille(new THREE.CylinderGeometry(r, r * 1.05, h, 40), mat('#cfa877', { roughness: 1 }), { p: [0, h / 2 - 0.05, 0] }), maille(new THREE.ConeGeometry(r * 1.28, h * 0.8, 40, 5), mat('#a87c40', { roughness: 1 }), { p: [0, h * 1.32, 0] }), maille(new THREE.BoxGeometry(r * 0.55, h * 0.72, 0.1), mat('#3f281a', { roughness: 1 }), { p: [0, h * 0.32, r * 1.0] })); t.add(semis(new THREE.ConeGeometry(0.03, h * 0.62, 5), mat('#c49a54', { roughness: 1 }), 70, (o, i) => { const a = i / 70 * TAU * 2, k = i % 2; o.position.set(Math.cos(a) * r * (k ? 1.08 : 0.72), h * (k ? 1.12 : 1.42), Math.sin(a) * r * (k ? 1.08 : 0.72)); o.rotation.set(Math.sin(a) * -1.0, 0, Math.cos(a) * 1.0); })); t.position.set(x, s.h(x, z), z); return t; };
  const m1 = mai(1.25, -0.75, 0.62, 0.85), m2 = mai(-0.35, -1.55, 0.52, 0.72); m1.rotation.y = 0.1; G.add(m1, m2);
  const h = poser(hominine({ h: 1.7, jambe: 0.48, bras: 0.37, crane: 1.06, front: 0.1, museau: 0, peau: '#a06a44', poil: '#1c120d', cheveux: 1.5, habit: '#b5482e', main: 'faucille' }), s, 0.98, 0.8, 2.9); G.add(h);
  const pa = maille(new THREE.TorusGeometry(0.05, 0.007, 8, 20, 3.4), mat('#c9c6bb', { roughness: 0.4 }), { p: [h.mains[1][0] + 0.05, h.mains[1][1] + 0.03, h.mains[1][2]] }); h.add(pa);
  // Une chèvre, parmi les premiers animaux d'élevage
  const W = '#e6d8bf', ch = creature([ell([0, 0.5, 0], [0.32, 0.17, 0.14], W), cap([0.24, 0.55, 0], [0.4, 0.75, 0], 0.09, 0.065, W), ell([0.48, 0.79, 0], [0.12, 0.065, 0.058], W, { rot: -0.35 }), cap([0.42, 0.85, 0.03], [0.3, 1.02, 0.06], 0.022, 0.016, '#6b5a48', { m: 1, k: 0.01 }), cap([0.3, 1.02, 0.06], [0.16, 1.0, 0.09], 0.016, 0.006, '#6b5a48', { m: 1, k: 0.01 }), cap([0.42, 0.8, 0.05], [0.38, 0.77, 0.14], 0.022, 0.012, '#c4ae8c', { m: 1, k: 0.01 }), cap([0.53, 0.72, 0], [0.52, 0.62, 0], 0.02, 0.006, '#c4ae8c'), ell([0.48, 0.82, 0.052], [0.012, 0.012, 0.008], '#0c0806', { m: 1, k: 0.003 }), cap([0.2, 0.45, 0.09], [0.22, 0.0, 0.1], 0.05, 0.024, W, { m: 1 }), cap([-0.22, 0.45, 0.09], [-0.25, 0.0, 0.1], 0.065, 0.024, W, { m: 1 }), cap([-0.3, 0.58, 0], [-0.4, 0.66, 0], 0.03, 0.015, W)], { n: 120, motif: (c, x, y, z) => c.map((v) => v * (x < 0.0 && bruit(x * 5 + 3, y * 5, z * 5) > 0.05 ? 0.5 : 1) * (1 + 0.15 * bruit(x * 30, y * 30, z * 30))), s: 0.82 }); ch.position.set(1.8, s.h(1.8, 0.55), 0.55); ch.rotation.y = -2.2; G.add(ch);
  return { g: G, R: 2.35, cy: -0.3, tangage: 0.32, jour: { c: '#fff2c4', f: 3.4, ciel: '#fff0cc', sol: '#9a6a30', a: 1.4, pos: [4, 5, 3.5] }, maj: tout(v1, v2, vivant(h)) };
};

S.aujourdhui = () => {
  const c = new THREE.TextureLoader().load(new URL('../assets/terre.png', import.meta.url).href, () => S.signal?.()); c.minFilter = THREE.LinearFilter; c.generateMipmaps = false; c.wrapS = THREE.RepeatWrapping;
  const p = planete('reelle', 1.9, { air: '#7cc8ff', aire: 1.15, carte: c, soleil: [-3.2, 1.6, 1.9] }), G = groupe(p); p.rotation.y = -0.25;
  const l = planete('roche', 0.2, { aire: 0, soleil: [-3.2, 1.6, 1.9] }); l.position.set(2.1, 1.75, -2.6);
  const iss = groupe(maille(new THREE.BoxGeometry(0.15, 0.022, 0.022), mat('#e8eef2', { metalness: 0.3, roughness: 0.4 })), ...[-0.06, 0.06].flatMap((x) => [0.075, -0.075].map((z) => maille(new THREE.BoxGeometry(0.04, 0.004, 0.11), mat('#c98a3c', { metalness: 0.4, roughness: 0.35 }), { p: [x, 0, z] })))), pi = groupe(iss); pi.rotation.set(0.9, 0, 0.35);
  G.add(l, pi, etoiles(480));
  return { g: G, R: 2.2, tangage: 0.28, jour: { c: '#fff', f: 3, ciel: '#8fb8d8', sol: '#1c3040', a: 1, pos: [-3.2, 1.6, 1.9] }, maj: (t) => { p.userData.maj(t); p.rotation.y = -0.25 + t * 0.045; const a = t * 0.22 + 0.8; iss.scale.setScalar(0.7); iss.position.set(Math.cos(a) * 2.12, 0, Math.sin(a) * 2.12); iss.rotation.y = -a + Math.PI / 2; } };
};

export function construire(nom, i) { semer(i + 1); return S[nom](); }
export { arc3, sph, lueur, disque, tout, eau, herbe, pierres, fronde, arbreRond, fumee, poser, vivant };
