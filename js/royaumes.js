'use strict';
// ===== Ici-Bas · royaumes : souverains, alliances, guerres, conquêtes =====

const COULEURS_ROYAUMES = ['#d6453d', '#3f6fd8', '#e0a526', '#8a4fc9', '#2f9e74', '#d2652a', '#3fae5a', '#5bc0c8', '#c8d65b', '#b8752f',
  '#8f97a8', '#c23b3b', '#5c6bc0', '#7a2a2a', '#9a6a1a', '#5a2a6a', '#e86fa8', '#2a5a8a', '#f0e6d0', '#3a3a3a'];
const MOTIFS = ['etoile', 'lune', 'soleil', 'arbre', 'marteau', 'epee', 'couronne', 'tour', 'croc', 'feuille', 'montagne', 'vague', 'flamme', 'coeur'];
const PARTITIONS = ['plein', 'pal', 'fasce', 'chevron', 'croix', 'bande', 'ecartele'];

function fonderRoyaume(race, v, souverain) {
  const prises = new Set([...G.roys.values()].map(r => r.couleur));
  const prefs = RACES[race].couleurs.filter(c => !prises.has(c));
  const autres = COULEURS_ROYAUMES.filter(c => !prises.has(c));
  const couleur = prefs.length ? choisir(prefs) : autres.length ? choisir(autres) : hexDe(hasard(40, 220), hasard(40, 220), hasard(40, 220));
  const motifsRace = { humain: ['couronne', 'tour', 'epee', 'soleil', 'coeur'], sylvain: ['arbre', 'feuille', 'lune', 'etoile'], nain: ['marteau', 'montagne', 'tour', 'flamme'], orque: ['croc', 'flamme', 'epee', 'lune'] }[race];
  const r = {
    id: nouvelId(), nom: nomRoyaumeAuHasard(race, v.nom), race, couleur,
    couleur2: choisir(['#f4ead2', '#1e1e24', '#e8c95a', '#ffffff', '#2a2a40']),
    blason: { partition: choisir(PARTITIONS), motif: chance(0.75) ? choisir(motifsRace) : choisir(MOTIFS) },
    genre: 'm', capitale: v.id, souverain: souverain ? souverain.id : 0, fondation: G.temps, relations: {}, guerres: [], alliances: [],
    timer: alea() * 3, pertes: {}, debutGuerre: {}, dynastie: souverain ? souverain.nom : '', souverains: []
  };
  if (r.couleur2 === r.couleur) r.couleur2 = '#f4ead2';
  if (/^(Horde|Sylve)/.test(r.nom)) r.genre = 'f';
  G.roys.set(r.id, r);
  if (souverain) couronner(r, souverain, true);
  noter(`Naissance ${duR(r)}${souverain ? ', sous ' + (souverain.sexe === 'f' ? 'la' : 'le') + ' ' + titreSouverain(r, souverain).toLowerCase() + ' ' + nomComplet(souverain) : ''}.`, { type: 'royaume', x: v.x, y: v.y, imp: 1, qui: souverain ? [souverain.id] : [] });
  return r;
}

// Articles : « la Horde », « le Royaume »…
const leR = r => (r.genre === 'f' ? 'la ' : 'le ') + r.nom;
const LeR = r => premiereMaj(leR(r));
const duR = r => (r.genre === 'f' ? 'de la ' : 'du ') + r.nom;
const auR = r => (r.genre === 'f' ? 'à la ' : 'au ') + r.nom;

function titreSouverain(r, h) { return RACES[r.race].titre[h && h.sexe === 'f' ? 1 : 0]; }

function couronner(r, h, fondateur) {
  r.souverain = h.id;
  r.souverains.push({ id: h.id, nom: nomComplet(h), debut: annee() });
  ajouterBio(h, fondateur ? `A fondé ${leR(r)} et en est devenu${accordE(h)} ${titreSouverain(r, h).toLowerCase()}.` : `Est monté${accordE(h)} sur le trône ${duR(r)}.`);
  h.humeur = Math.min(100, h.humeur + 15);
}

