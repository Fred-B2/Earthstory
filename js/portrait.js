// Les portraits : un tableau dans un cadre doré, surmonté d'une couronne pour les souverains, d'une cocarde pour les présidents.
import S from './scenes.js';
import { THREE, TAU, lisse, mat, maille, groupe } from './kit.js';
import belgique from './rois-belgique.js';
import france from './rois-france.js';
import presidents from './presidents-france.js';

const OR = () => new THREE.MeshStandardMaterial({ color: '#d9a13c', roughness: 0.34, metalness: 0.78 });

// Une moulure : un profil qui fait le tour du tableau, avec des angles nets.
function moulure(l, h, profil) {
  const P = [], I = [], n = profil.length, coins = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let c = 0; c < 4; c++) for (const q of [c, (c + 1) % 4]) profil.forEach(([d, z]) => P.push(coins[q][0] * (l + d), coins[q][1] * (h + d), z));
  for (let c = 0; c < 4; c++) for (let i = 0; i < n - 1; i++) { const a = c * 2 * n + i, b = a + n; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const p = g.toNonIndexed(); p.computeVertexNormals(); return p;
}

function couronne(or, velours) {
  const g = groupe(maille(new THREE.CylinderGeometry(0.2, 0.185, 0.07, 40, 1, true), or), maille(new THREE.TorusGeometry(0.2, 0.012, 8, 40), or, { p: [0, 0.035, 0], r: [Math.PI / 2, 0, 0] }), maille(new THREE.TorusGeometry(0.186, 0.014, 8, 40), or, { p: [0, -0.035, 0], r: [Math.PI / 2, 0, 0] }), maille(new THREE.SphereGeometry(0.172, 28, 16, 0, TAU, 0, Math.PI / 2), mat(velours, { roughness: 0.95 }), { p: [0, 0.02, 0], s: [1, 0.95, 1] }));
  or.side = THREE.DoubleSide;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU, c = Math.cos(a), s = Math.sin(a);
    if (i % 2 === 0) { const k = new THREE.CatmullRomCurve3([[0.198, 0.04], [0.222, 0.13], [0.15, 0.225], [0, 0.215]].map(([r, y]) => new THREE.Vector3(c * r, y, s * r))); g.add(maille(new THREE.TubeGeometry(k, 20, 0.0115, 6), or)); }
    g.add(maille(new THREE.SphereGeometry(i % 2 ? 0.02 : 0.026, 12, 10), or, { p: [c * 0.202, i % 2 ? 0.062 : 0.075, s * 0.202], s: [1, 1.5, 1] }), maille(new THREE.SphereGeometry(0.0155, 12, 10), mat(i % 2 ? '#c22a3a' : '#2f62b8', { roughness: 0.12, det: false }), { p: [c * 0.197, 0, s * 0.197], ombre: false }));
  }
  g.add(maille(new THREE.SphereGeometry(0.031, 16, 12), or, { p: [0, 0.245, 0] }), maille(new THREE.BoxGeometry(0.014, 0.075, 0.014), or, { p: [0, 0.305, 0] }), maille(new THREE.BoxGeometry(0.05, 0.014, 0.014), or, { p: [0, 0.312, 0] }));
  return g;
}

// Pour les empereurs, une couronne de laurier.
function laurier(or) {
  const g = groupe(), f = new THREE.SphereGeometry(1, 10, 8);
  for (const s of [1, -1]) for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + s * (0.22 + i * 0.235), r = 0.2; [0.024, -0.024].forEach((d, j) => g.add(maille(f, or, { p: [Math.cos(a) * (r + d), 0.2 + Math.sin(a) * (r + d), j * 0.012], s: [0.017, 0.048 - i * 0.0012, 0.009], r: [0, 0, a + (s > 0 ? 0 : Math.PI) + (j ? 0.5 : -0.5) * s] }))); }
  g.add(maille(new THREE.SphereGeometry(0.026, 12, 10), mat('#b8242e', { roughness: 0.3 }), { p: [0, 0, 0.012] })); return g;
}

