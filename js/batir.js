// Outils de maquettiste : bâtiments, bateaux, engins et figurines faits de volumes simples,
// réunis en un seul objet coloré pour rester légers à l'affichage.
import { THREE, TAU, alea, mat, maille, groupe, sculpter, cap, ell, onduler, tache, creature } from './kit.js';

const M4 = THREE.Matrix4, V3 = THREE.Vector3;
const euler = (r) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...r));

export function bati() {
  const P = [], N = [], C = [], pile = [new M4()], c = new THREE.Color(), v = new V3(), m3 = new THREE.Matrix3();
  const b = {
    // Ajoute une géométrie. `vif` évite la légère variation de teinte.
    geo(g, coul, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], vif = false) {
      const m = new M4().compose(new V3(...p), euler(r), new V3(...(Array.isArray(s) ? s : [s, s, s]))).premultiply(pile[pile.length - 1]);
      const q = g.index ? g.toNonIndexed() : g, a = q.attributes.position, n = q.attributes.normal, k = vif ? 1 : alea(0.93, 1.06); m3.getNormalMatrix(m); c.set(coul).multiplyScalar(k);
      const inverse = m.determinant() < 0;
      for (let t = 0; t < a.count; t += 3) for (const j of inverse ? [0, 2, 1] : [0, 1, 2]) {
        v.fromBufferAttribute(a, t + j).applyMatrix4(m); P.push(v.x, v.y, v.z);
        v.fromBufferAttribute(n, t + j).applyMatrix3(m3).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b);
      }
      return b;
    },
    // Dans tout ce qui suit, `p` est le centre de la base.
    boite: ([w, h, d], p, coul, r) => b.geo(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), coul, p, r),
    cyl: (r1, r2, h, p, coul, o = {}) => b.geo(new THREE.CylinderGeometry(r2, r1, h, o.n || 20, 1, false, o.a || 0).translate(0, h / 2, 0), coul, p, o.r),
    cone: (r1, h, p, coul, o = {}) => b.cyl(r1, 0.001, h, p, coul, o),
    boule: (r, p, coul, s, n = 16) => b.geo(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), coul, p, undefined, s),
    // Toit à deux pentes, faîte selon x. `croupe` raccourcit le faîte (toit à quatre pans).
    toit(w, h, d, p, coul, { croupe = 0, r } = {}) {
      const x = w / 2, z = d / 2, f = x - croupe, A = [-x, 0, z], B = [x, 0, z], D = [x, 0, -z], E = [-x, 0, -z], F = [-f, h, 0], G = [f, h, 0], g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([A, B, G, A, G, F, D, E, F, D, F, G, B, D, G, E, A, F, A, E, D, A, D, B].flat(), 3)); g.computeVertexNormals(); return b.geo(g, coul, p, r);
    },
    // Mur percé. `trous` : [x, y, largeur, hauteur, forme] avec forme 'plein' (cintre), 'ogive', 'rond' ou 'droit'.
    mur(w, h, d, p, coul, trous = [], r) {
      const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map((q) => new THREE.Vector2(...q)));
      trous.forEach(([x, y, l, k, f = 'plein']) => { s.holes.push(baie(new THREE.Path(), x, y, l, k, f)); });
      return b.geo(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -d / 2), coul, p, r);
    },
    // Panneau plat en forme de baie, pour les vitres et les portes.
    vitre: (x, y, l, k, f, z, coul, r) => b.geo(new THREE.ExtrudeGeometry(baie(new THREE.Shape(), 0, 0, l, k, f), { depth: 0.012, bevelEnabled: false, curveSegments: 7 }), coul, [x, y, z], r),
    creneaux(w, d, p, coul, t = 0.07, pas = 0.14) {
      const bord = (l, f) => { const n = Math.max(2, Math.round(l / pas)); for (let i = 0; i < n; i++) f((i + 0.5) / n * l - l / 2); };
      bord(w, (x) => [d / 2 - t / 2, -d / 2 + t / 2].forEach((z) => b.boite([pas * 0.55, t * 1.2, t], [p[0] + x, p[1], p[2] + z], coul)));
      bord(d, (z) => [w / 2 - t / 2, -w / 2 + t / 2].forEach((x) => b.boite([t, t * 1.2, pas * 0.55], [p[0] + x, p[1], p[2] + z], coul)));
      return b;
    },
    couronne(r, p, coul, n = 12, t = 0.06) { for (let i = 0; i < n; i++) { const a = i / n * TAU; b.boite([t, t * 1.3, r * 3.4 / n], [p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r], coul, [0, -a, 0]); } return b; },
    // Barre d'un point à un autre.
    barre(a, z, e, coul, n = 5) { const A = new V3(...a), Z = new V3(...z), L = A.distanceTo(Z), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), Z.clone().sub(A).normalize()), u = new THREE.Euler().setFromQuaternion(q); return b.geo(new THREE.CylinderGeometry(e, e, L, n), coul, A.add(Z).multiplyScalar(0.5).toArray(), [u.x, u.y, u.z]); },
    // Tout ce que `f` construit est déplacé, tourné et mis à l'échelle ensemble.
    dans(p, r, s, f) { pile.push(new M4().compose(new V3(...p), euler(Array.isArray(r) ? r : [0, r, 0]), new V3(...(Array.isArray(s) ? s : [s, s, s]))).premultiply(pile[pile.length - 1])); f(b); pile.pop(); return b; },
    fini(o = {}) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      return maille(g, mat('#fff', { vertexColors: true, roughness: 0.85, ...o }));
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

