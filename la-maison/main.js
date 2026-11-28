/* ==========================================================================
   LA MAISON — Tenue de Rue
   Script autonome (zéro dépendance externe) en français.
   Pour ajouter ou modifier une pièce ou une catégorie, consultez
   GUIDE-AJOUT-PIECE.md ou éditez simplement les tableaux ci-dessous.
   ========================================================================== */
'use strict';

/* --------------------------------------------------------------------------
   1. INFORMATIONS DE LA BOUTIQUE (à compléter avant mise en ligne)
   -------------------------------------------------------------------------- */
const BOUTIQUE_MAISON = {
  nom: 'Chic Trend',
  quartierVille: 'Akpakpa PK3 · Cotonou, Bénin',
  slogan: "L'art de porter, sans contrainte.",
  adresse: 'Nouveau Marché de Missèbo, Akpakpa PK3, Cotonou, Bénin',
  whatsapp: '2290167688994',
  telephoneAffiche: '01 51 54 64 51',
  email: 'mourtadorayilerou53@gmail.com',
  reseaux: [
    { nom: 'Instagram', label: 'Chic Trend', url: '' },
    { nom: 'Facebook', label: 'Chic Trend', url: '' },
    { nom: 'TikTok', label: 'Mourtador Ayilerou', url: '' }
  ],
  horaires: [
    { jour: 'Lundi', index: 1, ferme: false, ouverture: '08:00', fermeture: '20:00', texte: '08h00 – 20h00' },
    { jour: 'Mardi', index: 2, ferme: false, ouverture: '08:00', fermeture: '20:00', texte: '08h00 – 20h00' },
    { jour: 'Mercredi', index: 3, ferme: false, ouverture: '08:00', fermeture: '20:00', texte: '08h00 – 20h00' },
    { jour: 'Jeudi', index: 4, ferme: false, ouverture: '08:00', fermeture: '20:00', texte: '08h00 – 20h00' },
    { jour: 'Vendredi', index: 5, ferme: false, ouverture: '08:00', fermeture: '20:00', texte: '08h00 – 20h00' },
    { jour: 'Samedi', index: 6, ferme: false, ouverture: '08:00', fermeture: '20:00', texte: '08h00 – 20h00' },
    { jour: 'Dimanche', index: 0, ferme: true, ouverture: null, fermeture: null, texte: 'Fermé' }
  ]
};

/* --------------------------------------------------------------------------
   2. PIÈCES DU DÉFILÉ & DU SALON (issues du catalogue Tenue de Rue)
   -------------------------------------------------------------------------- */
