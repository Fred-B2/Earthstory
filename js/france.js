// Scènes de l'histoire de la France.
import S, { sph, disque, tout, eau, herbe, pierres, arbreRond, fumee, poser, vivant } from './scenes.js';
import { THREE, TAU, lisse, alea, bruit, mat, maille, onduler, creature, socle, semis, caillou, bouffees, points, etoiles, halo, groupe, tube, sculpter, cap, ell } from './kit.js';
import { hominine } from './humains.js';
import { bati, drapeau, FR, figurine, sapin, buisson, pignon, cheval, toile, roue, canon } from './batir.js';

const JOUR = { c: '#fff4dc', f: 3.5, ciel: '#ffffff', sol: '#a09070', a: 1.7, pos: [3.5, 5, 4] };
const GRIS = { c: '#fff2e0', f: 2.6, ciel: '#e6edf2', sol: '#80786c', a: 1.8, pos: [-3, 5, 4] };

/* ---------- Origines ---------- */

// Paroi peinte au charbon : chevaux, lions et rhinocéros, dessinés pour cette maquette.
function paroi() {
  const W = 1024, H = 768, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#d9bd92'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${alea() < 0.5 ? '120,70,30' : '248,226,184'},${alea(0.02, 0.09)})`; x.beginPath(); x.ellipse(alea(0, W), alea(0, H), alea(3, 50), alea(2, 16), alea(0, 3), 0, TAU); x.fill(); }
  const trait = (px, py, k, l, f, ombre) => { x.save(); x.translate(px, py); x.scale(k, Math.abs(k)); x.lineCap = x.lineJoin = 'round'; if (ombre) { x.save(); x.filter = 'blur(9px)'; x.fillStyle = 'rgba(52,34,24,.42)'; ombre(); x.restore(); } for (let i = 0; i < 3; i++) { x.strokeStyle = `rgba(34,23,18,${0.75 - i * 0.22})`; x.lineWidth = l * (1 + i * 0.5); x.save(); x.translate(alea(-1, 1), alea(-1, 1)); f(); x.restore(); } x.restore(); };
  const L = (P) => { x.beginPath(); x.moveTo(...P[0]); for (let i = 1; i < P.length; i++) P[i].length === 2 ? x.lineTo(...P[i]) : x.bezierCurveTo(...P[i]); x.stroke(); };
  const tete = () => { L([[150, 190], [120, 130, 95, 95, 70, 40], [62, 20, 50, 4, 38, -4]]); L([[38, -4], [36, -22, 30, -30, 24, -34], [20, -22, 18, -12, 14, -2], [-8, 14, -36, 46, -62, 84], [-74, 100, -74, 114, -60, 120], [-46, 124, -36, 112, -22, 104], [4, 92, 22, 92, 36, 78]]); L([[36, 78], [52, 110, 60, 150, 58, 196]]); x.beginPath(); x.ellipse(-8, 34, 6, 4, -0.7, 0, TAU); x.fillStyle = '#221712'; x.fill(); L([[-60, 104], [-52, 108]]); for (let i = 0; i < 15; i++) { const t = i / 14; L([[34 + t * 112, -8 + t * 190], [44 + t * 116, -26 + t * 190]]); } };
  const om = () => { x.beginPath(); x.moveTo(14, 0); x.lineTo(-58, 88); x.lineTo(-40, 112); x.lineTo(30, 84); x.lineTo(60, 170); x.lineTo(130, 170); x.lineTo(60, 24); x.fill(); };
  [[690, 175, 0.95], [545, 170, 1.0], [585, 335, 1.05], [410, 355, 1.15]].forEach(([a, b, k]) => trait(a, b, k, 4.5, tete, om));
  // Lions
  const lion = () => { L([[180, 60], [120, 20, 60, 0, 10, 2], [-6, -14, -20, -12, -22, 2], [-46, 14, -66, 34, -78, 52], [-84, 64, -74, 74, -62, 74], [-40, 82, -20, 88, 0, 96], [30, 116, 60, 150, 70, 190]]); L([[-72, 60], [-58, 58]]); x.beginPath(); x.ellipse(-38, 32, 5, 3, -0.4, 0, TAU); x.fillStyle = '#221712'; x.fill(); for (let i = 0; i < 6; i++) L([[-60 + i * 5, 62 + (i % 2) * 4], [-59 + i * 5, 63 + (i % 2) * 4]]); };
  trait(770, 430, 0.95, 4.5, lion); trait(850, 520, 0.95, 4.5, lion);
  // Rhinocéros
  trait(190, 540, 1.0, 5, () => { L([[-110, 20], [-60, -40, 40, -50, 90, -18], [112, -8, 124, 6, 140, 26]]); L([[140, 26], [160, 0, 180, -30, 184, -74], [168, -44, 150, -26, 128, -2]]); L([[140, 26], [150, 46, 140, 62, 118, 62], [92, 60, 80, 62, 72, 74], [66, 100, 66, 130, 64, 150]]); L([[64, 150], [44, 150], [40, 92], [0, 104, -30, 104, -56, 94], [-60, 150], [-82, 150], [-86, 84], [-112, 70, -116, 40, -110, 20]]); });
  // Mains rouges en points
  for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(160,52,24,.7)'; x.beginPath(); x.arc(150 + (i % 7) * 26 + alea(-4, 4), 190 + Math.floor(i / 7) * 26 + alea(-4, 4), alea(8, 11), 0, TAU); x.fill(); }
  x.globalCompositeOperation = 'destination-in'; x.save(); x.scale(1, H / W); const f = x.createRadialGradient(W / 2, W / 2, W * 0.27, W / 2, W / 2, W * 0.5); f.addColorStop(0, '#000'); f.addColorStop(0.65, 'rgba(0,0,0,.8)'); f.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = f; x.fillRect(0, 0, W, W); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
S.chauvet = () => {
  const g = new THREE.PlaneGeometry(6.4, 4.8, 90, 70), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, 0.2 * bruit(x * 0.8, y * 0.8, 13) + 0.05 * bruit(x * 2.6, y * 2.6, 5) + 0.11 * (x * x * 0.5 + y * y * 0.5) - 0.25); } g.computeVertexNormals();
  const G = groupe(maille(g, new THREE.MeshStandardMaterial({ map: paroi(), roughness: 1, transparent: true }), { p: [0, 0.3, -0.6], ombre: false })), s = socle({ r: 2.6, dessus: '#8a6a4a', dessus2: '#74563c', flanc: '#4a3224', relief: 0.09, y: -1.75 }); G.add(s);
  const h = hominine({ h: 1.95, bras: 0.37, crane: 1.05, museau: 0, front: 0.15, peau: '#8a5a3c', poil: '#1a100c', cheveux: 1.5, pose: 'accroupi', habit: '#a06a42' }); h.position.set(1.15, s.h(1.15, 0.7), 0.6); h.rotation.y = 2.5; G.add(h);
  // Crâne d'ours posé sur un bloc
  const b = bati(); b.geo(caillou(0.36, 2), '#b09a78', [-0.2, -1.55, 0.95], undefined, [1.2, 0.75, 1]); G.add(b.fini({ roughness: 1 }));
  const cr = creature([ell([0, 0.1, 0], [0.17, 0.12, 0.12], '#efe4c8'), ell([0.18, 0.06, 0], [0.14, 0.065, 0.07], '#efe4c8', { k: 0.05 }), ell([0.07, 0.11, 0.085], [0.035, 0.03, 0.03], '#2a1c14', { m: 1, creux: 1, k: 0.01 }), ell([0.32, 0.075, 0], [0.03, 0.025, 0.035], '#2a1c14', { creux: 1, k: 0.01 }), cap([0.27, 0.02, 0.04], [0.28, -0.05, 0.04], 0.014, 0.004, '#fff6de', { m: 1 })], { n: 60 }); cr.position.set(-0.2, -1.3, 0.95); cr.rotation.y = -0.7; G.add(cr);
  const feu = [-1.45, 0.75]; for (let i = 0; i < 6; i++) { const r = i / 6 * TAU; G.add(maille(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 8), mat('#3a261a'), { p: [feu[0] + Math.cos(r) * 0.12, -1.62, feu[1] + Math.sin(r) * 0.12], r: [Math.sin(r) * -0.95, 0, Math.cos(r) * 0.95] })); }
  const fl = bouffees(30, new THREE.MeshBasicMaterial({ color: '#fff' }), (o, k, i) => { const a = i * 2.4, r = 0.13 * (1 - k); o.position.set(feu[0] + Math.cos(a) * r, -1.62 + k * 0.72, feu[1] + Math.sin(a) * r); const z = 0.12 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.25)) * (1 - k * 0.7); o.scale.set(z, z * 1.7, z); return k < 0.35 ? '#ffe99a' : k < 0.7 ? '#ffa838' : '#e8501a'; }, { vit: 0.8 });
  const l = new THREE.PointLight('#ffc48c', 17, 11, 1.5), ho = halo('#ff9a3c', 1.9, 0.6); l.position.set(-0.8, -0.5, 1.9); ho.position.set(feu[0], -1.35, feu[1]); G.add(fl, l, ho);
  return { g: G, R: 2.2, cy: -0.05, tangage: 0.02, borne: 0.65, jour: { c: '#ffe4c8', f: 1.4, ciel: '#d8b89c', sol: '#5a3a28', a: 1.25, pos: [2, 3, 5] }, maj: (q) => { fl.userData.maj(q); vivant(h)(q); l.intensity = 17 + 2.6 * Math.sin(q * 10) + 1.7 * Math.sin(q * 16.7); } };
};

S.carnac = () => {
  const s = socle({ dessus: '#7f9448', dessus2: '#a09a55', flanc: '#6a5440', relief: 0.09 }), G = groupe(s), P = [];
  for (let r = 0; r < 7; r++) for (let k = 0; k < 11; k++) { const x = -1.95 + r * 0.65 + alea(-0.07, 0.07), z = 2.0 - k * 0.42 + alea(-0.07, 0.07); if (Math.hypot(x, z) < 2.35 && !(Math.hypot(x - 0.3, z - 1.2) < 0.38)) P.push([x, z, alea(0.24, 0.36) * (1 + 0.55 * k / 10)]); }
  const g = caillou(1, 3, 0.34); G.add(semis(g, mat('#fff', { roughness: 1 }), P.length, (o, i) => { const [x, z, h] = P[i]; o.position.set(x, s.h(x, z) + h * 0.75, z); o.rotation.set(alea(-0.08, 0.08), alea(0, 6), alea(-0.08, 0.08)); o.scale.set(h * 0.5, h * 1.35, h * 0.42); return ['#a8a498', '#bab4a4', '#96938a', '#aaa88e'][i % 4]; }));
  const b = bati(), y = s.h(0.3, 1.2);
  figurine(b, { p: [0.12, y, 1.25], ry: 0.4, h: 0.5, habit: '#b5603c', bas: '#7a5434', bras: 'avant', coiffeC: '#3a2418' }); figurine(b, { p: [0.5, y, 1.38], ry: 2.4, h: 0.47, habit: '#d8b070', robe: true, bas: '#b88a4c', coiffeC: '#5a341c' }); G.add(b.fini());
  const e = herbe(s, 460, ['#94a850', '#b0b060', '#7a9444'], [0.2, 2.42], 0.15), a = arbreRond(1.5, ['#4f7a3c', '#648c46']), a2 = arbreRond(1.2, ['#5a8440', '#6f984c']); a.position.set(-2.0, s.h(-2, -0.9), -0.95); a2.position.set(1.95, s.h(1.95, -0.95), -1.0); G.add(e, a, a2);
  const n = [[-0.8, 1.35, -1.4], [1.2, 1.55, -0.8]].map(([x, yy, z]) => { const q = groupe(bouffees(9, mat('#ffffff', { roughness: 1 }), (o, k, i) => { o.position.set((i - 4) * 0.075, 0.05 * Math.sin(i * 2.3), 0.05 * Math.cos(i * 3.1)); o.scale.setScalar(0.09 + 0.09 * Math.sin((i + 0.7) / 9.4 * Math.PI)); }, { vit: 0 })); q.position.set(x, yy, z); G.add(q); return q; });
  return { g: G, R: 2.55, cy: -0.4, tangage: 0.3, lacet: 0.25, jour: { ...JOUR, c: '#ffe6b8', pos: [-5, 2.6, 2.5], a: 1.4 }, maj: (t) => { e.userData.maj(t); n.forEach((q, i) => { q.position.x = [-0.8, 1.2][i] + 0.35 * Math.sin(t * 0.12 + i); }); } };
};

