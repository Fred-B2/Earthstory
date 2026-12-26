// Les onglets : chacun est une frise complète, avec ses chapitres et ses étapes.
import { ETAPES, CHAPITRES } from './etapes.js';
import continents from './etapes-continents.js';
import belgique from './etapes-belgique.js';
import france from './etapes-france.js';

const HISTOIRE = 'Si cette histoire tenait en une année :';
export default [
  { id: 'univers', nom: 'Univers', liste: "De l'Univers à nous", annee: 'Si tout tenait en une année :', chapitres: CHAPITRES, etapes: ETAPES },
  { id: 'continents', nom: 'Continents', liste: 'Le mouvement des continents', annee: HISTOIRE, ...continents },
  { id: 'belgique', nom: 'Belgique', liste: 'Histoire de la Belgique', annee: HISTOIRE, ...belgique },
  { id: 'france', nom: 'France', liste: 'Histoire de la France', annee: HISTOIRE, ...france },
];