// Petite figurine : silhouette simple, une vingtaine de fois plus légère qu'un personnage sculpté.
export function figurine(b, { p = [0, 0, 0], ry = 0, h = 0.6, habit = '#8a3a2a', bas = '#4a3a30', peau = '#d9a27c', coiffe = null, coiffeC = '#5a4030', robe = false, bras = 'long', outil = null, outilC = '#6a4a30', penche = 0 }) {
  b.dans(p, [0, ry, penche], h, () => {
    if (robe) b.cyl(0.17, 0.085, 0.56, [0, 0, 0], bas, { n: 12 }); else [1, -1].forEach((k) => { b.cyl(0.05, 0.06, 0.48, [k * 0.035, 0, k * 0.06], bas, { n: 8 }); b.boite([0.13, 0.045, 0.075], [k * 0.035 + 0.025, 0, k * 0.06], '#2b211b'); });
    b.cyl(0.115, 0.13, 0.36, [0, 0.45, 0], habit, { n: 12 }).boule(0.13, [0, 0.81, 0], habit, [1, 0.5, 1.05], 12);
    b.cyl(0.04, 0.04, 0.08, [0, 0.83, 0], peau, { n: 8 }).boule(0.085, [0.012, 0.96, 0], peau, [1, 1.12, 0.95], 14);
    const main = bras === 'leve' ? [0.12, 1.12, 0.2] : bras === 'avant' ? [0.32, 0.66, 0.12] : [0.05, 0.42, 0.21], autre = bras === 'avant' ? [0.3, 0.6, -0.1] : [0.04, 0.42, -0.21];
    b.barre([0, 0.78, 0.13], main, 0.038, habit, 7).barre([0, 0.78, -0.13], autre, 0.038, habit, 7).boule(0.042, main, peau, undefined, 8).boule(0.042, autre, peau, undefined, 8);
    if (coiffe === 'casque') b.boule(0.098, [0.005, 0.985, 0], coiffeC, [1, 0.95, 1], 14); else if (coiffe === 'chapeau') b.cyl(0.15, 0.15, 0.015, [0, 1.0, 0], coiffeC).cyl(0.085, 0.075, 0.1, [0, 1.01, 0], coiffeC); else if (coiffe === 'bicorne') b.geo(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 16, 1, false, 0, Math.PI), coiffeC, [0, 1.0, 0], [Math.PI / 2, 0, Math.PI / 2]); else if (coiffe === 'bonnet') b.boule(0.092, [-0.01, 1.0, 0], coiffeC, [1, 0.8, 1], 12).cone(0.06, 0.12, [-0.04, 1.03, 0], coiffeC, { r: [0, 0, 0.6] }); else b.boule(0.09, [-0.014, 0.985, 0], coiffeC, [1, 0.95, 1.02], 12);
    if (outil === 'pique') b.barre([main[0], 0, main[2]], [main[0], 1.75, main[2]], 0.015, outilC).cone(0.035, 0.18, [main[0], 1.72, main[2]], '#c8ccd0', { n: 6 });
    else if (outil === 'goedendag') b.barre([main[0], 0, main[2]], [main[0], 1.2, main[2]], 0.026, outilC, 8).cyl(0.045, 0.05, 0.14, [main[0], 1.1, main[2]], '#8f979c').cone(0.022, 0.16, [main[0], 1.23, main[2]], '#d4d8da', { n: 6 });
    else if (outil === 'fusil') b.barre([0.12, 0.45, 0.17], [0.02, 1.3, 0.15], 0.018, outilC).barre([0.03, 1.2, 0.15], [0.0, 1.5, 0.147], 0.008, '#c8ccd0');
    else if (outil === 'pic') b.barre([main[0] - 0.2, main[1] - 0.15, main[2]], [main[0] + 0.12, main[1] + 0.25, main[2]], 0.02, outilC).barre([main[0] - 0.04, main[1] + 0.3, main[2]], [main[0] + 0.26, main[1] + 0.16, main[2]], 0.022, '#d8cdb8');
    else if (outil === 'bouclier') b.geo(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 12, 1, false, -0.8, 1.6), outilC, [-0.02, 0.62, 0], [0, Math.PI / 2, 0]).boule(0.05, [0.23, 0.62, 0], '#d8b040', [0.6, 1, 1], 10);
  });
  return b;
}

