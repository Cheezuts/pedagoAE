/* Illustrations animées en SVG, dessinées par le code.
   Une scène = { alt, etats, bulle, fond, dessin(t, k) }
     t : temps dans la boucle, de 0 à 6 s
     k : réglage, -1 = erreur, 0 = bon réglage, 1 = erreur inverse */

const DUREE = 6;
const T_BON = 3; // instant où le bon réglage est affiché (image fixe)
const C = {
  encre: '#14121f', blanc: '#ffffff', vert: '#8ff0b5', vertF: '#2fbf71', jaune: '#ffd60a',
  rouge: '#e63946', rougeF: '#c81e2c', ciel: '#8fd6f7', siege: '#3d5a80', bord: '#4a4e69',
  jean: '#2756a8', cheveux: '#6b3a1f', peau: '#ffd2a6', sangle: '#2b2d42', herbe: '#7fd99a',
  route: '#8d90a5', porte: '#d5dcea'
};

/* ---------- Outils ---------- */
const mix = (a, b, u) => a + (b - a) * u;
const borne = (u) => Math.max(0, Math.min(1, u));
const doux = (u) => { u = borne(u); return u * u * (3 - 2 * u); };
const rampe = (t, a, b) => doux((t - a) / (b - a));
const trois = (k, erreur, bon, inverse) => k < 0 ? mix(bon, erreur, -k) : mix(bon, inverse, k);
const rad = (d) => d * Math.PI / 180;

function reglage(t) {
  if (t < 1.3) return -1;
  if (t < 1.8) return -1 + rampe(t, 1.3, 1.8);
  if (t < 4.2) return 0;
  if (t < 4.7) return rampe(t, 4.2, 4.7);
  if (t < 5.6) return 1;
  return 1 - 2 * rampe(t, 5.6, 6);
}

const forme = (d, fill = 'none', w = 2.8, plus = '') =>
  `<path d="${d}" fill="${fill}" stroke="${C.encre}" stroke-width="${w}" ${plus}/>`;
const rond = (x, y, r, fill, w = 2.8) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${C.encre}" stroke-width="${w}"/>`;
const boite = (x, y, w, h, r, fill, e = 2.8) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${C.encre}" stroke-width="${e}"/>`;
/* Trait épais avec contour encre : bras, jambes, montants… */
const tube = (d, w, fill) =>
  `<path d="${d}" fill="none" stroke="${C.encre}" stroke-width="${w + 5.6}"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}"/>`;
const ligne = (pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');
const texte = (x, y, s, taille = 15, fill = C.encre) =>
  `<text x="${x}" y="${y}" font-family="Bangers" font-size="${taille}" text-anchor="middle" letter-spacing=".5" fill="${fill}">${s}</text>`;
const groupe = (tr, s) => `<g transform="${tr}">${s}</g>`;

const zone = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="6.5"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.rouge}" stroke-width="3" stroke-dasharray="6 6"/>`;
const pointille = (x1, y1, x2, y2) =>
  `<path d="M${x1},${y1}L${x2},${y2}" stroke="#fff" stroke-width="6"/><path d="M${x1},${y1}L${x2},${y2}" stroke="${C.rouge}" stroke-width="3" stroke-dasharray="6 6"/>`;

function bulle(x, y, mots, echelle, fill = C.jaune) {
  if (echelle <= 0) return '';
  const rx = mots.length * 5.2 + 13, n = 28, pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI, q = i % 2 ? 0.8 : 1.06;
    pts.push([Math.cos(a) * rx * q, Math.sin(a) * 25 * q]);
  }
  return groupe(`translate(${x} ${y}) rotate(-5) scale(${echelle})`, forme(ligne(pts) + 'Z', fill) + texte(0, 6.5, mots, 18));
}
/* Apparition avec un léger rebond */
const pop = (t, debut, fin) => {
  if (t < debut || t > fin) return 0;
  const u = borne((t - debut) / 0.3);
  return u < 0.7 ? u / 0.7 * 1.15 : mix(1.15, 1, (u - 0.7) / 0.3);
};

const badge = (x, y, ok) => rond(x, y, 11, ok ? C.vert : C.blanc, 2.5) +
  `<path d="${ok ? `M${x - 5},${y}l4,4l6,-8` : `M${x - 4},${y - 4}l8,8m0,-8l-8,8`}" fill="none" stroke="${ok ? C.encre : C.rougeF}" stroke-width="3"/>`;

/* Cadenas du tableau de bord : fermé et vert, ou ouvert et rouge */
const cadenas = (ferme) => {
  const f = ferme ? C.vert : C.rouge;
  return `<path d="${ferme ? 'M-6,-2V-8a6,6,0,0,1,12,0V-2' : 'M-6,-2V-11a6,6,0,0,1,12,0V-9'}" fill="none" stroke="${f}" stroke-width="4"/>` +
    `<rect x="-11" y="-3" width="22" height="17" rx="4" fill="${f}"/><path d="M0,4V8" stroke="${C.encre}" stroke-width="4"/>`;
};

/* Deux segments articulés (bras, jambe). Hors de portée : membre tendu qui n'atteint pas la cible. */
function articule(a, b, l1, l2, sens) {
  let dx = b[0] - a[0], dy = b[1] - a[1];
  const reel = Math.hypot(dx, dy), d = Math.min(reel, l1 + l2 - 0.5);
  dx /= reel; dy /= reel;
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * sens;
  return { milieu: [a[0] + dx * m + dy * h, a[1] + dy * m - dx * h], bout: [a[0] + dx * d, a[1] + dy * d] };
}

