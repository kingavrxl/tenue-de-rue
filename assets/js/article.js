/* ============================================================
   article.js — fiche article : galerie, tailles, CTA WhatsApp
   pré-rempli. Fonctionne sur la page statique « article-<id>.html ».
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const idEl = document.getElementById('article-id');
  if (!idEl) return;
  const articleId = idEl.dataset.id;

  const imgPrincipale = document.getElementById('article-photo-principale');
  const vignettes = document.getElementById('article-vignettes');
  const badge = document.getElementById('article-badge');
  const nom = document.getElementById('article-nom');
  const prix = document.getElementById('article-prix');
  const description = document.getElementById('article-description');
  const taillesBox = document.getElementById('article-tailles');
  const ctaWa = document.getElementById('article-cta-wa');
  const ctaWaLabel = document.getElementById('article-cta-wa-label');
  const ctaCollect = document.getElementById('article-cta-collect');

  window.TDR.chargerProduits().then((produits) => {
    const p = produits.find((x) => x.id === articleId);
    if (!p) {
      description.textContent = 'Cet article n’est plus disponible publiquement.';
      return;
    }

    /* ---- Badge stock ---- */
    const s = window.TDR.STOCK[p.stock] || window.TDR.STOCK.en_stock;
    badge.className = 'badge ' + s.cls;
    badge.innerHTML = '<span class="dot" aria-hidden="true"></span>' + s.label;

    /* ---- Texte ---- */
    nom.textContent = p.nom;
    document.title = p.nom + ' — ' + (window.BOUTIQUE && window.BOUTIQUE.nom ? window.BOUTIQUE.nom : 'Chic Trend');
    prix.textContent = window.TDR.fcfa(p.prix_fcfa ?? p.prix_cents ?? 0);
    description.textContent = p.description || '';

    /* ---- Galerie (remplace le pré-rendu statique par la version interactive) ---- */
    const photos = (p.photos && p.photos.length) ? p.photos : ['assets/img/og-tenue-de-rue.jpg'];
    imgPrincipale.src = photos[0];
    imgPrincipale.alt = p.nom;
    vignettes.innerHTML = '';
    photos.forEach((photo, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vignette';
      b.setAttribute('aria-pressed', String(i === 0));
      b.setAttribute('aria-label', 'Photo ' + (i + 1) + ' de ' + p.nom);
      const img = document.createElement('img');
      img.src = photo; img.alt = ''; img.loading = 'lazy'; img.width = 72; img.height = 90;
      b.appendChild(img);
      b.addEventListener('click', () => {
        imgPrincipale.src = photo;
        vignettes.querySelectorAll('.vignette').forEach((v) => v.setAttribute('aria-pressed', String(v === b)));
      });
      vignettes.appendChild(b);
    });

    /* ---- Tailles : seul le stock réel est proposé ---- */
    const UNIVERSE = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'TU'];
    const taillesDispo = UNIVERSE.filter((t) => (p.tailles_dispo || []).includes(t));
    const dispo = p.stock !== 'rupture';
    let tailleChoisie = null;

    const majCtas = () => {
      const waNum = (window.BOUTIQUE && window.BOUTIQUE.contact) ? window.BOUTIQUE.contact.whatsapp : '';
      if (!dispo) {
        const msgRupture = 'Bonjour ! Pouvez-vous me prévenir du retour de : ' + p.nom + ' — vu sur votre site.';
        ctaWa.href = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent(msgRupture);
        if (ctaWaLabel) ctaWaLabel.textContent = 'Être prévenu·e du retour';
        if (ctaCollect) ctaCollect.hidden = true;
        return;
      }
      const suffixe = tailleChoisie ? ' taille ' + tailleChoisie : '';
      const msg = 'Bonjour ! Je veux réserver : ' + p.nom + suffixe + ' — vu sur votre site.';
      ctaWa.href = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent(msg);
      if (ctaWaLabel) ctaWaLabel.textContent = 'Réserver cette pièce';
      if (ctaCollect) {
        ctaCollect.hidden = false;
        ctaCollect.href = 'click-and-collect.html?article=' + encodeURIComponent(p.id) + (tailleChoisie ? '&taille=' + encodeURIComponent(tailleChoisie) : '');
      }
    };

    taillesBox.innerHTML = '';
    taillesDispo.forEach((taille) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'taille-btn' + (dispo ? '' : ' taille-btn--indispo');
      btn.textContent = taille;
      if (!dispo) {
        btn.disabled = true;
        btn.setAttribute('aria-label', 'Taille ' + taille + ' — épuisée');
      } else {
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', () => {
          tailleChoisie = (tailleChoisie === taille) ? null : taille;
          taillesBox.querySelectorAll('.taille-btn:not(:disabled)').forEach((t) => t.setAttribute('aria-pressed', String(t.textContent === tailleChoisie)));
          majCtas();
        });
      }
      taillesBox.appendChild(btn);
    });
    if (taillesDispo.length === 0) {
      const pAucun = document.createElement('p');
      pAucun.className = 'u-text-2';
      pAucun.textContent = 'Aucune taille en stock sur cette référence — reviens mercredi, ou demande-nous sur WhatsApp.';
      taillesBox.appendChild(pAucun);
    }
    majCtas();
  }).catch(() => {
    description.textContent = 'Impossible de charger la fiche. Recharge la page — ou appelle la boutique.';
  });
});