S.alesia = () => {
  const s = socle({ dessus: '#8a9a4c', dessus2: '#a8a05c', flanc: '#6e5238', relief: 0.07 }), G = groupe(s), b = bati({ toit: 'chaume' }), h = (x, z) => s.h(x, z), y0 = -1.12;
  // L'oppidum
  G.add(maille(new THREE.CylinderGeometry(0.95, 1.4, 0.72, 48, 4), mat('#7f9446', { roughness: 1 }), { p: [0, y0 + 0.34, -0.35], s: [1.05, 1, 0.8] })); const yt = y0 + 0.7;
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; b.boite([0.11, 0.17, 0.07], [Math.cos(a) * 0.96, yt - 0.02, Math.sin(a) * 0.74 - 0.35], i % 2 ? '#8f8470' : '#7a5a3a', [0, -a + Math.PI / 2, 0]); }
  [[-0.5, -0.5, 0.19], [-0.05, -0.75, 0.17], [0.42, -0.62, 0.2], [-0.62, -0.12, 0.15], [0.62, -0.2, 0.17], [-0.2, -0.3, 0.17]].forEach(([x, z, r]) => b.cyl(r, r, 0.17, [x, yt, z], '#d3b183', { n: 20 }).cone(r * 1.4, 0.3, [x, yt + 0.15, z], '#a8853f', { n: 22 }));
  // Double ligne romaine : fossé, palissade, tours
  const ligne = (r, n, H, c) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.93; b.cyl(0.024, 0.024, H, [x, h(x, z) + 0.02, z], c, { n: 5 }).cone(0.024, 0.05, [x, h(x, z) + 0.02 + H, z], c, { n: 5 }); } };
  ligne(1.98, 190, 0.22, '#8f673c'); b.geo(new THREE.TorusGeometry(1.98, 0.07, 6, 90).rotateX(Math.PI / 2), '#7a5a3a', [0, y0 + 0.03, 0], undefined, [1, 0.9, 0.93]).geo(new THREE.TorusGeometry(1.72, 0.06, 6, 90).rotateX(Math.PI / 2), '#4f6a70', [0, y0 + 0.01, 0], undefined, [1, 0.6, 0.93]);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, x = Math.cos(a) * 1.98, z = Math.sin(a) * 1.98 * 0.93, y = h(x, z); b.dans([x, y, z], -a, 1, () => { [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([u, v]) => b.boite([0.03, 0.62, 0.03], [u * 0.1, 0, v * 0.1], '#7a5230')); [0.28, 0.52].forEach((q) => b.boite([0.27, 0.025, 0.27], [0, q, 0], '#a87a48')); b.boite([0.27, 0.09, 0.02], [0, 0.54, 0.125], '#8f673c').boite([0.27, 0.09, 0.02], [0, 0.54, -0.125], '#8f673c').boite([0.02, 0.09, 0.27], [0.125, 0.54, 0], '#8f673c').boite([0.02, 0.09, 0.27], [-0.125, 0.54, 0], '#8f673c'); figurine(b, { p: [0, 0.54, 0], ry: Math.PI, h: 0.24, habit: '#a9adb0', bas: '#b3322a', coiffe: 'casque', coiffeC: '#c9a24a', outil: 'pique' }); }); }
  for (let i = 0; i < 6; i++) { const x = -0.85 + (i % 3) * 0.28, z = 1.12 + Math.floor(i / 3) * 0.27; figurine(b, { p: [x, h(x, z), z], ry: Math.PI / 2, h: 0.38, habit: '#a9adb0', bas: '#b3322a', coiffe: 'casque', coiffeC: '#c9a24a', outil: 'bouclier', outilC: '#b3322a' }); }
  // Vercingétorix à cheval
  const v = groupe(cheval('#e6ddcf', '#a89a88')), k = bati(); k.dans([0.0, 0.68, 0], 0, 0.98, () => { k.barre([0, 0.42, 0.1], [0.14, 0.12, 0.24], 0.06, '#7a5a3a', 8).barre([0, 0.42, -0.1], [0.14, 0.12, -0.24], 0.06, '#7a5a3a', 8).barre([0.14, 0.12, 0.24], [0.02, -0.2, 0.25], 0.045, '#7a5a3a', 8).barre([0.14, 0.12, -0.24], [0.02, -0.2, -0.25], 0.045, '#7a5a3a', 8).cyl(0.13, 0.15, 0.4, [0, 0.38, 0], '#2f6a7a').boule(0.15, [0, 0.78, 0], '#c9a04a', [1, 0.55, 1.1]).boule(0.1, [0.01, 0.98, 0], '#dba47c', [1, 1.12, 0.95]).boule(0.108, [-0.02, 1.02, 0], '#b5702c', [1, 0.95, 1.05]).cyl(0.09, 0.05, 0.2, [-0.06, 0.8, 0], '#b5702c').boite([0.03, 0.025, 0.12], [0.1, 0.94, 0], '#b5702c').barre([0, 0.76, 0.14], [0.26, 0.98, 0.24], 0.045, '#2f6a7a', 8).barre([0.26, 0.98, 0.24], [0.4, 1.55, 0.2], 0.018, '#dfe4e6').barre([0, 0.76, -0.14], [0.25, 0.5, -0.12], 0.045, '#2f6a7a', 8).geo(new THREE.CylinderGeometry(0.2, 0.34, 0.6, 12, 1, true, Math.PI, Math.PI), '#a8322c', [-0.05, 0.5, 0], [0, 0, -0.15]); }); v.add(k.fini()); v.scale.setScalar(0.62); v.position.set(0.72, h(0.72, 1.15), 1.12); v.rotation.y = -0.35; G.add(v, b.fini());
  const e = herbe(s, 160, ['#9aac54', '#b4b064'], [2.12, 2.45], 0.15), f = fumee(0.42, yt + 0.4, -0.62, 1.0, 0.13, '#e8e2d8', 12, 0.35); G.add(e, f);
  return { g: G, R: 2.35, cy: -0.15, tangage: 0.38, jour: JOUR, maj: tout(e, f) };
};

S.pontDuGard = () => {
  const s = socle({ dessus: '#c4b07c', dessus2: '#93a058', flanc: '#8a6a48', relief: 0.1, creux: 0.2 }), G = groupe(s), b = bati({ mur: 'pierre' }), c = '#e0b970', y0 = -1.28, D = 0.36;
  const arcs = (n, L, y, h, l, d, ph, pc) => b.mur(L, h, d, [0, y, -0.1], c, Array.from({ length: n }, (_, i) => [(i + 0.5) / n * L - L / 2, ph < 0 ? 0.001 : 0.02, L / n * pc, h * 0.88 - (ph < 0 ? 0 : 0.02)]));
  arcs(5, 3.1, y0, 0.82, 0, 0.42, -1, 0.8); b.boite([3.2, 0.05, 0.48], [0, y0 + 0.82, -0.1], '#ecca88'); arcs(8, 4.3, y0 + 0.87, 0.78, 0, 0.3, 1, 0.74); b.boite([4.35, 0.045, 0.36], [0, y0 + 1.65, -0.1], '#ecca88'); arcs(24, 4.5, y0 + 1.69, 0.3, 0, 0.2, 1, 0.66); b.boite([4.55, 0.12, 0.24], [0, y0 + 1.99, -0.1], '#ecca88');
  [[-2.0, 1], [2.0, -1]].forEach(([x, k]) => { b.geo(caillou(0.75, 3, 0.35), '#c9b48a', [x + k * -0.1, y0 + 0.2, -0.15], [0, x, 0], [0.75, 0.95, 1.15]); });
  G.add(b.fini({ roughness: 1 }));
  const w = maille(new THREE.PlaneGeometry(1.35, 4.5, 1, 1).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#3f9a98', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.85 }), { p: [0.05, -1.17, 0], ombre: false }); G.add(w);
  const k = bati(); [[-1.4, 1.3, 1], [1.45, 1.15, 0.9], [-1.75, 0.75, 0.75], [1.8, 0.6, 0.8], [-1.0, 1.85, 0.6]].forEach(([x, z, q]) => { const y = s.h(x, z); k.cyl(0.05 * q, 0.035 * q, 0.42 * q, [x, y, z], '#7a6248', { n: 8 }); for (let i = 0; i < 6; i++) k.houppe(0.22 * q, [x + Math.cos(i * 2.4) * 0.17 * q, y + 0.52 * q + 0.07 * Math.sin(i * 1.7), z + Math.sin(i * 2.4) * 0.17 * q], ['#8a9c68', '#a0ae7a', '#7a8c5a'][i % 3], [1, 0.75, 1], 70); });
  figurine(k, { p: [1.0, s.h(1.0, 1.55), 1.55], ry: 1.9, h: 0.36, habit: '#f4ead6', robe: true, bas: '#f4ead6', coiffeC: '#4a2c1a' }); figurine(k, { p: [1.25, s.h(1.25, 1.75), 1.75], ry: 1.6, h: 0.36, habit: '#c9803c', robe: true, bas: '#b56a2c', coiffeC: '#2a1a12' }); G.add(k.fini());
  const e = herbe(s, 220, ['#b0a862', '#94a052', '#c4b878'], [1.0, 2.42], 0.13), f = points(90, () => ({ p: [alea(-0.55, 0.65), -1.14, alea(-2, 2)], c: '#ffffff', s: alea(0.2, 0.6) }), 'p.z = mod(p.z + uT*.35 + 2., 4.) - 2.; al = .5 + .5*sin(uT*4.+aG*50.);'); G.add(e, f);
  return { g: G, R: 2.35, cy: -0.1, tangage: 0.14, lacet: 0.4, jour: { ...JOUR, f: 3.8, c: '#fff0cc' }, maj: tout(e, f) };
};

/* ---------- Royaume ---------- */

S.charlemagne = () => {
  const s = socle({ dessus: '#93a068', dessus2: '#a8a070', flanc: '#6a5440', relief: 0.05 }), G = groupe(s), b = bati({ mur: 'pierre' }), y = -1.1, c = '#dcc8a4', t = '#5f6e72', v = '#3a4246';
  b.dans([0, y, -0.55], 0, 1.12, () => {
    b.cyl(0.98, 0.98, 0.95, [0, 0, 0], c, { n: 16, a: Math.PI / 16 }).cyl(1.02, 0.6, 0.3, [0, 0.95, 0], t, { n: 16, a: Math.PI / 16 }).cyl(0.6, 0.6, 0.7, [0, 1.1, 0], c, { n: 8, a: Math.PI / 8 }); b.cyl(0.66, 0.66, 0.05, [0, 1.78, 0], '#ecdcb8', { n: 8, a: Math.PI / 8 }).cone(0.68, 0.62, [0, 1.82, 0], t, { n: 8, a: Math.PI / 8 }).boule(0.06, [0, 2.46, 0], '#e8b83c').boite([0.03, 0.24, 0.03], [0, 2.48, 0], '#e8b83c').boite([0.15, 0.03, 0.03], [0, 2.6, 0], '#e8b83c');
    for (let i = 0; i < 8; i++) b.dans([0, 1.28, 0], i * Math.PI / 4, 1, () => b.vitre(0, 0, 0.2, 0.42, 'plein', 0.55, '#ecdcb8').vitre(0, 0.02, 0.14, 0.36, 'plein', 0.565, v));
    for (let i = 0; i < 16; i++) b.dans([0, 0, 0], i * Math.PI / 8, 1, () => { if (i !== 0) b.vitre(0, 0.16, 0.13, 0.26, 'plein', 0.955, v).vitre(0, 0.58, 0.13, 0.26, 'plein', 0.955, v); });
    b.boite([0.72, 1.45, 0.4], [0, 0, 1.0], c).toit(0.4, 0.28, 0.78, [0, 1.45, 1.0], t, { r: [0, Math.PI / 2, 0] }).vitre(0, 0, 0.44, 1.15, 'plein', 1.2, '#ecdcb8').vitre(0, 0, 0.34, 1.06, 'plein', 1.212, '#4a3a30').vitre(0, 0, 0.26, 0.5, 'plein', 1.225, '#a07a3a'); [-0.46, 0.46].forEach((x) => b.cyl(0.17, 0.17, 1.5, [x, 0, 1.0], c, { n: 16 }).cone(0.2, 0.32, [x, 1.5, 1.0], t, { n: 16 }));
  });
  // Moines et soldats
  [[-1.25, 1.1, 0.4], [-1.55, 0.7, 0.2], [1.3, 1.05, 2.8], [1.6, 0.65, 3.0]].forEach(([x, z, r], i) => figurine(b, { p: [x, s.h(x, z), z], ry: r, h: 0.52, habit: i < 2 ? '#6a4a34' : '#5f7a94', bas: i < 2 ? '#6a4a34' : '#8a3a2c', robe: i < 2, coiffe: i < 2 ? null : 'casque', coiffeC: i < 2 ? '#8a5a34' : '#a8b0b4', outil: i < 2 ? null : 'pique' })); G.add(b.fini());
  const k = bati(), or = '#f0c040'; figurine(k, { ry: 0, h: 1, habit: '#27407f', bas: '#27407f', robe: true, coiffeC: '#cfc4b4', bras: 'avant', peau: '#e0ae8a' });
  k.boule(0.062, [0.055, 0.9, 0], '#cfc4b4', [0.9, 1.15, 1.1], 12).boite([0.05, 0.03, 0.17], [0.075, 0.985, 0], '#e0ae8a').boule(0.011, [0.094, 0.985, 0.032], '#1a100c', undefined, 8).boule(0.011, [0.094, 0.985, -0.032], '#1a100c', undefined, 8).cyl(0.092, 0.097, 0.05, [0, 1.02, 0], or, { n: 8 }); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; k.boite([0.02, 0.045, 0.045], [Math.cos(q) * 0.092, 1.065, Math.sin(q) * 0.092], or, [0, -q, 0]).boule(0.012, [Math.cos(q) * 0.1, 1.045, Math.sin(q) * 0.1], i % 2 ? '#c02038' : '#2f6ab0', undefined, 8); }
  k.geo(new THREE.CylinderGeometry(0.15, 0.3, 0.8, 20, 1, true, Math.PI, Math.PI), '#a8242c', [-0.03, 0.44, 0]).geo(new THREE.TorusGeometry(0.135, 0.022, 8, 24), or, [0, 0.83, 0], [Math.PI / 2, 0, 0]).geo(new THREE.TorusGeometry(0.168, 0.016, 8, 28), or, [0, 0.04, 0], [Math.PI / 2, 0, 0]).geo(new THREE.TorusGeometry(0.118, 0.018, 8, 24), or, [0, 0.52, 0], [Math.PI / 2, 0, 0]).boule(0.05, [0.35, 0.7, 0.12], or).boite([0.012, 0.075, 0.012], [0.35, 0.74, 0.12], or).boite([0.012, 0.012, 0.05], [0.35, 0.785, 0.12], or).barre([0.33, 0.35, -0.1], [0.33, 1.15, -0.1], 0.012, or, 8).boule(0.032, [0.33, 1.16, -0.1], or);
  const a = poser(k.fini({ side: THREE.DoubleSide, roughness: 0.75 }), s, 0, 1.35, -Math.PI / 2); a.scale.setScalar(1.12); G.add(a);
  const n = points(120, () => ({ p: [alea(-2.4, 2.4), alea(0, 4), alea(-2.2, 2.2)], c: '#ffffff', s: alea(0.3, 0.6) }), 'p.y = mod(p.y - uT*.3, 4.) - 1.1; p.x += sin(uT*.6+aG*40.)*.2; al = .8;', { additif: false }), e = herbe(s, 170, ['#8fa05c', '#a8ac70'], [1.4, 2.42], 0.12); G.add(n, e);
  return { g: G, R: 2.45, cy: 0.1, tangage: 0.15, jour: { ...JOUR, f: 3.2 }, maj: tout(n, e) };
};