/* ---------- Habitacle vu de côté ---------- */
const TRAME = `<defs><pattern id="trame" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.5" fill="${C.encre}" fill-opacity=".14"/></pattern></defs>`;
const CIEL = `<rect x="-5" y="-5" width="310" height="250" fill="${C.ciel}"/><rect x="-5" y="-5" width="310" height="250" fill="url(#trame)"/>`;
const arbre = (x, y, s = 1) => groupe(`translate(${x} ${y}) scale(${s})`,
  tube('M0,0V-16', 5, '#a5673f') + forme('M-15,-18Q-22,-32,-9,-37Q0,-50,10,-37Q22,-32,15,-18Q0,-10,-15,-18Z', C.vertF));
const immeuble = (x, y, w, h, f) => boite(x, y - h, w, h, 1, f, 2.5) +
  Array.from({ length: Math.floor(h / 15) }, (_, i) => `<path d="M${x + 5},${y - h + 9 + i * 13}h${w - 10}" stroke="${C.encre}" stroke-width="3" stroke-dasharray="4 5" stroke-linecap="butt"/>`).join('');

const HABITACLE = CIEL +
  immeuble(218, 78, 22, 40, C.blanc) + immeuble(240, 78, 26, 58, '#ffb4a2') + immeuble(266, 78, 20, 34, C.jaune) +
  forme('M-5,78H305V245H-5Z', C.herbe) + arbre(286, 94, 0.8) +
  forme('M-5,132H250V240H-5Z', C.porte) + boite(22, 146, 34, 9, 4, C.blanc, 2.5) +
  forme('M248,110L305,120V245H244Z', C.rouge) + forme('M-5,226H305V245H-5Z', C.rougeF) +
  tube('M-10,14H152Q172,14,184,28L254,108', 9, C.rouge) +
  tube('M246,164L232,194', 4, C.bord) +
  forme('M206,116Q206,104,217,102L250,104L262,116L257,172L238,164Q228,144,212,138Z', C.bord) +
  rond(219, 119, 6.5, C.blanc, 2) + rond(236, 120, 6.5, C.blanc, 2) +
  forme('M219,119l3,-3M236,120l-3,-3', 'none', 2) +
  tube('M226,196L234,212', 4, C.sangle);

function teteProfil(x, y, angle, content) {
  return groupe(`translate(${x} ${y}) rotate(${angle})`,
    forme('M14,-12Q19,-4,18,0L23,5Q22,8,18,8Q17,18,4,19Q-14,19,-18,2Q-18,-18,0,-19Q10,-19,14,-12Z', C.peau) +
    forme('M16,-12Q12,-27,-6,-24Q-26,-20,-21,7Q-16,11,-11,5Q-12,-6,-3,-8Q8,-7,16,-12Z', C.cheveux) +
    rond(-6, 3, 4, C.peau, 2.2) +
    `<ellipse cx="11" cy="-1" rx="2" ry="3.2" fill="${C.encre}"/>` +
    forme(content ? 'M7,10Q12,15,16,10' : 'M8,13Q12,9,16,12', 'none', 2.4));
}

/* p : siège (sx, sh, dos), appui-tête (at, atLoin), volant (vx, vy), main 'poignet' ou 'tenue' */
function conducteur(p) {
  const q = Object.assign({ sx: 0, sh: 0, dos: 14, at: 0, atLoin: 0, vx: 0, vy: 0, main: 'tenue', content: true }, p);
  const a = rad(q.dos), haut = [-Math.sin(a), -Math.cos(a)], arr = [-Math.cos(a), Math.sin(a)];
  const hanche = [95 + q.sx, 178 - q.sh];
  const epaule = [hanche[0] + haut[0] * 72, hanche[1] + haut[1] * 72];
  const pente = q.dos * 0.55;
  const tete = [epaule[0] - Math.sin(rad(pente)) * 38 + 6, epaule[1] - Math.cos(rad(pente)) * 38];
  const oeil = [tete[0] + 11, tete[1] - 1];
  const appui = [tete[0] - 33 - q.atLoin, tete[1] - 1 - q.at];
  const hautDos = [epaule[0] + arr[0] * 25 + haut[0] * 2, epaule[1] + arr[1] * 25 + haut[1] * 2];
  const vol = [184 + q.vx, 116 + q.vy], vHaut = [vol[0] + 9, vol[1] - 20], vBas = [vol[0] - 9, vol[1] + 20];
  const jambe = articule(hanche, [211, 202], 70, 64, 1);
  const cible = q.main === 'poignet' ? [vHaut[0] - 1, vHaut[1] - 7] : [vol[0] - 5, vol[1] - 2];
  const bras = articule(epaule, cible, 58, 58, -1);
  const pied = jambe.bout, poignet = bras.bout;
  const atteint = Math.hypot(poignet[0] - cible[0], poignet[1] - cible[1]) < 3;
  const doigts = q.main === 'poignet' && atteint ? [poignet[0] + 11, poignet[1] + 9] : [poignet[0] + 9, poignet[1] - 1];

  const svg =
    tube(ligne([[40, 220], [165, 220]]), 2, C.blanc) +
    tube(ligne([[hanche[0] + 4, hanche[1] + 26], [hanche[0] + 4, 218]]), 8, C.bord) +
    tube(ligne([[hanche[0] + 38, hanche[1] + 24], [hanche[0] + 38, 218]]), 8, C.bord) +
    tube(ligne([hautDos, appui]), 2, C.blanc) +
    tube(ligne([[appui[0] - haut[0] * 9, appui[1] - haut[1] * 9], [appui[0] + haut[0] * 9, appui[1] + haut[1] * 9]]), 13, C.siege) +
    tube(ligne([[hanche[0] + arr[0] * 25, hanche[1] + arr[1] * 25 + 10], hautDos]), 17, C.siege) +
    tube(ligne([[hanche[0] - 16, hanche[1] + 21], [hanche[0] + 48, hanche[1] + 17]]), 13, C.siege) +
    tube(ligne([[epaule[0] + 2, epaule[1] - 6], [tete[0] - 3, tete[1] + 12]]), 9, C.peau) +
    tube(ligne([hanche, epaule]), 27, C.jaune) +
    `<path d="${ligne([[epaule[0] - 9, epaule[1] - 13], [epaule[0] + 11, epaule[1] + 14], [hanche[0] + 13, hanche[1] - 9]])}" fill="none" stroke="${C.sangle}" stroke-width="6"/>` +
    teteProfil(tete[0], tete[1], -pente * 0.25, q.content) +
    tube(ligne([hanche, jambe.milieu, pied]), 18, C.jean) +
    tube(ligne([[pied[0] - 1, pied[1] + 9], [pied[0] + 11, pied[1] + 1]]), 8, C.blanc) +
    tube(ligne([vol, [222, 124]]), 6, C.bord) +
    tube(ligne([vBas, vHaut]), 5, C.sangle) +
    tube(ligne([poignet, doigts]), 6, C.peau) +
    tube(ligne([epaule, bras.milieu, poignet]), 11, '#ffe45c');
  return { svg, oeil, tete, appui, genou: jambe.milieu, poignet, pied, vol, vHaut, vBas };
}

