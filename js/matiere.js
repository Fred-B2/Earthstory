// Le grain des matières : un petit bloc de bruit en 3D, lu par la carte graphique, donne à chaque
// surface son relief fin, ses nuances et ses reflets irréguliers. S'y ajoutent les dessins de
// pierre, de brique, de tuile, de bois et de feuillage portés par les maquettes (attribut aU).
import * as THREE from '../vendor/three.module.min.js';

const N = 64;
function bloc() {
  const H = new Float32Array(N ** 3); let g = 12345;
  const hasard = () => { g = (Math.imul(g, 1103515245) + 12345) | 0; return ((g >>> 8) & 0xffff) / 65535; };
  for (const [n, a] of [[8, 0.5], [16, 0.3], [32, 0.2]]) {
    const L = Float32Array.from({ length: n ** 3 }, hasard), p = N / n;
    const I = Array.from({ length: N }, (_, i) => { const f = (i % p) / p; return [Math.floor(i / p), (Math.floor(i / p) + 1) % n, f * f * (3 - 2 * f)]; });
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) {
      const [z0, z1, w] = I[z], [y0, y1, v] = I[y], A = (z0 * n + y0) * n, B = (z0 * n + y1) * n, C = (z1 * n + y0) * n, D = (z1 * n + y1) * n;
      for (let x = 0; x < N; x++) {
        const [x0, x1, u] = I[x], m = (q) => L[q + x0] + (L[q + x1] - L[q + x0]) * u, k = m(A) + (m(B) - m(A)) * v;
        H[(z * N + y) * N + x] += a * (k + (m(C) + (m(D) - m(C)) * v - k) * w);
      }
    }
  }
  const d = new Uint8Array(N ** 3 * 4), M = N - 1, o = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const h = (a, b, c) => H[((c & M) * N + (b & M)) * N + (a & M)], i = ((z * N + y) * N + x) * 4;
    d[i] = o(0.5 + 2.4 * (h(x + 1, y, z) - h(x - 1, y, z))); d[i + 1] = o(0.5 + 2.4 * (h(x, y + 1, z) - h(x, y - 1, z))); d[i + 2] = o(0.5 + 2.4 * (h(x, y, z + 1) - h(x, y, z - 1)));
    d[i + 3] = o((h(x, y, z) - 0.5) * 1.7 + 0.5);
  }
  const t = new THREE.Data3DTexture(d, N, N, N);
  Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, needsUpdate: true });
  return t;
}

export const GRAIN = { value: bloc() }, TEMPS = { value: 0 }, SOLEIL = { value: new THREE.Vector3(0, 1, 0) };

// Plusieurs modifications peuvent s'ajouter sur une même matière.
export function greffer(m, cle, f) {
  const l = (m.greffes ||= []); l.push([cle, f]);
  m.onBeforeCompile = (s) => l.forEach((x) => x[1](s));
  m.customProgramCacheKey = () => l.map((x) => x[0]).join('|');
  return m;
}