// Notre-Dame : façade tournée vers +z. `chantier` : en construction, avec échafaudages et grue.
function notreDame(b, { chantier = false, vitre = '#39434c' } = {}) {
  const c = '#e2d5b8', c2 = '#f0e6cc', p = '#5c6a74';
  const H = chantier ? 1.0 : 1.62, z = 0.95;
  [-0.42, 0.42].forEach((x, i) => { const h = chantier ? (i ? 0.95 : 1.12) : H; b.boite([0.44, h, 0.46], [x, 0, z], c); [-0.2, 0.2].forEach((d) => b.boite([0.08, h, 0.1], [x + d, 0, z + 0.22], c2)); if (!chantier) for (let f = 0; f < 4; f++) b.dans([x, 1.12, z], f * Math.PI / 2, 1, () => [-0.085, 0.085].forEach((d) => b.vitre(d, 0, 0.1, 0.44, 'ogive', 0.225, '#2c333a'))); if (!chantier) b.boite([0.5, 0.045, 0.52], [x, H, z], c2); });
  b.boite([0.44, chantier ? 0.62 : 1.02, 0.42], [0, 0, z], c);
  [-0.42, 0, 0.42].forEach((x, i) => { const l = i === 1 ? 0.27 : 0.23; b.vitre(x, 0, l + 0.07, 0.46, 'ogive', z + 0.232, c2).vitre(x, 0, l, 0.41, 'ogive', z + 0.245, '#8a7a60').vitre(x, 0, l * 0.68, 0.32, 'ogive', z + 0.258, '#7a4a2c'); });
  b.boite([1.3, 0.07, 0.05], [0, 0.5, z + 0.235], c2); for (let i = 0; i < 17; i++) b.boite([0.03, 0.06, 0.03], [-0.6 + i * 0.075, 0.51, z + 0.262], '#a89a7c');
  if (!chantier) { b.geo(new THREE.TorusGeometry(0.17, 0.028, 8, 32), c2, [0, 0.8, z + 0.23]).geo(new THREE.CircleGeometry(0.165, 32), vitre, [0, 0.8, z + 0.225], undefined, 1, true); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.barre([0, 0.8, z + 0.235], [Math.cos(a) * 0.16, 0.8 + Math.sin(a) * 0.16, z + 0.235], 0.006, c2, 4); } [-0.42, 0.42].forEach((x) => [-0.07, 0.07].forEach((d) => b.vitre(x + d, 0.64, 0.1, 0.3, 'ogive', z + 0.232, vitre))); b.boite([1.3, 0.05, 0.07], [0, 1.02, z + 0.23], c2); for (let i = 0; i < 15; i++) b.barre([-0.6 + i * 0.0857, 1.02, z + 0.24], [-0.6 + i * 0.0857, 1.14, z + 0.24], 0.01, c2, 5); b.boite([1.3, 0.035, 0.07], [0, 1.13, z + 0.23], c2); }
  // Nef, transept, chœur
  const hn = chantier ? 0.55 : 0.98, bas = 0.45;
  b.boite([1.15, bas, 1.75], [0, 0, -0.12], c).boite([0.5, hn, 1.75], [0, 0, -0.12], c); if (!chantier) b.toit(1.75, 0.4, 0.56, [0, hn, -0.12], p, { r: [0, Math.PI / 2, 0] });
  const trav = 6; for (let i = 0; i < trav; i++) { const q = 0.55 - i * 0.26; [1, -1].forEach((k) => { b.dans([k * 0.25, chantier ? 0.46 : 0.52, q], k * Math.PI / 2, 1, () => { if (!chantier) b.vitre(0, 0, 0.13, 0.36, 'ogive', 0.003, vitre); }); b.dans([k * 0.575, 0.08, q], k * Math.PI / 2, 1, () => b.vitre(0, 0, 0.13, 0.28, 'ogive', 0.003, vitre)); b.boite([0.09, chantier && i > 2 ? 0.4 : 0.72, 0.07], [k * 0.68, 0, q - 0.13], c2); if (!(chantier && i > 1)) { b.cone(0.05, 0.14, [k * 0.68, 0.72, q - 0.13], c2, { n: 4 }); if (!chantier) { const A = []; for (let j = 0; j <= 5; j++) { const t = j / 5; A.push([k * (0.68 - t * 0.43), 0.6 + 0.3 * Math.sin(t * Math.PI / 2), q - 0.13]); } for (let j = 0; j < 5; j++) b.barre(A[j], A[j + 1], 0.021, c2, 5); } } }); }
  if (!chantier) {
    b.boite([1.35, hn, 0.4], [0, 0, -0.42], c).toit(1.35, 0.4, 0.46, [0, hn, -0.42], p); [1, -1].forEach((k) => b.dans([k * 0.676, 0, -0.42], k * Math.PI / 2, 1, () => b.geo(new THREE.CircleGeometry(0.135, 28), vitre, [0, 0.72, 0.004], undefined, 1, true).geo(new THREE.TorusGeometry(0.14, 0.02, 6, 28), c2, [0, 0.72, 0.006]).vitre(0, 0, 0.18, 0.34, 'ogive', 0.003, '#7a4a2c')));
    b.cyl(0.25, 0.25, hn, [0, 0, -1.0], c, { n: 14 }).cone(0.3, 0.4, [0, hn, -1.0], p, { n: 14 }).cyl(0.56, 0.56, bas, [0, 0, -1.0], c, { n: 18 }).cyl(0.58, 0.3, 0.12, [0, bas, -1.0], p, { n: 18 }); for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) / 7 * Math.PI; b.dans([Math.cos(a) * 0.25, 0.55, -1.0 + Math.sin(a) * 0.25], -a + Math.PI / 2, 1, () => b.vitre(0, 0, 0.1, 0.32, 'ogive', 0.0, vitre)); const A = [Math.cos(a) * 0.66, 0.62, -1.0 + Math.sin(a) * 0.66], Z = [Math.cos(a) * 0.25, 0.86, -1.0 + Math.sin(a) * 0.25]; b.barre(A, Z, 0.02, c2, 5).boite([0.07, 0.68, 0.07], [A[0], 0, A[2]], c2).cone(0.045, 0.13, [A[0], 0.68, A[2]], c2, { n: 4 }); }
    // Flèche
    b.cyl(0.11, 0.09, 0.3, [0, hn + 0.3, -0.42], p, { n: 8 }).cone(0.095, 0.98, [0, hn + 0.58, -0.42], p, { n: 8 }).boule(0.025, [0, hn + 1.57, -0.42], '#e8b83c'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; b.cone(0.03, 0.26, [Math.cos(a) * 0.13, hn + 0.34, -0.42 + Math.sin(a) * 0.13], p, { n: 6 }); }
  } else {
    for (let i = 0; i < 4; i++) { const q = 0.5 - i * 0.42; b.barre([-0.25, hn, q], [0, hn + 0.38, q], 0.022, '#a87a48').barre([0.25, hn, q], [0, hn + 0.38, q], 0.022, '#a87a48').barre([-0.25, hn + 0.02, q], [0.25, hn + 0.02, q], 0.018, '#a87a48'); }
  }
  return b;
}
S.cathedrale = () => {
  const s = socle({ dessus: '#c0ab84', dessus2: '#a8a070', flanc: '#6a5440', relief: 0.05 }), G = groupe(s), b = bati({ mur: 'pierre' }), h = (x, z) => s.h(x, z), y = -1.1, bo = '#a87a48';
  b.dans([-0.15, y, -0.3], 0.35, 1.18, () => {
    notreDame(b, { chantier: true });
    // Échafaudage
    [-0.68, -0.42, -0.16, 0.1, 0.42, 0.68].forEach((x) => b.barre([x, 0, 1.42], [x, 1.35, 1.42], 0.014, bo)); [0.32, 0.64, 0.96, 1.24].forEach((q) => b.barre([-0.72, q, 1.42], [0.72, q, 1.42], 0.012, bo).boite([1.4, 0.018, 0.17], [0, q, 1.33], '#c9995c')); for (let i = 0; i < 4; i++) b.barre([-0.68 + i * 0.3, i * 0.32, 1.43], [-0.42 + i * 0.3, 0.32 + i * 0.32, 1.43], 0.01, bo);
    [[-0.45, 0.65, 0], [0.25, 0.97, 2.5], [0.5, 0.33, 1], [-0.2, 1.25, 4]].forEach(([x, q, r], i) => figurine(b, { p: [x, q + 0.015, 1.34], ry: r, h: 0.22, habit: ['#b5482e', '#4a6a8a', '#c9a04a', '#5a7a4a'][i], bas: '#5a4a3a', bras: 'avant', coiffeC: '#e8dcc0' }));
    // Grue à roue
    b.dans([0.42, 0.95, 0.95], 0, 1, () => { b.boite([0.5, 0.03, 0.5], [0, 0, 0], bo).barre([-0.15, 0, 0], [-0.1, 0.72, 0], 0.025, '#7a5230').barre([-0.1, 0.72, 0], [0.75, 0.95, 0], 0.022, '#7a5230').barre([-0.15, 0.1, 0], [0.3, 0.83, 0], 0.016, '#7a5230').barre([0.75, 0.95, 0], [0.75, -0.25, 0], 0.005, '#3a2a20', 4).boite([0.12, 0.09, 0.1], [0.75, -0.34, 0], '#f0e6cc'); roue(b, 0.2, [-0.05, 0.22, 0.12], bo, 0.035, 10); });
  });
  // Tailleurs de pierre
  [[1.25, 1.2], [1.6, 0.85], [0.95, 1.7]].forEach(([x, z], i) => { b.boite([0.24, 0.17, 0.18], [x, h(x, z), z], '#f0e6cc', [0, i, 0]); figurine(b, { p: [x + 0.23, h(x + 0.2, z), z + 0.06], ry: Math.PI + 0.3, h: 0.42, habit: ['#4a6a8a', '#b5482e', '#7a5a8a'][i], bas: '#5a4a3a', bras: 'avant', outil: 'pic', coiffeC: ['#5a3a22', '#e8dcc0', '#8a5a2c'][i] }); });
  for (let i = 0; i < 9; i++) b.boite([0.2, 0.13, 0.15], [-1.62 + (i % 3) * 0.22 + (i > 5 ? 0.1 : 0), h(-1.4, 1.1) + (i > 5 ? 0.13 : 0), 1.0 + (i > 5 ? 0.08 : Math.floor(i / 3) * 0.19)], '#ece0c4', [0, 0.1 * (i % 3), 0]);
  figurine(b, { p: [-0.55, h(-0.55, 1.95), 1.92], ry: 1.2, h: 0.44, habit: '#7a2c4a', bas: '#7a2c4a', robe: true, coiffeC: '#e8dcc0', bras: 'leve' }); G.add(b.fini());
  const e = herbe(s, 120, ['#9aa45c', '#b4ac74'], [1.9, 2.42], 0.12); G.add(e);
  return { g: G, R: 2.35, cy: 0.05, tangage: 0.22, jour: JOUR, maj: e.userData.maj };
};