// Pour les présidents, une cocarde tricolore plissée, bleu au centre, et ses deux rubans.
function cocarde(or) {
  const g = groupe(), plisse = (r0, r1, n, creux, z) => {
    const P = [], I = [], m = n * 4;
    for (let i = 0; i <= m; i++) { const a = i / m * TAU, c = Math.cos(a), s = Math.sin(a), v = creux * Math.cos(i / 4 * TAU); P.push(c * r0, s * r0, z + v * 0.4 + 0.012, c * (r1 + v * 0.3), s * (r1 + v * 0.3), z + v); if (i < m) { const k = i * 2; I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); return q;
  };
  const tissu = (c) => { const m = mat(c, { roughness: 0.6 }); m.side = THREE.DoubleSide; return m; }, ruban = (s, c) => { const f = new THREE.Shape([[-0.045, 0], [0.045, 0], [0.05, -0.27], [0, -0.225], [-0.05, -0.27]].map(([x, y]) => new THREE.Vector2(x, y))); return maille(new THREE.ExtrudeGeometry(f, { depth: 0.006, bevelEnabled: false }), tissu(c), { p: [s * 0.07, 0.1, 0.0], r: [0, 0, s * 0.42] }); };
  g.add(ruban(-1, '#2447a0'), ruban(1, '#c8202f'), maille(plisse(0.13, 0.2, 30, 0.012, 0.03), tissu('#c8202f')), maille(plisse(0.075, 0.142, 24, 0.009, 0.045), tissu('#f4f1ea')), maille(plisse(0.0, 0.086, 16, 0.006, 0.058), tissu('#2447a0')), maille(new THREE.SphereGeometry(0.024, 14, 10), or, { p: [0, 0, 0.074], s: [1, 1, 0.6] }));
  g.children.forEach((o) => { o.position.y += 0.1; }); return g;
}

// En attendant l'image, ou s'il n'en existe pas : le nom sur un fond de velours.
function toileNom(e) {
  const c = document.createElement('canvas'); c.width = 480; c.height = 600; const x = c.getContext('2d'), g = x.createRadialGradient(240, 260, 20, 240, 300, 420);
  g.addColorStop(0, e.velours); g.addColorStop(1, '#120b0d'); x.fillStyle = g; x.fillRect(0, 0, 480, 600);
  x.fillStyle = '#e6bd68'; x.textAlign = 'center'; x.textBaseline = 'middle'; const m = e.titre.split(' '); let t = 92; x.font = `700 ${t}px "Familjen Grotesk", sans-serif`; while (Math.max(...m.map((w) => x.measureText(w).width)) > 400) x.font = `700 ${--t}px "Familjen Grotesk", sans-serif`;
  m.forEach((w, i) => x.fillText(w, 240, 300 + (i - (m.length - 1) / 2) * t * 1.08));
  const k = new THREE.CanvasTexture(c); k.colorSpace = THREE.SRGBColorSpace; return k;
}

function tableau(e) {
  const v = e.image ? e.image.l / e.image.h : 0.8, H = Math.min(0.92, 0.98 / v), L = H * v, or = OR(), G = groupe();
  const toile = maille(new THREE.PlaneGeometry(L * 2, H * 2), new THREE.MeshStandardMaterial({ map: toileNom(e), roughness: 0.62, metalness: 0 }), { p: [0, 0, 0.02], ombre: false }), vieux = toile.material.map;
  if (e.image) new THREE.TextureLoader().load(new URL(e.image.src, import.meta.url).href, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; toile.material.map = t; vieux.dispose(); S.signal?.(); }, undefined, () => {});
  const ga = OR(); ga.color.set('#8a5a1e');
  G.add(toile, maille(moulure(L, H, [[-0.012, 0.02], [-0.012, 0.05], [0.012, 0.062], [0.026, 0.05], [0.03, 0.036]]), or), maille(moulure(L, H, [[0.03, 0.036], [0.085, 0.05], [0.1, 0.075]]), ga),
    maille(moulure(L, H, [[0.1, 0.075], [0.112, 0.1], [0.135, 0.115], [0.16, 0.108], [0.178, 0.08], [0.19, 0.045], [0.205, 0.04], [0.21, 0.02], [0.21, -0.04]]), or), maille(new THREE.PlaneGeometry((L + 0.21) * 2, (H + 0.21) * 2), mat('#4a3322', { roughness: 1 }), { p: [0, 0, -0.04], r: [0, Math.PI, 0] }));
  // Perles tout autour, rosaces aux angles
  const N = [], pas = 0.052, rang = (a, b, f) => { const n = Math.round((b - a) / pas); for (let i = 0; i <= n; i++) N.push(f(a + (b - a) * i / n)); };
  [1, -1].forEach((s) => { rang(-L - 0.02, L + 0.02, (u) => [u, s * (H + 0.058), 0.05]); rang(-H - 0.02, H + 0.02, (u) => [s * (L + 0.058), u, 0.05]); });
  const perles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0155, 10, 8), or, N.length), M = new THREE.Matrix4(); N.forEach((p, i) => perles.setMatrixAt(i, M.makeTranslation(...p))); G.add(perles);
  const petale = new THREE.SphereGeometry(1, 12, 8);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { const r = groupe(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; r.add(maille(petale, or, { p: [Math.cos(q) * 0.066, Math.sin(q) * 0.066, 0], s: [0.05, 0.024, 0.02], r: [0, 0, q] })); } r.add(maille(petale, or, { p: [0, 0, 0.014], s: 0.032 })); r.position.set(a * (L + 0.135), b * (H + 0.135), 0.118); G.add(r); });
  const fixe = e.laurier || e.genre === 'president', c = e.genre === 'president' ? cocarde(or) : e.laurier ? laurier(or) : couronne(or, e.velours); c.position.set(0, H + 0.27, 0.06); c.scale.setScalar(1.15); G.add(c); G.position.y = -0.14;
  const T = groupe(G), haut = H + 0.7;
  // Le tableau se tourne vers nous, puis oscille à peine : la lumière glisse sur la dorure.
  return { g: T, R: Math.max(L + 0.26, haut / 1.02) * 1.02, cy: 0.03, tangage: 0.02, borne: 0.9, fixe: 6, jour: { c: '#fff1dc', f: 2.7, ciel: '#ffffff', sol: '#7a6a5a', a: 2.6, pos: [2.2, 3.4, 5.5] }, maj: (t) => { const k = 1 - lisse(0, 1.5, t); T.rotation.y = -0.95 * k + 0.13 * Math.sin(t * 0.45) * (1 - k); if (!fixe) c.rotation.y = t * 0.35; } };
}

for (const e of [...belgique.etapes, ...france.etapes, ...presidents.etapes]) S[e.scene] = () => tableau(e);