function enGuerre(a, b) { return a.guerres.includes(b.id); }
function villagesDe(r) { const l = []; for (const v of G.vils.values()) if (v.roy === r.id) l.push(v); return l; }
function populationRoyaume(r) { let n = 0; for (const v of G.vils.values()) if (v.roy === r.id) n += v.membres.size; return n; }
function soldatsDe(r) { const l = []; for (const v of G.vils.values()) if (v.roy === r.id) for (const id of v.membres) { const h = G.habs.get(id); if (h && h.metier === 'soldat') l.push(h); } return l; }

function succession(r, defunt) {
  const capitale = G.vils.get(r.capitale);
  let heritier = null;
  // l'aîné des enfants vivants, adultes, du royaume
  const enfants = (defunt ? defunt.enfants : []).map(id => G.habs.get(id)).filter(h => h && estAdulte(h) && royDe(h) === r).sort((a, b) => a.naissance - b.naissance);
  if (enfants.length) heritier = enfants[0];
  if (!heritier && defunt) { const c = G.habs.get(defunt.conjoint); if (c && royDe(c) === r) heritier = c; }
  if (!heritier && capitale) heritier = G.habs.get(capitale.chef);
  if (!heritier) {
    let best = -1;
    for (const v of villagesDe(r)) for (const id of v.membres) { const h = G.habs.get(id); if (h && estAdulte(h)) { const s = scoreChef(h); if (s > best) { best = s; heritier = h; } } }
  }
  if (!heritier) { r.souverain = 0; return; }
  couronner(r, heritier);
  const memeFamille = defunt && heritier.nom === defunt.nom;
  if (!memeFamille) r.dynastie = heritier.nom;
  noter(`${nomComplet(heritier)} devient ${titreSouverain(r, heritier).toLowerCase()} ${duR(r)}${memeFamille ? '' : ' : une nouvelle lignée commence'}.`, { type: 'royaume', x: heritier.x, y: heritier.y, qui: [heritier.id], imp: 1 });
}

function disparaitreRoyaume(r, cause) {
  G.roys.delete(r.id);
  for (const o of G.roys.values()) {
    o.guerres = o.guerres.filter(id => id !== r.id);
    o.alliances = o.alliances.filter(id => id !== r.id);
    delete o.relations[r.id];
  }
  noter(`${LeR(r)} a disparu${cause ? ' : ' + cause : ''}.`, { type: 'royaume', imp: 1 });
}

// Opinion de base entre deux peuples
function affinite(a, b) {
  if (a === b) return 25;
  const k = [a, b].sort().join('-');
  return { 'humain-nain': 5, 'humain-sylvain': 0, 'nain-sylvain': -12, 'humain-orque': -24, 'nain-orque': -28, 'orque-sylvain': -28 }[k] || -10;
}
function humeurSouverain(r) {
  const s = G.habs.get(r.souverain);
  if (!s) return 0;
  let m = 0;
  if (aTrait(s, 'bagarreur')) m -= 20;
  if (aTrait(s, 'ambitieux')) m -= 12;
  if (aTrait(s, 'pacifique')) m += 22;
  if (aTrait(s, 'sage')) m += 10;
  if (aTrait(s, 'genereux')) m += 6;
  if (aTrait(s, 'grincheux')) m -= 6;
  if (r.race === 'orque') m -= 8;
  return m;
}

function voisins(a, b) {
  for (const va of G.vils.values()) {
    if (va.roy !== a.id) continue;
    for (const vb of G.vils.values()) if (vb.roy === b.id && dist2(va.x, va.y, vb.x, vb.y) < Math.pow(va.rayon + vb.rayon + 14, 2)) return true;
  }
  return false;
}

function majRoyaumes(dt) {
  for (const r of G.roys.values()) {
    r.timer -= dt;
    if (r.timer > 0) continue;
    r.timer = 3;
    try { majRoyaume(r); } catch (e) { erreurSim('royaume', e); }
  }
  majConquetes(dt);
}

