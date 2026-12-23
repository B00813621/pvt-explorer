'use strict';
// Boutique : catalogue de produits et de services partenaires.
// - api/boutique-catalogue.json : la base, versionnée avec le code ;
// - data/boutique.json (stockage de l'admin) : liens affiliés, offres et produits ajoutés, prioritaires.
// Tout le site passe par lienDe() : coller un lien affilié à un seul endroit le met en place partout,
// avec la mention « lien affilié » et rel="sponsored".
const fs = require('node:fs');
const path = require('node:path');

const FLECHE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const NOUVEL_ONGLET = '<span class="visually-hidden"> (nouvel onglet)</span>';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
// Un nombre reste avec son unité : « 2 000 € », « 24 mois », « 55 L »
function insecables(html) {
  return String(html).split(/(<[^>]+>)/).map((t, i) => (i % 2 ? t : t.replace(/(\d) (?=\d{3}(?!\d)|€|%|mois|cm|kg|g\b|L\b|V\b|Wh|mAh|lumens|dB)/g, '$1\u00a0'))).join('');
}
function urlSure(u) { return /^https:\/\/[^\s"<>]+$/i.test(String(u || '')) ? String(u) : ''; }
function tagSur(t) { return /^[a-z0-9-]{3,40}$/i.test(String(t || '')) ? String(t) : ''; }
function slugSur(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); }

function catalogueDeBase() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, 'boutique-catalogue.json'), 'utf8'));
}

// Une offre expirée disparaît seule : elle vaut jusqu'à la fin du jour indiqué, heure de Paris
function offreValable(o, maintenant = Date.now()) {
  if (!o || !(o.avantage || o.code)) return null;
  if (o.fin) {
    const jour = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(maintenant));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.fin) || o.fin < jour) return null;
  }
  return o;
}

// Base du dépôt + réglages de l'admin
function fusionner(base, reglages, opts = {}) {
  const r = reglages || {};
  const liens = r.liens || {};
  const rayons = new Set(base.rayons.map(x => x.id));
  const slugs = new Set(base.produits.map(x => x.slug));
  const ajouts = (r.produits || []).filter(p => p && p.slug && p.nom && rayons.has(p.rayon) && !slugs.has(p.slug));
  const tous = [...base.produits, ...ajouts].map(p => ({ ...p, ...(liens[p.slug] || {}) }));
  return {
    ...base,
    amazonTag: tagSur(r.amazonTag) || tagSur(base.amazonTag) || tagSur(process.env.AMAZON_PARTNER_TAG),
    produits: opts.tout ? tous : tous.filter(p => !p.masque)
  };
}

function estAmazon(p) { return !p.lienAffilie && !p.url; }

// L'adresse finale d'un produit, et si elle rapporte une commission.
function lienDe(p, cat) {
  const affilie = urlSure(p.lienAffilie);
  if (affilie) return { cible: affilie, affilie: true };
  if (urlSure(p.url)) return { cible: p.url, affilie: false };
  const tag = cat.amazonTag;
  const asin = /^[A-Z0-9]{10}$/.test(p.asin || '') ? p.asin : '';
  const u = asin ? `https://www.amazon.fr/dp/${asin}` : `https://www.amazon.fr/s?k=${encodeURIComponent(p.recherche || p.nom).replace(/%20/g, '+')}`;
  return { cible: tag ? u + (asin ? '?' : '&') + 'tag=' + tag : u, affilie: !!tag };
}

// Amazon : lien direct (son règlement interdit de masquer la destination). Les autres passent par /go/.
function attributs(p, cat, emplacement) {
  const l = lienDe(p, cat);
  const href = /^https:\/\/(?:www\.)?(?:amazon\.[a-z.]+|amzn\.to|amzn\.eu)\//.test(l.cible) ? l.cible : '/go/' + p.slug;
  return `href="${esc(href)}" target="_blank" rel="${l.affilie ? 'sponsored ' : ''}nofollow noopener" data-produit="${esc(p.slug)}" data-rayon="${esc(p.rayon)}" data-marchand="${esc(p.marchand)}" data-emplacement="${esc(emplacement)}" data-affilie="${l.affilie ? 1 : 0}"`;
}
function mention(p, cat) { return lienDe(p, cat).affilie ? '<span class="affilie">Lien affilié</span>' : ''; }

