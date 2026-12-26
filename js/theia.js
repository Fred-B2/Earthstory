// La naissance de la Lune : Théia, une planète de la taille de Mars, heurte la jeune Terre de biais.
// Les deux planètes sont une seule surface qui s'étire et se soude, calculée pixel par pixel ; les débris suivent les mêmes orbites.
import { THREE, TAU, lisse, alea, mat, semis, caillou, points, etoiles, halo, planete, groupe, etiquette, BRUIT_GLSL, BRAISE_GLSL } from './kit.js';

const RT = 1.2, RTH = 0.64; // rayons à l'échelle : Mars fait à peu près la moitié de la Terre
const CONTACT = 4.6, DUREE = 25, ANGLE = -1.75, N = 8; // secondes, secondes, radians, nombre de masses de Théia
const pol = (r, a, y = 0) => [r * Math.cos(a), y, -r * Math.sin(a)];
const mel = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const TOUR = 1.75; // vitesse des orbites

// Une masse arrachée à l'instant du choc : elle s'écarte, puis tourne d'autant plus lentement qu'elle est loin. (même calcul en GLSL plus bas)
const orbite = (r, retard, y, s) => {
  const q = Math.max(0, s - retard * 1.5), e = 1 - Math.exp(-q * 0.8);
  return pol(1.25 + (r - 1.25) * e, ANGLE + 0.25 + retard * 0.5 + TOUR / r ** 1.5 * q + 0.35 * e, y * e);
};
const lune = (s) => { const r = 2.35 + 0.25 * lisse(8, 19, s); return pol(r, ANGLE + 0.6 + TOUR / 2.35 ** 1.5 * s, 0); };