/* ---------- Personnage de face (ceinture, passagers) ---------- */
function buste(pull, cheveux, peau, content = true) {
  return forme('M112,240Q104,150,100,126Q102,102,132,98L168,98Q198,102,200,126Q196,150,188,240Z', pull) +
    boite(138, 76, 24, 30, 9, peau) +
    forme('M121,48Q121,22,150,22Q179,22,179,48Q179,84,150,86Q121,84,121,48Z', peau) +
    forme('M119,52Q112,10,150,10Q188,10,181,52Q176,34,160,32Q134,36,126,32Q122,40,119,52Z', cheveux) +
    `<ellipse cx="139" cy="54" rx="2.6" ry="4" fill="${C.encre}"/><ellipse cx="161" cy="54" rx="2.6" ry="4" fill="${C.encre}"/>` +
    forme(content ? 'M138,67Q150,78,162,67' : 'M140,71Q150,65,160,71', 'none', 2.8);
}

/* Bande de ceinture, avec torsade possible (tours = nombre de demi-tours) */
function sangle(p0, p1, tours) {
  const n = 48, L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const nx = -(p1[1] - p0[1]) / L * 7.5, ny = (p1[0] - p0[0]) / L * 7.5;
  const g = [], d = [];
  let s = '';
  for (let i = 0; i <= n; i++) {
    const u = i / n, c = Math.cos(tours * Math.PI * u), x = mix(p0[0], p1[0], u), y = mix(p0[1], p1[1], u);
    g.push([x + nx * c, y + ny * c]); d.push([x - nx * c, y - ny * c]);
    if (i) {
      const f = c > 0 ? C.bord : '#b9bdd6';
      s += `<path d="${ligne([g[i - 1], g[i], d[i], d[i - 1]])}Z" fill="${f}" stroke="${f}" stroke-width=".6"/>`;
    }
  }
  return s + forme(ligne(g), 'none', 2.5) + forme(ligne(d), 'none', 2.5);
}

const FOND_SIEGE = CIEL + boite(104, 2, 92, 74, 20, C.siege) + forme('M72,245Q66,120,86,92Q104,76,150,76Q196,76,214,92Q234,120,228,245Z', C.siege);

function ceinture(haut, bas, tours, content) {
  const boucle = [98, 206];
  return buste(C.jaune, C.cheveux, C.peau, content) +
    tube('M108,122Q88,160,92,206', 17, '#ffe45c') + tube('M192,122Q212,160,208,206', 17, '#ffe45c') +
    forme('M103,196Q150,206,197,196L214,245H86Z', C.jean) + forme('M150,216V245', 'none', 2.5) +
    tube(`M${boucle[0] + 6},${boucle[1]}Q150,${bas},203,204`, 10, C.bord) +
    sangle([244, 44], haut, 0) + sangle(haut, boucle, tours) +
    boite(boucle[0] - 13, boucle[1] - 9, 22, 20, 4, C.rouge);
}

/* ---------- Vue du conducteur ---------- */
function volantFace(x, y, r, angle, mains = true) {
  const m = (dx) => groupe(`translate(${dx} 0)`, tube('M0,-7V7', 11, C.peau) + forme('M-5,-2h9M-5,4h9', 'none', 1.8));
  return groupe(`translate(${x} ${y}) rotate(${angle})`,
    `<circle r="${r}" fill="none" stroke="${C.encre}" stroke-width="15"/><circle r="${r}" fill="none" stroke="${C.sangle}" stroke-width="9.5"/>` +
    `<circle r="${r}" fill="none" stroke="#6d7090" stroke-width="2"/>` +
    tube(`M${-r + 6},0H${r - 6}M0,0V${r - 6}`, 7, C.bord) + boite(-r * 0.32, -r * 0.24, r * 0.64, r * 0.5, 8, C.bord) +
    (mains ? m(-r) + m(r) : ''));
}
const cadran = (x, y, r, a) => rond(x, y, r, C.blanc) +
  `<path d="M${x},${y}L${x + Math.cos(rad(a)) * r * 0.7},${y + Math.sin(rad(a)) * r * 0.7}" stroke="${C.rouge}" stroke-width="3"/>` +
  Array.from({ length: 7 }, (_, i) => { const b = rad(150 + i * 40); return `<path d="M${x + Math.cos(b) * r * 0.74},${y + Math.sin(b) * r * 0.74}L${x + Math.cos(b) * r * 0.88},${y + Math.sin(b) * r * 0.88}" stroke="${C.encre}" stroke-width="2"/>`; }).join('');