// La phrase de transparence suit l'état réel des liens
function transparence(cat) {
  const n = cat.produits.filter(p => lienDe(p, cat).affilie).length;
  const amazon = cat.amazonTag && cat.produits.some(estAmazon) ? ' En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.' : '';
  if (!n) return "Je ne vends rien : chaque bouton mène chez le marchand. Aucun de ces liens ne me rémunère aujourd'hui.";
  return `Je ne vends rien : chaque bouton mène chez le marchand. Les liens marqués « Lien affilié » me rapportent une commission, sans surcoût pour vous.${amazon}`;
}

function dateFr(iso) {
  return new Date(iso + 'T12:00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });
}
function blocOffre(p, enseigne) {
  const o = offreValable(p.offre);
  if (!o) return '';
  const detail = [o.conditions, o.fin ? `Jusqu'au ${dateFr(o.fin)}` : ''].filter(Boolean).join(' · ');
  return `<div class="offre"><p class="offre__avantage">${esc(o.avantage || 'Code promo')}${enseigne ? ` chez ${esc(p.nom)}` : ''}</p>${o.code ? `<button class="offre__code data" type="button" data-copier="${esc(o.code)}" aria-label="Copier le code ${esc(o.code)}">${esc(o.code)}<span>Copier</span></button>` : ''}${detail ? `<p class="offre__detail">${esc(detail)}</p>` : ''}</div>`;
}
// « L'essentiel pour partir au Canada »
const VERS = { australie: 'en Australie', canada: 'au Canada', 'nouvelle-zélande': 'en Nouvelle-Zélande', japon: 'au Japon', 'corée-du-sud': 'en Corée du Sud', 'hong-kong': 'à Hong Kong', 'taïwan': 'à Taïwan', argentine: 'en Argentine', 'brésil': 'au Brésil', chili: 'au Chili', colombie: 'en Colombie', 'équateur': 'en Équateur', mexique: 'au Mexique', 'pérou': 'au Pérou', uruguay: 'en Uruguay' };
function versPays(k) { return VERS[k] || 'en PVT'; }

function convient(p, pays) {
  if (!pays) return true;
  return (!(p.pays || []).length || p.pays.includes(pays)) && !(p.sauf || []).includes(pays);
}
// Une offre en cours fait passer devant ; le reste de l'ordre ne bouge pas
function trier(liste) {
  return liste.map((p, i) => [p, i]).sort((a, b) => (!!offreValable(b[0].offre) - !!offreValable(a[0].offre)) || a[1] - b[1]).map(x => x[0]);
}
function image(src, vite) {
  return src ? `<img src="${esc(src)}" alt="" width="600" height="600"${vite ? '' : ' loading="lazy"'} decoding="async">` : '';
}

// Tout ce qui se vend : un objet = une carte ; un besoin (eSIM, banque…) = une carte avec ses enseignes
function articles(cat) {
  const liste = [];
  for (const r of cat.rayons) {
    const produits = cat.produits.filter(p => p.rayon === r.id);
    if (!produits.length) continue;
    if (r.type === 'objet') produits.forEach(p => liste.push({ id: p.slug, rayon: r, produits: [p], pays: p.pays || [], sauf: p.sauf || [], offre: p.offre }));
    else liste.push({ id: r.id, rayon: r, produits: r.type === 'comparatif' ? produits : trier(produits), pays: [], sauf: [], offre: (produits.find(p => offreValable(p.offre)) || {}).offre });
  }
  return liste;
}
function essentiels(cat, pays) {
  const tous = articles(cat), regles = cat.essentiels || {};
  const choix = regles[pays] || regles[''] || [];
  return choix.map(id => tous.find(a => a.id === id)).filter(a => a && convient(a, pays));
}

function nouvelOnglet(p, cat, emplacement, texte, cls = 'acheter') {
  return `<a class="${cls}" ${attributs(p, cat, emplacement)}>${texte}${NOUVEL_ONGLET}</a>`;
}
// La carte produit, la même sur l'accueil, la boutique et les articles
function carte(a, cat, emplacement, o = {}) {
  const r = a.rayon, p = a.produits[0], objet = r.type === 'objet';
  const nom = objet ? p.nom : r.carte, pourquoi = objet ? (p.pourquoi || p.accroche) : r.pourquoi;
  const prix = r.type === 'comparatif' && p.colonnes && p.colonnes.prix ? `<p class="produit__prix">Dès ${esc(p.colonnes.prix.replace(/^dès /i, ''))} <span>les 12 mois</span></p>` : '';
  const affilie = r.type !== 'comparatif' && a.produits.some(x => lienDe(x, cat).affilie);
  let action;
  if (r.type === 'comparatif') action = `<a class="acheter" href="${emplacement === 'boutique' ? '' : '/boutique'}#assurance">Comparer les ${a.produits.length} contrats ${FLECHE}</a>`;
  else if (objet) action = nouvelOnglet(p, cat, emplacement, `${estAmazon(p) || p.marchand === 'Amazon' ? 'Voir sur Amazon' : 'Voir chez ' + esc(p.marchand)} ${FLECHE}`);
  else action = a.produits.map(x => nouvelOnglet(x, cat, emplacement, `<span><b>${esc(x.nom)}</b>${x.mot ? `<small>${esc(x.mot)}</small>` : ''}</span>${FLECHE}`, 'acheter acheter--enseigne')).join('');
  const offre = a.produits.map(x => blocOffre(x, !objet)).join('');
  const lien = objet ? `<a class="produit__photo" ${attributs(p, cat, emplacement + '-photo')} tabindex="-1" aria-hidden="true">` : '<div class="produit__photo">';
  const photo = objet ? (p.image || '') : r.image;
  const T = o.titre || 'h3';
  return `<li class="produit" data-article="${esc(a.id)}" data-rayon="${esc(r.id)}" data-pays="${esc(a.pays.join(' '))}" data-sauf="${esc(a.sauf.join(' '))}"${offre ? ' data-promo' : ''}${o.pour ? ` data-pour="${esc(o.pour.join(' '))}"` : ''}${o.id ? ` id="${esc(o.id)}"` : ''}${o.cache ? ' hidden' : ''}>
        ${lien}${photo ? image(photo) : `<span class="produit__sans">${esc(p.marchand)}</span>`}${offre ? '<span class="produit__promo">Offre en cours</span>' : ''}${objet ? '</a>' : '</div>'}
        <div class="produit__corps"><${T} class="produit__nom">${esc(nom)}</${T}>${objet && p.modele ? `<p class="produit__modele">${esc(p.modele)}</p>` : ''}${prix}<p class="produit__pourquoi">${esc(pourquoi)}</p>${offre}</div>
        <div class="produit__pied${a.produits.length > 1 && r.type === 'service' ? ' produit__pied--deux' : ''}">${action}${affilie ? '<span class="affilie">Lien affilié</span>' : ''}</div>
      </li>`;
}

// La sélection par pays : accueil et boutique. Toutes les cartes utiles sont là, le pays choisit lesquelles se voient.
const PAYS_COURTS = ['australie', 'canada', 'nouvelle-zélande', 'japon', 'corée-du-sud'];
function blocEssentiel(cat, pays, emplacement) {
  const { COUNTRIES, COUNTRY_ORDER } = require('./blog-render.js');
  const cles = ['', ...COUNTRY_ORDER];
  const pour = {};
  cles.forEach(k => essentiels(cat, k).forEach(a => { (pour[a.id] = pour[a.id] || []).push(k || 'tous'); }));
  const ordre = [];
  cles.forEach(k => essentiels(cat, k).forEach((a, i) => { if (!ordre.some(y => y.a.id === a.id)) ordre.push({ a, i }); }));
  ordre.sort((x, y) => x.i - y.i);
  const autres = COUNTRY_ORDER.filter(k => !PAYS_COURTS.includes(k));
  const bouton = (k, nom) => `<button class="chip" type="button" data-pays-choix="${esc(k)}" aria-pressed="${k === pays}">${esc(nom)}</button>`;
  const prises = COUNTRY_ORDER.map(k => cat.prises[k] ? `<p class="essentiel__prise" data-prise="${esc(k)}"${k === pays ? '' : ' hidden'}><strong>Prises ${esc(versPays(k))} : type ${esc(cat.prises[k].types)}, ${esc(cat.prises[k].tension)}.</strong> ${esc(cat.prises[k].note)}</p>` : '').join('');
  return `<div class="essentiel" data-essentiel>
      <div class="essentiel__pays" role="group" aria-label="Votre pays de PVT">${bouton('', 'Tous les pays')}${PAYS_COURTS.map(k => bouton(k, COUNTRIES[k].name)).join('')}<span class="chip-select"><select data-pays-liste aria-label="Un autre pays"><option value="">Autre pays</option>${autres.map(k => `<option value="${esc(k)}"${k === pays ? ' selected' : ''}>${esc(COUNTRIES[k].name)}</option>`).join('')}</select></span></div>
      ${prises}
      <ul class="produits" role="list">${ordre.map(({ a }) => carte(a, cat, emplacement, { pour: pour[a.id], cache: !pour[a.id].includes(pays || 'tous') })).join('')}</ul>
    </div>`;
}
const LEGENDE = "Photos d'illustration : le modèle exact et le prix du jour sont affichés chez le marchand.";

function vitrineAccueil(cat) {
  return `<section class="section boutique-accueil" id="avant-de-partir" aria-labelledby="bagage-titre">
    <div class="wrap">
      <div class="boutique-accueil__tete"><h2 class="h-section" id="bagage-titre">L'essentiel pour partir <span data-vers>en PVT</span></h2><a class="btn" href="/boutique" data-vers-boutique>Voir toute la boutique</a></div>
      ${blocEssentiel(cat, '', 'accueil')}
      <p class="produits__note">${LEGENDE} ${esc(transparence(cat))}</p>
    </div>
  </section>`;
}

function comparatif(r, produits, cat) {
  return `<section class="contrats" id="${r.id}" data-bloc-assurance aria-labelledby="t-${r.id}">
      <div class="contrats__tete"><h2 class="contrats__titre" id="t-${r.id}">${esc(r.titre)}</h2>${r.guide ? `<a href="/blog/${esc(r.guide.slug)}">${esc(r.guide.texte)}</a>` : ''}</div>
      <ul class="contrats__liste" role="list">${produits.map(p => { const c = p.colonnes || {}; const affilie = lienDe(p, cat).affilie; return `<li class="contrat" id="${esc(p.slug)}">
        ${p.atout ? `<p class="contrat__atout">${esc(p.atout)}</p>` : ''}
        <h3 class="contrat__nom">${esc(p.marchand)}<span>${esc(p.nom)}</span></h3>
        <p class="contrat__prix">${esc(c.prix || 'Sur devis')}<span>${c.prix ? 'pour 12 mois' : ''}</span></p>
        <dl><div><dt>Frais médicaux</dt><dd>${esc(c.plafond || 'Voir le devis')}</dd></div><div><dt>PVT Canada</dt><dd>${esc(c.canada || 'Voir le devis')}</dd></div><div><dt>À noter</dt><dd>${esc(c.noter || p.accroche)}</dd></div></dl>
        ${blocOffre(p)}
        <div class="contrat__pied">${nouvelOnglet(p, cat, 'comparatif', `Voir le contrat<span class="visually-hidden"> ${esc(p.marchand)}</span> ${FLECHE}`)}${affilie ? '<span class="affilie">Lien affilié</span>' : ''}</div>
      </li>`; }).join('')}</ul>
      <p class="contrats__note">${esc(r.note)}</p>
    </section>`;
}

function renderBoutique(cat, host = 'pvt-explorer.fr', opts = {}) {
  const { siteHeader, siteFooter, headCommon, pageScripts, typoFr, ldJson, COUNTRIES } = require('./blog-render.js');
  const base = `https://${host}`, url = base + '/boutique';
  const pays = COUNTRIES[opts.pays] ? opts.pays : '';
  const tous = articles(cat);
  const rayons = cat.rayons.filter(r => tous.some(a => a.rayon.id === r.id));
  const rang = ['bagages', 'electricite', 'auberge', 'sante-froid', 'assurance', 'esim', 'argent', 'vols', 'logement', 'sur-place'];
  const visuels = rayons.slice().sort((a, b) => rang.indexOf(a.id) - rang.indexOf(b.id));
  const reste = trier(tous.filter(a => a.rayon.type === 'objet')).concat(tous.filter(a => a.rayon.type !== 'objet'));
  const ess = new Set(essentiels(cat, pays).map(a => a.id));
  const promo = tous.some(a => offreValable(a.offre));
  const assurance = cat.rayons.find(r => r.type === 'comparatif');
  const contrats = assurance ? cat.produits.filter(p => p.rayon === assurance.id) : [];
  const LIMITE = 8;
  let vus = 0;

  const titre = 'Boutique PVT : sac, adaptateur, assurance, eSIM | PVT Explorer';
  const desc = "Sac à dos, adaptateur, assurance, eSIM : l'essentiel à prévoir pour votre PVT, trié par pays, avec la raison de chaque choix.";
  const ld = [{
    '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': url + '#page', url, name: 'La boutique du PVT', inLanguage: 'fr-FR', description: desc, isPartOf: { '@id': 'https://pvt-explorer.fr/#website' },
    mainEntity: { '@type': 'ItemList', numberOfItems: tous.length, itemListElement: tous.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.rayon.type === 'objet' ? a.produits[0].nom : a.rayon.carte, url: url + '#' + a.id })) }
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: base + '/' }, { '@type': 'ListItem', position: 2, name: 'Boutique', item: url }]
  }];

  const corps = `<div class="wrap boutique" data-boutique>
    <header class="boutique__tete">
      <h1 class="display boutique__titre">La boutique du PVT</h1>
      <p>Ce qu'il faut prévoir avant de partir, et pourquoi. Vous achetez chez le marchand.</p>
    </header>
    <nav class="univers" aria-label="Rayons de la boutique"><ul role="list">
      <li><button type="button" data-filtre="" aria-pressed="true"><span class="univers__photo univers__photo--tout">Tout</span>L'essentiel</button></li>
      ${promo ? '<li><button type="button" data-filtre="promo" aria-pressed="false"><span class="univers__photo univers__photo--promo">%</span>Offres</button></li>' : ''}
      ${visuels.map(r => `<li><button type="button" data-filtre="${r.id}" aria-pressed="false"><span class="univers__photo">${image(r.image, true)}</span>${esc(r.nom)}</button></li>`).join('')}
    </ul></nav>
    <section data-bloc-essentiel aria-labelledby="t-essentiel">
      <h2 class="boutique__h2" id="t-essentiel">L'essentiel pour partir <span data-vers>${esc(versPays(pays))}</span></h2>
      ${blocEssentiel(cat, pays, 'boutique')}
    </section>
    ${assurance && contrats.length ? comparatif(assurance, contrats, cat) : ''}
    <section data-bloc-reste aria-labelledby="t-reste">
      <h2 class="boutique__h2" id="t-reste" data-titre-reste>Pour compléter le sac</h2>
      <ul class="produits" role="list">${reste.map(a => { const cache = ess.has(a.id) || a.rayon.type === 'comparatif' || !convient(a, pays); return carte(a, cat, 'boutique', { id: a.id === 'assurance' ? '' : a.id, cache: cache || ++vus > LIMITE }); }).join('')}</ul>
      <p class="boutique__plus"><button class="btn" type="button" data-voir-plus>Voir les autres produits</button></p>
      <noscript><style>.produit[hidden]{display:flex!important}.boutique__plus,.univers,.essentiel__pays{display:none}</style></noscript>
    </section>
    <p class="produits__note">${LEGENDE} ${esc(transparence(cat))} Choix faits sur les fiches des fabricants et l'usage en PVT, pas sur un essai personnel.</p>
    <div class="ask boutique__fin"><p class="ask__text"><strong>Un doute avant d'acheter ?</strong> Écrivez-moi votre pays et votre date de départ : je réponds par e-mail.</p><a class="btn" href="/#ecrire">Écrire à l'auteur</a></div>
  </div>`;

  return `<!doctype html>
<html lang="fr">
<head>
${headCommon({ title: titre, desc: esc(desc), url, robots: pays ? 'noindex,follow' : 'index,follow,max-image-preview:large' })}
<meta property="og:type" content="website">
<meta property="og:site_name" content="PVT Explorer">
<meta property="og:locale" content="fr_FR">
<meta property="og:url" content="${url}">
<meta property="og:title" content="La boutique du PVT">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://pvt-explorer.fr/images/og-pvt-explorer.jpg">
<meta name="twitter:card" content="summary_large_image">
${ld.map(o => `<script type="application/ld+json">${ldJson(o)}</script>`).join('\n')}
</head>
<body class="page-guides page-boutique">
${siteHeader('boutique')}
<main id="contenu">
  ${insecables(typoFr(corps))}
</main>
${siteFooter()}
${pageScripts('\n<script src="/js/boutique.js" defer></script>')}
</body>
</html>`;
}