// Arbres de maquette.
export const sapin = (b, x, y, z, h, c = '#3f6048', neige) => { b.cyl(h * 0.045, h * 0.03, h * 0.3, [x, y, z], '#5a4030', { n: 7 }); for (let i = 0; i < 4; i++) { b.cone(h * (0.25 - i * 0.048), h * 0.36, [x, y + h * (0.16 + i * 0.19), z], c, { n: 14 }); if (neige) b.cone(h * (0.2 - i * 0.04), h * 0.27, [x, y + h * (0.262 + i * 0.19), z], neige, { n: 14 }); } return b; };
export const buisson = (b, x, y, z, r, c = '#5f8a42') => b.boule(r, [x, y + r * 0.7, z], c, [1, 0.95, 1], 12);

// Maison à pignon à gradins, façade tournée vers +z.
export function pignon(b, { p, ry = 0, w = 0.55, h = 0.9, d = 0.6, c = '#b5573c', toit = '#6a4038', pierre = '#e8d9b8', marches = 4, etages = 3, travees = 3, porte = '#4a3024' }) {
  b.dans(p, ry, 1, () => {
    b.boite([w, h, d], [0, 0, 0], c).toit(d, w * 0.72, w * 0.96, [0, h, 0], toit, { r: [0, Math.PI / 2, 0] });
    for (let i = 0; i < marches; i++) { const l = w * (1 - i / marches), y = h + i * w * 0.8 / marches; b.boite([l, w * 0.8 / marches + 0.002, 0.07], [0, y, d / 2 - 0.02], c); [1, -1].forEach((k) => b.boite([w / marches / 2 + 0.015, 0.025, 0.09], [k * (l / 2 - w / marches / 4), y + w * 0.8 / marches, d / 2 - 0.02], pierre)); }
    const e = h / etages;
    for (let j = 0; j < etages; j++) for (let i = 0; i < travees; i++) { const x = (i + 0.5) / travees * w - w / 2, l = w / travees * 0.55; if (!j && i === (travees >> 1)) b.vitre(x, 0, l * 1.15, e * 0.78, 'plein', d / 2, porte); else b.vitre(x, e * j + e * 0.24, l, e * 0.58, j ? 'droit' : 'droit', d / 2 - 0.002, pierre).vitre(x, e * j + e * 0.29, l * 0.72, e * 0.47, 'droit', d / 2 + 0.004, '#33404a'); }
    b.vitre(0, h + w * 0.14, w * 0.14, w * 0.24, 'plein', d / 2 + 0.016, '#33404a');
  });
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
