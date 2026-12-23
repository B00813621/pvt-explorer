'use strict';
// Boutique : catalogue de produits et de services partenaires.
// - api/boutique-catalogue.json : la base, versionnée avec le code ;
// - data/boutique.json (stockage de l'admin) : liens affiliés, offres et produits ajoutés, prioritaires.
// Tout le site passe par lienDe() : coller un lien affilié à un seul endroit le met en place partout,
// avec la mention « lien affilié » et rel="sponsored".
const fs = require('node:fs');
const path = require('node:path');

const FLECHE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const COCHE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="plus" d="M8 3.5v9M3.5 8h9"/><path class="ok" d="m3.5 8.5 3 3 6-7"/></svg>';
const NOUVEL_ONGLET = '<span class="visually-hidden"> (nouvel onglet)</span>';

// Dessins au trait hachurés, dans la main de l'accueil. .w = zone hachurée.
const DESSINS = {
  assurance: '<path class="w" d="M48 12 76 22v22c0 18-12 32-28 40-16-8-28-22-28-40V22Z"/><path d="M48 34v24M36 46h24"/>',
  argent: '<rect class="w" x="14" y="28" width="68" height="44" rx="6"/><path d="M14 42h68M24 58h16"/><path d="M62 54h10M62 60h10"/>',
  esim: '<path class="w" d="M30 14h28l12 12v56H30Z"/><rect x="38" y="42" width="24" height="26" rx="3"/><path d="M38 51h24M38 59h24M50 42v26"/>',
  vols: '<path class="w" d="M48 10c4 0 6 6 6 12v16l28 16v8l-28-10v18l10 8v6l-16-5-16 5v-6l10-8V52L14 62v-8l28-16V22c0-6 2-12 6-12Z"/>',
  logement: '<path d="M14 74V34M82 74V56"/><rect class="w" x="14" y="50" width="68" height="12" rx="2"/><rect x="20" y="40" width="20" height="10" rx="5"/><path d="M14 66h68"/>',
  'sur-place': '<path class="w" d="M48 14c14 0 24 10 24 24 0 17-24 44-24 44S24 55 24 38c0-14 10-24 24-24Z"/><circle cx="48" cy="38" r="9"/>',
  sac: '<path class="w" d="M28 34c0-12 8-18 20-18s20 6 20 18v44c0 4-2 6-6 6H34c-4 0-6-2-6-6Z"/><path d="M28 42c8 6 32 6 40 0"/><rect x="36" y="56" width="24" height="18" rx="3"/><path d="M42 16c0-6 12-6 12 0M36 62h24"/>',
  sac55: '<path class="w" d="M18 32c0-12 7-18 18-18s18 6 18 18v46c0 4-2 6-6 6H24c-4 0-6-2-6-6Z"/><path d="M18 42c8 5 28 5 36 0M30 14c0-6 12-6 12 0"/><path d="M60 52c0-7 4-10 10-10s10 3 10 10v26c0 4-2 6-5 6H65c-3 0-5-2-5-6Z"/><path d="M65 64h10v10H65Z"/>',
  pochettes: '<rect class="w" x="16" y="48" width="64" height="30" rx="5"/><rect x="24" y="24" width="48" height="24" rx="5"/><path d="M16 57h64M72 57v6M24 32h48M64 32v5"/>',
  pese: '<rect class="w" x="30" y="16" width="36" height="28" rx="9"/><rect x="38" y="24" width="20" height="9" rx="2"/><path d="M48 44v10c0 5 7 5 7 0"/><path d="M36 62h24l4 20H32Z"/><path d="M42 62v-4h12v4"/>',
  cadenas: '<path d="M34 46V34c0-10 6-16 14-16s14 6 14 16v12"/><rect class="w" x="26" y="46" width="44" height="34" rx="5"/><path d="M36 58v10M44 58v10M52 58v10M60 58v10"/>',
  documents: '<rect class="w" x="22" y="14" width="44" height="60" rx="5"/><circle cx="44" cy="38" r="10"/><path d="M34 38h20M44 28v20M34 60h20"/><path d="M66 24h8v58H32v-8"/>',
  adaptateur: '<rect class="w" x="28" y="34" width="40" height="36" rx="6"/><path d="M40 34V20M56 34V20M48 70v8c0 6 8 8 12 6"/><circle cx="40" cy="52" r="3"/><circle cx="56" cy="52" r="3"/>',
  priseI: '<rect class="w" x="18" y="18" width="60" height="60" rx="14"/><path d="m34 36 8 12M62 36l-8 12M48 56v12" stroke-width="5"/>',
  priseAB: '<rect class="w" x="18" y="18" width="60" height="60" rx="14"/><path d="M38 34v14M58 34v14" stroke-width="5"/><path d="M43 66v-4a5 5 0 0 1 10 0v4Z"/>',
  batterie: '<rect class="w" x="22" y="30" width="48" height="40" rx="7"/><path d="M48 38 38 52h10l-4 10 12-16H46l2-8Z"/><path d="M70 44v12M74 50h8c4 0 6 4 6 8v10"/>',
  multiprise: '<rect class="w" x="10" y="36" width="66" height="28" rx="8"/><circle cx="24" cy="50" r="7"/><circle cx="43" cy="50" r="7"/><circle cx="62" cy="50" r="7"/><path d="M76 50h6c5 0 6 5 6 9v15"/>',
  frontale: '<path d="M14 46c4-20 18-28 34-28s30 8 34 28"/><path d="M18 54c4-16 16-22 30-22s26 6 30 22"/><rect class="w" x="32" y="42" width="32" height="26" rx="7"/><circle cx="48" cy="55" r="7"/><path d="M48 74v8M34 73l-4 7M62 73l4 7"/>',
  bouchons: '<circle cx="32" cy="34" r="14"/><path class="w" d="M26 47h12l3 22c0 6-4 10-9 10s-9-4-9-10Z"/><circle cx="64" cy="34" r="14"/><path class="w" d="M58 47h12l3 22c0 6-4 10-9 10s-9-4-9-10Z"/>',
  serviette: '<path class="w" d="M16 34h48c9 0 14 8 14 16s-5 16-14 16H16Z"/><circle cx="64" cy="50" r="7"/><path d="M28 34v32M36 34v32M16 74h40"/>',
  drap: '<path class="w" d="M30 22h36c5 0 8 3 8 8v46c0 5-3 8-8 8H30c-5 0-8-3-8-8V30c0-5 3-8 8-8Z"/><path d="M22 42c12 7 40 7 52 0"/><rect x="34" y="12" width="28" height="18" rx="6"/>',
  trousse: '<rect class="w" x="16" y="34" width="64" height="44" rx="6"/><path d="M38 34v-6c0-4 20-4 20 0v6M48 44v24M36 56h24"/>',
  gourde: '<path class="w" d="M34 32h28c4 4 6 9 6 15v29c0 5-3 8-8 8H36c-5 0-8-3-8-8V47c0-6 2-11 6-15Z"/><rect x="36" y="20" width="24" height="12" rx="3"/><path d="M48 20v-8h10M48 44c-6 8-8 11-8 15a8 8 0 0 0 16 0c0-4-2-7-8-15Z"/>',
  thermique: '<path class="w" d="M36 16 18 26l-6 46 12 2 6-30v40h36V44l6 30 12-2-6-46-18-10c-4 8-20 8-24 0Z"/><path d="M30 76h36"/>',
  chaussettes: '<path class="w" d="M38 12h24v34L46 72c-5 8-14 12-21 8s-8-12-3-19l16-20Z"/><path d="M38 22h24M22 62c6 0 14 6 15 16M62 46c-8 0-14-3-18-9"/>',
  crampons: '<path class="w" d="M30 14c12-4 26 0 28 14 1 10-4 16-4 26 0 14 2 30-12 30S28 70 29 56c0-10-9-14-9-26 0-8 4-14 10-16Z"/><path d="M24 32l30-6M26 46h28M31 64l24 2M36 76v8M48 76v8"/><path d="M70 22v52M64 28l6-6 6 6"/>'
};

