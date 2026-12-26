// Le mouvement des continents. `vers` : latitude et longitude tournées vers le lecteur.
const Ma = 1e6;
const commun = { ciel: ['#f3dfb4', '#fbf0d6'], encre: '#33270f', scene: 'globe' };
const e = (x) => ({ ...commun, ...x });

export default {
  chapitres: [
    { id: 'rodinia', nom: 'Rodinia' },
    { id: 'gondwana', nom: 'Gondwana' },
    { id: 'pangee', nom: 'Pangée' },
    { id: 'dislocation', nom: 'Dislocation' },
  ],
  etapes: [
    e({
      id: 'rodinia', chapitre: 'rodinia', t: 900 * Ma, date: '900 millions d\'années', titre: 'Rodinia', vers: [-14, 106],
      texte: "Presque toutes les terres sont soudées en un seul supercontinent, Rodinia. Aucune plante n'y pousse, aucun animal n'y marche. La vie est encore dans la mer.",
      note: "Les couleurs et les noms sont ceux des continents d'aujourd'hui. À cette époque, leur position reste incertaine.",
      source: ['Live Science, les supercontinents', 'https://www.livescience.com/planet-earth/geology/columbia-rodinia-and-pangaea-a-history-of-earths-supercontinents'],
    }),
    e({
      id: 'rupture-rodinia', chapitre: 'rodinia', t: 700 * Ma, date: '700 millions d\'années', titre: 'Rodinia se brise', vers: [-10, 124],
      texte: "La chaleur du manteau étire la croûte et la déchire. Des océans s'ouvrent dans les fentes et les morceaux de Rodinia partent chacun de leur côté.",
      note: "La Terre a connu plusieurs supercontinents. Ils se forment et se défont en quelques centaines de millions d'années.",
      source: ['Live Science, les supercontinents', 'https://www.livescience.com/planet-earth/geology/columbia-rodinia-and-pangaea-a-history-of-earths-supercontinents'],
    }),
    e({
      id: 'gondwana', chapitre: 'gondwana', t: 530 * Ma, date: '530 millions d\'années', titre: 'Le Gondwana', vers: [-42, 95],
      texte: "Au sud, l'Afrique, l'Amérique du Sud, l'Inde, l'Australie et l'Antarctique ne font plus qu'un : le Gondwana. Il restera la plus grande terre du globe pendant plus de 200 millions d'années.",
      note: "Dans les mers qui l'entourent, c'est l'explosion cambrienne.",
      source: ['Live Science, les supercontinents', 'https://www.livescience.com/planet-earth/geology/columbia-rodinia-and-pangaea-a-history-of-earths-supercontinents'],
    }),
    e({
      id: 'avalonia', chapitre: 'gondwana', t: 470 * Ma, date: '470 millions d\'années', titre: 'La Belgique près du pôle Sud', vers: [-48, -62],
      texte: "Un petit continent, Avalonia, se détache du Gondwana et part vers le nord. Il porte les futures terres de la Belgique, des Pays-Bas et de l'Angleterre.",
      note: "L'épingle jaune suit la Belgique jusqu'à aujourd'hui. Ici, elle se trouve loin dans l'hémisphère sud.",
      source: ['Wikipédia, Avalonia', 'https://en.wikipedia.org/wiki/Avalonia'],
    }),
    e({
      id: 'caledonienne', chapitre: 'gondwana', t: 400 * Ma, date: '400 millions d\'années', titre: 'Le premier grand choc', vers: [-14, -42],
      texte: "Avalonia a heurté l'Europe du Nord, puis l'ensemble s'est soudé à l'Amérique du Nord. L'océan qui les séparait a disparu et des montagnes se sont dressées à sa place.",
      note: "Leurs restes usés forment aujourd'hui les reliefs d'Écosse et de Norvège.",
      source: ['Wikipédia, orogenèse calédonienne', 'https://en.wikipedia.org/wiki/Caledonian_orogeny'],
    }),
    e({
      id: 'pangee-naissance', chapitre: 'pangee', t: 320 * Ma, date: '320 millions d\'années', titre: 'La Pangée s\'assemble', vers: [0, 8],
      texte: "Le Gondwana remonte et percute les terres du nord. La Belgique et la France se retrouvent tout près de l'équateur, couvertes de forêts marécageuses. Enfouies, elles deviendront le charbon de Wallonie et du Nord.",
      source: ['Live Science, les supercontinents', 'https://www.livescience.com/planet-earth/geology/columbia-rodinia-and-pangaea-a-history-of-earths-supercontinents'],
    }),
    e({
      id: 'pangee', chapitre: 'pangee', t: 250 * Ma, date: '250 millions d\'années', titre: 'Un seul continent', vers: [2, 22],
      texte: "Toutes les grandes terres se touchent. On pourrait marcher presque d'un pôle à l'autre sans traverser d'océan. Autour, une mer unique couvre le reste du globe.",
      note: "Alfred Wegener a proposé cette idée en 1912. Il a fallu un demi-siècle pour qu'elle soit acceptée.",
      source: ['USGS, histoire de la tectonique', 'https://pubs.usgs.gov/gip/dynamic/historical.html'],
    }),
    e({
      id: 'atlantique', chapitre: 'dislocation', t: 170 * Ma, date: '170 millions d\'années', titre: 'L\'Atlantique s\'ouvre', vers: [18, 2],
      texte: "La Pangée se déchire. L'Amérique du Nord s'écarte de l'Afrique et un bras de mer étroit apparaît entre elles. C'est le début de l'océan Atlantique, au temps des dinosaures.",
      source: ['Live Science, les supercontinents', 'https://www.livescience.com/planet-earth/geology/columbia-rodinia-and-pangaea-a-history-of-earths-supercontinents'],
    }),
    e({
      id: 'atlantique-sud', chapitre: 'dislocation', t: 100 * Ma, date: '100 millions d\'années', titre: 'Deux côtes qui s\'emboîtent', vers: [-4, 0],
      texte: "L'Amérique du Sud a quitté l'Afrique. Leurs rivages gardent la même forme, comme deux pièces d'un puzzle. C'est ce détail, visible sur n'importe quelle carte, qui a mis Wegener sur la piste.",
      note: "On trouve aussi les mêmes fossiles des deux côtés de l'océan.",
      source: ['USGS, histoire de la tectonique', 'https://pubs.usgs.gov/gip/dynamic/historical.html'],
    }),
    e({
      id: 'inde', chapitre: 'dislocation', t: 70 * Ma, date: '70 millions d\'années', titre: 'L\'Inde prend le large', vers: [-8, 72],
      texte: "Séparée du Gondwana, l'Inde est une île qui file vers le nord d'environ neuf mètres par siècle. Pour un continent, c'est une vitesse folle.",
      source: ["USGS, la naissance de l'Himalaya", 'https://pubs.usgs.gov/gip/dynamic/himalaya.html'],
    }),
    e({
      id: 'himalaya', chapitre: 'dislocation', t: 40 * Ma, date: '50 à 40 millions d\'années', titre: 'L\'Himalaya se soulève', vers: [16, 78],
      texte: "L'Inde s'encastre dans l'Asie. Aucune des deux plaques ne peut plonger sous l'autre, alors la croûte se plisse et s'empile. Ce choc dresse l'Himalaya.",
      note: "Il dure encore : ces montagnes montent toujours de plus d'un centimètre par an.",
      source: ["USGS, la naissance de l'Himalaya", 'https://pubs.usgs.gov/gip/dynamic/himalaya.html'],
    }),
    e({
      id: 'continents-aujourdhui', chapitre: 'dislocation', t: 0, date: 'Aujourd\'hui', titre: 'Et ça continue', vers: [28, 14],
      texte: "L'Atlantique s'élargit d'environ 2,5 centimètres par an, à peu près la vitesse à laquelle poussent les ongles. Dans 250 millions d'années, les continents pourraient se rejoindre à nouveau.",
      note: "Ce futur supercontinent a déjà un nom : Pangea Ultima. C'est une hypothèse, pas une certitude.",
      source: ['Université de Bristol, 2023', 'https://bristol.ac.uk/news/2023/september/nature-geoscience-extreme-heat.html'],
    }),
  ],
};
