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
  for (const o of G.roys.values()) if (o.suzerain === r.id) { o.suzerain = 0; noter(`${LeR(o)} ne doit plus rien à personne.`, { type: 'paix', imp: 1 }); }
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

// ---------- qui gagne ? ----------
// r.bilan[o.id] = ce que r a fait à o pendant la guerre en cours : { tues, pris (prisonniers), vils (villages) }
function compter(r, o, quoi, n = 1) { if (!r || !o) return; r.bilan = r.bilan || {}; const b = r.bilan[o.id] || (r.bilan[o.id] = { tues: 0, pris: 0, vils: 0 }); b[quoi] += n; }
const pointsDe = (r, o) => { const b = r.bilan && r.bilan[o.id]; return b ? b.tues + b.pris * 1.6 + b.vils * 7 : 0; };
function avantage(r, o) { const a = pointsDe(r, o), b = pointsDe(o, r); return (a - b) / (a + b + 5); } // de -1 (r perd) à 1 (r gagne)
function puissanceRoy(r) { return villagesDe(r).reduce((s, v) => s + Equipement.puissance(v), 0) + populationRoyaume(r) * 0.12; }
const vassauxDe = r => [...G.roys.values()].filter(o => o.suzerain === r.id);
const lies = (r, o) => r.suzerain === o.id || o.suzerain === r.id || (r.suzerain && r.suzerain === o.suzerain); // un seigneur et les siens ne se font pas la guerre
// on garde la mémoire des guerres finies : { a, b, an0, an1, fin, gagnant, ba, bb }
function archiverGuerre(r, o, fin, gagnant) {
  const l = G.guerresPassees || (G.guerresPassees = []), f = x => ({ id: x.id, nom: x.nom, genre: x.genre, race: x.race, coul: x.couleur });
  l.push({ a: f(r), b: f(o), an0: Math.floor((r.debutGuerre[o.id] || G.temps) / AN) + 1, an1: annee(), fin, gagnant: gagnant ? gagnant.id : 0, ba: Object.assign({ tues: 0, pris: 0, vils: 0 }, r.bilan && r.bilan[o.id]), bb: Object.assign({ tues: 0, pris: 0, vils: 0 }, o.bilan && o.bilan[r.id]), motif: (r.motifs && r.motifs[o.id]) || (o.motifs && o.motifs[r.id]) || '' });
  if (l.length > 40) l.shift();
}

