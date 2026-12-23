'use strict';
// Accueil : recopie l'en-tête commun et la vitrine de la boutique dans public/index.html.
// À relancer après un changement du menu (api/blog-render.js) ou des produits « essentiels » (api/boutique-catalogue.json).
const fs = require('node:fs');
const path = require('node:path');
const { siteHeader, typoFr } = require('../api/blog-render.js');
const { catalogueDeBase, fusionner, vitrineAccueil, insecables } = require('../api/boutique.js');

const FICHIER = path.join(__dirname, '..', 'public', 'index.html');
const vitrine = insecables(typoFr(vitrineAccueil(fusionner(catalogueDeBase(), null))));

let h = fs.readFileSync(FICHIER, 'utf8');
function remplacer(re, neuf, nom) {
  if (!re.test(h)) throw new Error('Accueil : bloc introuvable (' + nom + ')');
  h = h.replace(re, () => neuf);
}
remplacer(/<a class="skip"[\s\S]*?<\/header>/, siteHeader('', { home: true }), 'en-tête');
// La vitrine suit les articles : le lecteur passe du guide au matériel sans traverser toute la page
remplacer(/\s*<section class="section[^"]*" id="avant-de-partir"[\s\S]*?<\/section>/, '', 'vitrine');
const ARTICLES = /<section class="section rappel" id="nos-articles"[\s\S]*?<\/section>/;
remplacer(ARTICLES, (h.match(ARTICLES) || [''])[0] + '\n\n  ' + vitrine, 'articles');
if (!h.includes('/js/boutique.js')) remplacer(/<script src="\/js\/home\.js"/, '<script src="/js/boutique.js" defer></script>\n<script src="/js/home.js"', 'scripts');
if (!h.includes('<li><a href="/boutique">Boutique</a></li>')) remplacer(/(<ul>\s*)<li><a href="\/actualites">Actualités<\/a><\/li>/, '<ul>\n          <li><a href="/boutique">Boutique</a></li>\n          <li><a href="/actualites">Actualités</a></li>', 'pied de page');
fs.writeFileSync(FICHIER, h);
console.log('Accueil à jour.');