const DEFS = '<svg class="visually-hidden" aria-hidden="true" focusable="false"><defs><pattern id="hachure" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V4" stroke="#055a56" stroke-width="1.3" stroke-opacity=".72"/></pattern><pattern id="hachure-or" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0V4" stroke="#e3c886" stroke-width="1.1" stroke-opacity=".6"/></pattern></defs></svg>';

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
function blocOffre(p) {
  const o = offreValable(p.offre);
  if (!o) return '';
  const detail = [o.conditions, o.fin ? `Jusqu'au ${dateFr(o.fin)}` : ''].filter(Boolean).join(' · ');
  return `<div class="offre"><p class="offre__avantage">${esc(o.avantage || 'Code promo')}</p>${o.code ? `<button class="offre__code data" type="button" data-copier="${esc(o.code)}" aria-label="Copier le code ${esc(o.code)}">${esc(o.code)}<span>Copier</span></button>` : ''}${detail ? `<p class="offre__detail">${esc(detail)}</p>` : ''}</div>`;
}
function dessin(cle, cls = 'trait') {
  return `<svg class="${cls}" viewBox="0 0 96 96" aria-hidden="true" focusable="false">${DESSINS[cle] || DESSINS.sac}</svg>`;
}
function libelle(p) { return `Voir ${p.rayon === 'assurance' ? 'le contrat' : estAmazon(p) || p.marchand === 'Amazon' ? 'sur Amazon' : 'chez ' + p.marchand}`; }

