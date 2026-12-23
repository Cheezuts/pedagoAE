# Pedago AE : fiche de style « Bande dessinée »

## Consigne pour Claude Code
Continue le projet Pedago AE (site mobile-first qui prépare les élèves d’une auto-école avant leurs leçons de conduite, tout en français, tutoiement, ton encourageant) en appliquant ce style à tous les écrans. Le fichier `cap-permis-reference-BD.html` montre les quatre écrans de référence : il fait foi pour les dimensions, les espacements et le dessin. Ses textes et ses états sont des exemples de maquette, pas le contenu final.

## Intention
Une BD claire et joyeuse : contours noirs, aplats francs, ombres décalées, bulles. Chaque réglage de conduite se lit comme une case. La lisibilité passe avant la décoration.

## Couleurs
| Rôle | Valeur |
|---|---|
| Encre (texte, contours, ombres) | `#14121f` |
| Blanc (cartes, boutons secondaires) | `#ffffff` |
| Vert d’action (boutons principaux, bonne réponse) | `#8ff0b5`, texte encre |
| Vert de progression (barres) | `#2fbf71` |
| Jaune (bulles, encarts, numéros) | `#ffd60a` |
| Rouge (carrosserie, repères, étapes franchies) | `#e63946` et `#c81e2c` |
| Bleu ciel | `#8fd6f7` |
| Carte conseil | `#d9f3ff` |
| Module verrouillé | `#e8e6ee` |

Fond de chaque écran : accueil `#ffd60a`, leçon `#fff6d6`, quiz `#8fd6f7`, parcours `#ff8a80`.

## Trame à points
```css
background-image: radial-gradient(#14121f1f 1.3px, transparent 1.4px);
background-size: 11px 11px;
```

## Typographie
- Titres, boutons, bulles, numéros : **Bangers** (boutons 21px, espacement 1px ; titres 30 à 46px).
- Texte courant : **Nunito** 700 à 900, 15 à 20px, interligne 1.45.
- Polices Google Fonts, à héberger avec le site de préférence (RGPD).

## Composants
- **Carte et bouton** : bordure `3px solid #14121f`, rayon 14px, ombre `4px 4px 0 #14121f` (sans flou).
- **Bouton principal** : hauteur 54px, fond `#8ff0b5`, texte encre.
- **Bouton secondaire** : mêmes dimensions, fond blanc.
- **Logo** : cartouche blanc incliné de -2°.
- **Puces de leçon** : rond jaune de 30px, contour 2.5px, numéro en Bangers.
- **Progression des slides** : segments de 9px, rouges quand franchis, blancs sinon.
- **Quiz** : réponses en cartes avec lettre A, B, C ; la bonne passe au vert avec une coche.
- **Module à venir** : carte grisée, mention « À venir ».
- Mise en page : une colonne, marges 24px, espacement 16px, action principale en bas.

## Illustrations (SVG, sans image externe)
- viewBox `0 0 300 240`, dans une case à bordure épaisse.
- Contours encre de 2.5 à 3px, extrémités arrondies, aplats sans dégradé.
- Décor : habitacle vu de côté (toit et montant rouges), ville et arbre à travers le pare-brise, trame à points dans le ciel.
- Personnage de profil : pull jaune, jean `#2756a8`, cheveux `#6b3a1f`, peau `#ffd2a6`, sourire, ceinture.
- Siège `#3d5a80`, tableau de bord `#4a4e69` avec compteurs.
- Zone à regarder : cercle pointillé rouge sur halo blanc.
- Bulle en étoile jaune avec un mot court (« PARFAIT ! »).
- Une illustration par partie de la leçon, avec le même personnage.

## Animations (à créer, les maquettes sont fixes)
- Boucle de 6 s : erreur, bon réglage, erreur inverse, avec pause sur le bon réglage.
- La bulle apparaît quand le réglage est bon.
- Boutons Pause et Rejouer ; animations coupées si `prefers-reduced-motion`.
- Au clic, le bouton s’enfonce (décalage de 4px, ombre supprimée).

## Accessibilité
Contraste AA, cibles tactiles d’au moins 44px, focus visible, texte alternatif sur chaque illustration, bonne ou mauvaise réponse signalée par un symbole et un texte, pas seulement par la couleur.

## À définir
Mode sombre : non dessiné pour ce style.
