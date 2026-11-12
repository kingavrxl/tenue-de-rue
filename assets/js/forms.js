/* ============================================================
   forms.js — formulaires Netlify + repli WhatsApp
   - click-and-collect : remplit la liste d'articles, pré-remplit
     depuis l'URL (?article=…&taille=…), affiche la confirmation
     avec récapitulatif wa.me.
   - contact : envoi simple + confirmation.
   - Aucun backend maison : Netlify Forms (statique). Hors Netlify
     (ou hors-ligne), on bascule honnêtement sur WhatsApp.
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const telBoutForm = (form) => {
    /* Validation visuelle : ajoute la classe d'erreur par champ invalide */
    let ok = true;
    form.querySelectorAll('[required]').forEach((champ) => {
      const valide = champ.checkValidity();
      const wrapper = champ.closest('.champ');
      if (wrapper) wrapper.classList.toggle('champ--invalide', !valide);
      if (!valide) ok = false;
    });
    return ok;
  };

  const envoyer = (form) => {
    const data = new URLSearchParams(new FormData(form));
    return fetch(form.getAttribute('action') || '/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: data.toString()
    }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
  };

  /* ==========================================================
     CLICK & COLLECT — hydratation de la liste d'articles
     ========================================================== */
  const selectArticle = document.getElementById('cc-article');
  if (selectArticle) {
    const params = new URLSearchParams(window.location.search);
    const articleVoulu = params.get('article');
    const tailleVoulue = params.get('taille');

    window.TDR.chargerProduits().then((produits) => {
      const actifs = produits.filter((p) => p.actif);
      selectArticle.innerHTML = '<option value="">Choisis une pièce…</option>';
      actifs.forEach((p) => {
        const opt = document.createElement('option');
        const etiquette = p.stock === 'rupture' ? p.nom + ' — rupture' : p.nom + ' — ' + window.TDR.eur(p.prix_cents);
        opt.value = p.nom;
        opt.textContent = etiquette;
        if (p.stock === 'rupture') opt.disabled = true;
        if (p.id === articleVoulu) opt.selected = true;
        selectArticle.appendChild(opt);
      });
      if (tailleVoulue) {
        const selectTaille = document.getElementById('cc-taille');
        if (selectTaille) {
          [...selectTaille.options].forEach((o) => { if (o.text === tailleVoulue) selectTaille.value = tailleVoulue; });
        }
      }
    }).catch(() => {
      selectArticle.innerHTML = '<option value="">Liste indisponible — appelle la boutique</option>';
    });
  }

  /* ==========================================================
     Envoi click & collect
     ========================================================== */
  const formCC = document.getElementById('form-click-and-collect');
  if (formCC) {
    formCC.addEventListener('submit', (evt) => {
      evt.preventDefault();
      if (formCC.querySelector('[name="bot-field"]').value) return; // bot : on ne répond rien
      if (!telBoutForm(formCC)) return;

      const fd = new FormData(formCC);
      const recap = 'Bonjour ! Je réserve : ' + fd.get('article') + ' (taille ' + fd.get('taille') + ', x' + fd.get('quantite') + ') pour ' + fd.get('creneau') + '. Nom : ' + fd.get('nom') + ' — Tél : ' + fd.get('telephone') + (fd.get('note') ? ' — Message : ' + fd.get('note') : '');
      const waLink = 'https://wa.me/' + (window.BOUTIQUE ? window.BOUTIQUE.whatsapp : '') + '?text=' + encodeURIComponent(recap);

      const bouton = formCC.querySelector('[type="submit"]');
      bouton.disabled = true;
      bouton.textContent = 'Envoi…';

      envoyer(formCC).then(() => {
        document.getElementById('confirmation-wa').href = waLink;
        formCC.hidden = true;
        document.getElementById('confirmation-click-and-collect').dataset.visible = 'true';
      }).catch(() => {
        /* Netlify indisponible ou aperçu hors-ligne : on passe par WhatsApp */
        window.open(waLink, '_blank', 'noopener');
        document.getElementById('confirmation-wa').href = waLink;
        formCC.hidden = true;
        const conf = document.getElementById('confirmation-click-and-collect');
        conf.dataset.visible = 'true';
        conf.querySelector('h2').textContent = 'Presque !';
        conf.querySelector('p.u-text-2').textContent = 'L’envoi au formulaire a échoué (hors-ligne ?). Ton récap est prêt sur WhatsApp — envoie-le à la boutique pour valider ta réservation.';
      });
    });
  }

  /* ==========================================================
     Envoi contact
     ========================================================== */
  const formContact = document.getElementById('form-contact');
  if (formContact) {
    formContact.addEventListener('submit', (evt) => {
      evt.preventDefault();
      if (formContact.querySelector('[name="bot-field"]').value) return;
      if (!telBoutForm(formContact)) return;

      const bouton = formContact.querySelector('[type="submit"]');
      bouton.disabled = true;
      bouton.textContent = 'Envoi…';

      envoyer(formContact).then(() => {
        formContact.hidden = true;
        document.getElementById('confirmation-contact').dataset.visible = 'true';
      }).catch(() => {
        formContact.hidden = true;
        const conf = document.getElementById('confirmation-contact');
        conf.dataset.visible = 'true';
        conf.querySelector('p.u-text-2').textContent = 'L’envoi a échoué (hors-ligne ?). WhatsApp reste le chemin le plus rapide.';
      });
    });
  }
});
