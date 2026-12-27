// Une fonction par scène. Chacune renvoie :
//   g      : le groupe d'objets 3D
//   maj    : (t) => animation, t en secondes (facultatif)
//   R      : rayon à faire tenir dans le cadre ; cy : hauteur visée
//   lacet, tangage : angle de vue de départ (radians)
//   jour   : { c, f, ciel, sol, a, pos } réglages de lumière (facultatif)
//   fixe   : instant montré quand les animations sont désactivées
import {
  THREE, TAU, lisse, semer, alea, bruit, mat, maille, onduler, creature, tache, socle, semis, caillou,
  bouffees, points, etoiles, plancton, halo, planete, fondre, BRUIT_GLSL, BRAISE_GLSL, rider, groupe, tube, feuille, sculpter, cap, ell,
} from './kit.js';
import { deuxFaces, detailler, greffer, GRAIN, TEMPS } from './matiere.js';
import { choc } from './theia.js';
import { hominine, promener, regard } from './humains.js';
import { pelage, touffe as meches } from './pelage.js';
import { squelette, trajet, cheminer } from './os.js';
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
  }, `float k = uT/20.; float e = 1.-pow(1.-k, 3.4); p *= e*1.1 + .006; float a = uT*.05/(length(position)*.6+.5); p.xz = mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
     // La matière se rassemble en filaments, puis les premières étoiles s'allument.
     float w = smoothstep(.3, .9, k); p -= sin(p*4.6 + sin(p.yzx*3.1)*1.5)*.17*w; float n = smoothstep(.55 + .3*aG, .62 + .3*aG, k)*step(.62, aG);
     s *= mix(2.6, .85, smoothstep(0.,.3,k))*(1. + 1.3*n); al = mix(.75, .3, smoothstep(.1,.55,k)) + .7*n*(.75+.25*sin(aG*50.+uT*3.));
     vC = mix(vec3(1.,.96,.88), aC, smoothstep(.02,.22,k)); vC = mix(vC, vC*vec3(.75,.3,.24), smoothstep(.25,.6,k)*(1.-n)); vC = mix(vC, mix(vec3(1.,.93,.8), vec3(.72,.86,1.), fract(aG*13.)), n);`);
  const a = halo('#ffe2b4', 7, 1), b = halo('#ff6a4d', 9, 0.5); let v = 1;
  return { g: groupe(b, a, p), R: 2.7, tangage: 0.25, fixe: 13, voile: () => v, maj: (t) => { const u = t % 20, k = u / 20; p.userData.maj(u); v = Math.min(lisse(0, 0.5, u), 1 - lisse(19, 19.9, u)); a.force.value = 1.25 * lisse(0, 0.6, u) * Math.exp(-k * 7) + 0.06; a.scale.setScalar(0.25 + 1.1 * lisse(0, 0.25, k)); b.force.value = 0.5 * lisse(0, 0.08, k) * (1 - lisse(0.15, 0.6, k)) + 0.05; } };
};

S.galaxie = () => {
  const C = ['#9fe3e6', '#d9f4ff', '#6fb9d6', '#ffffff', '#ff9fa8'];
  const p = points(12000, (i) => {
    if (i < 2600) { const r = Math.abs(alea(-1, 1) * alea()) * 0.95, u = alea(-1, 1), f = alea(0, TAU), q = Math.sqrt(1 - u * u); return { p: [r * q * Math.cos(f), r * u * 0.62, r * q * Math.sin(f)], c: ['#ffe9c4', '#ffd49a', '#fff6e6'][i % 3], s: alea(0.5, 1.4) }; }
    const r = 0.35 + 2.35 * Math.pow(alea(), 0.75), br = i % 2, e = (alea(-1, 1) ** 3) * 1.5 + alea(-0.12, 0.12), f = br * Math.PI + Math.log(r + 0.25) * 2.9 + e;
    return { p: [Math.cos(f) * r, alea(-1, 1) ** 3 * 0.17, Math.sin(f) * r], c: C[Math.floor(alea() ** 1.6 * 5)], s: alea(0.35, 1.25) * (alea() < 0.02 ? 2.6 : 1) };
  }, `// Un nuage de gaz s'effondre, tourne de plus en plus vite et s'aplatit en disque.
     float k = smoothstep(0., 1., clamp((uT - .3 - 2.2*aG)/7., 0., 1.)); vec3 h = fract(sin(vec3(aG*127.1, aG*311.7, aG*74.7))*43758.5) - .5; vec3 d = normalize(h + 1e-3)*(1.6 + 2.*fract(aG*57.)); d.y *= .75; float r = length(position.xz);
     p = mix(d, position, k); float a = uT*.055 - (1.-k)*(2.6 + 1.2/(r + .5)); p.xz = mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; float nova = pow(max(0., sin(uT*.7 + aG*400.)), 60.)*step(.9, fract(aG*31.));
     al = (.28 + .34*k) + .3*sin(aG*80.+uT)*k + nova; s *= mix(1.5, 1., k) + 1.6*nova; vC = mix(vec3(.75,.5,.62), aC, k) + nova*.4;`);
  const loin = groupe(...[[-3.2, 2, -5], [3.6, 2.5, -7], [2.9, -2.1, -4]].map((q, i) => { const m = halo(['#a8e4ea', '#ffd9b0', '#b6d8ff'][i], 0.8, 0.9); m.position.set(...q); return m; }));
  const co = halo('#ffdca8', 3, 0.8); return { g: groupe(p, co, loin, etoiles(350)), R: 2.75, tangage: 0.62, fixe: 14, maj: (t) => { p.userData.maj(t); co.force.value = 0.1 + 0.7 * lisse(3, 9, t); co.scale.setScalar(0.5 + 0.5 * lisse(3, 9, t)); } };
};

const disquePoussiere = (n, a, b, C) => points(n, () => { const r = a + (b - a) * alea() ** 0.8, f = alea(0, TAU); return { p: [Math.cos(f) * r, alea(-1, 1) ** 3 * 0.09 * r, Math.sin(f) * r], c: C[Math.floor(alea(0, C.length))], s: alea(0.4, 1.6) }; },
  'float r = length(p.xz); float a = uT*.55/pow(r,1.5); p.xz = mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; float f = smoothstep(0., 1., clamp((uT - .2 - 1.8*aG)/5.5, 0., 1.)); vec3 h = fract(sin(vec3(aG*127.1, aG*311.7, aG*74.7))*43758.5) - .5; vec3 nu = normalize(h + 1e-3)*(1.2 + 2.6*fract(aG*57.)); float b = -(1.-f)*2.2; p = mix(nu, p, f); p.xz = mat2(cos(b),-sin(b),sin(b),cos(b))*p.xz; al = mix(.35, (mix(1., .12, smoothstep(6., 16., uT)*(1.-smoothstep(.0,.5,abs(sin(r*5.2)))))) * .8, f);');

S.soleil = () => {
  const s = planete('soleil', 0.95), d = disquePoussiere(9000, 1.35, 3.5, ['#ff9b52', '#ffcf8f', '#c9562a', '#ffe9c9', '#8a3a20']);
  const h1 = halo('#ff9a3c', 4.6, 0.85), h2 = halo('#ffe0a0', 2.7, 0.7), boules = semis(caillou(1, 1), mat('#a5623c', { roughness: 1 }), 26, () => {});
  const o = Array.from({ length: 26 }, () => [alea(1.6, 3.3), alea(0, TAU), alea(0.02, 0.075)]);
  const maj = (t) => { s.userData.maj(t); d.userData.maj(t); s.rotation.y = t * 0.08; const al = lisse(3.2, 6.8, t), g = lisse(7, 15, t); s.scale.setScalar(0.12 + 0.88 * al); h1.force.value = 0.25 + 0.6 * al + 0.03 * Math.sin(t * 2.1); h1.scale.setScalar(0.4 + 0.6 * al); h2.force.value = 0.7 * al; h2.scale.setScalar(0.3 + 0.7 * al); boules.placer((x, i) => { const [r, f, k] = o[i], a = f + t * 0.55 / r ** 1.5; x.position.set(Math.cos(-a) * r, 0, Math.sin(-a) * r); x.scale.setScalar(k * (0.15 + 1.25 * g)); x.rotation.set(t * 0.3, a, 0); }); };
  return { fixe: 12, g: groupe(s, h1, h2, d, boules, etoiles(350)), R: 2.75, tangage: 0.42, maj };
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
    M.forEach((m, i) => { const k = (t * 0.16 + m.q) % 1, age = (k + 0.4) % 1 / 0.16, r = (t - age) * 0.06, c = Math.cos(r), z = Math.sin(r); p.impacts[i].set(m.d.x * c - m.d.z * z, m.d.y, m.d.x * z + m.d.z * c, t < age ? 0 : 1 - lisse(0, 1, age / 6.1)); }); met.placer((x, i) => { const m = M[i], k = (t * 0.16 + m.q) % 1, r = 4.2 - Math.min(k / 0.6, 1) * 2.65; x.position.copy(m.d).multiplyScalar(r); x.scale.setScalar(k < 0.6 ? 0.1 : 0.0001); m.l.position.copy(m.d).multiplyScalar(1.6); const z = Math.max(0, 1 - Math.abs(k - 0.63) / 0.14); m.l.force.value = z * 0.6; m.l.scale.setScalar(0.6 + (k > 0.6 ? (k - 0.6) * 5 : 0)); x.rotation.set(t * 2, t * 3 + i, 0); });
  };
  return { g: groupe(p, orb, met, ...M.map((m) => m.l), halo('#ff5a1c', 5.2, 0.4), etoiles(350)), R: 2.45, tangage: 0.2, fixe: 3.8, maj };
};

S.lune = choc;

const planeteScene = (genre, o = {}, extra = []) => () => {
  const p = planete(genre, 1.9, o), g = groupe(p, ...extra.map((f) => f()), etoiles(o.nb ?? 420));
  return { g, R: 2.2, tangage: 0.16, fixe: o.fixe, maj: (t) => { p.userData.maj(t); p.rotation.y = t * 0.05; if (o.niveau) p.niveau.value = o.niveau(t); } };
};
S.oceans = planeteScene('ocean', { air: '#7cd0f0', aire: 1.1, fixe: 14, niveau: (t) => lisse(1, 12, t) }, [() => { const l = planete('roche', 0.3, { aire: 0 }); l.position.set(-2.2, 1.55, -1.6); return l; }]);
S.neige = planeteScene('neige', { air: '#ffffff', aire: 0.7, nb: 0, fixe: 12, niveau: (t) => { const k = t % 30; return 0.12 + 0.88 * lisse(1, 10, k) * (1 - lisse(22, 29, k)); } });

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
  const uB = { value: new THREE.Vector4(9, 0, 0, 0) }, hote = mito.children[0].clone(); greffer(peau, 'avale', (q) => { q.uniforms.uB = uB; q.vertexShader = 'uniform vec4 uB;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 d = transformed - uB.xyz; float e = exp(-dot(d, d) * 2.6) * uB.w; transformed = mix(transformed, uB.xyz + normalize(d + 1e-4) * .34, e * .85); }'); });
  G.add(fil, noy, mito, grains, memb, hote);
  return { g: groupe(G, plancton(110, '#ffd7e2')), R: 2.25, jour: { c: '#fff', f: 2.6, ciel: '#ffd7e4', sol: '#5a1a3c', a: 2 }, maj: (t) => { mito.rotation.y = t * 0.07; grains.rotation.y = -t * 0.04; mito.children.forEach((m, i) => { m.rotation.x += 0.002 * Math.sin(t + i); });
    const c = t % 19, e = lisse(0, 4.6, c), d = lisse(4.6, 8.5, c), x = 3.5 - 1.35 * e - 0.95 * d, a = 0.5 + 0.9 * lisse(8.5, 18, c); hote.position.set(x * Math.cos(a - 0.5) * 0.93, 0.25 + 0.25 * Math.sin(c * 0.9) * (1 - d), 0.9 - 0.2 * d + x * Math.sin(a - 0.5) * 0.6); hote.rotation.set(0.4 * Math.sin(c), 0.6 + 0.3 * Math.sin(c * 0.7), 0.25 * Math.sin(c * 3) * (1 - d)); hote.scale.setScalar(1.15 * lisse(0, 0.8, c) * (1 - lisse(18, 19, c)));
    uB.value.set(hote.position.x, hote.position.y, hote.position.z, lisse(3.4, 4.8, c) * (1 - lisse(6.6, 8, c))); memb.scale.set(1 + 0.018 * Math.sin(t * 0.9), 1 + 0.018 * Math.cos(t * 0.8), 1); } };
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
    return creature(F, { n: 120, rug: 0.6, onde: { axe: 'x', selon: 'y', amp: 0.13, freq: 1.2, vit: 1.0, depuis: 0 } });
  };
  const G = groupe(s, d1, d2), T = [d1, d2];
  [[-0.45, -0.7, 2.2, '#c08a5a', '#e8bd86', 0.5], [0.95, -1.05, 1.7, '#a8657a', '#dca0a8', -0.35], [-1.55, -0.35, 1.45, '#c4a45a', '#efd58c', 0.9], [1.75, -0.1, 1.0, '#c08a5a', '#e8bd86', -0.8]].forEach(([x, z, H, a, b, r]) => { const c = charnia(H, a, b); c.position.set(x, s.h(x, z) - 0.03, z); c.rotation.y = r + 1.57; G.add(c); T.push(c); });
  const p = plancton(); G.add(p);
  // Les tapis vivants glissent lentement sur le fond ; les frondes se dressent, puis ondulent dans le courant.
  const glisser = (t) => {
    [[d1, 0.62, 0.78, 0.38, 0.16, 0], [d2, -1.5, 0.95, 0.2, 0.2, 2]].forEach(([d, x, z, r, v, f], i) => { const a = f + t * v, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r * 0.55; d.position.set(X, s.h(X, Z) + (i ? 0.05 : 0.07), Z); d.rotation.set(0, -a - Math.PI / 2 + 0.5 * Math.sin(a), 0); const c = 0.025 * Math.sin(t * 1.5 + i); d.scale.set((i ? 0.5 : 1.02) * (1 + c), i ? 0.5 : 1.02, (i ? 0.5 : 1.02) * (1 - c)); });
    T.slice(2).forEach((c, i) => { const k = lisse(0.2 + i * 0.4, 4 + i * 0.4, t); c.scale.set(0.5 + 0.5 * k, 0.25 + 0.75 * k, 0.5 + 0.5 * k); c.rotation.z = 0.05 * Math.sin(t * 0.7 + i); });
  };
  return { g: G, R: 2.5, cy: -0.1, tangage: 0.42, fixe: 8, jour: MER, maj: tout(p, glisser, ...T) };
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
  const ronde = trajet([[1.0, 0.75], [-0.2, 1.05], [-1.1, 0.35], [-0.5, -0.65], [0.7, -0.5]], { v: 0.5 }), TR = [[t1, 1.45, 0.9, 1, 0.12], [t2, 1.85, 2.3, -1, 0.07], [t3, 2.0, 0.2, 1, 0.06]]; nage.scale.setScalar(0.85);
  const ep = (x, z, h, c) => { const E = creature([cap([0, 0, 0], [0.05, h, 0], 0.1, 0.17, c), cap([0, h * 0.35, 0], [0.22, h * 0.75, 0.1], 0.07, 0.1, c), ell([0.05, h + 0.14, 0], [0.09, 0.16, 0.09], c, { creux: 1, k: 0.03 })], { n: 60, motif: tache(14, 0.45), p: [x, s.h(x, z) - 0.05, z] }); G.add(E); };
  ep(-1.6, -0.75, 0.9, '#e0b04c'); ep(-1.2, -1.25, 0.6, '#d98a5a'); ep(1.3, -1.4, 0.8, '#b98ac0'); ep(0.2, -1.8, 0.55, '#e0b04c');
  const al = algues(s, 60, '#4f9a5c', [1.5, 2.3], 0.75), p = plancton(); G.add(al, p);
  return { g: G, R: 2.45, cy: -0.05, tangage: 0.3, jour: MER, maj: (t) => { tout(p, al, an)(t); const c = ronde(t), v = Math.atan2(Math.sin(ronde.a(c.pos + 0.7) - c.cap), Math.cos(ronde.a(c.pos + 0.7) - c.cap)), q = lisse(0.55, 0.9, Math.sin(t * 0.42 - 1)); nage.position.set(c.x, 0.72 + 0.14 * Math.sin(t * 0.7) - 0.42 * q, c.z); nage.rotation.set(-v * 0.55, c.cap, 0.05 * Math.sin(t * 0.7) - 0.18 * Math.cos(t * 0.42 - 1) * q, 'YXZ');
    // Les trilobites trottent sur le fond et se figent quand l'ombre passe.
    TR.forEach(([x, R, a0, sens, k], i) => { const c = t * 0.5 + i * 2.1, a = a0 + sens * 0.16 * (c + Math.sin(c)), X = Math.cos(a) * R, Z = Math.sin(a) * R * 0.85; x.position.set(X, s.h(X, Z) + k + 0.006 * Math.sin(t * 17 + i) * (1 + Math.cos(c)), Z); x.rotation.set(0.02 * Math.sin(t * 15), -a - sens * Math.PI / 2, 0.02 * Math.sin(t * 19)); }); } };
};

