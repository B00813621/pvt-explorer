// Boutique : tri par pays sans recharger, liste gardée dans ce navigateur, copie des codes promo.
(function () {
  'use strict';
  var articles = Array.prototype.slice.call(document.querySelectorAll('[data-article]'));
  var blocs = Array.prototype.slice.call(document.querySelectorAll('[data-rayon-bloc]'));
  var choix = document.querySelector('[data-choix-pays]');
  var voir = document.querySelector('[data-voir-liste]');
  var compte = document.querySelector('[data-compte]');
  var vide = document.querySelector('[data-liste-vide]');
  var CLE = 'pvt-boutique-liste', seulement = false, liste = [];
  try { liste = JSON.parse(localStorage.getItem(CLE) || '[]'); } catch (e) {}
  if (!Array.isArray(liste)) liste = [];
  liste = liste.filter(function (s) { return articles.some(function (a) { return a.getAttribute('data-article') === s; }); });

  function a(el, nom) { return (el.getAttribute(nom) || '').split(' ').filter(Boolean); }
  function afficher() {
    var pays = choix ? choix.value : '';
    articles.forEach(function (el) {
      var p = a(el, 'data-pays'), sauf = a(el, 'data-sauf');
      var ok = !pays || ((!p.length || p.indexOf(pays) !== -1) && sauf.indexOf(pays) === -1);
      // « Ma liste » montre tout ce que vous avez gardé, même hors du pays choisi
      el.hidden = seulement ? liste.indexOf(el.getAttribute('data-article')) === -1 : !ok;
    });
    blocs.forEach(function (b) { b.hidden = !b.querySelector('[data-article]:not([hidden])'); });
    document.querySelectorAll('.rayons a[href^="#"]').forEach(function (l) {
      var c = document.getElementById(l.hash.slice(1));
      l.parentNode.hidden = seulement || !c || c.hidden;
    });
    document.querySelectorAll('[data-prise]').forEach(function (x) { x.hidden = x.getAttribute('data-prise') !== pays; });
    var sac = document.querySelector('.boutique__sac');
    if (sac) sac.hidden = seulement;
    var offres = document.getElementById('offres');
    if (offres) offres.hidden = seulement;
    document.querySelectorAll('[data-garder]').forEach(function (b) { b.setAttribute('aria-pressed', String(liste.indexOf(b.getAttribute('data-garder')) !== -1)); });
    if (compte) compte.textContent = liste.length;
    if (voir) voir.setAttribute('aria-pressed', String(seulement));
    if (vide) vide.hidden = !(seulement && !liste.length);
  }

  if (choix) choix.addEventListener('change', function () {
    seulement = false;
    afficher();
    history.replaceState(null, '', location.pathname + (choix.value ? '?pays=' + encodeURIComponent(choix.value) : ''));
    if (window.pvtEvent) window.pvtEvent('boutique_pays', { pays: choix.value || 'tous' });
  });
  if (voir) voir.addEventListener('click', function () { seulement = !seulement; afficher(); });

  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-garder]');
    if (!g) return;
    var s = g.getAttribute('data-garder'), i = liste.indexOf(s);
    if (i === -1) liste.push(s); else liste.splice(i, 1);
    try { localStorage.setItem(CLE, JSON.stringify(liste)); } catch (err) {}
    if (i === -1 && window.pvtEvent) window.pvtEvent('boutique_liste', { produit: s });
    afficher();
    if (window.PVT) window.PVT.toast(i === -1 ? 'Ajouté à votre liste.' : 'Retiré de votre liste.');
  });

  // Une ancre vers un produit masqué par le pays choisi le fait réapparaître
  function ancre() {
    var c = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!c || !c.closest('.boutique')) return;
    if (c.hidden || seulement) { seulement = false; if (choix) choix.value = ''; afficher(); c.scrollIntoView(); }
  }
  window.addEventListener('hashchange', ancre);
  afficher();
  ancre();
})();
