// La recherche : tous les onglets à la fois, sans tenir compte des accents ni des pluriels.
// Elle comprend aussi les années (« 1789 ») et les numéros de souverains (« Louis 14 »).
import ONGLETS from './onglets.js';

const VIDES = new Set('le la les l un une des du de d et en au aux a ou qui que quand'.split(' '));
const ROMAINS = ['', 'ier', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx', 'xxi'];
// Des mots courants qui en cherchent un autre dans les textes.
const VOISINS = { homme: 'humain', humain: 'homo', singe: 'primate', meteorite: 'asteroide', comete: 'asteroide', roi: 'souverain', voiture: 'automobile', electricite: 'electrique', telescope: 'lunette', ia: 'intelligence', internet: 'web', satellite: 'spoutnik', locomotive: 'train', rail: 'train', montre: 'horloge', dynamo: 'generateur', atome: 'nucleaire', gsm: 'portable', adn: 'genetique' };
const AN = 2026;

// Une lettre simple pour chaque lettre du texte d'origine : les positions restent les mêmes, sauf pour œ et æ, traités à part.
const lettre = (c) => c.normalize('NFD')[0].toLowerCase();
function decouper(texte) {
  const mots = [];
  for (const m of texte.matchAll(/[\p{L}\p{M}]+|\d+(?:[ \u00a0\u202f]\d{3})*(?:,\d+)?/gu)) {
    const mot = [...m[0].normalize('NFC')].map(lettre).join('').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[ \u00a0\u202f]/g, '');
    mots.push({ mot, a: m.index, b: m.index + m[0].length });
  }
  return mots;
}
const racine = (m) => (m.length > 4 ? m.replace(/(?:s|x)$/, '') : m);

const FICHES = ONGLETS.flatMap((o) => {
  const hote = ONGLETS.find((x) => x.id === o.dans) || o, nom = o.volet ? `${hote.nom}, ${o.volet.toLowerCase()}` : o.nom;
  return o.etapes.map((e, i) => {
    const titre = e.surnom ? `${e.titre}, ${e.surnom}` : e.titre, texte = `${e.texte} ${e.note || ''}`.trim();
    const chapitre = o.chapitres.find((c) => c.id === e.chapitre)?.nom || '';
    return {
      onglet: o, i, etape: e, nom, titre, texte,
      // Ce qu'on fouille, du plus parlant au moins parlant.
      champs: [[12, decouper(titre)], [8, decouper(e.date)], [3, decouper(texte)], [2, decouper(`${nom} ${chapitre} ${e.genre === 'president' ? 'président république mandat' : e.regne ? 'roi souverain règne' : ''} ${e.crise ? 'extinction crise' : ''}`)]],
      debut: ['belgique', 'france', 'inventions'].includes(hote.id) ? AN - e.t : null,
    };
  });
});

// Nombre de lettres à changer pour passer d'un mot à l'autre, pour pardonner une faute de frappe.
function fautes(a, b) {
  let L = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const N = [i];
    for (let j = 1; j <= b.length; j++) N[j] = Math.min(L[j] + 1, N[j - 1] + 1, L[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    L = N;
  }
  return L[b.length];
}

function accord(voulu, mot, souple) {
  if (mot === voulu.mot || mot === voulu.romain) return 1;
  if (/^\d/.test(voulu.mot)) return 0;
  if (racine(mot) === voulu.racine) return 0.95;
  if (voulu.mot.length > 1 && mot.startsWith(voulu.racine)) return 0.7;
  if (souple && voulu.mot.length > 3 && Math.abs(mot.length - voulu.mot.length) < 3 && fautes(voulu.mot, mot) <= (voulu.mot.length > 6 ? 2 : 1)) return 0.4;
  if (voulu.voisin && racine(mot) === voulu.voisin) return 0.6;
  return 0;
}

function noter(f, mots, annee, souple, tous = true) {
  let total = 0;
  for (const v of mots) {
    let mieux = 0;
    for (const [poids, L] of f.champs) for (const { mot } of L) mieux = Math.max(mieux, poids * accord(v, mot, souple));
    // Une année tombe aussi dans un règne, même si elle n'est écrite nulle part.
    if (v.mot === annee && f.etape.regne && +annee >= AN + 1 - Math.ceil(f.etape.t) && +annee <= AN + 1 - Math.floor(f.etape.fin)) mieux = Math.max(mieux, 10);
    if (!mieux && tous && !(mots.length > 1 && v.racine.startsWith('premier'))) return 0; // « premiers hommes » : le second mot suffit
    total += mieux;
  }
  return total / mots.length;
}

// Rend { resultats: [{ onglet, i, etape, nom, titre, extrait, note }], proche }, les meilleurs d'abord.
// `proche` : rien ne correspond à l'année demandée, voici les étapes les plus voisines.
export function chercher(saisie) {
  let mots = decouper(saisie);
  if (mots.some((m) => !VIDES.has(m.mot))) mots = mots.filter((m) => !VIDES.has(m.mot));
  mots = mots.map(({ mot }, k) => ({ mot, racine: racine(mot), voisin: VOISINS[racine(mot)], romain: k && /^\d{1,2}$/.test(mot) ? ROMAINS[+mot] : undefined }));
  if (!mots.length) return { mots, resultats: [], proche: false };
  const annee = mots.find((m) => /^\d{3,4}$/.test(m.mot))?.mot;
  const trier = (souple, tous) => FICHES.map((f) => ({ ...f, note: noter(f, mots, annee, souple, tous) })).filter((f) => f.note).sort((a, b) => b.note - a.note);
  let resultats = trier(false), proche = false;
  if (!resultats.length) resultats = trier(true);
  if (!resultats.length && mots.length > 1) resultats = trier(true, false).slice(0, 8);
  if (!resultats.length && annee && mots.length === 1 && +annee <= AN) {
    proche = true;
    resultats = FICHES.filter((f) => f.debut !== null && !f.etape.regne).map((f) => ({ ...f, note: -Math.abs(f.debut - annee) })).sort((a, b) => b.note - a.note).slice(0, 4);
  }
  return { mots, proche, resultats: resultats.map((f) => ({ ...f, extrait: extraire(f, mots) })) };
}

// La phrase qui contient le mot cherché, quand le titre ne le montre pas déjà.
function extraire(f, mots) {
  const vus = (t) => mots.filter((v) => decouper(t).some((m) => accord(v, m.mot, false))).length;
  if (vus(f.titre) === mots.length) return '';
  const phrases = f.texte.split(/(?<=[.!?]) (?=\p{Lu})/u), n = phrases.map(vus), k = n.indexOf(Math.max(...n));
  return n[k] ? phrases[k] : '';
}

// Découpe un texte en morceaux [texte, trouvé] pour surligner les mots cherchés.
export function surligner(texte, mots) {
  const R = []; let p = 0;
  for (const m of decouper(texte)) if (mots.some((v) => accord(v, m.mot, false))) { if (m.a > p) R.push([texte.slice(p, m.a), false]); R.push([texte.slice(m.a, m.b), true]); p = m.b; }
  if (p < texte.length) R.push([texte.slice(p), false]);
  return R;
}