S.jeanne = () => {
  const s = socle({ dessus: '#7f9a48', dessus2: '#98a454', flanc: '#6e5238', relief: 0.09 }), G = groupe(s), b = bati({ mur: 'pierre' }), h = (x, z) => s.h(x, z), y = -1.12, c = '#c9b894';
  // Remparts d'Orléans
  b.boite([3.1, 0.62, 0.22], [0, y, -1.4], c).creneaux(3.1, 0.22, [0, y + 0.62, -1.4], c, 0.07, 0.17); [-1.55, -0.55, 0.55, 1.55].forEach((x, i) => { b.cyl(0.29, 0.29, 0.92, [x, y, -1.35], c, { n: 22 }).cyl(0.33, 0.33, 0.07, [x, y + 0.92, -1.35], '#dccca8', { n: 22 }).couronne(0.29, [x, y + 0.99, -1.35], '#dccca8', 11, 0.06); if (i % 3 === 0) b.cone(0.31, 0.5, [x, y + 0.99, -1.35], '#5a6878', { n: 22 }); b.boite([0.04, 0.17, 0.03], [x, y + 0.5, -1.06], '#3a3a3a'); });
  b.boite([0.52, 0.8, 0.3], [0, y, -1.38], '#d3c39c').vitre(0, y, 0.32, 0.52, 'ogive', -1.225, '#5a3a24'); for (let i = 0; i < 4; i++) b.barre([-0.12 + i * 0.08, y, -1.2], [-0.12 + i * 0.08, y + 0.46, -1.2], 0.008, '#2a2420', 4);
  // Soldats
  [[-1.55, 0.5], [-1.15, 1.1], [-1.8, 1.05], [-0.95, 1.7]].forEach(([x, z], i) => figurine(b, { p: [x, h(x, z), z], ry: -0.1, h: 0.62, habit: ['#27508f', '#a8adb2', '#27508f', '#8a3a30'][i], bas: '#6a7278', coiffe: 'casque', coiffeC: '#b0b8bc', outil: 'pique' })); G.add(b.fini());
  const J = groupe(cheval('#f0ebe2', '#d8d0c0', { cabre: true })), k = bati(), a = '#c4ccd2', a2 = '#dde3e8';
  k.boite([0.55, 0.05, 0.46], [-0.05, 1.08, 0], '#27508f').boite([0.5, 0.32, 0.02], [-0.05, 0.78, 0.235], '#27508f').boite([0.5, 0.32, 0.02], [-0.05, 0.78, -0.235], '#27508f'); for (let i = 0; i < 6; i++) [0.248, -0.248].forEach((z) => k.boule(0.022, [-0.22 + (i % 3) * 0.17, 0.86 + Math.floor(i / 3) * 0.13, z], '#f0c840', [1, 1.5, 0.4], 8));
  k.dans([-0.03, 0.72, 0], 0, 1, () => { [1, -1].forEach((q) => { k.barre([0, 0.42, q * 0.1], [0.17, 0.2, q * 0.25], 0.065, a, 10).barre([0.17, 0.2, q * 0.25], [0.1, -0.16, q * 0.26], 0.05, a, 10).boule(0.062, [0.17, 0.2, q * 0.25], a2, undefined, 10).boite([0.17, 0.05, 0.07], [0.14, -0.22, q * 0.26], a); }); k.cyl(0.12, 0.15, 0.36, [0, 0.4, 0], a2).boule(0.155, [0, 0.76, 0], a2, [1, 0.6, 1.1]).cyl(0.17, 0.13, 0.12, [0, 0.36, 0], a).boule(0.08, [0, 0.79, 0.16], a).boule(0.08, [0, 0.79, -0.16], a).cyl(0.05, 0.05, 0.08, [0, 0.85, 0], '#e6b490').boule(0.092, [0.012, 1.0, 0], '#e6b490', [1, 1.12, 0.95]).boule(0.1, [-0.016, 1.03, 0], '#5a3420', [1, 0.96, 1.06]).cyl(0.105, 0.09, 0.07, [-0.02, 0.93, 0], '#5a3420').boule(0.011, [0.1, 1.01, 0.034], '#1a100c', undefined, 8).boule(0.011, [0.1, 1.01, -0.034], '#1a100c', undefined, 8); k.barre([0, 0.78, 0.17], [0.12, 0.72, 0.36], 0.05, a, 9).barre([0.12, 0.72, 0.36], [0.27, 0.92, 0.36], 0.042, a, 9).boule(0.045, [0.27, 0.92, 0.36], a2, undefined, 9).barre([0, 0.78, -0.17], [0.1, 0.56, -0.26], 0.05, a, 9).barre([0.1, 0.56, -0.26], [0.3, 0.56, -0.1], 0.042, a, 9); });
  J.add(k.fini({ roughness: 0.35, metalness: 0.3 }));
  const f = drapeau(['#f8f4ea'], { l: 1.15, h: 0.52, mat: 2.0, dessin: (x) => { x.fillStyle = '#d8a838'; for (let i = 0; i < 12; i++) { const u = 22 + (i % 4) * 46 + (Math.floor(i / 4) % 2) * 20, v = 26 + Math.floor(i / 4) * 38; x.beginPath(); x.ellipse(u, v, 3.5, 11, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(u - 7, v + 1, 3, 8, -0.6, 0, TAU); x.fill(); x.beginPath(); x.ellipse(u + 7, v + 1, 3, 8, 0.6, 0, TAU); x.fill(); x.fillRect(u - 9, v + 4, 18, 3); } } }); f.position.set(0.24, 0.92, 0.36); f.rotation.y = Math.PI; f.rotation.z = -0.12; J.add(f);
  J.position.set(0.15, h(0.4, 0.55), 0.6); J.rotation.set(0, -0.35, 0); const I = groupe(J); G.add(I); J.scale.setScalar(1.02);
  const e = herbe(s, 380, ['#93aa4e', '#aeb45c', '#7c9444'], [0.2, 2.42], 0.17); G.add(e);
  return { g: G, R: 2.35, cy: 0.2, tangage: 0.13, jour: JOUR, maj: (t) => { e.userData.maj(t); f.userData.maj(t); J.rotation.z = 0.06 + 0.03 * Math.sin(t * 1.4); } };
};

S.chambord = () => {
  const s = socle({ dessus: '#86a050', dessus2: '#98ac58', flanc: '#6e5238', relief: 0.03 }), G = groupe(s), b = bati({ mur: 'pierre' }), y = -1.08, c = '#efe6d2', c2 = '#faf4e6', t = '#56646f', v = '#434e58';
  const w = maille(new THREE.RingGeometry(1.72, 2.12, 80).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#5f9aa8', roughness: 0.08, clearcoat: 1 }), { p: [0, y + 0.03, 0], ombre: false }); G.add(w);
  const tour = (x, z, r, h, cone = 0.62) => { b.cyl(r, r, h, [x, y, z], c, { n: 24 }); [0.33, 0.66, 1].forEach((k) => b.cyl(r + 0.02, r + 0.02, 0.028, [x, y + h * k - 0.02, z], c2, { n: 24 })); for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) b.dans([x, y + h * (0.08 + j * 0.33), z], i * TAU / 10, 1, () => b.vitre(0, 0, r * 0.26, h * 0.18, 'droit', r - 0.006, v)); b.cyl(r * 0.8, r * 0.8, 0.1, [x, y + h, z], c, { n: 20 }).cone(r * 0.98, cone, [x, y + h + 0.1, z], t, { n: 24 }).cyl(r * 0.13, r * 0.13, 0.12, [x, y + h + cone + 0.03, z], c2, { n: 8 }).cone(r * 0.17, 0.14, [x, y + h + cone + 0.15, z], t, { n: 8 }); };
  // Façade basse et ailes
  b.boite([3.2, 0.44, 0.24], [0, y, -0.85], c).boite([3.2, 0.3, 0.2], [0, y, 0.95], c); [-1, 1].forEach((k) => b.boite([0.2, 0.3, 1.8], [k * 1.55, y, 0.05], c)); [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.95], [1.5, 0.95]].forEach(([x, z], i) => tour(x, z, 0.26, i < 2 ? 0.6 : 0.38, i < 2 ? 0.46 : 0.22));
  b.vitre(0, y, 0.2, 0.25, 'plein', 1.05, '#5a4030').boite([0.3, 0.42, 0.26], [0, y, 0.95], c2);
  // Donjon
  const D = 1.25, H = 0.92, z0 = -0.4; b.boite([D, H, D], [0, y, z0], c); [0.33, 0.66, 1].forEach((k) => b.boite([D + 0.04, 0.028, D + 0.04], [0, y + H * k - 0.02, z0], c2)); for (let f = 0; f < 4; f++) b.dans([0, y, z0], f * Math.PI / 2, 1, () => { for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) b.vitre(-0.36 + i * 0.12, H * (0.08 + j * 0.33), 0.065, H * 0.19, 'droit', D / 2 - 0.004, v); });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([i, j]) => tour(i * D / 2, z0 + j * D / 2, 0.3, H, 0.72));
  b.toit(D * 0.8, 0.42, D * 0.42, [0, y + H, z0 + 0.3], t, { croupe: 0.2 }).toit(D * 0.8, 0.42, D * 0.42, [0, y + H, z0 - 0.3], t, { croupe: 0.2 }).toit(D * 0.8, 0.42, D * 0.42, [0, y + H, z0], t, { croupe: 0.2, r: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.2 + 0.32 * ((i * 0.618) % 1), x = Math.cos(a) * r * 1.1, z = z0 + Math.sin(a) * r, h = 0.45 + 0.24 * ((i * 0.37) % 1); b.boite([0.06, h, 0.05], [x, y + H + 0.1, z], c2).boite([0.08, 0.025, 0.07], [x, y + H + 0.1 + h, z], t); if (i % 3 === 0) b.cone(0.045, 0.16, [x, y + H + 0.12 + h, z], t, { n: 6 }); }
  // Lanterne au-dessus de l'escalier
  b.cyl(0.17, 0.17, 0.4, [0, y + H + 0.35, z0], c2, { n: 8 }); for (let i = 0; i < 8; i++) b.dans([0, y + H + 0.42, z0], i * Math.PI / 4, 1, () => b.vitre(0, 0, 0.07, 0.28, 'plein', 0.158, v)); b.cyl(0.2, 0.2, 0.03, [0, y + H + 0.74, z0], c2, { n: 8 }).cyl(0.11, 0.1, 0.24, [0, y + H + 0.77, z0], c2, { n: 8 }).boule(0.11, [0, y + H + 1.02, z0], c2, [1, 0.8, 1]).cyl(0.045, 0.045, 0.14, [0, y + H + 1.08, z0], c2, { n: 8 }).cone(0.06, 0.16, [0, y + H + 1.22, z0], '#e8b83c', { n: 6 });
  // Pont, cavaliers
  b.boite([0.3, 0.05, 0.62], [0, y + 0.02, 1.88], '#d8ccb0'); G.add(b.fini()); const ch = cheval('#7a4a2c'); ch.scale.setScalar(0.2); ch.position.set(0.02, y + 0.075, 1.78); ch.rotation.y = Math.PI / 2; const k = bati(); k.boule(0.2, [0, 1.35, 0], '#a8242c', [0.8, 1.3, 1]).boule(0.12, [0.02, 1.72, 0], '#e6b490').cyl(0.17, 0.17, 0.04, [0.02, 1.8, 0], '#1c1a1c').barre([0, 1.15, 0.15], [0.1, 0.75, 0.25], 0.07, '#e8d8a8').barre([0, 1.15, -0.15], [0.1, 0.75, -0.25], 0.07, '#e8d8a8'); ch.add(k.fini()); G.add(ch);
  const q = bati(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + 0.12; if (Math.abs(Math.sin(a) - 1) < 0.08) continue; const r = 2.3; buisson(q, Math.cos(a) * r, y, Math.sin(a) * r, 0.1 + 0.03 * (i % 3), ['#4f8040', '#6a944a', '#5a8a44'][i % 3]); } G.add(q.fini());
  return { g: G, R: 2.35, cy: 0.0, tangage: 0.27, lacet: 0.35, jour: { ...JOUR, f: 3.3 } };
};