S.ordovicien = () => {
  const s = socle({ dessus: '#a9b4ad', dessus2: '#7f9198', flanc: '#46606c', relief: 0.12 }), G = groupe(s);
  const F = [cap([0.55, 0, 0], [-2.05, 0.2, 0], 0.4, 0.03, '#e6d3b0', { k: 0.03 }), ell([0.72, -0.02, 0], [0.36, 0.33, 0.33], '#a24b3a', { k: 0.05 }), ell([0.72, 0.1, 0.29], [0.1, 0.1, 0.05], '#f3e3b0', { m: 1, k: 0.02 }), ell([0.73, 0.1, 0.335], [0.055, 0.03, 0.025], '#120c0a', { m: 1, k: 0.005 })];
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, y = Math.sin(a) * 0.17, z = Math.cos(a) * 0.17, L = 0.55 + 0.25 * ((i * 0.618) % 1); F.push(cap([0.92, y, z], [0.95 + L * 0.6, y * 1.9, z * 2], 0.07, 0.05, '#b85a44', { k: 0.03 }), cap([0.95 + L * 0.6, y * 1.9, z * 2], [0.95 + L, y * 1.7 - 0.12, z * 2.7], 0.05, 0.018, '#cf7a5c', { k: 0.02 })); }
  const naut = creature(F, { n: 170, rug: 0.4, motif: (c, x, y, z) => (x < 0.5 && c[0] > 0.6 ? (Math.sin((x + 0.13 * Math.sin(Math.atan2(y, z) * 3)) * 17) > 0.25 && y > -0.06 ? [0.33, 0.1, 0.045] : c) : c.map((v) => v * (1 + 0.25 * bruit(x * 12, y * 12, z * 12)))), onde: { axe: 'y', amp: 0.13, freq: 4.2, vit: 2.6, depuis: 0.95 } });
  const N = groupe(naut), ronde = trajet([[1.05, 0.7], [0, 1.05], [-1.1, 0.5], [-0.6, -0.5], [0.6, -0.45]], { v: 0.34 }); N.scale.setScalar(0.9); G.add(N);
  const glace = new THREE.MeshPhysicalMaterial({ color: '#dff3fb', roughness: 0.18, transparent: true, opacity: 0.9, clearcoat: 0.6, flatShading: true });
  const gl = semis(caillou(1, 1, 0.5), glace, 13, (o, i) => { const [x, z] = i < 4 ? [[-0.9, -0.7], [0.5, -0.95], [1.5, 0.2], [-0.2, 0.25]][i] : disque(0.6, 2.5); o.position.set(x, 1.95 + alea(-0.05, 0.1), z); o.scale.set(alea(0.35, 0.8), alea(0.16, 0.42), alea(0.35, 0.7)); o.rotation.y = alea(0, 6); }); G.add(gl);
  for (let i = 0; i < 4; i++) { const t = trilobite(0.3, '#7a7d78', '#b0b2a8'), [x, z] = [[-1.3, 0.9], [0.9, 1.2], [1.6, -0.4], [-0.2, 1.55]][i]; t.position.set(x, s.h(x, z) + 0.05, z); t.rotation.set(i % 2 ? Math.PI : 0, i * 1.7, 0); G.add(t); }
  const lis = groupe(); [[-1.5, -0.5, 1.1], [-1.1, -1.1, 0.8], [1.2, -1.2, 1.0]].forEach(([x, z, h]) => { const L = [cap([0, 0, 0], [0.06, h, 0], 0.035, 0.03, '#cbbf9a'), ell([0.06, h + 0.07, 0], [0.1, 0.12, 0.1], '#d9a878')]; for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; L.push(cap([0.06, h + 0.12, 0], [0.06 + Math.cos(a) * 0.2, h + 0.42, Math.sin(a) * 0.2], 0.035, 0.015, '#e0b98c', { k: 0.03 })); } lis.add(creature(L, { n: 80, p: [x, s.h(x, z) - 0.03, z] })); }); G.add(lis);
  const p = plancton(200, '#f2fbff'), neige = points(160, () => ({ p: [alea(-2.4, 2.4), alea(0, 3), alea(-2, 2)], c: '#ffffff', s: alea(0.4, 1) }), 'p.y = 1.75 - mod(p.y + uT*(.1 + .1*aG), 3.); p.x += .15*sin(uT*.5 + aG*50.); al = .6*smoothstep(-1.1, -.8, p.y);'); G.add(p, neige);
  return { g: G, R: 2.55, cy: 0.25, tangage: 0.16, jour: { c: '#eaf7ff', f: 2.4, ciel: '#cbe6f2', sol: '#2c4a5a', a: 1.5, pos: [2, 6, 4] }, maj: (t) => { p.userData.maj(t); naut.userData.maj(t); const q = ronde(t), v = Math.atan2(Math.sin(ronde.a(q.pos + 0.6) - q.cap), Math.cos(ronde.a(q.pos + 0.6) - q.cap)); N.position.set(q.x, 0.4 + 0.14 * Math.sin(t * 0.5), q.z); N.rotation.set(-v * 0.4, q.cap, 0.09 * Math.sin(t * 0.5 + 1), 'YXZ');
    // La glace gagne : la banquise s'épaissit et descend peu à peu.
    const f = lisse(0, 9, t); gl.scale.set(0.9 + 0.12 * f, 0.55 + 0.75 * f, 0.9 + 0.12 * f); gl.position.y = 1.95 * (1 - gl.scale.y) - 0.1 * f + 0.02 * Math.sin(t * 0.7); neige.userData.maj(t); } };
};

S.devonien = () => {
  const s = socle({ dessus: '#5b6a4a', dessus2: '#8a8a60', flanc: '#263a2e', relief: 0.13 }), G = groupe(s);
  const A = '#8d7c5c', B = '#46584c', W = '#cfc9a4';
  const F = [ell([-0.35, 0, 0], [1.25, 0.46, 0.4], B, { k: 0.1 }), ell([-0.35, -0.16, 0], [1.1, 0.34, 0.36], W, { k: 0.1 }), cap([-1.3, 0.02, 0], [-2.05, 0.1, 0], 0.24, 0.07, B, { k: 0.1 }), cap([-2, 0.1, 0], [-2.55, 0.62, 0], 0.1, 0.02, B, { k: 0.08 }), cap([-2, 0.08, 0], [-2.3, -0.3, 0], 0.08, 0.02, B, { k: 0.08 }),
    ell([0.62, 0.08, 0], [0.62, 0.5, 0.48], A, { k: 0.03 }), ell([1.05, 0.02, 0], [0.36, 0.36, 0.38], A, { k: 0.05 }), cap([0.45, -0.37, 0], [1.12, -0.44, 0], 0.14, 0.12, A, { k: 0.04 }),
    ell([1.3, -0.19, 0], [0.42, 0.115, 0.6], '#3a1512', { creux: 1, k: 0.03 }), cap([1.28, -0.05, 0.1], [1.3, -0.25, 0.09], 0.055, 0.012, '#f0e6c4', { m: 1, k: 0.02 }), cap([1.17, -0.37, 0.07], [1.2, -0.17, 0.07], 0.05, 0.012, '#f0e6c4', { m: 1, k: 0.02 }),
    ell([1.02, 0.2, 0.34], [0.1, 0.1, 0.06], '#d9a13c', { m: 1, k: 0.015 }), ell([1.04, 0.2, 0.385], [0.055, 0.055, 0.03], '#0c0a08', { m: 1, k: 0.005 }), cap([0.3, 0.57, 0], [0.3, -0.4, 0.05], 0.012, 0.012, '#4a3d28', { k: 0.01 }),
    cap([0.1, -0.2, 0.36], [-0.3, -0.42, 0.85], 0.12, 0.03, B, { m: 1 }), cap([-0.55, 0.4, 0], [-0.95, 0.78, 0], 0.13, 0.03, B, { k: 0.1 }), cap([-1.1, -0.3, 0.14], [-1.4, -0.5, 0.35], 0.08, 0.02, B, { m: 1 })];
  const d = creature(F, { n: 180, rug: 0.5, motif: tache(5, 0.3) }), Q = squelette(d, [{ nom: 'corps', p: [0, 0, 0], b: [0.9, 0.12, 0], r: 0.45 }, { nom: 'gueule', de: 'corps', p: [0.42, -0.3, 0], b: [1.25, -0.43, 0], r: 0.1 }, ...[-0.5, -1.05, -1.55, -2.0].map((x, i, T) => ({ nom: `queue${i}`, de: i ? `queue${i - 1}` : 'corps', p: [x, 0.03, 0], b: [T[i + 1] ?? -2.4, i > 2 ? 0.2 : 0.05, 0], r: [0.4, 0.3, 0.16, 0.12][i] })), ...[1, -1].map((g) => ({ nom: `nag${g}`, de: 'corps', p: [0.1, -0.2, g * 0.36], b: [-0.3, -0.42, g * 0.85], r: 0.07, cote: g }))], { doux: 0.14 }), D = groupe(Q.corps); D.scale.setScalar(0.8); G.add(D);
  // Un banc de petits poissons qui s'écarte quand le prédateur charge.
  const FI = sculpter([ell([0, 0, 0], [0.5, 0.17, 0.09], '#e8eef0', { k: 0.03 }), cap([-0.4, 0, 0], [-0.72, 0.16, 0], 0.05, 0.015, '#9fb4b0', { k: 0.03 }), cap([-0.4, 0, 0], [-0.72, -0.16, 0], 0.05, 0.015, '#9fb4b0', { k: 0.03 }), ell([0.05, 0.1, 0], [0.38, 0.08, 0.06], '#5a7f86', { k: 0.03 }), ell([0.34, 0.04, 0.07], [0.04, 0.04, 0.02], '#101010', { m: 1, k: 0.005 })], { n: 34 }), fm = mat('#fff', { vertexColors: true, roughness: 0.3, metalness: 0.15 });
  onduler(fm, { axe: 'z', amp: 0, freq: 1, vit: 1 }); const banc = semis(FI, fm, 34, () => {}, { ombre: false }), ronde = trajet([[1.15, 0.65], [0.05, 1.1], [-1.1, 0.5], [-0.7, -0.6], [0.6, -0.6]], { v: 0.55 }), FP = Array.from({ length: 34 }, () => [alea(-0.42, 0.42), alea(-0.3, 0.3), alea(-0.35, 0.35), alea(0.14, 0.24), alea(0, 6)]); G.add(banc);
  const cor = (x, z, h, c) => { const F2 = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.1 + 0.05 * i; F2.push(cap([0, 0, 0], [Math.cos(a) * r, h * alea(0.6, 1), Math.sin(a) * r], 0.08, 0.055, c, { k: 0.04 })); } G.add(creature(F2, { n: 60, motif: tache(16, 0.35), p: [x, s.h(x, z) - 0.05, z] })); };
  cor(-1.5, 0.9, 0.7, '#b9b49a'); cor(1.6, -0.6, 0.85, '#a8a78c'); cor(-0.9, -1.4, 0.9, '#c4b48e'); cor(0.8, 1.3, 0.45, '#b0ab94'); cor(1.3, 1.0, 0.35, '#c9c2a8'); cor(-1.7, -0.4, 0.5, '#a8a78c');
  const os = semis(sph(0.05, 10, 8), mat('#d8d2b4'), 22, (o) => { const [x, z] = disque(0.3, 2.2); o.position.set(x, s.h(x, z) + 0.02, z); o.scale.set(alea(1, 3), 0.5, 0.8); o.rotation.y = alea(0, 6); }); G.add(os);
  const p = plancton(260, '#c9d69a'); G.add(p);
  return { g: G, R: 2.5, cy: 0.1, tangage: 0.14, jour: { c: '#f0ffd0', f: 2.3, ciel: '#a8c48c', sol: '#1c2e20', a: 1.4, pos: [3, 6, 4] }, maj: (t) => { p.userData.maj(t); const c = t % 9, ch = lisse(5, 6.2, c) * (1 - lisse(6.9, 8.6, c)), q = ronde(t), v = Math.atan2(Math.sin(ronde.a(q.pos + 0.6) - q.cap), Math.cos(ronde.a(q.pos + 0.6) - q.cap)), n = t * 3.4 + 2.4 * ch, X = [Math.cos(q.cap), -Math.sin(q.cap)];
    D.position.set(q.x + X[0] * 0.32 * ch, 0.55 + 0.08 * Math.sin(t * 0.6), q.z + X[1] * 0.32 * ch); D.rotation.set(-v * 0.3, q.cap + v * 0.3, 0.04 * Math.sin(t * 0.5) + 0.05 * ch, 'YXZ');
    Q.tourner('gueule', 0, 0, -0.62 * lisse(5.2, 5.9, c) * (1 - lisse(6.15, 6.32, c)) - 0.05 - 0.04 * Math.sin(t * 1.6)); for (let i = 0; i < 4; i++) Q.tourner(`queue${i}`, 0, -v * 0.25 + (0.1 + 0.07 * i) * Math.sin(n - i * 0.75)); [1, -1].forEach((g) => Q.tourner(`nag${g}`, g * 0.2 * Math.sin(t * 1.4), 0, 0.15 * Math.sin(t * 1.1 + g)));
    const b = ronde(t + 3.4 + 0.25 * Math.sin(t * 0.7)), ec = 1 + 1.5 * lisse(5.5, 6.2, c) * (1 - lisse(6.6, 8.6, c)); banc.placer((o, i) => { const [x, y, z, k, f] = FP[i]; o.position.set(b.x + (x + 0.05 * Math.sin(t * 1.3 + f)) * ec, 0.6 + (y + 0.05 * Math.sin(t * 1.7 + f)) * ec, b.z + (z + 0.05 * Math.cos(t * 1.1 + f)) * ec); o.rotation.set(0, b.cap + 0.18 * Math.sin(t * 9 + f) + (ec - 1) * 0.5 * Math.sin(f), 0.3 * y); o.scale.setScalar(k); }); } };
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
const fronde = (n, L, m, inc = 0.9) => { const g = groupe(); for (let i = 0; i < n; i++) { const p = maille(feuille(L, 0.13 * L, 0.55), m, { ombre: true }); p.rotation.set(inc + alea(-0.15, 0.15), i / n * TAU + alea(-0.15, 0.15), 0, 'YXZ'); g.add(p); } return fondre(g); };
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
  const D = G.children.slice(2), bu = bouffees(44, new THREE.MeshPhysicalMaterial({ color: '#f2fffb', transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1, depthWrite: false }), (o, k, i) => { const d = D[i % D.length], a = i * 2.4, q = 0.42 * Math.sqrt((i * 0.618) % 1); o.position.set(d.position.x + Math.cos(a) * q + 0.02 * Math.sin(k * 20 + i), -1.1 + 0.34 * k + 0.5 * Math.max(0, k - 0.3), d.position.z + Math.sin(a) * q); o.scale.setScalar(0.014 + 0.028 * k * (1 - lisse(0.92, 1, k))); }, { vit: 0.22 }); G.add(bu);
  const v = groupe(); [[-2.0, -1.5, 0.9]].forEach(([x, z, h]) => { const c = maille(new THREE.ConeGeometry(h, h * 1.2, 40, 6, true), mat('#6f4030', { roughness: 1 })); c.position.set(x, -0.85, z); v.add(c); });
  const so = maille(sph(0.5), new THREE.MeshBasicMaterial({ color: '#fff2cf' }), { p: [-2.6, 2.3, -5], ombre: false, recoit: false });
  G.add(so);
  return { g: G, R: 2.55, cy: -0.55, tangage: 0.36, jour: { c: '#ffe0b0', f: 3.4, ciel: '#ffd9a8', sol: '#8a4a30', a: 1.5, pos: [-4, 4, 2.5] }, fixe: 9, maj: (t) => { w.position.y = -1.04 + 0.05 * Math.sin(t * 0.35) + 0.01 * Math.sin(t * 1.3); bu.userData.maj(t); D.forEach((d, i) => { const k = lisse(0.3 + i * 0.35, 5 + i * 0.35, t); d.scale.set(0.45 + 0.55 * k, 0.12 + 0.88 * k, 0.45 + 0.55 * k); }); } };
};

