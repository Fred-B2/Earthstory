// Briques communes aux scènes : matières, socles, planètes, particules.
import * as THREE from '../vendor/three.module.min.js';
import { sculpter, cap, ell } from './sculpture.js';
import { detailler, greffer, rider, volute } from './matiere.js';

export { THREE, sculpter, cap, ell, rider };
export const TAU = Math.PI * 2;
export const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Hasard reproductible : une scène est identique à chaque visite.
let graine = 1;
export const semer = (n) => { graine = n * 7919 + 13; };
export const alea = (a = 0, b = 1) => {
  graine = (graine + 0x6d2b79f5) | 0;
  let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return a + ((t ^ (t >>> 14)) >>> 0) / 4294967296 * (b - a);
};

const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function bruit(x, y, z = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const f = (v) => v * v * (3 - 2 * v), u = f(x - X), v = f(y - Y), w = f(z - Z);
  const m = (a, b, t) => a + (b - a) * t;
  const p = (k) => m(m(h3(X, Y, Z + k), h3(X + 1, Y, Z + k), u), m(h3(X, Y + 1, Z + k), h3(X + 1, Y + 1, Z + k), u), v);
  return m(p(0), p(1), w) * 2 - 1;
}

// Matière courante. `det` règle le grain : [relief, finesse, nuances], ou false pour une surface lisse.
export const mat = (c, { det, ...o } = {}) => {
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, metalness: 0, ...o });
  if (det === false || o.transparent || o.emissive && !det && c === '#000') return m;
  const f = Math.min(1, Math.max(0.12, (m.roughness - 0.25) * 1.5)) * (m.metalness > 0.3 ? 0.4 : 1);
  return detailler(m, det || [f * 0.7, 2.6, 0.08 + f * 0.16]);
};
export function maille(geo, m, o = {}) {
  const x = new THREE.Mesh(geo, m);
  x.castShadow = o.ombre !== false; x.receiveShadow = o.recoit !== false;
  if (o.p) x.position.set(...o.p);
  if (o.r) x.rotation.set(...o.r);
  if (o.s) Array.isArray(o.s) ? x.scale.set(...o.s) : x.scale.setScalar(o.s);
  return x;
}

// Réunit des objets immobiles en un seul par matière : bien moins d'ordres de dessin pour un téléphone.
export function fondre(g) {
  const L = new Map(), R = new THREE.Group(), v = new THREE.Vector3(), n3 = new THREE.Matrix3(); g.updateMatrixWorld(true);
  g.traverse((x) => { if (x.isMesh) { if (!L.has(x.material)) L.set(x.material, []); L.get(x.material).push(x); } });
  for (const [m, l] of L) {
    const P = [], N = [], U = [], I = [];
    l.forEach((x) => { const q = x.geometry.attributes, d = P.length / 3, ix = x.geometry.index, k = ix ? ix.count : q.position.count; n3.getNormalMatrix(x.matrixWorld); for (let i = 0; i < q.position.count; i++) { v.fromBufferAttribute(q.position, i).applyMatrix4(x.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q.normal, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); U.push(q.uv ? q.uv.getX(i) : 0, q.uv ? q.uv.getY(i) : 0); } for (let i = 0; i < k; i++) I.push(d + (ix ? ix.getX(i) : i)); });
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setIndex(I); R.add(maille(o, m));
  }
  return R;
}

