# Vertical Films — custom code Webflow

Custom code (CSS + JS) du site [verticalfilms.fr](https://www.verticalfilms.fr), sorti de Webflow et servi par [jsDelivr](https://www.jsdelivr.com/).

## Structure

| Dossier | Contenu |
| --- | --- |
| `src/` | Sources lisibles et commentées. **C'est ici qu'on modifie.** |
| `dist/` | Fichiers minifiés générés par `npm run build`, appelés par Webflow. Ne pas modifier à la main. |
| `webflow/` | Copie exacte de ce qui est collé dans les champs « Custom code » de Webflow. |
| `backup/` | Code d'origine des embeds de la page Secteurs (avant migration). |

## Qui charge quoi

| Emplacement Webflow | Fichier(s) |
| --- | --- |
| Site › Head | `dist/global.min.css` (= `src/css/global.css` + `src/css/pages.css`) |
| Site › Footer | `dist/global.min.js` + Vimeo Player, Refokus Masonry, Finsweet Auto Video |
| Accueil › Footer | `dist/home.min.js` |
| Liste de projets › Footer | `dist/projets.min.js` + Finsweet CMS Filter, imagesLoaded |
| Projets (template) › Footer | `dist/projet.min.js` |
| Secteurs d'activités (template) › Head | `dist/secteur.min.js` |
| Secteurs d'activités (template) › embed `data-vf="css"` | `dist/secteur.min.css` (dans un embed pour que la page reste stylée dans le Designer) |

`global.min.js` télécharge à la demande, uniquement si la page contient les éléments concernés :
Fancybox (`.lightbox-link`), Swiper (`#basic-swiper`, `.trusted-by-swiper`),
Finsweet CMS Select (`[fs-cmsselect-element]`) et Copy to clipboard (`[fs-copyclip-element]`).

Le CSS propre à une page vit dans `src/css/pages.css`, limité à la page par son ID Webflow
(`html[data-wf-page="…"]`). Pour une nouvelle page : copier un bloc et remplacer l'ID
(visible dans Webflow › Page settings, ou sur la balise `<html>` de la page publiée).

Restent dans Webflow : le tag Google Analytics et les favicons (Site › Head), et le HTML des embeds.

## Modifier le code

```bash
npm install          # une seule fois
# … modifier les fichiers dans src/ …
npm run build        # régénère dist/
git add -A && git commit -m "Description du changement"
git tag v1.0.0       # nouvelle version
git push origin main --tags
```

Puis, dans Webflow, remplacer la version dans les URL jsDelivr (Site settings › Custom code,
et les pages listées ci-dessus), et publier.

**Version actuellement appelée par Webflow :** le commit `f61a873449a031473c52bb05c26fd4a041d691ff`
(`…/vertical-film-custom-code-webflow@f61a873449a031473c52bb05c26fd4a041d691ff/dist/…`).
Après `@`, jsDelivr accepte un tag (`@v1.0.0`) ou l'identifiant complet d'un commit : les deux sont figés,
donc aucun problème de cache, et un retour arrière se fait en remettant l'ancienne version.

Pour tester sans créer de version : `@main` (cache jsDelivr jusqu'à 12 h,
purge possible sur https://www.jsdelivr.com/tools/purge).

## Optimisations faites lors de la migration

- Suppression du second jQuery (3.7.1) : le site utilise celui que Webflow charge déjà.
- Suppression de jQuery UI et jQuery Easing (seule la courbe `easeInOutCubic` servait, réécrite en 3 lignes).
- Suppression de `he.js` sur les pages projet (chargé mais jamais utilisé).
- Fancybox, Swiper, Finsweet CMS Select et Copy to clipboard ne sont plus chargés que sur les pages qui s'en servent.
- Tous les scripts restants passent en `defer` : plus aucun script bloquant.
- Pages Secteurs : ~47 Ko de CSS/JS sortis du HTML de chaque page, minifiés et mis en cache.
- `console.log` de debug retirés, écouteurs en double supprimés (grille masonry de la liste de projets).
