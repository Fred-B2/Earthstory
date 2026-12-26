// Scènes de l'histoire de la Belgique.
import S, { arc3, sph, lueur, disque, tout, eau, herbe, pierres, arbreRond, fumee, poser, vivant } from './scenes.js';
import { THREE, TAU, lisse, alea, bruit, mat, maille, rider, onduler, creature, socle, semis, caillou, bouffees, points, etoiles, halo, groupe, tube, feuille, sculpter, cap, ell } from './kit.js';
import { hominine, promener, regard } from './humains.js';
import { pelage, touffe } from './pelage.js';
import { squelette } from './os.js';
import { bati, drapeau, BE, figurine, sapin, buisson, pignon, cheval, toile, roue, canon, foule, aller, passage, avancer, salves, recul } from './batir.js';
import CARTE from './belgique-carte.js';

const JOUR = { c: '#fff4dc', f: 3.5, ciel: '#ffffff', sol: '#a09070', a: 1.7, pos: [3.5, 5, 4] };
const GRIS = { c: '#fff2e0', f: 2.6, ciel: '#e6edf2', sol: '#80786c', a: 1.8, pos: [-3, 5, 4] };

S.spy = () => {
  const s = socle({ dessus: '#dfe3da', dessus2: '#b3b28c', flanc: '#7a7264', relief: 0.12 }), G = groupe(s);
  // Falaise calcaire et entrée de la grotte
  const roc = sculpter([ell([0, 0.5, 0], [1.75, 1.25, 0.75], '#a8a194', { k: 0.2 }), ell([-1.0, 0.95, -0.1], [0.75, 0.95, 0.6], '#b5ad9c', { k: 0.2 }), ell([0.95, 1.05, -0.1], [0.8, 0.8, 0.6], '#9c968a', { k: 0.2 }), ell([0.1, 1.5, -0.15], [1.1, 0.5, 0.6], '#b0a998', { k: 0.2 }), ell([0.05, 0.2, 0.62], [0.62, 0.72, 0.75], '#3a332c', { creux: 1, k: 0.08 })], { n: 120, motif: (c, x, y, z) => { const k = 1 + 0.28 * bruit(x * 2.2, y * 7, z * 2.2) + 0.15 * bruit(x * 9, y * 9, z * 9); return c.map((v) => v * k); } });
  G.add(maille(roc, mat('#fff', { vertexColors: true, roughness: 1 }), { p: [-0.35, -1.2, -1.15] }));
  const P = { jambe: 0.45, bras: 0.38, crane: 1.1, front: 0.95, museau: 0.32, peau: '#c99a7a', poil: '#7a3f22', cheveux: 1.2, large: 1.22, habit: '#6b4a34', fourrure: true };
  const a = poser(hominine({ ...P, h: 1.55, barbe: true, main: 'lance' }), s, 0.55, 0.75, -0.35), f = poser(hominine({ ...P, h: 1.45, poil: '#4a2c1c', cheveux: 1.6, habit: '#8a6a48', pose: 'accroupi' }), s, -0.95, 0.55, 0.1);
  const L = a.mains[1]; a.prendre(1, maille(new THREE.CylinderGeometry(0.008, 0.01, 1.15, 8), mat('#7a5a3a'), { p: [L[0], 0.62, L[2]], r: [0, 0, -0.06] })); G.add(a, f);
  // Mammouth laineux
  const c = '#5f3d28', m = creature([ell([0, 1.15, 0], [0.8, 0.55, 0.42], c), ell([0.42, 1.45, 0], [0.42, 0.42, 0.36], c, { k: 0.15 }), ell([0.95, 1.55, 0], [0.32, 0.4, 0.28], c, { k: 0.12 }), ell([0.92, 1.92, 0], [0.18, 0.16, 0.17], c, { k: 0.1 }), cap([1.2, 1.4, 0], [1.38, 0.75, 0], 0.15, 0.09, c, { k: 0.08 }), cap([1.38, 0.75, 0], [1.3, 0.3, 0], 0.09, 0.055, c, { k: 0.05 }), ...arc3([[1.08, 1.24, 0.14], [1.3, 0.86, 0.27], [1.6, 0.76, 0.34], [1.87, 0.96, 0.27], [1.92, 1.25, 0.12]], 0.056, 0.014, '#efe2c4', { m: 1 }, 16), ell([0.85, 1.55, 0.3], [0.13, 0.17, 0.05], '#4a2e1e', { m: 1, k: 0.03 }), ell([1.15, 1.6, 0.2], [0.025, 0.025, 0.02], '#0a0605', { m: 1, k: 0.005 }), ...[[0.5, 0.24], [-0.5, 0.24]].map(([x, z]) => cap([x, 0.95, z], [x, 0.08, z], 0.2, 0.15, c, { m: 1, k: 0.08 })), ell([0, 0.8, 0], [0.75, 0.25, 0.38], '#4a2e1e', { k: 0.1 }), cap([-0.75, 1.2, 0], [-0.85, 0.75, 0], 0.05, 0.03, c)], { n: 130, rug: 1, motif: (q, x, y, z) => { const k = 1 + 0.35 * bruit(x * 28, y * 5, z * 28); return q.map((v) => v * k); }, s: 0.62 });
  const PM = [['av', 0.5], ['ar', -0.5]].flatMap(([n, x]) => [1, -1].map((g) => [n + g, [[x, 0.95, 0.24 * g], [x + 0.03, 0.5, 0.24 * g], [x, 0.14, 0.24 * g], [x + 0.1, 0.05, 0.24 * g]], g])), TR = [[1.18, 1.42, 0], [1.29, 1.08, 0], [1.38, 0.75, 0], [1.34, 0.52, 0]];
  const M = squelette(m, [{ nom: 'corps', p: [0, 1.15, 0], b: [0.35, 1.3, 0], r: 0.42 }, { nom: 'tete', de: 'corps', p: [0.72, 1.5, 0], b: [0.98, 1.7, 0], r: 0.3 }, ...[1, -1].map((g) => ({ nom: `defense${g}`, de: 'tete', p: [1.2, 1.0, 0.22 * g], b: [1.85, 0.95, 0.28 * g], r: 0.1, cote: g })), ...TR.map((p, i) => ({ nom: `trompe${i}`, de: i ? `trompe${i - 1}` : 'tete', p, b: TR[i + 1] || [1.3, 0.3, 0], r: [0.13, 0.1, 0.07, 0.05][i] })), { nom: 'queue', de: 'corps', p: [-0.74, 1.2, 0], b: [-0.85, 0.75, 0], r: 0.04 }, ...PM.flatMap(([n, P, g]) => ['haut', 'bas', 'pied'].map((q, i) => ({ nom: q + n, de: i ? ['haut', 'bas'][i - 1] + n : 'corps', p: P[i], b: P[i + 1], r: [0.17, 0.15, 0.13][i], cote: g })))], { doux: 0.12, foulee: 0.8, leve: 0.1, pattes: PM.map(([n, P, g]) => ({ os: ['haut', 'bas', 'pied'].map((q) => q + n), pts: P, ph: (g > 0 ? 0 : 0.5) + (n[1] === 'v' ? 0.25 : 0), sens: 1, deroule: 0.4 })) });
  const Q = groupe(M.corps, pelage(M.corps, { n: 15000, large: 0.016, leve: 0.22, fou: 0.25, racine: 0.6, pointe: 1.45, couleur: '#7a4a2c', long: (x, y, z) => (x > 1.12 || y < 0.12 || (x > 0.95 && y < 1.35) ? 0 : (0.09 + 0.13 * lisse(1.5, 0.85, y) * lisse(0.6, 0.7, y)) * touffe(x, y, z, 7)), sens: (x, y, z) => [-0.25, -1, 0.1 * Math.sign(z)] })); Q.position.set(1.05, s.h(1.05, -0.6), -0.55); Q.rotation.y = -0.5; G.add(Q);
  const mam = (t) => { const k = (t % 11) / 11, mange = lisse(0.25, 0.42, k) * (1 - lisse(0.55, 0.72, k)), u = t * 0.16; M.pattes(u, 0.22, -0.012 + 0.008 * Math.sin(t * 1.1)); M.tourner('tete', 0.03 * Math.sin(t * 0.6), 0.14 * Math.sin(t * 0.33), 0.06 * Math.sin(t * 0.5) + 0.05 * mange); for (let i = 0; i < 4; i++) M.tourner(`trompe${i}`, 0.05 * Math.sin(t * 0.9 - i * 0.6) * (1 - mange), 0, 0.09 * Math.sin(t * 0.8 - i * 0.7) * (1 - mange) - mange * [0.1, 0.45, 0.75, 0.7][i]); M.tourner('queue', 0.3 * Math.sin(t * 1.4), 0, 0); };
  const e = herbe(s, 200, ['#a8a878', '#c4bf94', '#8c9468'], [1.0, 2.45], 0.2), n = points(260, () => ({ p: [alea(-2.8, 2.8), alea(0, 4), alea(-2.6, 2.6)], c: '#ffffff', s: alea(0.3, 0.7) }), 'p.y = mod(p.y - uT*.35, 4.) - 1.2; p.x += sin(uT*.6+aG*40.)*.2; al = .9;', { additif: false });
  G.add(e, n, pierres(s, 16, ['#c4beb0', '#a09a8c'], [1.2, 2.4], [0.05, 0.16]));
  return { g: G, R: 2.55, cy: -0.4, tangage: 0.14, jour: { ...GRIS, f: 3 }, maj: tout(e, n, mam, vivant(f), promener(a, s, [[0.7, 0.6], [1.35, 1.0], [0.75, 1.7], [-0.05, 1.45], [0.05, 0.75]], { haltes: [[0.02, 6]], v: 0.3, halte: (p, k, t) => ({ regard: [0.5 * k * Math.sin(t * 0.5), 0] }) })) };
};

S.spiennes = () => {
  // Bloc de craie coupé en deux : on voit le puits, la galerie et les lits de silex.
  const G = groupe(), b = bati({ toit: 'chaume' }), H = 3.1, y0 = -2.0;
  const s = new THREE.Shape([[-2.0, 0], [2.0, 0], [2.0, H], [-2.0, H]].map((q) => new THREE.Vector2(...q)));
  const p = new THREE.Path(); [[0.55, H], [0.55, 1.0], [1.55, 0.92], [1.62, 0.5], [1.5, 0.22], [-1.1, 0.22], [-1.25, 0.55], [-1.05, 0.9], [0.05, 1.0], [0.05, H]].forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, Math.min(y, H - 0.002)));
  const sil = new THREE.Shape(); [[-2.0, 0], [2.0, 0], [2.0, H], [0.57, H], [0.55, 1.02], [1.5, 0.95], [1.64, 0.55], [1.5, 0.22], [-1.1, 0.22], [-1.28, 0.55], [-1.05, 0.92], [0.05, 1.02], [0.03, H], [-2.0, H]].forEach(([x, y], i) => sil[i ? 'lineTo' : 'moveTo'](x, y));
  const craie = (g, c) => { const P = g.attributes.position, col = [], k = new THREE.Color(); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); k.set(y > H - 0.3 ? '#8a6a44' : c).multiplyScalar(0.94 + 0.1 * bruit(x * 3, y * 8, z * 3)); col.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return maille(g, mat('#fff', { vertexColors: true, roughness: 1 }), { p: [0, y0, 0] }); };
  G.add(craie(new THREE.ExtrudeGeometry(sil, { depth: 1.0, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).translate(0, 0, -0.5), '#efe9d8'));
  const fond = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false }).translate(0, 0, -1.22); G.add(craie(fond, '#cfc6b0'));
  b.boite([4.02, 0.3, 1.75], [0, y0 + H - 0.3, -0.36], '#7d5c3a').boite([4.04, 0.07, 1.77], [0, y0 + H, -0.36], '#7fa04c');
  b.boite([0.56, 0.45, 1.78], [0.3, y0 + H - 0.34, -0.35], '#3b2c20');
  for (let i = 0; i < 44; i++) { const lit = i % 3, x = alea(-1.95, 1.95), y = y0 + [0.16, 1.32, 2.05][lit] + alea(-0.03, 0.03); if (lit && x > -0.05 && x < 0.65) continue; b.geo(caillou(1, 1), '#3f444c', [x, y, 0.52], [0, 0, alea(0, 3)], [alea(0.06, 0.13), 0.05, 0.05]); }
  // Échelle, treuil et mineurs
  [0.14, 0.42].forEach((x) => b.barre([x, y0 + 0.25, 0.25], [x, y0 + H + 0.35, 0.05], 0.018, '#8a6238')); for (let i = 0; i < 17; i++) b.barre([0.14, y0 + 0.4 + i * 0.18, 0.24 - i * 0.0105], [0.42, y0 + 0.4 + i * 0.18, 0.24 - i * 0.0105], 0.013, '#a07848');
  figurine(b, { p: [-0.62, y0 + 0.24, 0.2], ry: Math.PI, h: 0.56, habit: '#a8784c', bas: '#8a6038', outil: 'pic', bras: 'avant', coiffeC: '#3a2618' });
  figurine(b, { p: [1.0, y0 + 0.24, 0.25], ry: 0.15, h: 0.56, habit: '#8a5a3a', bas: '#6a4630', outil: 'pic', bras: 'avant', coiffeC: '#5a3a22' });
  figurine(b, { p: [-0.65, y0 + H + 0.07, 0.05], ry: 0.1, h: 0.6, habit: '#b5603c', bas: '#7a5a3c', bras: 'avant', coiffeC: '#2c1c12' }); figurine(b, { p: [1.35, y0 + H + 0.07, 0.15], ry: 2.7, h: 0.6, habit: '#c79a58', robe: true, bas: '#a87c44', coiffeC: '#4a2c1a', bras: 'avant' });
  for (let i = 0; i < 26; i++) b.geo(caillou(1, 1), i % 3 ? '#ece6d6' : '#4a4e56', [1.75 + alea(-0.22, 0.2), y0 + H + 0.1 + alea(0, 0.14), -0.4 + alea(-0.35, 0.35)], [i, i, 0], alea(0.05, 0.11));
  // Hutte
  b.cyl(0.42, 0.42, 0.42, [-1.35, y0 + H + 0.05, -0.65], '#c9a070').cone(0.6, 0.55, [-1.35, y0 + H + 0.45, -0.65], '#a8803f').boite([0.2, 0.32, 0.05], [-1.35, y0 + H + 0.06, -0.24], '#3f281a');
  const gens = b.fini({ roughness: 0.95 }); G.add(gens);
  // Le panier remonte le silex par le puits
  const pa = bati(); pa.cyl(0.07, 0.095, 0.11, [0, 0, 0], '#b98a4c', { n: 14 }); for (let i = 0; i < 7; i++) pa.geo(caillou(1, 1), '#3f444c', [0.05 * Math.cos(i * 2.4), 0.12 + 0.012 * i, 0.05 * Math.sin(i * 2.4)], [i, 0, i], 0.035); const pan = groupe(pa.fini()), co = maille(new THREE.CylinderGeometry(0.006, 0.006, 1, 5).translate(0, 0.5, 0), mat('#c9a878'), { ombre: false }); pan.add(co); G.add(pan);
  const coup = (t, i) => { const k = (t * 0.62 + i * 0.43) % 1; return k < 0.62 ? lisse(0, 0.6, k) : 1 - lisse(0.62, 0.74, k); }, po = salves([{ p: [-1.0, y0 + 0.58, 0.28], d: [0.2, 0.2], dep: 0.72 / 0.62, per: 1 / 0.62, r: 0.055, vie: 1.1 }, { p: [1.42, y0 + 0.58, 0.32], d: [-0.2, 0.2], dep: 0.29 / 0.62, per: 1 / 0.62, r: 0.055, vie: 1.1 }], '#f4efe2', 6); G.add(po);
  const vivre = foule(gens, (f, i, t) => { if (i < 2) { const c = coup(t, i); f.droit = f.gauche = -0.35 + 1.5 * c; f.penche = 0.32 - 0.4 * c; f.plie = 0.16 * (1 - c); } else if (i === 2) { const q = t * 2.4; f.droit = 0.2 + 0.45 * Math.sin(q); f.gauche = 0.2 - 0.45 * Math.sin(q); f.penche = 0.25; } else f.penche = 0.2 + 0.2 * Math.sin(t * 0.9); });
  const l = new THREE.PointLight('#ffb060', 3.5, 3, 1.5); l.position.set(0.2, y0 + 0.65, 0.7); G.add(l);
  return { g: G, R: 2.3, cy: 0.05, tangage: 0.13, lacet: -0.28, borne: 1.0, jour: { ...JOUR, pos: [2, 5, 6] }, maj: (t) => { l.intensity = 3.5 + 0.6 * Math.sin(t * 9); vivre(t); po.userData.maj(t); const k = (t % 12) / 12, m = lisse(0.05, 0.6, k) - lisse(0.75, 0.97, k), y = y0 + 0.28 + m * (H - 0.2); pan.position.set(0.3, y, -0.18); pan.rotation.y = 0.6 * Math.sin(t * 0.8); co.scale.y = Math.max(0.01, y0 + H + 0.5 - y); co.position.y = 0.1; } };
};

