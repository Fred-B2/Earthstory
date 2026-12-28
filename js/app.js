import * as THREE from '../vendor/three.module.min.js';
import ONGLETS from './onglets.js';
import { chercher, surligner } from './recherche.js';
import { points } from './kit.js';
import { TEMPS, SOLEIL } from './matiere.js';
import { developper, cielAutour } from './image.js';
import { garnir } from './sol.js';
import SCENES, { construire } from './scenes.js';
import './globe.js';
import './belgique.js';
import './france.js';
import './inventions.js';
import './inventions-modernes.js';
import './inventions-anciennes.js';
import './inventions-electriques.js';
import './portrait.js';

const $ = (id) => document.getElementById(id);
const calme = matchMedia('(prefers-reduced-motion: reduce)');
const DUREE = 9; // secondes par étape en lecture automatique, sauf si l'étape donne sa propre `duree`

// L'onglet affiché : ses étapes, ses chapitres, son point de départ dans le temps.
let onglet, ETAPES, CHAPITRES, DEBUT, debuts;
const volets = new Map(), famille = (o) => ONGLETS.filter((x) => (x.dans || x.id) === (o.dans || o.id)); // les frises d'un même onglet, et la dernière ouverte
const places = new Map(); // dernière étape vue dans chaque onglet
function choisir(o) {
  onglet = o; ({ etapes: ETAPES, chapitres: CHAPITRES } = o); DEBUT = ETAPES[0].t;
  // Une étape isolée au milieu d'un autre chapitre reste dans la tranche en cours.
  debuts = CHAPITRES.map((c) => ETAPES.findIndex((e) => e.chapitre === c.id));
}
const trouver = (hash) => { for (const o of ONGLETS) { const i = o.etapes.findIndex((e) => `#${e.id}` === hash); if (i >= 0) return [o, i]; } return null; };
const borner = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- Moteur 3D ---------- */

let rendu = null, labo = null, ciel = null;
const monde = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.5, 160);
const soleil = new THREE.DirectionalLight('#fff', 3), ambiance = new THREE.HemisphereLight('#fff', '#444', 1.4), contre = new THREE.DirectionalLight('#fff', 0.7);
soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -0.0005; soleil.shadow.normalBias = 0.018; soleil.shadow.radius = 3.5;
Object.assign(soleil.shadow.camera, { left: -3.6, right: 3.6, top: 3.9, bottom: -3.2, near: 0.5, far: 20 });
monde.add(soleil, soleil.target, ambiance, contre);

const fond = document.createElement('canvas'); fond.width = 4; fond.height = 256;
const texFond = new THREE.CanvasTexture(fond); texFond.colorSpace = THREE.SRGBColorSpace; monde.background = texFond;

function demarrer3D() {
  try {
    rendu = new THREE.WebGLRenderer({ canvas: $('toile'), antialias: true, powerPreference: 'high-performance' });
  } catch { document.body.classList.add('sans3d'); $('toile').hidden = true; return; }
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap;
  rendu.toneMapping = THREE.NeutralToneMapping; rendu.toneMappingExposure = 1.0;
  labo = developper(rendu); ciel = cielAutour(rendu);
}

const garde = new Map(); // scènes déjà construites, les plus récentes en dernier
function obtenir(i) {
  const n = ETAPES[i].scene;
  let s = garde.get(n);
  if (s) { garde.delete(n); garde.set(n, s); return s; }
  s = construire(n, i); garnir(rendu, s.g); garde.set(n, s);
  if (garde.size > 5) {
    const vieux = [...garde.keys()].find((k) => k !== n && garde.get(k) !== active);
    garde.get(vieux).g.traverse((o) => { o.geometry?.dispose(); o.dispose?.(); [o.material].flat().forEach((m) => { if (m) { m.map?.dispose(); m.uniforms?.uM?.value?.dispose(); m.dispose(); } }); });
    garde.delete(vieux);
  }
  return s;
}

const doigts = new Map(); let ecart = 0;
const vue = { lacet: 0, tangage: 0.2, zoom: 1, elan: 0, repos: 0, dx: 0, dy: 0, d: 12, entree: 0 };
let active = null, horloge = 0, avantT = 0, sale = true;