S.versailles = () => {
  const s = socle({ dessus: '#d8c79c', dessus2: '#cdbb8e', flanc: '#7a6248', relief: 0.02 }), G = groupe(s), b = bati({ mur: 'pierre' }), y = -1.08, c = '#eadbb4', v = '#46525c', or = '#e8b83c';
  // Façade sur jardin
  const L = 3.5; b.boite([L, 0.26, 0.4], [0, y, -1.35], '#d8c69c').boite([L, 0.42, 0.38], [0, y + 0.26, -1.35], c).boite([L, 0.15, 0.36], [0, y + 0.68, -1.35], c).boite([1.35, 0.85, 0.5], [0, y, -1.3], c); [0.25, 0.67, 0.83].forEach((q) => b.boite([L + 0.02, 0.022, 0.43], [0, y + q, -1.35], '#f8eed2').boite([1.38, 0.022, 0.53], [0, y + q, -1.3], '#f8eed2'));
  for (let i = 0; i < 27; i++) { const x = -1.65 + i * 0.127, z = Math.abs(x) < 0.67 ? -1.05 : -1.16; b.vitre(x, y + 0.03, 0.065, 0.19, 'plein', z, v).vitre(x, y + 0.31, 0.068, 0.31, 'plein', z, v).vitre(x, y + 0.72, 0.05, 0.08, 'droit', z, v); if (Math.abs(x) < 0.7) b.barre([x + 0.063, y + 0.27, z + 0.02], [x + 0.063, y + 0.66, z + 0.02], 0.013, '#f8eed2', 7); if (i % 2) b.cyl(0.02, 0.014, 0.08, [x, y + 0.85, z - 0.03], '#f8eed2', { n: 7 }).boule(0.018, [x, y + 0.94, z - 0.03], or, undefined, 7); }
  // Allées et parterres
  const vert = '#5f8f3e', buis = '#3f7034'; [-1, 1].forEach((k) => { b.boite([0.95, 0.03, 1.15], [k * 1.05, y + 0.0, -0.05], vert).boite([0.7, 0.032, 0.85], [k * 1.05, y + 0.005, -0.05], '#dccb9c').boite([0.46, 0.036, 0.6], [k * 1.05, y + 0.007, -0.05], vert); [[-0.44, -0.54], [0.44, -0.54], [-0.44, 0.54], [0.44, 0.54], [0, 0]].forEach(([i, j]) => b.cone(0.085, 0.42, [k * 1.05 + i, y + 0.03, -0.05 + j], buis, { n: 14 })); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; b.boule(0.028, [k * 1.05 + Math.cos(a) * 0.29, y + 0.05, -0.05 + Math.sin(a) * 0.37], ['#e8506a', '#f4d050', '#f4f0e8', '#9a5ac0'][i % 4], undefined, 7); } for (let i = 0; i < 7; i++) { const z = -0.75 + i * 0.36; b.boite([0.17, 0.38, 0.33], [k * 1.95, y, z], buis); } });
  // Bassin et statue dorée
  b.cyl(0.62, 0.62, 0.09, [0, y, 1.1], '#efe4c8', { n: 48 }).cyl(0.34, 0.3, 0.13, [0, y + 0.06, 1.1], '#efe4c8', { n: 32 }).cyl(0.17, 0.14, 0.2, [0, y + 0.16, 1.1], '#efe4c8', { n: 24 }); G.add(maille(new THREE.CircleGeometry(0.57, 48).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#5fb0c0', roughness: 0.06, clearcoat: 1 }), { p: [0, y + 0.075, 1.1], ombre: false }));
  figurine(b, { p: [0, y + 0.34, 1.1], ry: -Math.PI / 2, h: 0.36, habit: or, bas: or, peau: or, coiffeC: or, robe: true, bras: 'leve' }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.boule(0.04, [Math.cos(a) * 0.37, y + 0.12, 1.1 + Math.sin(a) * 0.37], or, [1.3, 0.8, 1], 9); }
  // Le roi et la cour
  figurine(b, { p: [-0.35, y + 0.01, 1.95], ry: -Math.PI / 2, h: 0.42, habit: '#27408f', bas: '#f0e8d8', coiffe: 'chapeau', coiffeC: '#a8242c' }); b.geo(new THREE.CylinderGeometry(0.05, 0.12, 0.3, 14, 1, true, Math.PI, Math.PI), '#27408f', [-0.35, y + 0.2, 1.93], [0, Math.PI / 2, 0]); [['#c05a7a', 0.05, 2.0], ['#e8c860', 0.38, 1.9], ['#5a9a8a', -0.8, 1.85], ['#a87ac0', 0.75, 1.7]].forEach(([q, x, z], i) => figurine(b, { p: [x, y + 0.01, z], ry: -Math.PI / 2 + 0.3 * i, h: 0.36, habit: q, bas: q, robe: true, coiffeC: ['#e8e0d0', '#5a3a24'][i % 2] }));
  G.add(b.fini());
  const jet = points(700, () => ({ p: [0, 0, 0], c: '#f4fcff', s: alea(0.3, 0.8) }), `float k = fract(aG*17.3 + uT*.55); float n = floor(aG*8.99); float a = n*.785 + aG*.9; float c = step(n, .5); float R = mix(.5, .05, c), H = mix(.5, 1.05, c); vec2 d = vec2(cos(n*.785), sin(n*.785)); p = vec3(d.x*mix(.36,.0,c), ${(y + 0.12).toFixed(2)} + mix(0.,.58,c), 1.1 + d.y*mix(.36,.0,c)); p.x += -d.x*(1.-c)*k*.28 + (fract(aG*91.)-.5)*.07*(1.+k) + c*cos(aG*300.)*k*.12; p.z += -d.y*(1.-c)*k*.28 + (fract(aG*57.)-.5)*.07*(1.+k) + c*sin(aG*300.)*k*.12; p.y += H*4.*k*(1.-k)*.8; al = .75*(1.-k*.5);`); G.add(jet);
  const so = halo('#ffe08a', 1.7, 0.35); so.position.set(0, 1.1, -1.6); G.add(so);
  return { g: G, R: 2.35, cy: -0.25, tangage: 0.33, jour: { ...JOUR, c: '#ffecc0', f: 3.4 }, maj: jet.userData.maj };
};

/* ---------- Révolutions ---------- */

S.bastille = () => {
  const s = socle({ dessus: '#b0a084', dessus2: '#9c8c72', flanc: '#6a5642', relief: 0.04 }), G = groupe(s), b = bati({ mur: 'pierre' }), h = (x, z) => s.h(x, z), y = -1.1, c = '#a89a84', c2 = '#bcae96';
  const X = [-1.2, -0.42, 0.42, 1.2], H = 1.25; b.boite([2.4, H - 0.05, 0.95], [0, y, -0.75], c); X.forEach((x) => [-0.32, -1.2].forEach((z) => { b.cyl(0.33, 0.3, H, [x, y, z], c, { n: 24 }).cyl(0.35, 0.35, 0.08, [x, y + H, z], c2, { n: 24 }).couronne(0.31, [x, y + H + 0.08, z], c2, 12, 0.06); [0.35, 0.7, 1.0].forEach((q) => b.boite([0.045, 0.14, 0.03], [x, y + q, z + 0.315], '#2c2824')); }));
  b.creneaux(2.4, 0.95, [0, y + H - 0.05, -0.75], c2, 0.07, 0.17); b.boite([0.4, 0.55, 0.12], [0, y, -0.24], c2).vitre(0, y, 0.27, 0.45, 'plein', -0.175, '#3a2a1e').boite([0.28, 0.035, 0.62], [0, y + 0.02, 0.13], '#7a5634'); [-0.13, 0.13].forEach((x) => b.barre([x, y + 0.45, -0.16], [x, y + 0.05, 0.42], 0.007, '#2a2420', 4));
  canon(b, [-0.55, h(-0.55, 1.05), 1.05], Math.PI / 2 + 0.15, 0.95); canon(b, [0.75, h(0.75, 1.15), 1.12], Math.PI / 2 - 0.2, 0.95);
  const C = ['#27508f', '#b3322a', '#e8dcc0', '#6a5a44', '#7a3a4a', '#4a6a5a']; for (let i = 0; i < 22; i++) { const x = -1.85 + (i % 11) * 0.37 + alea(-0.07, 0.07), z = 1.45 + Math.floor(i / 11) * 0.38 + alea(-0.1, 0.1) - 0.13 * Math.abs(x); if (Math.hypot(x, z) > 2.32) continue; figurine(b, { p: [x, h(x, z), z], ry: Math.PI / 2 + alea(-0.35, 0.35), h: 0.42, habit: C[i % 6], bas: ['#d8ccb0', '#5a4a3a', '#8a7a64'][i % 3], robe: i % 5 === 3, coiffe: i % 3 === 0 ? 'bonnet' : i % 3 === 1 ? 'chapeau' : null, coiffeC: i % 3 === 0 ? '#d0282c' : '#2c2420', outil: ['pique', 'fusil', null, 'pique'][i % 4], bras: i % 4 === 2 ? 'leve' : 'long' }); }
  G.add(b.fini({ roughness: 0.95 }));
  const f = drapeau(FR, { l: 0.72, h: 0.46, mat: 1.35 }); f.position.set(0.12, h(0.12, 1.65), 1.6); G.add(f);
  const q = [fumee(-1.2, 0.25, -0.4, 1.35, 0.3, '#8a8078', 16, 0.5), fumee(0.9, 0.25, -0.9, 1.5, 0.34, '#a0968a', 16, 0.6), fumee(-0.55, -0.7, 0.7, 0.5, 0.18, '#f0eadc', 10, -0.1, 0.13), fumee(0.7, -0.7, 0.75, 0.5, 0.18, '#f0eadc', 10, 0.1, 0.12)]; G.add(...q);
  return { g: G, R: 2.35, cy: 0.05, tangage: 0.21, lacet: 0.15, jour: { ...JOUR, c: '#ffe2b8', f: 3.3 }, maj: tout(f, ...q) };
};

S.arc = () => {
  const s = socle({ dessus: '#c4b89c', dessus2: '#b8ab8e', flanc: '#6e5c48', relief: 0.02 }), G = groupe(s), b = bati({ mur: 'pierre' }), y = -1.08, c = '#e6d8b8', c2 = '#f4ead0', o = '#8a7c62';
  b.geo(new THREE.CylinderGeometry(1.75, 1.75, 0.03, 60), '#d8ccb0', [0, y + 0.005, 0]); for (let i = 0; i < 12; i++) b.geo(new THREE.BoxGeometry(0.42, 0.012, 1.0), '#a8a08e', [Math.sin(i / 12 * TAU) * 1.95, y + 0.012, Math.cos(i / 12 * TAU) * 1.95], [0, i / 12 * TAU, 0]);
  b.dans([0, y + 0.02, 0], 0, 1.02, () => {
    const W = 2.0, D = 0.98, H = 1.72; b.mur(W, H, D * 0.36, [0, 0, D * 0.32], c, [[0, 0.001, 0.66, 1.3]]).mur(W, H, D * 0.36, [0, 0, -D * 0.32], c, [[0, 0.001, 0.66, 1.3]]); [-1, 1].forEach((k) => b.mur(D, H, 0.12, [k * (W / 2 - 0.05), 0, 0], c, [[0, 0.001, 0.38, 0.86]], [0, Math.PI / 2, 0]).mur(D * 0.32, H, 0.1, [k * 0.38, 0, 0], c, [[0, 0.001, 0.3, 0.86]], [0, Math.PI / 2, 0])); b.boite([W, 0.4, D * 0.4], [0, H - 0.4, 0], c);
    b.boite([W + 0.05, 0.13, D + 0.05], [0, H - 0.4, 0], c2).boite([W + 0.13, 0.05, D + 0.13], [0, H - 0.27, 0], c2).boite([W, 0.24, D], [0, H - 0.02, 0], c).boite([W + 0.09, 0.05, D + 0.09], [0, H + 0.21, 0], c2).boite([W + 0.04, 0.06, D + 0.04], [0, H - 0.75, 0], c2);
    for (let i = 0; i < 34; i++) { const x = -0.98 + i * 0.0594; [1, -1].forEach((k) => figurine(b, { p: [x, H - 0.385, k * (D / 2 + 0.028)], ry: k > 0 ? 0 : Math.PI, h: 0.095, habit: o, bas: o, peau: c2, coiffeC: o })); } for (let i = 0; i < 14; i++) [1, -1].forEach((k) => b.geo(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16), c2, [-0.91 + i * 0.14, H + 0.1, k * (D / 2 + 0.005)], [Math.PI / 2, 0, 0]));
    // Hauts-reliefs et bas-reliefs
    [-1, 1].forEach((k) => [1, -1].forEach((q) => { const x = k * 0.66, z = q * (D / 2); b.boite([0.44, 0.14, 0.1], [x, 0, z], c2).boite([0.4, 0.2, 0.03], [x, H - 0.66, z], c2); for (let i = 0; i < 5; i++) figurine(b, { p: [x - 0.14 + i * 0.07, 0.14 + (i % 2) * 0.05, z + q * 0.03], ry: -q * Math.PI / 2 + (i - 2) * 0.3, h: 0.32, habit: ['#cdbd98', '#d8caa8'][i % 2], bas: '#c4b48e', peau: '#d8caa8', coiffeC: '#c4b48e', coiffe: i % 2 ? 'casque' : null, outil: i === 2 ? 'pique' : null, outilC: '#c4b48e', bras: i % 2 ? 'leve' : 'avant' }); figurine(b, { p: [x, 0.52, z + q * 0.05], ry: -q * Math.PI / 2, h: 0.3, habit: '#e0d2ae', bas: '#d0c09a', robe: true, peau: '#e0d2ae', coiffeC: '#cdbd98', bras: 'leve' }); b.geo(new THREE.SphereGeometry(0.2, 12, 6, 0, Math.PI, 0.6, 0.9), '#d8caa8', [x, 0.78, z + q * 0.01], [0, q > 0 ? 0 : Math.PI, 0], [1.1, 0.8, 0.22]); }));
    b.geo(new THREE.TorusGeometry(0.345, 0.03, 6, 24, Math.PI), c2, [0, 0.97, D / 2 + 0.01]).geo(new THREE.TorusGeometry(0.345, 0.03, 6, 24, Math.PI), c2, [0, 0.97, -D / 2 - 0.01]);
  });
  // La Grande Armée défile
  for (let i = 0; i < 12; i++) { const x = -0.21 + (i % 3) * 0.21, z = 0.75 + Math.floor(i / 3) * 0.3; figurine(b, { p: [x, y + 0.02, z], ry: -Math.PI / 2, h: 0.36, habit: '#27408f', bas: '#f0ead8', coiffe: 'bonnet', coiffeC: '#221c1a', outil: 'fusil' }); } G.add(b.fini({ roughness: 0.9 }));
  const N = groupe(cheval('#efe8dc', '#cfc6b6')), k = bati(); k.boite([0.5, 0.06, 0.45], [-0.03, 1.08, 0], '#a8242c').dans([-0.03, 0.72, 0], 0, 1, () => { [1, -1].forEach((q) => k.barre([0, 0.42, q * 0.1], [0.17, 0.2, q * 0.25], 0.065, '#f0ead8', 9).barre([0.17, 0.2, q * 0.25], [0.08, -0.14, q * 0.26], 0.055, '#1c1a1c', 9).barre([0, 0.76, q * 0.15], [q > 0 ? 0.24 : 0.1, q > 0 ? 0.6 : 0.58, q * 0.2], 0.05, '#4a5a54', 9)); k.cyl(0.17, 0.14, 0.42, [0, 0.38, 0], '#4a5a54').boule(0.15, [0, 0.78, 0], '#4a5a54', [1, 0.55, 1.1]).boite([0.03, 0.3, 0.13], [0.14, 0.45, 0], '#f4eee0').boule(0.095, [0.012, 0.99, 0], '#e6b898', [1, 1.1, 0.95]).boule(0.098, [-0.02, 1.01, 0], '#3a2618', [1, 0.9, 1]).geo(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 18, 1, false, 0, Math.PI), '#1c1a1c', [0, 1.05, 0], [0, Math.PI / 2, Math.PI / 2]); }); N.add(k.fini()); N.scale.setScalar(0.46); N.position.set(1.15, y + 0.01, 1.2); N.rotation.y = -2.2; G.add(N);
  const D = [-1.35, 1.75].map((x, i) => { const f = drapeau(FR, { l: 0.42, h: 0.3, mat: 1.15, r: 0.01 }); f.position.set(x, y, i ? 0.35 : 1.0); G.add(f); return f; });
  return { g: G, R: 2.35, cy: -0.05, tangage: 0.18, lacet: 0.42, jour: { ...JOUR, f: 3.2 }, maj: tout(...D) };
};

