// Le développement de l'image : ombres de contact, halo des lumières vives, tons doux.
import * as THREE from '../vendor/three.module.min.js';

const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), scene = new THREE.Scene();
page.frustumCulled = false; scene.add(page);
const passe = (uniforms, corps) => new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, toneMapped: false, uniforms,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 vUv; ${corps}`,
});

export function developper(rendu) {
  const taille = new THREE.Vector2(), cible = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, type: THREE.HalfFloatType, ...o });
  const net = cible({ depthBuffer: true, samples: 4 }), creux = cible({ type: THREE.UnsignedByteType }), l1 = cible(), l2 = cible();
  net.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const U = { tC: { value: net.texture }, tZ: { value: net.depthTexture }, uP: { value: new THREE.Matrix4() }, uI: { value: new THREE.Matrix4() }, uPas: { value: new THREE.Vector2() } };
  const fCreux = passe(U, `uniform sampler2D tZ; uniform mat4 uP, uI; uniform vec2 uPas;
    // Toujours lire la profondeur au centre d'un pixel : entre deux, l'arrondi varie d'un appareil à l'autre et dessine des bandes.
    vec3 pos(vec2 u){ u = (floor(u / uPas) + .5) * uPas; vec4 p = uI * vec4(vec3(u, texture2D(tZ, u).r) * 2. - 1., 1.); return p.xyz / p.w; }
    void main(){ vec2 o = (floor(gl_FragCoord.xy) * 2. + .5) * uPas; float z = texture2D(tZ, o).r; if (z >= .99999) { gl_FragColor = vec4(1., 1., 0., 1.); return; }
      vec3 p = pos(o), a = pos(o + vec2(uPas.x, 0.)) - p, b = p - pos(o - vec2(uPas.x, 0.)), c = pos(o + vec2(0., uPas.y)) - p, d = p - pos(o - vec2(0., uPas.y));
      vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d));
      float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), s = 0.;
      for (int i = 0; i < 14; i++) { float k = (float(i) + .5) / 14., t = float(i) * 2.399963 + g * 6.2831853, r = mix(.035, .42, k * k) * (.7 + .3 * g);
        vec3 q = p + n * .012 + vec3(cos(t), sin(t), 0.) * r; vec4 e = uP * vec4(q, 1.); vec2 u = e.xy / e.w * .5 + .5; if (u != clamp(u, uPas, 1. - uPas)) continue; // hors de l'image, la profondeur est inconnue
        vec3 v = pos(u) - p; float l = length(v) + 1e-4;
        s += max(0., dot(v / l, n) - .12) * smoothstep(.62, .12, l); }
      gl_FragColor = vec4(clamp(1. - s / 14. * 2.5, 0., 1.), 1., 0., 1.); }`);
  const uL = { t: { value: null }, uPas: { value: new THREE.Vector2() }, uS: { value: 0 } };
  const fLueur = passe(uL, `uniform sampler2D t; uniform vec2 uPas; uniform float uS; void main(){ vec3 s = vec3(0.); float w = 0.;
      for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.); vec3 c = min(texture2D(t, vUv + uPas * float(i)).rgb, vec3(6.)); if (uS > .5) c *= smoothstep(1.6, 3.2, max(c.r, max(c.g, c.b))); s += c * k; w += k; } gl_FragColor = vec4(s / w, 1.); }`);
  const F = { ...U, tA: { value: creux.texture }, tL: { value: l2.texture }, uPa: { value: new THREE.Vector2() } };
  const fFin = passe(F, `uniform sampler2D tC, tZ, tA, tL; uniform vec2 uPa; uniform mat4 uI;
    float prof(vec2 u){ vec4 p = uI * vec4(vec3(u, texture2D(tZ, u).r) * 2. - 1., 1.); return p.z / p.w; }
    vec3 ton(vec3 c){ float g = dot(c, vec3(.2126, .7152, .0722)); c = max(vec3(0.), mix(vec3(g), c, .93)); return mix(c, .5 + .5 * (c - .5) / max(c, vec3(.001)), step(.5, c)); }
    void main(){ vec4 k0 = texture2D(tC, vUv); vec3 c = k0.rgb; float z = texture2D(tZ, vUv).r;
      if (z < .99999 && k0.a > .5) { float o = 0., w = 0., z0 = prof(vUv);
        for (int y = -2; y <= 1; y++) for (int x = -2; x <= 1; x++) { vec2 u = vUv + (vec2(x, y) + .5) * uPa; float k = 1. / (.02 + abs(prof(u) - z0)); o += texture2D(tA, u).r * k; w += k; }
        o /= w; float cl = smoothstep(.8, 1.6, max(c.r, max(c.g, c.b))); vec3 t = mix(vec3(o), vec3(1.), clamp(c, 0., 1.) * .35); c *= mix(t, vec3(1.), cl); c = ton(c); }
      c += texture2D(tL, vUv).rgb * .55; c = clamp(c, 0., 1.);
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; }`);
  const tirer = (m, vers) => { page.material = m; rendu.setRenderTarget(vers); rendu.render(scene, cam); };
  let vu = false;
  const o = {
    actif: true,
    dessiner(monde, vue) {
      if (!o.actif) { rendu.setRenderTarget(null); rendu.render(monde, vue); return; }
      rendu.getDrawingBufferSize(taille); const { x: W, y: H } = taille;
      if (net.width !== W || net.height !== H) { net.setSize(W, H); creux.setSize(W >> 1, H >> 1); l1.setSize(W >> 2, H >> 2); l2.setSize(W >> 2, H >> 2); }
      rendu.setRenderTarget(net); rendu.render(monde, vue);
      const info = { ...rendu.info.render }, ombre = rendu.shadowMap.autoUpdate; rendu.shadowMap.autoUpdate = false;
      U.uP.value.copy(vue.projectionMatrix); U.uI.value.copy(vue.projectionMatrixInverse); U.uPas.value.set(1 / W, 1 / H); F.uPa.value.set(2 / W, 2 / H);
      tirer(fCreux, creux);
      uL.t.value = net.texture; uL.uS.value = 1; uL.uPas.value.set(5 / W, 0); tirer(fLueur, l1);
      uL.t.value = l1.texture; uL.uS.value = 0; uL.uPas.value.set(0, 5 / H); tirer(fLueur, l2);
      tirer(fFin, null); rendu.shadowMap.autoUpdate = ombre; o.info = info;
      // Un appareil qui ne sait pas faire ces calculs rend une image noire : on revient alors au rendu direct.
      if (!vu) { vu = true; const gl = rendu.getContext(), p = new Uint8Array(4); let s = 0; for (const [a, b] of [[0.5, 0.95], [0.1, 0.6], [0.9, 0.5], [0.5, 0.05]]) { gl.readPixels(Math.floor(a * W), Math.floor(b * H), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); s += p[0] + p[1] + p[2]; } if (!s) { o.actif = false; o.dessiner(monde, vue); } }
    },
  };
  return o;
}

// Le ciel de l'étape éclaire la scène et se reflète dans les surfaces.
export function cielAutour(rendu) {
  const pm = new THREE.PMREMGenerator(rendu), s = new THREE.Scene(), u = { h: { value: new THREE.Color() }, b: { value: new THREE.Color() }, g: { value: new THREE.Color() }, l: { value: new THREE.Vector3() }, k: { value: 1 } };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(5, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: u, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 v; uniform vec3 h, b, g, l; uniform float k; void main(){ vec3 d = normalize(v); vec3 c = d.y > 0. ? mix(b, h, pow(d.y, .6)) : mix(b * .7, g, smoothstep(0., -.25, d.y));
      c += k * (vec3(1., .95, .86) * 5. * smoothstep(.82, .97, dot(d, l)) + vec3(.8, .9, 1.) * 1.3 * smoothstep(.7, .95, dot(d, normalize(vec3(-l.x, .5, -l.z))))); gl_FragColor = vec4(c, 1.); }` })));
  let vieux = null;
  return (ciel, sol, pos, force) => { u.h.value.set(ciel[0]); u.b.value.set(ciel[1]); u.g.value.set(sol); u.l.value.set(...pos).normalize(); u.k.value = force; const t = pm.fromScene(s, 0.03, 0.1, 20); vieux?.dispose(); vieux = t; return t.texture; };
}