const voitureArriere = (x, y, s, f = '#5b8def') => groupe(`translate(${x} ${y}) scale(${s})`,
  boite(-17, 6, 8, 10, 2, C.sangle) + boite(9, 6, 8, 10, 2, C.sangle) +
  forme('M-14,-8L-10,-22H10L14,-8Z', '#d9f3ff') + boite(-20, -9, 40, 19, 5, f) +
  `<circle cx="-14" cy="-1" r="3.4" fill="${C.rouge}"/><circle cx="14" cy="-1" r="3.4" fill="${C.rouge}"/>` + boite(-7, 0, 14, 6, 1, C.blanc, 1.8));

function pieton(x, y, s) {
  return groupe(`translate(${x} ${y}) scale(${s})`,
    tube('M0,-14L-5,0M0,-14L5,0', 4, C.jean) + tube('M0,-28V-16', 9, C.rouge) + rond(0, -39, 6.5, C.peau, 2.4) + forme('M-7,-40Q0,-50,7,-40Z', C.encre, 1.5));
}

function route(t, derive = 0, angle = 0) {
  let s = groupe(`translate(${derive} 0)`,
    immeuble(30, 94, 30, 42, '#ffb4a2') + immeuble(60, 94, 24, 60, C.blanc) + immeuble(232, 94, 26, 50, C.jaune) + immeuble(258, 94, 26, 34, C.blanc) +
    forme('M-60,94H360V245H-60Z', C.herbe) + forme('M148,94H153L340,215H-190Z', C.route) + bandes(t) + arbre(262, 124, 0.9) + arbre(22, 118, 0.7));
  s += forme('M-5,-5H305V9H-5Z', C.rouge);
  s += tube('M218,8V18', 4, C.bord) + boite(182, 17, 72, 25, 9, '#d9f3ff') + forme('M190,35Q218,28,246,35', 'none', 2) + voitureArriere(218, 30, 0.4, C.jaune);
  s += tube('M-4,150L12,150', 8, C.rouge) + boite(8, 134, 44, 30, 8, '#d9f3ff') + forme('M12,154H48', 'none', 2);
  s += forme('M-5,245V188Q70,172,150,172Q230,172,305,188V245Z', C.bord) + cadran(128, 200, 14, 215) + cadran(172, 200, 14, 235);
  return s + volantFace(150, 243, 66, angle);
}
function bandes(t) {
  let s = ''; const ph = (t * 1.2) % 1;
  for (let i = 8; i >= 0; i--) {
    const z = i * 1 + 1.15 - ph, y1 = 94 + 125 / z, y2 = 94 + 125 / (z + 0.45);
    const x = (y) => 150 - (y - 94) * 0.75, e = (y) => (y - 94) * 0.028 + 0.4;
    s += `<path d="M${x(y1) - e(y1)},${y1}L${x(y1) + e(y1)},${y1}L${x(y2) + e(y2)},${y2}L${x(y2) - e(y2)},${y2}Z" fill="#fff"/>`;
  }
  return s;
}
const regard = (x, y, r = 19) => zone(x, y, r) + groupe(`translate(${x} ${y - r - 9})`,
  forme('M-14,0Q0,-13,14,0Q0,13,-14,0Z', C.blanc, 2.5) + `<circle r="4.2" fill="${C.encre}"/>`);

/* Déplacement du regard entre des points datés [t, x, y] */
function trajet(t, pts) {
  for (let i = pts.length - 1; i >= 0; i--) if (t >= pts[i][0]) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], u = rampe(t, b[0], b[0] + 0.25);
    return [mix(a[1], b[1], u), mix(a[2], b[2], u)];
  }
  return [pts[0][1], pts[0][2]];
}

/* ---------- Voiture vue de dessus (virage) ---------- */
const voitureDessus = (x, y, angle, s = 1) => groupe(`translate(${x} ${y}) rotate(${angle}) scale(${s})`,
  boite(-11, -19, 22, 38, 7, C.rouge) + forme('M-8,-8L-6,-2H6L8,-8Q0,-12,-8,-8Z', '#d9f3ff', 2) + forme('M-6,10H6L7,14H-7Z', '#d9f3ff', 2));
function virage(d) { // position après d unités le long de la voie de droite
  if (d < 65) return [95, 225 - d, 0];
  d -= 65;
  if (d < 108) {
    const u = d / 108, v = 1 - u;
    const x = v * v * 95 + 2 * v * u * 95 + u * u * 170, y = v * v * 160 + 2 * v * u * 95 + u * u * 95;
    const dx = 2 * u * 75, dy = -2 * v * 65;
    return [x, y, Math.atan2(dx, -dy) * 180 / Math.PI];
  }
  return [170 + d - 108, 95, 90];
}