const maisonGauloise = (b, x, y, z, r, h) => b.cyl(r, r, h, [x, y, z], '#d3b183', { n: 28 }).cone(r * 1.38, h * 1.5, [x, y + h * 0.94, z], '#a8853f', { n: 32 }).boite([r * 0.55, h * 0.75, 0.08], [x, y, z + r * 0.98], '#4a3020');
S.belges = () => {
  const s = socle({ dessus: '#86994a', dessus2: '#a39a58', flanc: '#6e5238', relief: 0.1 }), G = groupe(s), b = bati({ toit: 'chaume' }), h = (x, z) => s.h(x, z);
  maisonGauloise(b, -1.35, h(-1.35, -0.9), -0.9, 0.55, 0.55); maisonGauloise(b, -0.1, h(-0.1, -1.6), -1.6, 0.45, 0.5);
  // Les légionnaires, à droite
  for (let i = 0; i < 6; i++) { const x = 1.15 + (i % 2) * 0.42, z = 0.75 - (i >> 1) * 0.55; figurine(b, { p: [x, h(x, z), z], ry: Math.PI, h: 0.72, habit: '#a9adb0', bas: '#b3322a', coiffe: 'casque', coiffeC: '#c9a24a', outil: 'bouclier', outilC: '#b3322a' }); }
  b.dans([2.0, h(2.0, 0.1), 0.1], 0, 1, () => b.barre([0, 0, 0], [0, 1.55, 0], 0.02, '#8a6a3a').boite([0.03, 0.26, 0.26], [0, 1.15, 0], '#b3322a').geo(new THREE.TorusGeometry(0.1, 0.02, 8, 20), '#e0b84a', [0, 1.05, 0], [0, Math.PI / 2, 0]).boule(0.06, [0, 1.6, 0], '#e8c050').boite([0.05, 0.05, 0.36], [0, 1.62, 0], '#e8c050'));
  // Guerriers éburons
  [[-0.95, 0.15, '#6a7a3c'], [-1.35, 0.75, '#8a4a2c'], [-0.55, 1.35, '#4a6a7a']].forEach(([x, z, c], i) => figurine(b, { p: [x, h(x, z), z], ry: 0, h: 0.78, habit: c, bas: '#7a5a3a', coiffeC: ['#b5763a', '#8a4a22', '#d0a050'][i], outil: 'pique' }));
  for (let i = 0; i < 5; i++) { const x = 0.45 + alea(-0.1, 0.1), z = -1.1 + i * 0.12; b.geo(caillou(1, 1), '#8a8070', [x, h(x, z), z], [0, i, 0], alea(0.05, 0.1)); }
  const gens = b.fini(); G.add(gens);
  // Ambiorix
  const a = poser(hominine({ h: 1.95, bras: 0.37, crane: 1.04, front: 0.1, museau: 0, peau: '#d9a27c', poil: '#a8622c', cheveux: 1.7, barbe: true, habit: '#3f6a5a', main: 'lance', pose: 'debout', large: 1.1 }), s, 0.05, 0.6, 0), q = a.mains[1];
  const k = bati(), la = bati(); la.barre([q[0], 0.02, q[2]], [q[0], 1.12, q[2]], 0.009, '#7a5434', 8).cone(0.022, 0.12, [q[0], 1.1, q[2]], '#cfd4d6', { n: 6 }); a.prendre(1, la.fini({ roughness: 0.5 })); k.geo(new THREE.SphereGeometry(0.2, 24, 12, 0, TAU, 0, 0.75), '#c79a3a', [0.0, 0.42, -0.2], [-Math.PI / 2, 0, 0], [1, 0.7, 1.35]).boule(0.035, [0, 0.42, -0.25], '#e8c860').geo(new THREE.TorusGeometry(0.052, 0.009, 8, 20), '#e8c050', [0.03, 0.815, 0], [Math.PI / 2, 0.2, 0]); a.os.lier('tronc', k.fini({ roughness: 0.5, metalness: 0.15 })); G.add(a);
  const e = herbe(s, 380, ['#8fa648', '#a8b45c', '#7a9440'], [0.3, 2.42], 0.17), f = fumee(-1.35, 0.1, -0.9, 1.3, 0.16, '#e8e4dc', 12, 0.4); G.add(e, f);
  [[-2.0, 0.0, 1.5], [0.9, -1.7, 1.9]].forEach(([x, z, H]) => { const t = arbreRond(H, ['#6f8a3a', '#8aa04a']); t.position.set(x, h(x, z), z); G.add(t); });
  return { g: G, R: 2.35, cy: -0.05, tangage: 0.2, lacet: 0.1, jour: JOUR, maj: tout(e, f, foule(gens, (g, i, t) => { if (i < 6) { avancer(g, h, [Math.min(2.25, g.x0 + 0.75), g.z0], [g.x0, g.z0], 0.6 + (i >> 1) * 0.12, 6, t); return; } const c = Math.max(0, Math.sin(t * 1.9 - i * 0.9)); g.droit = 0.3 * c; g.gauche = 1.9 * c * lisse(3, 5, t); g.y = g.y0 + 0.03 * c; g.penche = 0.06; }), (t) => { const c = (t % 9) / 9, k = lisse(0.3, 0.42, c) * (1 - lisse(0.72, 0.85, c)); a.animer(t, { regard: [0.15 * Math.sin(t * 0.5), 0.05], gestes: { [-1]: [1.35, 1.5 + 0.05 * Math.sin(t * 2), 0.15, k] } }); }) };
};

S.childeric = () => {
  // Les abeilles d'or et de grenat trouvées dans la tombe du roi, au-dessus du tumulus.
  const s = socle({ dessus: '#5f7a4c', dessus2: '#7a8a52', flanc: '#4a3a30', relief: 0.07 }), G = groupe(s), b = bati();
  const t = maille(new THREE.SphereGeometry(1.35, 48, 20, 0, TAU, 0, Math.PI / 2), mat('#6c8a4e', { roughness: 1 }), { p: [0, -1.18, -0.35], s: [1, 0.62, 1] }); G.add(t);
  b.boite([0.09, 0.62, 0.5], [-0.33, -1.15, 1.0], '#a39a88').boite([0.09, 0.62, 0.5], [0.33, -1.15, 1.0], '#a39a88').boite([0.95, 0.14, 0.6], [0, -0.55, 0.98], '#b5ac98').boite([0.58, 0.6, 0.05], [0, -1.15, 1.0], '#1c1612');
  for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + 0.21, x = Math.cos(a) * 1.62, z = Math.sin(a) * 1.62 - 0.35; if (z > 0.95 && Math.abs(x) < 0.8) continue; b.geo(caillou(1, 1), '#9a9282', [x, s.h(x, z), z], [0, i, 0], [0.13, 0.17, 0.13]); }
  G.add(b.fini({ roughness: 1 }));
  // Épée du roi, plantée au sommet
  const or = { roughness: 0.28, metalness: 0.55 }, e = bati(); e.boite([0.13, 1.25, 0.03], [0, 0, 0], '#dfe4e6').boite([0.42, 0.07, 0.11], [0, 1.25, 0], '#e8b83c').cyl(0.045, 0.04, 0.3, [0, 1.32, 0], '#e8b83c').boule(0.09, [0, 1.66, 0], '#e8b83c', [1.2, 0.7, 0.8]).boite([0.3, 0.035, 0.12], [0, 1.268, 0], '#b01830').boite([0.1, 0.18, 0.1], [0, 1.38, 0], '#b01830'); const ep = e.fini(or); ep.position.set(0, -0.5, -0.35); G.add(ep);
  const corps = sculpter([ell([0, 0.05, 0], [0.11, 0.3, 0.1], '#f0b93a'), ell([0, 0.36, 0], [0.13, 0.11, 0.11], '#ffd05a', { k: 0.03 }), ell([0.07, 0.4, 0.07], [0.035, 0.035, 0.03], '#8a1020', { m: 1, k: 0.005 }), ell([-0.07, 0.4, 0.07], [0.035, 0.035, 0.03], '#8a1020', { m: 1, k: 0.005 })], { n: 44, motif: (c, x, y) => (y < 0.22 && Math.sin(y * 48) > 0.3 ? c.map((v) => v * 0.62) : c) });
  const n = 22, A = Array.from({ length: n }, (_, i) => ({ r: alea(0.95, 2.1), y: alea(0.15, 1.75), a: i / n * TAU, v: alea(0.1, 0.2), s: alea(0.24, 0.38) })), ab = semis(corps, mat('#fff', { vertexColors: true, ...or }), n, () => {}), ail = new THREE.Shape(); ail.moveTo(0, 0.2); ail.bezierCurveTo(0.42, 0.28, 0.46, -0.3, 0.2, -0.52); ail.bezierCurveTo(0.06, -0.4, 0.02, 0, 0, 0.2);
  const ga = new THREE.ExtrudeGeometry(ail, { depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, bevelSegments: 2 }), W = [1, -1].map(() => semis(ga, mat('#fff', { roughness: 0.15, metalness: 0.2 }), n, () => {}));
  const place = (o, i, t) => { const q = A[i], a = q.a + t * q.v; o.position.set(Math.cos(a) * q.r, q.y + 0.12 * Math.sin(t * 1.1 + i), Math.sin(a) * q.r - 0.1); o.rotation.set(0.25, -a + Math.PI / 2, 0.25 * Math.sin(t + i), 'YXZ'); o.scale.setScalar(q.s); };
  G.add(ab, ...W); const l = new THREE.PointLight('#ffc860', 5, 5, 1.6); l.position.set(0, 0.9, 1.3); G.add(l);
  return { g: G, R: 2.35, cy: 0.1, tangage: 0.13, jour: { c: '#ffe2b0', f: 2.3, ciel: '#b8c8e0', sol: '#5a4a3a', a: 1.3, pos: [-3, 4, 4] }, maj: (t) => { ab.placer((o, i) => place(o, i, t)); W.forEach((w, k) => w.placer((o, i) => { place(o, i, t); o.rotation.y += (k ? -1 : 1) * (0.35 + 0.3 * Math.sin(t * 9 + i)); if (k) o.scale.x *= -1; return '#c01c38'; })); } };
};

