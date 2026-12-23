/* Écrans et navigation. L'adresse (#lecon/siege/2) pilote l'écran : le bouton retour du téléphone fonctionne. */

const app = document.getElementById('app');
document.title = NOM + ' : prépare tes leçons de conduite';
const calme = matchMedia('(prefers-reduced-motion: reduce)');
const LECONS = MODULES.flatMap((m) => m.lecons.map((l) => ({ ...l, module: m })));
const SEUIL = 0.66; // part de bonnes réponses pour valider un quiz
let lecteur = null;

/* ---------- Progression, gardée sur l'appareil ---------- */
const CLE = 'progression-eleve';
let suivi = { lecons: [], quiz: [] };
try {
  const lu = JSON.parse(localStorage.getItem(CLE));
  if (lu && Array.isArray(lu.lecons) && Array.isArray(lu.quiz)) suivi = lu;
} catch (e) { /* stockage indisponible ou illisible : on repart de zéro */ }
function noter(type, id) {
  if (!suivi[type].includes(id)) suivi[type].push(id);
  try { localStorage.setItem(CLE, JSON.stringify(suivi)); } catch (e) { /* navigation privée */ }
}

/* ---------- Pictogrammes ---------- */
const trace = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const COCHE = trace('M4 13l6 6L20 5'), CROIX = trace('M5 5l14 14M19 5L5 19'), FLECHE = trace('M14 4l-8 8 8 8');

/* Étape suivante à faire : leçon non faite, sinon quiz non validé */
function prochaine() {
  for (const m of MODULES) {
    const l = m.lecons.find((x) => !suivi.lecons.includes(x.id));
    if (l) return `#lecon/${l.id}/1`;
    if (!suivi.quiz.includes(m.id)) return `#quiz/${m.id}`;
  }
  return null;
}

/* ---------- Accueil ---------- */
function accueil() {
  const debut = !suivi.lecons.length;
  app.innerHTML = `
    <p class="cartouche">${NOM}</p>
    <h1 tabindex="-1" style="font-size:42px">Prépare ta prochaine leçon de conduite</h1>
    <div class="case" id="cadre"></div>
    <p>Installe-toi, règle ta voiture et apprends à placer ton regard. Chaque réglage est montré en image.</p>
    <div class="actions colonne">
      <a class="bouton principal" href="${debut ? '#lecon/siege/1' : prochaine() || '#parcours'}">${debut ? 'Commencer' : 'Continuer'}</a>
      <a class="bouton" href="#parcours">Voir mon parcours</a>
    </div>`;
  lecteur = jouer(document.getElementById('cadre'), 'accueil', undefined, false);
}

/* ---------- Parcours ---------- */
function parcours() {
  const total = LECONS.length + MODULES.length;
  const fait = LECONS.filter((l) => suivi.lecons.includes(l.id)).length + MODULES.filter((m) => suivi.quiz.includes(m.id)).length;
  const suite = prochaine();
  const module = (m, i) => `
    <section class="liste">
      <h2>${i + 1}. ${m.titre}</h2>
      ${m.lecons.map((l, j) => {
        const ok = suivi.lecons.includes(l.id), n = l.parties.length;
        return `<a class="carte appui ligne ${ok ? 'fait' : ''}" href="#lecon/${l.id}/1">
          <span class="puce" aria-hidden="true">${ok ? COCHE : 'abcdef'[j].toUpperCase()}</span>
          <span>${l.titre}<small>${n} animation${n > 1 ? 's' : ''}</small></span><span class="fin">${ok ? 'Terminé' : ''}</span></a>`;
      }).join('')}
      <a class="carte appui ligne quiz" href="#quiz/${m.id}">
        <span class="puce" aria-hidden="true">${suivi.quiz.includes(m.id) ? COCHE : '?'}</span>
        <span>Quiz : ${m.titre}<small>${m.quiz.length} questions</small></span><span class="fin">${suivi.quiz.includes(m.id) ? 'Validé' : ''}</span></a>
    </section>`;
  app.innerHTML = `
    <a class="cartouche" href="#accueil">${NOM}</a>
    <h1 tabindex="-1">C1 : maîtriser la voiture</h1>
    <div class="carte">
      <p style="margin-bottom:8px">${fait} étape${fait > 1 ? 's' : ''} sur ${total}</p>
      <div class="barre" role="progressbar" aria-label="Progression" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${fait}"><div style="width:${fait / total * 100}%"></div></div>
    </div>
    ${MODULES.map(module).join('')}
    <section class="liste">
      <h2>La suite</h2>
      ${A_VENIR.map((c) => `<div class="carte ligne verrou"><span class="puce">${c.code}</span><span>${c.titre}</span><span class="fin">À venir</span></div>`).join('')}
    </section>
    <div class="actions">${suite
      ? `<a class="bouton principal" href="${suite}">${fait ? 'Continuer' : 'Commencer'}</a>`
      : `<a class="bouton principal" href="#lecon/siege/1">Tout revoir</a>`}</div>`;
}

