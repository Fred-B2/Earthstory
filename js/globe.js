// Le globe des continents : des plaques en relief qui glissent d'une époque à l'autre.
import S, { sph } from './scenes.js';
import { THREE, TAU, lisse, bruit, mat, maille, groupe } from './kit.js';

const RAYON = 1.9, EPAIS = 0.05;
// Afrique, Europe, Asie, Amérique du Nord, Amérique du Sud, Australie, Antarctique, Inde, Arabie
const TEINTES = ['#f0ae35', '#e2502c', '#8fb84a', '#f3e6c4', '#dd7f9d', '#8d6cc0', '#fbfdff', '#ff9560', '#c8883a'];

const lire = (x, T) => { const s = atob(x), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new T(b.buffer); };
// Les données ont le nord en z ; ici le nord est en y et le méridien de Greenwich face à la caméra.
const versTrois = (a, i) => [a[i + 1] / 32767, a[i + 2] / 32767, a[i] / 32767];

function etiquette(texte, petite) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), police = '700 42px "Familjen Grotesk", sans-serif';
  x.font = police; c.width = Math.ceil(x.measureText(texte).width) + 44; c.height = 72;
  x.font = police; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 9; x.lineJoin = 'round'; x.strokeStyle = 'rgba(255,250,238,.88)'; x.strokeText(texte, c.width / 2, 38); x.fillStyle = '#1b2a33';
  x.fillText(texte, c.width / 2, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })), k = petite ? 0.0031 : 0.0046;
  s.scale.set(c.width * k, c.height * k, 1); s.renderOrder = 2; return s;
}

function plaques(D) {
  const V = lire(D.sommets, Int16Array), G = lire(D.g, Uint16Array), I = new Uint16Array(lire(D.tri, Uint16Array)), n = G.length;
  // Une arête portée par un seul triangle est un bord : on lui ajoute une tranche.
  const bords = new Map();
  for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) { const a = I[i + k], b = I[i + (k + 1) % 3], c = a < b ? `${a},${b}` : `${b},${a}`; bords.has(c) ? bords.set(c, null) : bords.set(c, [a, b]); }
  const B = [...bords.values()].filter(Boolean), N = n + B.length * 4;
  const u = new Float32Array(N * 3), nor = new Float32Array(N * 3), g = new Uint16Array(N), h = new Float32Array(N), col = new Float32Array(N * 3), idx = [...I], c = new THREE.Color();
  const peindre = (i, k) => { const [x, y, z] = [u[i * 3], u[i * 3 + 1], u[i * 3 + 2]]; c.set(TEINTES[D.groupes[g[i]][2]]).multiplyScalar(k * (1 + 0.1 * bruit(x * 7, y * 7, z * 7) + 0.07 * bruit(x * 23, y * 23, z * 23))); col.set([c.r, c.g, c.b], i * 3); };
  for (let i = 0; i < n; i++) { const p = versTrois(V, i * 3); u.set(p, i * 3); nor.set(p, i * 3); g[i] = G[i]; h[i] = 1; peindre(i, 1); }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  B.forEach(([p, q], j) => {
    const o = n + j * 4; a.fromArray(u, p * 3); b.fromArray(u, q * 3); d.subVectors(b, a).cross(a).normalize();
    [[a, 1], [b, 1], [a, 0], [b, 0]].forEach(([v, k], m) => { v.toArray(u, (o + m) * 3); d.toArray(nor, (o + m) * 3); g[o + m] = G[p]; h[o + m] = k; peindre(o + m, 0.72); });
    idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
  const m = maille(geo, mat('#fff', { vertexColors: true, roughness: 0.75, det: [0.5, 2.6, 0.12] })); m.frustumCulled = false;

  const Q = lire(D.q, Int16Array), np = D.plaques.length, rot = Array.from({ length: np }, () => new THREE.Quaternion()), q2 = new THREE.Quaternion();
  const lireQ = (e, p, s) => { const k = (e * np + p) * 4; return s.set(Q[k + 1], Q[k + 2], Q[k], Q[k + 3]).normalize(); };
  const M = new Float32Array(D.groupes.length * 10), m3 = new THREE.Matrix4();
  const TEINTE = D.groupes.map((x) => x[2]); // un même continent garde un seul niveau, sans marches entre ses morceaux
  // Place toutes les plaques telles qu'elles étaient il y a `age` millions d'années.
  function placer(age) {
    const A = D.ages; let e = 0; while (e < A.length - 2 && A[e + 1] <= age) e++;
    const k = Math.min(1, (age - A[e]) / (A[e + 1] - A[e]));
    for (let p = 0; p < np; p++) lireQ(e, p, rot[p]).slerp(lireQ(e + 1, p, q2), k);
    D.groupes.forEach(([p, debut], j) => {
      m3.makeRotationFromQuaternion(rot[p]); const E = m3.elements, o = j * 10;
      M.set([E[0], E[4], E[8], E[1], E[5], E[9], E[2], E[6], E[10]], o);
      M[o + 9] = 1 - lisse(debut - 25, debut, age); // une terre pas encore formée reste sous l'eau
    });
    const P = geo.attributes.position.array, R = geo.attributes.normal.array;
    for (let i = 0; i < N; i++) {
      const o = g[i] * 10, x = u[i * 3], y = u[i * 3 + 1], z = u[i * 3 + 2], a1 = nor[i * 3], b1 = nor[i * 3 + 1], c1 = nor[i * 3 + 2];
      const r = RAYON * (0.985 + (h[i] * (EPAIS + TEINTE[g[i]] * 0.0006)) * M[o + 9]);
      for (let l = 0; l < 3; l++) { P[i * 3 + l] = r * (M[o + l * 3] * x + M[o + l * 3 + 1] * y + M[o + l * 3 + 2] * z); R[i * 3 + l] = M[o + l * 3] * a1 + M[o + l * 3 + 1] * b1 + M[o + l * 3 + 2] * c1; }
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
  }

  const reperes = D.reperes.filter((r) => r.n !== 'Paris').map((r) => {
    const moi = r.n === 'Belgique', // un simple point, pour se situer
       v = new THREE.Vector3(r.v[1], r.v[2], r.v[0]).normalize(), s = etiquette(r.n, moi), o = groupe(s);
    if (moi) { s.center.set(0.5, 1.15); o.add(maille(sph(0.026, 16, 12), mat('#ffd23c', { roughness: 0.4 }))); }
    const debut = Math.min(...D.groupes.filter((x) => x[0] === r.p).map((x) => x[1]), moi ? 600 : 4000), w = new THREE.Vector3(), cam = new THREE.Vector3();
    // Un nom passé derrière l'horizon s'efface.
    s.onBeforeRender = (_, __, camera) => { o.getWorldPosition(w); cam.copy(camera.position).normalize(); s.material.opacity = lisse(0.3, 0.55, w.normalize().dot(cam)); };
    return { o, debut, moi, placer: (age) => { o.visible = age < debut - 12; o.position.copy(v).applyQuaternion(rot[r.p]).multiplyScalar(RAYON * (moi ? 1.03 : 1.075)); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), w.copy(o.position).normalize()); } };
  });
  return { objets: [m, ...reperes.map((r) => r.o)], placer: (age) => { placer(age); reperes.forEach((r) => r.placer(age)); } };
}