export function beffroi(b, p, s = 1, c = '#c9ad80') {
  b.dans(p, 0, s, () => {
    const p2 = '#e4d0a4', v = '#3a3f48';
    b.boite([1.9, 0.62, 0.62], [0, 0, 0], c).toit(1.9, 0.32, 0.66, [0, 0.62, 0], '#5a6470').creneaux(1.9, 0.62, [0, 0.62, 0], p2, 0.05, 0.12);
    for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 0) b.vitre(-0.82 + i * 0.205, 0.1, 0.1, 0.36, 'ogive', 0.31, v);
    b.vitre(0, 0, 0.24, 0.42, 'ogive', 0.34, '#4a3020').boite([0.62, 1.3, 0.62], [0, 0, 0.02], c).creneaux(0.66, 0.66, [0, 1.3, 0.02], p2, 0.05, 0.13);
    [[0.7, 0.36], [1.42, 0.5]].forEach(([y, h], k) => { const w = k ? 0.5 : 0.62; for (let f = 0; f < 4; f++) b.dans([0, y, 0.02], f * Math.PI / 2, 1, () => [-0.13, 0.13].forEach((x) => b.vitre(x, 0, 0.12, h, 'ogive', w / 2, v))); });
    b.boite([0.5, 0.72, 0.5], [0, 1.3, 0.02], c); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => b.cyl(0.055, 0.055, 0.42, [x * 0.29, 1.28, z * 0.29 + 0.02], p2, { n: 8 }).cone(0.07, 0.2, [x * 0.29, 1.7, z * 0.29 + 0.02], '#5a6470', { n: 8 }));
    b.cyl(0.24, 0.22, 0.62, [0, 2.02, 0.02], p2, { n: 8, a: Math.PI / 8 }); for (let i = 0; i < 8; i++) b.dans([0, 2.1, 0.02], i * Math.PI / 4, 1, () => b.vitre(0, 0, 0.09, 0.42, 'ogive', 0.212, v)); b.couronne(0.22, [0, 2.64, 0.02], p2, 8, 0.05).cone(0.18, 0.36, [0, 2.64, 0.02], '#5a6470', { n: 8 }).barre([0, 2.95, 0.02], [0, 3.25, 0.02], 0.012, '#e8b83c').boule(0.035, [0, 3.2, 0.02], '#e8b83c');
    b.geo(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 28), '#22303e', [0, 1.13, 0.34], [Math.PI / 2, 0, 0]).geo(new THREE.TorusGeometry(0.15, 0.015, 8, 28), '#e8b83c', [0, 1.13, 0.355]).barre([0, 1.13, 0.365], [0, 1.24, 0.365], 0.009, '#e8b83c').barre([0, 1.13, 0.365], [0.07, 1.1, 0.365], 0.009, '#e8b83c');
  });
}
S.eperons = () => {
  const s = socle({ dessus: '#b5a07a', dessus2: '#a08c66', flanc: '#6a5238', relief: 0.05 }), G = groupe(s), b = bati({ mur: 'pierre' }), h = (x, z) => s.h(x, z);
  beffroi(b, [0, -1.12, -1.0], 0.95);
  pignon(b, { p: [-1.45, -1.12, -0.6], ry: 0.5, w: 0.5, h: 0.72, c: '#a84f38' }); pignon(b, { p: [1.45, -1.12, -0.6], ry: -0.5, w: 0.5, h: 0.78, c: '#c98a4a', toit: '#7a4a38' });
  const H = ['#b3322a', '#3f5f8a', '#4a7a4a', '#c08a34', '#7a4a6a'];
  for (let i = 0; i < 15; i++) { const r = Math.floor(i / 5), x = -1.1 + (i % 5) * 0.52 + (r % 2) * 0.2, z = 1.65 - r * 0.42; if (Math.hypot(x, z) > 2.35) continue; figurine(b, { p: [x, h(x, z), z], ry: -Math.PI / 2 + alea(-0.15, 0.15), h: 0.62, habit: H[i % 5], bas: '#5a4a3a', coiffe: 'casque', coiffeC: '#a8b0b4', outil: i % 3 === 1 ? 'pique' : 'goedendag' }); }
  const gens = b.fini(); G.add(gens);
  const f = drapeau(['#f2c22c'], { l: 0.62, h: 0.5, hampe: 1.7, mat: 1.7, dessin: (x) => { x.translate(96, 64); x.fillStyle = '#15120f'; x.beginPath(); // lion stylisé
    x.moveTo(-22, 46); x.lineTo(-30, 28); x.lineTo(-10, 14); x.lineTo(-20, -4); x.lineTo(-42, 2); x.lineTo(-40, -8); x.lineTo(-18, -18); x.lineTo(-10, -44); x.lineTo(8, -50); x.lineTo(18, -38); x.lineTo(30, -34); x.lineTo(20, -24); x.lineTo(24, -8); x.lineTo(46, -18); x.lineTo(48, -8); x.lineTo(26, 6); x.lineTo(20, 20); x.lineTo(36, 34); x.lineTo(30, 48); x.lineTo(18, 38); x.lineTo(2, 24); x.lineTo(-10, 34); x.lineTo(-10, 48); x.closePath(); x.fill(); x.lineWidth = 7; x.strokeStyle = '#15120f'; x.beginPath(); x.moveTo(-16, 16); x.bezierCurveTo(-52, 28, -58, -14, -44, -40); x.stroke(); } });
  f.position.set(-1.85, h(-1.85, 0.75), 0.75); G.add(f);
  return { g: G, R: 2.5, cy: 0.1, tangage: 0.16, jour: JOUR, maj: tout(f, foule(gens, (g, i, t) => { const r = Math.floor((1.7 - g.z0) / 0.42); avancer(g, h, [g.x0, g.z0 - 0.62], [g.x0, g.z0], 0.4 + r * 0.15, 4.6 + r * 0.15, t); g.cap = g.ry; const c = lisse(5, 6, t) * Math.max(0, Math.sin(t * 2.2 - g.x0 * 1.4)) ** 2; g.droit = 0.42 * c; g.penche = 0.12 * c; g.gauche = 0.5 * c; })) };
};