S.plantes = () => {
  const s = socle({ dessus: '#7f8a63', dessus2: '#a08d6a', flanc: '#6b5a48', relief: 0.16 }), G = groupe(s);
  const tige = mat('#6fa045', { roughness: 0.55 }), coupe = mat('#c9803a', { roughness: 0.5 });
  const M = onduler(tige, { axe: 'x', selon: 'y', amp: 0.03, freq: 1.4, vit: 1.3, depuis: 0 }), M2 = onduler(coupe, { axe: 'x', selon: 'y', amp: 0.0, freq: 1.4, vit: 1.3 });
  const F = [], pousse = [];
  const br = (p, dir, L, r, n) => { const q = p.clone().addScaledVector(dir, L); F.push([p, q, r]); if (!n) { return; } const ax = new THREE.Vector3(alea(-1, 1), 0, alea(-1, 1)).normalize(); [0.42, -0.42].forEach((a) => br(q, dir.clone().applyAxisAngle(ax, a), L * 0.72, r * 0.82, n - 1)); };
  const pieds = [[0, 0.1, 1.0, 3], [-0.7, 0.55, 0.75, 3], [0.75, 0.6, 0.7, 3], [0.55, -0.6, 0.95, 3], [-0.85, -0.5, 0.9, 3], [0.1, 1.15, 0.5, 2], [1.45, 0.05, 0.6, 2], [-1.5, 0.15, 0.6, 2], [-0.35, -1.3, 0.7, 2], [1.1, -1.25, 0.6, 2]];
  pieds.forEach(([x, z, L, n]) => {
    F.length = 0; br(new THREE.Vector3(0, 0, 0), new THREE.Vector3(alea(-0.1, 0.1), 1, alea(-0.1, 0.1)).normalize(), L, 0.045, n);
    const bouts = F.filter(([, q]) => !F.some(([p]) => p.distanceTo(q) < 1e-6));
    const P = F.map(([p, q, r]) => cap(p.toArray(), q.toArray(), r, r * 0.85, '#7bab4a', { k: 0.02 }));
    bouts.forEach(([, q]) => P.push(ell([q.x, q.y + 0.04, q.z], [0.095, 0.075, 0.095], '#d98a3c', { k: 0.015 }), ell([q.x, q.y + 0.1, q.z], [0.075, 0.03, 0.075], '#f3c67a', { k: 0.02 })));
    const c = creature(P, { n: 120, rug: 0.5, motif: tache(9, 0.18), p: [x, s.h(x, z) - 0.03, z], onde: { axe: 'x', selon: 'y', amp: 0.035, freq: 1.4, vit: 1.3, depuis: 0 } }); pousse.push([c, pousse.length * 0.45]); G.add(c);
  });
  const mousse = semis(sph(1, 14, 10), mat('#fff', { roughness: 1 }), 120, (o, i) => { const [x, z] = disque(0, 2.35); o.position.set(x, s.h(x, z) - 0.02, z); o.scale.set(alea(0.08, 0.26), alea(0.04, 0.11), alea(0.08, 0.26)); return ['#6f9a45', '#87b04f', '#5a843c', '#a3bd5c'][i % 4]; });
  G.add(mousse, pierres(s, 14, ['#9a9288', '#b3a896'], [1, 2.3], [0.08, 0.24])); M(0); M2(0);
  const spores = points(260, () => { const f = alea(0, TAU), q = alea(0.1, 1.7); return { p: [Math.cos(f) * q, alea(0, 2.6), Math.sin(f) * q], c: ['#ffe2a0', '#f3c67a', '#fff4d0'][Math.floor(alea(0, 3))], s: alea(0.25, 0.7) }; }, 'float k = mod(p.y + uT*(.09 + .1*aG), 2.6); p.y = k - .1; p.x += .35*k*sin(uT*.3 + aG*20.) + .2*k; p.z += .25*k*cos(uT*.35 + aG*40.); al = smoothstep(0., .4, k)*(1. - smoothstep(1.9, 2.6, k))*.8*smoothstep(4., 8., uT);'); G.add(spores);
  return { g: G, R: 2.5, cy: 0.05, tangage: 0.2, fixe: 9, maj: (t) => { spores.userData.maj(t); pousse.forEach(([c, d]) => { const k = lisse(d, d + 3.6, t), e = k + 0.05 * Math.sin(k * Math.PI) * Math.sin(k * 7); c.scale.set(0.25 + 0.75 * e, 0.04 + 0.96 * e, 0.25 + 0.75 * e); c.userData.maj(t); }); } };
};

S.tiktaalik = () => {
  const s = socle({ dessus: '#9a8a55', dessus2: '#7d8a4c', flanc: '#5f5236', relief: 0.12, creux: 0.12 }), w = eau(-1.08, 2.45, '#5f9a7c', 0.62), G = groupe(s, w);
  const A = '#6f7f48', B = '#c9bf86', D = '#4f5c34';
  const F = [ell([1.15, 0.1, 0], [0.55, 0.12, 0.36], A, { k: 0.06 }), ell([1.45, 0.07, 0], [0.32, 0.08, 0.2], A, { k: 0.08 }), ell([0.72, 0.12, 0], [0.3, 0.16, 0.36], A, { k: 0.08 }), ell([1.1, 0.0, 0], [0.5, 0.07, 0.3], B, { k: 0.05 }), cap([1.68, 0.045, 0.02], [1.15, 0.035, 0.32], 0.012, 0.012, '#38301c', { m: 1, k: 0.006 }),
    ell([0.98, 0.235, 0.1], [0.085, 0.07, 0.06], D, { m: 1, k: 0.03 }), ell([1.0, 0.265, 0.115], [0.05, 0.045, 0.04], '#0f0d08', { m: 1, k: 0.005 }),
    cap([0.6, 0.12, 0], [-0.7, 0.08, 0], 0.27, 0.25, A, { k: 0.1 }), cap([0.6, 0.0, 0], [-0.7, -0.03, 0], 0.22, 0.2, B, { k: 0.08 }), cap([-0.7, 0.06, 0], [-1.6, 0.0, 0.12], 0.23, 0.08, A, { k: 0.1 }), cap([-1.6, 0, 0.12], [-2.15, 0.02, 0.38], 0.08, 0.02, A, { k: 0.06 }),
    ell([-1.6, 0.1, 0.14], [0.42, 0.2, 0.025], D, { k: 0.05 }), cap([-0.85, 0.3, 0], [-1.1, 0.38, 0.02], 0.04, 0.02, D, { k: 0.08 })];
  [[0.42, 0.95, 0.15], [-0.75, 0.62, -0.1]].forEach(([x, L, av], n) => { F.push(cap([x, 0.02, 0.2], [x + 0.05, 0.0, 0.2 + L * 0.42], n ? 0.09 : 0.12, 0.075, A, { m: 1, k: 0.05 }), cap([x + 0.05, 0.0, 0.2 + L * 0.42], [x + 0.02 + av, -0.2, 0.2 + L * 0.58], 0.075, 0.055, A, { m: 1, k: 0.03 })); for (let i = 0; i < 6; i++) F.push(cap([x + 0.02 + av, -0.2, 0.2 + L * 0.58], [x + av + 0.14 - i * 0.075, -0.25, 0.2 + L * (0.92 - 0.035 * Math.abs(i - 2))], 0.035, 0.014, D, { m: 1, k: 0.022 })); });
  const tk = creature(F, { n: 190, rug: 0.38, motif: (c, x, y, z) => { const e = 0.9 + 0.22 * Math.sin(x * 46 + Math.sin(z * 42) * 1.1), k = e * (1 + 0.3 * bruit(x * 5, y * 5, z * 5)); return c.map((v) => v * k); } });
  const N = [['av', 0.42, 0.95, 0.15], ['ar', -0.75, 0.62, -0.1]].flatMap(([n, x, L, a]) => [1, -1].map((g) => ({ nom: n + g, de: 'corps', p: [x, 0.02, g * 0.2], b: [x + 0.02 + a, -0.2, g * (0.2 + L * 0.85)], r: 0.06, cote: g })));
  const R = squelette(tk, [{ nom: 'corps', p: [0, 0.05, 0], b: [0.4, 0.05, 0], r: 0.27 }, { nom: 'tete', de: 'corps', p: [0.72, 0.08, 0], b: [1.6, 0.06, 0], r: 0.16 }, ...[[-0.6, 0.06, 0], [-1.05, 0.04, 0.04], [-1.5, 0, 0.1], [-1.85, 0.01, 0.24]].map((p, i, T) => ({ nom: `queue${i}`, de: i ? `queue${i - 1}` : 'corps', p, b: T[i + 1] || [-2.15, 0.02, 0.38], r: [0.24, 0.17, 0.1, 0.04][i] })), ...N], { doux: 0.13, foulee: 0.75 });
  const T = groupe(R.corps); T.scale.setScalar(0.8); G.add(T);
  // Il rampe hors de l'eau à la force des nageoires, puis lève la tête pour respirer.
  const rampe = cheminer(T, R, (x, z) => Math.max(s.h(x, z), -1.16) + 0.16, [[1.0, 0.55], [0.1, 1.05], [-0.85, 0.6], [-0.85, -0.3], [0.2, -0.65]], { v: 0.26, haltes: [[0.98, 4]], elan: 1, avance: 0.6 }, ({ t, u, w, virage, halte }) => {
    const c = Math.sin(TAU * u), l = halte ? lisse(0.3, 1.5, halte.k) * (1 - lisse(3, 4, halte.k)) : 0;
    R.os.corps.rotation.set(0.05 * c * w, 0.13 * c * w, 0.05 + 0.1 * l + 0.02 * Math.cos(2 * TAU * u) * w); R.tourner('tete', 0, virage * 0.35 - 0.16 * c * w + 0.12 * Math.sin(t * 0.8) * l, 0.26 * l + 0.02 * Math.sin(t * 1.4));
    for (let i = 0; i < 4; i++) R.tourner(`queue${i}`, 0, -virage * 0.24 - 0.17 * Math.sin(TAU * u - 0.8 - i * 0.7) * w + 0.05 * Math.sin(t * 0.9 - i * 0.8), -0.02);
    N.forEach((o, i) => { const g = i % 2 ? -1 : 1, p = u + (i === 0 || i === 3 ? 0 : 0.5), a = Math.sin(TAU * p), b = Math.max(0, Math.cos(TAU * p)); R.os[o.nom].rotation.set(-g * (0.3 * b * w - 0.12 * l * (i < 2)), g * 0.5 * a * w, 0); });
  });
  const tiges = ['#6f9a4c', '#88ad58', '#567f3f'].map((c) => mat(c)), ro = groupe(); for (let i = 0; i < 34; i++) { const a = alea(2.3, 5.6), r = alea(1.5, 2.3), x = Math.cos(a) * r, z = Math.sin(a) * r, h = alea(0.7, 2.0); const t = maille(new THREE.CylinderGeometry(0.018, 0.034, h, 7, 6), tiges[i % 3], { p: [x, s.h(x, z) + h / 2, z], r: [alea(-0.08, 0.08), 0, alea(-0.08, 0.08)] }); ro.add(t); for (let k = 1; k < 5; k++) { const v = fronde(7, 0.2, FEUIL(), 1.15); v.position.set(0, h * (k / 5 - 0.42), 0); t.add(v); } }
  G.add(fondre(ro), pierres(s, 16, ['#8a8068', '#a3987a'], [1.2, 2.3], [0.06, 0.2]));
  return { g: G, R: 2.45, cy: -0.35, tangage: 0.34, jour: { c: '#fff3c8', f: 3.2, ciel: '#dff0d8', sol: '#6a6038', a: 1.5, pos: [3, 5, 4] }, maj: (t) => { rampe(t); w.position.y = -1.08 + 0.01 * Math.sin(t); } };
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
  L.scale.setScalar(0.8); G.add(L); const vol = trajet([[1.2, 0.7], [0.3, 1.55], [-0.9, 1.25], [-0.9, 0.1], [0.45, -0.25]], { v: 1.25, haltes: [[0.1, 2.2], [0.45, 1.6], [0.8, 1.2]], elan: 0.5 });
  return { g: G, R: 2.8, cy: 0.35, tangage: 0.24, jour: { c: '#fff6cf', f: 3.1, ciel: '#e8f4cf', sol: '#4a5a2c', a: 1.6, pos: [3, 6, 5] }, maj: (t) => { vent(t); W.forEach(([p, g, n]) => { p.rotation.x = g * -(0.1 + 0.32 * Math.sin(t * 9 + n * 1.6)); }); const q = vol(t), a = vol.a(q.pos + 0.5), v = Math.atan2(Math.sin(a - q.cap), Math.cos(a - q.cap)); L.position.set(q.x, 0.55 + 0.35 * Math.sin(t * 0.55) + 0.025 * Math.sin(t * 7), q.z); L.rotation.set(-v * 0.7 * q.w, q.cap + 0.1 * Math.sin(t * 2.3) * (1 - q.w), 0.06 - 0.16 * q.w + 0.05 * Math.sin(t * 1.3), 'YXZ'); } };
};

