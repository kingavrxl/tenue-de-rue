/* ============================================================
   accueil.js — rendus page d'accueil : drops de la semaine
   et compteurs de catégories. Sans serveur, à partir des données.
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  /* Compteurs par catégorie (n'affiche rien si JS échoue) */
  window.TDR.chargerProduits().then((produits) => {
    const actifs = produits.filter((p) => p.actif);

    document.querySelectorAll('[data-cat-count]').forEach((el) => {
      const n = actifs.filter((p) => p.categorie === el.dataset.catCount).length;
      el.textContent = n + ' référence' + (n > 1 ? 's' : '');
    });

    /* Nouveautés = articles actifs marqués drop, dans l'ordre du catalogue */
    const drops = actifs.filter((p) => p.drop).slice(0, 4);
    const grid = document.getElementById('nouveautes-grid');
    if (grid) {
      grid.innerHTML = drops.length
        ? drops.map(window.TDR.carteHTML).join('')
        : '<p class="u-text-2">Le prochain drop arrive mercredi. En attendant, <a class="section__link li-inline" href="catalogue.html">voir le stock complet</a>.</p>';
    }
  }).catch(() => {
    const grid = document.getElementById('nouveautes-grid');
    if (grid) {
      grid.innerHTML = '<p class="u-text-2">Le catalogue n’a pas pu se charger. <a class="section__link li-inline" href="catalogue.html">Aller au catalogue →</a></p>';
    }
  });
});
