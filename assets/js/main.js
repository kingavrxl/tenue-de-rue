/* ============================================================
   main.js — comportements globaux (toutes les pages)
   + namespace window.TDR : helpers partagés catalogue/article
   ============================================================ */
'use strict';

/* ---------- Helpers partagés ---------- */
window.TDR = (function () {
  const fcfa = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';

  const STOCK = {
    en_stock: { cls: 'badge--en_stock', label: 'En stock' },
    dernieres_tailles: { cls: 'badge--dernieres_tailles', label: 'Dernières tailles' },
    rupture: { cls: 'badge--rupture', label: 'Rupture' }
  };

  const articleUrl = (p) => 'article-' + encodeURIComponent(p.id) + '.html';

  const badgeHTML = (stock) => {
    const s = STOCK[stock] || STOCK.en_stock;
    return '<span class="badge ' + s.cls + '"><span class="dot" aria-hidden="true"></span>' + s.label + '</span>';
  };

  const echapper = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/>/g, '&gt;');

  /** Carte produit — markup unique utilisé par l'accueil et le catalogue. */
  const carteHTML = (p) => {
    const photo = (p.photos && p.photos[0]) ? echapper(p.photos[0]) : 'assets/img/og-tenue-de-rue.jpg';
    const indispo = p.stock === 'rupture';
    return (
      '<a class="produit-card' + (indispo ? ' produit-card--rupture' : '') + '" href="' + articleUrl(p) + '">' +
        '<span class="produit-card__media"><img src="' + photo + '" alt="' + echapper(p.nom) + '" width="480" height="600" loading="lazy" decoding="async"></span>' +
        '<span class="produit-card__body">' +
          badgeHTML(p.stock) +
          '<span class="produit-card__nom">' + echapper(p.nom) + '</span>' +
          '<span class="produit-card__prix">' + fcfa(p.prix_fcfa ?? p.prix_cents ?? 0) + '</span>' +
        '</span>' +
      '</a>'
    );
  };

  /** Produits : window.__PRODUITS__ (généré) sinon fetch produits.json. */
  const chargerProduits = () => {
    if (Array.isArray(window.__PRODUITS__)) return Promise.resolve(window.__PRODUITS__);
    return fetch('data/produits.json').then((r) => {
      if (!r.ok) throw new Error('produits.json HTTP ' + r.status);
      return r.json();
    }).then((d) => Array.isArray(d) ? d : (d && Array.isArray(d.produits) ? d.produits : []));
  };

  return { fcfa, eur: fcfa, STOCK, badgeHTML, carteHTML, chargerProduits, echapper, articleUrl };
})();

document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Bandeau annonce : masqué s'il est vide ---------- */
  document.querySelectorAll('[data-drop-band]').forEach((el) => {
    if (!el.textContent.trim()) el.remove();
  });

  /* ---------- Burger mobile ---------- */
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('mobile-menu');
  if (burger && menu) {
    const fermer = () => {
      menu.dataset.open = 'false';
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Ouvrir le menu');
    };
    burger.addEventListener('click', () => {
      const ouvert = menu.dataset.open === 'true';
      menu.dataset.open = String(!ouvert);
      burger.setAttribute('aria-expanded', String(!ouvert));
      burger.setAttribute('aria-label', !ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
    document.addEventListener('click', (e) => {
      if (menu.dataset.open === 'true' && !menu.contains(e.target) && e.target !== burger && !burger.contains(e.target)) fermer();
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', fermer));
  }

  /* ---------- Navigation : aria-current selon la page ---------- */
  const page = document.body.className.match(/page-([a-z-]+)/);
  if (page) {
    const current = page[1];
    document.querySelectorAll('.site-nav__link').forEach((a) => {
      if (a.dataset.page === current || (current === 'accueil' && a.dataset.page === 'accueil')) {
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ---------- Vidéo hero : chargée après le poster, coupée si prefers-reduced-motion ---------- */
  const video = document.querySelector('.hero__media');
  const poster = document.querySelector('.hero__poster');
  if (video) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.pause();
      video.hidden = true;
      if (poster) poster.hidden = false;
    } else {
      const lancerVideo = () => {
        video.preload = 'auto';
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      };
      const differe = () => setTimeout(lancerVideo, 1200);
      if (document.readyState === 'complete') differe();
      else window.addEventListener('load', differe, { once: true });
    }
  }
});
