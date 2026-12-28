# Earthstory

Cinq lignes du temps en 3D, en français, qui s'ouvrent dans le navigateur (téléphone ou ordinateur).

| Onglet | Contenu |
| --- | --- |
| Univers | 34 étapes : l'Univers, la Terre et la Lune, la vie, les cinq extinctions de masse, l'évolution humaine |
| Continents | 12 étapes sur un globe à tourner dans tous les sens, où les plaques glissent d'une époque à l'autre, depuis 900 millions d'années |
| Inventions | 42 étapes, de la pierre taillée à l'intelligence artificielle ; chaque scène montre comment l'invention fonctionne |
| Belgique, Histoire | 16 étapes, des Néandertaliens de Spy à l'État fédéral |
| Belgique, Royauté | Les 7 rois des Belges depuis 1831 |
| France, Histoire | 18 étapes, de la grotte Chauvet à la réouverture de Notre-Dame |
| France, Royauté | Les 50 souverains de 843 à 1870, dates de règne et portrait |
| France, Présidents | Les 25 présidents de la République depuis 1848 |

Chaque étape se tourne au doigt ou à la souris et cite une source.

Pour voyager vite, appuyer sur la barre du temps et glisser : une bulle annonce l'étape, la scène s'ouvre au lâcher.

## Lancer l'application

Aucune installation ni compilation. Il faut seulement un petit serveur local, car les navigateurs refusent les modules JavaScript ouverts directement depuis un fichier :

```
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## La mettre en ligne avec GitHub Pages

Dans le dépôt : **Settings → Pages → Deploy from a branch**, choisir `main` et `/ (root)`. Avec un compte GitHub gratuit, Pages demande un dépôt public.

## Modifier

| Fichier | Contenu |
| --- | --- |
| `js/onglets.js` | La liste des onglets |
| `js/etapes.js`, `js/etapes-*.js` | Les dates, les textes, les couleurs et les sources de chaque onglet |
| `js/scenes.js`, `js/belgique.js`, `js/france.js` | Les scènes 3D, une fonction par scène |
| `js/inventions.js`, `js/inventions-anciennes.js`, `js/inventions-modernes.js`, `js/inventions-electriques.js` | Les scènes des inventions |
| `js/regnes.js`, `js/rois-belgique.js`, `js/rois-france.js`, `js/presidents-france.js` | Les règnes et les mandats : dates, durées et textes |
| `js/portrait.js`, `js/portraits.js` | Le cadre doré en 3D ; l'auteur, la licence et la page d'origine de chaque portrait |
| `js/matiere.js` | Le grain des matières : pierre, brique, tuile, bois, feuillage, eau, fumée |
| `js/image.js`, `js/sol.js` | Les ombres de contact et la lumière du ciel ; l'herbe et le gravier des sols |
| `js/recherche.js` | La recherche dans tous les onglets : mots, années, fautes de frappe |
| `js/globe.js`, `js/continents-donnees.js` | Le globe des continents et ses données |
| `js/os.js` | Les squelettes : marche des humains et des animaux, trajets et haltes |
| `js/pelage.js` | Pelages, chevelures et fourrures : des mèches plantées sur une forme et dessinées en une fois |
| `js/partage-carte.js` | Carte du partage de Verdun en 843, frontières simplifiées |
| `js/batir.js` | Les bâtiments, les figurines articulées, les drapeaux et les chevaux |
| `js/theia.js` | La naissance de la Lune : Théia, le choc, les débris |
| `js/humains.js` | La silhouette humaine, ses proportions et ses gestes |
| `js/visage.js` | Le visage : crâne, paupières, yeux, nez, bouche, sourcils, barbe et cheveux |
| `js/sculpture.js`, `js/kit.js` | Les outils de modelage : animaux, planètes, socles, particules |
| `js/app.js` | Le moteur 3D, la frise et les gestes |

Tous les modèles sont générés par le code : il n'y a aucun fichier 3D à télécharger. Ce sont des illustrations. Les couleurs des animaux disparus, notamment, sont imaginées, comme la peau, les poils et les vêtements des humains préhistoriques. Les monuments sont simplifiés.

## Crédits

- [three.js](https://threejs.org) 0.184, licence MIT (`vendor/`)
- Police Familjen Grotesk, licence OFL (`assets/`)
- `assets/terre.png` : contours des continents de Natural Earth (domaine public), villes de [GeoNames](https://www.geonames.org) (CC BY 4.0)
- `js/continents-donnees.js` : contours et rotations simplifiés du modèle de Merdith et al. (2021), *Extending full-plate tectonic models into deep time*, Earth-Science Reviews, [doi:10.5281/zenodo.4485738](https://zenodo.org/record/4485738), CC BY 4.0. Plus on remonte dans le temps, plus les positions sont incertaines
- `assets/rois/`, `assets/presidents/` : portraits du domaine public ou sous licence Creative Commons ; auteur, licence et page dans `js/portraits.js` et sous chaque portrait
- `js/belgique-carte.js` : contours des régions de Natural Earth (domaine public)