const fumee = (x, y, z, h, r, c, n = 16, dx = 0.5, vit = 0.07) => bouffees(n, mat(c, { roughness: 1 }), (o, k, i) => { o.position.set(x + Math.sin(i * 2.3) * r * k + dx * k * k, y + h * k, z + Math.cos(i * 3.1) * r * k); o.scale.setScalar((0.1 + r * k ** 0.7) * (1 - lisse(0.7, 1, k)) + 0.001); o.rotation.y = i; }, { vit });
const laveMat = () => { const m = new THREE.MeshStandardMaterial({ color: '#200', emissive: '#ff5a14', emissiveIntensity: 1.7, roughness: 0.6 }); return greffer(m, 'coulee', (s) => { s.uniforms.uGrain = GRAIN; s.uniforms.uT = TEMPS; s.vertexShader = 'varying vec2 vLa;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLa = uv;'); s.fragmentShader = 'varying vec2 vLa; uniform highp sampler3D uGrain; uniform float uT;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float a = texture(uGrain, vec3(vLa.x * 1.1 - uT * .05, vLa.y * .35, uT * .015)).w, b = texture(uGrain, vec3(vLa.x * 3.1 - uT * .09, vLa.y * .9, .4)).w; float k = smoothstep(.3, .72, a * .65 + b * .35); totalEmissiveRadiance *= mix(vec3(.16, .05, .03), vec3(1.25, 1.3, 1.2), k); }'); }); };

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
  // Des paquets de lave jaillissent des cratères et retombent sur les pentes.
  [[-0.35, 0.72, -0.4, 1, 60, 0], [1.45, -0.13, -0.55, 0.62, 34, 3], [-1.75, -0.38, 0.35, 0.5, 26, 6]].forEach(([x, y, z, e, n, d]) => { let poussee = 0; const b = bouffees(n, new THREE.MeshStandardMaterial({ color: '#200', emissive: '#ff8a2c', emissiveIntensity: 2 }), (o, k, i) => { const a = i * 2.4, v = (0.25 + 0.5 * ((i * 0.618) % 1)) * e, q = 0.45 + 0.55 * poussee; o.position.set(x + Math.cos(a) * v * k * 1.5, y + (3.6 * k * (1 - k) * (0.7 + 0.5 * Math.sin(i * 1.7) ** 2) * q - 0.9 * k * k) * e, z + Math.sin(a) * v * k * 1.5); o.scale.setScalar((0.075 * (1 - k * 0.7)) * Math.sqrt(e) * q); }, { vit: 0.42 }); G.add(b); M.push({ userData: { maj: (t) => { poussee = lisse(-0.3, 0.9, Math.sin(t * 0.7 + d)); b.userData.maj(t); } } }); });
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
  return { g: G, R: 2.55, cy: -0.3, tangage: 0.55, lacet: 0.35, fixe: 11, jour: { c: '#ffd0a8', f: 2.8, ciel: '#e09a78', sol: '#ff5a1c', a: 1.2, pos: [4, 5, 3] }, maj: (t) => { M.forEach((m) => m.userData.maj(t)); const e = -0.04 + 0.32 * lisse(0.8, 10, t) + 0.012 * Math.sin(t * 0.7); ga.position.x = -e; gb.position.x = e; ga.rotation.z = 0.035 * lisse(0.8, 10, t); gb.rotation.z = -ga.rotation.z; lv.emissiveIntensity = 1.6 + 0.3 * Math.sin(t * 2.4); } };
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
    const m = creature(F, { n: 210, rug: 0.62, motif: (c, x, y, z) => { const r = y > 0.98 && Math.sin(x * 21) > 0.35 ? 0.55 : 1; return c.map((v) => v * r * (1 + 0.16 * bruit(x * 16, y * 16, z * 16))); } });
    const cote = (g, d, l) => { const z = g * 0.13, K = [0.12 + d * 0.8, 0.68, z * 1.15], C = [-0.12 + d, 0.36 + l, z * 1.1], P = [d * 1.15, 0.06 + l, z * 1.1]; return [[-0.05, 0.98, z * 0.8], K, C, P, [P[0] + 0.17, P[1] - 0.035, P[2]]]; }, L = { 1: cote(1, 0.22, 0.02), '-1': cote(-1, -0.2, 0.09) };
    return squelette(m, [{ nom: 'corps', p: [-0.05, 1.02, 0], b: [0.2, 1.02, 0], r: 0.17 }, { nom: 'cou', de: 'corps', p: [0.32, 1.1, 0], b: [0.66, 1.46, 0], r: 0.08 }, { nom: 'tete', de: 'cou', p: [0.7, 1.55, 0], b: [1.02, 1.55, 0], r: 0.06 },
      { nom: 'queue1', de: 'corps', p: [-0.45, 1.05, 0], b: [-1.0, 1.12, 0.03], r: 0.1 }, { nom: 'queue2', de: 'queue1', p: [-1.0, 1.12, 0.03], b: [-1.5, 1.16, 0.07], r: 0.05 }, { nom: 'queue3', de: 'queue2', p: [-1.5, 1.16, 0.07], b: [-1.95, 1.2, 0.12], r: 0.02 },
      ...[1, -1].flatMap((g) => { const Q = L[g]; return [{ nom: `bras${g}`, de: 'corps', p: [0.32, 1.0, g * 0.14], b: [0.56, 0.72, g * 0.17], r: 0.03, cote: g }, ...['cuisse', 'tibia', 'canon', 'pied'].map((n, i) => ({ nom: n + g, de: i ? ['cuisse', 'tibia', 'canon'][i - 1] + g : 'corps', p: Q[i], b: Q[i + 1], r: [0.1, 0.045, 0.03, 0.02][i], cote: g }))]; })],
    { doux: 0.09, foulee: 1.25, leve: 0.16, appui: 0.58, balance: 0.02, tombe: 0.03, pattes: [1, -1].map((g) => ({ os: ['cuisse', 'tibia', 'canon', 'pied'].map((n) => n + g), pts: L[g], ph: g > 0 ? 0 : 0.5, x0: 0.06, bas: 0.065, plie: -0.7 })) });
  };
  const e = eo(), E = groupe(e.corps); E.scale.setScalar(0.86); G.add(E);
  // Morganucodon : un petit parent des mammifères
  const mo = creature([ell([0, 0.12, 0], [0.24, 0.11, 0.1], '#6b4c38'), ell([0.27, 0.16, 0], [0.12, 0.075, 0.07], '#6b4c38'), cap([0.33, 0.145, 0], [0.45, 0.125, 0], 0.045, 0.016, '#8a6750'), ell([0.21, 0.24, 0.055], [0.022, 0.04, 0.035], '#b98a74', { m: 1, k: 0.01 }), ell([0.33, 0.18, 0.05], [0.017, 0.017, 0.012], '#0a0706', { m: 1, k: 0.003 }), cap([-0.2, 0.11, 0], [-0.62, 0.05, 0.16], 0.032, 0.01, '#a97f6c'), cap([0.14, 0.08, 0.07], [0.17, 0.0, 0.09], 0.032, 0.018, '#6b4c38', { m: 1 }), cap([-0.13, 0.08, 0.08], [-0.1, 0, 0.11], 0.045, 0.02, '#6b4c38', { m: 1 })], { n: 110, motif: tache(40, 0.35), s: 1.15 });
  mo.position.set(1.35, s.h(1.35, 1.35) + 0.0, 1.35); mo.rotation.y = 0.5; G.add(mo);
  const v = mat('#6f8f42', { side: THREE.DoubleSide }); [[-1.65, -0.5, 1], [1.55, -0.95, 1.2], [-0.9, -1.55, 0.9], [-1.3, 1.3, 0.55]].forEach(([x, z, k]) => { const t = groupe(maille(new THREE.CylinderGeometry(0.1, 0.17, 0.6, 12), mat('#7a5638', { roughness: 1 }), { p: [0, 0.25, 0] })), f = fronde(14, 0.85, v, 0.95); f.position.y = 0.55; const f2 = fronde(8, 0.7, v, 0.4); f2.position.y = 0.55; t.add(f, f2); t.position.set(x, s.h(x, z), z); t.scale.setScalar(k); G.add(t); });
  G.add(pierres(s, 22, ['#b07a50', '#93603f', '#caa070'], [0.8, 2.35], [0.05, 0.2]));
  return { g: G, R: 2.4, cy: 0.05, tangage: 0.17, jour: { c: '#fff0cc', f: 3.4, ciel: '#ffe6c0', sol: '#9a5a34', a: 1.4, pos: [3, 5, 4] }, maj: tout(cheminer(E, e, s.h, [[1.05, 0.55], [0.15, 1.25], [-0.85, 0.75], [-0.75, -0.35], [0.35, -0.75]], { v: 0.62, haltes: [[0.02, 3.4], [0.55, 2.4]], avance: 0.55 }, ({ t, u, w, virage, halte }) => {
    const c = Math.sin(TAU * u), g = halte ? lisse(0, 0.5, halte.k) * (1 - lisse(halte.duree - 0.5, halte.duree, halte.k)) : 0, z = regard(t, 3), guet = halte && !halte.i ? g : 0;
    e.tourner('corps', 0.03 * c * w, 0.05 * c * w, -0.02 * w - 0.05 * guet); e.tourner('cou', 0, virage * 0.4 + z[0] * 0.5 * g, -0.12 * w + 0.05 * Math.cos(2 * TAU * u) * w - 0.45 * guet); e.tourner('tete', 0, virage * 0.2 + z[0] * 0.8 * g, 0.12 * w - 0.05 * Math.cos(2 * TAU * u) * w + 0.35 * guet + z[1]);
    ['queue1', 'queue2', 'queue3'].forEach((n, i) => e.tourner(n, 0, -virage * 0.3 + (0.1 + 0.06 * i) * Math.sin(TAU * u - 0.6 * i) * w + 0.07 * Math.sin(t * 1.3 - i * 0.7), 0.03 * Math.sin(t * 0.9 - i)));
    [1, -1].forEach((q) => e.tourner(`bras${q}`, 0, 0, 0.15 * Math.sin(t * 1.7 + q) + 0.1 * c * w));
  }), (t) => { // Le petit mammifère trottine par à-coups, puis se fige.
    const k = t % 11, d = lisse(1.2, 1.9, k) * 0.9 + lisse(4.6, 5.4, k) * 0.9 + lisse(8.4, 9.6, k) * 1.2, a = 0.35 + (t - k) / 11 * 1.35 + d * 0.45, court = lisse(1.2, 1.35, k) * (1 - lisse(1.75, 1.9, k)) + lisse(4.6, 4.75, k) * (1 - lisse(5.25, 5.4, k)) + lisse(8.4, 8.6, k) * (1 - lisse(9.4, 9.6, k)), x = Math.cos(a) * 1.95, z = Math.sin(a) * 1.95;
    mo.position.set(x, s.h(x, z) + 0.015 * court * Math.abs(Math.sin(t * 22)), z); mo.rotation.set(0, -a - Math.PI / 2 + 0.12 * court * Math.sin(t * 22), 0.06 * court * Math.sin(t * 22 + 1));
  }) };
};