function majRoyaume(r) {
  const vils = villagesDe(r);
  if (!vils.length) { disparaitreRoyaume(r, 'plus aucun village ne lui appartient'); return; }
  if (!G.vils.has(r.capitale) || G.vils.get(r.capitale).roy !== r.id) {
    const c = vils.sort((a, b) => b.membres.size - a.membres.size)[0];
    r.capitale = c.id;
    noter(`${c.nom} devient la capitale ${duR(r)}.`, { type: 'royaume', x: c.x, y: c.y });
  }
  if (!r.souverain || !G.habs.has(r.souverain) || royDe(G.habs.get(r.souverain)) !== r) succession(r, G.habs.get(r.souverain) || null);
  const pop = populationRoyaume(r);
  // relations
  for (const o of G.roys.values()) {
    if (o === r) continue;
    if (!voisins(r, o)) { if (r.relations[o.id] === undefined) continue; }
    let op = r.relations[o.id];
    if (op === undefined) op = affinite(r.race, o.race) + hasard(-10, 10);
    const cible = affinite(r.race, o.race) + humeurSouverain(r) + (r.alliances.includes(o.id) ? 30 : 0) - (enGuerre(r, o) ? 30 : 0) + Math.sin(G.temps / AN * 0.7 + r.id) * 15;
    op += (cible - op) * 0.06 + hasard(-3, 3);
    r.relations[o.id] = clamp(op, -100, 100);
  }
  // déclarer la guerre
  if (pop >= 12 && G.temps - r.fondation > AN * 9 && chance(0.03)) {
    for (const o of G.roys.values()) {
      if (o === r || enGuerre(r, o) || r.alliances.includes(o.id)) continue;
      const op = r.relations[o.id];
      const lame = (G.vils.get(r.capitale) || {}).voie === 'lame'; // qui aiguise ses lames cherche plus vite querelle
      if (op === undefined || op > (lame ? -34 : -50)) continue;
      if (!voisins(r, o)) continue;
      const po = populationRoyaume(o);
      if (pop < po * 0.7) continue;
      if (r.paix && r.paix[o.id] && G.temps - r.paix[o.id] < AN * 3) continue;
      if (!osent(r, o, lame)) continue; // des murs et de bonnes armes font réfléchir
      declarerGuerre(r, o);
      break;
    }
  }
  // alliances
  if (chance(0.03)) {
    for (const o of G.roys.values()) {
      if (o === r || enGuerre(r, o) || r.alliances.includes(o.id)) continue;
      if ((r.relations[o.id] || 0) > 55 && (o.relations[r.id] || 0) > 55 && voisins(r, o)) {
        r.alliances.push(o.id); o.alliances.push(r.id);
        noter(`Alliance entre ${leR(r)} et ${leR(o)}.`, { type: 'paix', imp: 1 });
        break;
      }
    }
  }
  // guerres en cours
  for (const id of r.guerres.slice()) {
    const o = G.roys.get(id);
    if (!o) { r.guerres = r.guerres.filter(x => x !== id); continue; }
    const duree = G.temps - (r.debutGuerre[id] || 0);
    const lassitude = duree / AN * 0.15 + (r.pertes[id] || 0) * 0.02 + (pacifiste(r) ? 0.2 : 0);
    if (duree > AN * 1.2 && chance(0.05 * lassitude)) { faireLaPaix(r, o); continue; }
    ordonnerAssaut(r, o);
  }
  // indépendance d'un village lointain et mécontent
  if (vils.length >= 3 && chance(0.02)) {
    const cap = G.vils.get(r.capitale);
    for (const v of vils) {
      if (v.id === r.capitale) continue;
      const chef = G.habs.get(v.chef);
      if (!chef || !aTrait(chef, 'ambitieux')) continue;
      const loin = cap ? dist(v.x, v.y, cap.x, cap.y) : 0;
      const humeur = [...v.membres].reduce((s, id) => s + (G.habs.get(id)?.humeur || 50), 0) / Math.max(1, v.membres.size);
      if ((loin > 34 || humeur < 40) && v.membres.size >= 10 && chance(0.4)) { independance(v, r, chef); break; }
    }
  }
}

