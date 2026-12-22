'use strict';
// ===== Ici-Bas · composer quelqu'un : peuple, âge, nom, caractère, passé, visage (pouvoir « Personnage ») =====

const Createur = (() => {
  const $ = id => document.getElementById(id);
  const ech = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // ce qu'on a choisi ; vide = au hasard à chaque fois
  const c = { race: 'humain', sexe: 'f', stade: 'jeune', prenom: '', nom: '', traits: [], passe: 'novice', app: null };
  const STADES = { enfant: 'Enfant', jeune: 'Jeune adulte', mur: 'Âge mûr', ancien: 'Ancien' };
  const PASSES = { novice: ['Paisible', 'n\'a jamais combattu'], aguerri: ['Aguerri', 'a déjà connu quelques combats'], veteran: ['Vétéran', 'a survécu à des dizaines de combats'] };
  function ageDe() {
    const R = RACES[c.race];
    return { enfant: () => Math.max(3, R.adulte * 0.55), jeune: () => R.adulte + 3, mur: () => lerp(R.adulte, R.vieux, 0.6), ancien: () => R.vieux + 2 }[c.stade]();
  }
  const visage = () => { const vrai = alea; alea = Math.random; try { c.app = apparence(c.race, c.sexe, null); } finally { alea = vrai; } }; // hors du hasard du monde
  const compatibles_ = t => !c.traits.some(x => TRAITS[x].o === t || TRAITS[t].o === x);

  function dessiner() {
    const z = $('createur'); if (!z) return;
    if (!c.app) visage();
    const f = c.sexe === 'f' ? 1 : 0, puce = (cle, val, txt, titre) => `<button type="button" data-k="${cle}" data-v="${val}" class="${c[cle] === val ? 'on' : ''}"${titre ? ` title="${ech(titre)}"` : ''}>${txt}</button>`;
    z.innerHTML = `<div class="cr-tete"><canvas id="crPortrait" width="150" height="182"></canvas><div>
        <h3>Ton personnage</h3>
        <div class="cr-noms"><input id="crPrenom" maxlength="18" placeholder="Prénom (au hasard)" value="${ech(c.prenom)}"><input id="crNom" maxlength="22" placeholder="Nom (au hasard)" value="${ech(c.nom)}"></div>
        <button type="button" class="btn" data-de="1">🎲 Autre visage</button></div></div>
      <div class="cr-l"><span>Peuple</span><div>${Object.keys(RACES).map(r => puce('race', r, f ? RACES[r].singF : RACES[r].sing)).join('')}</div></div>
      <div class="cr-culture">${CULTURES[c.race].ic} ${ech(CULTURES[c.race].txt)}</div>
      <div class="cr-l"><span>Genre</span><div>${puce('sexe', 'f', 'Femme')}${puce('sexe', 'h', 'Homme')}</div></div>
      <div class="cr-l"><span>Âge</span><div>${Object.keys(STADES).map(s => puce('stade', s, s === 'ancien' && f ? 'Ancienne' : STADES[s])).join('')}</div></div>
      <div class="cr-l${c.stade === 'enfant' ? ' cr-gris' : ''}"><span>Passé</span><div>${Object.keys(PASSES).map(p => puce('passe', p, p === 'aguerri' && f ? 'Aguerrie' : p === 'veteran' && f ? 'Vétérane' : PASSES[p][0], PASSES[p][1])).join('')}</div></div>
      <div class="cr-l"><span>Caractère<small>${c.traits.length ? c.traits.length + ' sur 3' : 'au hasard'}</small></span><div class="cr-traits">${Object.keys(TRAITS).map(t => `<button type="button" data-t="${t}" class="${c.traits.includes(t) ? 'on' : compatibles_(t) && c.traits.length < 3 ? '' : 'non'}" title="${ech(TRAITS[t].d)}">${TRAITS[t].n[f]}</button>`).join('')}</div></div>
      <div class="cr-pied">Près d'un village de son peuple, ${f ? 'elle' : 'il'} le rejoint ; sinon ${f ? 'elle' : 'il'} fonde le sien.</div>`;
    portrait();
    $('crPrenom').addEventListener('input', e => { c.prenom = e.target.value; });
    $('crNom').addEventListener('input', e => { c.nom = e.target.value; });
  }
  function portrait() {
    const can = $('crPortrait'); if (!can) return;
    Persos.portrait(can, { id: 1, race: c.race, sexe: c.sexe, app: c.app, naissance: G.temps - ageDe() * AN, metier: 'aucun', anim: '', animT: 0, pasAnim: 0, dir: 1, humeur: 60, deuil: 0, malade: 0, enfants: [], traits: [], porte: null, tache: null, ame: null, cbt: c.passe === 'veteran' && c.stade !== 'enfant' ? { cic: 1 } : null }, '#bbbbbb');
  }
  function montrer(oui) {
    const z = $('createur'); if (!z) return;
    z.classList.toggle('cache', !oui);
    if (oui) dessiner();
  }
  function init() {
    const z = $('createur'); if (!z) return;
    z.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.de) visage();
      else if (b.dataset.t) { const t = b.dataset.t; if (c.traits.includes(t)) c.traits = c.traits.filter(x => x !== t); else if (c.traits.length < 3 && compatibles_(t)) c.traits.push(t); else return; }
      else if (b.dataset.k) { if (c[b.dataset.k] === b.dataset.v) return; c[b.dataset.k] = b.dataset.v; if (b.dataset.k === 'race' || b.dataset.k === 'sexe') visage(); }
      Son.jouer('clic'); dessiner();
    });
  }
  // le clic sur la terre
  function poser(x, y) {
    if (c.stade === 'enfant' && !grAccueil(c.race, x, y)) { Interface.message('Un enfant ne peut pas vivre seul : pose-le près d\'un village ou d\'une tribu de son peuple.', 4500); return null; }
    const h = poserPersonnage(c.race, x, y, { sexe: c.sexe, age: ageDe(), prenom: c.prenom.trim(), nom: c.nom.trim(), traits: c.traits, passe: c.stade === 'enfant' ? 'novice' : c.passe, app: c.app });
    Effets.ajouter('etoiles', x, y, { n: 14, r: 0.6 }); Son.jouer('apparition', x, y);
    if (!h.vil) noter(`${nomComplet(h)} apparaît dans le monde.`, { type: 'divin', x, y, qui: [h.id], imp: 1 });
    Interface.message(`${nomComplet(h)}, ${ans(Math.floor(age(h)))}${estAdulte(h) ? ', ' + Combat.nomRang(h).toLowerCase() : ''}.`, 3500);
    c.prenom = ''; c.app = null; c.traits = []; dessiner(); // le suivant aura un autre visage, un autre prénom et un autre caractère ; le nom de famille reste
    return h;
  }
  return { init, montrer, poser, choix: c };
})();