function planetes() {
  const u = {
    uT: { value: 0 }, uS: { value: 0 }, uK: { value: 0.05 }, uTour: { value: 0 }, uTourT: { value: 0 }, uEt: { value: new THREE.Vector4(1, 0, 0, 0) },
    uB: { value: Array.from({ length: N }, () => new THREE.Vector4(0, 0, 0, 0)) }, uC: { value: new THREE.Vector3(...pol(1, ANGLE)) }, uFroid: { value: 0 },
    uL: { value: new THREE.Vector3(4, 2.4, 4).normalize() }, uPix: { value: 0.001 },
  };
  const m = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, transparent: true,
    // Bords adoucis par la transparence, tout en gardant l'alpha nul qui signale une couleur déjà finie.
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vW; uniform mat4 projectionMatrix; uniform float uT, uS, uK, uTour, uTourT, uFroid, uPix; uniform vec4 uEt, uB[${N}]; uniform vec3 uC, uL; ${BRUIT_GLSL} ${BRAISE_GLSL}
      float fond(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h*h*k*.25; }
      float terre(vec3 p){ float a = dot(p, uEt.xyz); vec3 q = p - uEt.xyz * a * (1. - 1./(1. + uEt.w)); q.y *= 1. + .5*abs(uEt.w); return length(q) - ${RT.toFixed(2)}; }
      float theia(vec3 p){ float d = 9.; for (int i = 0; i < ${N}; i++) if (uB[i].w > .01) d = fond(d, length(p - uB[i].xyz) - uB[i].w, .3); return d; }
      float carte(vec3 p){ return fond(terre(p), theia(p), uK); }
      vec3 tourner(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x - s*p.z, p.y, s*p.x + c*p.z); }
      void main(){ vec3 o = cameraPosition, d = normalize(vW - o); float t = max(0., length(o) - 5.6), fin = length(o) + 5.6, pres = 1e3, tp = t; bool vu = false;
        for (int i = 0; i < 72; i++) { float l = carte(o + d*t); if (l < .0012) { vu = true; tp = t; break; } if (l/t < pres) { pres = l/t; tp = t; } t += l*.92; if (t > fin) break; }
        float bord = vu ? 1. : 1. - smoothstep(0., 1.3, pres/uPix); if (bord < .02) discard;
        vec3 p = o + d*tp; vec2 e = vec2(.004, -.004); vec3 n = normalize(e.xyy*carte(p + e.xyy) + e.yyx*carte(p + e.yyx) + e.yxy*carte(p + e.yxy) + e.xxx*carte(p + e.xxx));
        float dT = terre(p), dH = theia(p), w = clamp(.5 + .5*(dT - dH)/max(uK, .02), 0., 1.);
        // Jeune Terre : croûte sombre fendue de lave. Théia : une planète ocre.
        vec3 q = tourner(normalize(p), uTour), z = tourner(normalize(p - uB[0].xyz), uTourT);
        float f1 = fbm(q*2.6), f2 = fbm(q*6.5 + 4.), g = 1. - smoothstep(.0, .05, abs(fbm(q*2.9 + 9.) - .5));
        vec3 cT = mix(vec3(.075,.06,.062), vec3(.25,.19,.165), smoothstep(.3,.65,f1)*.7 + f2*.35), eT = vec3(.95,.27,.04)*g*(.25 + .75*smoothstep(.4,.6,f2));
        float b1 = fbm(z*vec3(1.7,2.6,1.7) + 3.), b2 = fbm(z*5.5); vec3 cH = mix(vec3(.4,.15,.065), vec3(.83,.5,.25), smoothstep(.3,.62,b1*.75 + b2*.3)); cH = mix(cH, vec3(.17,.085,.07), smoothstep(.53,.6,fbm(z*2.1 + 17.))*.8); cH = mix(cH, vec3(.7,.5,.36), .6*smoothstep(.84,1.,abs(z.y) + .2*b2));
        // La chaleur part du point de contact et gagne toute la surface, puis la roche refroidit.
        float loin = distance(p, uC*${RT.toFixed(2)}), front = uS > 0. ? 1. - smoothstep(-.75, .1, loin - uS*1.15 + (f1 - .5)*.7) : 0.;
        if (uS > 0.) front = max(front, w*(1. - smoothstep(-.5, .12, dT - uS*.85 + (f2 - .5)*.5)));
        float h = front*mix(.74, .3, uFroid) + .16*exp(-loin*3.)*smoothstep(-.6, 0., uS);
        vec3 V = -d, c = mix(cT, cH, w); float dif = smoothstep(-.12, .5, dot(n, uL)), r = 1. - max(0., dot(n, V));
        vec3 k = c*(dif*1.15 + .03) + eT*(1. - w)*(1. - .4*r) + mix(vec3(1.,.45,.25)*.3, vec3(1.,.72,.5)*.55, w)*pow(r, 3.)*(.15 + .85*dif);
        float gr = mix(fbm(q*3.2 + vec3(0., uT*.03, 0.)), fbm(p*3. - uT*.12), clamp(w + .5*(1. - uFroid)*step(.0, uS)*smoothstep(3., 0., uS), 0., 1.));
        k = mix(k, k*.18 + braise(h, gr)*(.62 + .38*dif)*(1. - .35*r) + c*dif*.12, smoothstep(.02, .3, h)) + vec3(1.,.4,.12)*pow(r, 2.6)*.55*smoothstep(.2, .8, h);
        vec4 s = projectionMatrix*viewMatrix*vec4(p, 1.); gl_FragDepth = clamp(s.z/s.w*.5 + .5, 0., 1.);
        gl_FragColor = vec4(k, bord);
        #include <colorspace_fragment>
      }`,
  });
  const x = new THREE.Mesh(new THREE.SphereGeometry(5.6, 24, 16), m); x.frustumCulled = false; x.renderOrder = -1;
  const v = new THREE.Vector2(); x.onBeforeRender = (rendu, _, cam) => { rendu.getDrawingBufferSize(v); u.uPix.value = 2 * Math.tan(cam.fov * Math.PI / 360) / v.y; };
  return { x, u };
}

export function choc() {
  const { x: P, u } = planetes(), L = planete('roche', 0.36, { air: '#ffffff', aire: 0.05 }), ciel = etoiles(450), lueur = halo('#ff7a2c', 1, 0), brume = halo('#ff6a2a', 7.4, 0); ciel.renderOrder = -2;
  // Poussières et gouttes de roche : position = (rayon de l'orbite, retard, hauteur).
  const tirage = () => { const retard = alea() ** 1.2, r = 2.85 - 1.05 * retard + alea(-1, 1) ** 3 * 0.6; return [Math.max(1.5, r), retard, alea(-1, 1) ** 3 * 0.2]; };
  const gaz = points(9000, () => ({ p: tirage(), c: ['#8f8078', '#b09a88', '#6f625e', '#c9b7a4'][Math.floor(alea(0, 4))], s: alea() < 0.1 ? alea(3, 7) : alea(0.35, 1.2) }), `
    float S = uT - ${CONTACT.toFixed(2)}, q = max(0., S - p.y*1.5), e = 1. - exp(-q*.8), R = p.x, an = ${(ANGLE + 0.25).toFixed(4)} + p.y*.5 + ${TOUR}/pow(R, 1.5)*q + .35*e;
    float ch = exp(-max(0., q - 1.5)*.27), pris = 5.4 + aG*6.5, k = smoothstep(pris, pris + 1.9, S), rl = 2.35 + .25*smoothstep(8., 19., S), al0 = ${(ANGLE + 0.6).toFixed(4)} + ${(TOUR / 2.35 ** 1.5).toFixed(5)}*S;
    float jet = (1. - e)*.55; vec3 D = vec3(sin(aG*91.), sin(aG*57. + 1.), sin(aG*133. + 2.)); float rr = 1.25 + (R - 1.25)*e;
    p = vec3(rr*cos(an), p.z*e*rr*.7, -rr*sin(an)) + D*(jet*.5 + .05); p = mix(p, vec3(rl*cos(al0), 0., -rl*sin(al0)), k);
    al = smoothstep(.25, 1.2, q)*(1. - smoothstep(.75, 1., k))*mix(.55, .85, ch); if (s > 2.) al *= .1; s *= 1. + 1.1*ch*(1. - e*.6); vC = mix(aC, mix(vec3(.9,.27,.05), vec3(1.,.52,.16), ch), smoothstep(0., .55, ch));`);
  const n = 320, D = Array.from({ length: n }, () => ({ o: tirage(), k: 0.012 + 0.055 * alea() ** 3, pris: alea(5, 11.5), v: alea(1, 3) })), roche = mat('#a08a7c', { roughness: 1, emissive: '#ff4a10' }), rocs = semis(caillou(1, 1), roche, n, () => {});
  const noms = ['Théia', 'Jeune Terre', 'Débris', 'Lune'].map((t) => etiquette(t, false, { encre: '#f3f1ec', bord: 'rgba(23,23,29,.7)' }));
  const G = groupe(P, L, gaz, rocs, brume, lueur, ciel, ...noms);

  const maj = (temps) => {
    const t = temps % DUREE, s = t - CONTACT, B = u.uB.value;
    ciel.userData.maj(temps); gaz.userData.maj(t); L.userData.maj(t); gaz.visible = rocs.visible = s > 0;
    // Approche : Théia arrive de biais et accélère, attirée par la Terre.
    const c0 = pol(RT + RTH - 0.03, ANGLE), av = Math.max(0, -s), trajet = 0.55 * av + 0.85 * (1 - Math.exp(-av)), V = [0.98 * 0.8 + 0.18 * 0.6, 0, 0.18 * 0.8 - 0.98 * 0.6];
    const pT = s < 0 ? c0.map((v, i) => v - V[i] * trajet + (i === 1 ? 0.05 * av : 0)) : pol(0.35 + (RT + RTH - 0.38) * Math.exp(-s * 0.85), ANGLE + 1.15 * (1 - Math.exp(-s * 0.8)));
    B[0].set(...pT, s < 0 ? RTH : RTH - 0.12 * lisse(0, 3, s));
    for (let i = 1; i < N; i++) {
      const j = (i - 1) / (N - 2), o = orbite(2.75 - 1.05 * j, j, 0, s), k = lisse(0, 1.3, s - j * 0.7);
      B[i].set(...mel(pT, o, k), s < 0 ? 0 : (0.5 - 0.16 * Math.abs(j - 0.45)) * lisse(0, 0.25, s) * (1 - lisse(1.2 + j * 1.2, 4.4 + j * 1.4, s)));
    }
    u.uT.value = temps; u.uS.value = s; u.uK.value = 0.04 + 0.42 * lisse(-0.5, 0.7, s); u.uFroid.value = lisse(3, 17, s);
    u.uTour.value = t * 0.1 + (s > 0 ? 0.5 * s - 0.4 * (1 - Math.exp(-s)) : 0); u.uTourT.value = t * 0.45;
    // Marées avant le choc, puis la Terre ondule et se calme.
    const ax = s < 0 ? Math.atan2(-pT[2], pT[0]) : ANGLE + s * 1.1; u.uEt.value.set(...pol(1, ax), s < 0 ? 0.05 * lisse(-1.6, 0, s) : 0.05 * Math.exp(-s) + 0.15 * lisse(0, 0.9, s) * Math.exp(-s * 0.42));
    // Une lueur qui monte et retombe doucement, sans éclair.
    lueur.position.set(...mel(c0, pT, 0.5)); lueur.scale.setScalar(2.4 + 2.2 * lisse(0, 2.5, s)); lueur.force.value = 0.4 * lisse(-0.15, 1, s) * (1 - lisse(1.6, 5, s)); brume.force.value = 0.2 * lisse(0.2, 2.2, s) * (1 - lisse(4, 13, s));
    const pL = lune(s), taille = lisse(5.6, 12.5, s);
    roche.emissiveIntensity = 1.5 * (1 - lisse(3, 10, s));
    if (s > 0) rocs.placer((x, i) => { const d = D[i], k = lisse(d.pris, d.pris + 1.8, s); x.position.set(...mel(orbite(...d.o, s), pL, k)); x.scale.setScalar(Math.max(1e-4, d.k * lisse(d.o[1] * 1.5, d.o[1] * 1.5 + 0.5, s) * (1 - lisse(0.8, 1, k)))); x.rotation.set(s * d.v, s * d.v * 0.7, i); });
    L.visible = taille > 0; L.position.set(...pL); L.scale.setScalar(0.08 + 0.92 * Math.cbrt(taille)); L.rotation.y = s * 0.33; L.chaleur.value = 0.78 * (1 - lisse(9.5, 15.5, s));
    // Les noms, au moment où chaque astre compte.
    const noter = (i, p, y, o) => { noms[i].position.set(p[0], y, p[2]); noms[i].material.opacity = o; noms[i].visible = o > 0.01; };
    noter(0, pT, pT[1] + RTH + 0.3, lisse(0.5, 1.1, t) * (1 - lisse(-0.7, -0.1, s))); noter(1, [0, 0, 0], RT + 0.32, lisse(0.5, 1.1, t) * (1 - lisse(-0.7, -0.1, s)));
    noter(2, orbite(2.5, 0.35, 0, s), 0.55, lisse(4.2, 5, s) * (1 - lisse(7.6, 8.4, s))); noter(3, pL, 0.68, lisse(11.5, 12.4, s));
    G.userData.voile = Math.min(lisse(0, 0.7, t), 1 - lisse(DUREE - 0.9, DUREE - 0.05, t));
  };
  return { g: G, R: 3.0, tangage: 0.42, fixe: 7.4, maj, voile: () => G.userData.voile };
}