const CATALOGUE_MAISON = [
  {
    id: 'EXEMPLE-jogger-cargo-noir',
    look: 'Look N° 01',
    nom: 'Jogger cargo — noir',
    slot: 'bas',
    silhouetteType: 'jogger',
    categorie: 'Joggers',
    prixFcfa: 15000,
    couleurs: ['Noir encre'],
    couleurHex: '#1C1C20',
    taillesDispo: ['S', 'M', 'L', 'XL'],
    stock: 'en_stock',
    photo: 'img/look-jogger-cargo-noir.webp',
    macro: 'img/macro-molleton-noir.webp',
    fondPodium: '#F6F1E9',
    themeSombre: false,
    matiere: {
      composition: 'Coton molleton lourd 380 g/m²',
      entretien: 'Lavage 30 °C sur l’envers, séchage à plat',
      sensation: 'Structuré'
    },
    description: 'EXEMPLE — Coupe cargo décontractée, chevilles resserrées, deux poches latérales zippées.'
  },
  {
    id: 'EXEMPLE-jogger-tech-gris',
    look: 'Look N° 02',
    nom: 'Jogger tech — gris anthracite',
    slot: 'bas',
    silhouetteType: 'jogger',
    categorie: 'Joggers',
    prixFcfa: 18000,
    couleurs: ['Gris anthracite'],
    couleurHex: '#46484E',
    taillesDispo: ['M', 'L', 'XL'],
    stock: 'dernieres_tailles',
    photo: 'img/look-jogger-tech-gris.webp',
    macro: 'img/macro-tech-gris.webp',
    fondPodium: '#EAE8E3',
    themeSombre: false,
    matiere: {
      composition: 'Tissu technique déperlant double armure',
      entretien: 'Lavage délicat 30 °C, sans adoucissant',
      sensation: 'Frais'
    },
    description: 'EXEMPLE — Aspect déperlant, poches zippées, coupe fuselée.'
  },
  {
    id: 'EXEMPLE-baggy-denim-brut',
    look: 'Look N° 03',
    nom: 'Baggy denim brut',
    slot: 'bas',
    silhouetteType: 'baggy',
    categorie: 'Baggies',
    prixFcfa: 20000,
    couleurs: ['Denim brut'],
    couleurHex: '#252E3C',
    taillesDispo: ['S', 'M', 'L'],
    stock: 'en_stock',
    photo: 'img/look-baggy-denim-brut.webp',
    macro: 'img/macro-denim-brut.webp',
    fondPodium: '#EFECE6',
    themeSombre: false,
    matiere: {
      composition: 'Denim sergé brut 14 oz, 100 % coton',
      entretien: 'Lavage à froid espacé, séchage sur cintre',
      sensation: 'Structuré'
    },
    description: 'EXEMPLE — Denim 14 oz, coupe baggy droit qui tombe, taille haute.'
  },
  {
    id: 'EXEMPLE-baggy-kaki',
    look: 'Look N° 04',
    nom: 'Baggy cargo kaki',
    slot: 'bas',
    silhouetteType: 'baggy',
    categorie: 'Baggies',
    prixFcfa: 18500,
    couleurs: ['Kaki'],
    couleurHex: '#454D3D',
    taillesDispo: ['M', 'L', 'XL', 'XXL'],
    stock: 'en_stock',
    photo: 'img/look-baggy-kaki.webp',
    macro: 'img/macro-ripstop-kaki.webp',
    fondPodium: '#E8ECE3',
    themeSombre: false,
    matiere: {
      composition: 'Toile coton ripstop quadrillée',
      entretien: 'Lavage 30 °C, repassage doux',
      sensation: 'Frais'
    },
    description: 'EXEMPLE — Toile coton ripstop, six poches, silhouette baggy.'
  },
  {
    id: 'EXEMPLE-survetement-noir-creme',
    look: 'Look N° 05',
    nom: 'Survêtement 2 pièces — noir/crème',
    slot: 'haut',
    silhouetteType: 'ensemble',
    categorie: 'Survêtements',
    prixFcfa: 35000,
    couleurs: ['Noir / Crème'],
    couleurHex: '#19191D',
    taillesDispo: ['S', 'M', 'L', 'XL'],
    stock: 'dernieres_tailles',
    photo: 'img/look-survetement-noir-creme.webp',
    macro: 'img/macro-laine-creme.webp',
    fondPodium: '#1F3B33',
    themeSombre: true,
    matiere: {
      composition: 'Drap de coton brodé fil crème',
      entretien: 'Lavage délicat 30 °C en filet',
      sensation: 'Fluide'
    },
    description: 'EXEMPLE — Veste col montant + pantalon fuselé, broderies crème.'
  },
  {
    id: 'EXEMPLE-survetement-gris-chine',
    look: 'Look N° 06',
    nom: 'Survêtement gris chiné',
    slot: 'haut',
    silhouetteType: 'ensemble',
    categorie: 'Survêtements',
    prixFcfa: 32000,
    couleurs: ['Gris chiné'],
    couleurHex: '#6D6F73',
    taillesDispo: ['M', 'L'],
    stock: 'rupture',
    photo: 'img/look-survetement-gris-chine.webp',
    macro: 'img/macro-chine-gris.webp',
    fondPodium: '#E6E4DF',
    themeSombre: false,
    matiere: {
      composition: 'Molleton chiné double fil, coton peigné',
      entretien: 'Lavage 30 °C, ne pas sécher au tambour',
      sensation: 'Structuré'
    },
    description: 'EXEMPLE — Molleton épais, coupe droite légèrement oversize (réédition du mercredi).'
  },
  {
    id: 'EXEMPLE-body-manches-longues-noir',
    look: 'Look N° 07',
    nom: 'Body manches longues — noir',
    slot: 'haut',
    silhouetteType: 'body',
    categorie: 'Bodys',
    prixFcfa: 10000,
    couleurs: ['Noir'],
    couleurHex: '#18181B',
    taillesDispo: ['XS', 'S', 'M', 'L'],
    stock: 'en_stock',
    photo: 'img/look-body-manches-longues-noir.webp',
    macro: 'img/macro-jersey-noir.webp',
    fondPodium: '#F1ECE2',
    themeSombre: false,
    matiere: {
      composition: 'Jersey fin 220 g/m², coton & élasthanne',
      entretien: 'Lavage délicat 30 °C',
      sensation: 'Fluide'
    },
    description: 'EXEMPLE — Coupe près du corps, col rond, la base technique du vestiaire.'
  },
  {
    id: 'EXEMPLE-body-poitrine-reve',
    look: 'Look N° 08',
    nom: 'Body imprimé poitrine — crème',
    slot: 'haut',
    silhouetteType: 'body',
    categorie: 'Bodys',
    prixFcfa: 12000,
    couleurs: ['Crème'],
    couleurHex: '#EFE9DD',
    taillesDispo: ['S', 'M'],
    stock: 'dernieres_tailles',
    photo: 'img/look-body-poitrine-reve.webp',
    macro: 'img/macro-coton-creme.webp',
    fondPodium: '#EAE1D2',
    themeSombre: false,
    matiere: {
      composition: 'Coton peigné sérigraphié',
      entretien: 'Lavage doux 30 °C sur l’envers',
      sensation: 'Frais'
    },
    description: 'EXEMPLE — Sérigraphie poitrine, édition numérotée du drop.'
  }
];

/* --------------------------------------------------------------------------
   3. CABINETS DE CURIOSITÉS (Accessoires & autres pièces)
   -------------------------------------------------------------------------- */
const CURIOSITES_MAISON = [
  {
    id: 'EXEMPLE-casquette-5panel-noir',
    tiroir: 'Tiroir I · Couvre-chefs',
    categorie: 'Accessoires',
    ambiance: 'velours-vert',
    nom: 'Casquette 5 panneaux — noir',
    slot: 'accessoire',
    silhouetteType: 'casquette',
    prixFcfa: 7500,
    couleurs: ['Noir'],
    taillesDispo: ['TU'],
    stock: 'en_stock',
    photo: 'img/curiosite-casquette.webp',
    matiere: 'Toile sergé de coton, broderie monogramme ton sur ton',
    description: 'EXEMPLE — 5 panneaux structurés, strap arrière réglable.'
  },
  {
    id: 'EXEMPLE-chaussettes-crew-3paires',
    tiroir: 'Tiroir II · Maille & Détails',
    categorie: 'Accessoires',
    ambiance: 'papier-encre',
    nom: 'Chaussettes crew — pack 3 paires',
    slot: 'accessoire',
    silhouetteType: 'chaussettes',
    prixFcfa: 5000,
    couleurs: ['Noir, Crème & Gris'],
    taillesDispo: ['TU'],
    stock: 'en_stock',
    photo: 'img/curiosite-chaussettes.webp',
    matiere: 'Coton côtelé épais, cou-de-pied renforcé',
    description: 'EXEMPLE — Côtes épaisses, trio aux tons de la maison.'
  },
  {
    id: 'EXEMPLE-bandeau-headband-noir',
    tiroir: 'Tiroir III · Tête & Finitions',
    categorie: 'Accessoires',
    ambiance: 'velours-bronze',
    nom: 'Headband brodé — noir',
    slot: 'accessoire',
    silhouetteType: 'headband',
    prixFcfa: 4000,
    couleurs: ['Noir'],
    taillesDispo: ['TU'],
    stock: 'rupture',
    photo: 'img/curiosite-headband.webp',
    matiere: 'Maille extensible brodée champagne/ton sur ton',
    description: 'EXEMPLE — Réassort annoncé chaque mercredi dès 08h00.'
  }
];