// Attaque-t-on ? On compte les bras, le fer, et les murs d'en face
function osent(r, o, lame) {
  const f = x => villagesDe(x).reduce((s, v) => s + Equipement.puissance(v), 0);
  let eux = f(o) + 1; const nous = f(r) + 1;
  const machine = villagesDe(r).some(v => ['belier', 'catapulte', 'canon'].some(t => Savoirs.sait(v, t)));
  for (const v of villagesDe(o)) if (Defenses.complete(v)) eux += Savoirs.rang(v, 'mur') * (machine ? 0.8 : 2.4);
  return nous > eux * (lame ? 0.6 : 0.8) || chance(lame ? 0.5 : 0.35);
}

const pacifiste = r => r.race === 'sylvain' || r.race === 'nain';

function declarerGuerre(r, o) {
  r.guerres.push(o.id); o.guerres.push(r.id);
  r.debutGuerre[o.id] = G.temps; o.debutGuerre[r.id] = G.temps;
  r.pertes[o.id] = 0; o.pertes[r.id] = 0;
  noter(`${LeR(r)} déclare la guerre ${auR(o)} !`, { type: 'guerre', imp: 2 });
  Son.jouer('cor', 0, 0);
  for (const [a, b] of [[r, o], [o, r]]) { const v = G.vils.get(a.capitale); if (v) Ame.nouvelle('guerre', Recits.rumeur('guerre', null, null, b), { poids: 3, x: v.x, y: v.y, r: 9 }); }
  // les alliés suivent
  for (const id of o.alliances) { const a = G.roys.get(id); if (a && !enGuerre(a, r) && chance(0.6)) { a.guerres.push(r.id); r.guerres.push(a.id); a.debutGuerre[r.id] = G.temps; r.debutGuerre[a.id] = G.temps; noter(`${LeR(a)} vole au secours de son allié${o.genre === 'f' ? 'e' : ''}, ${leR(o)}.`, { type: 'guerre', imp: 1 }); } }
}

function faireLaPaix(r, o) {
  r.guerres = r.guerres.filter(id => id !== o.id);
  o.guerres = o.guerres.filter(id => id !== r.id);
  r.paix = r.paix || {}; o.paix = o.paix || {};
  r.paix[o.id] = G.temps; o.paix[r.id] = G.temps;
  r.relations[o.id] = 10; o.relations[r.id] = 10;
  for (const h of soldatsDe(r).concat(soldatsDe(o))) { if (h.ordre) { h.ordre = null; if (h.tache && h.tache.type === 'assaut') finTache(h); } }
  noter(`La paix est signée entre ${leR(r)} et ${leR(o)}.`, { type: 'paix', imp: 2 });
  Son.jouer('paix', 0, 0);
}

function ordonnerAssaut(r, o) {
  const soldats = soldatsDe(r);
  if (!soldats.length) return;
  // la cible : le village ennemi le plus proche de nos villages
  let cible = null, bd = Infinity;
  for (const vo of villagesDe(o)) for (const vr of villagesDe(r)) {
    const d = dist2(vo.x, vo.y, vr.x, vr.y);
    if (d < bd && M.ile[caseDe(vo.x, vo.y)] === M.ile[caseDe(vr.x, vr.y)]) { bd = d; cible = vo; }
  }
  if (!cible) return;
  const engages = soldats.filter(h => h.ordre && h.ordre.vil === cible.id).length;
  const voulus = Math.ceil(soldats.length * 0.7);
  for (const h of soldats) {
    if (engages >= voulus) break;
    if (h.ordre || h.dedans || h.garde) continue;
    if (M.ile[caseDe(h.x, h.y)] !== M.ile[caseDe(cible.x, cible.y)]) continue;
    h.ordre = { vil: cible.id };
    if (!h.tache || ['flaner', 'entrainer', 'patrouiller', 'repos'].includes(h.tache.type)) { finTache(h); h.tache = { type: 'assaut', t: 0 }; }
  }
  if (r.cibleGuerre !== cible.id) { cible.attaques = (cible.attaques || 0) + 1; cible.voieT = 0; }
  r.cibleGuerre = cible.id;
}