S.abolition = () => {
  // Une chaîne rompue, posée sur une île volcanique, face à la mer.
  const s = socle({ r: 2.1, dessus: '#d8bb84', dessus2: '#8a9a4c', flanc: '#4a3c38', relief: 0.1 }), G = groupe(s), h = (x, z) => s.h(x, z), w = maille(new THREE.RingGeometry(1.3, 2.5, 90).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#2f9aa0', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.88 }), { p: [0, -1.12, 0], ombre: false }); G.add(w);
  G.add(maille(caillou(0.95, 4, 0.3), mat('#6a625c', { roughness: 1 }), { p: [0, -1.02, 0], s: [1.15, 0.62, 0.95] }));
  const fer = mat('#54585c', { roughness: 0.42, metalness: 0.55 }), maillon = (p, r, t = 1) => { const q = new THREE.Path(); q.absarc(0, 0.12, 0.12, 0, Math.PI, false); q.absarc(0, -0.12, 0.12, Math.PI, TAU, false); const P = q.getPoints(14).map((v) => new THREE.Vector3(v.x, v.y, 0)); return maille(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(t < 1 ? P.slice(0, Math.floor(P.length * t)) : P, t >= 1), 50, 0.042, 10, t >= 1), fer, { p, r }); };
  // Deux chaînes qui se dressent et s'ouvrent
  const bras = [-1, 1].map((k) => { const g = groupe(); for (let i = 0; i < 6; i++) { const a = i * 0.13; g.add(maillon([k * (0.1 + i * i * 0.035), i * 0.36, 0], [0, i % 2 ? Math.PI / 2 : 0, -k * a], i === 5 ? 0.72 : 1)); } const m = maille(new THREE.TorusGeometry(0.2, 0.055, 12, 36, TAU * 0.86), fer, { p: [k * 0.02, -0.42, 0.05], r: [0.3, 0, 1] }); g.add(m); g.position.set(k * 0.42, -0.22, 0.05); G.add(g); return g; });
  const ec = Array.from({ length: 9 }, (_, i) => { const m = maille(new THREE.CapsuleGeometry(0.035, 0.09, 4, 10), fer); G.add(m); return { m, a: i * 0.7, r: 0.25 + 0.07 * (i % 4), y: 1.45 + 0.12 * (i % 5) }; });
  // Canne à sucre et palmiers
  const cb = bati(); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, r = alea(1.25, 1.75); const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 0.9) continue; const H = alea(0.45, 0.8); cb.barre([x, h(x, z), z], [x + alea(-0.08, 0.08), h(x, z) + H, z], 0.02, ['#a8b04c', '#c4b858'][i % 2]); for (let j = 0; j < 4; j++) { const f = j * 1.6 + i; cb.barre([x, h(x, z) + H * 0.9, z], [x + Math.cos(f) * 0.22, h(x, z) + H * 1.12, z + Math.sin(f) * 0.22], 0.01, '#6f9a3c', 4); } }
  [[-1.45, 0.3, 1.7], [1.5, 0.05, 1.5]].forEach(([x, z, H]) => { let p = [x, h(x, z) - 0.05, z]; for (let i = 1; i <= 6; i++) { const q = [x + Math.sign(x) * 0.02 * i * i * 0.35, h(x, z) + H * i / 6, z]; cb.barre(p, q, 0.055 - i * 0.004, '#8a6a48', 8); p = q; } for (let j = 0; j < 9; j++) { const f = j / 9 * TAU; let o = p; for (let i = 1; i <= 5; i++) { const t = i / 5, q = [p[0] + Math.cos(f) * 0.62 * t, p[1] + 0.2 * Math.sin(t * 2.6) - 0.28 * t * t, p[2] + Math.sin(f) * 0.62 * t]; const A = new THREE.Vector3(...o), Z = new THREE.Vector3(...q), d = Z.clone().sub(A), an = Math.atan2(d.x, d.z), pt = -Math.asin(d.y / d.length()); cb.geo(new THREE.BoxGeometry(0.15 * (1.15 - t * 0.8), 0.012, d.length() * 1.1), ['#4f8a3c', '#639c46'][j % 2], A.add(Z).multiplyScalar(0.5).toArray(), new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(pt, an, 0, 'YXZ'))).toArray().slice(0, 3)); o = q; } } }); G.add(cb.fini());
  const so = halo('#ffe0a0', 5.2, 0.8); so.position.set(0, 0.9, -1.9); G.add(so); const l = new THREE.PointLight('#ffd890', 6, 6, 1.4); l.position.set(0, 1.4, 0.9); G.add(l);
  const oi = [0, 1, 2, 3, 4].map(() => { const o = maille(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [0.17, 0.08], [0.12, 0], [0, -0.03], [-0.12, 0], [-0.17, 0.08]].map((q) => new THREE.Vector2(...q)))), mat('#ffffff', { side: THREE.DoubleSide }), { ombre: false }); G.add(o); return o; });
  return { g: G, R: 2.35, cy: 0.2, tangage: 0.12, jour: { c: '#ffe8c4', f: 3, ciel: '#fff4e0', sol: '#7a6a5a', a: 1.5, pos: [-3, 4, 4.5] }, maj: (t) => { bras.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * (0.03 * Math.sin(t * 0.9)); }); ec.forEach((e, i) => { const a = e.a + t * 0.25; e.m.position.set(Math.cos(a) * e.r, e.y + 0.06 * Math.sin(t + i), Math.sin(a) * e.r); e.m.rotation.set(t * 0.4 + i, i, t * 0.3); }); oi.forEach((o, i) => { const a = t * 0.28 + i * 0.42; o.position.set(Math.cos(a) * (1.3 + 0.12 * i), 1.75 + 0.14 * i + 0.08 * Math.sin(t + i), Math.sin(a) * 1.1); o.rotation.y = -a; o.scale.y = 0.7 + 0.9 * Math.sin(t * 5 + i * 2); }); } };
};

