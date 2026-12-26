// Les rois des Belges.
import { regnes } from './regnes.js';
const V = { ciel: ['#5d2430', '#2a1016'], encre: '#fdeadb', velours: '#7a1f2c' }, W = { ciel: ['#33506b', '#162536'], encre: '#eef4f8', velours: '#1f3f66' }, X = { ciel: ['#7c9cb2', '#efe8d6'], encre: '#1b2c3a', velours: '#8a2433' };
export default {
  rang: ['roi', 'depuis 1831'],
  chapitres: [{ id: 'rb-19', nom: 'XIXe siècle' }, { id: 'rb-20', nom: 'XXe siècle' }, { id: 'rb-21', nom: 'Aujourd’hui' }],
  etapes: regnes([
    ['leopold-1', 'Léopold Ier', 'le premier roi', 'rb-19', '21/7/1831', '10/12/1865', "Prince allemand de Saxe-Cobourg, il est choisi par le Congrès national pour le nouveau pays. Il défend l'indépendance face aux Pays-Bas et voit naître les chemins de fer.", "Avant lui, Érasme Surlet de Chokier est régent du 25 février au 21 juillet 1831."],
    ['leopold-2', 'Léopold II', 'le roi bâtisseur', 'rb-19', '17/12/1865', '17/12/1909', "Il couvre Bruxelles et Ostende de grands travaux. Une partie de l'argent vient du Congo, qu'il possède en personne et où le travail forcé fait des ravages.", "Sous la pression internationale, il cède le Congo à la Belgique en 1908."],
    ['albert-1', 'Albert Ier', 'le roi soldat', 'rb-20', '23/12/1909', '17/2/1934', "En 1914, il refuse de laisser passer l'armée allemande et reste avec ses soldats derrière l'Yser pendant quatre ans. Il meurt en escaladant un rocher à Marche-les-Dames.", "Le suffrage universel masculin est appliqué en 1919."],
    ['leopold-3', 'Léopold III', 'le roi de la discorde', 'rb-20', '23/2/1934', '16/7/1951', "Il capitule en mai 1940 et reste en Belgique occupée, contre l'avis du gouvernement. Après la guerre, son retour divise le pays : c'est la « question royale ». Il abdique en faveur de son fils.", "Son frère, le prince Charles, est régent de 1944 à 1950."],
    ['baudouin', 'Baudouin', 'quarante-deux ans de règne', 'rb-20', '17/7/1951', '31/7/1993', "Roi à vingt ans, il connaît l'indépendance du Congo en 1960 et la transformation du pays en État fédéral. En 1990, il refuse de signer la loi sur l'avortement : le gouvernement le fait à sa place."],
    ['albert-2', 'Albert II', "le frère de Baudouin", 'rb-20', '9/8/1993', '21/7/2013', "Il succède à son frère, mort sans enfant. Pendant la longue crise politique de 2010 et 2011, le pays reste 541 jours sans gouvernement de plein exercice. Il abdique à soixante-dix-neuf ans."],
    ['philippe-be', 'Philippe', 'le roi actuel', 'rb-21', '21/7/2013', null, "Septième roi des Belges. En 2022, au Congo, il exprime ses plus profonds regrets pour les blessures du passé colonial. Sa fille aînée, Élisabeth, doit lui succéder.", "Elle serait la première reine à régner sur la Belgique."],
  ], { 'rb-19': V, 'rb-20': W, 'rb-21': X }, ['Wikipédia', 'https://en.wikipedia.org/wiki/List_of_Belgian_monarchs']),
};