S.jurassique = () => {
  const s = socle({ dessus: '#7f9a4a', dessus2: '#9aa858', flanc: '#6a5238', relief: 0.12 }), G = groupe(s);
  const A = '#7d8a72', B = '#c4c2a0', D = '#59665a';
  const F = [ell([0, 1.12, 0], [0.72, 0.42, 0.36], A, { rot: 0.18 }), ell([0.02, 1.0, 0], [0.62, 0.36, 0.32], B, { k: 0.1, rot: 0.18 }), cap([0.45, 1.32, 0], [0.9, 1.85, 0], 0.27, 0.16, A, { k: 0.14 }), cap([0.9, 1.85, 0], [1.2, 2.55, 0], 0.16, 0.105, A, { k: 0.08 }), cap([1.2, 2.55, 0], [1.38, 3.05, 0], 0.105, 0.085, A, { k: 0.06 }), ell([1.5, 3.12, 0], [0.18, 0.1, 0.095], A, { k: 0.06, rot: -0.2 }), cap([1.55, 3.08, 0], [1.68, 3.02, 0], 0.07, 0.055, A, { k: 0.04 }), ell([1.47, 3.2, 0], [0.07, 0.055, 0.045], A, { k: 0.04 }), ell([1.51, 3.14, 0.083], [0.018, 0.018, 0.012], '#0c0a08', { m: 1, k: 0.004 }), cap([1.7, 2.995, 0.02], [1.5, 3.035, 0.085], 0.007, 0.007, '#38402f', { m: 1, k: 0.004 }),
    cap([-0.55, 1.05, 0], [-1.25, 0.85, 0.05], 0.27, 0.13, A, { k: 0.14 }), cap([-1.25, 0.85, 0.05], [-2.15, 0.72, 0.3], 0.13, 0.015, A, { k: 0.08 })];
  [[0.42, 0.24, 0.12, 1.1], [-0.42, 0.25, -0.1, 0.95]].forEach(([x, z, d, h]) => [1, -1].forEach((g) => { const e = g * d; F.push(cap([x, h, g * z], [x + e * 0.5, 0.52, g * z * 1.05], 0.19, 0.12, A, { k: 0.1 }), cap([x + e * 0.5, 0.52, g * z * 1.05], [x + e, 0.08, g * z * 1.05], 0.115, 0.1, D, { k: 0.05 }), ell([x + e + 0.02, 0.05, g * z * 1.05], [0.135, 0.07, 0.125], D, { k: 0.04 })); }));
  const sa = creature(F, { n: 210, rug: 0.8, motif: (c, x, y, z) => { const k = (1 + 0.3 * bruit(x * 3.2, y * 3.2, z * 3.2)) * (1 + 0.09 * bruit(x * 24, y * 24, z * 24)) * (Math.sin(y * 6 + x * 5 + bruit(x * 3, y * 3, z * 3) * 2) > 0.55 && y > 1.15 ? 0.72 : 1); return c.map((v) => v * k); } });
  const patte = (x, z, d, h, g) => { const e = g * d; return [[x, h, g * z], [x + e * 0.5, 0.52, g * z * 1.05], [x + e, 0.1, g * z * 1.05], [x + e + 0.12, 0.03, g * z * 1.05]]; }, PA = [['av', 0.42, 0.24, 0.12, 1.1], ['ar', -0.42, 0.25, -0.1, 0.95]].flatMap(([n, x, z, d, h]) => [1, -1].map((g) => [n + g, patte(x, z, d, h, g), g, n === 'av']));
  const R = squelette(sa, [{ nom: 'corps', p: [0, 1.1, 0], b: [0.3, 1.18, 0], r: 0.36 }, ...[[0.55, 1.4], [0.88, 1.82], [1.1, 2.3], [1.32, 2.9]].map(([x, y], i, T) => ({ nom: `cou${i}`, de: i ? `cou${i - 1}` : 'corps', p: [x, y, 0], b: [...(T[i + 1] || [1.62, 3.1]), 0], r: [0.2, 0.13, 0.09, 0.07][i] })),
    ...[[-0.6, 1.04, 0], [-1.05, 0.9, 0.04], [-1.5, 0.81, 0.13], [-1.85, 0.76, 0.21]].map((p, i, T) => ({ nom: `queue${i}`, de: i ? `queue${i - 1}` : 'corps', p, b: T[i + 1] || [-2.15, 0.72, 0.3], r: [0.22, 0.13, 0.06, 0.02][i] })),
    ...PA.flatMap(([n, P, g]) => ['haut', 'bas', 'pied'].map((q, i) => ({ nom: q + n, de: i ? ['haut', 'bas'][i - 1] + n : 'corps', p: P[i], b: P[i + 1], r: [0.13, 0.1, 0.09][i], cote: g })))],
  { doux: 0.16, foulee: 0.95, appui: 0.7, leve: 0.1, balance: 0.008, tombe: 0.02, pattes: PA.map(([n, P, g, av]) => ({ os: ['haut', 'bas', 'pied'].map((q) => q + n), pts: P, ph: (g > 0 ? 0 : 0.5) + (av ? 0.25 : 0), x0: P[0][0], bas: 0.1, sens: av ? -1 : 1, deroule: 0.5 })) });
  const Q = groupe(R.corps); Q.scale.setScalar(0.8); G.add(Q);
  const cf = mat('#fff', { roughness: 0.9 });
  const conifere = (x, z, h) => { const t = groupe(maille(new THREE.CylinderGeometry(0.03 * h, 0.055 * h, h * 0.75, 10), mat('#7a5a3c', { roughness: 1 }), { p: [0, h * 0.37, 0] })); t.add(semis(feuille(1, 0.16, 0.5), mat('#fff', { side: THREE.DoubleSide }), 90, (o, i) => { const k = i / 90; o.position.y = h * (0.42 + 0.58 * k); o.rotation.set(1.45 - 0.55 * k, i * 2.4, 0, 'YXZ'); o.scale.setScalar(h * (0.3 * (1 - k * 0.75))); return ['#4f7f3c', '#66954a', '#3f6c34'][i % 3]; })); t.position.set(x, s.h(x, z) - 0.03, z); G.add(t); };
  conifere(1.95, -0.65, 2.7); conifere(-1.35, -1.35, 2.3); conifere(0.55, -1.85, 2.9); conifere(-2.1, -0.2, 1.4);
  const fo = semis(feuille(1, 0.12, 0.5), mat('#fff', { side: THREE.DoubleSide }), 150, (o, i) => { const k = Math.floor(i / 10), a = k * 2.4 + 0.5, r = 1.35 + (k % 4) * 0.27, x = Math.cos(a) * r, z = Math.sin(a) * r; o.position.set(x, s.h(x, z), z); o.rotation.set(0.8, i % 10 / 10 * TAU, 0, 'YXZ'); o.scale.setScalar(0.3 + 0.08 * (k % 3)); return ['#6f9f42', '#86b352'][k % 2]; }); G.add(fo);
  const va = cheminer(Q, R, s.h, [[1.25, 0.35], [0.35, 1.2], [-0.95, 0.95], [-1.05, -0.25], [0.15, -0.85]], { v: 0.3, haltes: [[0.95, 6]], elan: 1.4, avance: 0.7 }, ({ t, u, w, virage, halte }) => {
    const mange = halte ? lisse(0.4, 2, halte.k) * (1 - lisse(4.6, 6, halte.k)) : 0, c = Math.sin(TAU * u);
    R.tourner('corps', 0.025 * c * w, 0.02 * c * w, 0.008 * Math.sin(2 * TAU * u) * w);
    for (let i = 0; i < 4; i++) { R.tourner(`cou${i}`, 0, virage * 0.22 + 0.07 * Math.sin(t * 0.5 - i * 0.4) + 0.12 * mange, -0.05 * w * Math.sin(2 * TAU * u - i * 0.5) - 0.02 * w - mange * [0.28, 0.24, 0.2, 0.1][i] + 0.02 * Math.sin(t * 0.7 - i)); R.tourner(`queue${i}`, 0, -virage * 0.24 + 0.1 * Math.sin(t * 0.8 - i * 0.7), 0.03 * Math.sin(t * 0.6 - i)); }
  });
  // Archaeopteryx
  const N = '#23303c', oi = groupe(creature([ell([0, 0, 0], [0.24, 0.11, 0.1], N), cap([0.18, 0.04, 0], [0.34, 0.13, 0], 0.06, 0.045, N), ell([0.4, 0.15, 0], [0.075, 0.055, 0.05], N), cap([0.44, 0.145, 0], [0.55, 0.125, 0], 0.03, 0.012, '#b58a4c', { k: 0.02 }), ell([0.41, 0.17, 0.042], [0.013, 0.013, 0.01], '#f0c040', { m: 1, k: 0.003 }), cap([-0.2, 0, 0], [-0.8, 0.02, 0], 0.045, 0.015, N), ell([-0.68, 0.02, 0], [0.32, 0.015, 0.12], '#3d5564', { k: 0.02 }), cap([-0.08, -0.08, 0.05], [-0.28, -0.14, 0.06], 0.03, 0.013, '#b58a4c', { m: 1 })], { n: 100, rug: 0.6 }));
  const AI = [1, -1].map((g) => { const w = groupe(), f = mat('#2c3f4e', { side: THREE.DoubleSide }), f2 = mat('#d8dcd0', { side: THREE.DoubleSide }); w.add(maille(new THREE.CapsuleGeometry(0.03, 0.62, 4, 8), mat(N), { p: [0.05, 0, g * 0.32], r: [Math.PI / 2, 0, 0] })); for (let i = 0; i < 13; i++) { const k = i / 12, p = maille(feuille(0.34 + 0.22 * k, 0.06, 0.05), i % 4 === 3 ? f2 : f, { p: [0.06 - 0.03 * k, 0.004 * i, g * (0.06 + 0.6 * k)] }); p.rotation.set(-Math.PI / 2, 0, g * (Math.PI / 2 * 1 + 0) - g * 0.0 + 0, 'XYZ'); p.rotation.set(Math.PI / 2, 0, Math.PI / 2 - g * (k ** 2) * 1.05); w.add(p); } w.position.set(0.05, 0.05, g * 0.06); oi.add(w); return [w, g]; });
  oi.scale.setScalar(0.95); G.add(oi);
  return { g: G, R: 2.75, cy: 0.42, tangage: 0.14, jour: { c: '#fff6d8', f: 3.2, ciel: '#dff2ea', sol: '#6a7a3c', a: 1.6, pos: [3, 6, 5] }, maj: (t) => { va(t); AI.forEach(([w, g]) => { w.rotation.x = -g * (0.15 + 0.6 * Math.sin(t * 6)); }); const a = t * 0.4 + 2.6; oi.position.set(-0.85 + 0.7 * Math.cos(a), 2.05 + 0.16 * Math.sin(t * 0.8) + 0.05 * Math.sin(t * 6 + 2), 0.9 + 0.35 * Math.sin(a)); oi.rotation.set(0.25, -0.25 + 0.2 * Math.sin(a), 0.12); } };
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
  const bp = new THREE.Group(); bp.add(bt); bt.scale.setScalar(0.8); fl.add(bp); const marche = trajet([[0.55, 0.75], [0.1, 1.15], [-0.45, 0.95], [-0.25, 0.6], [0.2, 0.5]], { v: 0.16, haltes: [[0.05, 2], [0.5, 2.6]], elan: 0.4 });
  G.add(fl, tg, ff);
  const po = points(110, () => ({ p: [alea(-2.4, 2.4), alea(-1.6, 2.4), alea(-1.8, 1.8)], c: '#fff3b0', s: alea(0.35, 0.9) }), 'p.x += sin(uT*.3+aG*30.)*.4; p.y += sin(uT*.25+aG*50.)*.3; al = .75;', { additif: false }); G.add(po);
  return { g: G, R: 2.15, cy: 0.05, tangage: 0.5, fixe: 9, jour: { c: '#fff6e6', f: 2.9, ciel: '#fff0f0', sol: '#c06a78', a: 1.7, pos: [3, 6, 3] }, maj: (t) => { po.userData.maj(t); P.forEach(([p, i, n]) => { const e = lisse(0.4 + (2 - Math.floor(n / 9)) * 0.7 + (n % 3) * 0.15, 4.6 + (2 - Math.floor(n / 9)) * 0.7, t); p.rotation.x = i * (0.12 + 0.88 * e) + 0.03 * Math.sin(t * 0.9 + n * 0.7); }); const q = marche(t), pas = q.w * Math.sin(t * 16); bp.visible = t > 4.5; const av = lisse(4.5, 6.5, t), rr = Math.hypot(q.x, q.z); bt.position.set(q.x, 0.31 + 0.12 * (rr - 0.6) + 2.2 * (1 - av) + 0.005 * Math.abs(pas), q.z + 1.6 * (1 - av)); bt.rotation.set(0.03 * pas, q.cap + 0.05 * pas, 0.12, 'YXZ'); } };
};