S.eiffel = () => {
  const s = socle({ dessus: '#7fa050', dessus2: '#8fae5a', flanc: '#6e5a42', relief: 0.02 }), G = groupe(s), b = bati(), y = -1.08, c = '#9a6238', c2 = '#b87a48';
  // Profil : demi-largeur de la tour selon la hauteur (0 à 1)
  const L = (k) => 0.62 * Math.exp(-3.35 * k) + 0.028, H = 3.35, P = (k, i, j, e = 1) => [i * L(k) * e, y + 0.06 + k * H, j * L(k) * e], ep = (k) => Math.max(0.0, 0.2 * (1 - k / 0.34)), n = 26;
  for (const i of [-1, 1]) for (const j of [-1, 1]) for (let q = 0; q < n; q++) {
    const a = q / n * 0.97, z = (q + 1) / n * 0.97, r = 0.014 - 0.009 * a; b.barre(P(a, i, j), P(z, i, j), r, c, 4);
    if (a < 0.33) { const d1 = ep(a), d2 = ep(z), A = P(a, i, j), Z = P(z, i, j); const A1 = [A[0] - i * d1, A[1], A[2]], Z1 = [Z[0] - i * d2, Z[1], Z[2]], A2 = [A[0], A[1], A[2] - j * d1], Z2 = [Z[0], Z[1], Z[2] - j * d2], A3 = [A1[0], A[1], A2[2]], Z3 = [Z1[0], Z[1], Z2[2]]; [[A1, Z1], [A2, Z2], [A3, Z3]].forEach(([u, v]) => b.barre(u, v, r * 0.9, c, 4)); [[A, Z1], [A1, Z], [A, Z2], [A2, Z], [A1, Z3], [A2, Z3]].forEach(([u, v]) => b.barre(u, v, 0.005, c2, 3)); }
  }
  for (let q = 9; q < n; q++) { const a = q / n * 0.97, z = (q + 1) / n * 0.97; [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]].forEach(([u, v]) => b.barre(P(a, ...u), P(z, ...v), 0.005, c2, 3).barre(P(a, ...v), P(z, ...u), 0.005, c2, 3).barre(P(z, ...u), P(z, ...v), 0.005, c, 3)); }
  // Plateformes, arcs, sommet
  const et = (k, m, h) => { const l = L(k) * 2 * m; b.boite([l, h, l], [0, y + 0.06 + k * H, 0], c).boite([l * 1.05, 0.02, l * 1.05], [0, y + 0.06 + k * H + h, 0], c2); }; et(0.175, 1.12, 0.07); et(0.35, 1.18, 0.05); et(0.9, 1.7, 0.05); b.cyl(0.05, 0.05, 0.08, [0, y + 0.06 + 0.92 * H, 0], c, { n: 10 }).boule(0.045, [0, y + 0.06 + 0.95 * H, 0], c).cyl(0.009, 0.005, 0.24, [0, y + 0.06 + 0.95 * H, 0], c, { n: 6 });
  for (let f = 0; f < 4; f++) b.dans([0, y + 0.06, 0], f * Math.PI / 2, 1, () => { const Z = 0.46; [0.37, 0.41].forEach((r) => { for (let i = 0; i < 16; i++) { const a = Math.PI * (0.04 + i / 16 * 0.92), z = Math.PI * (0.04 + (i + 1) / 16 * 0.92); b.barre([Math.cos(a) * r, Math.sin(a) * r * 1.15 + 0.08, Z + 0.1 * (1 - Math.sin(a))], [Math.cos(z) * r, Math.sin(z) * r * 1.15 + 0.08, Z + 0.1 * (1 - Math.sin(z))], 0.008, c2, 4); } }); });
  for (const i of [-1, 1]) for (const j of [-1, 1]) b.boite([0.34, 0.09, 0.34], [i * 0.55, y - 0.01, j * 0.55], '#d8ccb0');
  // Jardins et visiteurs
  b.boite([0.55, 0.02, 4.1], [0, y + 0.005, 0], '#dccca4').boite([4.1, 0.02, 0.3], [0, y + 0.004, 0], '#dccca4'); [-1, 1].forEach((k) => { for (let i = 0; i < 7; i++) { const z = -1.75 + i * 0.58, x = k * (0.95 + 0.5 * (i % 2)); if (Math.hypot(x, z) > 2.2 || (Math.abs(z) < 0.75 && Math.abs(x) < 0.9)) continue; b.cyl(0.025, 0.02, 0.22, [x, y, z], '#6a4a30', { n: 6 }); buisson(b, x, y + 0.12, z, 0.17, ['#4f8a40', '#6aa04c'][i % 2]); } });
  for (let i = 0; i < 20; i++) { const z = alea(0.75, 2.1), x = alea(-0.24, 0.24) + (i % 4 === 0 ? alea(-1, 1) : 0); if (Math.hypot(x, z) > 2.25) continue; figurine(b, { p: [x, y + 0.02, z], ry: alea(0, 6), h: 0.19, habit: ['#2c2c3a', '#8a2c3a', '#e8dcc8', '#3a5a7a', '#c98a5a'][i % 5], bas: ['#2c2c3a', '#e0d0b8'][i % 2], robe: i % 2 === 1, coiffe: 'chapeau', coiffeC: i % 2 ? '#d8b88a' : '#1c1a1c' }); }
  G.add(b.fini({ roughness: 0.6 }));
  // Montgolfière et feux de fête
  const m = groupe(maille(sph(0.24, 28, 20), new THREE.MeshStandardMaterial({ map: toile(2, 1, (x, W, Q) => { for (let i = 0; i < 12; i++) { x.fillStyle = ['#d3242f', '#f6f0dc', '#27408f'][i % 3]; x.fillRect(i * W / 12, 0, W / 12 + 1, Q); } x.fillStyle = '#e8b83c'; x.fillRect(0, Q * 0.45, W, Q * 0.07); }, 128), roughness: 0.7 }), { s: [1, 1.15, 1] })), mb = bati(); mb.boite([0.1, 0.07, 0.1], [0, -0.47, 0], '#a8783c'); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([i, j]) => mb.barre([i * 0.045, -0.41, j * 0.045], [i * 0.13, -0.2, j * 0.13], 0.004, '#5a4030', 4)); m.add(mb.fini()); G.add(m);
  const D = [-1, 1].map((k) => { const f = drapeau(FR, { l: 0.34, h: 0.22, mat: 0.75, r: 0.009 }); f.position.set(k * 0.4, y, 1.75); G.add(f); return f; });
  return { g: G, R: 2.5, cy: 0.35, tangage: 0.1, lacet: 0.5, jour: { ...JOUR, c: '#ffe6c0', f: 3.4 }, maj: (t) => { m.position.set(-1.35 + 0.1 * Math.sin(t * 0.3), 1.35 + 0.1 * Math.sin(t * 0.7), -0.3); m.rotation.y = t * 0.15; D.forEach((f) => f.userData.maj(t)); } };
};

/* ---------- Depuis 1914 ---------- */

S.verdun = () => {
  const s = socle({ dessus: '#7f9850', dessus2: '#8fa45a', flanc: '#5a4a3a', relief: 0.05 }), G = groupe(s), b = bati({ mur: 'pierre' }), h = (x, z) => s.h(x, z), y = -1.08, c = '#d8d0be', v = '#3f4648';
  // Ossuaire de Douaumont
  b.dans([0, y, -1.15], 0, 1, () => { b.boite([3.2, 0.3, 0.42], [0, 0, 0], c).geo(new THREE.CylinderGeometry(0.21, 0.21, 3.2, 24, 1, false, 0, Math.PI), c, [0, 0.3, 0], [0, Math.PI / 2, Math.PI / 2]); [-1.6, 1.6].forEach((x) => b.boule(0.21, [x, 0.3, 0], c, undefined, 18).cyl(0.21, 0.21, 0.3, [x, 0, 0], c, { n: 22 })); for (let i = 0; i < 18; i++) { const x = -1.5 + i * 0.176; if (Math.abs(x) > 0.25) b.vitre(x, 0.08, 0.085, 0.24, 'plein', 0.205, v); }
    b.boite([0.52, 0.62, 0.55], [0, 0, 0.02], c).vitre(0, 0, 0.2, 0.36, 'plein', 0.296, '#4a3a2c').cyl(0.23, 0.2, 0.75, [0, 0.55, 0], c, { n: 8, a: Math.PI / 8 }).cyl(0.2, 0.17, 0.45, [0, 1.3, 0], c, { n: 8, a: Math.PI / 8 }).cone(0.18, 0.42, [0, 1.75, 0], '#c4bcaa', { n: 8, a: Math.PI / 8 }); for (let f = 0; f < 4; f++) b.dans([0, 0, 0], f * Math.PI / 2, 1, () => b.boite([0.05, 0.62, 0.02], [0, 0.72, 0.205], '#f4eedf').boite([0.19, 0.05, 0.02], [0, 1.12, 0.205], '#f4eedf').vitre(0, 1.36, 0.1, 0.28, 'plein', 0.17, '#f8e8b0')); });
  // Les tombes
  const C = []; for (let r = 0; r < 9; r++) for (let k = -10; k <= 10; k++) { const x = k * 0.21, z = -0.55 + r * 0.32; if (Math.hypot(x, z) < 2.2 && Math.abs(x) > 0.16) C.push([x, z]); }
  const cr = bati(); cr.boite([0.034, 0.24, 0.026], [0, 0, 0], '#ffffff').boite([0.14, 0.034, 0.026], [0, 0.145, 0], '#ffffff'); const g = cr.fini(); G.add(semis(g.geometry, g.material, C.length, (o, i) => { const [x, z] = C[i]; o.position.set(x, h(x, z) - 0.01, z); return '#f6f1e6'; }));
  const rosier = maille(sph(1, 8, 6), mat('#fff')); G.add(semis(rosier.geometry, rosier.material, C.length, (o, i) => { const [x, z] = C[i]; o.position.set(x + 0.03, h(x, z) + 0.015, z + 0.045); o.scale.set(0.035, 0.026, 0.026); return i % 3 ? '#b02430' : '#4f7a3c'; }));
  b.boite([0.24, 0.02, 2.85], [0, y + 0.0, 0.6], '#cfc4a8'); [-2.15, 2.15].forEach((x) => [-0.6, 0.05, 0.6].forEach((z) => { if (Math.hypot(x, z) < 2.32) sapin(b, x, h(x, z), z, 0.6, '#3f6048'); })); G.add(b.fini({ roughness: 0.95 }));
  const f = drapeau(FR, { l: 0.44, h: 0.3, mat: 1.35 }); f.position.set(0, y, 1.85); G.add(f);
  const br = points(60, () => ({ p: [alea(-2.5, 2.5), alea(-1, 0.1), alea(-2, 2.2)], c: '#ffffff', s: alea(2, 5) }), 'p.x += sin(uT*.1+aG*40.)*.6; al = .05;', { additif: false }); G.add(br);
  return { g: G, R: 2.35, cy: -0.1, tangage: 0.3, lacet: 0.2, jour: { ...GRIS, f: 2.7, c: '#ffecd2' }, maj: tout(f, br) };
};