/* ---------- Les scènes ---------- */
const SCENES = {
  accueil: {
    alt: 'Un élève souriant, bien installé au volant, ceinture attachée.', bulle: [178, 42, 'C’EST PARTI !'], fond: HABITACLE,
    dessin: () => conducteur({}).svg
  },

  hauteur: {
    alt: 'Le siège monte et descend. Trop bas, les yeux arrivent près du tableau de bord. Au bon réglage, ils sont au niveau de l’horizon, au milieu du pare-brise. Trop haut, la tête touche le toit.',
    etats: ['Trop bas', 'Yeux au niveau de l’horizon', 'Trop haut'], bulle: [160, 40, 'PARFAIT !'], fond: HABITACLE,
    dessin(t, k) {
      const c = conducteur({ sh: trois(k, -15, 0, 21), content: Math.abs(k) < 0.3 });
      return c.svg + pointille(c.oeil[0] + 14, c.oeil[1], 296, c.oeil[1]) + zone(221, 69, 15);
    }
  },
  profondeur: {
    alt: 'Le siège avance et recule. Trop loin, la jambe est tendue et le pied n’atteint pas la pédale. Au bon réglage, la jambe reste légèrement fléchie. Trop près, le genou remonte contre le volant.',
    etats: ['Trop loin', 'Jambe légèrement fléchie', 'Trop près'], bulle: [160, 40, 'PARFAIT !'], fond: HABITACLE,
    dessin(t, k) {
      const c = conducteur({ sx: trois(k, -30, 0, 27), content: Math.abs(k) < 0.3 });
      return c.svg + zone(c.genou[0], c.genou[1], 21);
    }
  },
  dossier: {
    alt: 'Le dossier s’incline. Trop en arrière, le poignet n’atteint pas le volant. Au bon réglage, bras tendu, le poignet repose sur le haut du volant. Trop droit, le bras est plié.',
    etats: ['Trop incliné en arrière', 'Le poignet atteint le haut du volant', 'Trop droit'], bulle: [160, 40, 'PARFAIT !'], fond: HABITACLE,
    dessin(t, k) {
      const c = conducteur({ dos: trois(k, 35, 14, -7), main: 'poignet', content: Math.abs(k) < 0.3 });
      return c.svg + zone(c.vHaut[0] + 1, c.vHaut[1] - 3, 19);
    }
  },
  appuitete: {
    alt: 'L’appui-tête monte et descend. Trop bas, il arrive à la nuque. Au bon réglage, son milieu est à hauteur des yeux, près de la tête. Trop haut, il dépasse et s’éloigne de la tête.',
    etats: ['Trop bas', 'Milieu à hauteur des yeux', 'Trop haut et trop loin'], bulle: [120, 36, 'PARFAIT !'], vue: [4, 14, 160, 128], fond: HABITACLE,
    dessin(t, k) {
      const c = conducteur({ at: trois(k, -27, 0, 22), atLoin: trois(k, 0, 0, 9), content: Math.abs(k) < 0.3 });
      return c.svg + pointille(c.appui[0], c.appui[1], 152, c.appui[1]);
    }
  },

  cuisses: {
    alt: 'Le volant monte et descend. Trop bas, il touche les cuisses. Au bon réglage, il reste un petit espace. Trop haut, il gêne la vue.',
    etats: ['Le volant touche les cuisses', 'Un petit espace pour bouger', 'Trop haut'], bulle: [160, 40, 'PARFAIT !'], fond: HABITACLE,
    dessin(t, k) {
      const c = conducteur({ vy: trois(k, 18, 0, -24), content: Math.abs(k) < 0.3 });
      return c.svg + zone(171, 146, 20);
    }
  },
  poignets: {
    alt: 'Le volant avance et recule. Trop loin, les poignets ne l’atteignent pas. Au bon réglage, les poignets reposent sur le haut du volant et les mains retombent derrière. Trop près, les bras sont pliés.',
    etats: ['Volant trop loin', 'Les mains retombent derrière', 'Volant trop près'], bulle: [160, 40, 'PARFAIT !'], fond: HABITACLE,
    dessin(t, k) {
      const c = conducteur({ vx: trois(k, 17, 0, -32), main: 'poignet', content: Math.abs(k) < 0.3 });
      return c.svg + zone(c.vHaut[0] + 2, c.vHaut[1] - 3, 19);
    }
  },
  compteurs: {
    alt: 'Vue du conducteur. Volant trop bas, le haut du cercle cache les compteurs. Au bon réglage, tous les compteurs sont lisibles. Volant trop haut, son centre les cache.',
    etats: ['Le haut du volant cache les compteurs', 'Tu lis tous les compteurs', 'Le centre du volant les cache'], bulle: [60, 34, 'PARFAIT !'],
    fond: CIEL + immeuble(196, 56, 26, 40, C.blanc) + immeuble(222, 56, 30, 28, C.jaune) + forme('M-5,56H305V80H-5Z', C.herbe) +
      forme('M-5,245V78Q60,66,88,66Q100,52,150,52Q200,52,212,66Q240,66,305,78V245Z', C.bord) +
      forme('M92,118Q90,64,150,62Q210,64,208,118Z', C.sangle) + cadran(123, 93, 20, 215) + cadran(177, 93, 20, 250) +
      boite(250, 112, 40, 30, 5, C.ciel) + boite(12, 112, 34, 18, 5, C.sangle),
    dessin: (t, k) => volantFace(150, 153 + trois(k, 28, 0, -44), 97, 0) + (Math.abs(k) < 0.3 ? '' : zone(150, 93, 50))
  },

  retroExt: {
    alt: 'Rétroviseur extérieur côté conducteur. Trop vers l’intérieur, la voiture prend toute la place. Au bon réglage, elle occupe environ un huitième du miroir, avec la poignée arrière dans le coin inférieur droit. Trop vers l’extérieur, on ne voit plus la voiture.',
    etats: ['Trop tourné vers la voiture', 'Environ 1/8 de la voiture', 'Trop tourné vers l’extérieur'], bulle: [62, 32, 'PARFAIT !'],
    fond: CIEL + forme('M-5,150H305V245H-5Z', C.herbe) + forme('M262,-5L305,-5V245H232L246,150Z', C.rouge) + tube('M236,176L262,182', 13, C.rougeF) +
      boite(20, 56, 224, 150, 34, C.rouge) + `<clipPath id="miroir"><rect x="33" y="69" width="198" height="124" rx="24"/></clipPath>`,
    dessin(t, k) {
      const dx = trois(k, -66, 0, 40);
      return `<g clip-path="url(#miroir)"><rect x="30" y="66" width="204" height="130" fill="${C.ciel}"/><rect x="30" y="66" width="204" height="130" fill="url(#trame)"/>` +
        groupe(`translate(${dx} 0)`, immeuble(60, 124, 26, 34, C.blanc) + immeuble(-10, 124, 30, 40, C.jaune) + arbre(20, 128, 0.8) + arbre(-44, 128, 0.8) +
          forme('M-140,124H400V210H-140Z', C.herbe) + forme('M150,124H160L240,210H-20Z', C.route) + `<path d="M150,132L108,200" stroke="#fff" stroke-width="4" stroke-dasharray="10 9"/>` +
          voitureArriere(138, 146, 0.62, C.jaune) +
          forme('M213,60Q207,120,203,200H330V60Z', C.rouge) + forme('M216,66Q213,96,211,122L330,130V66Z', '#d9f3ff') + tube('M212,176H223', 4, C.blanc)) +
        `</g>` + `<rect x="33" y="69" width="198" height="124" rx="24" fill="none" stroke="${C.encre}" stroke-width="3"/>` +
        (Math.abs(k) < 0.05 ? zone(217, 176, 17) + forme('M206,52V44H231V52', 'none', 2.8) + texte(218, 38, '1/8', 20) : '');
    }
  },
  retroInt: {
    alt: 'Rétroviseur intérieur. Mal tourné d’un côté ou de l’autre, une partie de la vitre arrière est coupée. Au bon réglage, on voit toute la vitre arrière.',
    etats: ['La vitre est coupée', 'Toute la vitre arrière est visible', 'La vitre est coupée'], bulle: [62, 212, 'PARFAIT !'],
    fond: CIEL + immeuble(20, 200, 30, 40, C.blanc) + immeuble(238, 200, 34, 52, C.jaune) + forme('M-5,200H305V245H-5Z', C.herbe) +
      forme('M-5,-5H305V20H-5Z', C.rouge) + tube('M150,20V52', 9, C.bord) + boite(18, 48, 264, 118, 34, C.sangle) +
      `<clipPath id="miroir"><rect x="29" y="59" width="242" height="96" rx="25"/></clipPath>`,
    dessin: (t, k) => `<g clip-path="url(#miroir)"><rect x="25" y="55" width="250" height="104" fill="${C.porte}"/>` +
      groupe(`translate(${trois(k, 84, 0, -84)} 0)`,
        forme('M66,74Q150,64,234,74L250,136H50Z', C.ciel) + immeuble(86, 108, 20, 24, '#ffb4a2') + immeuble(198, 108, 18, 28, C.blanc) +
        forme('M57,108H243L250,136H50Z', C.herbe) + forme('M146,108H154L196,136H104Z', C.route) + voitureArriere(150, 116, 0.7) +
        `<path d="M66,74Q150,64,234,74L250,136H50Z" fill="none" stroke="${C.encre}" stroke-width="5"/>` +
        boite(74, 126, 40, 40, 11, C.siege) + boite(186, 126, 40, 40, 11, C.siege)) +
      `</g><rect x="29" y="59" width="242" height="96" rx="25" fill="none" stroke="${C.encre}" stroke-width="3"/>`
  },

  sangle: {
    alt: 'La sangle se déplace. Sur le cou, elle est dangereuse. Au bon réglage, elle passe sur l’épaule. Trop basse, elle glisse sur le bras.',
    etats: ['Sur le cou : dangereux', 'Bien sur l’épaule', 'Elle glisse sur le bras'], bulle: [56, 34, 'PARFAIT !'], fond: FOND_SIEGE,
    dessin(t, k) {
      const p = [trois(k, 164, 183, 207), trois(k, 88, 104, 138)];
      return ceinture(p, 212, 0, Math.abs(k) < 0.3) + zone(p[0], p[1], 20);
    }
  },
  bassin: {
    alt: 'La partie basse de la ceinture. Détendue sur le ventre, elle protège mal. Au bon réglage, elle est tendue sur le bassin. Ensuite la sangle se torsade : c’est à corriger.',
    etats: ['Sur le ventre et détendue', 'Sur le bassin, bien tendue', 'Ceinture torsadée'], bulle: [56, 34, 'PARFAIT !'], fond: FOND_SIEGE,
    dessin(t, k) {
      return ceinture([183, 104], trois(k, 142, 212, 212), trois(k, 0, 0, 4), Math.abs(k) < 0.3) +
        (k > 0.3 ? zone(141, 155, 26) : zone(150, trois(k, 172, 209, 209), 22));
    }
  },

  portes: {
    alt: 'Voiture vue de dessus. La porte du conducteur est ouverte, puis toutes les portes sont fermées, puis une porte arrière reste mal fermée. Le voyant montre un cadenas ouvert, puis un cadenas fermé quand tout est bien fermé.',
    etats: ['Porte ouverte', 'Toutes les portes sont fermées', 'Porte arrière mal fermée'], bulle: [56, 40, 'CLAC !'],
    fond: `<rect x="-5" y="-5" width="310" height="250" fill="${C.route}"/><rect x="-5" y="-5" width="310" height="250" fill="url(#trame)"/>` +
      `<path d="M50,0V240M250,0V240" stroke="#fff" stroke-width="5"/>` +
      boite(98, 52, 10, 28, 4, C.sangle) + boite(192, 52, 10, 28, 4, C.sangle) + boite(98, 172, 10, 28, 4, C.sangle) + boite(192, 172, 10, 28, 4, C.sangle) +
      forme('M104,60Q104,24,150,22Q196,24,196,60V200Q194,222,150,224Q106,222,104,200Z', C.rouge) +
      forme('M112,92Q150,72,188,92L180,112H120Z', '#d9f3ff') + forme('M120,180H180L186,198Q150,206,114,198Z', '#d9f3ff') +
      boite(118, 112, 64, 68, 8, C.rougeF) + rond(120, 34, 6, C.jaune, 2.4) + rond(180, 34, 6, C.jaune, 2.4),
    dessin(t, k) {
      const porte = (x, y, l, a) => groupe(`translate(${x} ${y}) rotate(${a})`, tube(`M0,0V${l}`, 6, C.rouge) + `<path d="M0,${l - 9}v5" stroke="#fff" stroke-width="3.5"/>`);
      const av = trois(k, 58, 0, 0), ar = trois(k, 0, 0, -17), ok = Math.abs(k) < 0.05;
      return porte(105, 98, 36, av) + porte(105, 142, 34, 0) + porte(195, 98, 36, 0) + porte(195, 142, 34, ar) +
        (k < -0.3 ? zone(88, 118, 32) : k > 0.3 ? zone(200, 162, 26) : '') +
        boite(222, 14, 66, 48, 10, C.sangle) + groupe('translate(243 38)', cadenas(ok)) + badge(273, 38, ok);
    }
  },
  passagers: {
    alt: 'Quatre cases : toi, le passager avant et les deux passagers arrière. D’abord, seule ta ceinture est attachée, puis tout le monde boucle sa ceinture, puis un passager arrière l’a enlevée.',
    etats: ['Une seule ceinture attachée', 'Tout le monde est attaché', 'Il manque une ceinture à l’arrière'], bulle: [150, 120, 'ON Y VA !'],
    fond: `<rect x="-5" y="-5" width="310" height="250" fill="${C.blanc}"/><clipPath id="case"><rect x="0" y="0" width="140" height="110" rx="8"/></clipPath>`,
    dessin(t) {
      const fin = rampe(t, 5.6, 6), G = [
        ['TOI', C.jaune, C.cheveux, C.peau, 1, C.ciel],
        ['À L’AVANT', '#ff8a80', C.encre, '#b9794a', Math.max(0, rampe(t, 0.9, 1.2) - fin), '#ffe9a8'],
        ['À L’ARRIÈRE', '#b79cf0', '#d98a2b', C.peau, Math.max(0, rampe(t, 1.2, 1.5) - fin), '#ffe9a8'],
        ['À L’ARRIÈRE', C.vert, C.encre, '#8a5a3a', rampe(t, 1.5, 1.8) - rampe(t, 4.2, 4.6), C.ciel]
      ];
      return G.map(([nom, pull, chev, peau, b, fond], i) => groupe(`translate(${i % 2 ? 155 : 5} ${i > 1 ? 125 : 5})`,
        `<g clip-path="url(#case)"><rect width="140" height="110" fill="${fond}"/><rect width="140" height="110" fill="url(#trame)"/>` +
        groupe('translate(-24 10) scale(.6)', forme('M82,245Q76,120,96,92Q150,70,204,92Q224,120,218,245Z', C.siege) + buste(pull, chev, peau, b > 0.5) +
          (b > 0.02 ? tube(ligne([[232, 62], [mix(232, 183, borne(b * 2)), mix(62, 104, borne(b * 2))], [b > 0.5 ? mix(183, 112, b * 2 - 1) : mix(232, 183, b * 2), b > 0.5 ? mix(104, 200, b * 2 - 1) : mix(62, 104, b * 2)]]), 11, C.bord) : '')) +
        `</g><rect width="140" height="110" rx="8" fill="none" stroke="${C.encre}" stroke-width="3"/>` +
        groupe(`translate(${i % 2 ? 122 - nom.length * 7 : 6} 88)`, `<rect width="${nom.length * 7 + 12}" height="17" rx="3" fill="#fff" stroke="${C.encre}" stroke-width="2"/>` + texte(6 + nom.length * 3.5, 13.5, nom, 13)) + badge(i % 2 ? 122 : 18, 18, b > 0.95))).join('');
    }
  },

  guide: {
    alt: 'Voiture vue de dessus dans un virage. Quand le conducteur fixe l’arbre, la voiture va vers l’arbre. Quand il regarde loin, vers la sortie du virage, puis revient près de la voiture et repart au loin, ses mains tournent le volant et la voiture suit la route.',
    fixe: 5.0, bulle: [214, 40, 'PARFAIT !'], tBulle: [4.8, 5.8],
    etat: (t) => t < 1.9 ? [false, 'Tu fixes l’arbre : tu vas vers l’arbre'] : [true, 'Ton regard va loin, revient, repart'],
    fond: `<rect x="-5" y="-5" width="310" height="250" fill="${C.herbe}"/><rect x="-5" y="-5" width="310" height="250" fill="url(#trame)"/>` +
      tube('M80,260V160Q80,80,170,80H320', 60, C.route) + `<path d="M80,260V160Q80,80,170,80H320" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="13 11"/>` +
      arbre(97, 46, 0.95) + arbre(24, 120, 0.8) + arbre(160, 226, 0.8),
    dessin(t) {
      const erreur = t < 1.9;
      let x, y, a, cx, cy, v = 0;
      if (erreur) { x = 95; y = 225 - 146 * (1 - Math.pow(1 - borne(t / 1.5), 1.7)); a = 0; cx = 96; cy = 25; }
      else {
        const d = rampe(t, 2, 5.7) * 255; [x, y, a] = virage(d);
        // Aller-retour du regard : 0 = loin (sortie du virage), 1 = près (juste devant la voiture)
        const retour = rampe(t, 2.35, 2.6) - rampe(t, 2.85, 3.1) + rampe(t, 3.4, 3.65) - rampe(t, 3.9, 4.15);
        const pres = virage(d + 42);
        cx = mix(276, pres[0], retour); cy = mix(95, pres[1], retour); v = 95 * Math.sin(Math.PI * borne((d - 35) / 165));
      }
      const L = Math.hypot(cx - x, cy - y) || 1, nx = -(cy - y) / L * 17, ny = (cx - x) / L * 17;
      return `<path d="M${x},${y}L${cx + nx},${cy + ny}L${cx - nx},${cy - ny}Z" fill="${C.jaune}" fill-opacity=".6"/>` +
        (L > 30 ? pointille(x, y, cx, cy) : '') + voitureDessus(x, y, a) + (erreur ? zone(cx, cy, 20) : regard(cx, cy, 16)) +
        boite(204, 142, 90, 90, 14, C.blanc) + volantFace(249, 187, 29, v) + bulle(178, 38, 'OUPS !', pop(t, 1.2, 1.9), C.blanc);
    }
  },
  loinpres: {
    alt: 'Vue du conducteur sur la route. En regardant seulement le capot, la voiture zigzague. Ensuite le regard part loin devant, revient près un instant, puis repart au loin : la voiture reste stable.',
    fixe: 5, bulle: [60, 44, 'PARFAIT !'], tBulle: [4.6, 5.8],
    etat: (t) => t < 1.8 ? [false, 'Trop près : tu zigzagues'] : t > 3.3 && t < 4.2 ? [true, 'Près : là où je suis'] : [true, 'Loin : là où je vais'],
    fond: CIEL,
    dessin(t) {
      const z = t < 1.8 ? Math.sin(t / 1.8 * Math.PI * 3) : 0;
      const [x, y] = trajet(t, [[0, 150, 158], [1.8, 151, 98], [3.3, 158, 152], [4.2, 151, 98]]);
      return route(t, z * 13, z * 16) + regard(x, y);
    }
  },
  mobile: {
    alt: 'Vue du conducteur derrière une voiture. Avec un regard fixe, les côtés deviennent sombres et le piéton passe inaperçu. Ensuite le regard va de la route au piéton, au rétroviseur intérieur, au rétroviseur extérieur, puis aux compteurs.',
    fixe: 3.2, bulle: [92, 48, 'BIEN VU !'], tBulle: [3, 3.7],
    etat: (t) => t < 2.1 ? [false, 'Regard fixe : tu rates le piéton'] : [true, 'Regard mobile : ' + (t < 2.8 ? 'loin devant' : t < 3.6 ? 'sur les côtés' : t < 4.4 ? 'rétro intérieur' : t < 5.1 ? 'rétro extérieur' : 'compteurs')],
    fond: CIEL,
    dessin(t) {
      const px = 276 - 14 * borne(t / 3), n = t < 2.1 ? rampe(t, 0.2, 1) : 1 - rampe(t, 2.1, 2.4);
      const [x, y] = trajet(t, [[0, 156, 122], [2.1, 151, 98], [2.8, px, 134], [3.6, 218, 30], [4.4, 30, 149], [5.1, 150, 200]]);
      const r = mix(200, 34, n);
      return route(t) + voitureArriere(156, 122, 1) + pieton(px, 160, 1.05) +
        (n > 0.01 ? `<path fill-rule="evenodd" d="M-5,-5H305V245H-5ZM${156 - r},122a${r},${r},0,1,0,${2 * r},0a${r},${r},0,1,0,${-2 * r},0Z" fill="${C.encre}" fill-opacity="${0.68 * n}"/>` : '') +
        (y < 45 ? zone(x, y, 19) : regard(x, y));
    }
  }
};

