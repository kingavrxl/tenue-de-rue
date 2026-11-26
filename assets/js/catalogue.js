/* ============================================================
   catalogue.js — filtres (catégorie / taille / couleur) + recherche
   instantanée. État lisible dans l'URL (?categorie=…) pour
   les liens depuis la page d'accueil et le partage.
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('catalogue-grid');
  const count = document.getElementById('catalogue-count');
  const vide = document.getElementById('catalogue-vide');
  const reset = document.getElementById('catalogue-reset');
  if (!grid) return;

  const params = new URLSearchParams(window.location.search);
  const etat = {
    q: (params.get('q') || '').trim().toLowerCase(),
    categorie: params.get('categorie') || 'Tous',
    taille: params.get('taille') || 'Toutes',
    couleur: params.get('couleur') || 'Toutes'
  };

  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const fabriqueChips = (conteneurId, valeurs, cle, onChange) => {
    const cont = document.getElementById(conteneurId);
    if (!cont) return;
    valeurs.forEach((val) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.textContent = val;
      btn.setAttribute('aria-pressed', String(etat[cle] === val));
      btn.addEventListener('click', () => {
        etat[cle] = val;
        cont.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === btn)));
        if (onChange) onChange();
      });
      cont.appendChild(btn);
    });
  };

  window.TDR.chargerProduits().then((produitsData) => {
    const actifs = produitsData.filter((p) => p.actif);

    const categories = ['Tous', ...new Set(actifs.map((p) => p.categorie))];
    const tailles = ['Toutes', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'TU'];
    const couleurs = ['Toutes', ...new Set(actifs.flatMap((p) => p.couleurs || []))].sort((a, b) => a === 'Toutes' ? -1 : b === 'Toutes' ? 1 : a.localeCompare(b, 'fr'));

    fabriqueChips('filtre-categorie', categories, 'categorie', () => rendre());
    fabriqueChips('filtre-taille', tailles, 'taille', () => rendre());
    fabriqueChips('filtre-couleur', couleurs, 'couleur', () => rendre());

    const recherche = document.getElementById('recherche-input');
    recherche.value = etat.q;
    recherche.addEventListener('input', () => { etat.q = recherche.value.trim().toLowerCase(); rendre(); });

    reset.addEventListener('click', () => {
      etat.q = ''; etat.categorie = 'Tous'; etat.taille = 'Toutes'; etat.couleur = 'Toutes';
      recherche.value = '';
      ['filtre-categorie', 'filtre-taille', 'filtre-couleur'].forEach((id) => {
        document.getElementById(id).querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.textContent === (id === 'filtre-categorie' ? 'Tous' : 'Toutes'))));
      });
      rendre();
    });

    function rendre() {
      let list = actifs.filter((p) => {
        if (etat.categorie !== 'Tous' && p.categorie !== etat.categorie) return false;
        if (etat.taille !== 'Toutes' && !(p.tailles_dispo || []).includes(etat.taille)) return false;
        if (etat.couleur !== 'Toutes' && !(p.couleurs || []).includes(etat.couleur)) return false;
        if (etat.q) {
          const foin = norm([p.nom, p.categorie, (p.couleurs || []).join(' '), (p.tailles_dispo || []).join(' ')].join(' '));
          if (!norm(etat.q).split(/\s+/).every((mot) => foin.includes(mot))) return false;
        }
        return true;
      });
      /* Ruptures en fin de liste : on pousse à l'essai ce qui est disponible */
      list = list.slice().sort((a, b) => (a.stock === 'rupture') - (b.stock === 'rupture'));

      grid.innerHTML = list.map(window.TDR.carteHTML).join('');
      count.textContent = String(list.length);
      vide.hidden = list.length !== 0;
      grid.hidden = list.length === 0;

      try {
        const url = new URL(window.location.href);
        [['categorie', etat.categorie, 'Tous'], ['taille', etat.taille, 'Toutes'], ['couleur', etat.couleur, 'Toutes'], ['q', etat.q, '']].forEach(([k, v, defaut]) => {
          if (v && v !== defaut) url.searchParams.set(k, v); else url.searchParams.delete(k);
        });
        window.history.replaceState(null, '', url);
      } catch { /* file:// : l'URL partageable d'état n'est pas critique */ }
    }

    rendre();
  }).catch(() => {
    count.textContent = '0';
    const tel = window.BOUTIQUE && window.BOUTIQUE.contact ? window.BOUTIQUE.contact.telephone_affiche : 'téléphone';
    grid.innerHTML = '<p class="u-text-2">Le catalogue n’a pas pu se charger. Recharge la page — ou appelle la boutique au ' + window.TDR.echapper(tel) + '.</p>';
  });
});
