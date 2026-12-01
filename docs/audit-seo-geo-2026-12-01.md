# Audit SEO et GEO — pvt-explorer.fr

Réalisé le 1er décembre 2026 à partir de Google Analytics 4, de Google Search Console (90 jours) et d'un crawl complet du site en ligne.

## 1. Ce que disent les données

### Google Analytics 4 (3 au 30 novembre 2026)

| Indicateur | Valeur |
|---|---|
| Utilisateurs actifs | 16 (France 13, Australie 3) |
| Sessions | 52 : Google 30, accès direct 21, non attribuées 1 |
| Taux d'engagement | 65 % |
| Pages vues | 254, dont 189 sur l'accueil (surtout vos propres visites de contrôle) |
| Pages d'articles les plus vues | PVT Australie (10), assurance, Canada, Japon, Nouvelle-Zélande (2 chacune) |
| Événements de conversion | **aucun** : seuls page_view, scroll, form_start et click étaient mesurés |

Le volume est encore trop faible pour tirer des conclusions de comportement : le site a moins d'un mois. Le vrai problème était l'absence de mesure des conversions.

### Google Search Console (90 jours)

| Indicateur | Valeur |
|---|---|
| Clics | 23 (dont 18 sur l'accueil) |
| Impressions | 1 270 |
| CTR moyen | 1,8 % |
| Position moyenne | 34,5 |
| Requêtes distinctes | 203 |

| Page | Impressions | Clics | Position |
|---|---|---|---|
| /blog/pvt-canada-2027 | 443 | 3 | 14,3 |
| /blog/pvt-nouvelle-zelande | 183 | 0 | 48,2 |
| /blog/pvt-japon | 130 | 1 | 46,9 |
| /blog/pvt-australie | 119 | 0 | 54,4 |
| /blog/pvt-coree-du-sud | 82 | 1 | 32,5 |
| /blog/budget-pvt-australie | 73 | 0 | 45,4 |
| /blog/assurance-pvt-australie | 68 | 0 | 68,1 |
| /blog/tuto-immiaccount-pvt-australie | 58 | 1 | 8,0 |
| /blog/pvt-definition | 46 | 0 | 37,0 |

**Lecture** :
- Le guide Canada est déjà en 1re page sur « ouverture bassin pvt canada 2027 » (position 10,5, 29 impressions), « ouverture pvt canada 2027 » (9,8) et « date pvt canada 2027 » (9,9), mais **0 clic** : le titre ne reprenait pas les mots « date d'ouverture » et « bassin ».
- Le tuto ImmiAccount est en position 8-10 sur « immiaccount », « immiaccount australie » et « immiaccount australia ».
- Les piliers Australie, Nouvelle-Zélande et Japon sont entre la 45e et la 85e position sur leurs requêtes « prix », « âge » et « demande ». Ils viennent d'être réécrits : il faut 4 à 8 semaines pour voir l'effet.
- La demande exprimée se concentre sur 5 intentions : **prix**, **âge limite**, **demande / dossier**, **date d'ouverture / places** et **assurance (Globe PVT ou Chapka, comparatif)**.

## 2. Audit technique (crawl du 1er décembre 2026)

| Point contrôlé | État avant | Correction |
|---|---|---|
| Disponibilité des articles | **Erreur 500 sur tous les articles** (stockage Vercel Blob bloqué) | Lecture de secours sur le plan éditorial, plus d'erreur 500 |
| Recherche interne (/api/blog) | Erreur 500 pendant la panne | Même secours |
| Article /blog/pvt-definition (46 impressions) | 404 pendant la panne | Ajouté au plan (rang 104), photos hébergées en local |
| Sitemap | Lu par Google pendant la panne : 4 pages seulement | 16 URL, renvoyé dans Search Console |
| Adresses /api/… explorées par Google | /api/questions et /api/config dans « Explorée, non indexée » | En-tête X-Robots-Tag: noindex sur /api/ |
| Meta description de l'accueil | 166 caractères (tronquée) | 140 caractères |
| Meta description de /nos-astuces | 170 caractères | 144 caractères |
| Open Graph / Twitter de /a-propos et /trouver-mon-pvt | Absents | Ajoutés |
| Title TFN | 68 caractères (tronqué) | 57 caractères |
| Schéma BlogPosting | datePublished absent | datePublished ajouté (date de publication, sinon de mise à jour) |
| Âge du PVT Corée sur l'accueil et le questionnaire | 18-30 ans (obsolète depuis le 1er octobre 2026) | 18-35 ans (carte, fiche, tableau, questionnaire) |
| H1 unique, canonical, robots, lang="fr" | Conformes sur toutes les pages | — |
| Images | Alt descriptif sur toutes les images de contenu ; alt vide seulement sur les miniatures décoratives ; dimensions et lazy-loading présents | — |
| Données structurées | WebSite, Organization, BlogPosting, BreadcrumbList, FAQPage (10 questions), CollectionPage, AboutPage | — |
| Pages légales | noindex volontaire | — |

## 3. Audit GEO (moteurs de réponse IA)

| Point | État avant | Correction |
|---|---|---|
| Fichier /llms.txt | Absent | Généré automatiquement à partir des articles publiés, classés par thème avec leur résumé |
| Robots des moteurs IA | Autorisés par défaut, sans mention | Autorisation explicite d'OAI-SearchBot, ChatGPT-User, GPTBot, PerplexityBot, ClaudeBot, Claude-SearchBot, Google-Extended, Applebot-Extended |
| Réponse directe en ouverture | Présente sur les 7 articles réécrits (encadré « À retenir ») | — |
| Faits datés et sourcés | Présents (« modifié le », sources officielles en fin d'article) | — |
| FAQ structurée | Présente (FAQPage) | — |
| Fraîcheur | Dates de mise à jour à jour sur les articles retouchés aujourd'hui | — |

## 4. Optimisation du taux de clic (titres réécrits)

| Article | Ancien title | Nouveau title |
|---|---|---|
| PVT Canada | PVT Canada 2027 : ouverture, quotas, frais et inscription | PVT Canada 2027 : date d'ouverture du bassin, places et frais |
| PVT Australie | PVT Australie 2027 : le guide complet pour obtenir votre visa | PVT Australie 2027 : prix du visa, conditions et demande |
| PVT Nouvelle-Zélande | … : conditions, prix, travail, extension | PVT Nouvelle-Zélande 2027 : âge, prix, demande et extension |
| PVT Japon | … : conditions, rendez-vous, fonds et dossier | PVT Japon 2027 : âge, conditions, fonds, dossier et rendez-vous |
| TFN | TFN Australie (Tax File Number) : comment le demander gratuitement ? | TFN Australie : demander son Tax File Number gratuitement |

## 5. Mesure des conversions (GA4)

Nouveaux événements envoyés après consentement :

| Événement | Déclencheur |
|---|---|
| affiliate_click | Clic vers un partenaire (/go/…), avec le nom du partenaire |
| generate_lead | Inscription à la newsletter |
| contact | Envoi du formulaire de contact |
| search | Recherche interne, avec le terme saisi |
| questionnaire_complete | Fin du questionnaire « Trouver mon PVT », avec le nombre de résultats et la 1re destination |

**Réglages GA4 à faire dans votre compte** (non faits : ils modifient la configuration du compte) :
1. Marquer affiliate_click, generate_lead et questionnaire_complete comme « événements clés ».
2. Associer la propriété Search Console sc-domain:pvt-explorer.fr (GA4 le recommande sur l'accueil).
3. Définir votre adresse IP comme « trafic interne » et l'exclure, pour que vos visites de contrôle ne faussent plus les chiffres.

## 6. Articles à écrire pour répondre aux recherches

Classés par priorité : impressions déjà observées, intention et place dans le maillage.

| Priorité | Requêtes observées | Article | Slug du plan |
|---|---|---|---|
| 1 | globe pvt ou chapka, chapka ou globe pvt, comparatif assurance pvt, meilleure assurance pvt, assurance santé pvt | Meilleure assurance PVT 2027 : comparatif Chapka, Globe PVT, AVI, April | meilleure-assurance-pvt-2027-comparatif-chapka-globe-pvt-avi-april |
| 2 | pvt age limite, age limite pvt, pvt jusqu'à quel âge, pvt age maximum, pvt limite d'âge, age pvt | PVT : âge limite par pays (18-30 ou 35 ans) et cas particuliers | pvt-age-limite-par-pays-18-30-ou-35-ans-et-cas-particuliers |
| 3 | pvt 35 ans, pays pvt 35 ans, pvt jusqu'à 35 ans, pvt après 30 ans, pvt plus de 30 ans, pvt 30 ans, pvt 40 ans | PVT après 30 ans : les pays accessibles jusqu'à 35 ans | pvt-apres-30-ans-les-pays-accessibles-jusqu-a-35-ans |
| 4 | meilleur pays pour pvt, pvt quel pays, ou faire un pvt, pvt destination, liste pvt, pvt liste pays, pvt pays | Quel pays choisir pour son PVT ? Comparatif des 15 destinations | quel-pays-choisir-pour-son-pvt-comparatif-des-15-destinations |
| 5 | pvt canada places, pvt canada nombre de place, pvt canada places restantes, quota pvt canada, tirage au sort pvt canada, prochain tirage | Mise à jour du guide Canada dès l'annonce officielle de l'ouverture 2027 (quota, 1re ronde) | pvt-canada-2027 (mise à jour) |
| 6 | pvt australie preuve de fond(s), preuve de fonds pvt australie | Preuve de fonds PVT : combien et quel justificatif, pays par pays | nouveau (à ajouter en fin de plan) |
| 7 | salaire pvt australie, pvt australie travail, job pvt australie, travail mine australie | Salaire en Australie en PVT : smic, taux horaires et impôts | salaire-en-australie-en-pvt-smic-taux-horaires-et-impots |
| 8 | pvt chomage, chomage et pvt, pvt et chomage | Chômage et PVT : garder ses droits France Travail avant et après le départ | nouveau |
| 9 | budget pvt japon | Budget PVT Japon : combien prévoir pour Tokyo ou Osaka | budget-pvt-japon-combien-prevoir-pour-vivre-a-tokyo-ou-osaka |
| 10 | lettre motivation pvt japon, dossier pvt japon, pvt japon documents | Lettre de motivation PVT : modèle et conseils (Japon, Corée, Taïwan) | lettre-de-motivation-pvt-modele-et-conseils-japon-coree-taiwan |
| 11 | pvt seoul, pvt corée du sud témoignage, pvt corée du sud travail | Vivre à Séoul en PVT : logement, job et budget | vivre-a-seoul-en-pvt-logement-job-et-budget |
| 12 | pvt nouvelle-zélande prix, budget | Budget PVT Nouvelle-Zélande : combien prévoir | budget-pvt-nouvelle-zelande-combien-prevoir |
| 13 | pvt amerique du sud, argentine pvt | PVT en Amérique du Sud : Argentine, Chili, Colombie, Pérou, Uruguay, Équateur, Brésil comparés | nouveau |
| 14 | pvt usa, pvt afrique du sud | Pays sans PVT pour les Français (États-Unis, Afrique du Sud…) : les alternatives | nouveau |
| 15 | cv pvt australie | Faire son CV en anglais pour un PVT : modèle et exemples | faire-son-cv-en-anglais-pour-un-pvt-modele-et-exemples |
| 16 | renouveler son pvt australie, nouvelle loi pvt australie | Déjà couvert par le guide des 88 jours (réforme 2027) | 88-jours-pvt-australie-specified-work |
| 17 | trouver du travail en australie pvt | Réécriture aux nouvelles normes | trouver-travail-australie-pvt |

## 7. Ce qui reste à faire de votre côté

1. **Débloquer le stockage Vercel Blob** (« Your store is blocked ») : se connecter à vercel.com, Storage, puis le stockage Blob. Le site public fonctionne sans lui grâce au secours, mais l'admin ne peut plus enregistrer.
2. Après le déblocage : dans l'admin, « Importer le plan » puis « Remplacer » pour que les nouveaux titres et le tuto ImmiAccount passent aussi dans le stockage.
3. Les 3 réglages GA4 de la section 5.