S.asteroide = () => {
  const p = planete('cretace', 1.75, { air: '#8fd0ff', aire: 0.9, soleil: [3, 2.5, 4] }), G = groupe(p);
  const n = new THREE.Vector3(0.42, 0.42, 0.8).normalize(), dir = new THREE.Vector3(0.55, 0.62, 0.35).normalize(), im = n.clone().multiplyScalar(1.75);
  const roc = maille(caillou(0.17, 4, 0.4), mat('#5a4238', { roughness: 1, emissive: '#ff5a1c', emissiveIntensity: 0.35 }), { ombre: false });
  const tr = points(700, () => { const k = alea() ** 1.4; return { p: [alea(-1, 1) * 0.16 * (1 - k * 0.5), k * 2.2, alea(-1, 1) * 0.16 * (1 - k * 0.5)], c: ['#fff0c0', '#ffb050', '#ff6a24'][Math.min(2, Math.floor(k * 3.4))], s: (1 - k) * 2.6 + 0.5 }; }, 'p.x += sin(uT*14.+aG*90.)*.03; p.y += fract(aG*9.+uT*1.5)*.25; al = .75*(1.-position.y/2.3);');
  tr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const feu = halo('#ff7a2c', 1, 0);
  const Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  const ej = points(3200, () => { const a = alea(0, TAU), e = alea(0.35, 1.25), v = alea(0.5, 1.7), q = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)).multiplyScalar(v).applyQuaternion(Q); return { p: q.toArray(), c: ['#ffd9a0', '#ff8a3c', '#ff5a24', '#fff'][Math.floor(alea(0, 4))], s: alea(0.5, 1.7) }; }, `float k = max(0., mod(uT,20.)-3.4); vec3 q = vec3(${im.toArray().map((v) => v.toFixed(4))}); float d = k*.62; vec3 w = q + p*d - normalize(q)*d*d*.16; float L = length(w); p = L < 1.77 ? w/L*1.77 : w; al = step(.001,k)*(1.-smoothstep(5.,11.,k)); vC = mix(aC, vec3(.35,.12,.07), smoothstep(1.5,7.,k)*.8);`);
  const voile = new THREE.Mesh(sph(1.8, 64, 44), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, q: { value: 0 }, c: { value: n } }, vertexShader: 'varying vec3 vP, vN; void main(){ vP = normalize(position); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP, vN; uniform float k, q; uniform vec3 c; ${BRUIT_GLSL} ${BRAISE_GLSL} void main(){ float a = acos(clamp(dot(vP,c),-1.,1.)), f = fbm(vP*4.), d = a + (f-.5)*.55, b = 1.-smoothstep(k-.22, k, d);
      // Le cratère reste en fusion, un front brûlant court sur la planète, la poussière noircit le ciel.
      float front = smoothstep(k-.34, k-.05, d)*b*(1.-smoothstep(.6, 2.9, k)), trou = 1.-smoothstep(.1, .42, a + (f-.5)*.2), h = max(front*.8, trou*(1.05 - .055*q));
      vec3 p = mix(vec3(.13,.085,.07), vec3(.3,.2,.16), fbm(vP*vec3(3.,6.,3.) + vec3(q*.05,0.,0.))); p *= .35 + .8*max(0., vN.z*.5 + vN.x*.5); gl_FragColor = vec4(mix(p, braise(h, f), smoothstep(.08, .4, h)), b*mix(.55, .95, smoothstep(0., 6., q)));
      #include <colorspace_fragment>
      }` }));
  G.add(roc, tr, feu, ej, voile, etoiles(420)); let vo = 1;
  feu.position.copy(im).multiplyScalar(1.02);
  return { g: G, R: 2.5, cy: 0.15, tangage: 0.12, fixe: 7, voile: () => vo, maj: (t) => {
    const k = t % 20, a = k / 3.4, q = Math.max(0, k - 3.4); p.userData.maj(t); ej.userData.maj(t); tr.userData.maj(t); vo = Math.min(lisse(0, 0.6, k), 1 - lisse(19, 19.9, k));
    const pos = im.clone().addScaledVector(dir, Math.max(0, 1 - a) * 3.0); roc.position.copy(pos); tr.position.copy(pos); roc.rotation.set(t, t * 1.3, 0); roc.visible = tr.visible = k < 3.4;
    feu.force.value = 0.55 * lisse(0, 0.9, q) * Math.exp(-q * 0.22); feu.scale.setScalar(0.5 + 2.1 * lisse(0, 3, q));
    voile.material.uniforms.k.value = q * 0.44; voile.material.uniforms.q.value = q; voile.visible = q > 0; } };
};

S.primate = () => {
  const G = groupe(), br = creature([cap([-2.6, -0.75, -0.1], [-0.6, -0.45, 0], 0.24, 0.2, '#6b4e36', { k: 0.1 }), cap([-0.6, -0.45, 0], [1.2, -0.5, 0.1], 0.2, 0.15, '#6b4e36', { k: 0.1 }), cap([1.2, -0.5, 0.1], [2.7, -0.1, -0.1], 0.15, 0.06, '#6b4e36', { k: 0.1 }), cap([-0.9, -0.5, 0], [-1.6, 0.9, -0.6], 0.13, 0.05, '#6b4e36', { k: 0.1 }), cap([1.1, -0.5, 0.05], [1.7, -1.3, 0.4], 0.09, 0.03, '#6b4e36', { k: 0.1 })], { n: 150, rug: 1, motif: (c, x, y, z) => c.map((v) => v * (1 + 0.45 * bruit(x * 3, y * 22, z * 22))) });
  const A = '#a8683a', B = '#ecd3a6', D = '#4a2f1f', OX = [0.5, 0.575, 0.094], RO = 0.079;
  const F = [ell([-0.17, 0.13, 0], [0.38, 0.25, 0.22], A, { rot: 0.42 }), ell([0.1, 0.2, 0], [0.2, 0.2, 0.18], A, { k: 0.08 }), ell([-0.02, 0.03, 0], [0.32, 0.18, 0.17], B, { rot: 0.42, k: 0.05 }), cap([0.14, 0.27, 0], [0.35, 0.49, 0], 0.16, 0.145, A, { k: 0.08 }), cap([0.24, 0.24, 0], [0.4, 0.42, 0], 0.09, 0.09, B, { k: 0.05 }),
    ell([0.375, 0.575, 0], [0.205, 0.182, 0.2], A, { k: 0.05 }), ell([0.47, 0.49, 0], [0.13, 0.095, 0.125], B, { k: 0.05 }), cap([0.53, 0.5, 0], [0.645, 0.468, 0], 0.066, 0.036, B, { k: 0.04 }), ell([0.678, 0.478, 0], [0.021, 0.019, 0.025], '#2a1512', { k: 0.01 }), cap([0.655, 0.443, 0.0], [0.56, 0.428, 0.055], 0.005, 0.004, '#3a1c16', { creux: 1, m: 1, k: 0.006 }),
    ell([OX[0] - 0.006, OX[1], OX[2] + 0.004], [RO - 0.004, RO + 0.014, RO + 0.01], D, { m: 1, k: 0.035 }), cap([0.565, 0.6, 0], [0.6, 0.51, 0], 0.024, 0.03, B, { k: 0.02 }),
    ell([0.285, 0.72, 0.165], [0.034, 0.088, 0.07], '#b57c58', { m: 1, k: 0.025, rot: 0.25 }), ell([0.316, 0.728, 0.17], [0.022, 0.064, 0.048], '#d9a283', { creux: 1, m: 1, k: 0.012, rot: 0.25 }),
    cap([0.16, 0.22, 0.13], [0.42, -0.02, 0.25], 0.088, 0.045, A, { m: 1, k: 0.05 }), cap([0.42, -0.02, 0.25], [0.5, -0.3, 0.17], 0.045, 0.028, A, { m: 1, k: 0.02 }), cap([-0.38, 0.03, 0.15], [-0.02, -0.0, 0.3], 0.145, 0.068, A, { m: 1, k: 0.06 }), cap([-0.02, -0.0, 0.3], [-0.3, -0.24, 0.26], 0.06, 0.034, A, { m: 1, k: 0.02 }), cap([-0.3, -0.24, 0.26], [-0.02, -0.33, 0.2], 0.036, 0.026, D, { m: 1, k: 0.02 })];
  // Des doigts longs et fins, terminés par de petits coussinets, pour serrer la branche.
  const doigt = (a, b, r) => { const m = [(a[0] + b[0]) / 2 + 0.008, (a[1] + b[1]) / 2 + 0.016, (a[2] + b[2]) / 2]; F.push(cap(a, m, r, r * 0.8, D, { m: 1, k: 0.01 }), cap(m, b, r * 0.8, r * 0.72, D, { m: 1, k: 0.004 }), ell(b, [r * 1.02, r * 0.9, r * 1.02], D, { m: 1, k: 0.004 })); };
  for (let i = 0; i < 4; i++) { doigt([0.5 + i * 0.006, -0.32, 0.17 + 0.012 * (1.5 - i)], [0.455 + i * 0.058, -0.462 + 0.01 * Math.abs(i - 1.5), 0.225 - 0.035 * i], 0.0165); doigt([-0.01, -0.335, 0.2 + 0.012 * (1.5 - i)], [0.05 + i * 0.045, -0.43, 0.265 - 0.04 * i], 0.0165); }
  const q = [[-0.44, 0.05], [-0.82, 0.02], [-1.16, -0.24], [-1.32, -0.68], [-1.22, -1.12], [-0.92, -1.36], [-0.66, -1.22]], qz = (i) => 0.05 + i * 0.09; q.slice(1).forEach((p, i) => F.push(cap([...q[i], qz(i)], [...p, qz(i + 1)], [0.06, 0.042, 0.038, 0.042, 0.05, 0.05][i], [0.042, 0.038, 0.042, 0.05, 0.05, 0.03][i], i > 3 ? D : A, { k: 0.05 })));
  const an = groupe(creature(F, { n: 170, rug: 0.95, motif: (c, x, y, z) => c.map((v) => v * (1 + 0.2 * bruit(x * 14, y * 14, z * 14) + 0.12 * bruit(x * 44, y * 44, z * 44))) }));
  // Grands yeux d'animal nocturne : pupille ronde, iris ambré plus sombre au bord.
  const og = new THREE.SphereGeometry(RO, 32, 32).rotateZ(-Math.PI / 2), op = og.attributes.position, oc = [], c1 = new THREE.Color(); for (let i = 0; i < op.count; i++) { const a = Math.acos(Math.min(1, op.getX(i) / RO)), r = Math.atan2(op.getZ(i), op.getY(i)); c1.set(a < 0.5 ? '#050303' : '#d98a26'); if (a >= 0.5) c1.multiplyScalar((0.8 + 0.3 * Math.sin(r * 19) * Math.sin(r * 7 + 1)) * (1 - 0.8 * lisse(0.85, 1.25, a))); oc.push(c1.r, c1.g, c1.b); } og.setAttribute('color', new THREE.Float32BufferAttribute(oc, 3));
  const om = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04 });
  [1, -1].forEach((s) => an.add(maille(og, om, { p: [OX[0] + 0.012, OX[1], OX[2] * s + 0.016 * s], r: [0, -s * 0.72, 0], ombre: false })));
  const corps = an.children[0], yeux = an.children.slice(1); an.remove(corps); const lid = mat(D, { roughness: 0.9 }), paup = [1, -1].map((s) => maille(sph(RO + 0.006), lid, { p: [OX[0] + 0.013, OX[1], OX[2] * s + 0.016 * s] }));
  const R = squelette(corps, [{ nom: 'corps', p: [-0.2, 0.1, 0], b: [0.1, 0.2, 0], r: 0.24 }, { nom: 'tete', de: 'corps', p: [0.24, 0.36, 0], b: [0.42, 0.56, 0], r: 0.22 },
    ...q.slice(1).map((p, i) => ({ nom: `queue${i}`, de: i ? `queue${i - 1}` : 'corps', p: [...q[i], qz(i)], b: [...p, qz(i + 1)], r: 0.045 })),
    ...[1, -1].flatMap((g) => [[['bras', 0.2, 0.2, 0.17, 0.07], ['avant', 0.42, -0.02, 0.27, 0.045], ['main', 0.5, -0.3, 0.17, 0.02], [, 0.52, -0.44, 0.17]], [['cuisse', -0.34, 0.03, 0.17, 0.11], ['tibia', -0.02, 0, 0.33, 0.055], ['canon', -0.3, -0.24, 0.27, 0.035], ['pied', -0.02, -0.33, 0.2, 0.025], [, 0.08, -0.42, 0.21]]].flatMap((T) => T.slice(0, -1).map((o, i) => ({ nom: o[0] + g, de: i ? T[i - 1][0] + g : 'corps', p: [o[1], o[2], o[3] * g], b: [T[i + 1][1], T[i + 1][2], T[i + 1][3] * g], r: o[4], cote: g }))))],
  { doux: 0.07, foulee: 0.42, appui: 0.62, leve: 0.09, balance: 0.012, tombe: 0.01, pattes: [1, -1].flatMap((g) => [{ os: [`bras${g}`, `avant${g}`, `main${g}`], pts: [[0.2, 0.2], [0.42, -0.02], [0.5, -0.3], [0.52, -0.44]], ph: g > 0 ? 0.25 : 0.75, deroule: 0.4 }, { os: ['cuisse', 'tibia', 'canon', 'pied'].map((n) => n + g), pts: [[-0.34, 0.03], [-0.02, 0], [-0.3, -0.24], [-0.02, -0.33], [0.08, -0.42]], ph: g > 0 ? 0 : 0.5, plie: -0.2, deroule: 0.4 }]) });
  // Pelage : court sur la tête et les pattes, plus long sur le dos et la queue.
  const loin = (x, y, z) => Math.hypot(x - OX[0], y - OX[1], Math.abs(z) - OX[2]);
  const poils = pelage(R.corps, { n: 26000, large: 0.0075, leve: 0.42, fou: 0.32, racine: 0.62, pointe: 1.4, courbe: 0.6,
    long: (x, y, z) => { if (y < -0.27 && x > -0.4 || x > 0.655) return 0; if (y > 0.36 && x > 0.2) { const o = loin(x, y, z); return o < RO + 0.009 && x > OX[0] - 0.03 ? 0 : o < RO + 0.05 ? 0.018 : (y > 0.7 && Math.abs(z) > 0.12 ? 0.018 : 0.02 + 0.035 * lisse(0.6, 0.3, x)) * meches(x, y, z, 9); } return (x < -0.5 ? 0.085 : Math.abs(z) > 0.2 || y < -0.1 ? 0.045 : 0.07) * meches(x, y, z, 9); },
    sens: (x, y, z) => { if (x < -0.44) { let b = 0, m = 9; q.slice(1).forEach((p, i) => { const d = Math.hypot(x - (p[0] + q[i][0]) / 2, y - (p[1] + q[i][1]) / 2); if (d < m) { m = d; b = i; } }); return [q[b + 1][0] - q[b][0], q[b + 1][1] - q[b][1], 0.09]; } if (y > 0.36 && x > 0.2) return [-1, 0.25 * lisse(0.45, 0.65, y), 0.5 * Math.sign(z)]; return Math.abs(z) > 0.2 || y < -0.1 ? [-0.3, -1, 0] : [-1, -0.45, 0]; } });
  an.add(R.corps, poils); [...yeux, ...paup].forEach((x) => R.lier('tete', x));
  an.position.set(-0.1, 0.17, 0.02); an.scale.setScalar(1.3); an.rotation.y = -0.25;
  // Il avance sur la branche, tend la main vers les fruits, puis revient.
  const vivre = (t) => {
    const k = t % 16, d = 0.5 * (lisse(2.2, 5, k) - lisse(11.5, 14.6, k)), w = Math.max(lisse(2.2, 2.7, k) * (1 - lisse(4.4, 5, k)), lisse(11.5, 12, k) * (1 - lisse(14, 14.6, k))), a = lisse(6, 7, k) * (1 - lisse(9.4, 10.4, k)), z = regard(t, 5, 1 - 0.7 * a), c = Math.sin(TAU * d / 0.55);
    an.position.set(-0.45 + d * 0.97, 0.17 + 0.012 * Math.sin(t * 1.9) - 0.02 * d, 0.02 + d * 0.24); R.pattes(d / 0.55, w, R.hauteur(d / 0.55, w));
    R.tourner('corps', 0.04 * c * w, 0.05 * c * w, 0.1 * a + 0.012 * Math.sin(t * 1.9)); R.tourner('tete', 0.12 * z[0], z[0] * 1.1 - 0.15 * a, z[1] - 0.1 * a);
    if (a > 0) { const f = 0.12 * Math.sin(t * 5) * a; R.os.bras1.rotation.z += a * 0.75; R.os.avant1.rotation.z += a * 0.35 + f; R.os.main1.rotation.z += a * 0.3 - f; }
    for (let i = 0; i < 6; i++) R.tourner(`queue${i}`, 0.1 * Math.sin(t * 1.1 - i * 0.6), 0, 0.09 * Math.sin(t * 0.9 - i * 0.7) + 0.05 * w * c);
    const cl = t % 3.7, f = cl < 0.14 || (cl > 0.3 && cl < 0.42 && t % 2 > 1); paup.forEach((x) => { x.visible = f; });
  };
  const vert = mat('#fff', { side: THREE.DoubleSide, roughness: 0.55 }), vent = onduler(vert, { axe: 'x', selon: 'y', amp: 0.05, freq: 1.4, vit: 1.3, depuis: 0 });
  const fe = semis(feuille(1, 0.27, 0.25), vert, 95, (o, i) => { const z = [[2.2, -0.2, -0.05, 0.75], [-1.55, 0.85, -0.6, 0.65], [1.75, -1.3, 0.4, 0.55], [-2.3, -0.65, -0.1, 0.6]][i % 4]; o.position.set(z[0] + alea(-1, 1) * z[3], z[1] + alea(-0.6, 0.6) * z[3], z[2] + alea(-1, 1) * z[3]); o.rotation.set(alea(0.8, 2.3), alea(0, TAU), alea(-0.4, 0.4), 'YXZ'); o.scale.setScalar(alea(0.35, 0.72)); return ['#4f9440', '#6cb04c', '#3d7c3a', '#8cc25a'][(i >> 2) % 4]; });
  const fr = semis(sph(0.1, 18, 14), mat('#d8432f', { roughness: 0.3 }), 9, (o, i) => { const z = i % 2 ? [2.0, -0.45, 0.1] : [1.7, -1.45, 0.45]; o.position.set(z[0] + alea(-0.25, 0.25), z[1] + alea(-0.2, 0.1), z[2] + alea(-0.2, 0.2)); o.scale.setScalar(alea(0.7, 1.1)); });
  G.add(br, an, fe, fr);
  return { g: G, R: 1.95, cy: -0.05, tangage: 0.1, lacet: 0.35, jour: { c: '#fff8d8', f: 2.9, ciel: '#e0f4cc', sol: '#3f6a34', a: 1.7, pos: [4, 5, 4] }, maj: (t) => { vent(t); vivre(t); } };
};

/* ---------- Humains ---------- */

const poser = (x, s, a, b, r) => { x.position.set(a, s.h(a, b) - 0.01, b); x.rotation.y = r; return x; };
const SAV = { c: '#fff6e0', f: 3.9, ciel: '#ffffff', sol: '#c9a47c', a: 2.1, pos: [3.5, 5, 4] };
const vivant = (o, n = 0, k = 1) => (t) => o.animer(t, { regard: regard(t, n, k) });

S.toumai = () => {
  const s = socle({ dessus: '#93a055', dessus2: '#b09a5c', flanc: '#7a5a3c', relief: 0.12 }), G = groupe(s);
  const h = poser(hominine({ h: 2.35, jambe: 0.4, bras: 0.5, penche: 0.32, crane: 0.82, front: 1.5, museau: 1.1, peau: '#5a3b2e', poil: '#46301f', velu: 1, cheveux: 0.3, large: 1.12, prehensile: 1 }), s, 0.35, 0.55, -0.55); G.add(h);
  const a = arbreRond(3.0); a.position.set(-1.25, s.h(-1.25, -0.5), -0.55); const b = arbreRond(2.2, ['#6b9440', '#86a84e']); b.position.set(1.55, s.h(1.55, -1.1), -1.1); G.add(a, b);
  const e = herbe(s, 420, ['#a8b45a', '#c4bd6c', '#87a04a'], [0.4, 2.4], 0.3), w = eau(-1.12, 0.62, '#5f9ab0', 0.85); w.position.set(1.5, s.h(1.5, 1.2) + 0.07, 1.15); w.scale.set(1, 1, 0.7); G.add(e, w, pierres(s, 12, '#a08a68', [1.2, 2.3], [0.05, 0.16]));
  return { g: G, R: 2.35, cy: 0.1, tangage: 0.14, jour: SAV, maj: tout(e, promener(h, s, [[0.95, 0.25], [0.3, 1.25], [-0.95, 1.3], [-1.75, 0.5], [-0.45, 0.05]], { haltes: [[0.06, 3.2], [0.55, 2.6]], halte: (p, k, t) => (p.i ? { plie: 0.35 * k, gestes: { 1: [0.5, 0.75 + 0.12 * Math.sin(t * 3), 0, k] }, regard: [0.2 * k, -0.35 * k] } : {}) })) };
};

S.lucy = () => {
  const s = socle({ dessus: '#b9aa95', dessus2: '#a3937e', flanc: '#7a5a44', relief: 0.06 }), G = groupe(s);
  const P = { jambe: 0.43, bras: 0.45, penche: 0.12, crane: 0.88, front: 1.1, museau: 0.95, peau: '#5c3c2c', poil: '#3f2a1d', velu: 0.8, cheveux: 0.35, large: 1.08 };
  const a = poser(hominine({ ...P, h: 2.15 }), s, 0.7, 0.5, -0.35), b = poser(hominine({ ...P, h: 1.45, crane: 0.98 }), s, 0.35, 1.25, -0.35); G.add(a, b);
  const tour = [[1.2, 0.35], [0.75, 1.35], [-0.6, 1.55], [-1.65, 0.75], [-0.6, 0.05], [0.4, -0.25]], suivre = trajet(tour, { v: 1 }), petit = trajet(tour.map(([x, z]) => [x * 0.86, z * 0.86 + 0.06]), { v: 1 });
  // Des traces de pas tout le long du trajet, comme celles de Laetoli.
  const pas = semis(sph(1, 16, 10), mat('#75634f', { roughness: 1 }), 62, (o, i) => { const pt = i >= 30, j = pt ? i - 30 : i, q = (pt ? petit : suivre)(j * (pt ? 0.23 : 0.31)), l = (j % 2 ? 1 : -1) * (pt ? 0.045 : 0.065), k = pt ? 0.62 : 0.9, x = q.x + Math.sin(q.cap) * l, z = q.z + Math.cos(q.cap) * l; o.position.set(x, s.h(x, z) + 0.004, z); o.rotation.y = q.cap; o.scale.set(0.15 * k, 0.012, 0.06 * k); }, { ombre: false }); G.add(pas);
  const v = maille(new THREE.ConeGeometry(1.05, 1.25, 48, 8), mat('#7d6858', { roughness: 1 }), { p: [-1.05, -0.5, -1.35] }), f = fumee(-1.05, 0.1, -1.35, 1.6, 0.34, '#a8978a', 12, 0.7, 0.05); G.add(v, f);
  const ac = acacia(1.7); ac.position.set(1.6, s.h(1.6, -1.1), -1.1); G.add(ac); const e = herbe(s, 130, ['#c9b46a', '#b0a05c'], [1.7, 2.4], 0.24); G.add(e);
  return { g: G, R: 2.45, cy: -0.1, tangage: 0.24, jour: SAV, maj: tout(e, f, promener(a, s, tour, { haltes: [[0.05, 3]], v: 0.3 }), promener(b, s, tour.map(([x, z]) => [x * 0.86, z * 0.86 + 0.06]), { haltes: [[0.05, 3]], v: 0.27, derriere: 0.75, n: 3 })) };
};

const biface = (c = '#8a8f94') => creature([ell([0, 0, 0], [0.5, 0.7, 0.15], c), cap([0, 0.2, 0], [0, 0.85, 0], 0.27, 0.05, c, { k: 0.2 })], { n: 80, rug: 0.4, motif: (q, x, y, z) => { const k = 0.72 + 0.5 * (h3b(Math.floor(x * 7 + Math.sin(y * 5)), Math.floor(y * 6 + x * 2), z > 0 ? 1 : 0)); return q.map((v) => v * k); } });
const h3b = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

S.habilis = () => {
  const s = socle({ dessus: '#c2935a', dessus2: '#ad7c48', flanc: '#80502f', relief: 0.1 }), G = groupe(s);
  const h = hominine({ h: 3.15, bras: 0.42, penche: 0.42, crane: 0.95, front: 0.95, museau: 0.65, peau: '#6b4430', poil: '#33221a', velu: 0.35, cheveux: 0.6, pose: 'accroupi', main: 'pierre', large: 1.05 }); poser(h, s, -0.35, 0.2, -0.45); G.add(h);
  const st = mat('#9aa0a2', { roughness: 0.6, flatShading: true }), m = h.mains; h.prendre(1, maille(caillou(0.036, 1, 0.5), st, { p: [m[1][0] + 0.006, m[1][1] - 0.006, m[1][2] - 0.006] })); h.prendre(-1, maille(caillou(0.042, 1, 0.5), mat('#6f5a50', { roughness: 0.6, flatShading: true }), { p: [m[-1][0] + 0.008, m[-1][1] - 0.008, m[-1][2] + 0.008] }));
  const ec = semis(caillou(1, 0, 0.6), st, 34, (o) => { const a = alea(0, TAU), r = 0.1 + 0.75 * alea(), x = 0.8 + Math.cos(a) * r, z = 0.75 + Math.sin(a) * r; o.position.set(x, s.h(x, z) + 0.02, z); o.scale.set(alea(0.04, 0.12), 0.025, alea(0.04, 0.09)); o.rotation.y = alea(0, 6); }); G.add(ec);
  const vol = semis(caillou(1, 0, 0.6), st, 7, () => {}); h.updateMatrixWorld(true); const choc = h.localToWorld(new THREE.Vector3(m[-1][0] + 0.02, m[-1][1] + 0.03, 0)); G.add(vol);
  const os = groupe(); [[1.35, 0.15, 0.4], [1.2, 1.35, 1.6], [0.35, 1.55, 2.6]].forEach(([x, z, r]) => { const b = creature([cap([-0.3, 0, 0], [0.3, 0, 0], 0.045, 0.045, '#eadfc6'), ell([-0.33, 0, 0.045], [0.07, 0.06, 0.06], '#eadfc6', { m: 1 }), ell([0.33, 0, 0.045], [0.07, 0.06, 0.06], '#eadfc6', { m: 1 })], { n: 50 }); b.position.set(x, s.h(x, z) + 0.05, z); b.rotation.y = r; os.add(b); }); G.add(os);
  const a = acacia(2.8); a.position.set(-1.35, s.h(-1.35, -1.1), -1.1); const e = herbe(s, 260, ['#d0ad5c', '#b89a50', '#a5a050'], [1.5, 2.4], 0.34); G.add(a, e, pierres(s, 16, ['#94785c', '#ab8c6a'], [1.3, 2.3], [0.07, 0.22]));
  return { g: G, R: 2.4, cy: -0.1, tangage: 0.22, jour: SAV, maj: (t) => { e.userData.maj(t); const k = t % 7.5, q = k < 5 ? (k / 1.25) % 1 : 0, f = k < 5 ? lisse(0.05, 0.55, q) * (1 - lisse(0.6, 0.68, q)) : 0, pause = lisse(5, 5.6, k) * (1 - lisse(6.9, 7.5, k)), z = regard(t, 1); h.animer(t, { regard: [z[0] * pause, 0.12 * pause + z[1] * pause - 0.38 * (1 - pause)], gestes: { 1: [0.62 + 0.3 * f, 1.3 + 0.75 * f, 0.12 + 0.12 * f, 1, -0.42 + 0.2 * f], '-1': [0.5, 1.12, 0.12, 1, -0.42] }, plie: 0.04 * (1 - f) });
    vol.placer((o, i) => { const n = Math.floor(t / 7.5) * 4 + Math.floor(k / 1.25), g = Math.max(0, (k < 5 ? q - 0.66 : -1) * 1.25), a = i * 2.4 + n; o.position.copy(choc).add(new THREE.Vector3(Math.cos(a) * g * 0.9, 1.3 * g - 3.4 * g * g, Math.sin(a) * g * 0.9)); o.scale.setScalar(g > 0 && o.position.y > s.h(choc.x, choc.z) ? 0.022 + 0.012 * (i % 3) : 0.0001); o.rotation.set(g * 14 + i, g * 11, 0); }); } };
};

S.erectus = () => {
  const s = socle({ dessus: '#c4ab5e', dessus2: '#a89a52', flanc: '#80603a', relief: 0.12 }), G = groupe(s);
  const h = poser(hominine({ h: 2.85, jambe: 0.49, bras: 0.39, penche: 0.06, crane: 1, front: 1.0, museau: 0.42, peau: '#6e432d', poil: '#22160f', cheveux: 0.7, main: 'biface', pagne: '#8a6844' }), s, 0.55, 0.45, -0.5); G.add(h);
  const b = biface('#8d8a80'); b.scale.setScalar(0.075); b.position.set(h.mains[1][0] + 0.03, h.mains[1][1] + 0.01, h.mains[1][2]); b.rotation.z = -0.5; h.prendre(1, b);
  const h2 = poser(hominine({ h: 2.6, jambe: 0.48, bras: 0.39, penche: 0.07, crane: 0.98, front: 0.8, museau: 0.4, peau: '#7a4c33', poil: '#22160f', cheveux: 1, pagne: '#5f4632' }), s, -0.75, -0.25, -0.5); G.add(h2);
  const e = herbe(s, 620, ['#d8c06a', '#c4aa52', '#a8a550'], [0.9, 2.45], 0.34), a = acacia(2.5); a.position.set(1.65, s.h(1.65, -1.2), -1.2); const a2 = acacia(1.5); a2.position.set(-1.8, s.h(-1.8, 0.7), 0.5); G.add(e, a, a2, pierres(s, 10, '#a08a64', [1.2, 2.3], [0.06, 0.18]));
  return { g: G, R: 2.5, cy: 0.08, tangage: 0.13, jour: SAV, maj: tout(e, ...[h, h2].map((x, i) => promener(x, s, [[1.15, 0.35], [0.35, 1.45], [-1.0, 1.35], [-1.15, 0.1], [-0.35, -0.75], [0.8, -0.6]], { haltes: [[0.1, 2.5], [0.6, 2]], v: 0.42, derriere: i * 1.7, n: i * 5 }))) };
};

S.feu = () => {
  const s = socle({ dessus: '#5a5a48', dessus2: '#4a4a3c', flanc: '#2c2c30', relief: 0.1 }), G = groupe(s);
  const P = { jambe: 0.45, bras: 0.38, crane: 1.1, front: 0.6, museau: 0, allonge: 1, neandertal: 1, peau: '#c08a68', poil: '#6b3a20', cheveux: 1.1, barbe: true, pose: 'accroupi', large: 1.22, habit: '#5c4432', fourrure: true, penche: 0.38 };
  const a = poser(hominine({ ...P, h: 3.0 }), s, -1.32, 0.25, -0.1), b = poser(hominine({ ...P, h: 2.8, barbe: false, poil: '#4a2a1c', cheveux: 1.5, large: 1.12, peau: '#b67f5e' }), s, 1.36, 0.1, Math.PI + 0.15); G.add(a, b);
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
  return { g: G, R: 2.35, cy: 0.05, tangage: 0.17, jour: { c: '#8fb0e0', f: 1.1, ciel: '#7a9ac8', sol: '#4a3a30', a: 1.3, pos: [-4, 6, 2] }, maj: (t) => { tout(fl, br)(t); [a, b].forEach((x, i) => { const z = regard(t, i * 7), f = 0.05 * Math.sin(t * 2.6 + i * 2), c = lisse(0.55, 0.8, Math.sin(t * 0.5 + i * 2.4)), g = [1.0, 1.75 + f, 0.0]; x.animer(t, { regard: [z[0] * 0.7, z[1] - 0.05], plie: 0.05 * Math.sin(t * 0.4 + i), gestes: { 1: [g[0], g[1] + 0.25 * c, 0.02, 0.85], '-1': [g[0] + 0.04, g[1] - 0.05 - f * 2 + 0.25 * c, 0.02, 0.85] } }); }); li.intensity = 7.5 + 1.1 * Math.sin(t * 11) + 0.8 * Math.sin(t * 17.3); ho.force.value = 0.5 + 0.06 * Math.sin(t * 13); } };
};

S.sapiens = () => {
  const s = socle({ dessus: '#cf9a62', dessus2: '#b98550', flanc: '#8a5234', relief: 0.1 }), G = groupe(s);
  const P = { jambe: 0.48, bras: 0.37, crane: 1.06, museau: 0, penche: 0.0, velu: 0 };
  const a = poser(hominine({ ...P, h: 2.75, front: 0.6, allonge: 0.7, peau: '#7a4a30', poil: '#17100c', cheveux: 0.7, barbe: true, main: 'lance', pose: 'debout', habit: '#d9b98a' }), s, 0.75, 0.25, -0.65);
  const b = poser(hominine({ ...P, h: 2.55, front: 0.4, allonge: 0.7, peau: '#8a5636', poil: '#1c120d', cheveux: 1.6, pose: 'debout', habit: '#8f3b24' }), s, -0.35, 0.35, -0.4);
  const c = poser(hominine({ ...P, h: 1.65, front: 0, allonge: 0.4, crane: 1.28, jambe: 0.45, peau: '#80502f', poil: '#17100c', cheveux: 0.8, pose: 'marche', habit: '#e6cfa2' }), s, 0.15, 1.05, -0.3);
  const m = a.mains[1], l = groupe(maille(new THREE.CylinderGeometry(0.0065, 0.0075, 1.12, 8), mat('#7a5638')), maille(new THREE.ConeGeometry(0.02, 0.085, 4), mat('#c9c6bb', { flatShading: true, roughness: 0.4 }), { p: [0, 0.6, 0], s: [1, 1, 0.4] })); l.position.set(m[0] + 0.012, 0.6, m[2]); a.prendre(1, l);
  G.add(a, b, c);
  // Entrée de grotte
  const F = [ell([-0.9, 0.5, -1.35], [1.25, 1.35, 0.6], '#b5784e', { k: 0.2 }), ell([0.75, 0.35, -1.5], [1.0, 1.05, 0.55], '#a86c46', { k: 0.2 }), ell([-0.1, 1.15, -1.5], [1.1, 0.7, 0.55], '#c08a5c', { k: 0.2 }), ell([-0.15, 0.0, -0.85], [0.62, 0.85, 0.75], '#38201a', { creux: 1, k: 0.1 })];
  G.add(creature(F, { n: 90, rug: 1, motif: (q, x, y, z) => q.map((v) => v * (0.88 + 0.16 * Math.sin(y * 13 + 2 * bruit(x * 2, y * 2, z * 2)) + 0.25 * bruit(x * 5, y * 5, z * 5))), p: [-0.1, -1.1, 0] }));
  const e = herbe(s, 170, ['#c4a85a', '#a8a254'], [1.5, 2.4], 0.26); G.add(e, pierres(s, 16, ['#b07a50', '#96623f'], [1.4, 2.35], [0.06, 0.2]));
  return { g: G, R: 2.45, cy: 0.02, tangage: 0.13, jour: SAV, maj: tout(e, ...[[a, 0, 0], [b, 1.5, 2], [c, 0.78, 4]].map(([x, d, n], i) => promener(x, s, [[1.25, 0.5], [0.55, 1.45], [-0.75, 1.5], [-1.5, 0.7], [-0.2, 0.25]].map(([u, w]) => [u * [1, 1, 0.85][i], w * [1, 1, 0.9][i] + [0, 0, 0.12][i]]), { haltes: [[0.24, 5]], v: 0.4, derriere: d, n }))) };
};

// Une main au pochoir : la poudre soufflée dessine le contour, la paroi reste nue sous les doigts.
function pochoir(k, r, inv, op) {
  const N = Math.ceil(470 * k), t = document.createElement('canvas'); t.width = t.height = N; const y = t.getContext('2d'), c = N / 2;
  const g = y.createRadialGradient(c, c, 30 * k, c, c, 215 * k); g.addColorStop(0, `rgba(150,38,20,${op})`); g.addColorStop(0.5, `rgba(150,38,20,${op * 0.75})`); g.addColorStop(1, 'rgba(150,38,20,0)'); y.fillStyle = g; y.fillRect(0, 0, N, N);
  for (let i = 0; i < 900; i++) { const a = alea(0, TAU), d = 215 * k * alea() ** 0.6; y.fillStyle = `rgba(140,30,15,${alea(0.1, 0.6) * op})`; y.beginPath(); y.arc(c + Math.cos(a) * d * 1.08, c + Math.sin(a) * d * 1.08, alea(0.6, 2.6), 0, TAU); y.fill(); }
  y.globalCompositeOperation = 'destination-out'; y.translate(c, c); y.rotate(r); y.scale(inv * k, k); y.fillStyle = '#000'; y.lineCap = 'round'; y.lineJoin = 'round';
  y.beginPath(); y.roundRect(-46, -34, 92, 112, 34); y.fill(); y.lineWidth = 44; y.beginPath(); y.moveTo(0, 60); y.lineTo(5, 135); y.stroke();
  [[-32, -10, -50, -92, 21], [-11, -20, -16, -118, 22], [12, -20, 20, -112, 21], [34, -8, 53, -78, 18], [-28, 48, -92, -2, 24]].forEach(([a, b, d, e, l]) => { y.lineWidth = l; y.beginPath(); y.moveTo(a, b); y.lineTo(d, e); y.stroke(); });
  return t;
}
const enTexture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

function toileMains() {
  const W = 2048, H = 1536, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#d8bb9c'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${alea() < 0.5 ? '70,40,25' : '235,205,170'},${alea(0.02, 0.09)})`; x.beginPath(); x.ellipse(alea(0, W), alea(0, H), alea(6, 92), alea(4, 36), alea(0, 3), 0, TAU); x.fill(); }
  [[560, 420, 0.8, -0.3, 1], [820, 330, 0.72, 0.1, 1], [1060, 300, 0.66, -0.15, -1], [1330, 380, 0.7, 0.35, 1], [1560, 520, 0.6, 0.2, -1], [420, 690, 0.66, -0.4, 1], [690, 660, 0.85, 0.05, 1], [930, 590, 0.7, -0.12, -1], [560, 930, 0.62, 0.3, 1], [820, 900, 0.75, -0.2, 1], [1500, 800, 0.66, -0.25, 1], [1010, 1080, 0.55, 0.15, -1], [1330, 1060, 0.6, 0.1, 1]].forEach(([u, v, k, r, inv], i) => { const p = pochoir(k, r, inv, [0.9, 0.7, 0.8, 0.6][i % 4]); x.drawImage(p, u - p.width / 2, v - p.height / 2); });
  // Bords estompés : la paroi se perd dans l'obscurité
  x.globalCompositeOperation = 'destination-in'; x.save(); x.scale(1, H / W); const f = x.createRadialGradient(W / 2, W / 2, W * 0.27, W / 2, W / 2, W * 0.5); f.addColorStop(0, '#000'); f.addColorStop(0.6, 'rgba(0,0,0,.75)'); f.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = f; x.fillRect(0, 0, W, W); x.restore();
  return enTexture(c);
}