// Prise d'un village : des assaillants sur la place, plus personne pour la défendre
function majConquetes(dt) {
  if ((G.pas % 10) !== 0) return;
  for (const v of G.vils.values()) {
    const roy = G.roys.get(v.roy);
    if (!roy || !roy.guerres.length) { v.siege = 0; continue; }
    let assaillants = 0, vainqueur = null, defenseurs = 0;
    Spatial.autour(v.x, v.y, 4, u => {
      if (!u.race || u.dedans || u.mort) return;
      const ru = royDe(u);
      if (!ru) return;
      if (ru === roy && estAdulte(u) && !estVieux(u)) defenseurs++;
      else if (enGuerre(ru, roy) && u.ordre && u.ordre.vil === v.id) { assaillants++; vainqueur = ru; }
    });
    if (assaillants >= 2 && defenseurs === 0) {
      v.siege = (v.siege || 0) + dt * 10;
      if (v.siege > 8) capturer(v, vainqueur);
    } else v.siege = Math.max(0, (v.siege || 0) - dt * 10);
  }
}

function capturer(v, vainqueur) {
  const ancien = G.roys.get(v.roy);
  v.siege = 0;
  const pillage = vainqueur.race === 'orque' || chance(0.25);
  if (pillage) {
    const maisons = v.bats.map(id => G.bats.get(id)).filter(b => b && b.type === 'maison');
    melanger(maisons);
    for (const b of maisons.slice(0, hasardEntier(1, 3))) allumerFeu(idx(b.x, b.y), 1);
    for (const k in v.res) v.res[k] = Math.floor(v.res[k] * 0.4);
  }
  v.roy = vainqueur.id;
  Savoirs.butin(v, vainqueur);
  Savoirs.friser(v, '⚔️', `Conquis par ${leR(vainqueur)}.`, 1); v.attaques = (v.attaques || 0) + 1;
  for (const w of villagesDe(vainqueur)) if (w !== v && dist2(w.x, w.y, v.x, v.y) < 2500) w.victoires = (w.victoires || 0) + 1;
  if (ancien) { ancien.pertes[vainqueur.id] = (ancien.pertes[vainqueur.id] || 0) + 10; if (ancien.capitale === v.id) ancien.capitale = 0; }
  for (const id of v.membres) { const h = G.habs.get(id); if (h) { h.humeur = Math.max(0, h.humeur - 25); if (h.metier === 'soldat') h.metier = 'bucheron'; } }
  for (const h of G.habs.values()) if (h.ordre && h.ordre.vil === v.id) { h.ordre = null; if (h.tache && h.tache.type === 'assaut') finTache(h); }
  noter(`${v.nom} a été ${pillage ? 'pillé et ' : ''}conquis par ${leR(vainqueur)}${ancien ? ' aux dépens ' + duR(ancien) : ''} !`, { type: 'guerre', x: v.x, y: v.y, imp: 2 });
  Son.jouer('cor', v.x, v.y);
  G.versionTerritoire = (G.versionTerritoire || 0) + 1;
  if (ancien && !villagesDe(ancien).length) disparaitreRoyaume(ancien, 'son dernier village est tombé');
}

function independance(v, ancien, chef) {
  const r = fonderRoyaume(v.race, v, chef);
  v.roy = r.id;
  r.capitale = v.id;
  r.relations[ancien.id] = -60; ancien.relations[r.id] = -60;
  noter(`${v.nom} se révolte et proclame son indépendance !`, { type: 'guerre', x: v.x, y: v.y, imp: 2 });
  if (chance(0.5)) declarerGuerre(ancien, r);
  G.versionTerritoire = (G.versionTerritoire || 0) + 1;
}
