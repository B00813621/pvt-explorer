# Audit SEO des articles piliers — 28 novembre 2026

Méthode : contrôle du skill `redaction-article-pvt` (check.js), lecture des pages servies en ligne (balises, schémas, images, temps de réponse), vérification de l'actualité des faits et comparaison avec le top Google.

## Barème (sur 100)

| Critère | Points | Ce qui est mesuré |
|---|---|---|
| Contenu et exhaustivité | 25 | Longueur utile, couverture des sujets du top 3, tableaux, étapes |
| Fraîcheur et exactitude | 15 | Chiffres officiels datés, réformes récentes |
| On-page | 15 | Title et meta (longueur réelle affichée), Hn, mot-clé |
| GEO | 15 | Réponse directe, encadré « À retenir », FAQ finale de 6 à 10 questions |
| Maillage interne | 10 | Liens dans le texte vers le cocon |
| Médias | 10 | Photos locales WebP, dimensions, photos dans le corps |
| Technique et E-E-A-T | 10 | Schémas, vitesse, auteur, sources |

## Notes

| Article | Mots | Contenu /25 | Fraîcheur /15 | On-page /15 | GEO /15 | Maillage /10 | Médias /10 | Tech /10 | **Total** |
|---|---|---|---|---|---|---|---|---|---|
| PVT Australie | 3 955 | 24 | 15 | 12 | 15 | 9 | 9 | 7 | **91** |
| PVT Canada 2027 | 1 417 | 12 | 9 | 10 | 8 | 3 | 4 | 6 | **52** |
| PVT Japon | 1 012 | 10 | 9 | 12 | 8 | 3 | 4 | 6 | **52** |
| PVT Corée du Sud | 1 008 | 10 | 9 | 11 | 7 | 3 | 4 | 6 | **50** |
| PVT Nouvelle-Zélande | 1 039 | 10 | 8 | 11 | 7 | 3 | 4 | 6 | **49** |

## Constats communs

1. **Title tronqué dans Google** : le site ajoute « | PVT Explorer » ; les title réels font 76 à 83 caractères, au-delà des ~60 affichés.
2. **Photos à la une hébergées chez Wikimedia** (Canada, NZ, Japon, Corée) : pas de dimensions, image principale chargée depuis un autre domaine (LCP plus lent), og:image externe.
3. **Pas de photo dans le corps** (sauf Australie).
4. **Maillage faible** : 1 seul lien interne dans le texte des 4 piliers hors Australie.
5. **Normes GEO absentes** : pas d'encadré « À retenir », conclusion après la FAQ, 5 questions seulement.
6. **Auteur = Organisation** dans le schéma BlogPosting : signal E-E-A-T faible (pas de page auteur liée).
7. Points positifs partout : 1 seul H1, canonical correct, robots `index,follow,max-image-preview:large`, schémas BlogPosting + BreadcrumbList + FAQPage valides, pages légères (30 à 60 Ko), réponse serveur 0,2 à 0,8 s.

## Fraîcheur à corriger

- **Canada** : saison EIC 2027 pas encore annoncée par IRCC ; ouverture estimée mi-décembre 2026 (pic Google Trends annuel) → réécrire avant, puis mettre à jour le jour de l'annonce.
- **Japon** : calendriers 2027 par ville (Paris « courant décembre », Strasbourg le 4 janvier 2027 selon pvtistes.net), quotas 2026 atteints dans plusieurs villes : absent de l'article.
- **Nouvelle-Zélande** : règle « emplois salariés uniquement » depuis avril 2026 (pvtistes.net) : absente ; IVL à clarifier.
- **Corée** : passage à 35 ans pour les Français toujours non confirmé officiellement : l'article le dit correctement.

## Ordre de réécriture conseillé

1. PVT Canada 2027 (avant la mi-décembre).
2. PVT Japon (ouverture des rendez-vous 2027 en décembre).
3. PVT Nouvelle-Zélande.
4. PVT Corée du Sud.

Corrections techniques rapides (toutes pages) : raccourcir le suffixe du title, rapatrier les 4 photos à la une en WebP local avec dimensions.