// Un nuage de poudre soufflé d'un point vers un autre.
function souffle(a, b, c) {
  const p = points(420, () => ({ p: [alea(-1, 1), alea(-1, 1), alea()], c, s: alea(0.4, 1.5) }), `float k = fract(aG*7. + uT*.55); vec3 d = p; p = mix(vec3(${a.map((v) => v.toFixed(3))}), vec3(${b.map((v) => v.toFixed(3))}), pow(k, .7)) + vec3(d.x, d.y, d.z*.2)*(.03 + .34*k); al = smoothstep(0., .1, k)*(1. - smoothstep(.55, 1., k))*.55*uF;`, { additif: false });
  p.material.uniforms.uF = { value: 0 }; p.material.vertexShader = 'uniform float uF;' + p.material.vertexShader; p.force = (f, t) => { p.material.uniforms.uF.value = f; p.userData.maj(t); p.visible = f > 0; }; return p;
}

S.grotte = () => {
  const g = new THREE.PlaneGeometry(6.4, 4.8, 90, 70), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, 0.22 * bruit(x * 0.9, y * 0.9, 3) + 0.07 * bruit(x * 2.8, y * 2.8, 5) + 0.11 * (x * x * 0.5 + y * y * 0.55) - 0.25); } g.computeVertexNormals();
  const mur = maille(g, new THREE.MeshStandardMaterial({ map: toileMains(), roughness: 1, transparent: true }), { p: [0, 0.25, -0.6], ombre: false }), G = groupe(mur);
  const sol = socle({ r: 2.6, dessus: '#6b4a36', dessus2: '#5a3c2c', flanc: '#3a241a', relief: 0.1, y: -1.75 }); G.add(sol);
  const h = hominine({ h: 2.7, bras: 0.37, crane: 1.06, museau: 0, front: 0.2, peau: '#6b4029', poil: '#120c09', cheveux: 1.2, pose: 'debout', habit: '#8a5a3c' }); h.position.set(1.3, sol.h(1.3, 0.55), 0.62); h.rotation.y = 2.35; const neuve = maille(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshStandardMaterial({ map: enTexture(pochoir(1.1, 0.25, 1, 0.95)), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8 }), { p: [0.24, 0.56, -0.5], ombre: false }); G.add(h, neuve);
  const t = groupe(maille(new THREE.CylinderGeometry(0.03, 0.045, 0.85, 9), mat('#4a2f1e'), { p: [0, 0, 0] })); t.position.set(-1.5, -1.25, 0.85); G.add(t);
  const fl = bouffees(26, new THREE.MeshBasicMaterial({ color: '#fff' }), (o, k, i) => { o.position.set(-1.5 + 0.05 * Math.sin(k * 8 + i), -0.85 + k * 0.62, 0.85 + 0.05 * Math.cos(i * 2.4)); const z = 0.1 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.25)) * (1 - k * 0.7); o.scale.set(z, z * 1.7, z); return k < 0.35 ? '#ffe99a' : k < 0.7 ? '#ffa838' : '#e8501a'; }, { vit: 0.8 });
  const l = new THREE.PointLight('#ffc48c', 17, 11, 1.5), ho = halo('#ff9a3c', 1.9, 0.6); l.position.set(-1.0, -0.2, 1.7); ho.position.set(-1.5, -0.55, 0.85); const poudre = souffle([1.02, 0.5, 0.25], [0.24, 0.56, -0.42], '#b8402a'); G.add(fl, l, ho, poudre);
  return { g: G, R: 2.1, cy: 0.1, tangage: 0.02, borne: 0.65, jour: { c: '#ffe4c8', f: 1.3, ciel: '#d8b89c', sol: '#5a3a28', a: 1.2, pos: [2, 3, 5] }, maj: (q) => { fl.userData.maj(q); const c = q % 14, k = lisse(0.8, 2, c) * (1 - lisse(8, 9.4, c)); neuve.material.opacity = lisse(3, 7, c) * (1 - lisse(13, 13.9, c)); const z = regard(q, 2); h.animer(q, { regard: [z[0] * (1 - k), z[1] * (1 - k) + 0.1 * k], plie: 0.12 * k, gestes: { '-1': [1.75, 2.1, 0.02, k], 1: [1.0 + 0.05 * Math.sin(q * 5) * k, 2.25, 0.1, k] } }); poudre.force(lisse(2.4, 3, c) * (1 - lisse(6.6, 7.6, c)), q); l.intensity = 17 + 2.6 * Math.sin(q * 10) + 1.7 * Math.sin(q * 16.7); } };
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
  const pa = maille(new THREE.TorusGeometry(0.05, 0.007, 8, 20, 3.4), mat('#c9c6bb', { roughness: 0.4 }), { p: [h.mains[1][0] + 0.05, h.mains[1][1] + 0.03, h.mains[1][2]] }); h.prendre(1, pa);
  // Une chèvre, parmi les premiers animaux d'élevage
  const W = '#e6d8bf', ch = creature([ell([0, 0.5, 0], [0.32, 0.17, 0.14], W), cap([0.24, 0.55, 0], [0.4, 0.75, 0], 0.09, 0.065, W), ell([0.48, 0.79, 0], [0.12, 0.065, 0.058], W, { rot: -0.35 }), cap([0.42, 0.85, 0.03], [0.3, 1.02, 0.06], 0.022, 0.016, '#6b5a48', { m: 1, k: 0.01 }), cap([0.3, 1.02, 0.06], [0.16, 1.0, 0.09], 0.016, 0.006, '#6b5a48', { m: 1, k: 0.01 }), cap([0.42, 0.8, 0.05], [0.38, 0.77, 0.14], 0.022, 0.012, '#c4ae8c', { m: 1, k: 0.01 }), cap([0.53, 0.72, 0], [0.52, 0.62, 0], 0.02, 0.006, '#c4ae8c'), ell([0.48, 0.82, 0.052], [0.012, 0.012, 0.008], '#0c0806', { m: 1, k: 0.003 }), cap([0.2, 0.45, 0.09], [0.22, 0.0, 0.1], 0.05, 0.024, W, { m: 1 }), cap([-0.22, 0.45, 0.09], [-0.25, 0.0, 0.1], 0.065, 0.024, W, { m: 1 }), cap([-0.3, 0.58, 0], [-0.4, 0.66, 0], 0.03, 0.015, W)], { n: 120, motif: (c, x, y, z) => c.map((v) => v * (x < 0.0 && bruit(x * 5 + 3, y * 5, z * 5) > 0.05 ? 0.5 : 1) * (1 + 0.15 * bruit(x * 30, y * 30, z * 30))), }); const cg = groupe(), cs = squelette(ch, [{ nom: 'corps', p: [0, 0.5, 0], b: [0.15, 0.5, 0], r: 0.15 }, { nom: 'cou', de: 'corps', p: [0.26, 0.58, 0], b: [0.38, 0.73, 0], r: 0.07 }, { nom: 'tete', de: 'cou', p: [0.4, 0.77, 0], b: [0.56, 0.78, 0], r: 0.07 }, { nom: 'queue', de: 'corps', p: [-0.3, 0.58, 0], b: [-0.4, 0.66, 0], r: 0.02 }], { doux: 0.06 }); cg.add(cs.corps); cg.scale.setScalar(0.82); cg.position.set(1.8, s.h(1.8, 0.55), 0.55); cg.rotation.y = -2.2; G.add(cg);
  const broute = (t) => { const c = t % 8, k = lisse(1, 2, c) * (1 - lisse(5.6, 6.4, c)), z = regard(t, 6, 1 - k); cs.tourner('cou', 0, z[0] * 0.6, -1.35 * k); cs.tourner('tete', 0, z[0] * 0.6, z[1] - 0.25 * k + 0.05 * k * Math.sin(t * 9)); cs.tourner('queue', 0.5 * Math.sin(t * 7) * lisse(0.4, 0.9, Math.sin(t * 0.9)), 0, 0); };
  return { g: G, R: 2.35, cy: -0.3, tangage: 0.32, jour: { c: '#fff2c4', f: 3.4, ciel: '#fff0cc', sol: '#9a6a30', a: 1.4, pos: [4, 5, 3.5] }, maj: tout(v1, v2, broute, (t) => { const c = t % 9, k = lisse(0.3, 1.2, c) * (1 - lisse(6.6, 7.6, c)), f = Math.sin(t * 2.6), z = regard(t, 4); h.animer(t, { regard: [z[0] * (1 - k), z[1] * (1 - k) - 0.15 * k], plie: 0.62 * k, bas: 0.035 * k, gestes: { 1: [0.95 + 0.38 * f, 1.5 + 0.3 * f, 0.1 - 0.14 * f, k], '-1': [1.05 + 0.08 * f, 1.35, 0.03, k] } }); }) };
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