// peuvent-ils s'atteindre à pied ? (sans quoi une guerre ne serait que des mots)
function memeTerre(a, b) { const s = new Set(villagesDe(a).map(v => M.ile[caseDe(v.x, v.y)])); return villagesDe(b).some(v => s.has(M.ile[caseDe(v.x, v.y)])); }
function voisins(a, b, plus = 0) {
  for (const va of G.vils.values()) {
    if (va.roy !== a.id) continue;
    for (const vb of G.vils.values()) if (vb.roy === b.id) {
      const d = dist2(va.x, va.y, vb.x, vb.y), s = va.rayon + vb.rayon + 14;
      if (d < s * s || (plus && d < (s + plus) * (s + plus) && M.ile[caseDe(va.x, va.y)] === M.ile[caseDe(vb.x, vb.y)])) return true;
    }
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
  const pop = populationRoyaume(r), cu = CULTURES[r.race];
  if (r.suzerain && !G.roys.has(r.suzerain)) r.suzerain = 0;
  if (r.suzerain) subir(r, G.roys.get(r.suzerain));
  joug(r, vils);
  // relations
  for (const o of G.roys.values()) {
    if (o === r) continue;
    if (!voisins(r, o, cu.loin)) { if (r.relations[o.id] === undefined) continue; }
    let op = r.relations[o.id];
    if (op === undefined) op = affinite(r.race, o.race) + hasard(-10, 10);
    const cible = affinite(r.race, o.race) + Peuples.penchant(r, o) + humeurSouverain(r) + (r.alliances.includes(o.id) ? 30 : 0) - (enGuerre(r, o) ? 30 : 0) + Math.sin(G.temps / AN * 0.7 + r.id) * 15;
    op += (cible - op) * 0.06 + hasard(-3, 3);
    r.relations[o.id] = clamp(op, -100, 100);
  }
  // déclarer la guerre
  // chaque peuple a son seuil, son audace et ses raisons (peuples.js)
  if (!r.suzerain && G.temps > (r.repit || 0) && pop >= cu.popMin && G.temps - r.fondation > AN * cu.ageMin && r.guerres.length < 2 && chance(cu.guerre * (r.guerres.length ? 0.25 : 1))) {
    for (const o of melanger([...G.roys.values()])) {
      if (o === r || enGuerre(r, o) || r.alliances.includes(o.id) || lies(r, o)) continue;
      const op = r.relations[o.id];
      const lame = (G.vils.get(r.capitale) || {}).voie === 'lame'; // qui aiguise ses lames cherche plus vite querelle
      if (op === undefined || op > cu.seuil + (lame ? 12 : 0)) continue;
      if (!voisins(r, o, cu.loin) || !memeTerre(r, o)) continue;
      const po = populationRoyaume(o);
      if (pop < po * cu.ose * 0.8) continue;
      if (r.paix && r.paix[o.id] && G.temps - r.paix[o.id] < AN * cu.repos) continue;
      if (!osent(r, o, lame)) continue; // des murs et de bonnes armes font réfléchir
      declarerGuerre(r, o, Peuples.motif(r, o));
      break;
    }
  }
  // alliances
  if (chance(0.03)) {
    for (const o of G.roys.values()) {
      if (o === r || enGuerre(r, o) || r.alliances.includes(o.id)) continue;
      const facile = r.race === 'humain' || o.race === 'humain' ? 34 : 48; // les Humains signent volontiers
      if ((r.relations[o.id] || 0) > facile && (o.relations[r.id] || 0) > facile && !lies(r, o) && voisins(r, o, 10)) {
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
    const lassitude = (duree / AN * 0.15 + (r.pertes[id] || 0) * 0.02 + (pacifiste(r) ? 0.2 : 0)) * cu.lasse;
    // l'autre est à genoux : plutôt que de tout raser, on le soumet
    if (duree > AN * 0.7 && !r.suzerain && avantage(r, o) > 0.42 && puissanceRoy(r) > puissanceRoy(o) * 1.5 && chance(cu.soumet * 0.09)) { soumettre(r, o); continue; }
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
  const c = CULTURES[r.race];
  return nous > eux * c.ose * (lame ? 0.8 : 1) || chance(c.bravade + (lame ? 0.12 : 0));
}

const pacifiste = r => r.race === 'sylvain' || r.race === 'nain';

function entrerEnGuerre(r, o) {
  r.guerres.push(o.id); o.guerres.push(r.id);
  r.debutGuerre[o.id] = G.temps; o.debutGuerre[r.id] = G.temps;
  r.pertes[o.id] = 0; o.pertes[r.id] = 0;
  for (const [a, b] of [[r, o], [o, r]]) { a.bilan = a.bilan || {}; a.bilan[b.id] = { tues: 0, pris: 0, vils: 0 }; a.alliances = a.alliances.filter(i => i !== b.id); if (a.suzerain === b.id) a.suzerain = 0; }
}
function declarerGuerre(r, o, motif) {
  if (enGuerre(r, o)) return;
  const etaitSoumis = r.suzerain === o.id;
  entrerEnGuerre(r, o);
  (r.motifs || (r.motifs = {}))[o.id] = motif || ''; (o.affronts || (o.affronts = {}))[r.id] = annee();
  // ceux qui dépendent de l'un suivent, et un seigneur défend les siens
  for (const w of vassauxDe(r)) if (w !== o && !enGuerre(w, o) && chance(0.6)) { entrerEnGuerre(w, o); noter(`${LeR(w)} doit suivre ${leR(r)} à la guerre.`, { type: 'guerre' }); }
  const s = !etaitSoumis && o.suzerain && G.roys.get(o.suzerain); if (s && s !== r && !enGuerre(s, r) && chance(0.65)) { entrerEnGuerre(s, r); noter(`${LeR(s)} défend ${leR(o)}, qui lui paie tribut.`, { type: 'guerre', imp: 1 }); }
  noter(`${LeR(r)} déclare la guerre ${auR(o)}${motif ? ` : ${motif}` : ''} !`, { type: 'guerre', imp: 2 });
  for (const w of G.roys.values()) { // l'ennemi d'à côté sera peut-être le nôtre demain
    if (w === r || w === o || w.race === r.race || w.suzerain || w.guerres.length || enGuerre(w, r) || lies(w, r) || r.alliances.includes(w.id) || (w.relations[o.id] || 0) < -22 || !voisins(w, r, 30) || puissanceRoy(r) < puissanceRoy(o) * 1.15) continue;
    if (!chance(CULTURES[w.race].front)) continue;
    entrerEnGuerre(w, r); (w.motifs || (w.motifs = {}))[r.id] = `aider ${leR(o)}`; w.relations[o.id] = Math.min(100, (w.relations[o.id] || 0) + 30); o.relations[w.id] = Math.min(100, (o.relations[w.id] || 0) + 40);
    noter(`${LeR(w)} fait front avec ${leR(o)} contre ${leR(r)}.`, { type: 'guerre', imp: 1 });
  }
  Son.jouer('cor', 0, 0);
  for (const [a, b] of [[r, o], [o, r]]) { const v = G.vils.get(a.capitale); if (v) Ame.nouvelle('guerre', Recits.rumeur('guerre', null, null, b), { poids: 3, x: v.x, y: v.y, r: 9 }); }
  // les alliés suivent
  for (const id of o.alliances) { const a = G.roys.get(id); if (a && a !== r && !enGuerre(a, r) && !lies(a, r) && chance(0.6)) { entrerEnGuerre(a, r); noter(`${LeR(a)} vole au secours de son allié${o.genre === 'f' ? 'e' : ''}, ${leR(o)}.`, { type: 'guerre', imp: 1 }); } }
}

// Le vaincu plie le genou : il garde son souverain et ses terres, mais paie tribut et suit son seigneur à la guerre
function soumettre(r, o) {
  const sr = G.habs.get(r.souverain), so = G.habs.get(o.souverain);
  archiverGuerre(r, o, 'soumission', r); faireLaPaix(r, o, true);
  for (const id of o.guerres.slice()) { const x = G.roys.get(id); if (x) faireLaPaix(o, x); }
  for (const w of vassauxDe(o)) w.suzerain = r.id; // les vassaux du vaincu changent de maître
  o.suzerain = r.id; o.soumisT = G.temps; o.soumisAn = annee(); o.tTribut = G.temps + JOUR * 2; o.relations[r.id] = -30; r.relations[o.id] = 5; o.alliances = [];
  noter(`${LeR(o)} plie le genou devant ${leR(r)} : ${so ? nomComplet(so) : 'son peuple'} paiera tribut${sr ? ` à ${nomComplet(sr)}` : ''}.`, { type: 'guerre', imp: 2, qui: [so, sr].filter(Boolean).map(h => h.id) });
  if (so) { ajouterBio(so, `A dû plier le genou devant ${leR(r)}.`); Ame.souvenir(so, 'soumis', 'J\'ai posé un genou par terre. Le sol était froid. Derrière moi, personne ne respirait.', -9); }
  if (sr) { ajouterBio(sr, `A soumis ${leR(o)}.`); Ame.souvenir(sr, 'victoire', `J'ai vu un souverain à genoux. J'avais imaginé que ce serait plus agréable.`, 5); }
  Son.jouer('cor', 0, 0); G.versionTerritoire = (G.versionTerritoire || 0) + 1;
}
// ce que coûte un seigneur : le tribut, et parfois la révolte
function subir(r, s) {
  if (G.temps > (r.tTribut || 0)) {
    r.tTribut = G.temps + JOUR * 2; const a = G.vils.get(r.capitale), b = G.vils.get(s.capitale);
    if (a && b) for (const [k, f] of [['nourriture', 0.1], ['bois', 0.12], ['pierre', 0.12], ['fer', 0.25], ['or', 0.34]]) { const q = Math.floor((a.res[k] || 0) * f); if (q > 0 && !(k === 'nourriture' && a.res[k] < a.membres.size * 2.6)) { a.res[k] -= q; b.res[k] = (b.res[k] || 0) + q; r.tribut = (r.tribut || 0) + q; } }
  }
  if (G.temps - (r.soumisT || 0) < AN * 1.5) return;
  const h = G.habs.get(r.souverain), f = { orque: 2.2, nain: 1.5, humain: 1.2, sylvain: 0.5 }[r.race] * (s.guerres.length ? 2 : 1) * clamp(puissanceRoy(r) / Math.max(1, puissanceRoy(s)), 0.15, 1.6) * (h && (aTrait(h, 'courageux') || aTrait(h, 'bagarreur') || aTrait(h, 'ambitieux')) ? 1.6 : 1) * (h && aTrait(h, 'peureux') ? 0.4 : 1);
  if (!chance(0.0065 * f)) return;
  noter(`${LeR(r)} refuse de payer le tribut et se soulève contre ${leR(s)} !`, { type: 'guerre', imp: 2, qui: h ? [h.id] : [] });
  if (h) ajouterBio(h, `S'est soulevé${accordE(h)} contre ${leR(s)}.`);
  const autres = vassauxDe(s).filter(w => w !== r);
  declarerGuerre(r, s, 'on ne paiera plus');
  for (const w of autres) if (!enGuerre(w, s) && G.temps - (w.soumisT || 0) > AN && chance(0.45)) { w.suzerain = 0; for (const id of w.guerres.slice()) if (id === r.id) faireLaPaix(w, r, true); entrerEnGuerre(w, s); (w.motifs || (w.motifs = {}))[s.id] = 'se libérer ensemble'; noter(`${LeR(w)} se soulève aussi contre ${leR(s)} !`, { type: 'guerre', imp: 1 }); }
}
// les villages conquis : ils travaillent pour la capitale, et le temps finit par les adoucir
function joug(r, vils) {
  const cap = G.vils.get(r.capitale);
  for (const v of vils) {
    if (!v.joug) continue;
    if (v.joug.roy !== r.id) { v.joug = null; continue; }
    if (annee() - v.joug.an > (v.race === r.race ? 4 : r.race === 'orque' ? 22 : 13)) { v.joug = null; noter(`À ${v.nom}, plus personne ne parle de la conquête. On dit « chez nous » en montrant la carte.`, { type: 'paix', x: v.x, y: v.y }); continue; }
    if (cap && cap !== v && G.temps > (v.joug.t || 0)) { v.joug.t = G.temps + JOUR * 2; for (const k of ['nourriture', 'bois', 'pierre', 'fer', 'or']) { const q = Math.floor((v.res[k] || 0) * 0.12); if (q > 0 && !(k === 'nourriture' && v.res[k] < v.membres.size * 2.6)) { v.res[k] -= q; cap.res[k] = (cap.res[k] || 0) + q; } } }
    const garnison = soldatsDe(r).filter(h => dist2(h.x, h.y, v.x, v.y) < 220).length, chef = G.habs.get(v.chef);
    if (chef && v.membres.size >= 6 && annee() - v.joug.an >= 2 && chance(0.004 * (r.guerres.length ? 2 : 1) * (v.race === 'orque' ? 1.8 : 1) / (1 + garnison * 0.5))) { revolte(v, r, chef); return; }
  }
}
function revolte(v, r, chef) {
  const ancien = G.roys.get(v.joug.deRoy); v.joug = null;
  if (ancien && ancien !== r && villagesDe(ancien).length && !lies(ancien, r)) {
    v.roy = ancien.id; noter(`${v.nom} chasse ses maîtres et rejoint ${leR(ancien)} !`, { type: 'guerre', x: v.x, y: v.y, imp: 2 }); G.versionTerritoire = (G.versionTerritoire || 0) + 1;
    if (!enGuerre(ancien, r) && chance(0.6)) declarerGuerre(r, ancien, `${v.nom} a changé de camp`); return;
  }
  independance(v, r, chef);
}

function faireLaPaix(r, o, muet) {
  if (!muet && enGuerre(r, o)) { const a = avantage(r, o); archiverGuerre(r, o, 'paix', a > 0.18 ? r : a < -0.18 ? o : null); }
  const rendus = Captifs.echanger(r, o);
  r.guerres = r.guerres.filter(id => id !== o.id);
  o.guerres = o.guerres.filter(id => id !== r.id);
  for (const x of [r, o]) x.repit = G.temps + AN * CULTURES[x.race].repos * hasard(0.7, 1.2);
  r.paix = r.paix || {}; o.paix = o.paix || {};
  r.paix[o.id] = G.temps; o.paix[r.id] = G.temps;
  r.relations[o.id] = r.race === 'nain' ? -18 : 10; o.relations[r.id] = o.race === 'nain' ? -18 : 10; // un Nain signe, mais n'oublie pas
  for (const h of soldatsDe(r).concat(soldatsDe(o))) { if (h.ordre) { h.ordre = null; if (h.tache && h.tache.type === 'assaut') finTache(h); } }
  if (!muet) noter(`La paix est signée entre ${leR(r)} et ${leR(o)}${rendus.n ? ` : ${accord(rendus.n, 'prisonnier rentre', 'prisonniers rentrent')} chez ${rendus.n > 1 ? 'eux' : 'lui'}` : ''}${rendus.gardes ? `${rendus.n ? ', mais' : ', mais'} ${accord(rendus.gardes, 'prisonnier n\'est pas rendu', 'prisonniers ne sont pas rendus')}` : ''}.`, { type: 'paix', imp: 2 });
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
  const voulus = Math.ceil(soldats.length * CULTURES[r.race].engage);
  for (const h of soldats) {
    if (engages >= voulus) break;
    if (h.ordre || h.dedans || h.garde || h.escorte || h.visite || (h.tache && h.tache.type === 'areneCombat')) continue;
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
      if (v.siege > 11) capturer(v, vainqueur);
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
    for (const k in v.res) v.res[k] = Math.floor(v.res[k] * (k === 'nourriture' ? 0.65 : 0.4));
  }
  if (ancien && villagesDe(ancien).length === 1 && !vainqueur.suzerain && ancien.souverain && vainqueur.race !== ancien.race && chance(vainqueur.race === 'sylvain' ? 1 : 0.88)) {
    for (const h of G.habs.values()) if (h.ordre && h.ordre.vil === v.id) { h.ordre = null; if (h.tache && h.tache.type === 'assaut') finTache(h); }
    for (const c of Captifs.de(v)) if (c.captif.orig.roy === vainqueur.id) Captifs.liberer(c, 'secours');
    v.attaques = (v.attaques || 0) + 1; ancien.affronts = ancien.affronts || {}; ancien.affronts[vainqueur.id] = annee();
    if (vainqueur.race === 'sylvain') { faireLaPaix(vainqueur, ancien); return; } // les Sylvains rentrent chez eux
    if (vainqueur.race === 'orque') { v._ancienRoy = ancien; Captifs.deporter(v, vainqueur, hasardEntier(1, 2)); v._ancienRoy = null; }
    Savoirs.friser(v, '⚔️', `A plié le genou devant ${leR(vainqueur)}.`, 1);
    soumettre(vainqueur, ancien); return;
  }
  v.roy = vainqueur.id; compter(vainqueur, ancien, 'vils'); if (ancien) (ancien.affronts || (ancien.affronts = {}))[vainqueur.id] = annee();
  const repris = v.joug && v.joug.deRoy === vainqueur.id;
  v.joug = repris || !ancien ? null : { roy: vainqueur.id, deRoy: ancien.id, de: ancien.nom, genre: ancien.genre, an: annee(), t: 0 };
  for (const c of Captifs.de(v)) if (c.captif.orig.roy === vainqueur.id) Captifs.liberer(c, 'secours'); else c.captif.roy = vainqueur.id;
  if (!repris && vainqueur.race === 'orque') { v._ancienRoy = ancien; Captifs.deporter(v, vainqueur, hasardEntier(1, 3)); v._ancienRoy = null; }
  Savoirs.butin(v, vainqueur);
  Savoirs.friser(v, '⚔️', `Conquis par ${leR(vainqueur)}.`, 1); v.attaques = (v.attaques || 0) + 1;
  for (const w of villagesDe(vainqueur)) if (w !== v && dist2(w.x, w.y, v.x, v.y) < 2500) w.victoires = (w.victoires || 0) + 1;
  if (ancien) { ancien.pertes[vainqueur.id] = (ancien.pertes[vainqueur.id] || 0) + 10; if (ancien.capitale === v.id) ancien.capitale = 0; }
  for (const id of v.membres) { const h = G.habs.get(id); if (h) { h.humeur = Math.max(0, h.humeur - 25); if (h.metier === 'soldat') h.metier = 'bucheron'; } }
  for (const h of G.habs.values()) if (h.ordre && h.ordre.vil === v.id) { h.ordre = null; if (h.tache && h.tache.type === 'assaut') finTache(h); }
  noter(repris ? `${v.nom} est libéré par ${leR(vainqueur)} !` : `${v.nom} a été ${pillage ? 'pillé et ' : ''}conquis par ${leR(vainqueur)}${ancien ? ' aux dépens ' + duR(ancien) : ''} !`, { type: 'guerre', x: v.x, y: v.y, imp: 2 });
  Son.jouer('cor', v.x, v.y);
  G.versionTerritoire = (G.versionTerritoire || 0) + 1;
  if (ancien && !villagesDe(ancien).length) { archiverGuerre(vainqueur, ancien, 'chute', vainqueur); disparaitreRoyaume(ancien, 'son dernier village est tombé'); }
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
