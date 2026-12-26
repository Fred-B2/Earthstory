// Les règnes et les mandats : transforme une liste de souverains ou de présidents en frise, avec le même format que les autres étapes.
import CREDITS from './portraits.js';
const AN = 2026, MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const lire = (d) => { const [j, m, a] = d.split('/').map(Number); return { j, m, a, t: a + (m - 1) / 12 + (j - 1) / 365 }; };
const dire = (d) => `${d.j === 1 ? '1er' : d.j} ${MOIS[d.m - 1]} ${d.a}`;

function duree(a, b) {
  const ans = b.a - a.a - (b.m * 100 + b.j < a.m * 100 + a.j ? 1 : 0), mois = Math.round((b.t - a.t) * 12), jours = Math.round((b.t - a.t) * 365);
  return ans > 1 ? `${ans} ans` : ans === 1 ? '1 an' : mois > 1 ? `${mois} mois` : `${jours} jours`;
}

// Chaque souverain : [identifiant, nom, surnom, chapitre, début, fin, texte, note, autre durée]. Sans fin, il règne encore.
// Pour des présidents, on change le `genre`, le `dossier` des portraits, et les mots `temps` et `titre`.
export function regnes(souverains, couleurs, source, { genre = 'roi', dossier = 'rois', temps = 'de règne', titre = 'Roi' } = {}) {
  const L = souverains.map(([id, nom, surnom, chapitre, d, f, texte, note, plus = {}]) => {
    const a = lire(d), b = f ? lire(f) : { t: AN + 0.98, a: AN }, k = CREDITS[id], nomme = `${genre}-${id}`;
    return {
      id: nomme, chapitre, t: AN + 1 - a.t, fin: AN + 1 - b.t, date: f ? (a.a === b.a ? `${a.a}` : `${a.a} à ${b.a}`) : `Depuis ${a.a}`, titre: nom, surnom, texte,
      note: `${note ? `${note} ` : ''}${plus.dates || (f ? `Du ${dire(a)} au ${dire(b)}.` : `${titre} depuis le ${dire(a)}.`)}`,
      regne: f ? (plus.duree || duree(a, b)) : `${AN - a.a - (a.m > 11 ? 1 : 0)} ans`, ans: plus.ans || b.t - a.t, encours: !f, temps, genre,
      source, credit: k && [`${k.auteur ? `${k.auteur}, ` : ''}${k.licence}`, k.page], image: k && { src: `../assets/${dossier}/${id}.jpg`, l: k.l, h: k.h }, initiales: nom, laurier: plus.laurier,
      ...couleurs[chapitre], scene: nomme,
    };
  });
  const long = Math.max(...L.map((e) => e.ans)); L.forEach((e) => { e.part = Math.max(2, Math.round(e.ans / long * 100)); });
  return L;
}
