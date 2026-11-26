/* ============================================================
   analytics.js — stub mesure d'audience sans cookies (Umami)
   Ne charge RIEN tant que window.BOUTIQUE.mesure est vide.
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const m = window.BOUTIQUE && window.BOUTIQUE.mesure;
  if (!m || !m.umami_script_url || !m.umami_site_id) return;
  const url = String(m.umami_script_url).trim();
  const id = String(m.umami_site_id).trim();
  if (!url || !id || (!url.startsWith('https://') && !url.startsWith('/'))) return;

  const s = document.createElement('script');
  s.defer = true;
  s.src = url;
  s.setAttribute('data-website-id', id);
  document.head.appendChild(s);
});
