// Boutique : pays et rayons changent la sélection sans recharger la page (accueil et /boutique).
(function () {
  'use strict';
  var VERS = { australie: 'en Australie', canada: 'au Canada', 'nouvelle-zélande': 'en Nouvelle-Zélande', japon: 'au Japon', 'corée-du-sud': 'en Corée du Sud', 'hong-kong': 'à Hong Kong', 'taïwan': 'à Taïwan', argentine: 'en Argentine', 'brésil': 'au Brésil', chili: 'au Chili', colombie: 'en Colombie', 'équateur': 'en Équateur', mexique: 'au Mexique', 'pérou': 'au Pérou', uruguay: 'en Uruguay' };
  var ess = document.querySelector('[data-essentiel]');
  if (!ess) return;
  var page = document.querySelector('[data-boutique]');
  var select = ess.querySelector('[data-pays-liste]');
  var LIMITE = window.matchMedia('(max-width:700px)').matches ? 4 : 8, filtre = '', tout = false;
  var actif = ess.querySelector('[data-pays-choix][aria-pressed=true]');
  var pays = (actif && actif.getAttribute('data-pays-choix')) || select.value || '';

  function tous(sel, racine) { return Array.prototype.slice.call((racine || document).querySelectorAll(sel)); }
  function mots(el, nom) { return (el.getAttribute(nom) || '').split(' ').filter(Boolean); }
  function convient(el) {
    var p = mots(el, 'data-pays');
    return !pays || ((!p.length || p.indexOf(pays) !== -1) && mots(el, 'data-sauf').indexOf(pays) === -1);
  }
  function evenement(nom, d) { if (window.pvtEvent) window.pvtEvent(nom, d); }

  function afficher() {
    var retenus = {};
    tous('.produit', ess).forEach(function (el) {
      el.hidden = mots(el, 'data-pour').indexOf(pays || 'tous') === -1;
      if (!el.hidden) retenus[el.getAttribute('data-article')] = true;
    });
    tous('[data-pays-choix]', ess).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pays-choix') === pays)); });
    var dansListe = tous('option', select).some(function (o) { return o.value && o.value === pays; });
    select.value = dansListe ? pays : '';
    select.parentNode.classList.toggle('est-choisi', dansListe);
    tous('[data-prise]', ess).forEach(function (x) { x.hidden = x.getAttribute('data-prise') !== pays; });
    tous('[data-vers]').forEach(function (x) { x.textContent = VERS[pays] || 'en PVT'; });
    tous('[data-vers-boutique]').forEach(function (a) { a.href = '/boutique' + (pays ? '?pays=' + encodeURIComponent(pays) : ''); });
    if (!page) return;

    var bloc = page.querySelector('[data-bloc-reste]'), assurance = page.querySelector('[data-bloc-assurance]'), n = 0, restants = 0;
    tous('.produit', bloc).forEach(function (el) {
      var r = el.getAttribute('data-rayon'), ok;
      if (filtre === 'promo') ok = el.hasAttribute('data-promo');
      else if (filtre) ok = r === filtre && r !== 'assurance' && convient(el);
      else ok = r !== 'assurance' && !retenus[el.getAttribute('data-article')] && convient(el);
      if (ok) { n++; if (!filtre && !tout && n > LIMITE) { ok = false; restants++; } }
      el.hidden = !ok;
    });
    page.querySelector('[data-bloc-essentiel]').hidden = !!filtre;
    if (assurance) assurance.hidden = !!filtre && filtre !== 'assurance';
    bloc.hidden = !n;
    bloc.querySelector('.produits').classList.toggle('est-seul', n === 1);
    var bouton = page.querySelector('[data-filtre="' + filtre + '"]');
    bloc.querySelector('[data-titre-reste]').textContent = filtre && bouton ? bouton.textContent.replace('%', '').trim() : 'Pour compléter le sac';
    var plus = page.querySelector('[data-voir-plus]');
    plus.parentNode.hidden = !restants;
    plus.textContent = 'Voir les ' + restants + ' autres';
    tous('[data-filtre]', page).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filtre') === filtre)); });
  }
  function choisirPays(v) {
    pays = v;
    afficher();
    if (page) history.replaceState(null, '', location.pathname + (pays ? '?pays=' + encodeURIComponent(pays) : '') + location.hash);
    evenement('boutique_pays', { pays: pays || 'tous' });
  }
  ess.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pays-choix]');
    if (b) choisirPays(b.getAttribute('data-pays-choix'));
  });
  select.addEventListener('change', function () { choisirPays(select.value); });
  if (page) {
    page.addEventListener('click', function (e) {
      var f = e.target.closest('[data-filtre]');
      if (f) {
        filtre = f.getAttribute('data-filtre'); tout = false; afficher();
        history.replaceState(null, '', location.pathname + location.search + (filtre ? '#' + filtre : ''));
        evenement('boutique_rayon', { rayon: filtre || 'essentiel' });
      }
      if (e.target.closest('[data-voir-plus]')) {
        var avant = tous('[data-bloc-reste] .produit:not([hidden])', page).length;
        tout = true; afficher();
        var suivant = tous('[data-bloc-reste] .produit:not([hidden])', page)[avant];
        if (suivant) { var l = suivant.querySelector('.acheter'); if (l) l.focus({ preventScroll: true }); }
      }
    });
    var viser = function (el) {
      var aller = function () { el.scrollIntoView({ block: 'center', behavior: 'instant' }); };
      aller();
      // À l'arrivée, le navigateur replace la page après le script : on y retourne une fois tout chargé
      if (document.readyState !== 'complete') window.addEventListener('load', function () { setTimeout(aller, 60); }, { once: true });
    };
    // Un lien vers un rayon l'ouvre ; un lien vers un produit ouvre son rayon et s'y arrête
    var ancre = function () {
      var id = '';
      try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
      if (!id) return;
      if (page.querySelector('[data-filtre="' + id + '"]')) { filtre = id; afficher(); window.scrollTo(0, 0); return; }
      var el = document.getElementById(id);
      if (el && el.classList.contains('contrat')) { filtre = 'assurance'; afficher(); viser(el); return; }
      if (!el || !el.classList.contains('produit')) return;
      if (!convient(el)) pays = '';
      filtre = el.getAttribute('data-rayon'); afficher(); viser(el);
    };
    window.addEventListener('hashchange', ancre);
    afficher();
    ancre();
  }
})();