function cadrer(net) {
  if (!active) return;
  const W = innerWidth, H = innerHeight, r = $('scene').getBoundingClientRect();
  const c = Math.max(120, Math.min(r.width, r.height * 1.0)), f = Math.tan(cam.fov * Math.PI / 360);
  const but = [W / 2 - (r.left + r.width / 2), H / 2 - (r.top + r.height / 2), (active.R * 1.03 * H) / (c * f) / vue.zoom];
  const k = net ? 1 : 0.16; vue.dx += (but[0] - vue.dx) * k; vue.dy += (but[1] - vue.dy) * k; vue.d += (but[2] - vue.d) * k;
  if (Math.abs(but[2] - vue.d) + Math.abs(but[1] - vue.dy) > 0.01) sale = true;
  cam.aspect = W / H; cam.setViewOffset(W, H, vue.dx, vue.dy, W, H);
  const d = vue.d * (1 + 0.55 * vue.entree), ct = Math.cos(vue.tangage);
  // En zoomant, on vise un peu plus haut : les visages restent sous les onglets au lieu de passer derrière.
  const cy = (active.cy || 0) + (active.tourner ? 0 : active.R * 0.27 * Math.max(0, 1 - 1 / vue.zoom));
  cam.position.set(Math.sin(vue.lacet) * ct * d, cy + Math.sin(vue.tangage) * d, Math.cos(vue.lacet) * ct * d); cam.lookAt(0, cy, 0);
}

// Si l'appareil peine à suivre, on allège l'image par paliers : finesse d'abord, effets ensuite.
const PALIERS = [[2, true], [1.5, true], [1.5, false], [1, false]];
let voile = '1', palier = 0, mesures = [];
function surveiller(ms) {
  if (ms > 250 || vue.entree > 0.02 || palier === PALIERS.length - 1) { mesures = []; return; }
  if (mesures.push(ms) < 50) return;
  const m = mesures.sort((a, b) => a - b)[25]; mesures = [];
  if (m > 27) { palier++; if (!PALIERS[palier][1]) labo.actif = false; taille(); }
}

function taille() {
  if (!rendu) return;
  const pr = Math.min(devicePixelRatio || 1, PALIERS[palier][0]);
  rendu.setPixelRatio(pr); rendu.setSize(innerWidth, innerHeight, false);
  points.px.value = innerHeight * pr * 0.062; sale = true; cadrer(true);
}

function image(ms) {
  requestAnimationFrame(image);
  const ecoule = ms - avantT, dt = Math.min(0.05, ecoule / 1000 || 0); avantT = ms;
  if (!rendu || !active || document.hidden) return;
  if (calme.matches) { if (!sale) return; sale = false; horloge = active.fixe ?? 2.5; vue.entree = 0; }
  else {
    surveiller(ecoule); horloge += dt; vue.entree *= Math.exp(-dt * 4.5); vue.repos += dt;
    vue.lacet += vue.elan * dt; vue.elan *= Math.exp(-dt * 3);
    if (vue.roule && !doigts.size) { const f = Math.exp(-dt * 3.2); active.tourner?.(vue.roule[0] * dt, vue.roule[1] * dt); vue.roule = Math.hypot(...vue.roule) > 2 ? vue.roule.map((v) => v * f) : null; }
    if (vue.retour) { const k = Math.exp(-dt * 2.2); vue.lacet = Math.atan2(Math.sin(vue.lacet), Math.cos(vue.lacet)) * k; vue.tangage += ((active.tangage ?? 0.2) - vue.tangage) * (1 - k); }
    if (vue.repos > 2.5 && !active.borne && !active.viser) vue.lacet += dt * 0.07 * borner((vue.repos - 2.5) / 2, 0, 1);
  }
  if (active.borne) vue.lacet = borner(vue.lacet, -active.borne, active.borne);
  dessiner();
}
function dessiner() { document.body.classList.toggle('pres', vue.zoom > 1.15); TEMPS.value = horloge; active.maj?.(horloge); const v = active.voile && !calme.matches ? active.voile().toFixed(2) : '1'; if (v !== voile) $('toile').style.opacity = voile = v; cadrer(calme.matches); labo.dessiner(monde, cam); }
SCENES.signal = () => { sale = true; };

