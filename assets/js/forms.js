/* ============================================================
   forms.js — formulaires Netlify + repli WhatsApp
   - click-and-collect : remplit la liste d'articles, adapte les
     tailles réelles de l'article choisi, pré-remplit depuis l'URL
     (?article=…&taille=…), affiche la confirmation avec récap wa.me.
   - contact : envoi simple + confirmation.
   - Aucun backend maison : Netlify Forms (statique). Hors Netlify
     (ou hors-ligne), on bascule honnêtement sur WhatsApp.
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const telBoutForm = (form) => {
    /* Validation visuelle : ajoute la classe d'erreur par champ invalide */
    let ok = true;
    let firstInvalid = null;
    form.querySelectorAll('[required]').forEach((champ) => {
      const valide = champ.checkValidity();
      const wrapper = champ.closest('.champ, .consentement');
      if (wrapper) wrapper.classList.toggle('champ--invalide', !valide);
      if (!valide) {
        ok = false;
        if (!firstInvalid) firstInvalid = champ;
      }
    });
    if (firstInvalid) firstInvalid.focus();
    return ok;
  };

  /* Active la validation HTML custom quand JS est prêt + efface l'erreur en direct */
  document.querySelectorAll('form[data-collect-form], #form-contact').forEach((form) => {
    form.noValidate = true;
    const majChamp = (e) => {
      const champ = e.target;
      if (!champ || !champ.hasAttribute('required')) return;
      const wrapper = champ.closest('.champ, .consentement');
      if (wrapper && champ.checkValidity()) wrapper.classList.remove('champ--invalide');
    };
    form.addEventListener('input', majChamp);
    form.addEventListener('change', majChamp);
  });

  const envoyer = (form) => {
    const data = new URLSearchParams(new FormData(form));
    return fetch(form.getAttribute('action') || '/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: data.toString()
    }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
  };

  const getWhatsApp = () => (window.BOUTIQUE && window.BOUTIQUE.contact) ? window.BOUTIQUE.contact.whatsapp : '';

  /* ==========================================================
     CLICK & COLLECT — hydratation articles + tailles réelles
     ========================================================== */
  const selectArticle = document.getElementById('cc-article');
  const selectTaille = document.getElementById('cc-taille');
  if (selectArticle) {
    const params = new URLSearchParams(window.location.search);
    const articleVoulu = params.get('article');
    const tailleVoulue = params.get('taille');
    const TAILLES_DEFAUT = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'TU'];

    const majTailles = (tailles, souhait) => {
      if (!selectTaille) return;
      const liste = (Array.isArray(tailles) && tailles.length) ? tailles : TAILLES_DEFAUT;
      selectTaille.innerHTML = '<option value="">—</option>';
      liste.forEach((t) => {
        const o = document.createElement('option');
        o.value = t;
        o.textContent = t;
        selectTaille.appendChild(o);
      });
      if (souhait && liste.includes(souhait)) {
        selectTaille.value = souhait;
      } else if (liste.length === 1) {
        selectTaille.value = liste[0];
      }
    };

    window.TDR.chargerProduits().then((produits) => {
      const actifs = produits.filter((p) => p.actif);
      const mapParNom = new Map();
      selectArticle.innerHTML = '<option value="">Choisis une pièce…</option>';
      actifs.forEach((p) => {
        const opt = document.createElement('option');
        const etiquette = p.stock === 'rupture' ? p.nom + ' — rupture' : p.nom + ' — ' + window.TDR.fcfa(p.prix_fcfa ?? p.prix_cents ?? 0);
        opt.value = p.nom;
        opt.textContent = etiquette;
        mapParNom.set(p.nom, p);
        if (p.stock === 'rupture') opt.disabled = true;
        if (p.id === articleVoulu && p.stock !== 'rupture') opt.selected = true;
        selectArticle.appendChild(opt);
      });

      const choisi = mapParNom.get(selectArticle.value);
      majTailles(choisi ? choisi.tailles_dispo : TAILLES_DEFAUT, tailleVoulue);

      selectArticle.addEventListener('change', () => {
        const prod = mapParNom.get(selectArticle.value);
        majTailles(prod ? prod.tailles_dispo : TAILLES_DEFAUT, selectTaille ? selectTaille.value : '');
      });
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
      const waLink = 'https://wa.me/' + getWhatsApp() + '?text=' + encodeURIComponent(recap);

      const bouton = formCC.querySelector('[type="submit"]');
      bouton.disabled = true;
      bouton.textContent = 'Envoi…';

      envoyer(formCC).then(() => {
        document.getElementById('confirmation-wa').href = waLink;
        formCC.hidden = true;
        document.getElementById('confirmation-click-and-collect').dataset.visible = 'true';
      }).catch(() => {
        /* Netlify indisponible ou aperçu hors-ligne : on passe par WhatsApp */
        document.getElementById('confirmation-wa').href = waLink;
        formCC.hidden = true;
        const conf = document.getElementById('confirmation-click-and-collect');
        conf.dataset.visible = 'true';
        conf.querySelector('h2').textContent = 'Presque !';
        conf.querySelector('p.u-text-2').textContent = 'L’envoi au formulaire a échoué (aperçu local ou hors-ligne). Clique ci-dessous pour envoyer ton récapitulatif directement sur WhatsApp.';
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
        conf.querySelector('p.u-text-2').textContent = 'L’envoi a échoué (aperçu local ou hors-ligne). WhatsApp reste le chemin le plus rapide.';
      });
    });
  }
});