S.retable = () => {
  const G = groupe(), b = bati(), bois = '#7a5230', or = '#d9a93c';
  // Scènes peintes pour cette maquette, d'après la composition du retable
  const pre = (x, W, H, c) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fbfe0'); g.addColorStop(0.34, '#e6eedd'); g.addColorStop(0.36, '#5f8a48'); g.addColorStop(1, '#39622e'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { x.fillStyle = ['#2f5a34', '#47733c', '#6a8a50'][i % 3]; x.beginPath(); x.ellipse(alea(0, W), H * alea(0.27, 0.37), W * alea(0.02, 0.07), H * alea(0.03, 0.09), 0, 0, TAU); x.fill(); } for (let i = 0; i < 260; i++) { x.fillStyle = ['#f6f0d8', '#e8c050', '#e07a8a', '#86b05a'][i % 4]; x.fillRect(alea(0, W), H * alea(0.42, 1), 2.4, 2.4); } };
  const gens = (x, W, H, n, x0, x1, y0, y1, C) => { const L = Array.from({ length: n }, () => [alea(x0, x1), alea(y0, y1)]).sort((a, z) => a[1] - z[1]); L.forEach(([u, v], i) => { const k = H * 0.052 * (0.6 + v); x.fillStyle = C[i % C.length]; x.beginPath(); x.ellipse(u * W, v * H + k * 1.7, k * 0.85, k * 1.9, 0, 0, TAU); x.fill(); x.fillStyle = '#e6b890'; x.beginPath(); x.arc(u * W, v * H - k * 0.3, k * 0.52, 0, TAU); x.fill(); x.fillStyle = ['#6a4426', '#c89a4a', '#3a261a'][i % 3]; x.beginPath(); x.arc(u * W, v * H - k * 0.45, k * 0.54, Math.PI, TAU); x.fill(); }); };
  const R = ['#a8242c', '#2f5f3a', '#27477f', '#e8dcc0', '#c0862c', '#7a2f4a'];
  const agneau = (x, W, H) => { pre(x, W, H); x.save(); x.translate(W / 2, H * 0.17); for (let i = 0; i < 40; i++) { x.rotate(TAU / 40); x.fillStyle = 'rgba(255,224,130,.55)'; x.fillRect(-1.4, 0, 2.8, H * (i % 2 ? 0.34 : 0.24)); } x.restore(); x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(W / 2, H * 0.17, H * 0.075, 0, TAU); x.fill(); x.strokeStyle = '#fffdf2'; x.lineWidth = 4; x.beginPath(); x.moveTo(W / 2, H * 0.12); x.lineTo(W / 2, H * 0.2); x.moveTo(W / 2 - 14, H * 0.15); x.lineTo(W / 2 + 14, H * 0.15); x.stroke();
    x.fillStyle = '#a8242c'; x.fillRect(W * 0.41, H * 0.45, W * 0.18, H * 0.13); x.fillStyle = '#f4ead2'; x.fillRect(W * 0.4, H * 0.435, W * 0.2, H * 0.03); x.fillStyle = '#fdfaf0'; x.beginPath(); x.ellipse(W * 0.5, H * 0.385, W * 0.036, H * 0.038, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(W * 0.541, H * 0.35, W * 0.014, H * 0.024, 0.2, 0, TAU); x.fill(); x.lineWidth = 4; x.strokeStyle = '#efe8d8'; [0.475, 0.49, 0.51, 0.525].forEach((u) => { x.beginPath(); x.moveTo(W * u, H * 0.4); x.lineTo(W * u, H * 0.437); x.stroke(); }); x.strokeStyle = '#e8b83c'; x.lineWidth = 3; x.beginPath(); x.arc(W * 0.541, H * 0.345, H * 0.04, 0, TAU); x.stroke();
    gens(x, W, H, 9, 0.33, 0.39, 0.38, 0.52, ['#f2ead8', '#e8dcc0', '#d8e0d8']); gens(x, W, H, 9, 0.61, 0.67, 0.38, 0.52, ['#f2ead8', '#e8dcc0', '#d8e0d8']); gens(x, W, H, 24, 0.03, 0.3, 0.52, 0.83, R); gens(x, W, H, 24, 0.7, 0.97, 0.52, 0.83, R); gens(x, W, H, 12, 0.1, 0.28, 0.3, 0.38, ['#27477f', '#3f6a9a']); gens(x, W, H, 12, 0.72, 0.9, 0.3, 0.38, ['#a8242c', '#c85a6a']);
    x.fillStyle = '#b8a888'; x.beginPath(); x.ellipse(W / 2, H * 0.8, W * 0.085, H * 0.055, 0, 0, TAU); x.fill(); x.fillStyle = '#7fb8cc'; x.beginPath(); x.ellipse(W / 2, H * 0.79, W * 0.07, H * 0.04, 0, 0, TAU); x.fill(); x.fillStyle = '#c9b48c'; x.fillRect(W * 0.494, H * 0.64, W * 0.012, H * 0.15); };
  const roi = (c, fond, coiffe) => (x, W, H) => { x.fillStyle = fond; x.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(255,220,120,.22)'; x.fillRect(Math.floor(alea(0, 9)) / 9 * W, Math.floor(alea(0, 16)) / 16 * H, W * 0.05, W * 0.05); } x.fillStyle = 'rgba(255,214,110,.9)'; x.beginPath(); x.arc(W / 2, H * 0.26, W * 0.33, 0, TAU); x.fill(); x.fillStyle = c; x.beginPath(); x.moveTo(W * 0.3, H * 0.36); x.quadraticCurveTo(W * 0.5, H * 0.3, W * 0.7, H * 0.36); x.quadraticCurveTo(W * 1.0, H * 0.62, W * 0.98, H); x.lineTo(W * 0.02, H); x.quadraticCurveTo(0, H * 0.62, W * 0.3, H * 0.36); x.fill(); x.strokeStyle = '#f0c860'; x.lineWidth = W * 0.035; x.beginPath(); x.moveTo(W * 0.38, H * 0.35); x.quadraticCurveTo(W * 0.5, H * 0.62, W * 0.46, H); x.stroke(); x.fillStyle = coiffe === 'tiare' ? '#3a2418' : '#b57a3a'; x.beginPath(); x.ellipse(W / 2, H * 0.27, W * 0.19, H * 0.105, 0, 0, TAU); x.fill(); x.fillStyle = '#e9bf98'; x.beginPath(); x.ellipse(W / 2, H * 0.27, W * 0.125, H * 0.082, 0, 0, TAU); x.fill(); x.fillStyle = '#e8b83c'; if (coiffe === 'tiare') { x.beginPath(); x.moveTo(W * 0.36, H * 0.215); x.lineTo(W * 0.64, H * 0.215); x.lineTo(W * 0.56, H * 0.08); x.lineTo(W * 0.44, H * 0.08); x.fill(); x.fillStyle = '#b3242c'; [0.12, 0.16, 0.195].forEach((v) => x.fillRect(W * 0.42, H * v, W * 0.16, 3)); } else if (coiffe === 'couronne') { for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(W * (0.35 + i * 0.05), H * (0.195 - 0.012 * Math.sin(i / 6 * Math.PI)), W * 0.022, 0, TAU); x.fill(); } x.fillRect(W * 0.34, H * 0.195, W * 0.32, H * 0.016); } x.fillStyle = '#3a2a20'; x.fillRect(W * 0.44, H * 0.265, W * 0.035, 3); x.fillRect(W * 0.525, H * 0.265, W * 0.035, 3); x.fillStyle = '#a84a3a'; x.fillRect(W * 0.465, H * 0.31, W * 0.07, 3); };
  const anges = (x, W, H) => { x.fillStyle = '#3a4a5a'; x.fillRect(0, 0, W, H); x.fillStyle = '#b08a4a'; x.fillRect(0, H * 0.72, W, H * 0.28); for (let i = 0; i < 9; i++) { x.fillStyle = '#c9ccd0'; x.fillRect(W * (0.12 + i * 0.085), H * (0.05 + 0.018 * i), W * 0.055, H * 0.4); } gens(x, W, H, 6, 0.22, 0.78, 0.44, 0.62, ['#a8242c', '#d9a93c', '#2f5f3a']); };
  const nu = (x, W, H) => { x.fillStyle = '#1f1a18'; x.fillRect(0, 0, W, H); x.fillStyle = '#d8a880'; x.beginPath(); x.ellipse(W / 2, H * 0.17, W * 0.15, H * 0.065, 0, 0, TAU); x.fill(); x.beginPath(); x.roundRect(W * 0.28, H * 0.25, W * 0.44, H * 0.33, W * 0.16); x.fill(); x.fillRect(W * 0.33, H * 0.54, W * 0.15, H * 0.4); x.fillRect(W * 0.52, H * 0.54, W * 0.15, H * 0.4); x.fillStyle = '#4a7a3a'; x.beginPath(); x.ellipse(W / 2, H * 0.56, W * 0.17, H * 0.05, 0, 0, TAU); x.fill(); x.fillStyle = '#5a3a22'; x.beginPath(); x.arc(W / 2, H * 0.14, W * 0.17, Math.PI, TAU); x.fill(); };
  const groupeP = (x, W, H) => { pre(x, W, H); gens(x, W, H, 16, 0.12, 0.88, 0.42, 0.74, R); };
  const panneau = (par, x, y, w, h, f, z = 0) => { const t = bati(); t.boite([w + 0.07, h + 0.07, 0.07], [x, y - 0.035, z - 0.045], bois).boite([w + 0.025, h + 0.025, 0.074], [x, y - 0.0125, z - 0.04], or); par.add(t.fini({ roughness: 0.5 }), maille(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: toile(w, h, f, 300), roughness: 0.55 }), { p: [x, y + h / 2, z + 0.004], ombre: false })); };
  const C = groupe(), g1 = groupe(), g2 = groupe(), b0 = -0.62;
  panneau(C, 0, b0, 1.72, 0.98, agneau); panneau(C, 0, b0 + 1.08, 0.56, 1.12, roi('#b3242c', '#2a3a2c', 'tiare')); panneau(C, -0.6, b0 + 1.08, 0.5, 1.0, roi('#27477f', '#7a5a2a', 'couronne')); panneau(C, 0.6, b0 + 1.08, 0.5, 1.0, roi('#2f6a42', '#7a5a2a', ''));
  [[g1, -1], [g2, 1]].forEach(([g, k]) => { panneau(g, k * 0.25, b0, 0.4, 0.98, groupeP); panneau(g, k * 0.72, b0, 0.4, 0.98, groupeP); panneau(g, k * 0.29, b0 + 1.08, 0.48, 0.98, anges); panneau(g, k * 0.72, b0 + 1.08, 0.26, 0.98, nu); g.position.x = k * 0.93; });
  G.add(C, g1, g2);
  b.boite([3.3, 0.5, 0.9], [0, -1.3, 0.02], '#b9ad98').boite([3.5, 0.1, 1.05], [0, -0.82, 0.02], '#d3c8b2').boite([4.2, 0.14, 1.9], [0, -1.44, 0.3], '#8a8072').boite([4.6, 0.14, 2.4], [0, -1.58, 0.35], '#7a7064');
  const feux = []; [-1.55, 1.55].forEach((x) => { b.cyl(0.13, 0.05, 0.08, [x, -1.3, 0.85], or).cyl(0.03, 0.03, 1.0, [x, -1.25, 0.85], or).cyl(0.1, 0.1, 0.03, [x, -0.27, 0.85], or).cyl(0.045, 0.045, 0.35, [x, -0.24, 0.85], '#f4ecd6'); feux.push([x, 0.19, 0.85]); });
  G.add(b.fini({ roughness: 0.75 }));
  const F = feux.map((p) => maille(sph(0.035, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffd878' }), { p, s: [0.9, 2, 0.9], ombre: false })), h = feux.map((p) => { const q = halo('#ffb050', 1.0, 0.6); q.position.set(...p); return q; }), L = feux.map((p) => { const q = new THREE.PointLight('#ffb468', 3, 5, 1.5); q.position.set(p[0] * 0.8, p[1], 1.3); return q; }); G.add(...F, ...h, ...L);
  return { g: G, R: 2.0, cy: 0.05, tangage: 0.05, borne: 0.8, fixe: 8, jour: { c: '#fff0d4', f: 2.2, ciel: '#d8c8b8', sol: '#5a4030', a: 1.5, pos: [1.5, 3, 6] }, maj: (t) => { const o = 0.3 + 0.1 * Math.sin(t * 0.35); g1.rotation.y = o + 2.6 * (1 - lisse(1.2, 6, t)); g2.rotation.y = -o - 2.55 * (1 - lisse(0.6, 5.4, t)); F.forEach((f, i) => { f.scale.y = 2 + 0.25 * Math.sin(t * 9 + i * 2); L[i].intensity = 3 + 0.4 * Math.sin(t * 8 + i); }); } };
};

export function nef(b, { coque = '#7a4a2c', clair = '#c08a4a' } = {}) {
  // Coque : sections empilées, plus larges au milieu, relevées aux extrémités.
  const g = new THREE.BufferGeometry(), P = [], I = [], NX = 26, NY = 9;
  for (let i = 0; i <= NX; i++) for (let j = -NY; j <= NY; j++) { const u = i / NX * 2 - 1, v = Math.abs(j) / NY, l = 0.42 * (1 - Math.abs(u) ** (u > 0 ? 2.2 : 3.6)) + 0.02, haut = 0.42 + 0.34 * u * u + (u < -0.45 ? 0.22 : 0), a = v * Math.PI / 2; P.push(u * 1.25 + (u > 0 ? 0.12 * v : -0.05 * v), haut * (1 - Math.cos(a)) ** 0.9 - 0.12, Math.sign(j) * l * Math.sin(a) ** 0.62); }
  const w = 2 * NY + 1; for (let i = 0; i < NX; i++) for (let j = 0; j < 2 * NY; j++) { const a = i * w + j; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
S.nef = () => {
  const w = 2.45, G = groupe(), mer = new THREE.CircleGeometry(w, 90, 0, TAU), n = 60, P = [0, 0, 0], I = [];
  for (let i = 1; i <= 26; i++) for (let j = 0; j < n; j++) { const a = j / n * TAU, r = i / 26 * w; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (i === 1) I.push(0, 1 + (j + 1) % n, 1 + j); else { const o = 1 + (i - 1) * n, q = o - n, k = (j + 1) % n; I.push(q + j, q + k, o + j, o + j, q + k, o + k); } }
  mer.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const vague = (x, z, t) => 0.07 * Math.sin(x * 2.4 + t * 1.3) + 0.05 * Math.sin(z * 3.1 - t * 1.1 + x), mm = maille(g, rider(new THREE.MeshStandardMaterial({ color: '#2f7f94', roughness: 0.22, side: THREE.DoubleSide }), 0.55), { p: [0, -0.75, 0], ombre: false }); G.add(mm, socle({ r: 2.43, dessus: '#246878', flanc: '#1f5a6c', relief: 0.01, y: -0.86 }));
  const B = groupe(), b = bati(), bois = '#7a4a2c', cl = '#c9914e'; B.add(maille(nef(), mat(bois, { roughness: 0.7, side: THREE.DoubleSide })));
  b.boite([1.7, 0.03, 0.66], [0, 0.22, 0], cl).boite([0.62, 0.34, 0.66], [-0.86, 0.36, 0], bois).boite([0.46, 0.2, 0.6], [-0.96, 0.7, 0], '#8a5634').boite([0.42, 0.22, 0.5], [0.82, 0.42, 0], bois);
  [0.36, 0.7, 0.9].forEach((y, i) => [1, -1].forEach((k) => b.boite([0.62 - i * 0.1, 0.025, 0.02], [-0.88 - i * 0.03, y, k * (0.335 - (i > 1 ? 0.03 : 0))], '#e0b04a')));
  for (let i = 0; i < 5; i++) [1, -1].forEach((k) => b.boite([0.09, 0.08, 0.02], [-0.45 + i * 0.22, 0.12, k * 0.405], '#2a1a12').geo(new THREE.CylinderGeometry(0.022, 0.026, 0.12, 8), '#4a4a48', [-0.45 + i * 0.22, 0.15, k * 0.44], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 4; i++) b.boite([0.012, 0.09, 0.09], [-1.2, 0.46, -0.22 + i * 0.145], '#f2d890');
  [[0.05, 2.55, 0.032], [0.72, 1.95, 0.026], [-0.82, 1.85, 0.024]].forEach(([x, h, r]) => b.cyl(r, r * 0.7, h - 0.1, [x, 0.1, 0], '#6a4428', { n: 10 }).cyl(0.07, 0.09, 0.1, [x, h * 0.74, 0], cl, { n: 12 })); b.barre([0.95, 0.6, 0], [1.6, 0.98, 0], 0.024, '#6a4428');
  [[0.05, 1.15, 0.62], [0.05, 1.92, 0.4], [0.72, 1.02, 0.5], [0.72, 1.58, 0.32]].forEach(([x, y, l]) => b.barre([x + 0.04, y + 0.37 * (l / 0.5) * 0.62, -l], [x + 0.04, y + 0.37 * (l / 0.5) * 0.62, l], 0.016, '#6a4428'));
  [[0.05, 1.9], [0.72, 1.45], [-0.82, 1.35]].forEach(([x, y]) => [1, -1].forEach((k) => { for (let i = 0; i < 3; i++) b.barre([x - 0.14 + i * 0.12, 0.35, k * 0.36], [x, y, k * 0.03], 0.005, '#3a2a1c', 4); }));
  [-0.1, 0.35].forEach((x, i) => figurine(b, { p: [x, 0.25, i ? 0.14 : -0.12], ry: i, h: 0.28, habit: i ? '#a8322c' : '#3f5a7a' })); B.add(b.fini({ roughness: 0.7 }));
  const voile = (l, h, croix) => { const q = new THREE.PlaneGeometry(l, h, 16, 12), A = q.attributes.position; for (let i = 0; i < A.count; i++) { const u = A.getX(i) / l * 2, v = A.getY(i) / h * 2; A.setZ(i, 0.2 * l * (1 - u * u) * (1 - v * v * 0.8)); A.setX(i, A.getX(i) * (1 - 0.06 * v)); } q.computeVertexNormals(); q.rotateY(Math.PI / 2); return maille(q, new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, map: toile(1, 1, (x, W, H) => { x.fillStyle = '#f4ead0'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(120,90,50,.25)'; x.lineWidth = 2; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(i * W / 6, 0); x.lineTo(i * W / 6, H); x.stroke(); } if (croix) { x.strokeStyle = '#b3242c'; x.lineWidth = 20; x.lineCap = 'butt'; x.beginPath(); x.moveTo(W * 0.14, H * 0.14); x.lineTo(W * 0.86, H * 0.86); x.moveTo(W * 0.86, H * 0.14); x.lineTo(W * 0.14, H * 0.86); x.stroke(); x.lineWidth = 9; for (let i = 0; i < 4; i++) { const t = 0.24 + i * 0.17; [[t, t], [1 - t, t]].forEach(([u, v], s) => { x.beginPath(); x.moveTo(W * (u - 0.07), H * (v + (s ? -0.07 : 0.07))); x.lineTo(W * (u + 0.07), H * (v + (s ? 0.07 : -0.07))); x.stroke(); }); } } }) })); };
  [[1.2, 0.85, 0.06, 1.18, 1], [0.78, 0.5, 0.06, 1.94, 0], [0.95, 0.62, 0.73, 1.02, 0], [0.6, 0.4, 0.73, 1.6, 0]].forEach(([l, h, x, y, c]) => { const v = voile(l, h, c); v.position.set(x, y, 0); B.add(v); });
  const la = new THREE.Shape([[-0.42, -0.42], [0.36, -0.2], [0.18, 0.62]].map((q) => new THREE.Vector2(...q))); B.add(maille(new THREE.ShapeGeometry(la), mat('#efe2c2', { side: THREE.DoubleSide, det: false }), { p: [-0.86, 1.3, 0.03] }));
  const f = drapeau(['#f6f0dc'], { l: 0.42, h: 0.24, mat: 0.42, r: 0.008, dessin: (x) => { x.strokeStyle = '#b3242c'; x.lineWidth = 15; x.beginPath(); x.moveTo(8, 8); x.lineTo(184, 120); x.moveTo(184, 8); x.lineTo(8, 120); x.stroke(); } }); f.position.set(0.05, 2.45, 0); B.add(f); B.scale.setScalar(1.08); G.add(B);
  const pl = groupe(), oi = [0, 1, 2].map((i) => { const o = maille(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [0.2, 0.09], [0.14, 0], [0, -0.03], [-0.14, 0], [-0.2, 0.09]].map((q) => new THREE.Vector2(...q)))), mat('#ffffff', { side: THREE.DoubleSide }), { ombre: false }); pl.add(o); return o; }); G.add(pl);
  return { g: G, R: 2.35, cy: 0.35, tangage: 0.15, lacet: 0.35, jour: { c: '#fff0cc', f: 3.6, ciel: '#e4f2fa', sol: '#4a7a88', a: 1.6, pos: [4, 4, 4] }, maj: (t) => { const A = g.attributes.position; for (let i = 0; i < A.count; i++) A.setY(i, vague(A.getX(i), A.getZ(i), t) * lisse(w, w * 0.85, Math.hypot(A.getX(i), A.getZ(i)))); A.needsUpdate = true; g.computeVertexNormals(); B.position.y = -0.72 + 0.03 * Math.sin(t * 1.1); B.rotation.z = 0.035 * Math.sin(t * 0.9); B.rotation.x = 0.045 * Math.sin(t * 0.7 + 1); f.userData.maj(t); oi.forEach((o, i) => { const a = t * 0.3 + i * 0.5; o.position.set(Math.cos(a) * 1.7, 1.9 + 0.2 * Math.sin(t + i), Math.sin(a) * 1.7); o.rotation.y = -a; o.scale.y = 0.6 + 0.9 * Math.sin(t * 5 + i * 2); }); } };
};

S.anvers = () => {
  const s = socle({ dessus: '#a89a7c', dessus2: '#97886a', flanc: '#6a5a48', relief: 0.04 }), G = groupe(s), b = bati({ mur: 'pierre' }), y = -1.1, C = ['#a84c36', '#c9884a', '#8f4436', '#d3b27a', '#b5623e'];
  // L'Escaut au premier plan, la ville derrière
  const eauG = new THREE.CircleGeometry(2.5, 80, Math.PI + 0.12, Math.PI - 0.24); eauG.rotateX(-Math.PI / 2); G.add(maille(eauG, new THREE.MeshPhysicalMaterial({ color: '#5f8f98', roughness: 0.12, clearcoat: 1 }), { p: [0, -1.0, 0.0], ombre: false }));
  b.boite([4.75, 0.24, 0.2], [0, -1.12, 0.3], '#8a7e6c');
  for (let i = 0; i < 7; i++) pignon(b, { p: [-1.74 + i * 0.58, y, -0.1], w: 0.54, h: 0.62 + 0.13 * ((i * 5) % 4), d: 0.55, c: C[i % 5], toit: i % 2 ? '#6a3c32' : '#4f4a4a', marches: 4 + (i % 2) });
  for (let i = 0; i < 5; i++) pignon(b, { p: [-1.25 + i * 0.62, y, -0.95], w: 0.56, h: 0.72 + 0.1 * ((i * 3) % 4), d: 0.55, c: C[(i + 2) % 5] });
  // Cathédrale : une seule flèche achevée
  b.dans([0.25, y, -1.6], 0, 1.05, () => { const g = '#d8ccb4', v = '#3a444c'; b.boite([0.8, 0.95, 0.9], [0.35, 0, 0], g).toit(0.8, 0.42, 0.95, [0.35, 0.95, 0], '#5a6470').boite([0.36, 1.75, 0.36], [-0.25, 0, 0.1], g); [0.75, 1.15].forEach((q) => [0, 1, 2, 3].forEach((f) => b.dans([-0.25, q, 0.1], f * Math.PI / 2, 1, () => b.vitre(0, 0, 0.15, 0.33, 'ogive', 0.18, v)))); b.cyl(0.18, 0.14, 0.42, [-0.25, 1.75, 0.1], g, { n: 8 }).cyl(0.12, 0.09, 0.3, [-0.25, 2.17, 0.1], g, { n: 8 }).cone(0.09, 0.62, [-0.25, 2.47, 0.1], g, { n: 8 }); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([i, j]) => b.cone(0.045, 0.42, [-0.25 + i * 0.16, 1.75, 0.1 + j * 0.16], g, { n: 6 })); });
  // Le pont de bateaux de Farnèse
  for (let i = 0; i < 9; i++) { const z = 0.62 + i * 0.2, x = 0.85 + i * 0.02; if (Math.hypot(x, z) > 2.4) break; b.dans([x, -1.02, z], 0, 1, () => b.geo(new THREE.CylinderGeometry(0.1, 0.06, 0.12, 12), '#6a4630', [0, 0.04, 0], undefined, [3.1, 1, 0.75])); }
  b.boite([0.26, 0.035, 1.95], [0.86, -0.9, 1.35], '#a8804c'); [0.73, 0.99].forEach((x) => { for (let i = 0; i < 10; i++) b.boite([0.02, 0.15, 0.02], [x, -0.88, 0.45 + i * 0.2], '#7a5634'); b.boite([0.018, 0.018, 1.95], [x, -0.75, 1.35], '#7a5634'); });
  for (let i = 0; i < 5; i++) figurine(b, { p: [0.86, -0.87, 0.62 + i * 0.3], ry: Math.PI / 2, h: 0.32, habit: '#c9a13c', bas: '#8a2a24', coiffe: 'casque', coiffeC: '#b8bec2', outil: 'pique' });
  // Une famille s'en va, une barque l'attend
  const bq = bati(); bq.geo(new THREE.CylinderGeometry(0.16, 0.09, 0.15, 14), '#7a5030', [-1.05, -0.95, 1.05], [0, 0.3, 0], [2.6, 1, 1]).barre([-1.05, -0.95, 1.05], [-1.05, -0.05, 1.05], 0.014, '#5a3a24').geo(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [0.4, 0.06], [0, 0.62]].map((q) => new THREE.Vector2(...q)))), '#efe4ca', [-1.03, -0.75, 1.05], [0, 0.3, 0]).geo(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [0.4, 0.06], [0, 0.62]].map((q) => new THREE.Vector2(...q)))), '#efe4ca', [-1.03, -0.75, 1.045], [0, Math.PI + 0.3, 0], [-1, 1, 1]);
  figurine(bq, { p: [-1.27, -0.92, 1.12], h: 0.3, habit: '#3a4a5a', coiffe: 'chapeau', coiffeC: '#1c1814' }); figurine(bq, { p: [-0.85, -0.92, 1.0], ry: 2.6, h: 0.28, habit: '#8a3a3a', robe: true, bas: '#6a2c30', coiffeC: '#f2ecdc' });
  const gens = b.fini(), bm = bq.fini(), bo = groupe(bm); bm.position.set(1.05, 0.95, -1.05); bo.position.set(-1.05, -0.95, 1.05); G.add(gens, bo);
  const f = [fumee(-1.6, -0.1, -0.7, 1.7, 0.3, '#6a625c', 16, 0.7), fumee(1.65, -0.1, -0.9, 1.5, 0.26, '#7a726a', 16, 0.6)]; G.add(...f);
  return { g: G, R: 2.35, cy: 0.0, tangage: 0.25, lacet: -0.15, jour: { ...GRIS, c: '#ffe2b8', f: 3, pos: [-4, 4, 4] }, maj: tout(...f, foule(gens, (g, i, t) => passage(g, -0.87, [0.86, 2.28], [0.86, 0.42], 0.16, i * 2.1, t)), (t) => { bo.position.x = -1.05 - 0.35 * lisse(1, 14, t) + 0.05 * Math.sin(t * 0.4); bo.position.z = 1.05 + 0.2 * lisse(1, 14, t); bo.position.y = -0.95 + 0.012 * Math.sin(t * 1.3); bo.rotation.z = 0.05 * Math.sin(t * 1.1); bo.rotation.x = 0.04 * Math.sin(t * 0.8 + 1); }) };
};

