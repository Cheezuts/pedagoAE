/* Nom du site : à changer ici uniquement */
const NOM = 'Pedago AE';

/* Textes de la C1, tirés de contenue.txt.
   Chaque partie a une animation du même nom dans animations.js (champ "anim"). */

const MODULES = [
  {
    id: 'installation',
    titre: 'Installation',
    lecons: [
      {
        id: 'siege', titre: 'Le siège',
        parties: [
          { anim: 'hauteur', titre: 'La hauteur',
            points: ['Tes yeux sont au niveau de l’horizon, au milieu du pare-brise.', 'Tu vois bien la route et le tableau de bord.'] },
          { anim: 'profondeur', titre: 'La profondeur',
            points: ['Appuie à fond sur la pédale.', 'Ta jambe reste légèrement fléchie.'],
            conseil: 'Trop près ou trop loin, tu perds en précision.' },
          { anim: 'dossier', titre: 'Le dossier',
            points: ['Ton dos et tes épaules sont bien contre le dossier.', 'Bras tendu, ton poignet atteint le haut du volant.'],
            conseil: 'Ni trop incliné en arrière, ni trop droit.' },
          { anim: 'appuitete', titre: 'L’appui-tête',
            points: ['Le milieu de l’appui-tête est à hauteur de tes yeux.', 'Il est proche de l’arrière de ta tête.'],
            conseil: 'Il te protège en cas de choc par l’arrière.' }
        ]
      },
      {
        id: 'volant', titre: 'Le volant',
        parties: [
          { anim: 'cuisses', titre: 'L’espace pour les jambes',
            points: ['Le volant ne touche pas tes cuisses.', 'Garde un petit espace pour bouger les jambes.'] },
          { anim: 'poignets', titre: 'La distance',
            points: ['Dos contre le siège, tends les bras.', 'Pose les poignets sur le haut du volant.', 'Tes mains retombent derrière le volant, poignets cassés.'] },
          { anim: 'compteurs', titre: 'Les compteurs',
            points: ['Tu dois pouvoir lire tous les compteurs.', 'Le volant ne les cache pas.'],
            conseil: 'Sinon, ajuste le volant ou le siège.' }
        ]
      },
      {
        id: 'retroviseurs', titre: 'Les rétroviseurs',
        parties: [
          { anim: 'retroExt', titre: 'Le rétroviseur extérieur',
            points: ['Regarde le rétroviseur extérieur, côté conducteur.', 'Tu vois la poignée de la porte arrière dans le coin inférieur le plus proche de toi.', 'Environ 1/8 de la voiture est visible.'] },
          { anim: 'retroInt', titre: 'Le rétroviseur intérieur',
            points: ['Tu dois voir toute la vitre arrière.'] }
        ]
      },
      {
        id: 'ceinture', titre: 'La ceinture',
        parties: [
          { anim: 'sangle', titre: 'La sangle du haut',
            points: ['La sangle passe sur l’épaule.', 'Elle ne passe jamais sur le cou.'] },
          { anim: 'bassin', titre: 'La partie basse',
            points: ['La partie basse passe sur le bassin.', 'Elle est bien tendue.'],
            conseil: 'Vérifie que la ceinture n’est pas torsadée.' }
        ]
      },
      {
        id: 'portes', titre: 'Les portes',
        parties: [
          { anim: 'portes', titre: 'La fermeture des portes',
            points: ['Vérifie que toutes les portes sont bien fermées.'] }
        ]
      },
      {
        id: 'passagers', titre: 'Les passagers',
        parties: [
          { anim: 'passagers', titre: 'Tout le monde est attaché ?',
            points: ['Avant de partir, pose la question à voix haute.', 'Vérifie à l’avant et à l’arrière.'] }
        ]
      }
    ],
    quiz: [
      { q: 'Ton siège est à la bonne hauteur quand tes yeux sont…',
        choix: ['Juste au-dessus du volant', 'Au niveau de l’horizon, au milieu du pare-brise', 'Le plus près possible du toit'], ok: 1,
        exp: 'À cette hauteur, tu vois bien la route et le tableau de bord.' },
      { q: 'Tu appuies à fond sur la pédale. Comment est ta jambe ?',
        choix: ['Légèrement fléchie', 'Complètement tendue', 'Pliée, le genou contre le volant'], ok: 0,
        exp: 'Trop près ou trop loin, tu perds en précision.' },
      { q: 'Où se place le milieu de l’appui-tête ?',
        choix: ['Au niveau de la nuque', 'Au-dessus de la tête', 'À hauteur des yeux'], ok: 2,
        exp: 'Proche de l’arrière de ta tête, il te protège en cas de choc par l’arrière.' },
      { q: 'Dos contre le siège et bras tendus, qu’est-ce qui repose sur le haut du volant ?',
        choix: ['Le bout des doigts', 'Les poignets', 'Les coudes'], ok: 1,
        exp: 'Tes mains retombent derrière le volant, poignets cassés.' },
      { q: 'Dans le rétroviseur extérieur côté conducteur, quelle part de ta voiture vois-tu ?',
        choix: ['Environ 1/8', 'Environ la moitié', 'Rien du tout'], ok: 0,
        exp: 'La poignée de la porte arrière apparaît dans le coin inférieur le plus proche de toi.' },
      { q: 'Où passe la ceinture ?',
        choix: ['Sur le cou et le ventre', 'Sous le bras et sur le bassin', 'Sur l’épaule et sur le bassin'], ok: 2,
        exp: 'Jamais sur le cou, bien tendue et sans torsade.' }
    ]
  },
  {
    id: 'regard',
    titre: 'Regard et volant',
    lecons: [
      {
        id: 'regard', titre: 'Le regard',
        parties: [
          { anim: 'guide', titre: 'Le regard te guide',
            points: ['Regarde loin, là où tu veux aller.', 'Ton regard revient vers toi, puis repart au loin : il fait des allers-retours.', 'Tes mains suivent ton regard, et la voiture suit tes mains.'],
            conseil: 'Si tu fixes l’arbre, tu vas vers l’arbre.' },
          { anim: 'loinpres', titre: 'Où je vais, où je suis',
            points: ['Regarde loin devant : c’est là où tu vas.', 'Reviens un instant plus près : c’est là où tu es.', 'Puis repars au loin.'] },
          { anim: 'mobile', titre: 'Jamais de regard fixe',
            points: ['Ton regard bouge tout le temps.', 'Devant, sur les côtés, dans les rétroviseurs, sur les compteurs.'],
            conseil: 'Un regard fixe ne voit pas ce qui arrive sur les côtés.' }
        ]
      }
    ],
    quiz: [
      { q: 'Dans un virage, où regardes-tu ?',
        choix: ['Le capot', 'L’arbre au bord de la route', 'Là où tu veux aller'], ok: 2,
        exp: 'Regarde loin, avec des allers-retours vers toi : tes mains et la voiture suivent.' },
      { q: 'Comment places-tu ton regard sur la route ?',
        choix: ['Loin devant, avec de brefs retours plus près', 'Toujours juste devant le capot', 'Toujours sur les compteurs'], ok: 0,
        exp: 'Loin, c’est là où tu vas. Près, c’est là où tu es.' },
      { q: 'Tu suis une voiture. Que fais-tu de ton regard ?',
        choix: ['Tu fixes ses feux', 'Tu le fais bouger : devant, côtés, rétroviseurs', 'Tu fixes la ligne blanche'], ok: 1,
        exp: 'Jamais de regard fixe : tu raterais ce qui arrive sur les côtés.' }
    ]
  }
];

const A_VENIR = [
  { code: 'C2', titre: 'Circuler dans des conditions normales' },
  { code: 'C3', titre: 'Conditions difficiles et partage de la route' },
  { code: 'C4', titre: 'Conduite autonome, sûre et économique' }
];