// Encart d'article : la première règle de « encarts » qui correspond gagne.
function encartArticle(post, cat) {
  if (!cat || !post) return '';
  const pays = (post.countries || []);
  const un = pays.length === 1 && VERS[pays[0]] ? pays[0] : '';
  const regle = (cat.encarts || []).find(({ si }) => (!si.slug || si.slug === post.slug) && (!si.categorie || si.categorie === post.category) && (!si.pays || un === si.pays));
  if (!regle) return '';
  const lien = `/boutique${un ? '?pays=' + encodeURIComponent(un) : ''}`;
  const amazon = l => (cat.amazonTag && l.some(estAmazon) ? ' En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.' : '');
  const cadre = (titre, dedans, note) => insecables(`<aside class="encart" aria-labelledby="encart-titre"><p class="encart__titre" id="encart-titre">${esc(titre)}</p>${dedans}<p class="encart__pied"><a class="encart__tout" href="${lien}">Voir toute la boutique ${FLECHE}</a><span>${esc(note)}</span></p></aside>`);

  // Article sur l'assurance : les contrats eux-mêmes, prix en avant
  const contrats = (regle.produits || []).map(s => cat.produits.find(p => p.slug === s && p.rayon === 'assurance')).filter(Boolean);
  if (contrats.length > 1) {
    return cadre(regle.titre, `<ul class="encart__contrats" role="list">${contrats.map(p => `<li><div><strong>${esc(p.marchand)}</strong><span>${esc(p.accroche)}</span>${blocOffre(p)}</div><b>${esc((p.colonnes || {}).prix || '')}<small>12 mois</small></b><div>${nouvelOnglet(p, cat, 'article', `Voir le contrat ${FLECHE}`)}${mention(p, cat)}</div></li>`).join('')}</ul>`, 'Tarifs publics pour douze mois : seul le devis de l\'assureur compte.');
  }
  const tous = articles(cat);
  let liste = regle.essentiel ? essentiels(cat, un) : (regle.produits || []).map(id => tous.find(a => a.id === id)).filter(a => a && convient(a, un));
  // Dans un article, le sac et l'adaptateur d'abord : on les reconnaît d'un coup d'œil
  if (regle.essentiel) liste = liste.filter(a => a.rayon.type === 'objet').slice(0, 2).concat(liste.filter(a => a.rayon.type !== 'objet').slice(0, 1));
  liste = liste.slice(0, 3);
  if (!liste.length) return '';
  const titre = regle.titre || `L'essentiel pour partir ${versPays(un)}`;
  return cadre(titre, `<ul class="produits produits--article" role="list">${liste.map(a => carte(a, cat, 'article', { titre: 'p' })).join('')}</ul>`, "Photos d'illustration." + amazon(liste.flatMap(a => a.produits)));
}