S.waterloo = () => {
  const s = socle({ dessus: '#b8a955', dessus2: '#8fa04c', flanc: '#6e5236', relief: 0.09 }), G = groupe(s), b = bati(), h = (x, z) => s.h(x, z);
  const cx = -0.35, cz = -0.75, H = 1.55, y0 = -1.13; b.cyl(1.32, 0.16, H, [cx, y0, cz], '#6f9a45', { n: 56 }).boite([0.4, 0.2, 0.3], [cx, y0 + H, cz], '#b8b2a4').boite([0.3, 0.14, 0.2], [cx, y0 + H + 0.2, cz], '#cfc9ba');
  for (let i = 0; i < 34; i++) { const k = i / 34; b.boite([0.13, 0.05, 0.06], [cx + 0.02, y0 + k * H - 0.015, cz + 1.34 - k * 1.17], '#d8d0bc'); }
  // Lion de fonte, patte sur le globe
  const l = '#4e5650', li = creature([ell([0, 0.52, 0], [0.42, 0.18, 0.15], l), ell([0.3, 0.6, 0], [0.24, 0.26, 0.19], l, { k: 0.08 }), ell([0.5, 0.86, 0], [0.17, 0.18, 0.15], l, { k: 0.08 }), ell([0.4, 0.8, 0], [0.24, 0.27, 0.22], '#3f4742', { k: 0.05 }), ell([0.66, 0.82, 0], [0.09, 0.075, 0.075], l, { k: 0.03 }), ell([0.47, 1.03, 0.11], [0.04, 0.045, 0.025], l, { m: 1, k: 0.02 }), cap([0.36, 0.5, 0.1], [0.38, 0.03, 0.1], 0.075, 0.055, l), cap([0.36, 0.5, -0.1], [0.62, 0.3, -0.1], 0.075, 0.05, l), ell([0.66, 0.15, -0.1], [0.14, 0.14, 0.14], '#5f6862', { k: 0.01 }), cap([-0.32, 0.5, 0.1], [-0.36, 0.03, 0.11], 0.1, 0.055, l, { m: 1 }), cap([-0.4, 0.58, 0], [-0.62, 0.4, 0], 0.03, 0.025, l), cap([-0.62, 0.4, 0], [-0.7, 0.62, 0], 0.025, 0.05, l)], { n: 100, rug: 0.55, s: 0.4 }); li.position.set(cx, y0 + H + 0.34, cz); G.add(li);
  // Carré anglais à gauche, colonne française à droite
  for (let i = 0; i < 9; i++) { const x = -1.85 + (i % 3) * 0.24 + Math.floor(i / 3) * 0.1, z = 0.35 + Math.floor(i / 3) * 0.33; figurine(b, { p: [x, h(x, z), z], ry: -0.15, h: 0.42, habit: '#b8262c', bas: '#d8d4c8', coiffe: 'chapeau', coiffeC: '#1c1a1a', outil: 'fusil' }); }
  for (let i = 0; i < 9; i++) { const x = 1.3 + (i % 3) * 0.24 + Math.floor(i / 3) * 0.02, z = -0.1 + Math.floor(i / 3) * 0.36; figurine(b, { p: [x, h(x, z), z], ry: Math.PI - 0.1, h: 0.42, habit: '#27407f', bas: '#ece8dc', coiffe: 'bonnet', coiffeC: '#1c1a1a', outil: 'fusil' }); }
  const TI = [[0.95, 1.25, Math.PI + 0.25, 1.5], [1.45, 1.5, Math.PI + 0.25, 3.1], [-1.15, 1.6, 0.2, 4.6]].map(([x, z, ry, dep]) => { const q = bati(); canon(q, [0, 0, 0], 0, 1.05); const m = groupe(q.fini()); m.position.set(x, h(x, z), z); m.rotation.y = ry; G.add(m); const d = [Math.cos(ry), -Math.sin(ry)]; return { m, x, z, d, dep, per: 5.4, r: 0.17, p: [x + d[0] * 0.5, h(x, z) + 0.32, z + d[1] * 0.5] }; });
  const gens = b.fini(); G.add(gens);
  // Le carré tire par rangs, la colonne française avance puis répond.
  const FU = gens.userData.gens.map((f, i) => { const g = i < 9, r = Math.floor((i % 9) / 3); return { p: [f.x0 + (g ? 0.2 : -0.2), f.y0 + 0.36, f.z0], d: g ? [1, 0.15] : [-1, 0.1], dep: (g ? 2.2 : 8.2) + r * 1.5 + (i % 3) * 0.08, per: 6, r: 0.055, vie: 1.8 }; });
  const e = herbe(s, 420, ['#d8bf58', '#c4a848', '#a8ac50'], [1.1, 2.42], 0.22), F = [salves(TI), salves(FU, '#efeae0', 5)]; G.add(e, ...F);
  const d1 = drapeau(FR3, { l: 0.42, h: 0.3, mat: 0.95, r: 0.01 }); d1.position.set(1.92, h(1.92, 0.1), -0.25); G.add(d1);
  return { g: G, R: 2.35, cy: -0.05, tangage: 0.23, lacet: 0.1, jour: { ...GRIS, c: '#ffeccc', f: 3 }, maj: tout(e, d1, ...F, (t) => TI.forEach((q) => { const k = 0.16 * recul(t, q); q.m.position.x = q.x - q.d[0] * k; q.m.position.z = q.z - q.d[1] * k; }), foule(gens, (g, i, t) => { if (i >= 9) avancer(g, h, [Math.min(2.2, g.x0 + 0.5), g.z0], [g.x0, g.z0], 0.3, 6, t); const v = Math.max(0, 1 - recul(t, FU[i]) * 1.2), q = t > FU[i].dep - 1 ? (t - FU[i].dep + 1) % 6 : 9, k = lisse(0, 0.7, q) * (1 - lisse(1.6, 2.4, q)); g.droit = 0.55 * k + 0.12 * (1 - v); g.gauche = 1.15 * k; g.penche = 0.08 * k - 0.1 * (1 - v) * k; })) };
};
const FR3 = ['#1f3f8f', '#f6f4ee', '#d3242f'];

