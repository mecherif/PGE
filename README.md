# Mémo pour l'ingénieur généraliste

Site statique (HTML/CSS/JS, sans framework), publié avec **GitHub Pages**.

## Contenu

| Fichier | Page |
|---|---|
| `index.html` | Accueil |
| `conception.html`, `fabrication.html`, `robotique.html` | Sommaires des trois rubriques |
| `vocabulaire-technique.html`, `dessin-technique.html`, `cotation-fonctionnelle.html`, `cours-ajustements.html`, `roulements.html`, `paliers-lisses.html`, `etancheite.html` | Fiches de conception |
| `usinage.html`, `fraisage.html`, `fraisage-outils.html`, `fraisage-machines.html`, `tournage.html`, `percage.html`, `alesage.html`, `taraudage.html` | Fiches de fabrication |
| `domaines-utilisation.html`, `architectures-robots.html`, `cobotique.html`, `effecteurs.html` | Fiches de robotique |
| `defauts-piece.html`, `tolerances-geometriques.html`, `rectitude.html`, `planeite.html`, `ajustements.html`, `etats-de-surface.html` | Modules interactifs de conception |
| `assets/style.css` | Mise en page (responsive, impression) |
| `assets/gps.css` | Mise en page des modules interactifs de conception |
| `assets/site.js` | Zoom des images, surlignage du sommaire |
| `glossaire.html` | Glossaire et notations |
| `outils/index_recherche.py` | Construit `assets/recherche.js`, l'index de la recherche : à relancer après une modification de texte |

## Mise en ligne

1. Créer un dépôt sur GitHub (ex. `memo-ingenieur`) et y pousser le contenu de ce dossier :
   ```bash
   git init && git add . && git commit -m "Site mémo ingénieur"
   git branch -M main
   git remote add origin https://github.com/<utilisateur>/memo-ingenieur.git
   git push -u origin main
   ```
2. Sur GitHub : **Settings → Pages → Build and deployment → Source : Deploy from a branch**,
   branche `main`, dossier `/ (root)`.
3. Le site est publié sous `https://<utilisateur>.github.io/memo-ingenieur/` après une à deux minutes.

## Images

Toutes les images et tous les modèles 3D sont dans `assets/`. Aucune page ne dépend de l'ancien site.