// Les offres en cours passent devant, sans toucher au reste de l'ordre
function trier(liste) {
  return liste.map((p, i) => [p, i]).sort((a, b) => (!!offreValable(b[0].offre) - !!offreValable(a[0].offre)) || a[1] - b[1]).map(x => x[0]);
}
function convient(p, pays) {
  if (!pays) return true;
  return (!(p.pays || []).length || p.pays.includes(pays)) && !(p.sauf || []).includes(pays);
}
function donnees(p, pays) {
  return `data-article="${esc(p.slug)}" data-pays="${esc((p.pays || []).join(' '))}" data-sauf="${esc((p.sauf || []).join(' '))}"${convient(p, pays) ? '' : ' hidden'}`;
}
function boutonListe(p) {
  return `<button class="garder" type="button" aria-pressed="false" data-garder="${esc(p.slug)}">${COCHE}<span class="garder__mot">Ma liste</span><span class="visually-hidden"> : ${esc(p.nom)}</span></button>`;
}

function carteObjet(p, cat, pays) {
  return `<li class="article-b" id="${esc(p.slug)}" ${donnees(p, pays)}>
        <div class="article-b__tete"><span class="medaillon">${dessin(p.dessin)}</span><div><h3 class="article-b__nom">${esc(p.nom)}</h3>${p.modele ? `<p class="article-b__modele">${esc(p.modele)}</p>` : ''}</div></div>
        <p class="article-b__accroche">${esc(p.accroche)}</p>
        ${(p.faits || []).length ? `<ul class="faits">${p.faits.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
        ${blocOffre(p)}
        <div class="article-b__pied"><a class="acheter" ${attributs(p, cat, 'boutique')}>${esc(libelle(p))} ${FLECHE}${NOUVEL_ONGLET}</a>${boutonListe(p)}${mention(p, cat)}</div>
      </li>`;
}
function panneauService(r, produits, cat, pays) {
  return `<section class="guichet" id="${r.id}" data-rayon-bloc="${r.id}" aria-labelledby="t-${r.id}"${produits.some(p => convient(p, pays)) ? '' : ' hidden'}>
        <header class="guichet__tete">${dessin(r.id, 'trait trait--or')}<div><h2 class="guichet__titre" id="t-${r.id}">${esc(r.titre)}</h2><p>${esc(r.intro)}</p></div></header>
        <ul class="guichet__liste" role="list">${produits.map(p => `<li class="prestataire" id="${esc(p.slug)}" ${donnees(p, pays)}>
          <div class="prestataire__texte"><h3>${esc(p.nom)}</h3><p>${esc(p.accroche)}</p>${(p.faits || []).length ? `<ul class="faits">${p.faits.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}${blocOffre(p)}</div>
          <div class="prestataire__pied"><a class="acheter" ${attributs(p, cat, 'boutique')}>Voir le site<span class="visually-hidden"> de ${esc(p.nom)}</span> ${FLECHE}${NOUVEL_ONGLET}</a>${boutonListe(p)}${mention(p, cat)}</div>
        </li>`).join('')}</ul>
      </section>`;
}
function comparatif(r, produits, cat, pays) {
  const cellule = (nom, v) => `<td data-col="${nom}">${esc(v || 'Voir le devis')}</td>`;
  return `<section class="contrats" id="${r.id}" data-rayon-bloc="${r.id}" aria-labelledby="t-${r.id}"${produits.some(p => convient(p, pays)) ? '' : ' hidden'}>
      <header class="contrats__tete">${dessin(r.id, 'trait trait--or')}<div><h2 class="contrats__titre" id="t-${r.id}">${esc(r.titre)}</h2><p>${esc(r.intro)}</p></div></header>
      <table class="contrats__table"><thead><tr><th scope="col">Contrat</th><th scope="col">Prix pour 12 mois</th><th scope="col">Frais médicaux</th><th scope="col">Canada</th><th scope="col">À noter</th><th scope="col"><span class="visually-hidden">Lien</span></th></tr></thead>
      <tbody>${produits.map(p => { const c = p.colonnes || {}; return `<tr id="${esc(p.slug)}" ${donnees(p, pays)}><th scope="row"><span class="contrats__assureur">${esc(p.marchand)}</span>${esc(p.nom)}${blocOffre(p)}</th><td class="contrats__prix" data-col="Prix pour 12 mois">${esc(c.prix || 'Sur devis')}</td>${cellule('Frais médicaux', c.plafond)}${cellule('Canada', c.canada)}${cellule('À noter', c.noter || p.accroche)}<td class="contrats__lien"><a class="acheter acheter--or" ${attributs(p, cat, 'boutique')}>Voir le contrat<span class="visually-hidden"> ${esc(p.marchand)}</span> ${FLECHE}${NOUVEL_ONGLET}</a>${boutonListe(p)}${mention(p, cat)}</td></tr>`; }).join('')}</tbody></table>
      <p class="contrats__note">${esc(r.note)}${r.guide ? ` <a href="/blog/${esc(r.guide.slug)}">${esc(r.guide.texte)}</a>` : ''}</p>
    </section>`;
}

function renderBoutique(cat, host = 'pvt-explorer.fr', opts = {}) {
  const { siteHeader, siteFooter, headCommon, pageScripts, typoFr, ldJson, COUNTRIES, COUNTRY_ORDER } = require('./blog-render.js');
  const base = `https://${host}`, url = base + '/boutique';
  const pays = COUNTRIES[opts.pays] ? opts.pays : '';
  // Le comparatif d'assurances reste rangé par prix : une offre ne doit pas y acheter la première place
  const de = id => { const l = cat.produits.filter(p => p.rayon === id); return cat.rayons.find(r => r.id === id)?.type === 'comparatif' ? l : trier(l); };
  const rayons = cat.rayons.map(r => ({ ...r, produits: de(r.id) })).filter(r => r.produits.length);
  const type = t => rayons.filter(r => r.type === t);
  const offres = cat.produits.filter(p => offreValable(p.offre));
  const objets = type('objet');

  const prise = k => {
    const x = cat.prises[k];
    return x ? `<div class="prise" data-prise="${esc(k)}"${k === pays ? '' : ' hidden'}><dl><div><dt class="label">Destination</dt><dd>${esc(COUNTRIES[k].name)}</dd></div><div><dt class="label">Prises</dt><dd>${esc(x.types)}</dd></div><div><dt class="label">Tension</dt><dd>${esc(x.tension)}</dd></div></dl><p>${esc(x.note)}</p></div>` : '';
  };
  const titre = 'Boutique PVT : assurance, eSIM et équipement | PVT Explorer';
  const desc = "Assurances comparées, eSIM, banque, vols et équipement : ma sélection pour préparer votre PVT, avec les bons adaptateurs pour votre pays.";
  const ld = [{
    '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': url + '#page', url, name: 'La boutique du départ', inLanguage: 'fr-FR', description: desc, isPartOf: { '@id': 'https://pvt-explorer.fr/#website' },
    mainEntity: { '@type': 'ItemList', numberOfItems: cat.produits.length, itemListElement: cat.produits.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.nom, url: url + '#' + p.slug })) }
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: base + '/' }, { '@type': 'ListItem', position: 2, name: 'Boutique', item: url }]
  }];

  const corps = `<div class="wrap boutique">
    <div class="boutique__haut"><header class="index__head">
      <nav class="crumbs" aria-label="Fil d'Ariane"><ol><li><a href="/">Accueil</a></li><li aria-current="page">Boutique</li></ol></nav>
      <h1 class="display index__title">La boutique du départ</h1>
      <p class="lead">Assurance, eSIM, banque, sac : ce qu'il faut régler avant de partir en PVT, au même endroit. Choisissez votre pays, je retire ce qui ne vous servira pas.</p>
      <p class="boutique__clair">${esc(transparence(cat))}</p>
    </header>
    <form class="depart-b" action="/boutique" method="get">
      <label class="depart-b__champ"><span class="label">Je pars en PVT</span><select name="pays" data-choix-pays><option value="">Je ne sais pas encore</option>${COUNTRY_ORDER.map(k => `<option value="${esc(k)}"${k === pays ? ' selected' : ''}>${esc(COUNTRIES[k].name)}</option>`).join('')}</select></label>
      <noscript><button class="btn" type="submit">Trier</button></noscript>
      <div class="depart-b__prise" aria-live="polite"><p data-prise=""${pays ? ' hidden' : ''}>Votre pays décide de la prise, de la tension et des vêtements à emporter.</p>${COUNTRY_ORDER.map(prise).join('')}</div>
    </form></div>
    <nav class="rayons" aria-label="Rayons de la boutique"><ul role="list">${offres.length ? '<li><a class="chip chip--offre" href="#offres">Offres en cours</a></li>' : ''}${rayons.map(r => `<li><a class="chip" href="#${r.id}">${esc(r.nom)}</a></li>`).join('')}<li class="rayons__liste"><button class="chip" type="button" data-voir-liste aria-pressed="false">Ma liste <span class="data" data-compte>0</span></button></li></ul></nav>
    <p class="boutique__vide" data-liste-vide hidden>Votre liste est vide. Touchez « Ma liste » sous un produit pour le retrouver ici, même en revenant plus tard sur ce navigateur.</p>
    ${offres.length ? `<section class="offres" id="offres" aria-labelledby="t-offres"><h2 class="shelf__title" id="t-offres">Offres en cours</h2><ul class="offres__liste" role="list">${offres.map(p => `<li>${blocOffre(p)}<p><strong>${esc(p.nom)}</strong>${p.marchand !== p.nom ? ` · ${esc(p.marchand)}` : ''}</p><a class="acheter" ${attributs(p, cat, 'offres')}>${esc(libelle(p))} ${FLECHE}${NOUVEL_ONGLET}</a>${mention(p, cat)}</li>`).join('')}</ul></section>` : ''}
    ${type('comparatif').map(r => comparatif(r, r.produits, cat, pays)).join('')}
    <div class="guichets">${type('service').map(r => panneauService(r, r.produits, cat, pays)).join('')}</div>
    ${objets.length ? `<div class="boutique__sac"><h2 class="h-section">Dans le sac</h2><p>Choix faits sur les fiches des fabricants et l'usage en PVT, pas sur un essai personnel. Le prix du jour s'affiche chez le marchand.</p></div>` : ''}
    ${objets.map(r => `<section class="shelf" id="${r.id}" data-rayon-bloc="${r.id}" aria-labelledby="t-${r.id}"${r.produits.some(p => convient(p, pays)) ? '' : ' hidden'}><h2 class="shelf__title" id="t-${r.id}">${esc(r.titre)}</h2><ul class="articles-b" role="list">${r.produits.map(p => carteObjet(p, cat, pays)).join('')}</ul></section>`).join('')}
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
<meta property="og:title" content="La boutique du départ en PVT">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://pvt-explorer.fr/images/og-pvt-explorer.jpg">
<meta name="twitter:card" content="summary_large_image">
${ld.map(o => `<script type="application/ld+json">${ldJson(o)}</script>`).join('\n')}
</head>
<body class="page-guides page-boutique">
${DEFS}
${siteHeader('boutique')}
<main id="contenu">
  <div class="page-edge" aria-hidden="true"></div>
  ${insecables(typoFr(corps))}
</main>
${siteFooter()}
${pageScripts('\n<script src="/js/boutique.js" defer></script>')}
</body>
</html>`;
}