S.barricade = () => {
  const s = socle({ dessus: '#a39a8c', dessus2: '#8f8678', flanc: '#5a4e42', relief: 0.03 }), G = groupe(s), b = bati({ mur: 'pierre' }), y = -1.1, C = ['#d8c49a', '#e6d6b4', '#cbb083', '#dcc8a8'];
  // Maisons bruxelloises
  for (let i = 0; i < 6; i++) { const x = -1.68 + i * 0.67, H = 1.35 + 0.18 * ((i * 7) % 3); b.boite([0.65, H, 0.6], [x, y, -1.15], C[i % 4]).toit(0.65, 0.34, 0.66, [x, y + H, -1.15], '#5a4a48'); for (let j = 0; j < 3; j++) [-0.17, 0.17].forEach((u) => b.vitre(x + u, y + 0.14 + j * H * 0.32, 0.17, 0.3, j === 1 ? 'plein' : 'droit', -0.846, '#f6f0e0').vitre(x + u, y + 0.165 + j * H * 0.32, 0.12, 0.25, j === 1 ? 'plein' : 'droit', -0.838, '#3a4650')); }
  for (let i = 0; i < 170; i++) { const [x, z] = disque(0.2, 2.3); if (z > -0.8) b.boite([0.12, 0.03, 0.09], [x, s.h(x, z) - 0.012, z], ['#b3aa9a', '#968c7c', '#a59c8c'][i % 3], [0, alea(0, 3), 0]); }
  // La barricade : pavés, tonneaux, charrette
  for (let i = 0; i < 150; i++) { const k = alea(), x = alea(-1.75, 1.75), hh = 0.52 * (1 - (x / 2.1) ** 2); b.boite([0.17, 0.12, 0.14], [x, y + k * hh, 0.35 + alea(-1, 1) * 0.34 * (1.1 - k)], ['#8d8475', '#a2998a', '#7a7164'][i % 3], [alea(-0.3, 0.3), alea(0, 3), alea(-0.3, 0.3)]); }
  [[-1.2, 0.3], [-0.85, 0.42], [0.75, 0.3], [1.4, 0.25]].forEach(([x, z], i) => b.cyl(0.13, 0.13, 0.36, [x, y + 0.36, z], '#8a5a34', { n: 14, r: [i % 2 ? 1.4 : 0.1, 0, i % 2 ? 0.3 : 0.1] }).cyl(0.137, 0.137, 0.03, [x, y + (i % 2 ? 0.36 : 0.46), z], '#3a3a3a', { n: 14, r: [i % 2 ? 1.4 : 0.1, 0, i % 2 ? 0.3 : 0.1] }));
  b.dans([0.05, y + 0.52, 0.35], [0.25, 0.1, 0.2], 1, () => { b.boite([0.95, 0.06, 0.45], [0, 0, 0], '#9a6a3c').boite([0.95, 0.2, 0.04], [0, 0.04, 0.22], '#8a5a30').boite([0.95, 0.2, 0.04], [0, 0.04, -0.22], '#8a5a30'); roue(b, 0.27, [0.25, 0.02, 0.3], '#6a4428'); roue(b, 0.27, [0.25, 0.02, -0.3], '#6a4428'); });
  // Insurgés en blouse bleue
  [[-1.35, 1.15, 'chapeau', '#2f4f86', 'fusil'], [-0.75, 1.0, 'bonnet', '#3f64a0', 'fusil'], [0.6, 1.1, 'chapeau', '#2f4f86', 'pique'], [1.25, 1.2, 'bonnet', '#7a4a34', 'fusil'], [0.05, 1.55, 'chapeau', '#3a3a44', null], [-1.9, 0.75, 'bonnet', '#3f64a0', 'pique']].forEach(([x, z, co, c, o], i) => figurine(b, { p: [x, s.h(x, z), z], ry: Math.PI / 2 + alea(-0.5, 0.5), h: 0.74, habit: c, bas: ['#7a6a54', '#4a4a52'][i % 2], coiffe: co, coiffeC: ['#1c1a1c', '#a8322c'][i % 2], outil: o, bras: o ? 'long' : 'leve' }));
  figurine(b, { p: [0.05, y + 0.72, 0.3], ry: 0.2, h: 0.78, habit: '#2f4f86', bas: '#5a5048', coiffe: 'chapeau', coiffeC: '#1c1a1c', bras: 'leve' });
  const gens = b.fini({ roughness: 0.92 }), TI = [[0, 1.6], [1, 3.4], [3, 5.1]].map(([n, dep]) => { const f = gens.userData.gens[n], d = [Math.cos(f.ry), -Math.sin(f.ry)]; return { n, dep, per: 6.2, p: [f.x0 + d[0] * 0.42, f.y0 + 0.66, f.z0 + d[1] * 0.42], d, r: 0.075, vie: 2 }; }), sa = salves(TI); G.add(gens, sa);
  const f = drapeau(['#16130f', '#f5c829', '#d8202e'], { l: 1.05, h: 0.72, mat: 1.75, horizontal: false }); f.position.set(0.2, y + 0.98, 0.45); f.rotation.z = -0.1; G.add(f);
  const q = [fumee(-1.5, -0.3, -0.2, 1.8, 0.28, '#cfc6ba', 14, 0.5), fumee(1.6, -0.4, -0.2, 1.6, 0.25, '#d8d0c4', 14, 0.4)]; G.add(...q);
  return { g: G, R: 2.35, cy: 0.1, tangage: 0.17, jour: { ...JOUR, c: '#ffe8c4' }, maj: tout(f, ...q, sa, foule(gens, (g, i, t) => {
    const q = TI.find((x) => x.n === i);
    if (q) { const c = (t + 6.2 - q.dep) % 6.2, k = 1 - lisse(1.2, 2, c) + lisse(4.4, 5.2, c), r = recul(t, q); g.plie = 0.75 * (1 - k); g.droit = 0.5 * k + 0.12 * r; g.gauche = 1.1 * k; g.penche = 0.1 - 0.12 * r; }
    else if (i === 4 || i === 6) { const c = Math.sin(t * 3.2 + i); g.droit = 0.28 * c; g.gauche = i === 6 ? 2.3 + 0.2 * c : 0; g.penche = 0.05 * c; }
    else { const c = Math.max(0, Math.sin(t * 2 + i)); g.droit = 0.25 * c; g.y = g.y0 + 0.02 * c; }
  })) };
};

S.premierTrain = () => {
  const s = socle({ dessus: '#7f9c4c', dessus2: '#97a856', flanc: '#6e5238', relief: 0.07 }), G = groupe(s), b = bati(), R = 1.72, y = -1.02;
  for (let i = 0; i < 84; i++) { const a = i / 84 * TAU; b.boite([0.44, 0.045, 0.075], [Math.cos(a) * R, y - 0.045, Math.sin(a) * R], '#6e4a30', [0, -a, 0]); }
  b.geo(new THREE.RingGeometry(R - 0.32, R + 0.32, 80).rotateX(-Math.PI / 2), '#a59b8a', [0, y - 0.045, 0]); [R - 0.13, R + 0.13].forEach((r) => b.geo(new THREE.TorusGeometry(r, 0.016, 6, 120).rotateX(Math.PI / 2), '#8f979c', [0, y + 0.012, 0]));
  // Une ville au milieu : la tour Saint-Rombaut de Malines
  b.dans([0.05, -1.12, -0.15], 0, 0.98, () => { const g = '#d6c6a2', v = '#3f474c'; b.boite([0.95, 0.62, 0.5], [0.5, 0, 0], g).toit(0.95, 0.32, 0.54, [0.5, 0.62, 0], '#5a6470').boite([0.52, 1.7, 0.52], [-0.1, 0, 0], g).creneaux(0.54, 0.54, [-0.1, 1.7, 0], '#e4d6b4', 0.06, 0.13); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([i, j]) => b.boite([0.12, 1.55, 0.12], [-0.1 + i * 0.25, 0, j * 0.25], '#e0d2ae')); [[0.6, 0.5], [1.18, 0.42]].forEach(([q, k]) => [0, 1, 2, 3].forEach((f) => b.dans([-0.1, q, 0], f * Math.PI / 2, 1, () => b.vitre(0, 0, 0.2, k, 'ogive', 0.262, v)))); b.vitre(-0.1, 0, 0.2, 0.42, 'ogive', 0.262, '#4a3222'); });
  pignon(b, { p: [-0.85, -1.12, 0.25], ry: 0.5, w: 0.42, h: 0.5, d: 0.45, c: '#b85a3e' }); pignon(b, { p: [-0.35, -1.12, 0.62], ry: 0.15, w: 0.42, h: 0.42, d: 0.42, c: '#d8a860' }); pignon(b, { p: [0.35, -1.12, 0.66], ry: -0.15, w: 0.42, h: 0.52, d: 0.42, c: '#a84c3a' }); pignon(b, { p: [0.95, -1.12, 0.35], ry: -0.6, w: 0.4, h: 0.44, d: 0.42, c: '#cbb07a' });
  G.add(b.fini());
  const loco = bati(), n = '#2f5a44', cu = '#d9a03c', fe = '#2a2a2c'; // avance vers +x
  loco.boite([0.72, 0.06, 0.26], [0, 0.17, 0], '#8a2c24').geo(new THREE.CylinderGeometry(0.135, 0.135, 0.56, 24), n, [0.02, 0.36, 0], [0, 0, Math.PI / 2]); [-0.2, -0.04, 0.12, 0.27].forEach((x) => loco.geo(new THREE.TorusGeometry(0.138, 0.009, 8, 28), cu, [x, 0.36, 0], [0, Math.PI / 2, 0]));
  loco.cyl(0.145, 0.145, 0.1, [0.32, 0.31, 0], fe, { r: [0, 0, Math.PI / 2] }).cyl(0.05, 0.05, 0.52, [0.32, 0.42, 0], fe).cyl(0.055, 0.085, 0.07, [0.32, 0.92, 0], fe).cyl(0.13, 0.13, 0.26, [-0.3, 0.26, 0], cu).boule(0.13, [-0.3, 0.52, 0], cu, [1, 0.8, 1]).cyl(0.035, 0.035, 0.12, [0.05, 0.48, 0], cu).boule(0.045, [0.05, 0.6, 0], cu).boite([0.2, 0.035, 0.3], [-0.45, 0.17, 0], '#6a4428');
  figurine(loco, { p: [-0.46, 0.2, 0.05], h: 0.42, habit: '#3a4a6a', coiffe: 'chapeau', coiffeC: '#1c1a1a', bras: 'avant' });
  const voit = (c, toit, C2) => { const w = bati(); w.boite([0.6, 0.05, 0.3], [0, 0.16, 0], '#3a2c22').boite([0.58, 0.16, 0.3], [0, 0.21, 0], c).boite([0.6, 0.02, 0.32], [0, 0.36, 0], '#e8c860'); if (toit) { w.boite([0.62, 0.03, 0.34], [0, 0.62, 0], '#4a3a30'); [-0.28, 0, 0.28].forEach((x) => [0.14, -0.14].forEach((z) => w.boite([0.02, 0.27, 0.02], [x, 0.36, z], '#4a3a30'))); } [-0.15, 0.13].forEach((x, i) => [0.07, -0.07].forEach((z, j) => figurine(w, { p: [x, 0.2, z], ry: 0, h: 0.34, habit: C2[i * 2 + j], coiffe: (i + j) % 2 ? 'chapeau' : null, coiffeC: '#2a2020' }))); return w; };
  const W = [loco, voit('#c9a13c', true, ['#7a2c3a', '#3a5a4a', '#4a4a6a', '#8a5a34']), voit('#a8322c', false, ['#e0d2b0', '#3a4a6a', '#8a3a3a', '#5a6a3a']), voit('#2f5a84', false, ['#c98a3c', '#6a3a5a', '#e0d8c4', '#3f6a4a'])].map((w, i) => {
    const g = groupe(w.fini({ roughness: 0.6 })), ro = [];
    (i ? [[-0.2, 0.085], [0.2, 0.085]] : [[-0.24, 0.1], [0.02, 0.14], [0.27, 0.1]]).forEach(([x, r]) => [0.13, -0.13].forEach((z) => { const k = bati(); roue(k, r, [0, 0, 0], i ? '#4a3426' : '#8a2c24', 0.028, 8); const m = k.fini(); m.position.set(x, r + 0.01, z); g.add(m); ro.push([m, r]); }));
    G.add(g); return { g, ro, a: i ? 0.13 + i * 0.4 : 0 };
  });
  const v = bouffees(18, mat('#f4f0e8', { roughness: 1 }), () => {}), ph = Array.from({ length: 18 }, (_, i) => i / 18), e = herbe(s, 160, ['#94ae52', '#7a9844'], [2.08, 2.45], 0.16); G.add(v, e);
  const V = 0.24;
  return { g: G, R: 2.35, cy: -0.05, tangage: 0.3, jour: JOUR, maj: (t) => { e.userData.maj(t); const a0 = 1.1 - t * V; W.forEach(({ g, ro, a }) => { const f = a0 + a; g.position.set(Math.cos(f) * R, y + 0.02, Math.sin(f) * R); g.rotation.y = -f + Math.PI / 2; ro.forEach(([m, r]) => { m.rotation.z = -t * V * R / r; }); }); v.placer((o, i) => { const k = (ph[i] + t * 0.2) % 1, f = a0 - 0.18 + k * 5 * V; o.position.set(Math.cos(f) * R + 0.1 * Math.sin(i * 3), y + 1.0 + k * 0.9, Math.sin(f) * R); o.scale.setScalar((0.045 + 0.16 * k) * (1 - lisse(0.65, 1, k)) + 0.001); }); } };
};