/* ---------- Leçon ---------- */
function lecon(id, numero) {
  const rang = LECONS.findIndex((l) => l.id === id), l = LECONS[rang];
  if (!l) return parcours();
  const i = Math.min(l.parties.length, Math.max(1, parseInt(numero, 10) || 1)) - 1;
  const p = l.parties[i], derniere = i === l.parties.length - 1;
  const apres = LECONS[rang + 1];
  const quiz = !apres || apres.module !== l.module;
  const suite = !derniere ? [`#lecon/${id}/${i + 2}`, 'Suivant']
    : quiz ? [`#quiz/${l.module.id}`, 'Passer au quiz'] : [`#lecon/${apres.id}/1`, `Suite : ${apres.titre}`];

  document.body.dataset.ecran = 'lecon';
  app.innerHTML = `
    <div class="entete">
      <a class="bouton petit retour" href="#parcours" aria-label="Retour au parcours">${FLECHE}</a>
      <ol class="segments" role="img" aria-label="Partie ${i + 1} sur ${l.parties.length}">${l.parties.map((_, j) => `<li class="${j <= i ? 'fait' : ''}"></li>`).join('')}</ol>
    </div>
    <div><p class="surtitre">${l.titre} (${i + 1} sur ${l.parties.length})</p><h1 tabindex="-1">${p.titre}</h1></div>
    <div class="case"><div id="cadre"></div><p class="etat" id="etat" aria-hidden="true"></p></div>
    <div class="lecteur">
      <button class="bouton petit" id="pause" type="button"></button>
      <button class="bouton petit" id="rejouer" type="button">Rejouer</button>
    </div>
    <ul class="points">${p.points.map((x, j) => `<li>${p.points.length > 1 ? `<b class="puce" aria-hidden="true">${j + 1}</b>` : ''}<span>${x}</span></li>`).join('')}</ul>
    ${p.conseil ? `<p class="carte conseil">${p.conseil}</p>` : ''}
    <div class="actions">
      ${i ? `<a class="bouton" href="#lecon/${id}/${i}">Retour</a>` : ''}
      <a class="bouton principal" id="suite" href="${suite[0]}">${suite[1]}</a>
    </div>`;

  const etat = document.getElementById('etat'), pause = document.getElementById('pause');
  lecteur = jouer(document.getElementById('cadre'), p.anim, (ok, mots) => {
    etat.className = 'etat' + (ok ? ' ok' : '');
    etat.innerHTML = (ok ? COCHE : CROIX) + `<span>${mots}</span>`;
  }, !calme.matches);
  const nommer = () => { pause.textContent = lecteur.enLecture ? 'Pause' : 'Lire'; };
  nommer();
  pause.onclick = () => { lecteur.enLecture ? lecteur.pause() : lecteur.lire(); nommer(); };
  document.getElementById('rejouer').onclick = () => { lecteur.rejouer(); nommer(); };
  if (derniere) document.getElementById('suite').onclick = () => noter('lecons', id);
}