// Ondulation de nage ou de vent, calculée par la carte graphique.
export function onduler(m, { axe = 'z', selon = 'x', amp = 0.1, freq = 2, vit = 3, depuis = null } = {}) {
  const u = { value: 0 };
  greffer(m, `onde${[axe, selon, amp, freq, vit, depuis]}`, (s) => {
    s.uniforms.uT = u;
    const poids = depuis === null ? '1.0' : `clamp((position.${selon} - ${depuis.toFixed(3)}), 0.0, 3.0)`;
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>\ntransformed.${axe} += sin(position.${selon} * ${freq.toFixed(3)} - uT * ${vit.toFixed(3)}) * ${amp.toFixed(3)} * ${poids};`);
  });
  return (t) => { u.value = t; };
}

// Animal sculpté, prêt à poser.
export function creature(formes, { n, motif, rug = 0.75, onde, det = [Math.min(0.6, rug * 0.6), 3.2, 0.14], ...o } = {}) {
  const m = mat('#fff', { vertexColors: true, roughness: rug, det });
  const x = maille(sculpter(formes, { n, motif }), m, o);
  if (onde) x.userData.maj = onduler(m, onde);
  return x;
}

// Tache de peau : assombrit selon un bruit.
export const tache = (f = 6, a = 0.25) => (c, x, y, z) => { const k = 1 + a * bruit(x * f, y * f, z * f); return c.map((v) => v * k); };

const TOUR = 144;
// Socle rocheux arrondi. socle.h(x, z) donne la hauteur du sol.
export function socle({ r = 2.6, dessus = '#8a7a55', dessus2, flanc = '#5a4634', relief = 0.12, freq = 1.3, haut = 0.95, y = -1.1, creux = 0 } = {}) {
  const sol = (x, z) => relief * (bruit(x * freq + 5, 3, z * freq) + 0.4 * bruit(x * freq * 2.7, 9, z * freq * 2.7)) - creux * Math.exp(-(x * x + z * z) / (r * r * 0.3));
  const pts = [];
  for (let i = 0; i <= 40; i++) pts.push(new THREE.Vector2(r * i / 40 + 1e-4, 0));
  for (let i = 1; i <= 30; i++) { const k = i / 30; pts.push(new THREE.Vector2(r * (1 - 0.62 * k ** 1.7) * (i === 30 ? 0.01 : 1) + 1e-4, -haut * k - 0.03)); }
  const g = new THREE.LatheGeometry(pts, TOUR), P = g.attributes.position, col = [];
  const A = new THREE.Color(dessus), A2 = new THREE.Color(dessus2 || dessus), F = new THREE.Color(flanc), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), yy = P.getY(i), z = P.getZ(i), d = Math.hypot(x, z);
    if (yy > -0.001) { P.setY(i, sol(x, z) - 0.09 * lisse(r * 0.88, r, d)); c.copy(A).lerp(A2, lisse(-0.4, 0.5, bruit(x * 2.1, 1, z * 2.1))); }
    else {
      // Le flanc : des strates en saillie, cassées par des creux.
      const a = d > 1e-3 ? [x / d, z / d] : [1, 0], b = bruit(a[0] * 3, yy * 2.2, a[1] * 3), st = Math.sin(yy * 26 + 3.5 * bruit(a[0] * 1.6, 2, a[1] * 1.6)), bord = lisse(0.02, 0.3, -yy);
      const k = 1 + bord * (0.14 * b + 0.028 * Math.sign(st) * Math.abs(st) ** 0.4 + 0.07 * bruit(a[0] * 9, yy * 6, a[1] * 9)); P.setX(i, x * k); P.setZ(i, z * k); P.setY(i, yy + (sol(a[0] * r, a[1] * r) - 0.09) * (1 - lisse(0, 0.35, -yy)));
      c.copy(F).multiplyScalar(0.86 + 0.13 * st + 0.22 * bruit(a[0] * 5, yy * 9, a[1] * 5)); c.lerp(A, 0.55 * (1 - lisse(0.02, 0.13 + 0.09 * b, -yy)));
    }
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  // Raccord : la première et la dernière colonne se superposent, on leur donne la même normale.
  const Q = g.attributes.normal, nb = pts.length;
  for (let j = 0; j < nb; j++) { const f = TOUR * nb + j, v = new THREE.Vector3().fromBufferAttribute(Q, j).add(new THREE.Vector3().fromBufferAttribute(Q, f)).normalize(); Q.setXYZ(j, v.x, v.y, v.z); Q.setXYZ(f, v.x, v.y, v.z); }
  const m = maille(g, mat('#fff', { vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, det: [0.95, 1.9, 0.22] }), { p: [0, y, 0], ombre: false });
  m.userData.sol = { r, dessus, dessus2: dessus2 || dessus };
  m.h = (x, z) => y + sol(x, z);
  return m;
}

const bidon = new THREE.Object3D();
// Copies multiples d'une même forme. f(o, i) place la copie i.
export function semis(geo, m, n, f, o = {}) {
  const x = new THREE.InstancedMesh(geo, m, n);
  x.castShadow = o.ombre !== false; x.receiveShadow = true; x.frustumCulled = false;
  x.placer = (g) => {
    for (let i = 0; i < n; i++) {
      bidon.position.set(0, 0, 0); bidon.rotation.set(0, 0, 0); bidon.scale.set(1, 1, 1);
      const c = g(bidon, i); bidon.updateMatrix(); x.setMatrixAt(i, bidon.matrix);
      if (c) x.setColorAt(i, new THREE.Color(c));
    }
    x.instanceMatrix.needsUpdate = true;
  };
  x.placer(f);
  return x;
}

// Normales communes aux sommets superposés, pour un relief continu.
function adoucir(P, Q) {
  const m = new Map(), cle = (i) => `${Math.round(P.getX(i) * 1e4)},${Math.round(P.getY(i) * 1e4)},${Math.round(P.getZ(i) * 1e4)}`;
  for (let i = 0; i < P.count; i++) { const k = cle(i), v = m.get(k) || [0, 0, 0]; v[0] += Q.getX(i); v[1] += Q.getY(i); v[2] += Q.getZ(i); m.set(k, v); }
  for (let i = 0; i < P.count; i++) { const v = m.get(cle(i)), l = Math.hypot(...v) || 1; Q.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); }
}

export function caillou(r = 1, det = 2, a = 0.28) {
  // Une boule taillée par quelques plans : des faces franches aux arêtes usées.
  const g = new THREE.IcosahedronGeometry(r, det < 1 ? det : Math.max(det, r === 1 && a < 0.3 ? 2 : 3)), P = g.attributes.position, v = new THREE.Vector3(), H = Array.from({ length: 11 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 11, q = Math.sqrt(1 - y * y), f = i * 2.4 + det + a * 9; return new THREE.Vector3(q * Math.cos(f), y, q * Math.sin(f)); });
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).divideScalar(r); let k = 1;
    if (det >= 1) H.forEach((h, j) => { const c = v.dot(h), m = 0.8 + 0.1 * (j % 3); if (c > 0.05) { const q = m / c; k = k - q > 0.05 ? q : k < q - 0.05 ? k : (k + q) / 2 - 0.0125; } });
    k *= 1 + a * bruit(v.x * 1.7 + 3, v.y * 1.7, v.z * 1.7) + 0.05 * bruit(v.x * 5, v.y * 5, v.z * 5); P.setXYZ(i, v.x * k * r, v.y * k * r, v.z * k * r);
  }
  g.computeVertexNormals(); const Q = g.attributes.normal; if (det >= 1) adoucir(P, Q);
  return g;
}

// Bouffées : fumée, vapeur, flammes. f(o, k, i) avec k de 0 à 1 au fil de la vie de la bouffée.
export function bouffees(n, m, f, { vit = 0.2, r = 1 } = {}) {
  const vive = m.isMeshBasicMaterial || m.emissiveIntensity > 1, bulle = m.isMeshPhysicalMaterial;
  const g = bulle ? new THREE.SphereGeometry(r, 18, 12) : new THREE.PlaneGeometry(r, r);
  const x = semis(g, bulle ? m : volute({ couleur: m.emissiveIntensity > 1 ? m.emissive : m.color, flamme: vive, opacite: vive ? 0.5 : m.transparent ? m.opacity : 0.62 }), n, () => {}, { ombre: false });
  x.receiveShadow = false; if (!bulle) x.renderOrder = 2;
  const ph = Array.from({ length: n }, (_, i) => (i + alea(0, 0.6)) / n);
  x.userData.maj = (t) => x.placer((o, i) => f(o, (ph[i] + t * vit) % 1, i));
  x.userData.maj(0);
  return x;
}

// Nuage de points lumineux. init(i) => {p, c, s}. `mouv` est du GLSL qui modifie `p` (uT = temps, aG = graine).
export function points(n, init, mouv = '', { additif = true, taille = 1 } = {}) {
  const p = new Float32Array(n * 3), c = new Float32Array(n * 3), s = new Float32Array(n), a = new Float32Array(n), k = new THREE.Color();
  for (let i = 0; i < n; i++) { const o = init(i); p.set(o.p, i * 3); k.set(o.c); c.set([k.r, k.g, k.b], i * 3); s[i] = o.s ?? 1; a[i] = alea(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 3));
  g.setAttribute('aS', new THREE.BufferAttribute(s, 1)); g.setAttribute('aG', new THREE.BufferAttribute(a, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: additif ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uT: { value: 0 }, uPx: points.px },
    vertexShader: `attribute vec3 aC; attribute float aS, aG; uniform float uT, uPx; varying vec3 vC; varying float vA;
      void main(){ vec3 p = position; float s = aS, al = 1.; vC = aC; ${mouv}
      vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; vA = al; gl_PointSize = max(1.2, s * ${taille.toFixed(2)} * uPx / -m.z); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = exp(-d*d*3.5) * smoothstep(1., .6, d) * vA; gl_FragColor = vec4(vC, a);
      #include <colorspace_fragment>
      }`,
  });
  const x = new THREE.Points(g, m);
  x.frustumCulled = false; x.userData.maj = (t) => { m.uniforms.uT.value = t; };
  return x;
}
points.px = { value: 60 };

export const etoiles = (n = 500, c = ['#ffffff', '#cfe4ff', '#ffe3c2']) => points(n, () => {
  const u = alea(-1, 1), f = alea(0, TAU), q = Math.sqrt(1 - u * u), R = alea(45, 70);
  return { p: [R * q * Math.cos(f), R * u, R * q * Math.sin(f)], c: c[Math.floor(alea(0, c.length))], s: alea(2.2, 6.5) };
}, 'al = .55 + .4 * sin(uT * 1.5 + aG * 60.);');

export const plancton = (n = 160, c = '#d8fff0', e = 3.4) => points(n, () => ({ p: [alea(-e, e), alea(-1.4, 2.6), alea(-e, e)], c, s: alea(0.25, 0.8) }),
  'p.x += sin(uT*.3 + aG*40.)*.35; p.y += sin(uT*.22 + aG*70.)*.3; al = .55;');

// Halo doux face à la caméra.
export function halo(c, taille, force = 1) {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uC: { value: new THREE.Color(c) }, uF: { value: force }, uS: { value: taille } },
    vertexShader: 'varying vec2 vP; uniform float uS; void main(){ vP = position.xy*2.; vec4 m = modelViewMatrix*vec4(0.,0.,0.,1.); m.xy += position.xy*uS; gl_Position = projectionMatrix*m; }',
    fragmentShader: `varying vec2 vP; uniform vec3 uC; uniform float uF; void main(){ float d = length(vP); float a = pow(max(0., 1.-d), 2.2)*uF; gl_FragColor = vec4(uC, a);
      #include <colorspace_fragment>
    }`,
  });
  const x = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); x.frustumCulled = false; x.force = m.uniforms.uF;
  return x;
}

export const BRUIT_GLSL = `
float h(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }`;

// Couleur de la roche selon sa chaleur h (0 = froide, 1 = tout juste fondue) ; q est un bruit qui dessine les plaques refroidies.
export const BRAISE_GLSL = `
vec3 braise(float h, float q){ float k = clamp(h*1.05 + .02 - (q-.42)*mix(2.6, 1.5, h), 0., 1.);
 vec3 c = mix(vec3(.03,.008,.006), vec3(.5,.05,.01), smoothstep(.05,.4,k)); c = mix(c, vec3(.95,.3,.05), smoothstep(.35,.72,k)); return mix(c, vec3(1.,.66,.26), smoothstep(.7,1.,k)); }`;

const SURFACES = {
  fondue: 'float r = abs(fbm(p*2.6+uT*.03)-.5)*2.; float g = 1.-smoothstep(.0,.22,r); float q = fbm(p*5.); c = mix(vec3(.05,.018,.015), vec3(.2,.06,.04), q); e = mix(vec3(.75,.07,.01), vec3(1.,.55,.12), g)*(pow(g,1.5)*1.25 + .1*q); for (int i = 0; i < 5; i++) if (uI[i].w > 0.) { float d = distance(p, uI[i].xyz) + (q-.5)*.12, R = .1 + .42*(1.-uI[i].w); float z = uI[i].w*(1.-smoothstep(R*.5, R, d)); c *= 1.-z; e = mix(e, braise(.55 + .45*uI[i].w, q), smoothstep(0., .35, z)); }',
  ocean: 'float r = fbm(p*2.1+3.); c = mix(vec3(.01,.09,.2), vec3(.02,.2,.32), r); float ni = mix(.28,.62,uN), t = smoothstep(ni,ni+.02,r); c = mix(c, mix(vec3(.2,.15,.12), vec3(.3,.23,.17), smoothstep(ni,.75,r)) , t); e = vec3(.8,.18,.03)*t*pow(1.-uN,2.)*(1.-smoothstep(.0,.05,abs(fbm(p*3.+9.)-.5)))*1.2; sp = (1.-t); nu = smoothstep(mix(.3,.5,uN),mix(.5,.72,uN), fbm(p*vec3(2.6,4.2,2.6)+vec3(uT*mix(.06,.02,uN),0.,9.)));',
  neige: 'float r = fbm(p*2.4); float k = 1.-smoothstep(.0,.035,abs(fbm(p*3.4+2.)-.5)); c = mix(vec3(.62,.76,.84), vec3(.95,.98,1.), smoothstep(.3,.6,r)); c = mix(c, vec3(.16,.42,.56), k*.75); c = mix(c, vec3(.5,.47,.45), smoothstep(.66,.7,fbm(p*3.+8.))*.6); nu = .35*smoothstep(.55,.75, fbm(p*3.+vec3(uT*.02,4.,0.))); if (uN < 1.) { float a = fbm(p*2.1+3.), t = smoothstep(.56,.58,a); vec3 m = mix(mix(vec3(.01,.09,.2), vec3(.02,.2,.32), a), mix(vec3(.24,.17,.12), vec3(.42,.3,.2), smoothstep(.58,.7,a)), t); float g = smoothstep(-.03, .03, abs(p.y) - 1.12*(1.-uN) + .26*(fbm(p*5.)-.5) + .08*t); c = mix(m, c, g); sp = (1.-g)*(1.-t); nu = mix(.9*smoothstep(.52,.72, fbm(p*vec3(2.6,4.2,2.6)+vec3(uT*.02,0.,9.))), nu, g); }',
  soleil: 'float r = fbm(p*4.+vec3(0.,uT*.12,uT*.05)), q = fbm(p*9.-uT*.1); e = mix(vec3(.95,.25,.02), vec3(1.,.86,.42), smoothstep(.25,.7,r*.7+q*.35)); c = vec3(0.);',
  roche: 'float r = fbm(p*2.2), q = fbm(p*8.); c = mix(vec3(.28,.27,.27), vec3(.72,.7,.67), smoothstep(.35,.6,r)*.75+q*.25);',
  cretace: 'float r = fbm(p*1.7+11.); float t = smoothstep(.5,.52,r); c = mix(vec3(.02,.17,.3), mix(vec3(.12,.27,.1), vec3(.5,.4,.22), smoothstep(.55,.68,r)), t); sp=(1.-t)*.7; nu = .8*smoothstep(.54,.72, fbm(p*vec3(2.6,4.,2.6)+vec3(uT*.02,0.,9.)));',
  reelle: `vec3 q = normalize(p); vec2 uv = vec2(atan(q.x,q.z)/6.2831853+.5, 1.-acos(clamp(q.y,-1.,1.))/3.1415927); vec4 m = texture2D(uM, uv); float la = abs(q.y), t = smoothstep(.35,.65,m.r);
   vec3 sol = mix(vec3(.1,.27,.09), vec3(.62,.48,.28), smoothstep(.18,.32,la)*(1.-smoothstep(.45,.6,la))*smoothstep(.32,.55,fbm(p*3.))); sol = mix(sol, vec3(.2,.3,.16), smoothstep(.55,.7,la)); sol = mix(sol, vec3(.93,.96,.98), smoothstep(.88,.93,la+.05*fbm(p*6.)));
   c = mix(vec3(.015,.1,.22), sol, t); c = mix(c, vec3(.93,.96,.98), smoothstep(.95,.97,q.y)); sp = 1.-t; nuit = m.g; nu = .75*smoothstep(.52,.74, fbm(p*vec3(2.8,4.6,2.8)+vec3(uT*.02,0.,3.)));`,
};

export function planete(genre, r = 1.6, { soleil = [4, 2.4, 4], air = '#8fd0ff', aire = 0.9, carte } = {}) {
  const u = { uT: { value: 0 }, uL: { value: new THREE.Vector3(...soleil).normalize() }, uA: { value: new THREE.Color(air) }, uAir: { value: aire }, uM: { value: carte || null }, uH: { value: 0 }, uN: { value: 1 }, uI: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) } };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec3 vP, vN, vV; void main(){ vP = normalize(position); vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 vP, vN, vV; uniform float uT, uAir, uH, uN; uniform vec4 uI[5]; uniform vec3 uL, uA; uniform sampler2D uM; ${BRUIT_GLSL} ${BRAISE_GLSL}
      void main(){ vec3 p = vP, c = vec3(.5), e = vec3(0.); float sp = 0., nu = 0., nuit = 0.; ${SURFACES[genre]}
      vec3 N = normalize(vN), V = normalize(vV); float l = dot(N,uL), j = smoothstep(-.12,.45,l);
      c = mix(c, vec3(.95), nu); vec3 o = c*(j*1.12+.035); o += sp*(1.-nu)*pow(max(0.,dot(N,normalize(uL+V))),60.)*.5*j;
      float b = 1.-max(0.,dot(N,V)); o += uA*pow(b,3.)*uAir*(.15+.85*smoothstep(-.3,.4,l)); o += e*(1. - .35*b); if (uH > 0.) o = mix(o, o*.3 + braise(uH, fbm(p*3.4)), smoothstep(0., .25, uH));
      o += vec3(1.,.72,.34)*nuit*1.5*(1.-smoothstep(-.1,.16,l))*(1.-nu*.6);
      gl_FragColor = vec4(o,0.); // transparence nulle : signale au développement une couleur déjà finie
      #include <colorspace_fragment>
      }`,
  });
  const x = new THREE.Mesh(new THREE.SphereGeometry(r, 72, 48), m);
  x.userData.maj = (t) => { u.uT.value = t; }; x.chaleur = u.uH; x.niveau = u.uN; x.impacts = u.uI.value;
  return x;
}