S.congo = () => {
  // Des paniers de caoutchouc et une balance, dans une clairière vide.
  const s = socle({ dessus: '#7a4a30', dessus2: '#5f5a34', flanc: '#4a2c20', relief: 0.08 }), G = groupe(s), b = bati({ toit: 'chaume' }), h = (x, z) => s.h(x, z);
  b.cyl(0.05, 0.035, 1.75, [0, h(0, 0.3), 0.3], '#5a3a26').cone(0.05, 0.12, [0, 0.6, 0.3], '#5a3a26'); const fl = bati().barre([-0.85, 0, 0], [0.85, 0, 0], 0.028, '#5a3a26', 8), PL = [bati(), bati()]; PL.forEach((b, j) => { const x = 0, y = 0, z = -1.02; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.barre([x, y, 0], [x + Math.cos(a) * 0.28, z, Math.sin(a) * 0.28], 0.006, '#2a2220', 4); } b.cyl(0.3, 0.32, 0.03, [x, z - 0.02, 0], '#8a7a60', { n: 24 }); });
  const panier = (x, y, z, r, bp = b) => { bp.cyl(r * 0.72, r, r * 1.35, [x, y, z], '#b98a4c', { n: 18 }); for (let i = 0; i < 4; i++) bp.geo(new THREE.TorusGeometry(r * (0.75 + i * 0.085), r * 0.05, 6, 24), i % 2 ? '#8f6432' : '#d0a464', [x, y + r * (0.15 + i * 0.38), z], [Math.PI / 2, 0, 0]); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * 0.62 * Math.sqrt(i / 9); bp.boule(r * 0.3, [x + Math.cos(a) * q, y + r * 1.35 + (i < 3 ? r * 0.25 : 0), z + Math.sin(a) * q], ['#2c2623', '#3a322e', '#1f1b1a'][i % 3], undefined, 10); } };
  panier(0, -1.01, 0, 0.2, PL[0]); PL[1].boite([0.2, 0.2, 0.2], [-0.05, -1.01, -0.02], '#5f6468').boite([0.13, 0.13, 0.13], [0.1, -1.01, 0.1], '#70767a').cyl(0.05, 0.05, 0.04, [-0.05, -0.81, -0.02], '#5f6468'); const FL = groupe(fl.fini()), PG = PL.map((p) => groupe(p.fini())); FL.position.set(0, 0.59, 0.3); G.add(FL, ...PG);
  [[-1.55, 0.75, 0.3], [-1.15, 1.35, 0.34], [-0.4, 1.35, 0.27], [0.35, 1.55, 0.33], [1.1, 1.2, 0.29], [1.65, 0.6, 0.33], [-1.95, 0.05, 0.26], [0.95, 1.85, 0.24]].forEach(([x, z, r]) => panier(x, h(x, z) - 0.02, z, r));
  // Forêt sombre, lianes
  const T = []; for (let i = 0; i < 13; i++) { const a = Math.PI + 0.15 + i / 12 * (Math.PI - 0.3), r = i % 2 ? 2.1 : 1.65, x = Math.cos(a) * r, z = Math.sin(a) * r; T.push([x, z]); b.cyl(0.1, 0.06, 2.5, [x, h(x, z) - 0.05, z], ['#4a382a', '#5a4634'][i % 2], { n: 9 }); for (let j = 0; j < 5; j++) { const f = j * 1.26 + i; b.houppe(0.42, [x + Math.cos(f) * 0.3, 1.35 + 0.18 * Math.sin(j * 2 + i), z + Math.sin(f) * 0.3], ['#2c4a30', '#35583a', '#274028'][(i + j) % 3], [1, 0.62, 1], 90); } }
  G.add(b.fini({ roughness: 0.95 }));
  for (let i = 0; i < T.length - 2; i += 2) { const [a, c] = [T[i], T[i + 2]]; G.add(tube([[a[0], 1.1, a[1]], [(a[0] + c[0]) / 2, 0.2 + 0.2 * (i % 3), (a[1] + c[1]) / 2 + 0.15], [c[0], 1.15, c[1]]], 0.018, mat('#4f5a34', { roughness: 1 }))); }
  const m = mat('#2f5434', { side: THREE.DoubleSide, roughness: 0.8 }), F = semis(feuille(0.5, 0.12, 0.5), m, 110, (o, i) => { const k = i % 11, c = T[Math.floor(i / 11) % T.length], a = k / 11 * TAU; const x = c[0] * 0.9, z = c[1] * 0.9; o.position.set(x, h(x, z), z); o.rotation.set(0.75, a, 0, 'YXZ'); o.scale.setScalar(alea(0.7, 1.15)); return ['#3f6a40', '#2f5434'][i % 2]; });
  const br = points(70, () => ({ p: [alea(-2.2, 2.2), alea(-0.9, 1), alea(-1.8, 1.8)], c: '#f0d8b0', s: alea(0.6, 1.4) }), 'p.x += sin(uT*.12+aG*40.)*.5; al = .16;'); G.add(F, br);
  return { g: G, R: 2.35, cy: -0.05, tangage: 0.15, jour: { c: '#ffd9a8', f: 3.4, ciel: '#c8d4c0', sol: '#6a4430', a: 2.0, pos: [-3, 3.4, 4] }, maj: tout(br, (t) => { const a = 0.085 + 0.05 * Math.sin(t * 0.7) + 0.16 * Math.exp(-t * 0.35) * Math.cos(t * 2.1); FL.rotation.z = a; PG.forEach((p, i) => { const k = i ? 1 : -1; p.position.set(k * 0.85 * Math.cos(a), 0.59 + k * 0.85 * Math.sin(a), 0.3); p.rotation.z = 0.05 * Math.sin(t * 1.6 + i); p.rotation.x = 0.03 * Math.sin(t * 1.3 + i * 2); }); }) };
};

const coquelicot = () => sculpter([...[0, 1, 2, 3].map((i) => ell([Math.cos(i * 1.57) * 0.06, 0.56, Math.sin(i * 1.57) * 0.06], [0.075, 0.03, 0.075], '#d8241f', { k: 0.004 })), ell([0, 0.585, 0], [0.028, 0.022, 0.028], '#1c1210', { k: 0.003 }), cap([0, 0, 0], [0, 0.54, 0], 0.008, 0.008, '#5a7a3c', { k: 0.004 })], { n: 40 });
S.ypres = () => {
  const s = socle({ dessus: '#6a553c', dessus2: '#5a4a38', flanc: '#3a2c22', relief: 0.16, freq: 1.7 }), G = groupe(s), b = bati({ mur: 'pierre' }), h = (x, z) => s.h(x, z);
  // Tranchée
  const tr = '#8a6a44'; for (let i = 0; i < 15; i++) { const x = -1.75 + i * 0.25, z = 0.18 * Math.sin(i * 0.9), y = h(x, z); [-0.22, 0.22].forEach((d) => { b.boite([0.23, 0.36, 0.04], [x, y - 0.12, z + d], tr); for (let j = 0; j < 2; j++) b.boule(0.11, [x + (j ? 0.07 : -0.05), y + 0.27 + j * 0.05, z + d * 1.45], ['#a8946c', '#96835c'][j], [1.25, 0.55, 0.8], 10); }); b.boite([0.2, 0.03, 0.36], [x, y + 0.005, z], '#6a4e32'); }
  // Arbres brisés et barbelés
  [[-1.5, -1.2, 1.5], [-0.75, -1.6, 1.9], [0.2, -1.35, 1.3], [1.0, -1.65, 1.75], [1.65, -1.0, 1.2], [-2.0, -0.6, 0.9]].forEach(([x, z, H], i) => { const y = h(x, z) - 0.05; b.cyl(0.075, 0.035, H, [x, y, z], '#2f2722', { n: 7, r: [0, 0, 0.07 * (i % 2 ? 1 : -1)] }).barre([x, y + H * 0.55, z], [x + 0.28 * (i % 2 ? 1 : -1), y + H * 0.8, z + 0.05], 0.022, '#2f2722').barre([x, y + H * 0.75, z], [x - 0.18 * (i % 2 ? 1 : -1), y + H * 0.92, z], 0.016, '#2f2722'); });
  for (let i = 0; i < 6; i++) { const x = -1.6 + i * 0.62, z = -0.72; b.barre([x - 0.1, h(x, z), z], [x + 0.1, h(x, z) + 0.4, z], 0.014, '#3a3430').barre([x + 0.1, h(x, z), z], [x - 0.1, h(x, z) + 0.4, z], 0.014, '#3a3430'); }
  // Ruine de la Halle aux draps
  G.add(b.fini({ roughness: 1 }));
  for (let j = 0; j < 3; j++) G.add(tube(Array.from({ length: 26 }, (_, i) => { const x = -1.6 + i * 0.124; return [x, h(x, -0.72) + 0.14 + j * 0.1 + 0.03 * Math.sin(i * 2.1), -0.72 + 0.05 * Math.cos(i * 2.6 + j)]; }), 0.005, mat('#4a4440'), { ombre: false }));
  const c = bati(); for (let i = 0; i < 9; i++) { const x = -1.6 + (i % 5) * 0.78 + (i > 4 ? 0.39 : 0), z = 1.05 + (i > 4 ? 0.55 : 0); if (Math.hypot(x, z) > 2.3) continue; c.dans([x, h(x, z) - 0.03, z], [0, 0, alea(-0.05, 0.05)], 1, () => c.boite([0.065, 0.55, 0.05], [0, 0, 0], '#efe9db').boite([0.32, 0.065, 0.05], [0, 0.35, 0], '#efe9db')); } G.add(c.fini());
  const m = mat('#fff', { vertexColors: true, roughness: 0.7 }), v = onduler(m, { axe: 'x', selon: 'y', amp: 0.1, freq: 1, vit: 1.7, depuis: 0 });
  G.add(semis(coquelicot(), m, 130, (o) => { let x, z; do [x, z] = disque(0.6, 2.4); while (z < 0.55); o.position.set(x, h(x, z) - 0.03, z); o.rotation.set(alea(-0.15, 0.15), alea(0, 6), alea(-0.15, 0.15)); o.scale.setScalar(alea(0.4, 0.75)); }));
  const e = herbe(s, 150, ['#6f7a44', '#7f8a4c'], [0.8, 2.4], 0.15), br = [fumee(-1.2, -0.95, -1.0, 0.45, 0.34, '#c8c48a', 12, 1.3, 0.05), fumee(-2.0, -0.95, -1.2, 0.4, 0.3, '#bdb97c', 12, 1.2, 0.05)]; G.add(e, ...br);
  return { g: G, R: 2.35, cy: -0.2, tangage: 0.24, jour: { ...GRIS, c: '#ffe6cc', f: 2.5 }, maj: tout(v, e, ...br) };
};

export function char(b, c = '#5f6a3c') {
  const f = '#4c5630', n = '#2c2c26';
  [1, -1].forEach((k) => { b.geo(new THREE.ExtrudeGeometry(new THREE.Shape([[-0.72, 0.1], [-0.52, 0], [0.5, 0], [0.76, 0.17], [0.7, 0.3], [-0.68, 0.3]].map((q) => new THREE.Vector2(...q))), { depth: 0.16, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.01, bevelSegments: 1 }), n, [0, 0.02, k * 0.31 - 0.08]); for (let i = 0; i < 6; i++) b.geo(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 16), f, [-0.45 + i * 0.18, 0.12, k * 0.41], [Math.PI / 2, 0, 0]); });
  b.boite([1.38, 0.22, 0.52], [0, 0.2, 0], c).boite([1.25, 0.12, 0.8], [-0.05, 0.32, 0], c).geo(new THREE.BoxGeometry(0.34, 0.03, 0.78), c, [0.66, 0.33, 0], [0, 0, -0.85]);
  b.cyl(0.32, 0.27, 0.23, [0, 0.44, 0], c, { n: 20 }).boite([0.3, 0.18, 0.34], [-0.25, 0.45, 0], c).cyl(0.1, 0.1, 0.05, [-0.05, 0.67, 0.08], f).geo(new THREE.CylinderGeometry(0.032, 0.04, 0.78, 12), f, [0.62, 0.57, 0], [0, 0, -Math.PI / 2 + 0.05]).geo(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 12), f, [1.0, 0.59, 0], [0, 0, -Math.PI / 2]);
  const e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? 0.045 : 0.11; e[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } b.geo(new THREE.ShapeGeometry(e), '#f4f1e6', [-0.1, 0.42, 0.408], undefined, 0.75, true).geo(new THREE.ShapeGeometry(e), '#f4f1e6', [-0.05, 0.56, 0.31], [-0.2, 0, 0], 0.85, true);
}
S.bastogne = () => {
  const s = socle({ dessus: '#f1f4f6', dessus2: '#dfe7ec', flanc: '#6a625c', relief: 0.14 }), G = groupe(s), b = bati(), h = (x, z) => s.h(x, z);
  const cb = bati(); cb.dans([0, 0, 0], 0, 1.1, () => { char(cb); cb.boite([0.5, 0.03, 0.3], [-0.4, 0.44, 0.1], '#f4f7f8').cyl(0.2, 0.2, 0.025, [0, 0.67, -0.05], '#f4f7f8'); });
  [[-1.75, -0.4, 1.9], [-1.3, -1.25, 2.4], [-0.55, -1.6, 2.7], [0.35, -1.75, 2.3], [1.05, -1.4, 2.6], [1.7, -0.75, 2.0], [-2.1, 0.35, 1.3], [2.05, 0.1, 1.4], [-0.95, -0.75, 1.5], [0.7, -0.85, 1.4]].forEach(([x, z, H]) => sapin(b, x, h(x, z) - 0.05, z, H, '#3c5a50', '#f4f8fa'));
  [[-1.25, 0.6, 0.2], [-0.95, 1.15, -0.1], [-1.55, 1.2, 0.1], [1.45, 1.25, 0.25]].forEach(([x, z, r]) => figurine(b, { p: [x, h(x, z), z], ry: r, h: 0.6, habit: '#6a6844', bas: '#5a5838', coiffe: 'casque', coiffeC: '#4c5232', outil: 'fusil', outilC: '#5a3a24' }));
  for (let i = 0; i < 9; i++) { const a = i * 0.42 + 2.2, x = -1.2 + Math.cos(a) * 0.72, z = 1.0 + Math.sin(a) * 0.6; b.boule(0.12, [x, h(x, z) + 0.03, z], '#b8ab8c', [1.3, 0.6, 0.85], 10); }
  const gens = b.fini({ roughness: 0.9 }), CH = groupe(cb.fini({ roughness: 0.9 })), ec = fumee(0, 0, 0, 0.55, 0.14, '#c8ccd0', 10, -0.3, 0.45); ec.position.set(-0.75, 0.45, 0); CH.add(ec); CH.rotation.order = 'YXZ'; G.add(gens, CH); const ca = -0.35, av = [Math.cos(ca), -Math.sin(ca)];
  const n = points(520, () => ({ p: [alea(-2.8, 2.8), alea(0, 4.4), alea(-2.6, 2.6)], c: '#ffffff', s: alea(0.35, 0.85) }), 'p.y = mod(p.y - uT*.4, 4.4) - 1.3; p.x += sin(uT*.6+aG*40.)*.25; al = .95;', { additif: false }); G.add(n);
  return { g: G, R: 2.35, cy: 0.1, tangage: 0.17, jour: { c: '#f4f0ff', f: 2.6, ciel: '#dce8f4', sol: '#8a98a8', a: 1.7, pos: [-3, 5, 4] }, maj: tout(n, ec, foule(gens, (g, i, t) => { const L = 0.55, c = g.ry; avancer(g, h, [g.x0 - Math.cos(c) * L, g.z0 + Math.sin(c) * L], [g.x0, g.z0], 0.5 + i * 0.35, 7.5 + i * 0.4, t); g.cap = c; g.tete = 0.5 * Math.sin(t * 0.7 + i * 2) * lisse(7, 9, t); }), (t) => {
    // Le char avance lentement dans la neige et suit le relief.
    const k = lisse(0, 1, Math.min(1, t / 9)), d = -0.75 * (1 - k), x = 0.2 + av[0] * d, z = 0.55 + av[1] * d, e = 0.55, a = h(x + av[0] * e, z + av[1] * e), b = h(x - av[0] * e, z - av[1] * e), v = 1 - lisse(0.9, 1, Math.min(1, t / 9)); CH.position.set(x, (a + b + h(x, z)) / 3 - 0.01 + 0.004 * v * Math.sin(t * 23), z); CH.rotation.set(0, ca, Math.atan2(a - b, 2 * e) + 0.006 * v * Math.sin(t * 7));
  }) };
};