function montrer(i) {
  const e = ETAPES[i];
  const avant = active, suite = avant && avant === obtenir(i); // même scène : elle évolue sans coupure
  active = obtenir(i); active.viser?.(e, horloge, !suite || calme.matches);
  if (avant && !suite) monde.remove(avant.g);
  if (!suite) monde.add(active.g);
  const x = fond.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, e.ciel[0]); g.addColorStop(0.62, e.ciel[1]); x.fillStyle = g; x.fillRect(0, 0, 4, 256); texFond.needsUpdate = true;
  const j = { c: '#fff6e8', f: 3, ciel: '#ffffff', sol: '#5a5048', a: 1.5, pos: [3, 5, 4], ...active.jour };
  soleil.color.set(j.c); soleil.intensity = j.f * 0.82; soleil.position.set(...j.pos).normalize().multiplyScalar(9);
  ambiance.color.set(j.ciel); ambiance.groundColor.set(j.sol); ambiance.intensity = j.a * 0.3;
  SOLEIL.value.set(...j.pos).normalize(); monde.environment = ciel([e.ciel[0], e.ciel[1]], j.sol, j.pos, Math.min(1, j.f / 3)); monde.environmentIntensity = 0.1 + j.a * 0.24;
  contre.color.set(e.ciel[0]); contre.intensity = 0.9; contre.position.set(-j.pos[0], 2, -j.pos[2]);
  vue.roule = null; $('astuce').hidden = !active.tourner;
  if (suite) { vue.retour = !calme.matches; vue.elan = 0; if (calme.matches) vue.lacet = active.lacet || 0; vue.repos = 0; sale = true; return; }
  Object.assign(vue, { retour: false, lacet: active.lacet || 0, tangage: active.tangage ?? 0.2, zoom: 1, elan: 0, repos: 0, entree: calme.matches ? 0 : 1 });
  horloge = 0; cadrer(true); sale = true;
}

/* ---------- Récit ---------- */