/* ---------- Helpers ---------- */
const fcfa = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
const prixPiece = (p) => p.prixFcfa ?? p.prixCents ?? 0;
const STOCK_TEXTE = {
  en_stock: 'En boutique',
  dernieres_tailles: 'Dernières tailles',
  rupture: 'Réassort mercredi'
};
const waHref = (message) => {
  const brut = String(BOUTIQUE_MAISON.whatsapp || '');
  const digits = /^\d{10,15}$/.test(brut) ? brut : '';
  return digits
    ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message)
    : '#infos';
};
const estWhatsappConfigure = () => /^\d{10,15}$/.test(String(BOUTIQUE_MAISON.whatsapp || ''));

document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     A. STATUT EN TEMPS RÉEL (La maison est ouverte / fermée) + RIDEAU
     ------------------------------------------------------------------------ */
  function lireHeureBoutique() {
    try {
      const fmt = new Intl.DateTimeFormat('fr-FR', {
        timeZone: 'Africa/Porto-Novo',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      const parts = fmt.formatToParts(new Date());
      const wd = (parts.find((p) => p.type === 'weekday')?.value || '').toLowerCase().slice(0, 3);
      const mapJours = { dim: 0, lun: 1, mar: 2, mer: 3, jeu: 4, ven: 5, sam: 6 };
      const h = Number(parts.find((p) => p.type === 'hour')?.value || 0);
      const m = Number(parts.find((p) => p.type === 'minute')?.value || 0);
      const dayIdx = wd in mapJours ? mapJours[wd] : new Date().getDay();
      return { dayIdx, minutes: h * 60 + m };
    } catch {
      const d = new Date();
      return { dayIdx: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function toMin(hhmm) {
    if (!hhmm) return 0;
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function calculerStatutOuverture() {
    if (new URLSearchParams(window.location.search).get('preview') === 'ferme') {
      return { ouvert: false, jourIndex: lireHeureBoutique().dayIdx, detail: 'demain à 08h00' };
    }
    const { dayIdx, minutes } = lireHeureBoutique();
    const auj = BOUTIQUE_MAISON.horaires.find((x) => x.index === dayIdx);
    if (auj && !auj.ferme && minutes >= toMin(auj.ouverture) && minutes < toMin(auj.fermeture)) {
      return { ouvert: true, jourIndex: dayIdx, detail: 'jusqu’à ' + auj.fermeture.replace(':', 'h') };
    }
    // Trouver la prochaine ouverture
    for (let offset = 0; offset < 7; offset++) {
      const idx = (dayIdx + offset) % 7;
      const cand = BOUTIQUE_MAISON.horaires.find((x) => x.index === idx);
      if (!cand || cand.ferme) continue;
      if (offset === 0 && minutes < toMin(cand.ouverture)) {
        return { ouvert: false, jourIndex: dayIdx, detail: "aujourd'hui à " + cand.ouverture.replace(':', 'h') };
      }
      if (offset > 0) {
        return { ouvert: false, jourIndex: dayIdx, detail: cand.jour.toLowerCase() + ' à ' + cand.ouverture.replace(':', 'h') };
      }
    }
    return { ouvert: false, jourIndex: dayIdx, detail: 'prochainement' };
  }

  const statut = calculerStatutOuverture();
  const statutEl = document.getElementById('statut-maison');
  const footerStatut = document.getElementById('footer-statut');
  const rideau = document.getElementById('rideau');
  const rideauEtat = document.getElementById('rideau-etat');
  const rideauMessage = document.getElementById('rideau-message');
  const btnOuvrirRideau = document.getElementById('btn-ouvrir-rideau');

  if (statutEl) {
    statutEl.dataset.ouvert = String(statut.ouvert);
    const label = statut.ouvert
      ? 'La maison est ouverte (' + statut.detail + ')'
      : 'La maison est fermée · réouverture ' + statut.detail;
    statutEl.querySelector('.statut-maison__texte').textContent = label;
    if (footerStatut) footerStatut.textContent = label;
  }

  /* Hors horaires : le rideau se referme à moitié avec un message poli */
  let rideauOuvert = false;
  if (!statut.ouvert && rideau) {
    rideau.dataset.etat = 'mi-clos';
    if (rideauEtat) rideauEtat.textContent = 'La maison se repose';
    if (rideauMessage) {
      rideauMessage.textContent =
        'Nous sommes actuellement fermés — réouverture ' + statut.detail +
        '. Faites défiler ou touchez pour entrer dans le salon et préparer votre réservation.';
    }
    if (btnOuvrirRideau) btnOuvrirRideau.textContent = 'Entrer malgré la fermeture';
  }

  function ouvrirRideau() {
    if (rideauOuvert || !rideau) return;
    rideauOuvert = true;
    if (rideau.contains(document.activeElement)) document.activeElement.blur();
    rideau.inert = true;
    rideau.dataset.etat = 'ouvert';
    rideau.setAttribute('aria-hidden', 'true');
  }

  if (btnOuvrirRideau) btnOuvrirRideau.addEventListener('click', ouvrirRideau);
  ['wheel', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, ouvrirRideau, { once: true, passive: true });
  });
  window.addEventListener('keydown', (e) => {
    if (!rideauOuvert && (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ')) {
      ouvrirRideau();
    }
  });
  window.addEventListener('scroll', () => { if (window.scrollY > 12) ouvrirRideau(); }, { passive: true });

  /* Menu mobile */
  const btnMenu = document.getElementById('btn-menu-mobile');
  const navMobile = document.getElementById('nav-mobile');
  if (btnMenu && navMobile) {
    btnMenu.addEventListener('click', () => {
      const ouvert = btnMenu.getAttribute('aria-expanded') === 'true';
      btnMenu.setAttribute('aria-expanded', String(!ouvert));
      navMobile.hidden = ouvert;
    });
    navMobile.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        btnMenu.setAttribute('aria-expanded', 'false');
        navMobile.hidden = true;
      });
    });
  }

  /* Remplissage identité ouverture & footer */
  document.getElementById('header-nom').textContent = BOUTIQUE_MAISON.nom;
  document.getElementById('header-ville').textContent = BOUTIQUE_MAISON.quartierVille;
  document.getElementById('ouverture-lieu').textContent = 'Maison de sélection · ' + BOUTIQUE_MAISON.quartierVille;
  document.getElementById('ouverture-nom').textContent = BOUTIQUE_MAISON.nom;
  document.getElementById('ouverture-slogan').textContent = '« ' + BOUTIQUE_MAISON.slogan + ' »';
  document.getElementById('footer-nom').textContent = BOUTIQUE_MAISON.nom;
  document.getElementById('footer-copyright-nom').textContent = BOUTIQUE_MAISON.nom;
  document.getElementById('footer-annee').textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------------
     B. EFFET DE BRISE SVG AU PASSAGE DU CURSEUR / DOIGT
     ------------------------------------------------------------------------ */
  const turb = document.getElementById('brise-turb');
  const disp = document.getElementById('brise-disp');
  let briseTimer = null;

  function animerBrise(intensite) {
    if (prefersReduced || !disp || !turb) return;
    disp.setAttribute('scale', String(Math.min(10, Math.max(2, intensite))));
    const freq = (0.011 + Math.random() * 0.004).toFixed(4) + ' ' + (0.02 + Math.random() * 0.006).toFixed(4);
    turb.setAttribute('baseFrequency', freq);
    clearTimeout(briseTimer);
    briseTimer = setTimeout(() => { disp.setAttribute('scale', '0'); }, 220);
  }

  function chargerMacro(zone) {
    const img = zone.querySelector('[data-macro-src]');
    if (img && img.getAttribute('src') !== img.dataset.macroSrc) {
      img.setAttribute('src', img.dataset.macroSrc);
    }
  }

  function lierToucherTissu(zone, bouton) {
    let fige = false;
    const basculer = (e) => {
      e.stopPropagation();
      chargerMacro(zone);
      fige = !fige;
      zone.classList.toggle('est-touche', fige);
      if (bouton) {
        bouton.setAttribute('aria-pressed', String(fige));
        bouton.textContent = fige ? 'Revenir à la pièce' : 'Toucher le tissu';
      }
      if (fige) animerBrise(6);
    };
    zone.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      chargerMacro(zone);
      if (!fige) zone.classList.add('est-touche');
      animerBrise(5);
    });
    zone.addEventListener('pointermove', (e) => {
      if (zone.classList.contains('est-touche')) animerBrise(Math.abs(e.movementX) + Math.abs(e.movementY) > 6 ? 7 : 4);
    });
    zone.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch') return;
      if (!fige) zone.classList.remove('est-touche');
    });
    const media = zone.querySelector('.look-cadre, .matiere-carte__media');
    if (media) media.addEventListener('click', basculer);
    if (bouton) bouton.addEventListener('click', basculer);
  }

  /* ------------------------------------------------------------------------
     C. DÉFILÉ HORIZONTAL + PARALLAXE LÉGÈRE + TEINTE DYNAMIQUE
     ------------------------------------------------------------------------ */
  const sectionDefile = document.getElementById('defile');
  const piste = document.getElementById('defile-piste');
  const compteur = document.getElementById('defile-compteur');
  const btnPrev = document.getElementById('defile-prev');
  const btnNext = document.getElementById('defile-next');
  let indexActuel = 0;

  CATALOGUE_MAISON.forEach((p, idx) => {
    const slide = document.createElement('article');
    slide.className = 'look-slide';
    slide.dataset.index = String(idx);
    slide.innerHTML =
      '<div class="look-grille">' +
        '<div class="look-visuel">' +
          '<div class="look-cadre">' +
            '<img class="look-img" src="' + p.photo + '" alt="' + p.look + ' — ' + p.nom + '" width="640" height="800" loading="' + (idx === 0 ? 'eager' : 'lazy') + '" decoding="async">' +
            '<img class="look-macro" src="' + p.photo + '" data-macro-src="' + p.macro + '" alt="Vue macro du tissu : ' + p.matiere.composition + '" width="640" height="800" loading="lazy" decoding="async">' +
          '</div>' +
          '<button class="look-touche-btn" type="button" aria-pressed="false">Toucher le tissu</button>' +
        '</div>' +
        '<div class="look-legende">' +
          '<div class="look-meta">' +
            '<span class="look-numero">' + p.look + '</span>' +
            '<span class="look-dispo">' + (STOCK_TEXTE[p.stock] || 'En boutique') + '</span>' +
          '</div>' +
          '<h3>' + p.nom + '</h3>' +
          '<p class="look-prix prix-fin">' + fcfa(prixPiece(p)) + '</p>' +
          '<p>' + p.description + '</p>' +
          '<dl class="fiche-matiere">' +
            '<div><dt>Composition</dt><dd>' + p.matiere.composition + '</dd></div>' +
            '<div><dt>Entretien</dt><dd>' + p.matiere.entretien + '</dd></div>' +
            '<div><dt>Sensation</dt><dd>' + p.matiere.sensation + '</dd></div>' +
          '</dl>' +
          '<p class="look-tailles">Tailles en boutique : <strong>' + p.taillesDispo.join(' · ') + '</strong></p>' +
          '<div class="look-actions">' +
            '<button class="btn-champagne" type="button" data-essayer="' + p.id + '"' + (p.stock === 'rupture' ? ' disabled' : '') + '>' +
              (p.stock === 'rupture' ? 'Réassort mercredi' : 'Essayer au salon') +
            '</button>' +
            '<button class="btn-ligne" type="button" data-ouvrir-tailles="' + p.nom + '">Guide des tailles</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const visuel = slide.querySelector('.look-visuel');
    const toucheBtn = slide.querySelector('.look-touche-btn');
    lierToucherTissu(visuel, toucheBtn);
    piste.appendChild(slide);
  });

  function majPodium(idx) {
    indexActuel = Math.max(0, Math.min(CATALOGUE_MAISON.length - 1, idx));
    const item = CATALOGUE_MAISON[indexActuel];
    sectionDefile.style.setProperty('--podium-bg', item.fondPodium);
    sectionDefile.dataset.theme = item.themeSombre ? 'sombre' : 'clair';
    compteur.textContent = String(indexActuel + 1).padStart(2, '0') + ' / ' + String(CATALOGUE_MAISON.length).padStart(2, '0');
    btnPrev.disabled = indexActuel === 0;
    btnNext.disabled = indexActuel === CATALOGUE_MAISON.length - 1;
  }

  function allerAuLook(idx) {
    const cible = Math.max(0, Math.min(CATALOGUE_MAISON.length - 1, idx));
    piste.scrollTo({ left: cible * piste.clientWidth, behavior: prefersReduced ? 'auto' : 'smooth' });
    majPodium(cible);
  }

  btnPrev.addEventListener('click', () => allerAuLook(indexActuel - 1));
  btnNext.addEventListener('click', () => allerAuLook(indexActuel + 1));

  piste.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); allerAuLook(indexActuel + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); allerAuLook(indexActuel - 1); }
  });

  /* Parallaxe douce & suivi du look actif lors du scroll horizontal */
  let parallaxRaf = null;
  piste.addEventListener('scroll', () => {
    if (parallaxRaf) return;
    parallaxRaf = requestAnimationFrame(() => {
      parallaxRaf = null;
      const w = piste.clientWidth || 1;
      const idx = Math.round(piste.scrollLeft / w);
      if (idx !== indexActuel) majPodium(idx);

      if (!prefersReduced) {
        piste.querySelectorAll('.look-slide').forEach((s, i) => {
          const delta = (piste.scrollLeft - i * w) / w;
          const cadre = s.querySelector('.look-cadre');
          if (cadre) cadre.style.transform = 'translateX(' + (delta * -22).toFixed(1) + 'px)';
        });
      }
    });
  }, { passive: true });

  /* Molette verticale traduite en défilé horizontal uniquement s'il reste du chemin horizontal */
  piste.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const maxScroll = piste.scrollWidth - piste.clientWidth;
    const versDroite = e.deltaY > 0 && piste.scrollLeft < maxScroll - 4;
    const versGauche = e.deltaY < 0 && piste.scrollLeft > 4;
    if (versDroite || versGauche) {
      e.preventDefault();
      piste.scrollLeft += e.deltaY * 1.4;
    }
  }, { passive: false });

  majPodium(0);

  /* ------------------------------------------------------------------------
     D-G. HYDRATATION DIFFÉRÉE DES SECTIONS BAS DE PAGE (TBT mobile optimal)
     ------------------------------------------------------------------------ */
  function hydraterSectionsBasses() {
    /* D. SECTION LE TOUCHER DU TISSU (4 étoffes signature) */
    const matieresGrille = document.getElementById('matieres-grille');
    [CATALOGUE_MAISON[0], CATALOGUE_MAISON[2], CATALOGUE_MAISON[3], CATALOGUE_MAISON[6]].forEach((p) => {
      const carte = document.createElement('article');
      carte.className = 'matiere-carte';
      carte.innerHTML =
        '<div class="matiere-carte__media">' +
          '<img src="' + p.photo + '" alt="' + p.nom + '" width="640" height="800" loading="lazy">' +
          '<img class="matiere-carte__macro" src="' + p.photo + '" data-macro-src="' + p.macro + '" alt="Trame macro : ' + p.matiere.composition + '" width="640" height="800" loading="lazy">' +
        '</div>' +
        '<span class="matiere-carte__sensation">' + p.matiere.sensation + '</span>' +
        '<h3>' + p.categorie + '</h3>' +
        '<p class="matiere-carte__details">' + p.matiere.composition + ' · ' + p.matiere.entretien + '</p>' +
        '<button class="look-touche-btn" type="button" aria-pressed="false">Toucher le tissu</button>';
      lierToucherTissu(carte, carte.querySelector('.look-touche-btn'));
      matieresGrille.appendChild(carte);
    });

    /* E. LE SALON D'ESSAYAGE : COMPOSEZ VOTRE TENUE */
    const TOUTES_PIECES = [...CATALOGUE_MAISON, ...CURIOSITES_MAISON];
    const composition = {
      haut: { piece: CATALOGUE_MAISON[6], taille: 'M', couleur: CATALOGUE_MAISON[6].couleurs[0] },
      bas: { piece: CATALOGUE_MAISON[0], taille: 'M', couleur: CATALOGUE_MAISON[0].couleurs[0] },
      accessoire: { piece: null, taille: '', couleur: '' }
    };

    const armoire = document.getElementById('salon-armoire');
    const slotsBox = document.getElementById('salon-slots');
    const totalPrixEl = document.getElementById('salon-total-prix');
    const btnReserverTenue = document.getElementById('btn-reserver-tenue');
    const apercuWhatsapp = document.getElementById('salon-whatsapp-apercu');
    const dropzone = document.getElementById('salon-dropzone');

    const groupesSalon = [
      { titre: 'Hauts & Ensembles', slot: 'haut', liste: CATALOGUE_MAISON.filter((p) => p.slot === 'haut') },
      { titre: 'Bas — Joggers & Baggies', slot: 'bas', liste: CATALOGUE_MAISON.filter((p) => p.slot === 'bas') },
      { titre: 'Accessoires', slot: 'accessoire', liste: CURIOSITES_MAISON }
    ];

    function construireArmoire() {
      armoire.innerHTML = '';
      groupesSalon.forEach((g) => {
        const bloc = document.createElement('div');
        bloc.className = 'salon-groupe';
        bloc.innerHTML = '<p class="salon-groupe__titre">' + g.titre + '</p><div class="salon-pieces"></div>';
        const cont = bloc.querySelector('.salon-pieces');

        g.liste.forEach((p) => {
          const actif = composition[g.slot].piece?.id === p.id;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'piece-carte';
          btn.draggable = p.stock !== 'rupture';
          btn.disabled = p.stock === 'rupture';
          btn.setAttribute('aria-pressed', String(actif));
          btn.innerHTML =
            '<span class="piece-carte__info">' +
              '<span class="piece-carte__nom">' + p.nom + '</span>' +
              '<span class="piece-carte__meta">' + (p.stock === 'rupture' ? 'Réassort mercredi' : p.taillesDispo.join(' · ')) + '</span>' +
            '</span>' +
            '<span class="piece-carte__prix">' + fcfa(prixPiece(p)) + '</span>';

          btn.addEventListener('click', () => selectionnerPieceSalon(p));
          btn.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', p.id);
          });
          cont.appendChild(btn);
        });
        armoire.appendChild(bloc);
      });
    }

    function selectionnerPieceSalon(p) {
      if (!p || p.stock === 'rupture') return;
      const courant = composition[p.slot];
      if (courant.piece && courant.piece.id === p.id) {
        composition[p.slot] = { piece: null, taille: '', couleur: '' };
      } else {
        composition[p.slot] = {
          piece: p,
          taille: p.taillesDispo[Math.min(1, p.taillesDispo.length - 1)] || p.taillesDispo[0],
          couleur: p.couleurs[0] || ''
        };
      }
      rendreSalon();
    }

    function dessinerSilhouette() {
      const gHaut = document.getElementById('calque-haut');
      const gBas = document.getElementById('calque-bas');
      const gAcc = document.getElementById('calque-accessoire');

      const h = composition.haut.piece;
      const b = composition.bas.piece;
      const a = composition.accessoire.piece;

      if (b) {
        const large = b.silhouetteType === 'baggy';
        gBas.innerHTML = large
          ? `<path d="M100 226 L160 226 L172 406 L136 406 L130 278 L124 406 L88 406 Z" fill="${b.couleurHex}" stroke="#B89B72" stroke-width="1.3"/>`
          : `<path d="M102 226 L158 226 L162 402 L138 402 L130 278 L122 402 L98 402 Z" fill="${b.couleurHex}" stroke="#B89B72" stroke-width="1.3"/>`;
      } else {
        gBas.innerHTML = '';
      }

      if (h) {
        const ens = h.silhouetteType === 'ensemble';
        gHaut.innerHTML = ens
          ? `<path d="M84 102 Q130 86 176 102 L198 205 L180 208 L166 132 L159 232 L101 232 L94 132 L80 208 L62 205 Z" fill="${h.couleurHex}" stroke="#B89B72" stroke-width="1.4"/><path d="M130 94 L130 232" stroke="#B89B72" stroke-width="1"/>`
          : `<path d="M96 98 Q130 112 164 98 L194 198 L178 202 L164 132 L156 232 Q144 252 130 254 Q116 252 104 232 L96 132 L82 202 L66 198 Z" fill="${h.couleurHex}" stroke="#B89B72" stroke-width="1.3"/>`;
      } else {
        gHaut.innerHTML = '';
      }

      if (a) {
        if (a.silhouetteType === 'casquette') {
          gAcc.innerHTML = '<path d="M108 38 Q130 18 152 38 L164 42 Q130 48 108 38 Z" fill="#1F3B33" stroke="#B89B72" stroke-width="1.3"/>';
        } else if (a.silhouetteType === 'headband') {
          gAcc.innerHTML = '<rect x="109" y="34" width="42" height="8" rx="3" fill="#111111" stroke="#B89B72" stroke-width="1.1"/>';
        } else {
          gAcc.innerHTML = '<rect x="95" y="394" width="16" height="14" fill="#F6F1E9" stroke="#B89B72" stroke-width="1.2"/><rect x="149" y="394" width="16" height="14" fill="#F6F1E9" stroke="#B89B72" stroke-width="1.2"/>';
        }
      } else {
        gAcc.innerHTML = '';
      }
    }

    function rendreSalon() {
      construireArmoire();
      dessinerSilhouette();

      slotsBox.innerHTML = '';
      let total = 0;

      [
        { cle: 'haut', label: 'Haut / Ensemble' },
        { cle: 'bas', label: 'Bas' },
        { cle: 'accessoire', label: 'Accessoire' }
      ].forEach(({ cle, label }) => {
        const etat = composition[cle];
        const div = document.createElement('div');
        div.className = 'salon-slot';
        if (!etat.piece) {
          div.innerHTML =
            '<div class="salon-slot__entete"><span class="salon-slot__type">' + label + '</span></div>' +
            '<span class="salon-slot__nom">Aucune pièce sélectionnée</span>';
        } else {
          total += prixPiece(etat.piece);
          div.innerHTML =
            '<div class="salon-slot__entete">' +
              '<span class="salon-slot__type">' + label + '</span>' +
              '<span class="prix-fin">' + fcfa(prixPiece(etat.piece)) + '</span>' +
            '</div>' +
            '<span class="salon-slot__nom">' + etat.piece.nom + '</span>' +
            '<div class="salon-slot__controles">' +
              '<select aria-label="Taille pour ' + etat.piece.nom + '" data-slot-taille="' + cle + '">' +
                etat.piece.taillesDispo.map((t) => '<option value="' + t + '"' + (t === etat.taille ? ' selected' : '') + '>Taille ' + t + '</option>').join('') +
              '</select>' +
              '<select aria-label="Couleur pour ' + etat.piece.nom + '" data-slot-couleur="' + cle + '">' +
                etat.piece.couleurs.map((c) => '<option value="' + c + '"' + (c === etat.couleur ? ' selected' : '') + '>' + c + '</option>').join('') +
              '</select>' +
            '</div>';

          div.querySelector('[data-slot-taille]').addEventListener('change', (e) => {
            composition[cle].taille = e.target.value;
            majLienReservation();
          });
          div.querySelector('[data-slot-couleur]').addEventListener('change', (e) => {
            composition[cle].couleur = e.target.value;
            majLienReservation();
          });
        }
        slotsBox.appendChild(div);
      });

      totalPrixEl.textContent = fcfa(total);
      majLienReservation();
    }

    function majLienReservation() {
      const selectionnees = Object.values(composition).filter((x) => x.piece);
      delete apercuWhatsapp.dataset.preview;
      if (!selectionnees.length) {
        btnReserverTenue.href = '#salon';
        btnReserverTenue.dataset.message = '';
        apercuWhatsapp.textContent = 'Sélectionnez au moins une pièce pour composer votre tenue.';
        return;
      }
      const total = selectionnees.reduce((s, x) => s + prixPiece(x.piece), 0);
      const details = selectionnees.map((x) => '• ' + x.piece.nom + ' — taille ' + x.taille + ' (' + x.couleur + ')').join('\n');
      const message = 'Bonjour ! Je souhaite réserver cette tenue composée au salon :\n' + details + '\nTotal indicatif : ' + fcfa(total);
      btnReserverTenue.href = waHref(message);
      btnReserverTenue.dataset.message = message;
      apercuWhatsapp.textContent = estWhatsappConfigure()
        ? 'Message WhatsApp prêt (' + selectionnees.length + ' pièce' + (selectionnees.length > 1 ? 's' : '') + ').'
        : 'Aperçu prêt — cliquez sur « Je réserve cette tenue » pour prévisualiser le message (numéro WhatsApp à compléter dans main.js).';
    }

    btnReserverTenue.addEventListener('click', (e) => {
      if (estWhatsappConfigure()) return;
      e.preventDefault();
      const msg = btnReserverTenue.dataset.message;
      if (!msg) return;
      apercuWhatsapp.dataset.preview = 'true';
      apercuWhatsapp.textContent = 'Aperçu du message WhatsApp (à activer en renseignant BOUTIQUE_MAISON.whatsapp) :\n' + msg;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).catch(() => {});
      }
    });

    if (dropzone) {
      dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('est-survole'); });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('est-survole'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('est-survole');
        const id = e.dataTransfer.getData('text/plain');
        const p = TOUTES_PIECES.find((x) => x.id === id);
        if (p) {
          composition[p.slot] = {
            piece: p,
            taille: p.taillesDispo[Math.min(1, p.taillesDispo.length - 1)] || p.taillesDispo[0],
            couleur: p.couleurs[0] || ''
          };
          rendreSalon();
        }
      });
    }

    document.getElementById('btn-vider-salon').addEventListener('click', () => {
      composition.haut = { piece: null, taille: '', couleur: '' };
      composition.bas = { piece: null, taille: '', couleur: '' };
      composition.accessoire = { piece: null, taille: '', couleur: '' };
      rendreSalon();
    });

    document.querySelectorAll('[data-essayer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = TOUTES_PIECES.find((x) => x.id === btn.dataset.essayer);
        if (!p || p.stock === 'rupture') return;
        composition[p.slot] = {
          piece: p,
          taille: p.taillesDispo[Math.min(1, p.taillesDispo.length - 1)] || p.taillesDispo[0],
          couleur: p.couleurs[0] || ''
        };
        rendreSalon();
        document.getElementById('salon').scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    });

    rendreSalon();

    /* F. CABINETS DE CURIOSITÉS (Tiroirs à ouvrir) */
    const cabinetsGrille = document.getElementById('cabinets-grille');
    CURIOSITES_MAISON.forEach((c, idx) => {
      const carte = document.createElement('article');
      carte.className = 'tiroir-carte';
      const idPlateau = 'tiroir-plateau-' + idx;
      const ouvertDefaut = idx === 0;
      carte.innerHTML =
        '<button class="tiroir-poignee" type="button" aria-expanded="' + String(ouvertDefaut) + '" aria-controls="' + idPlateau + '">' +
          '<span>' +
            '<span class="tiroir-poignee__sous">' + c.tiroir + '</span>' +
            '<span class="tiroir-poignee__titre">' + c.nom + '</span>' +
          '</span>' +
          '<span class="tiroir-poignee__bouton" aria-hidden="true">+</span>' +
        '</button>' +
        '<div class="tiroir-plateau" id="' + idPlateau + '" data-ambiance="' + c.ambiance + '"' + (ouvertDefaut ? '' : ' hidden') + '>' +
          '<img class="tiroir-plateau__img" src="' + c.photo + '" alt="' + c.nom + '" width="560" height="560" loading="lazy">' +
          '<p class="prix-fin">' + fcfa(prixPiece(c)) + ' · ' + (STOCK_TEXTE[c.stock] || 'En boutique') + '</p>' +
          '<p class="tiroir-plateau__desc">' + c.description + ' (' + c.matiere + ')</p>' +
          '<div class="tiroir-plateau__actions">' +
            (c.stock !== 'rupture'
              ? '<button class="btn-champagne" type="button" data-curiosite-salon="' + c.id + '">Ajouter au salon</button>'
              : '') +
            '<a class="btn-ligne" href="' + waHref('Bonjour ! Je souhaite des renseignements sur : ' + c.nom) + '">Réserver via WhatsApp</a>' +
            '<button class="lien-discret" type="button" data-ouvrir-tailles="' + c.nom + '">Guide des tailles (cm)</button>' +
          '</div>' +
        '</div>';

      const poignee = carte.querySelector('.tiroir-poignee');
      const plateau = carte.querySelector('.tiroir-plateau');
      poignee.addEventListener('click', () => {
        const ouvert = poignee.getAttribute('aria-expanded') === 'true';
        poignee.setAttribute('aria-expanded', String(!ouvert));
        plateau.hidden = ouvert;
      });

      const btnAjoutSalon = carte.querySelector('[data-curiosite-salon]');
      if (btnAjoutSalon) {
        btnAjoutSalon.addEventListener('click', () => {
          composition.accessoire = { piece: c, taille: c.taillesDispo[0] || 'TU', couleur: c.couleurs[0] || '' };
          rendreSalon();
          document.getElementById('salon').scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
        });
      }
      cabinetsGrille.appendChild(carte);
    });

    /* G. ATELIER SUR MESURE + PIED DE PAGE */
    document.getElementById('btn-atelier-rdv').href = waHref(
      'Bonjour ! Je souhaite prendre rendez-vous à l’atelier sur mesure / retouches.'
    );

    const coordList = document.getElementById('footer-coordonnees');
    coordList.innerHTML =
      '<li>Adresse : ' + BOUTIQUE_MAISON.adresse + '</li>' +
      '<li>WhatsApp : <a href="' + waHref('Bonjour !') + '">+' + BOUTIQUE_MAISON.whatsapp + '</a></li>' +
      '<li>Téléphone : ' + BOUTIQUE_MAISON.telephoneAffiche + '</li>' +
      '<li>E-mail : <a href="mailto:' + BOUTIQUE_MAISON.email + '">' + BOUTIQUE_MAISON.email + '</a></li>';

    const horList = document.getElementById('footer-horaires');
    BOUTIQUE_MAISON.horaires.forEach((h) => {
      const li = document.createElement('li');
      if (h.index === statut.jourIndex) li.className = 'est-aujourdhui';
      li.innerHTML = '<span>' + h.jour + '</span><span>' + h.texte + '</span>';
      horList.appendChild(li);
    });

    const resList = document.getElementById('footer-reseaux');
    BOUTIQUE_MAISON.reseaux.forEach((r) => {
      const li = document.createElement('li');
      li.innerHTML = r.url
        ? r.nom + ' : <a href="' + r.url + '" target="_blank" rel="noopener">' + r.label + '</a>'
        : r.nom + ' : ' + r.label;
      resList.appendChild(li);
    });
  }

  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => setTimeout(hydraterSectionsBasses, 0));
  } else {
    setTimeout(hydraterSectionsBasses, 0);
  }

  /* ------------------------------------------------------------------------
     H. MODALE GUIDE DES TAILLES (cm)
     ------------------------------------------------------------------------ */
  const modale = document.getElementById('modale-tailles');
  const modaleCtx = document.getElementById('modale-tailles-contexte');
  const btnFermerModale = document.getElementById('btn-fermer-tailles');
  let dernierFocus = null;

  document.addEventListener('click', (e) => {
    const declencheur = e.target.closest('[data-ouvrir-tailles]');
    if (!declencheur || !modale) return;
    dernierFocus = declencheur;
    const nomPiece = declencheur.getAttribute('data-ouvrir-tailles');
    modaleCtx.textContent = nomPiece
      ? 'Repères en cm pour « ' + nomPiece + ' ». En cas d’hésitation, indiquez vos mensurations sur WhatsApp.'
      : 'Mesures à plat indicatives en cm. En cas d’hésitation, précisez-le sur WhatsApp.';
    modale.showModal();
    btnFermerModale.focus();
  });

  if (btnFermerModale && modale) {
    const fermer = () => {
      modale.close();
      if (dernierFocus) dernierFocus.focus();
    };
    btnFermerModale.addEventListener('click', fermer);
    modale.addEventListener('click', (e) => { if (e.target === modale) fermer(); });
  }
});