S.debarquement = () => {
  const s = socle({ dessus: '#dcc690', dessus2: '#cdb57e', flanc: '#8a7050', relief: 0.05 }), G = groupe(s), b = bati(), h = (x, z) => s.h(x, z);
  const mer = maille(new THREE.CircleGeometry(2.5, 80, Math.PI * 0.62, Math.PI * 0.76).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#5f8a94', roughness: 0.18, clearcoat: 0.9 }), { p: [0, -1.02, 0], ombre: false }); mer.rotation.y = 0; G.add(mer);
  // Falaise et bunker à droite
  G.add(maille(caillou(0.95, 4, 0.3), mat('#c9ba94', { roughness: 1 }), { p: [1.75, -0.95, -0.55], s: [0.62, 0.78, 1.25] })); b.dans([1.6, -0.36, -0.5], 0.1, 1, () => b.boite([0.55, 0.3, 0.75], [0, 0, 0], '#9a978c').boite([0.68, 0.09, 0.9], [-0.03, 0.29, 0], '#a8a598').boite([0.04, 0.07, 0.5], [-0.275, 0.15, 0], '#1c1c1c').geo(new THREE.CylinderGeometry(0.02, 0.025, 0.4, 8), '#3a3c3a', [-0.42, 0.19, 0], [0, 0, Math.PI / 2])); for (let i = 0; i < 26; i++) b.boule(alea(0.05, 0.1), [1.75 + alea(-0.3, 0.35), -0.32 + alea(-0.05, 0.05), alea(-1.3, 0.3)], ['#7f9450', '#94a45c'][i % 2], [1, 0.6, 1], 8);
  // Péniches de débarquement
  const peniche = (x, z, r, k = 1) => b.dans([x, -1.06, z], r, k, () => { const c = '#6a7674'; b.boite([1.25, 0.08, 0.5], [0, 0, 0], c).boite([1.25, 0.3, 0.05], [0, 0.05, 0.25], c).boite([1.25, 0.3, 0.05], [0, 0.05, -0.25], c).boite([0.05, 0.32, 0.5], [-0.62, 0.05, 0], c).boite([0.3, 0.3, 0.3], [-0.42, 0.06, 0.06], '#5a6664').geo(new THREE.BoxGeometry(0.5, 0.035, 0.46), '#7a8684', [0.84, 0.02, 0], [0, 0, -0.17]); for (let i = 0; i < 4; i++) figurine(b, { p: [-0.1 + (i >> 1) * 0.3, 0.08, i % 2 ? 0.1 : -0.1], ry: 0, h: 0.4, habit: '#6f6c48', bas: '#5c5a3c', coiffe: 'casque', coiffeC: '#4c5232', outil: 'fusil' }); });
  peniche(-1.3, 0.35, 0, 1.05); peniche(-1.55, -0.85, 0.12, 0.8); peniche(-1.0, 1.55, -0.12, 0.78);
  [[-0.1, 0.25], [0.2, 0.65], [0.35, 0.05], [0.65, 0.4], [0.1, -0.75], [0.5, -0.5], [0.15, 1.45], [0.6, 1.2], [0.95, 0.85]].forEach(([x, z], i) => figurine(b, { p: [x, h(x, z) - 0.02, z], ry: alea(-0.25, 0.25), h: 0.44, habit: ['#6f6c48', '#7a7450'][i % 2], bas: '#5c5a3c', coiffe: 'casque', coiffeC: '#4c5232', outil: 'fusil', penche: -0.16 }));
  // Hérissons tchèques
  [[-0.25, 1.05, 0.3], [0.0, -0.3, 1], [-0.45, -1.4, 2], [0.75, 1.75, 0.6], [0.95, -1.1, 1.4], [-0.35, 1.95, 1]].forEach(([x, z, r]) => { const y = h(x, z) + 0.12, e = 0.21; [[1, 1, 0], [-1, 1, 0.8], [0, 1, -1]].forEach(([i, , k]) => { const a = r + (i || 0) + k; b.barre([x - Math.cos(a) * e, y - 0.13, z - Math.sin(a) * e], [x + Math.cos(a) * e, y + 0.19, z + Math.sin(a) * e], 0.022, '#6a4a3c', 4); }); });
  // Navires au loin
  [[-2.0, -1.2, 0.5], [-0.75, -2.1, 0.6]].forEach(([x, z, k]) => b.dans([x, -1.05, z], 0.35, k, () => b.boite([1.1, 0.16, 0.24], [0, 0, 0], '#7f8b90').boite([0.4, 0.16, 0.18], [-0.05, 0.16, 0], '#8f9ba0').boite([0.15, 0.16, 0.13], [0, 0.32, 0], '#8f9ba0').cyl(0.05, 0.05, 0.16, [-0.2, 0.3, 0], '#5f6b70').barre([0.05, 0.45, 0], [0.05, 0.85, 0], 0.01, '#5f6b70').barre([0.3, 0.24, 0], [0.55, 0.28, 0], 0.016, '#5f6b70')));
  G.add(b.fini());
  // Ballons de barrage et écume
  const bl = [[-1.4, 1.35, -1.0], [0.1, 1.7, -1.4]].map((p) => { const m = maille(sculpter([ell([0, 0, 0], [0.34, 0.14, 0.14], '#b8c0c4'), ell([-0.3, 0.1, 0], [0.12, 0.13, 0.025], '#a0a8ac', { k: 0.03 }), ell([-0.3, -0.06, 0.09], [0.12, 0.03, 0.09], '#a0a8ac', { m: 1, k: 0.03 })], { n: 60 }), mat('#fff', { vertexColors: true, roughness: 0.6 }), { p }); const f = maille(new THREE.CylinderGeometry(0.003, 0.003, p[1] + 1, 4), mat('#5a5a58'), { p: [0, -(p[1] + 1) / 2 - 0.1, 0], ombre: false }); m.add(f); G.add(m); return m; });
  const ec = points(240, () => { const z = alea(-1.9, 1.9); return { p: [-0.62 + 0.1 * Math.sin(z * 3), -1.0, z], c: '#ffffff', s: alea(0.5, 1.2) }; }, 'p.x += .09*sin(uT*.9 + p.z*2.) + (aG-.5)*.14; al = .75;', { additif: false }), f = [fumee(1.45, 0.0, -0.5, 1.2, 0.22, '#8a847a', 14, -0.6), fumee(0.9, -1.0, 1.35, 0.6, 0.2, '#b8a888', 10, 0.2, 0.1)]; G.add(ec, ...f);
  return { g: G, R: 2.35, cy: -0.1, tangage: 0.27, lacet: -0.1, jour: { ...GRIS, f: 2.9 }, maj: (t) => { tout(ec, ...f)(t); bl.forEach((m, i) => { m.position.y = [1.35, 1.7][i] + 0.05 * Math.sin(t * 0.8 + i); m.rotation.y = 0.2 * Math.sin(t * 0.3 + i); }); } };
};

S.tgv = () => {
  const s = socle({ dessus: '#93aa50', dessus2: '#c4b45c', flanc: '#6e5238', relief: 0.09 }), G = groupe(s), b = bati(), h = (x, z) => s.h(x, z), y = -0.98, Z = 0.35;
  b.boite([4.72, 0.16, 0.62], [0, y - 0.16, Z], '#a89c88'); for (let i = 0; i < 44; i++) b.boite([0.045, 0.03, 0.42], [-2.3 + i * 0.107, y, Z], '#c4bcac'); [-0.12, 0.12].forEach((d) => b.boite([4.72, 0.03, 0.022], [0, y + 0.03, Z + d], '#8a9298'));
  // Caténaire
  [-1.9, -0.65, 0.6, 1.85].forEach((x) => b.boite([0.04, 1.15, 0.05], [x, y - 0.1, Z - 0.36], '#8f979a').barre([x, y + 0.98, Z - 0.36], [x, y + 0.92, Z + 0.04], 0.012, '#8f979a').barre([x, y + 0.78, Z - 0.36], [x, y + 0.9, Z - 0.02], 0.008, '#8f979a')); b.barre([-2.3, y + 0.86, Z], [2.3, y + 0.86, Z], 0.005, '#4a4a48', 4).barre([-2.3, y + 0.95, Z], [2.3, y + 0.95, Z], 0.005, '#4a4a48', 4);
  // Village et champs
  b.dans([-0.75, h(-0.75, -1.35), -1.35], 0.2, 1, () => { b.boite([0.34, 0.3, 0.55], [0, 0, 0], '#e8d8b4').toit(0.55, 0.22, 0.4, [0, 0.3, 0], '#a8553c', { r: [0, Math.PI / 2, 0] }).boite([0.22, 0.6, 0.22], [0, 0, 0.36], '#e8d8b4').cone(0.17, 0.42, [0, 0.6, 0.36], '#5a6470', { n: 4, a: Math.PI / 4 }); [[-0.55, 0.1], [0.5, 0.25], [0.55, -0.25], [-0.5, -0.35], [1.0, 0.05]].forEach(([x, z], i) => b.boite([0.32, 0.2, 0.26], [x, 0, z], ['#f0e4c8', '#e0caa0'][i % 2]).toit(0.34, 0.14, 0.3, [x, 0.2, z], ['#b5603f', '#a04c34'][i % 2])); });
  for (let i = 0; i < 9; i++) b.boite([1.05, 0.05, 0.075], [1.25, h(1.25, -1.0) - 0.0, -0.75 - i * 0.12], i % 2 ? '#d8c050' : '#a8b04c', [0, 0.15, 0]); G.add(b.fini());
  // Rame orange
  const T = groupe(), or = '#e8641e', gr = '#5a5f66', bl = '#f2ede0', nez = (() => { const E = [[0, 0.36, 0.05, 0.42], [0.22, 0.35, 0.05, 0.42], [0.42, 0.33, 0.05, 0.37], [0.6, 0.3, 0.06, 0.29], [0.76, 0.24, 0.07, 0.21], [0.84, 0.15, 0.09, 0.16]], P = [], I = [], C = [], c = new THREE.Color(), n = 28; E.forEach(([x, l, b0, t]) => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, ca = Math.cos(a), sa = Math.sin(a), q = 0.5, X = Math.sign(ca) * Math.abs(ca) ** q * l / 2, Y = b0 + (t - b0) * (0.5 + 0.5 * Math.sign(sa) * Math.abs(sa) ** q); P.push(x, Y, X); const k = (Y - b0) / (t - b0); c.set(x > 0.38 && x < 0.65 && k > 0.62 ? '#1c2228' : k < 0.2 ? gr : k > 0.42 && k < 0.66 ? gr : or); C.push(c.r, c.g, c.b); } }); for (let e = 0; e < E.length - 1; e++) for (let i = 0; i < n; i++) { const a = e * (n + 1) + i, d = a + n + 1; I.push(a, a + 1, d, a + 1, d + 1, d); } const o = P.length / 3; P.push(0.86, 0.125, 0); c.set(gr); C.push(c.r, c.g, c.b); const k0 = (E.length - 1) * (n + 1); for (let i = 0; i < n; i++) I.push(k0 + i, k0 + i + 1, o); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  const k = bati(), voit = (x, l, mot) => { k.boite([l, 0.36, 0.35], [x, 0.055, 0], or).boite([l, 0.05, 0.355], [x, 0.05, 0], gr).boite([l, 0.095, 0.356], [x, 0.215, 0], gr).boite([l, 0.02, 0.357], [x, 0.31, 0], bl).geo(new THREE.CylinderGeometry(0.176, 0.176, l, 18, 1, false, 0, Math.PI), or, [x, 0.41, 0], [0, Math.PI / 2, Math.PI / 2], [0.25, 1, 1]); if (!mot) for (let i = 0; i < Math.floor(l / 0.105); i++) k.boite([0.068, 0.065, 0.362], [x - l / 2 + 0.07 + i * 0.105, 0.23, 0], '#1c2228'); [-l / 2 + 0.13, l / 2 - 0.13].forEach((d) => k.boite([0.22, 0.05, 0.28], [x + d, 0.01, 0], '#2a2c2e')); };
  voit(-0.32, 0.62, true); [-1.06, -1.86, -2.66].forEach((x) => voit(x, 0.76)); k.barre([-0.4, 0.46, 0], [-0.25, 0.62, 0], 0.009, '#3a3a3a').barre([-0.25, 0.62, 0], [-0.4, 0.78, 0], 0.009, '#3a3a3a').boite([0.03, 0.012, 0.22], [-0.4, 0.78, 0], '#3a3a3a');
  T.add(maille(nez, mat('#fff', { vertexColors: true, roughness: 0.4, side: THREE.DoubleSide }), { p: [-0.01, 0, 0] }), k.fini({ roughness: 0.42 })); [0.1, -0.1].forEach((z) => T.add(maille(sph(0.02, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff4c0' }), { p: [0.82, 0.15, z], ombre: false }))); T.position.set(1.1, y + 0.05, Z); G.add(T);
  const e = herbe(s, 300, ['#a0b454', '#d0c060', '#8ca048'], [0.8, 2.42], 0.13), v = points(200, () => ({ p: [alea(-2.4, 2.4), alea(-0.95, 0.0), alea(0.05, 0.75)], c: '#ffffff', s: alea(0.2, 0.5) }), 'p.x = mod(p.x - uT*4. + 2.4, 4.8) - 2.4; al = .5;'); G.add(e, v);
  [[-1.75, -0.65, 1.0], [2.0, -0.3, 0.9], [-1.95, 1.0, 0.8], [1.6, 1.4, 0.85]].forEach(([x, z, H]) => { const a = arbreRond(H, ['#5c8a3a', '#73a04a']); a.position.set(x, h(x, z), z); G.add(a); });
  return { g: G, R: 2.35, cy: -0.2, tangage: 0.2, lacet: 0.45, jour: JOUR, maj: (t) => { tout(e, v)(t); T.position.x = 1.08 + 0.02 * Math.sin(t * 2.3); T.position.y = y + 0.05 + 0.003 * Math.sin(t * 21); } };
};

S.notreDame = () => {
  const s = socle({ dessus: '#8f8a80', dessus2: '#7f7a72', flanc: '#4a4440', relief: 0.02 }), G = groupe(s), b = bati({ mur: 'pierre' }), y = -1.06;
  b.dans([0, y, -0.1], 0.0, 1.18, () => notreDame(b, { vitre: '#ffc861' })); for (let i = 0; i < 30; i++) { const a = alea(0.35, 2.8), r = alea(1.75, 2.25), x = Math.cos(a) * r, z = Math.sin(a) * r; figurine(b, { p: [x, y - 0.02, z], ry: a + Math.PI, h: 0.26, habit: ['#27408f', '#a8322c', '#3a5a4a', '#5a4a6a', '#c9a45a'][i % 5], bas: ['#2c2c34', '#4a4038'][i % 2], coiffeC: ['#3a2618', '#8a5a2c', '#1c1614'][i % 3], bras: i % 5 === 0 ? 'leve' : 'long' }); }
  [[-1.85, -0.3], [-1.75, -1.1], [1.85, -0.3], [1.75, -1.1]].forEach(([x, z]) => { b.cyl(0.03, 0.025, 0.28, [x, y, z], '#4a3a2c', { n: 7 }); buisson(b, x, y + 0.16, z, 0.22, '#3f6a4a'); }); G.add(b.fini({ roughness: 0.85 }));
  // La lumière chaude des projecteurs sur la pierre
  const L = [[-1.5, 0.0, 2.3, 9], [1.5, 0.0, 2.3, 9], [1.9, 0.2, -0.6, 7], [-1.9, 0.2, -0.6, 7]].map(([x, q, z, f]) => { const l = new THREE.PointLight('#ffd08a', f, 6, 1.5); l.position.set(x, q, z); G.add(l); return l; });
  const h = halo('#ffc870', 4.6, 0.28); h.position.set(0, 0.2, -0.8); G.add(h, etoiles(420));
  // Le coq doré, au bout de la flèche
  const or = halo('#ffe9a0', 0.55, 0.9); or.position.set(0, y + 1.18 * 2.57, -0.1 - 0.42 * 1.18); G.add(or);
  return { g: G, R: 2.45, cy: 0.15, tangage: 0.16, lacet: 0.5, jour: { c: '#a8c0f0', f: 1.0, ciel: '#8aa4d8', sol: '#6a5a4a', a: 1.25, pos: [-4, 6, -1] }, maj: (t) => { or.force.value = 0.8 + 0.25 * Math.sin(t * 2.2); L.forEach((l, i) => { l.intensity = [9, 9, 7, 7][i] * (1 + 0.03 * Math.sin(t * 1.5 + i)); }); } };
};
