# Earthstory

Du Big Bang à aujourd'hui : une ligne du temps en 3D, en français, qui s'ouvre dans le navigateur (téléphone ou ordinateur).

34 étapes : naissance de l'Univers, du Soleil, de la Terre et de la Lune, débuts et évolution de la vie, les cinq extinctions de masse, évolution humaine. Chaque étape a sa scène 3D, que l'on tourne au doigt ou à la souris, et sa source.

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
| `js/etapes.js` | Les dates, les textes, les couleurs et les sources |
| `js/scenes.js` | Les scènes 3D, une fonction par scène |
| `js/humains.js` | La silhouette humaine et ses proportions |
| `js/sculpture.js`, `js/kit.js` | Les outils de modelage : animaux, planètes, socles, particules |
| `js/app.js` | Le moteur 3D, la frise et les gestes |

Tous les modèles sont générés par le code : il n'y a aucun fichier 3D à télécharger. Ce sont des illustrations. Les couleurs des animaux disparus, notamment, sont imaginées.

## Crédits

- [three.js](https://threejs.org) 0.184, licence MIT (`vendor/`)
- Police Familjen Grotesk, licence OFL (`assets/`)
- `assets/terre.png` : contours des continents de Natural Earth (domaine public), villes de [GeoNames](https://www.geonames.org) (CC BY 4.0)