/* ---------- Quiz ---------- */
function quiz(id) {
  const m = MODULES.find((x) => x.id === id);
  if (!m) return parcours();
  document.body.dataset.ecran = 'quiz';
  let n = 0, bons = 0;

  function question() {
    const q = m.quiz[n];
    app.innerHTML = `
      <div class="entete">
        <a class="bouton petit retour" href="#parcours" aria-label="Quitter le quiz">${FLECHE}</a>
        <ol class="segments" role="img" aria-label="Question ${n + 1} sur ${m.quiz.length}">${m.quiz.map((_, j) => `<li class="${j <= n ? 'fait' : ''}"></li>`).join('')}</ol>
      </div>
      <p class="surtitre">Quiz : ${m.titre} (${n + 1} sur ${m.quiz.length})</p>
      <h1 tabindex="-1" style="font-size:30px">${q.q}</h1>
      <div class="liste">${q.choix.map((c, j) => `<button type="button" class="carte appui reponse"><span class="puce" aria-hidden="true">${'ABC'[j]}</span><span>${c}</span></button>`).join('')}</div>
      <div id="retour" aria-live="polite"></div>
      <div class="actions" hidden style="display:none"><button type="button" class="bouton principal">${n + 1 < m.quiz.length ? 'Question suivante' : 'Voir mon score'}</button></div>`;
    const boutons = [...app.querySelectorAll('.reponse')];
    boutons.forEach((b, j) => b.onclick = () => {
      const juste = j === q.ok;
      if (juste) bons++;
      boutons.forEach((x) => { x.disabled = true; });
      const marquer = (x, cls, picto, mot) => { x.classList.add(cls); x.querySelector('.puce').innerHTML = picto; x.insertAdjacentHTML('beforeend', `<span class="fin">${mot}</span>`); };
      marquer(boutons[q.ok], 'bonne', COCHE, 'Bonne réponse');
      if (!juste) marquer(b, 'fausse', CROIX, 'Ta réponse');
      document.getElementById('retour').innerHTML = `<p class="carte conseil"><b>${juste ? 'Bravo !' : 'Pas tout à fait.'}</b> ${q.exp}</p>`;
      const actions = app.querySelector('.actions'), suite = actions.querySelector('button');
      actions.hidden = false; actions.style.display = '';
      suite.onclick = () => { n++; n < m.quiz.length ? question() : score(); };
      suite.focus({ preventScroll: true });
      document.getElementById('retour').scrollIntoView({ block: 'center' });
    });
    placer();
  }

  function score() {
    const valide = bons / m.quiz.length >= SEUIL;
    if (valide) noter('quiz', id);
    const suite = prochaine();
    app.innerHTML = `
      <a class="cartouche" href="#accueil">${NOM}</a>
      <h1 tabindex="-1" style="font-size:42px">${valide ? 'Quiz validé !' : 'Encore un petit tour'}</h1>
      <div class="carte centre"><p class="score">${bons} sur ${m.quiz.length}</p><p>bonne${bons > 1 ? 's' : ''} réponse${bons > 1 ? 's' : ''}</p></div>
      <p>${bons === m.quiz.length ? 'Tout est juste. En route pour ta leçon !' : valide ? 'L’essentiel est acquis. Revois les animations pour les points manqués.' : 'Revois les animations, puis réessaie. Tu vas y arriver.'}</p>
      <div class="actions colonne">
        ${valide ? `<a class="bouton principal" href="${suite || '#parcours'}">${suite ? 'Continuer' : 'Voir mon parcours'}</a>` : `<a class="bouton principal" href="#lecon/${m.lecons[0].id}/1">Revoir les leçons</a>`}
        <button type="button" class="bouton" id="refaire">Refaire le quiz</button>
      </div>`;
    document.getElementById('refaire').onclick = () => { n = bons = 0; question(); };
    placer();
  }
  question();
}

/* ---------- Navigation ---------- */
function placer() {
  scrollTo(0, 0);
  const h = app.querySelector('h1');
  if (h) h.focus({ preventScroll: true });
}
function afficher() {
  if (lecteur) lecteur.arreter();
  lecteur = null;
  const [ecran, id, n] = location.hash.slice(1).split('/');
  document.body.dataset.ecran = ecran === 'accueil' || !ecran ? 'accueil' : 'parcours';
  if (ecran === 'lecon') lecon(id, n);
  else if (ecran === 'quiz') quiz(id);
  else if (ecran === 'parcours') parcours();
  else { document.body.dataset.ecran = 'accueil'; accueil(); }
  placer();
}
addEventListener('hashchange', afficher);
afficher();