// Anciennes adresses /go/insurance, /go/esim… et recherche Amazon : elles restent valables
const ANCIENS = { insurance: 'assurance', esim: 'esim', flights: 'vols', stay: 'logement', activities: 'sur-place' };
function cibleGo(slug, q, cat) {
  const p = cat.produits.find(x => x.slug === slug);
  if (p) return lienDe(p, cat).cible;
  if (slug === 'amazon') return `https://www.amazon.fr/s?k=${encodeURIComponent(String(q || '').slice(0, 180))}${cat.amazonTag ? '&tag=' + cat.amazonTag : ''}`;
  const env = { insurance: 'INSURANCE', esim: 'ESIM', flights: 'FLIGHTS', stay: 'STAYS', activities: 'ACTIVITIES', car: 'CAR' }[slug];
  const u = env && urlSure(process.env[`PARTNER_${env}_URL`]);
  if (u) return u;
  if (ANCIENS[slug]) return '/boutique#' + ANCIENS[slug];
  return slug === 'car' ? 'https://www.kayak.fr/location-voiture' : null;
}

// Ce que l'admin envoie est vérifié avant d'être enregistré
function nettoyerReglages(b, base) {
  const t = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
  const rayons = new Set(base.rayons.map(r => r.id));
  const connus = new Set(base.produits.map(p => p.slug));
  const produits = [];
  for (const p of (Array.isArray(b.produits) ? b.produits : []).slice(0, 200)) {
    const slug = slugSur(p.slug || p.nom);
    if (!slug || connus.has(slug)) throw new Error(`Un produit porte déjà le nom « ${t(p.nom, 80)} » : changez-le.`);
    if (!t(p.nom, 80) || !rayons.has(p.rayon)) throw new Error('Chaque produit ajouté a besoin d’un nom et d’un rayon.');
    if (p.url && !urlSure(p.url)) throw new Error(`« ${t(p.nom, 80)} » : l’adresse doit commencer par https://`);
    connus.add(slug);
    produits.push({ slug, nom: t(p.nom, 80), rayon: p.rayon, modele: t(p.modele, 120), marchand: t(p.marchand, 60) || 'Amazon', accroche: t(p.accroche, 220), faits: (p.faits || []).map(f => t(f, 120)).filter(Boolean).slice(0, 4), url: urlSure(p.url), recherche: t(p.recherche, 160), image: /^(https:\/\/|\/images\/)[^\s"<>]+$/.test(p.image || '') ? p.image : '', pays: [] });
  }
  const liens = {};
  for (const [slug, l] of Object.entries(b.liens || {})) {
    if (!connus.has(slug) || !l) continue;
    if (l.lienAffilie && !urlSure(l.lienAffilie)) throw new Error('Le lien affilié doit commencer par https://');
    if (l.asin && !/^[A-Z0-9]{10}$/.test(l.asin)) throw new Error('La référence Amazon (ASIN) compte 10 lettres majuscules ou chiffres.');
    const o = l.offre || {};
    if (o.fin && !/^\d{4}-\d{2}-\d{2}$/.test(o.fin)) throw new Error('La date de fin d’offre est invalide.');
    const offre = o.avantage || o.code ? { avantage: t(o.avantage, 80), code: t(o.code, 40), conditions: t(o.conditions, 160), fin: o.fin || '' } : null;
    const x = {};
    if (l.lienAffilie) x.lienAffilie = l.lienAffilie;
    if (l.asin) x.asin = l.asin;
    if (offre) x.offre = offre;
    if (l.masque) x.masque = true;
    if (Object.keys(x).length) liens[slug] = x;
  }
  if (b.amazonTag && !tagSur(b.amazonTag)) throw new Error('L’identifiant Amazon Partenaires ressemble à « monsite-21 ».');
  return { amazonTag: tagSur(b.amazonTag), liens, produits };
}

module.exports = { catalogueDeBase, fusionner, lienDe, offreValable, renderBoutique, vitrineAccueil, encartArticle, cibleGo, nettoyerReglages, insecables };
