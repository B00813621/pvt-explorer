'use strict';
// Accueil : recopie l'en-tête commun et la vitrine de la boutique dans public/index.html.
// À relancer après un changement du menu (api/blog-render.js) ou des produits « vedette » (api/boutique-catalogue.json).
const fs = require('node:fs');
const path = require('node:path');
const { siteHeader, typoFr } = require('../api/blog-render.js');
const { catalogueDeBase, dessin, esc, FLECHE } = require('../api/boutique.js');

const FICHIER = path.join(__dirname, '..', 'public', 'index.html');
const cat = catalogueDeBase();
const SERVICES = [
  ['assurance', 'Assurance PVT', 'Quatre contrats comparés : prix, plafonds, durée.', 'Comparer'],
  ['esim', 'eSIM', "Du réseau dès l'atterrissage.", 'Choisir'],
  ['argent', 'Banque', 'Payer et virer sans mauvais taux de change.', 'Choisir'],
  ['vols', 'Vols', 'Escales, bagages et prix comparés.', 'Comparer'],
  ['logement', 'Premières nuits', "Auberges et locations à l'arrivée.", 'Trouver']
];
const vitrine = `<section class="section wrap" id="avant-de-partir" aria-labelledby="bagage-titre">
    <div class="section__head">
      <h2 class="h-section" id="bagage-titre">Préparez votre départ</h2>
      <p>Assurance, eSIM, banque, sac : ce qu'il faut régler avant de partir, trié selon votre pays.</p>
    </div>
    <div class="vitrine">
      <ul class="vitrine__services" role="list">${SERVICES.map(([id, nom, texte, mot]) => `<li><a href="/boutique#${id}">${dessin(id, 'trait trait--or')}<strong>${esc(nom)}</strong><span>${esc(texte)}</span><em>${mot} ${FLECHE}</em></a></li>`).join('')}</ul>
      <ul class="vitrine__objets" role="list">${cat.produits.filter(p => p.vedette).slice(0, 4).map(p => `<li><a href="/boutique#${p.slug}"><span class="medaillon">${dessin(p.dessin)}</span><span><strong>${esc(p.nom)}</strong><em>Voir ${FLECHE}</em></span></a></li>`).join('')}</ul>
      <div class="vitrine__fin"><a class="btn" href="/boutique">Voir toute la boutique</a><p>Je ne vends rien : chaque produit s'achète chez le marchand.</p></div>
    </div>
  </section>`;

let h = fs.readFileSync(FICHIER, 'utf8');
function remplacer(re, neuf, nom) {
  if (!re.test(h)) throw new Error('Accueil : bloc introuvable (' + nom + ')');
  h = h.replace(re, () => neuf);
}
remplacer(/<a class="skip"[\s\S]*?<\/header>/, siteHeader('', { home: true }), 'en-tête');
remplacer(/<section class="section wrap" id="avant-de-partir"[\s\S]*?<\/section>/, typoFr(vitrine), 'vitrine');
if (!h.includes('<li><a href="/boutique">Boutique</a></li>')) remplacer(/(<ul>\s*)<li><a href="\/actualites">Actualités<\/a><\/li>/, '<ul>\n          <li><a href="/boutique">Boutique</a></li>\n          <li><a href="/actualites">Actualités</a></li>', 'pied de page');
fs.writeFileSync(FICHIER, h);
console.log('Accueil à jour.');
