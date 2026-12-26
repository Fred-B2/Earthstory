// Garnit les sols de brins d'herbe et de gravier, partout où rien n'est posé.
import { THREE, bruit, lisse, mat } from './kit.js';
import { TEMPS, greffer, deuxFaces } from './matiere.js';

const L = 192, oeil = new THREE.OrthographicCamera(-3, 3, 3, -3, 0, 9); oeil.position.set(0, 5, 0); oeil.up.set(0, 0, -1); oeil.lookAt(0, 0, 0);
const relief = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: `varying float vY; void main(){ vec4 p = vec4(position, 1.);
  #ifdef USE_INSTANCING
  p = instanceMatrix * p;
  #endif
  p = modelMatrix * p; vY = p.y; gl_Position = projectionMatrix * viewMatrix * p; }`, fragmentShader: 'varying float vY; void main(){ gl_FragColor = vec4(vY, 0., 0., 1.); }' });
let cible = null;
const suite = (n) => { let g = n; return (a = 0, b = 1) => { g = (g * 16807) % 2147483647; return a + (b - a) * g / 2147483647; }; };

function touffe() {
  const P = [], N = [], V = [];
  for (let i = 0; i < 4; i++) { const a = i * 2.1, x = Math.cos(a) * 0.35, z = Math.sin(a) * 0.35, c = Math.cos(a + 1.2) * 0.13, s = Math.sin(a + 1.2) * 0.13, dx = Math.cos(a) * 0.35, dz = Math.sin(a) * 0.35, h = 0.7 + 0.3 * (i % 2);
    const q = [[x - c, 0, z - s], [x + c, 0, z + s], [x - c * 0.6 + dx * 0.3, h * 0.55, z - s * 0.6 + dz * 0.3], [x + c * 0.6 + dx * 0.3, h * 0.55, z + s * 0.6 + dz * 0.3], [x + dx, h, z + dz]];
    [0, 1, 2, 2, 1, 3, 2, 3, 4].forEach((k) => { P.push(...q[k]); N.push(dx * 0.5, 0.9, dz * 0.5); const v = 0.62 + 0.5 * q[k][1]; V.push(v, v, v * 0.95); }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(V, 3)); return g;
}

export function garnir(rendu, g) {
  let s; g.traverse((o) => { if (o.userData.sol) s = o; });
  if (!rendu || !s) return;
  const { r, dessus, dessus2 } = s.userData.sol;
  // Vue de dessus : la hauteur du premier objet rencontré en chaque point.
  cible ||= new THREE.WebGLRenderTarget(L, L, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const m = new THREE.Scene(), caches = [], T = new Float32Array(L * L * 4); m.add(g); m.overrideMaterial = relief;
  g.traverse((o) => { if (o.visible && (o.isPoints || o.isSprite || o.material?.isShaderMaterial)) { caches.push(o); o.visible = false; } });
  const f = rendu.getClearColor(new THREE.Color()), fa = rendu.getClearAlpha(); rendu.setClearColor(0, 1);
  rendu.setRenderTarget(cible); rendu.render(m, oeil); rendu.setClearColor(f, fa); rendu.readRenderTargetPixels(cible, 0, 0, L, L, T); rendu.setRenderTarget(null);
  caches.forEach((o) => { o.visible = true; }); m.remove(g);
  const haut = (x, z) => T[(Math.min(L - 1, Math.max(0, Math.floor((0.5 - z / 6) * L))) * L + Math.min(L - 1, Math.max(0, Math.floor((x / 6 + 0.5) * L)))) * 4];
  const libre = (x, z) => { const h = s.h(x, z); for (const [a, b] of [[0, 0], [0.045, 0], [-0.045, 0], [0, 0.045], [0, -0.045]]) if (Math.abs(haut(x + a, z + b) - h) > 0.05) return false; return true; };
  const A = new THREE.Color(dessus), B = new THREE.Color(dessus2), c = new THREE.Color(), d = suite(Math.round(r * 1e4) + A.getHex()), o = new THREE.Object3D(), H = [], G = [];
  const vert = (k) => k.g > k.r * 1.04 && k.g > k.b * 1.5, pres = vert(A) || vert(B);
  for (let i = 0; i < (pres ? 5200 : 700); i++) {
    const a = d(0, 6.2832), q = Math.sqrt(d()) * r * 0.985, x = Math.cos(a) * q, z = Math.sin(a) * q; if (!libre(x, z)) continue;
    const k = lisse(-0.4, 0.5, bruit(x * 2.1, 1, z * 2.1)); c.copy(A).lerp(B, k);
    const v = vert(A) * (1 - k) + vert(B) * k; if (d() < v * 0.96 + (pres ? 0.12 : 0)) H.push([x, z, c.clone()]); else if (d() < (pres ? 0.1 : 0.55)) G.push([x, z, c.clone()]);
  }
  const semer = (geo, mt, l, poser) => { if (!l.length) return; const x = new THREE.InstancedMesh(geo, mt, l.length); l.forEach(([a, b, k], i) => { o.rotation.set(0, d(0, 6.28), 0); o.position.set(a, s.h(a, b), b); poser(o, k); o.updateMatrix(); x.setMatrixAt(i, o.matrix); x.setColorAt(i, k); }); x.receiveShadow = true; x.frustumCulled = false; g.add(x); };
  const mh = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 });
  greffer(mh, 'brins', (p) => { p.uniforms.uT = TEMPS; p.vertexShader = 'uniform float uT;\n' + p.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += position.y * .22 * sin(uT * 1.6 + instanceMatrix[3].x * 2.3 + instanceMatrix[3].z * 1.7);'); });
  deuxFaces(mh);
  semer(touffe(), mh, H, (p, k) => { p.position.y -= 0.004; const e = d(0.028, 0.058); p.scale.set(e, e * d(0.9, 1.7), e); k.multiplyScalar(d(0.9, 1.25)); });
  semer(new THREE.DodecahedronGeometry(1, 0), mat('#fff', { roughness: 0.95 }), G, (p, k) => { p.scale.set(d(0.008, 0.026), d(0.006, 0.014), d(0.008, 0.024)); k.multiplyScalar(d(0.7, 1.35)); });
}