// Encart d'article : la première règle de « encarts » qui correspond gagne. Trois produits au plus.
function encartArticle(post, cat) {
  if (!cat || !post) return '';
  const pays = (post.countries || []);
  const regle = (cat.encarts || []).find(({ si }) => (!si.slug || si.slug === post.slug) && (!si.categorie || si.categorie === post.category) && (!si.pays || (pays.length === 1 && pays[0] === si.pays)));
  if (!regle) return '';
  const produits = trier(regle.produits.map(s => cat.produits.find(p => p.slug === s)).filter(Boolean)).slice(0, 3);
  if (!produits.length) return '';
  const un = pays.length === 1 ? pays[0] : '';
  return insecables(`${DEFS}<aside class="encart" aria-labelledby="encart-titre"><p class="encart__titre" id="encart-titre">${esc(regle.titre)}</p><ul role="list">${produits.map(p => `<li>${dessin(p.dessin || p.rayon)}<div class="encart__texte"><strong>${esc(p.rayon === 'assurance' ? p.marchand + ' ' + p.nom : p.nom)}</strong><span>${esc(p.accroche)}</span>${blocOffre(p)}</div><div class="encart__lien"><a class="acheter" ${attributs(p, cat, 'article')}>${esc(p.rayon === 'assurance' ? 'Voir le contrat' : estAmazon(p) ? 'Voir sur Amazon' : 'Voir le site')}<span class="visually-hidden"> : ${esc(p.nom)}</span> ${FLECHE}${NOUVEL_ONGLET}</a>${mention(p, cat)}</div></li>`).join('')}</ul><p class="encart__pied"><a href="/boutique${un ? '?pays=' + encodeURIComponent(un) : ''}">Voir toute la boutique</a>${cat.amazonTag && produits.some(estAmazon) ? '<span>En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.</span>' : ''}</p></aside>`);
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
    produits.push({ slug, nom: t(p.nom, 80), rayon: p.rayon, modele: t(p.modele, 120), marchand: t(p.marchand, 60) || 'Amazon', accroche: t(p.accroche, 220), faits: (p.faits || []).map(f => t(f, 120)).filter(Boolean).slice(0, 4), url: urlSure(p.url), recherche: t(p.recherche, 160), dessin: DESSINS[p.dessin] ? p.dessin : (DESSINS[p.rayon] ? p.rayon : 'sac'), pays: [] });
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

module.exports = { catalogueDeBase, fusionner, lienDe, offreValable, attributs, renderBoutique, encartArticle, cibleGo, nettoyerReglages, transparence, dessin, esc, DEFS, FLECHE };