S.atomium = () => {
  const s = socle({ dessus: '#7aa050', dessus2: '#8fb05c', flanc: '#6e5a40', relief: 0.03 }), G = groupe(s), b = bati(), A = groupe();
  // Cube centré posé sur une pointe : neuf sphères, vingt tubes
  const L = 0.98, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(0, 1, 0)), P = [new THREE.Vector3()]; for (let i = 0; i < 8; i++) P.push(new THREE.Vector3(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1).multiplyScalar(L / Math.sqrt(3) * 1.12).applyQuaternion(q));
  // Reflets : un ciel peint sert d'environnement au métal
  const env = toile(4, 2, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5f9fd8'); g.addColorStop(0.48, '#f4fbff'); g.addColorStop(0.52, '#8fa878'); g.addColorStop(1, '#4a5a3c'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 22; i++) { x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(alea(0, W), alea(0.08, 0.42) * H, alea(30, 90), alea(8, 22), 0, 0, TAU); x.fill(); } }, 128); env.mapping = THREE.EquirectangularReflectionMapping;
  const m = mat('#eef4f8', { roughness: 0.14, metalness: 0.95, envMap: env, envMapIntensity: 1.25 }), R = 0.235, cy = 0.42;
  const SP = P.map((p) => { const g = groupe(maille(sph(R, 40, 28), m)); g.position.copy(p); A.add(g); return g; }), TU = [];
  const tubeP = (a, z, r) => { const d = z.clone().sub(a), n = [P.indexOf(a), P.indexOf(z)], g = maille(new THREE.CylinderGeometry(r, r, d.length(), 16).translate(0, d.length() / 2, 0), m, { p: a.toArray() }); g.bouts = n; TU.push(g); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); A.add(g); };
  for (let i = 1; i < 9; i++) { tubeP(P[0], P[i], 0.042); for (const k of [1, 2, 4]) if (!((i - 1) & k)) tubeP(P[i], P[i + k], 0.038); }
  const o = P.map((p, i) => [p.y, i]).sort((a, z) => a[0] - z[0]).map((x) => x[1]);
  // Anneaux de hublots
  const v = bati(); { const p = { x: 0, y: 0, z: 0 }; for (let k = 0; k < 2; k++) for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, y = k ? 0.05 : -0.05, r = Math.sqrt(R * R - y * y); v.geo(new THREE.CylinderGeometry(0.013, 0.013, 0.008, 8), '#1f3a52', [p.x + Math.cos(a) * r, p.y + y, p.z + Math.sin(a) * r], [0, -a, Math.PI / 2], 1, true); } } const hu = v.fini({ roughness: 0.3 }); SP.forEach((g) => g.add(new THREE.Mesh(hu.geometry, hu.material)));
  A.position.y = cy; G.add(A);
  const bas = P.filter((p) => p.y < -0.2 && p.y > -0.9), sol = -1.1; bas.forEach((p) => { const f = Math.hypot(p.x, p.z), ux = p.x / f, uz = p.z / f; [0.1, -0.1].forEach((k) => b.barre([p.x - uz * k * 0.4, cy + p.y - 0.18, p.z + ux * k * 0.4], [p.x + ux * 0.28 - uz * k * 1.8, sol, p.z + uz * 0.28 + ux * k * 1.8], 0.03, '#b8c4cc', 8)); });
  b.cyl(0.62, 0.55, 0.16, [0, sol - 0.02, 0], '#dfe6ea', { n: 36 }).cyl(0.68, 0.68, 0.03, [0, sol + 0.13, 0], '#f2f6f8', { n: 36 }).geo(new THREE.RingGeometry(1.0, 1.35, 60).rotateX(-Math.PI / 2), '#d8ccb0', [0, sol + 0.045, 0]);
  for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + 0.1, r = 1.95 + 0.2 * (i % 2); buisson(b, Math.cos(a) * r, sol, Math.sin(a) * r, 0.17 + 0.05 * (i % 3), ['#4f8a40', '#69a04c', '#86b254'][i % 3]); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + alea(-0.1, 0.1), r = alea(1.05, 1.3); figurine(b, { p: [Math.cos(a) * r, sol + 0.04, Math.sin(a) * r], ry: alea(0, 6), h: 0.2, habit: ['#d8443a', '#f0c040', '#3a7ab0', '#f4efe0', '#3f8a6a'][i % 5], bas: ['#3a3a44', '#c9b898'][i % 2], robe: i % 2 === 0 }); }
  const gens = b.fini(); G.add(gens);
  const D = ['#d8443a', '#f0c040', '#3a7ab0', '#f4efe0'].map((c, i) => { const f = drapeau([c], { l: 0.32, h: 0.22, mat: 0.8, r: 0.009 }), a = 0.6 + i * 0.65; f.position.set(Math.cos(a) * 1.62, sol, Math.sin(a) * 1.62); G.add(f); return f; });
  return { g: G, R: 2.3, cy: 0.12, tangage: 0.12, lacet: 0.3, jour: { ...JOUR, f: 3.2, ciel: '#e8f4ff' }, fixe: 9, maj: tout(...D, (t) => { SP.forEach((g, i) => { const k = lisse(0, 0.9, t - 0.3 - o.indexOf(i) * 0.5); g.scale.setScalar(0.001 + k + 0.12 * Math.sin(k * Math.PI)); }); TU.forEach((g, i) => { const k = lisse(0, 1.1, t - 0.7 - Math.max(...g.bouts.map((n) => o.indexOf(n))) * 0.5); g.scale.set(k ? 1 : 0.001, 0.001 + k, k ? 1 : 0.001); }); },
    foule(gens, (g, i, t) => { const r = Math.hypot(g.x0, g.z0), a = Math.atan2(g.z0, g.x0), v = (i % 2 ? 1 : -1) * (0.05 + 0.012 * (i % 3)), q = a + v * t / r; aller(g, sol + 0.04, Math.cos(q) * r, Math.sin(q) * r, -q - Math.sign(v) * Math.PI / 2, Math.abs(v) * t); })) };
};

S.regions = () => {
  const G = groupe(), forme = (P) => { const s = new THREE.Shape(P.c.map((q) => new THREE.Vector2(...q))); P.t.forEach((t) => s.holes.push(new THREE.Path(t.map((q) => new THREE.Vector2(...q))))); return s; };
  const R = { flandre: ['#f2c22e', 0.2], wallonie: ['#d9402f', 0.2], bruxelles: ['#3f74c4', 0.42] }, B = {};
  for (const [n, [c, e]] of Object.entries(R)) { const g = groupe(); CARTE[n].forEach((P) => { const x = new THREE.ExtrudeGeometry(forme(P), { depth: e, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 2 }); x.rotateX(-Math.PI / 2); g.add(maille(x, mat(c, { roughness: 0.6 }))); }); B[n] = g; G.add(g); }
  G.scale.setScalar(1.13); const pos = (la, lo) => [(lo - 4.45) * Math.cos(50.6 * Math.PI / 180) * 1.55, -(la - 50.52) * 1.55], b = bati(), y = 0.215;
  beffroi(b, [...pos(51.12, 3.35)].reduce((_, __, i, a) => [a[0], y, a[1]], 0), 0.2, '#e8cf9a');
  // Port d'Anvers, Atomium, perron de Liège, forêt d'Ardenne, lion
  { const [x, z] = pos(51.24, 4.42); b.boite([0.03, 0.42, 0.03], [x, y, z], '#d8443a').boite([0.5, 0.03, 0.03], [x + 0.06, y + 0.36, z], '#d8443a').barre([x, y + 0.5, z], [x + 0.28, y + 0.38, z], 0.006, '#7a2a24', 4).barre([x, y + 0.5, z], [x - 0.17, y + 0.38, z], 0.006, '#7a2a24', 4).boite([0.03, 0.12, 0.03], [x, y + 0.4, z], '#d8443a'); [['#3a7ab0', 0], ['#3f8a5a', 0.09], ['#f4efe0', 0.18]].forEach(([c, d]) => b.boite([0.08, 0.06, 0.05], [x + 0.12 + d, y, z + 0.02], c)); b.boite([0.08, 0.06, 0.05], [x + 0.16, y + 0.06, z + 0.02], '#e0a030'); }
  { const [x, z] = pos(50.85, 4.36); b.boite([0.1, 0.34, 0.1], [x, y + 0.24, z], '#f4f0e4').boite([0.24, 0.16, 0.12], [x, y + 0.24, z], '#f4f0e4').cone(0.05, 0.24, [x, y + 0.58, z], '#5a6470', { n: 8 }); }
  { const [x, z] = pos(50.62, 5.57); b.cyl(0.09, 0.09, 0.04, [x, y, z], '#cfc8b8').cyl(0.06, 0.06, 0.04, [x, y + 0.04, z], '#cfc8b8').cyl(0.018, 0.018, 0.32, [x, y + 0.08, z], '#e8e2d2').boule(0.035, [x, y + 0.42, z], '#e8b83c'); }
  { const [x, z] = pos(50.42, 4.42); b.boite([0.16, 0.12, 0.12], [x, y, z], '#a8503c').cyl(0.022, 0.016, 0.36, [x + 0.05, y, z + 0.02], '#8f4636').cone(0.13, 0.17, [x - 0.18, y, z + 0.02], '#4a443e'); }
  for (let i = 0; i < 34; i++) { const [x, z] = pos(alea(49.72, 50.22), alea(5.05, 5.85)); sapin(b, x, y, z, alea(0.14, 0.24), ['#2f6a44', '#3f7a4c'][i % 2]); }
  const deco = b.fini(); G.add(deco);
  // Étoiles de l'Europe au-dessus de Bruxelles
  const [bx, bz] = pos(50.85, 4.36), E = groupe(), e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? 0.032 : 0.08; e[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const ge = new THREE.ExtrudeGeometry(e, { depth: 0.02, bevelEnabled: false }), me = mat('#ffcf30', { roughness: 0.35, emissive: '#8a5a00', emissiveIntensity: 0.5 });
  const et = Array.from({ length: 12 }, (_, i) => { const m = maille(ge, me); E.add(m); return m; }); E.position.set(bx, 1.35, bz); G.add(E); const L = groupe(G); G.position.y = -0.55;
  return { g: L, R: 2.25, cy: 0.05, tangage: 0.62, borne: 0.9, fixe: 9, jour: { ...JOUR, f: 3.2 }, maj: (t) => { ['flandre', 'wallonie', 'bruxelles'].forEach((n, i) => { const k = lisse(0.4 + i * 1.1, 1.9 + i * 1.1, t); B[n].scale.y = 0.06 + 0.94 * k; }); const d = lisse(3.6, 5.2, t); deco.visible = d > 0; deco.scale.y = 0.001 + d; deco.position.y = 0.2 * (1 - d); et.forEach((m, i) => m.scale.setScalar(0.001 + lisse(4.6 + i * 0.12, 5.3 + i * 0.12, t))); et.forEach((m, i) => { const a = i / 12 * TAU + t * 0.18; m.position.set(Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0); }); E.rotation.x = -0.35; } };
};