export function groupe(...x) { const g = new THREE.Group(); if (x.length) g.add(...x.flat()); return g; }
export function tube(pts, r, m, o) { return maille(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, r, 7), m, o); }

// Feuille ou pétale bombé, base à l'origine, pointe vers +y.
export function feuille(L = 1, l = 0.35, bombe = 0.2, nx = 8, ny = 12) {
  const g = new THREE.PlaneGeometry(1, 1, nx, ny), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const v = P.getY(i) + 0.5, u = P.getX(i) * 2, w = l * Math.sin(Math.PI * Math.pow(v, 0.75)) ** 0.8; P.setXYZ(i, u * w, v * L, bombe * (u * u * w - Math.sin(v * Math.PI) * 0.6)); }
  g.computeVertexNormals();
  return g;
}

// Un nom flottant, toujours face à la caméra.
export function etiquette(texte, petite, { encre = '#1b2a33', bord = 'rgba(255,250,238,.88)' } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), police = '700 42px "Familjen Grotesk", sans-serif';
  x.font = police; c.width = Math.ceil(x.measureText(texte).width) + 44; c.height = 72;
  x.font = police; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 9; x.lineJoin = 'round'; x.strokeStyle = bord; x.strokeText(texte, c.width / 2, 38); x.fillStyle = encre;
  x.fillText(texte, c.width / 2, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })), k = petite ? 0.0031 : 0.0046;
  s.scale.set(c.width * k, c.height * k, 1); s.renderOrder = 2; return s;
}
