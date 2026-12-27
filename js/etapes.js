// Toutes les étapes de la ligne du temps.
// Pour en ajouter une : copier un bloc, donner un `id` unique, et choisir
// une `scene` existante dans scenes.js (ou en écrire une nouvelle).
//   t      : nombre d'années avant aujourd'hui
//   ciel   : [couleur du haut, couleur du bas] ; le texte est posé sur celle du bas
//   encre  : couleur du texte
//   crise  : true pour les cinq extinctions de masse

export const CHAPITRES = [
  { id: 'cosmos', nom: 'Cosmos' },
  { id: 'terre', nom: 'Terre' },
  { id: 'vie', nom: 'Vie' },
  { id: 'humains', nom: 'Humains' },
];

const Ma = 1e6, Ga = 1e9;
const OWID = ['Our World in Data, extinctions de masse', 'https://ourworldindata.org/mass-extinctions'];
const ICS = ['Commission internationale de stratigraphie', 'https://stratigraphy.org/ICSchart/ChangeLog2012-2026.txt'];
const HOMININES = ["Lumen Learning, l'évolution humaine", 'https://courses.lumenlearning.com/wm-biology2/chapter/evolution-of-humans/'];

export const ETAPES = [
  {
    id: 'big-bang', chapitre: 'cosmos', t: 13.787 * Ga, date: "13,8 milliards d'années", titre: 'Le Big Bang',
    texte: "L'Univers, alors extrêmement dense et chaud, se met à s'étendre. Le Big Bang n'est pas une explosion dans un espace vide : c'est l'espace lui-même qui grandit. La première lumière s'échappe environ 380 000 ans plus tard.",
    note: "Âge mesuré grâce au rayonnement fossile, observé par le satellite Planck.",
    source: ['CNES, mission Planck', 'https://cnes.fr/projets/planck'],
    ciel: ['#3a0f1c', '#14060c'], encre: '#fff1e6', scene: 'bigbang',
  },
  {
    id: 'galaxies', chapitre: 'cosmos', t: 13.5 * Ga, date: "13,5 milliards d'années", titre: 'Les premières galaxies',
    texte: "La gravité rassemble l'hydrogène et l'hélium. Des étoiles s'allument, puis se groupent en galaxies. Dans leur cœur naissent le carbone, l'oxygène et le fer dont nous sommes faits.",
    note: "La galaxie MoM-z14, vue par le télescope Webb, brillait déjà 280 millions d'années après le Big Bang.",
    source: ['STScI, télescope James-Webb', 'https://www.stsci.edu/contents/news-releases/2026/news-2026-107'],
    ciel: ['#0c2a33', '#06151b'], encre: '#e6f6f5', scene: 'galaxie',
  },
  {
    id: 'soleil', chapitre: 'terre', t: 4.6 * Ga, date: "4,6 milliards d'années", titre: 'Le Soleil s\'allume',
    texte: "Un nuage de gaz et de poussière s'effondre sur lui-même. Au centre, la matière s'échauffe jusqu'à déclencher la fusion nucléaire : le Soleil est né. Autour de lui tourne un disque, la réserve des futures planètes.",
    note: "Daté par les plus vieux grains solides retrouvés dans les météorites.",
    source: ['Université Stanford, Solar Center', 'https://solar-center.stanford.edu/FAQ/Qage.html'],
    ciel: ['#54210c', '#2a0f07'], encre: '#fff0dc', scene: 'soleil',
  },
  {
    id: 'terre', chapitre: 'terre', t: 4.54 * Ga, date: "4,54 milliards d'années", titre: 'La Terre se forme',
    texte: "Dans le disque, les poussières s'agglutinent en cailloux, puis en petits mondes qui se percutent. La jeune Terre grossit sous les impacts. Leur chaleur est telle que sa surface est un océan de roche fondue.",
    note: "Âge établi à 1 % près, soit environ 50 millions d'années.",
    source: ['USGS, âge de la Terre', 'https://pubs.usgs.gov/gip/geotime/age.html'],
    ciel: ['#4a1412', '#220a0b'], encre: '#ffe9df', scene: 'terreFondue',
  },
  {
    id: 'lune', chapitre: 'terre', t: 4.51 * Ga, date: "4,51 milliards d'années", titre: 'La Lune naît d\'un choc',
    texte: "Théia, une planète de la taille de Mars, heurte la jeune Terre de biais. Elle fond et se mêle à elle. Les débris projetés en orbite se rassemblent et forment la Lune. Elle stabilise depuis l'inclinaison de notre planète et rythme les marées.",
    note: "C'est le scénario le plus admis. La date et la durée restent débattues : la Lune a pu se former en quelques heures ou en bien plus de temps.",
    source: ['UCLA, âge de la Lune', 'https://newsroom.ucla.edu/releases/the-moon-is-older-than-scientists-thought-ucla-led-research-team-reports'],
    ciel: ['#33333d', '#17171d'], encre: '#f3f1ec', scene: 'lune',
  },
  {
    id: 'oceans', chapitre: 'terre', t: 4.4 * Ga, date: "4,4 milliards d'années", titre: "L'eau s'installe",
    texte: "La surface refroidit et durcit. La vapeur d'eau de l'atmosphère se condense, et il pleut assez longtemps pour remplir les premiers océans.",
    note: "Indice : la chimie de minuscules cristaux de zircon trouvés à Jack Hills, en Australie.",
    source: ['NASA Earth Observatory', 'https://earthobservatory.nasa.gov/features/Zircon'],
    ciel: ['#1c5a78', '#0b2f45'], encre: '#e9f7fb', scene: 'oceans',
  },
  {
    id: 'vie', chapitre: 'vie', t: 4.2 * Ga, date: "vers 4,2 milliards d'années", titre: 'La vie commence',
    texte: "Quelque part, peut-être près de sources chaudes au fond des mers, la chimie devient vivante. Toutes les espèces actuelles descendent d'un même ancêtre microscopique, surnommé LUCA.",
    note: "Estimation tirée des gènes, entre 4,09 et 4,33 milliards d'années. Le lieu exact reste inconnu.",
    source: ['Moody et al., Nature Ecology & Evolution, 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11383801/'],
    ciel: ['#0d4a52', '#052228'], encre: '#e2f8f2', scene: 'sources',
  },
  {
    id: 'stromatolites', chapitre: 'vie', t: 3.48 * Ga, date: "3,5 milliards d'années", titre: 'Les premiers bâtisseurs',
    texte: "Dans des eaux peu profondes, des tapis de microbes piègent les sédiments couche après couche. Ils édifient des dômes de pierre, les stromatolites. Il s'en forme encore aujourd'hui en Australie.",
    note: "Parmi les plus anciennes traces de vie largement acceptées.",
    source: ['Université du Maryland, géologie', 'https://www.geol.umd.edu/~tholtz/G331/lectures/331arche.html'],
    ciel: ['#e2935a', '#f3c08a'], encre: '#3a1a0c', scene: 'stromatolites',
  },
  {
    id: 'oxygene', chapitre: 'vie', t: 2.4 * Ga, date: "2,4 milliards d'années", titre: "L'air se charge d'oxygène",
    texte: "Les cyanobactéries utilisent la lumière du Soleil et rejettent un gaz nouveau : l'oxygène. Il fait rouiller le fer des océans, puis gagne l'atmosphère. Un poison pour beaucoup de microbes, une chance pour la suite.",
    note: "On l'appelle la Grande Oxydation.",
    source: ['Smithsonian Magazine, photosynthèse', 'https://www.smithsonianmag.com/smart-news/scientists-uncover-earliest-fossil-evidence-of-photosynthesis-180983534/'],
    ciel: ['#0f6a63', '#07403f'], encre: '#e5fbf1', scene: 'cyanobacteries',
  },
  {
    id: 'eucaryotes', chapitre: 'vie', t: 1.75 * Ga, date: "vers 1,75 milliard d'années", titre: 'La cellule se complique',
    texte: "Une cellule en accueille une autre, qui devient sa centrale d'énergie : la mitochondrie. Ces cellules à noyau, dites eucaryotes, donneront les algues, les champignons, les plantes et les animaux.",
    note: "Date des plus anciens fossiles assez sûrs. L'origine du groupe pourrait être plus ancienne.",
    source: ['Université de Liège, Javaux et al.', 'https://orbi.uliege.be/handle/2268/331740'],
    ciel: ['#8a2f56', '#4d1733'], encre: '#ffe9ef', scene: 'cellule',
  },
  {
    id: 'terre-gelee', chapitre: 'terre', t: 717 * Ma, date: "717 millions d'années", titre: 'La Terre boule de neige',
    texte: "La glace avance depuis les pôles et atteint l'équateur. La planète reste presque entièrement gelée pendant plus de 50 millions d'années. La vie survit dans l'eau, sous la glace ou dans de rares zones libres.",
    note: "Une seconde glaciation, plus courte, s'achève il y a 635 millions d'années.",
    source: ['Hoffman et al., Science Advances, 2017', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5677351'],
    ciel: ['#8fbdd3', '#d9ebf1'], encre: '#0e2c3b', scene: 'neige',
  },
  {
    id: 'ediacara', chapitre: 'vie', t: 575 * Ma, date: "575 millions d'années", titre: 'Les premiers grands corps',
    texte: "Des êtres mous, visibles à l'œil nu, tapissent le fond des mers. Certains ressemblent à des plumes, d'autres à des coussins striés. Dickinsonia, long parfois de plus d'un mètre, était bien un animal.",
    note: "Des traces de cholestérol dans un fossile de 558 millions d'années l'ont confirmé.",
    source: ['Natural History Museum, Londres', 'https://www.nhm.ac.uk/discover/news/2018/september/fat-molecules-preserved-in-a-558-million-year-old-fossil-help-se.html'],
    ciel: ['#1c6f86', '#0b4356'], encre: '#e8f8f7', scene: 'ediacara',
  },
  {
    id: 'cambrien', chapitre: 'vie', t: 538.8 * Ma, date: "539 millions d'années", titre: "L'explosion cambrienne",
    texte: "En quelques dizaines de millions d'années apparaissent presque tous les grands groupes d'animaux : yeux, pattes, coquilles, mâchoires. Les trilobites fouillent la vase, Anomalocaris chasse au-dessus d'eux.",
    note: "La date marque le début du Cambrien. Les animaux montrés ici vivaient il y a 520 à 500 millions d'années.",
    source: ['Natural History Museum, Londres', 'https://nhm.ac.uk/discover/news/2019/february/the-cambrian-explosion-was-far-shorter-than-thought.html'],
    ciel: ['#137a80', '#08474f'], encre: '#e4faf4', scene: 'cambrien',
  },
  {
    id: 'plantes', chapitre: 'vie', t: 470 * Ma, date: "470 millions d'années", titre: 'Les plantes sortent de l\'eau',
    texte: "Jusque-là, les continents sont presque nus. De petites plantes proches des mousses s'installent au bord de l'eau. Elles créent les premiers sols et transforment l'air et le climat.",
    note: "Connues d'abord par leurs spores. Cooksonia, la tige fourchue montrée ici, arrive vers 430 millions d'années.",
    source: ['The Conversation, spores fossiles', 'https://theconversation.com/480-million-year-old-fossil-spores-from-western-australia-record-how-ancient-plants-spread-to-land-166016'],
    ciel: ['#8cc6c4', '#dceccb'], encre: '#17351f', scene: 'plantes',
  },
  {
    id: 'extinction-ordovicien', chapitre: 'vie', t: 443.1 * Ma, crise: 1, perte: 86, date: "443 millions d'années", titre: "Extinction de l'Ordovicien-Silurien",
    texte: "Une glaciation brutale fait baisser le niveau des mers et vide les eaux peu profondes, où vivait presque tout le monde. Les nautiles géants à coquille droite et les trilobites sont durement touchés.",
    source: OWID,
    ciel: ['#5b7f96', '#2b475a'], encre: '#eef6fa', scene: 'ordovicien',
  },
  {
    id: 'tiktaalik', chapitre: 'vie', t: 375 * Ma, date: "375 millions d'années", titre: 'Des poissons vers la terre',
    texte: "Tiktaalik a des écailles et des branchies, mais aussi un cou, des poumons et des nageoires dotées d'un poignet. Il se hisse en eau peu profonde. Ses cousins donneront tous les vertébrés à quatre membres, nous compris.",
    note: "Des empreintes trouvées en Pologne, plus anciennes, suggèrent que l'aventure a commencé plus tôt.",
    source: ['Université de Berkeley, Understanding Evolution', 'https://evolution.berkeley.edu/evolibrary/news/060501_tiktaalik'],
    ciel: ['#7fb9a0', '#d8dfa8'], encre: '#1f321c', scene: 'tiktaalik',
  },
  {
    id: 'extinction-devonien', chapitre: 'vie', t: 372.15 * Ma, crise: 2, perte: 75, date: "372 millions d'années", titre: 'Extinction du Dévonien',
    texte: "Les mers manquent d'oxygène par vagues successives, sur des millions d'années. Les récifs s'effondrent. Les poissons cuirassés, dont le redoutable Dunkleosteus, disparaissent à la fin de la période.",
    note: "Causes discutées : essor des forêts, volcanisme, refroidissement.",
    source: OWID,
    ciel: ['#3f5a3c', '#1d2f22'], encre: '#eff5e2', scene: 'devonien',
  },
  {
    id: 'forets', chapitre: 'vie', t: 310 * Ma, date: "310 millions d'années", titre: 'Les forêts géantes',
    texte: "Des marécages chauds se couvrent d'arbres de 30 mètres, cousins de nos petits lycopodes. Enfouis, ils deviendront le charbon. Un insecte proche des libellules, Meganeura, y vole avec près de 70 cm d'envergure.",
    note: "Les premiers reptiles apparaissent à la même époque.",
    source: ['Natural History Museum, Londres', 'https://www.nhm.ac.uk/discover/giant-dragonflies.html'],
    ciel: ['#9cc08a', '#e4e6b4'], encre: '#1e3216', scene: 'carbonifere',
  },
  {
    id: 'extinction-permien', chapitre: 'vie', t: 251.9 * Ma, crise: 3, perte: 96, pertePrefixe: "Jusqu'à", date: "252 millions d'années", titre: 'Extinction Permien-Trias',
    texte: "À la fin du Permien, d'immenses éruptions en Sibérie libèrent du CO₂ et du soufre. Le climat s'emballe, les océans se réchauffent, s'acidifient et perdent leur oxygène. C'est la pire crise de l'histoire de la vie, surnommée la Grande Extinction.",
    note: "Les estimations varient selon les études, de 80 % à 96 % des espèces marines.",
    source: OWID,
    ciel: ['#7a2415', '#3a0f0c'], encre: '#ffeadb', scene: 'permien',
  },
  {
    id: 'dinosaures', chapitre: 'vie', t: 230 * Ma, date: "230 millions d'années", titre: 'Les premiers dinosaures',
    texte: "Ils sont d'abord discrets : de petits coureurs à deux pattes, comme Eoraptor, long d'un mètre environ. À leurs côtés évoluent les ancêtres directs des mammifères, à peine plus gros que des souris.",
    note: "Fossiles d'Ischigualasto, en Argentine.",
    source: ['Natural History Museum, Londres', 'https://nhm.ac.uk/discover/where-did-dinosaurs-come-from.html'],
    ciel: ['#e0a878', '#f2d5a6'], encre: '#41220f', scene: 'eoraptor',
  },
  {
    id: 'extinction-trias', chapitre: 'vie', t: 201.4 * Ma, crise: 4, perte: 80, date: "201 millions d'années", titre: 'Extinction Trias-Jurassique',
    texte: "Le supercontinent, la Pangée, se déchire. La lave jaillit là où s'ouvrira l'océan Atlantique, et le climat se réchauffe brusquement. La plupart des rivaux des dinosaures disparaissent : la voie est libre.",
    source: OWID,
    ciel: ['#7b3a2c', '#3b1a17'], encre: '#ffece0', scene: 'trias',
  },
  {
    id: 'jurassique', chapitre: 'vie', t: 150 * Ma, date: "150 millions d'années", titre: 'Le temps des géants',
    texte: "Les sauropodes, plus grands animaux terrestres de tous les temps, broutent la cime des arbres. Au-dessus d'eux, Archaeopteryx bat des ailes : les oiseaux sont des dinosaures, et ils sont toujours là.",
    source: ['National Park Service, le Jurassique', 'https://home.nps.gov/articles/000/jurassic-period.htm'],
    ciel: ['#7fc0c9', '#d3e8c0'], encre: '#16331f', scene: 'jurassique',
  },
  {
    id: 'fleurs', chapitre: 'vie', t: 130 * Ma, date: "130 millions d'années", titre: 'Les fleurs s\'ouvrent',
    texte: "Les plantes à fleurs apparaissent et changent le décor. Pétales, nectar et fruits attirent insectes et animaux, qui transportent pollen et graines. Elles forment aujourd'hui l'immense majorité des plantes.",
    note: "Fleur imaginaire, inspirée des formes jugées ancestrales.",
    source: ['Smithsonian Magazine, premières fleurs', 'https://www.smithsonianmag.com/science-nature/oldest-known-flowers-world-180956962/'],
    ciel: ['#e58f9b', '#f9d3cb'], encre: '#4a1624', scene: 'fleur',
  },
  {
    id: 'extinction-cretace', chapitre: 'vie', t: 66 * Ma, crise: 5, perte: 76, date: "66 millions d'années", titre: 'Extinction Crétacé-Paléogène',
    texte: "Un astéroïde de 10 à 15 km s'écrase au Mexique, à Chicxulub. Incendies, tsunamis, puis des années d'obscurité et de froid. Les dinosaures non aviens s'éteignent. Des oiseaux et de petits mammifères survivent.",
    note: "On l'appelle aussi crise K-T, ou plus simplement la fin des dinosaures.",
    source: ['Natural History Museum, Londres', 'https://www.nhm.ac.uk/discover/how-an-asteroid-caused-extinction-of-dinosaurs.html'],
    ciel: ['#6d1f14', '#2a0c0b'], encre: '#ffeadc', scene: 'asteroide',
  },
  {
    id: 'primates', chapitre: 'vie', t: 55 * Ma, date: "55 millions d'années", titre: 'Les premiers primates',
    texte: "Dans des forêts tropicales, de minuscules mammifères vivent dans les branches. Mains qui agrippent, yeux tournés vers l'avant : notre lignée se dessine. Archicebus tenait dans le creux d'une main.",
    source: ['Nature, 2013, squelette d\'Archicebus', 'https://www.nature.com/articles/nature12200'],
    ciel: ['#4f9a6a', '#bfdc9a'], encre: '#12301b', scene: 'primate',
  },
  {
    id: 'toumai', chapitre: 'humains', t: 7 * Ma, date: "7 millions d'années", titre: 'Toumaï, près de la bifurcation',
    texte: "En Afrique, notre lignée se sépare de celle des chimpanzés. Sahelanthropus, surnommé Toumaï, vit au Tchad vers cette époque. Il marchait peut-être déjà sur deux jambes, tout en grimpant encore aux arbres.",
    note: "Sa place exacte dans notre arbre et sa bipédie sont débattues. Peau et pelage sont supposés.",
    source: HOMININES,
    ciel: ['#8fb48a', '#e6dfae'], encre: '#2c2c14', scene: 'toumai',
  },
  {
    id: 'lucy', chapitre: 'humains', t: 3.2 * Ma, date: "3,2 millions d'années", titre: 'Lucy marche',
    texte: "Les australopithèques marchent debout, avec un cerveau encore proche de celui d'un chimpanzé. Lucy, retrouvée en Éthiopie, mesurait à peine plus d'un mètre. À Laetoli, leurs pas sont restés imprimés dans la cendre.",
    note: "La marche debout est donc arrivée bien avant le gros cerveau. Peau et pelage sont supposés.",
    source: HOMININES,
    ciel: ['#d9a05f', '#f3dcae'], encre: '#3f230c', scene: 'lucy',
  },
  {
    id: 'homo', chapitre: 'humains', t: 2.8 * Ma, date: "2,8 millions d'années", titre: 'Le genre Homo apparaît',
    texte: "Une mâchoire trouvée à Ledi-Geraru, en Éthiopie, est le plus ancien fossile attribué à notre genre. Ces humains taillent la pierre pour découper la viande et casser les os.",
    note: "Les plus vieux outils connus, à Lomekwi au Kenya, sont encore plus anciens : 3,3 millions d'années. Peau, poils et silhouette sont supposés.",
    source: ['Penn State, fossile de Ledi-Geraru', 'https://www.psu.edu/news/research/story/earliest-known-fossil-genus-homo-dates-28-275-million-years-ago'],
    ciel: ['#c98a5c', '#efcfa4'], encre: '#40200f', scene: 'habilis',
  },
  {
    id: 'erectus', chapitre: 'humains', t: 1.9 * Ma, date: "1,9 million d'années", titre: 'Homo erectus voyage',
    texte: "Grand, endurant, bâti pour la marche, Homo erectus quitte l'Afrique très tôt, peut-être précédé par d'autres humains. On le retrouve du Caucase à la Chine et à Java. Il façonne des bifaces, des outils symétriques pensés à l'avance.",
    note: "L'espèce a vécu près de deux millions d'années, bien plus longtemps que nous jusqu'ici. Peau, poils et vêtements sont supposés.",
    source: ['Natural History Museum, Londres', 'https://www.nhm.ac.uk/discover/homo-erectus-our-ancient-ancestor.html'],
    ciel: ['#c7b071', '#f0e4b8'], encre: '#352a0d', scene: 'erectus',
  },
  {
    id: 'feu', chapitre: 'humains', t: 400e3, date: '400 000 ans', titre: 'Allumer le feu',
    texte: "Profiter d'un incendie est une chose, faire jaillir l'étincelle en est une autre. À Barnham, en Angleterre, des humains, sans doute proches de Néandertal, frappaient de la pyrite contre du silex pour allumer leur foyer.",
    note: "Découverte publiée fin 2025. L'usage du feu, lui, remonte à plus d'un million d'années. Peau, poils et vêtements sont supposés.",
    source: ['University College London, 2025', 'https://www.ucl.ac.uk/news/2025/dec/british-discovery-shows-humans-made-fire-350000-earlier-thought'],
    ciel: ['#1c2f45', '#0d1826'], encre: '#fbeede', scene: 'feu',
  },
  {
    id: 'sapiens', chapitre: 'humains', t: 300e3, date: '300 000 ans', titre: 'Homo sapiens',
    texte: "Notre espèce émerge en Afrique. Les plus anciens fossiles connus viennent de Jebel Irhoud, au Maroc. Nous avons longtemps partagé la planète avec d'autres humains, comme Néandertal et Denisova, et gardons un peu de leur ADN.",
    note: "L'évolution humaine est un buisson, pas une file indienne. Peau, poils et vêtements sont supposés.",
    source: ['The Scientist, fossiles de Jebel Irhoud', 'https://www.the-scientist.com/scientists-uncover-oldest-homo-sapiens-fossils-to-date-31390'],
    ciel: ['#d8875a', '#f6cfa0'], encre: '#43200e', scene: 'sapiens',
  },
  {
    id: 'art', chapitre: 'humains', t: 67800, date: '67 800 ans', titre: 'Une main sur la roche',
    texte: "Quelqu'un pose sa main sur la paroi d'une grotte de Sulawesi, en Indonésie, et souffle du pigment rouge autour. C'est la plus ancienne œuvre pariétale datée à ce jour.",
    note: "Âge minimal, publié en 2026.",
    source: ['Griffith University, 2026', 'https://www.eurekalert.org/news-releases/1112900'],
    ciel: ['#4d2a1c', '#24130e'], encre: '#fbe7d3', scene: 'grotte',
  },
  {
    id: 'agriculture', chapitre: 'humains', t: 11500, date: '11 500 ans', titre: 'Semer et s\'installer',
    texte: "La dernière glaciation s'achève. Au Proche-Orient, des groupes cultivent le blé et l'orge, puis bâtissent des villages. D'autres foyers d'agriculture naissent en Chine, en Amérique et en Nouvelle-Guinée.",
    note: "Villes, écriture et États suivront en quelques millénaires.",
    source: ['National Geographic, révolution néolithique', 'https://www.nationalgeographic.com/culture/article/neolithic-agricultural-revolution'],
    ciel: ['#e9b84f', '#f8e3a0'], encre: '#3d2a06', scene: 'champ',
  },
  {
    id: 'aujourdhui', chapitre: 'humains', t: 0, date: "Aujourd'hui", titre: 'Une planète habitée',
    texte: "Plus de 8 milliards d'humains éclairent la nuit terrestre. Nous modifions le climat et environ un million d'espèces sont menacées. Une sixième extinction n'est pas encore jouée : la suite de cette ligne dépend de nous.",
    note: "Points lumineux : villes et villages de plus de 1 000 habitants.",
    source: ["PBS, rapport de l'ONU sur la biodiversité", 'https://www.pbs.org/newshour/science/un-says-world-must-jointly-tackle-issues-of-climate-change-pollution-biodiversity-and-land-loss'],
    ciel: ['#11384a', '#071a26'], encre: '#e9f6f8', scene: 'aujourdhui',
  },
];
