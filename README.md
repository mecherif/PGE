# Mémo pour l'ingénieur généraliste

Site statique (HTML/CSS/JS, sans framework) migré depuis
`ingenieur2022.wixsite.com/memo`, prêt pour **GitHub Pages**.

## Contenu

| Fichier | Page |
|---|---|
| `index.html` | Accueil |
| `conception.html`, `fabrication.html`, `robotique.html` | Sommaires des trois rubriques |
| `vocabulaire-technique.html`, `dessin-technique.html`, `cotation-fonctionnelle.html`, `cours-ajustements.html`, `elements-standards.html`, `roulements.html`, `paliers-lisses.html`, `etancheite.html` | Fiches de conception |
| `usinage.html`, `fraisage.html`, `tournage.html`, `percage.html`, `alesage.html`, `taraudage.html` | Fiches de fabrication |
| `domaines-utilisation.html`, `architectures-robots.html`, `cobotique.html`, `effecteurs.html` | Fiches de robotique |
| `defauts-piece.html`, `tolerances-geometriques.html`, `rectitude.html`, `planeite.html`, `ajustements.html`, `etats-de-surface.html` | Modules interactifs de conception |
| `assets/style.css` | Mise en page (responsive, impression) |
| `assets/gps.css` | Mise en page des modules interactifs de conception |
| `assets/site.js` | Zoom des images, surlignage du sommaire |
| `outils/rapatrier_images.py` | Copie locale des images Wix |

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

Les ~150 images sont pour l'instant chargées depuis les serveurs de Wix.
Si le site Wix est supprimé, elles disparaîtront. Pour les intégrer au dépôt :

```bash
python3 outils/rapatrier_images.py
git add . && git commit -m "Images locales" && git push
```

## Non repris de Wix

- Formulaire « Un petit commentaire ? » : GitHub Pages n'exécute pas de code serveur.
  Alternative : un service comme Formspree ou un lien `mailto:`.
- Pages « Mentions légales », « Cookies », « Confidentialité », « CGU » : c'étaient
  des modèles Wix non remplis.