const nombre = (n, d = 0) => n.toLocaleString('fr-FR', { maximumFractionDigits: d });
// Toute l'histoire ramenée à une année : Big Bang le 1er janvier, aujourd'hui le 31 décembre à minuit.
function calendrier(t) {
  const debut = onglet.annee;
  if (t === 0) return `${debut} 31 décembre, minuit pile`;
  const s = 365 * 86400 * (1 - t / DEBUT), d = new Date(Date.UTC(2023, 0, 1) + s * 1000), j = d.getUTCDate(), reste = 365 * 86400 - s;
  if (reste < 60) return `${debut} 31 déc., ${nombre(reste)} s avant minuit`;
  if (reste < 3600) return `${debut} 31 déc., ${nombre(reste / 60)} min avant minuit`;
  if (reste < 86400) return `${debut} 31 décembre, ${d.getUTCHours()} h ${String(d.getUTCMinutes()).padStart(2, '0')}`;
  return `${debut} ${j === 1 ? '1er' : j} ${d.toLocaleDateString('fr-FR', { month: 'long', timeZone: 'UTC' })}`;
}
// Espaces insécables et apostrophes typographiques.
const fine = (x) => x.replace(/ ([%:;!?])/g, '\u00a0$1').replace(/(\d) (?=\d|m\b|km\b|cm\b|ans\b|million|milliard)/g, '$1\u00a0').replace(/'/g, '\u2019');

function ecrire(i) {
  const e = ETAPES[i], r = document.documentElement.style;
  r.setProperty('--haut', e.ciel[0]); r.setProperty('--bas', e.ciel[1]); r.setProperty('--encre', e.encre);
  document.querySelector('meta[name=theme-color]').content = e.ciel[0];
  $('date').textContent = fine(e.date); $('titre').textContent = fine(e.titre); $('texte').textContent = fine(e.texte); $('note').textContent = fine(e.note || '');
  $('surnom').hidden = !e.surnom; $('surnom').textContent = fine(e.surnom || '');
  $('perte').hidden = !e.crise && !e.regne;
  if (e.regne) { const b = document.createElement('i'); b.style.setProperty('--p', `${e.part}%`); $('perte').replaceChildren(b, `${e.regne} ${e.temps}${e.encours ? ', en cours' : ''}`); }
  if (e.crise) { const b = document.createElement('i'); b.style.setProperty('--p', `${e.perte}%`); $('perte').replaceChildren(b, fine(`${e.pertePrefixe || 'Environ'} ${e.perte} % des espèces perdues`)); }
  $('naissance').hidden = !e.naissance;
  if (e.naissance) { const [n, ...c] = e.naissance, b = document.createElement('i'); b.style.background = `linear-gradient(90deg, ${c[0]} 33.3%, ${c[1]} 33.3% 66.6%, ${c[2]} 66.6%)`; $('naissance').replaceChildren(b, n); }
  const a = $('source').firstElementChild; a.href = e.source[1]; a.textContent = fine(`Source : ${e.source[0]}`);
  const c = $('credit').firstElementChild; $('credit').hidden = !e.credit; if (e.credit) { c.href = e.credit[1]; c.textContent = fine(`Portrait : ${e.credit[0]}`); }
  $('scene').setAttribute('aria-label', `${e.regne ? 'Portrait' : 'Scène 3D'} : ${e.titre}`);
  $('recit').scrollTop = 0;
}

function reperes(i) {
  const e = ETAPES[i], c = $('curseur');
  c.value = i; c.setAttribute('aria-valuetext', `${e.date}, ${e.titre}`);
  $('avant').disabled = i === 0; $('apres').disabled = i === ETAPES.length - 1;
  document.querySelectorAll('#crans i').forEach((x, k) => x.classList.toggle('fait', k <= i));
  document.querySelectorAll('#chapitres button').forEach((b) => (b.dataset.c === chapitreDe(i) ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  document.querySelectorAll('#liste-corps button').forEach((b) => (+b.dataset.i === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  if (e.regne) {
    // Pour un règne, la barre montre sa place et sa durée entre le premier souverain et aujourd'hui.
    const a = 1 - e.t / DEBUT; $('aiguille').style.transform = `translateX(${a * 100}%) scaleX(${Math.max(0.006, 1 - e.fin / DEBUT - a)})`;
    const [qui, depuis] = onglet.rang; $('calendrier').textContent = `${i ? `${i + 1}e` : '1er'} ${qui} sur ${ETAPES.length} ${depuis}`; return;
  }
  $('aiguille').style.transform = `scaleX(${1 - e.t / DEBUT})`;
  $('calendrier').textContent = calendrier(e.t);
}

const chapitreDe = (i) => CHAPITRES[debuts.filter((d) => d <= i).length - 1].id;

let attente = 0, demande = -1;
function aller(i, { net = false } = {}) {
  i = borner(i, 0, ETAPES.length - 1);
  if (i === demande) return;
  demande = i; reperes(i); clearTimeout(attente); programmer();
  places.set(onglet, i);
  try { history.replaceState(null, '', `#${ETAPES[i].id}`); } catch { /* cadre sans adresse */ }
  const suite = active && garde.get(ETAPES[i].scene) === active;
  if (!suite) $('voile').classList.remove('leve'); $('recit').classList.add('change');
  attente = setTimeout(() => {
    ecrire(i);
    // Une image de répit pour que le voile et le texte s'affichent avant la sculpture de la scène.
    requestAnimationFrame(() => setTimeout(() => {
      if (demande !== i) return;
      $('recit').classList.remove('change');
      if (rendu) { try { montrer(i); } catch (x) { console.error(x); } }
      $('voile').classList.add('leve');
      attente = setTimeout(() => { if (rendu && demande === i && i + 1 < ETAPES.length) (window.requestIdleCallback || setTimeout)(() => { if (demande === i) obtenir(i + 1); }); }, 1400);
    }, 0));
  }, net ? 0 : 260);
}

let lecture = false, minuterie = 0;
function programmer() { clearTimeout(minuterie); if (lecture) minuterie = setTimeout(() => (demande < ETAPES.length - 1 ? aller(demande + 1) : jouer(false)), 1000 * (ETAPES[demande].duree || DUREE)); }
function jouer(v) {
  lecture = v; if (v && demande === ETAPES.length - 1) aller(0);
  $('lecture').setAttribute('aria-pressed', v); $('lecture').querySelector('span').textContent = v ? 'Pause' : 'Lecture';
  $('lecture').setAttribute('aria-label', v ? 'Mettre en pause' : 'Lecture automatique');
  $('icone-lecture').setAttribute('d', v ? 'M6 5h4.200v14H6zm7.800 0H18v14h-4.200z' : 'M7 4.5v15l12.5-7.5z'); programmer();
}

/* ---------- Construction de la page ---------- */

const aiguille = $('aiguille');
function dresser() {
  const dernier = ETAPES.length - 1;
  $('curseur').max = dernier;
  // Le centre du curseur va de 11 px à (largeur - 11 px) : les crans suivent la même règle.
  $('crans').replaceChildren(...ETAPES.map((e, i) => { const x = document.createElement('i'); if (e.crise) x.className = 'crise'; else if (e.naissance) x.className = 'naissance'; else if (debuts.includes(i)) x.className = 'debut'; x.style.left = `calc(11px + (100% - 22px) * ${i / dernier})`; return x; }));
  $('chapitres').replaceChildren(...CHAPITRES.map((c, k) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.c = c.id; b.textContent = c.nom; b.onclick = () => { jouer(false); aller(debuts[k]); }; return b; }));
  $('reel').replaceChildren(aiguille, ...ETAPES.map((e) => { const x = document.createElement('b'); x.style.left = `${(1 - e.t / DEBUT) * 100}%`; return x; }));
  $('liste-corps').replaceChildren(); $('liste-titre').textContent = onglet.liste;
  CHAPITRES.forEach((c, k) => {
    const h = document.createElement('h3'); h.textContent = c.nom; $('liste-corps').append(h);
    ETAPES.slice(debuts[k], debuts[k + 1]).forEach((e, j) => {
      const b = document.createElement('button'), t = document.createElement('span'), d = document.createElement('span');
      b.type = 'button'; b.dataset.i = debuts[k] + j; t.textContent = fine(e.surnom && e.regne ? `${e.titre}, ${e.surnom}` : e.titre); d.textContent = fine(e.date); if (e.crise) b.className = 'crise'; if (e.naissance) b.className = 'naissance';
      b.append(t, d); b.onclick = () => { $('liste').close(); jouer(false); aller(debuts[k] + j); }; $('liste-corps').append(b);
    });
  });
  document.querySelectorAll('#onglets button').forEach((b) => (b.dataset.o === (onglet.dans || onglet.id) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  document.body.classList.toggle('royaute', !!onglet.rang);
  const V = famille(onglet); $('volets').hidden = V.length < 2; volets.set(V[0], onglet);
  $('volets').replaceChildren(...(V.length < 2 ? [] : V.map((o) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o.volet; if (o === onglet) b.setAttribute('aria-current', 'true'); b.onclick = () => ouvrir(o); return b; })));
}

function ouvrir(o, i = places.get(o) ?? 0) {
  if (o === onglet) return aller(i);
  jouer(false); choisir(o); dresser(); demande = -1; aller(i);
}
$('onglets').append(...ONGLETS.filter((o) => !o.dans).map((o) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.o = o.id; b.textContent = o.nom; b.onclick = () => ouvrir(volets.get(o) || o); return b; }));

/* ---------- Recherche ---------- */

const IDEES = ['Dinosaures', 'Napoléon', '1789', 'Pangée', 'Bruxelles', 'Premiers humains', 'Électricité'];
const marquer = (texte, mots) => surligner(fine(texte), mots).map(([t, oui]) => { if (!oui) return t; const m = document.createElement('mark'); m.textContent = t; return m; });
function fouiller() {
  const q = $('saisie').value.trim(), { mots, resultats, proche } = chercher(q), n = resultats.length;
  $('idees').hidden = !!q; $('recherche').scrollTop = 0;
  $('bilan').textContent = !q ? 'Par exemple' : proche ? `Rien en ${q}. Les étapes les plus proches :` : n ? `${n} résultat${n > 1 ? 's' : ''}` : `Aucun résultat pour « ${q} ». Essayez un seul mot ou une année.`;
  $('trouvailles').replaceChildren(...resultats.map((r) => {
    const b = document.createElement('button'), haut = document.createElement('span'), t = document.createElement('b'), d = document.createElement('span'), o = document.createElement('small');
    b.type = 'button'; t.append(...marquer(r.titre, mots)); d.append(...marquer(r.etape.date, mots)); haut.append(t, d); b.append(haut);
    if (r.extrait) { const x = document.createElement('span'); x.append(...marquer(r.extrait, mots)); b.append(x); }
    o.textContent = r.nom; b.append(o);
    b.onclick = () => { $('recherche').close(); jouer(false); ouvrir(r.onglet, r.i); };
    return b;
  }));
}
$('idees').append(...IDEES.map((x) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.onclick = () => { $('saisie').value = x; fouiller(); }; return b; }));
const ouvrirRecherche = () => { fouiller(); $('recherche').showModal(); $('saisie').focus(); $('saisie').select(); };
$('chercher').onclick = ouvrirRecherche;
$('quitter').onclick = () => $('recherche').close();
$('recherche').onclick = (e) => { if (e.target === $('recherche')) $('recherche').close(); };
$('saisie').oninput = fouiller;
$('saisie').onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('trouvailles').firstElementChild?.click(); } };

/* ---------- Gestes ---------- */

const pas = (d) => { jouer(false); aller(demande + d); };
$('avant').onclick = () => pas(-1);
$('apres').onclick = () => pas(1);
$('curseur').oninput = (e) => { jouer(false); aller(+e.target.value); };

// Appuyer n'importe où sur la barre puis glisser : le curseur suit le doigt et une bulle annonce l'étape.
// La scène ne se construit qu'au lâcher, sinon chaque étape survolée bloquerait le geste.
const frise = $('frise'), bulle = $('bulle'); let glisse = null;
function survoler(x) {
  const r = $('rail').getBoundingClientRect(), dernier = ETAPES.length - 1;
  const i = Math.round(borner((x - r.left - 11) / (r.width - 22), 0, 1) * dernier);
  if (i === glisse.i) return;
  glisse.i = i; reperes(i);
  bulle.firstElementChild.textContent = fine(ETAPES[i].date); bulle.lastElementChild.textContent = fine(ETAPES[i].titre); bulle.hidden = false;
  const l = bulle.offsetWidth, centre = r.left + 11 + (r.width - 22) * i / dernier;
  bulle.style.transform = `translateX(${borner(centre - l / 2, 12, innerWidth - l - 12) - r.left}px)`;
}
function finir(e, garder) {
  if (glisse?.id !== e.pointerId) return;
  const { i } = glisse; glisse = null; bulle.hidden = true; frise.classList.remove('glisse');
  if (garder) aller(i); else reperes(demande);
}
frise.addEventListener('pointerdown', (e) => {
  if (glisse || e.button || e.target.closest('button')) return;
  if (e.clientY < $('rail').getBoundingClientRect().top || e.clientY > $('reel').getBoundingClientRect().bottom + 8) return;
  jouer(false); glisse = { id: e.pointerId, i: -1 }; frise.classList.add('glisse');
  try { frise.setPointerCapture(e.pointerId); } catch { /* déjà relâché */ }
  survoler(e.clientX);
});
frise.addEventListener('pointermove', (e) => { if (glisse?.id === e.pointerId) survoler(e.clientX); });
frise.addEventListener('pointerup', (e) => finir(e, true));
frise.addEventListener('pointercancel', (e) => finir(e, false));

$('lecture').onclick = () => jouer(!lecture);
$('ouvrir').onclick = () => { $('liste').showModal(); document.querySelector('#liste-corps [aria-current]')?.scrollIntoView({ block: 'center' }); };
$('fermer').onclick = () => $('liste').close();
$('liste').onclick = (e) => { if (e.target === $('liste')) $('liste').close(); };
addEventListener('keydown', (e) => {
  if ($('liste').open || $('recherche').open || e.target === $('curseur') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowRight') pas(1); else if (e.key === 'ArrowLeft') pas(-1); else if (e.key === '/') { e.preventDefault(); ouvrirRecherche(); }
});

const zone = $('scene');
zone.addEventListener('pointerdown', (e) => { try { zone.setPointerCapture(e.pointerId); } catch { /* déjà relâché */ } doigts.set(e.pointerId, [e.clientX, e.clientY]); vue.elan = 0; vue.roule = null; vue.instant = performance.now(); ecart = 0; });
zone.addEventListener('pointermove', (e) => {
  const p = doigts.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; doigts.set(e.pointerId, [e.clientX, e.clientY]); vue.repos = 0; vue.retour = false; sale = true;
  if (doigts.size === 2) { const [a, b] = [...doigts.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ecart) vue.zoom = borner(vue.zoom * n / ecart, 0.7, active?.tourner ? 4 : 2.6); ecart = n; return; }
  $('astuce').classList.add('vue');
  if (active?.tourner) {
    // Le point touché reste sous le doigt : on convertit les pixels en degrés à la surface du globe.
    const r = zone.getBoundingClientRect(), k = 57.3 / (Math.min(r.width, r.height) * 0.44 * vue.zoom);
    active.tourner(dx * k, dy * k); const n = performance.now(), s = Math.max(0.008, (n - vue.instant) / 1000 || 0.016); vue.instant = n;
    vue.roule = [borner(dx * k / s, -400, 400), borner(dy * k / s, -400, 400)]; return;
  }
  vue.lacet -= dx * 0.009; vue.tangage = borner(vue.tangage + dy * 0.006, -0.12, 1.25); vue.elan = -dx * 0.25;
});
const lacher = (e) => { if (performance.now() - vue.instant > 90) vue.roule = null; doigts.delete(e.pointerId); ecart = 0; };
zone.addEventListener('pointerup', lacher); zone.addEventListener('pointercancel', lacher);
zone.addEventListener('wheel', (e) => { e.preventDefault(); vue.zoom = borner(vue.zoom * Math.exp(-e.deltaY * 0.0012), 0.7, active?.tourner ? 4 : 2.6); vue.repos = 0; sale = true; }, { passive: false });

// Quand le portrait est rangé à côté du nom, il suit le défilement du texte.
$('recit').addEventListener('scroll', () => { const cote = document.body.classList.contains('royaute') && getComputedStyle($('scene')).zIndex === '1'; zone.style.transform = cote ? `translateY(${-$('recit').scrollTop}px)` : ''; sale = true; }, { passive: true });

// Glisser le texte vers la gauche ou la droite change d'étape.
let appui = null;
$('recit').addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') appui = [e.clientX, e.clientY]; });
$('recit').addEventListener('pointerup', (e) => { if (!appui) return; const dx = e.clientX - appui[0], dy = e.clientY - appui[1]; appui = null; if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy)) pas(dx < 0 ? 1 : -1); });
$('recit').addEventListener('pointercancel', () => { appui = null; });

addEventListener('resize', taille);
addEventListener('hashchange', () => { const x = trouver(location.hash); if (x) ouvrir(...x); });

demarrer3D(); taille();
const [premier, depart] = trouver(location.hash) || [ONGLETS[0], 0];
choisir(premier); dresser(); aller(depart, { net: true });
requestAnimationFrame(image);

// Pour les essais : figer une scène à un instant donné.
window.__essai = { aller, montrer, onglet: (id) => { choisir(ONGLETS.find((o) => o.id === id)); dresser(); return ETAPES.map((e) => e.id); }, figer: (i, t) => { ecrire(i); reperes(i); demande = i; montrer(i); $('voile').classList.add('leve'); $('recit').classList.remove('change'); vue.entree = 0; horloge = t; dessiner(); }, vue, scene: () => active, info: () => labo.info || rendu.info.render, labo: () => labo, palier: () => palier };