/* ---------- Lecteur ---------- */
/* Affiche une scène dans "cadre". Renvoie { pause, lire, rejouer, arreter, enLecture }. */
function jouer(cadre, nom, surEtat = () => {}, auto = true) {
  const s = SCENES[nom], v = s.vue || [0, 0, 300, 240];
  cadre.innerHTML = `<svg viewBox="${v.join(' ')}" role="img" aria-label="${s.alt}" stroke-linecap="round" stroke-linejoin="round">${TRAME}${s.fond}<g></g></svg>`;
  const vif = cadre.querySelector('svg > g:last-child');
  const [bx, by, mots] = s.bulle, [b0, b1] = s.tBulle || [1.8, 4.2];
  let t = 0, avant = 0, raf = 0, dernier = '';

  function image() {
    const k = reglage(t);
    vif.innerHTML = s.dessin(t, k) + groupe(`translate(${bx} ${by}) scale(${v[2] / 300})`, bulle(0, 0, mots, pop(t, b0, b1)));
    const e = s.etat ? s.etat(t) : s.etats && (Math.abs(k) < 0.05 ? [true, s.etats[1]] : [false, s.etats[k < 0 ? 0 : 2]]);
    if (e && e[1] !== dernier) { dernier = e[1]; surEtat(e[0], e[1]); }
  }
  function boucle(ms) {
    if (!cadre.isConnected) return;
    t = (t + Math.min(0.1, (ms - avant) / 1000)) % DUREE; avant = ms;
    image(); raf = requestAnimationFrame(boucle);
  }
  const l = {
    enLecture: false,
    lire() { if (l.enLecture) return; l.enLecture = true; avant = performance.now(); raf = requestAnimationFrame(boucle); },
    pause() { l.enLecture = false; cancelAnimationFrame(raf); },
    rejouer() { l.pause(); t = 0; image(); l.lire(); },
    aller(x) { l.pause(); t = x; image(); },
    arreter() { l.pause(); }
  };
  if (auto) { image(); l.lire(); } else l.aller(s.fixe || T_BON);
  return l;
}