const SOMMET = `varying vec3 vD; varying mat3 vDN;
#ifdef BATI
attribute vec4 aU; varying vec2 vU; flat varying vec2 vMat;
#endif
`;
const SOMMET2 = `
{ mat3 gM = mat3(modelMatrix); vec3 gO = vec3(0.);
#ifdef USE_INSTANCING
  gM = gM * mat3(instanceMatrix); gO = instanceMatrix[3].xyz * 3.7;
#endif
  vD = position * vec3(length(gM[0]), length(gM[1]), length(gM[2])) + gO;
  gM = mat3(viewMatrix) * gM; vDN = mat3(normalize(gM[0]), normalize(gM[1]), normalize(gM[2]));
#ifdef BATI
  vU = aU.xy; vMat = aU.zw;
#endif
}`;
const TETE = `varying vec3 vD; varying mat3 vDN; uniform highp sampler3D uGrain; uniform vec3 uDet; vec4 gA, gB; float gH = 0., gFond = 1.;
#ifdef BATI
varying vec2 vU; flat varying vec2 vMat; float gJoint = 0.;
float gHasard(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
#endif
`;
// Matières des maquettes : 1 pierre, 2 brique, 3 tuile, 4 chaume, 5 bois, 6 branche de sapin, 7 bouquet de feuilles.
const COULEUR = `
gA = texture(uGrain, vD * uDet.y); gB = texture(uGrain, vD * uDet.y * 4.3 + .37);
gH = (gA.w - .5) * .6 + (gB.w - .5) * .4;
diffuseColor.rgb *= 1. + uDet.z * gH;
#ifdef BATI
{ float gM = vMat.x, gS = vMat.y;
  if (gM > 7.5) { vec4 r = texture(uGrain, vD * 7.); diffuseColor.rgb *= .5 + 1. * smoothstep(.25, .75, r.w); gH += (r.w - .5) * 2.; gB.xyz = mix(gB.xyz, r.xyz * 2.4 - .7, .8); }
  else if (gM > 5.5) {
    if (gM < 6.5) { float a = abs(vU.x), l = (1. - vU.y * .85) * (.35 + .65 * fract(vU.y * 7. - a * .9)); if (a > l) discard; diffuseColor.rgb *= .72 + .5 * vU.y; }
    else { float ok = 0., nu = 0.; for (int i = 0; i < 6; i++) { float f = float(i), an = f * 1.047 + gS * 6.3; vec2 d = vec2(cos(an), sin(an)), q = vU - d * .5; float x = dot(q, d) / .48, y = dot(q, vec2(-d.y, d.x)) / .23; if (x * x + abs(y) < 1.) { ok = 1.; nu = .82 + .3 * fract(gS * 7. + f * .37) - .22 * smoothstep(.16, .0, abs(y)); } } if (ok < .5) discard; diffuseColor.rgb *= nu; }
  } else if (gM > 4.5) {
    float r = texture(uGrain, vec3(vU.x * 14., vU.y * .7, gS * 5.)).w; diffuseColor.rgb *= .78 + .44 * r; gH += (r - .5) * .8;
  } else if (gM > 3.5) {
    float r = texture(uGrain, vec3(vU.x * 9., vU.y * .9, gS)).w, k = fract(vU.y * 7. + r * .6); diffuseColor.rgb *= (.62 + .7 * r) * (.75 + .25 * smoothstep(.0, .25, k)); gH += (r - .5) * 1.4;
  } else if (gM > .5) {
    vec2 t = gM < 1.5 ? vec2(.135, .062) : gM < 2.5 ? vec2(.062, .024) : vec2(.05, .052);
    vec2 q = vU / t; float rang = floor(q.y); q.x += .5 * mod(rang, 2.) + (gM < 1.5 ? .3 * gHasard(vec2(rang, gS)) : 0.);
    vec2 c = floor(q), f = fract(q), w = fwidth(vU / t); float net = 1. - smoothstep(.25, .75, max(w.x, w.y)), al = gHasard(c + gS * 31.);
    if (gM < 2.5) { vec2 e = vec2(.028, .075) * (gM < 1.5 ? 1. : 1.5), b = min(f, 1. - f); vec2 s = smoothstep(vec2(0.), e + w, b); gJoint = 1. - s.x * s.y;
      diffuseColor.rgb *= mix(1., (.87 + .26 * al) * (gM < 1.5 ? 1. - .34 * gJoint : 1. + .28 * gJoint), net); gH -= gJoint * net * .55; }
    else { float bo = f.y + .28 * (1. - 4. * (f.x - .5) * (f.x - .5)); float omb = smoothstep(.0, .3 + w.y, f.y) ; gJoint = 1. - omb * smoothstep(0., .1 + w.x, min(f.x, 1. - f.x));
      diffuseColor.rgb *= mix(1., (.8 + .36 * al) * (1. - .45 * gJoint) * (.9 + .12 * bo), net); gH -= gJoint * net * .8; }
  }
}
#endif
gFond = clamp(1. + gH * .9, .55, 1.12); diffuseColor.rgb *= mix(1., gFond, uDet.x);`;
const RELIEF = `
#ifdef BATI
if (vMat.x > 5.5 && vMat.x < 7.5) { normal *= faceDirection; } else {
#endif
{ vec3 g = (gA.xyz - .5) * .9 + (gB.xyz - .5) * .75; vec3 n = vDN * g; n -= dot(n, normal) * normal; normal = normalize(normal - uDet.x * 1.15 * n); }
#ifdef BATI
}
#endif`;
const RUGUEUX = `roughnessFactor = clamp(roughnessFactor - gH * .35 * uDet.x, .04, 1.);`;