S.globe = () => {
  const terre = groupe(), axe = mat('#6b5a40', { roughness: 0.5 }), G = groupe(terre); let P = null;
  terre.add(maille(sph(RAYON, 96, 64), mat('#2f8aa3', { roughness: 0.42 }), { ombre: false }));
  [1, -1].forEach((k) => terre.add(maille(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 12), axe, { p: [0, k * (RAYON + 0.12), 0] }), maille(sph(0.045, 16, 12), axe, { p: [0, k * (RAYON + 0.28), 0] })));
  terre.add(maille(new THREE.TorusGeometry(RAYON * 0.9985, 0.005, 8, 240), mat('#bfe0e4'), { r: [Math.PI / 2, 0, 0], ombre: false })); // l'équateur
  // `la`, `lo` : le point tourné vers le lecteur à cette étape. `dla`, `dlo` : ce que le doigt y ajoute.
  const ici = { age: 0, la: 0, lo: 0, dla: 0, dlo: 0 }; let de = null, a = null, t0 = 0, duree = 1, vu = null, bercer = 1, temps = 0;
  const bercement = () => bercer * 7 * Math.sin(temps * 0.35);
  const poser = () => { ici.dla = Math.max(-90, Math.min(90, ici.la + ici.dla)) - ici.la; terre.rotation.set((ici.la + ici.dla) * Math.PI / 180, (bercement() + ici.dlo - ici.lo) * Math.PI / 180, 0); if (P && vu !== ici.age) { P.placer(ici.age); vu = ici.age; } };
  const pret = import('./continents-donnees.js').then(async (D) => { try { await document.fonts.load('700 42px "Familjen Grotesk"'); } catch { /* police de secours */ } P = plaques(D.default); terre.add(...P.objets); vu = null; poser(); S.signal?.(); });
  return {
    g: G, R: 2.12, cy: 0, tangage: 0.06, pret,
    jour: { c: '#fff3dc', f: 3.1, ciel: '#ffffff', sol: '#8a7a60', a: 1.55, pos: [-3, 4, 5] },
    // Le globe roule sous le doigt, dans tous les sens (angles en degrés).
    tourner: (dlo, dla) => { ici.dlo += bercement() + dlo; bercer = 0; ici.dla += dla; if (a) { a.dlo = de.dlo = ici.dlo; a.dla = de.dla = ici.dla; } },
    viser: (e, t, net) => {
      const b = { age: e.t / 1e6, la: e.vers[0], lo: e.vers[1], dla: 0, dlo: 0 };
      if (net) { Object.assign(ici, b); a = null; bercer = 1; temps = 0; poser(); return; }
      ici.dlo = (((ici.dlo + bercement() + 180) % 360) + 360) % 360 - 180; bercer = 0;
      de = { ...ici }; a = b; t0 = t; a.lo = de.lo + ((b.lo - de.lo + 540) % 360 + 360) % 360 - 180; duree = 2.2 + Math.min(2.2, Math.abs(b.age - de.age) / 45);
    },
    maj: (t) => {
      temps = t;
      if (a) { const k = lisse(0, 1, (t - t0) / duree); for (const c in ici) ici[c] = de[c] + (a[c] - de[c]) * k; if (k >= 1) a = null; }
      poser();
    },
  };
};
