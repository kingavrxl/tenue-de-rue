# Guide rapide — Ajouter une pièce ou une catégorie (« La Maison »)

Ce dossier (`la-maison/`) contient un site statique 100 % autonome :
- `index.html` : structure de la maison (ouverture, défilé, matières, salon, curiosités, atelier, pied de page)
- `style.css` : identité visuelle (ivoire `#F6F1E9`, encre `#111111`, vert `#1F3B33`, champagne `#B89B72`)
- `main.js` : données de la boutique, pièces du défilé, tiroirs de curiosités et interactions
- `img/` : visuels produits et vues macro tissus au format **WebP**

---

## 1. Compléter vos coordonnées réelles

Ouvrez `main.js` et modifiez l'objet `BOUTIQUE_MAISON` (lignes 11 à 32) :
- `quartierVille` : ex. `'Akpakpa PK3 · Cotonou, Bénin'`
- `adresse`, `telephoneAffiche`, `email`, `reseaux`
- `whatsapp` : uniquement les chiffres au format international sans `+` ni espaces (ex. `'2290167688994'`)
- `horaires` : le site met à jour automatiquement le badge *Ouverte / Fermée* et referme le rideau à moitié hors horaires (ajoutez `?preview=ferme` à l'URL pour tester l'état fermé à tout moment).

---

## 2. Ajouter une nouvelle pièce au Défilé et au Salon d'essayage

1. **Préparer 2 images `.webp`** dans `img/` (idéalement `640×800`, < 150 Ko) :
   - La photo de la pièce : ex. `img/look-veste-lin-sable.webp`
   - La vue macro du tissu : ex. `img/macro-lin-sable.webp`
2. **Ajouter un bloc dans `CATALOGUE_MAISON`** dans `main.js` :

```js
{
  id: 'veste-lin-sable',
  look: 'Look N° 09',
  nom: 'Veste droite en lin — sable',
  slot: 'haut',                     // 'haut' | 'bas' | 'accessoire'
  silhouetteType: 'ensemble',       // 'body' | 'ensemble' | 'jogger' | 'baggy'
  categorie: 'Vestes',              // Nom de catégorie (libre)
  prixFcfa: 25000,                  // Prix en FCFA (entier) : 25000 = 25 000 FCFA
  couleurs: ['Sable', 'Noir'],
  couleurHex: '#D8CBB8',            // Couleur affichée sur la silhouette du salon
  taillesDispo: ['S', 'M', 'L'],
  stock: 'en_stock',                // 'en_stock' | 'dernieres_tailles' | 'rupture'
  photo: 'img/look-veste-lin-sable.webp',
  macro: 'img/macro-lin-sable.webp',
  fondPodium: '#EFE7DA',            // Teinte du podium au passage du défilé
  themeSombre: false,               // true si fondPodium est foncé (ex. #1F3B33)
  matiere: {
    composition: '100 % lin lavé 260 g/m²',
    entretien: 'Lavage 30 °C cycle délicat',
    sensation: 'Frais'              // 'Frais' | 'Fluide' | 'Structuré'
  },
  description: 'Coupe droite non doublée, boutonnage corne.'
}
```

La pièce apparaît aussitôt dans le **Défilé horizontal**, avec son fond podium, sa fiche matière, son toucher macro et son essayage dans le **Salon**.

---

## 3. Ajouter une pièce ou une nouvelle catégorie aux Cabinets de curiosités

1. Placez une photo carrée WebP (`560×560`) dans `img/`, ex. `img/curiosite-sac-cuir.webp`.
2. Ajoutez un objet dans `CURIOSITES_MAISON` dans `main.js` :

```js
{
  id: 'sac-besace-cuir',
  tiroir: 'Tiroir IV · Maroquinerie', // Nouveau nom de catégorie / tiroir
  categorie: 'Maroquinerie',
  ambiance: 'velours-vert',           // 'velours-vert' | 'papier-encre' | 'velours-bronze'
  nom: 'Besace souple — cuir grainé',
  slot: 'accessoire',
  silhouetteType: 'casquette',        // ou ajoutez un tracé SVG dans dessinerSilhouette()
  prixFcfa: 15000,
  couleurs: ['Cognac'],
  taillesDispo: ['TU'],
  stock: 'en_stock',
  photo: 'img/curiosite-sac-cuir.webp',
  matiere: 'Cuir pleine fleur tannage végétal',
  description: 'Bandoulière réglable, doublure coton écru.'
}
```

> Pour personnaliser l'ambiance visuelle d'un nouveau tiroir, ajoutez une classe CSS `.tiroir-plateau[data-ambiance="votre-nom"]` dans `style.css`.