// det : [force du relief, finesse, nuances de couleur]
export function detailler(m, [force, finesse = 1.4, nuance = 0.35], bati = false) {
  const u = { value: new THREE.Vector3(force, finesse, nuance) };
  m.grain = u;
  if (bati) m.defines = { ...m.defines, BATI: '' };
  return greffer(m, 'grain', (s) => {
    s.uniforms.uGrain = GRAIN; s.uniforms.uDet = u;
    s.vertexShader = SOMMET + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>${SOMMET2}`);
    s.fragmentShader = TETE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>${COULEUR}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${RUGUEUX}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>${RELIEF}`);
  });
}

// Herbe et feuilles : les deux faces reçoivent la même lumière.
export const deuxFaces = (m) => greffer(m, 'faces', (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal *= faceDirection;'); });

// Mèches de poil : chacune est découpée en quatre brins de longueurs inégales, effilés vers la pointe.
// De loin, quand un brin devient plus fin qu'un pixel, la mèche redevient d'un seul tenant pour ne pas scintiller.
export const brins = (m) => greffer(m, 'brins', (s) => {
  s.vertexShader = 'attribute vec3 aBrin; varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = aBrin;');
  s.fragmentShader = 'varying vec3 vB;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    { float q = (vB.x * .5 + .5) * 3.999, pas = fwidth(q), i = floor(q), g = fract(sin(i * 12.9898 + vB.z * 78.233) * 43758.5453), bord = abs(fract(q) - .5) * 2., v = vB.y / (.6 + .4 * g);
      if (pas > .8) { if (abs(vB.x) > 1. - vB.y * vB.y) discard; } else { if (bord > 1. - v * v) discard; diffuseColor.rgb *= mix((.8 + .4 * g) * (1.08 - .3 * bord * bord), 1., smoothstep(.35, .8, pas)); } }`);
});

// Surface de l'eau : rides mouvantes.
export const rider = (m, force = 0.35) => greffer(m, `rides${force}`, (s) => {
  s.uniforms.uGrain = GRAIN; s.uniforms.uT = TEMPS;
  s.vertexShader = 'varying vec3 vD;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = (modelMatrix * vec4(position, 1.)).xyz;');
  s.fragmentShader = 'varying vec3 vD; uniform highp sampler3D uGrain; uniform float uT;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { vec2 g = texture(uGrain, vec3(vD.xz * .42 + uT * .012, uT * .045)).xy + texture(uGrain, vec3(vD.zx * 1.3 - uT * .02, uT * .07)).yx * .6 - .8; normal = normalize(normal + mat3(viewMatrix) * vec3(g.x, 0., g.y) * ${force.toFixed(2)}); }`);
});

// Volutes : fumée ombrée ou flamme lumineuse, toujours face à la caméra.
export function volute({ couleur = '#fff', flamme = false, opacite = 0.7 }) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: flamme ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uGrain: GRAIN, uT: TEMPS, uL: SOLEIL, uC: { value: new THREE.Color(couleur) }, uO: { value: opacite } },
    vertexShader: `varying vec2 vP; varying vec3 vC, vL; varying float vG; uniform vec3 uL;
      void main(){ vP = position.xy * 2.; vec4 c = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.);
      c.xy += position.xy * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz)) * ${flamme ? '3.4' : '3.1'};
      vC = vec3(1.);
      #ifdef USE_INSTANCING_COLOR
      vC = instanceColor;
      #endif
      vG = fract(float(gl_InstanceID) * .618); vL = mat3(viewMatrix) * uL; gl_Position = projectionMatrix * c; }`,
    fragmentShader: `varying vec2 vP; varying vec3 vC, vL; varying float vG; uniform highp sampler3D uGrain; uniform vec3 uC; uniform float uT, uO;
      void main(){ vec4 a = texture(uGrain, vec3(vP * .16 + vG * 3., vG * 5. + uT * .03)), b = texture(uGrain, vec3(vP * .45 - vG, vG * 2. + uT * .05));
      float d = length(vP), h = (a.w - .5) * .9 + (b.w - .5) * .45, al = smoothstep(1., ${flamme ? '.1' : '.35'}, d + h * .75);
      ${flamme ? 'gl_FragColor = vec4(vC * uC * (.5 + al), al * uO);' : `vec3 n = normalize(vec3(vP, sqrt(max(.05, 1. - d * d))) + ((a.xyz - .5) + (b.xyz - .5) * .7) * 1.6); float l = .5 + .5 * dot(n, vL);
      gl_FragColor = vec4(vC * uC * mix(.5, 1.12, l), al * uO);`}
      #include <colorspace_fragment>
      }`,
  });
}
