// Les onglets : chacun est une frise complète, avec ses chapitres et ses étapes.
// `volet` : nom de la frise quand plusieurs se partagent un onglet ; `dans` : l'onglet qui l'accueille.
import { ETAPES, CHAPITRES } from './etapes.js';
import continents from './etapes-continents.js';
import belgique from './etapes-belgique.js';
import france from './etapes-france.js';
import inventions from './etapes-inventions.js';
import roisBelgique from './rois-belgique.js';
import roisFrance from './rois-france.js';
import presidentsFrance from './presidents-france.js';

const HISTOIRE = 'Si cette histoire tenait en une année :';
export default [
  { id: 'univers', nom: 'Univers', liste: "De l'Univers à nous", annee: 'Si tout tenait en une année :', chapitres: CHAPITRES, etapes: ETAPES },
  { id: 'continents', nom: 'Continents', liste: 'Le mouvement des continents', annee: HISTOIRE, ...continents },
  { id: 'inventions', nom: 'Inventions', liste: 'Les grandes inventions', annee: HISTOIRE, ...inventions },
  { id: 'belgique', nom: 'Belgique', volet: 'Histoire', liste: 'Histoire de la Belgique', annee: HISTOIRE, ...belgique },
  { id: 'belgique-rois', dans: 'belgique', volet: 'Royauté', liste: 'Les rois des Belges', ...roisBelgique },
  { id: 'france', nom: 'France', volet: 'Histoire', liste: 'Histoire de la France', annee: HISTOIRE, ...france },
  { id: 'france-rois', dans: 'france', volet: 'Royauté', liste: 'Rois et empereurs de France', ...roisFrance },
  { id: 'france-presidents', dans: 'france', volet: 'Présidents', liste: 'Les présidents de la République', ...presidentsFrance },
];
