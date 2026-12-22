'use strict';
// ===== Ici-Bas · villages : fondation, territoire, chantiers, métiers, colons, bateaux =====

const NIVEAUX_VILLAGE = ['Campement', 'Hameau', 'Village', 'Bourg', 'Cité'];
const SEUILS_NIVEAU = [0, 5, 14, 28, 46];
const RESSOURCES = { nourriture: '🍞', bois: '🪵', pierre: '🪨', fer: '⛓️', or: '🪙', outils: '🔨' };

function rejoindreVillage(h, v) {
  if (h.vil === v.id) return;
  if (h.vil) quitterVillage(h);
  h.vil = v.id;
  v.membres.add(h.id);
}
function quitterVillage(h) {
  const v = G.vils.get(h.vil);
  if (v) { v.membres.delete(h.id); if (v.chef === h.id) v.chef = 0; }
  h.vil = 0; h.garde = false; h.ordre = null;
  quitterMaison(h);
}

// --- Fondation ---
function trouverCentre(x, y, rayon) {
  for (let r = 0; r <= rayon; r++) {
    for (let k = 0; k < 8 + r * 6; k++) {
      const a = alea() * Math.PI * 2;
      const cx = Math.round(x + Math.cos(a) * r - 1), cy = Math.round(y + Math.sin(a) * r - 1);
      if (emplacementValide('centre', cx, cy, null)) {
        let libre = true;
        for (let yy = cy - 1; yy <= cy + 2 && libre; yy++) for (let xx = cx - 1; xx <= cx + 2; xx++) if (dans(xx, yy) && M.terr[idx(xx, yy)]) { libre = false; break; }
        if (libre) return { x: cx, y: cy };
      }
    }
  }
  return null;
}

function fonderVillage(race, x, y, fondateurs, roy) {
  const p = trouverCentre(x, y, 6);
  if (!p) return null;
  const v = {
    id: nouvelId(), nom: nomVillageAuHasard(race), race, roy: 0, x: p.x + 1, y: p.y + 1, fondation: G.temps,
    res: { nourriture: 24, bois: 12, pierre: 0, fer: 0, or: 0, outils: 0 }, prod: {},
    bats: [], membres: new Set(), niveau: 0, rayon: 5, chef: 0, centre: 0, grenier: 0, mine: 0, forge: 0, temple: 0, caserne: 0, port: 0,
    champs: [], feux: 0, fete: 0, cimetiere: null, nbTombes: 0, timer: alea(), tMetiers: 0, naissances: 0, histo: [], echecsMaison: 0,
    derniereFete: -10, tColons: AN * hasard(1.5, 3), ancienRayon: 0
  };
  G.vils.set(v.id, v);
  const c = creerBatiment('centre', v, p.x, p.y, 0, true);
  v.centre = c.id;
  for (const h of fondateurs) rejoindreVillage(h, v);
  const chef = fondateurs.filter(h => estAdulte(h)).sort((a, b) => scoreChef(b) - scoreChef(a))[0];
  v.chef = chef ? chef.id : 0;
  revendiquer(v);
  Savoirs.initier(v, roy ? G.vils.get(roy.capitale) : null); // des colons emportent ce qu'ils savent
  if (roy) { v.roy = roy.id; }
  else {
    const r = fonderRoyaume(race, v, chef);
    v.roy = r.id;
  }
  const R = G.roys.get(v.roy);
  for (const h of fondateurs) ajouterBio(h, `A fondé le village ${de_(v.nom)}.`);
  noter(roy ? `Des colons ${roy.race === race ? '' : RACES[race].nom.toLowerCase() + ' '}${duR(R)} ont fondé ${v.nom}.` : `${chef ? nomComplet(chef) + ' et les siens' : 'Une tribu ' + RACES[race].nom.toLowerCase()} ont fondé ${v.nom}.`, { type: 'fondation', x: v.x, y: v.y, qui: fondateurs.map(h => h.id), imp: 1 });
  Son.jouer('fondation', v.x, v.y);
  Effets.ajouter('confettis', v.x, v.y - 0.5, { n: 20 });
  return v;
}

function scoreChef(h) {
  let s = age(h) * 0.5 + (h.heros ? 50 : 0);
  if (h.gloire) s += Math.min(26, h.gloire.p * 0.24); // on suit volontiers un champion
  if (aTrait(h, 'sage')) s += 20;
  if (aTrait(h, 'ambitieux')) s += 15;
  if (aTrait(h, 'courageux')) s += 5;
  if (aTrait(h, 'paresseux')) s -= 10;
  if (estVieux(h)) s -= 5;
  return s;
}

function trouverSiteVillage(x, y, race, depuisId) {
  const depart = caseDe(x, y);
  const ile = depart >= 0 ? M.ile[depart] : 0;
  let best = null, bs = -Infinity;
  const rMin = depuisId ? 11 : 0, rMax = depuisId ? 30 : 13;
  for (let k = 0; k < 70; k++) {
    const a = alea() * Math.PI * 2, r = rMin + alea() * (rMax - rMin);
    const cx = Math.floor(x + Math.cos(a) * r), cy = Math.floor(y + Math.sin(a) * r);
    if (!dans(cx, cy)) continue;
    const i = idx(cx, cy);
    if (ile && M.ile[i] !== ile) continue;
    const s = scoreSite(cx, cy, race);
    if (s > bs) { bs = s; best = { x: cx, y: cy }; }
  }
  return bs > -50 ? best : null;
}

function scoreSite(cx, cy, race) {
  const i = idx(cx, cy);
  const t = M.type[i];
  if (t !== TY.HERBE && !(race === 'nain' && t === TY.COLLINE)) return -Infinity;
  for (const v of G.vils.values()) if (dist2(v.x, v.y, cx, cy) < Math.pow(v.rayon + 8, 2)) return -Infinity;
  let s = 0;
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
    const x = cx + dx, y = cy + dy;
    if (!dans(x, y)) { s -= 2; continue; }
    const j = idx(x, y);
    if (M.terr[j]) s -= 3;
    const tj = M.type[j];
    if (tj === TY.HERBE) s += 1;
    else if (tj <= TY.EAU) s += dx * dx + dy * dy < 20 ? 0.6 : -0.3;
    else if (tj === TY.COLLINE || tj === TY.MONT) s += race === 'nain' ? 1.2 : -0.2;
    else if (tj === TY.NEIGE) s -= 1;
    const o = objetSur(j);
    if (o && o.type === 'arbre') s += race === 'sylvain' ? 0.9 : 0.3;
    if (o && o.type === 'buisson') s += 0.6;
    if (o && o.type === 'rocher') s += race === 'nain' ? 1 : 0.2;
  }
  return s + alea() * 4;
}

// --- Tribus nomades et colons ---
function creerTribu(race, x, y, taille) {
  const R = RACES[race];
  const n = taille || hasardEntier(3, 5);
  const membres = [];
  const ad = () => hasard(R.adulte + 1, R.adulte + Math.min(25, R.vieux * 0.4));
  if (n === 1) {
    const h = creerHabitant(race, chance(0.5) ? 'h' : 'f', ad(), x, y);
    ajouterBio(h, 'Apparu' + accordE(h) + ' dans le monde par la volonté des dieux.');
    return installer([h], x, y);
  }
  const pere = creerHabitant(race, 'h', ad(), x + hasard(-0.4, 0.4), y + hasard(-0.3, 0.3));
  const mere = creerHabitant(race, 'f', ad(), x + hasard(-0.4, 0.4), y + hasard(-0.3, 0.3), { nom: race === 'sylvain' ? undefined : pere.nom });
  pere.conjoint = mere.id; mere.conjoint = pere.id;
  ajouterBio(pere, `Apparu${''} dans le monde par la volonté des dieux, avec ${mere.prenom}.`);
  ajouterBio(mere, `Apparue dans le monde par la volonté des dieux, avec ${pere.prenom}.`);
  membres.push(pere, mere);
  if (n >= 5) {
    const p2 = creerHabitant(race, 'h', ad(), x + hasard(-0.5, 0.5), y + hasard(-0.4, 0.4));
    const m2 = creerHabitant(race, 'f', ad(), x + hasard(-0.5, 0.5), y + hasard(-0.4, 0.4), { nom: race === 'sylvain' ? undefined : p2.nom });
    p2.conjoint = m2.id; m2.conjoint = p2.id;
    for (const u of [p2, m2]) ajouterBio(u, 'Apparu' + accordE(u) + ' dans le monde par la volonté des dieux.');
    membres.push(p2, m2);
  }
  for (let k = membres.length; k < n; k++) {
    if (n === 4 || chance(0.5)) { // une famille : le couple et ses petits
      const e = creerHabitant(race, chance(0.5) ? 'h' : 'f', hasard(2, R.adulte - 1), x + hasard(-0.5, 0.5), y + hasard(-0.4, 0.4), { nom: pere.nom, pere: pere.id, mere: mere.id, parents: [pere, mere], eviter: new Set(membres.map(u => u.prenom)) });
      pere.enfants.push(e.id); mere.enfants.push(e.id);
      ajouterBio(e, `Enfant de ${pere.prenom} et ${mere.prenom}.`);
      membres.push(e);
    } else {
      const s = creerHabitant(race, chance(0.5) ? 'h' : 'f', ad(), x + hasard(-0.5, 0.5), y + hasard(-0.4, 0.4));
      ajouterBio(s, 'Apparu' + accordE(s) + ' dans le monde par la volonté des dieux.');
      membres.push(s);
    }
  }
  return installer(membres, x, y);
}
// Ceux qu'on vient de poser rejoignent les leurs tout près, sinon ils partent fonder leur village
function grAccueil(race, x, y) { // un village du même peuple à portée, ou une tribu encore en route
  for (const v of G.vils.values()) if (v.race === race && dist2(v.x, v.y, x, y) < Math.pow(v.rayon + 6, 2)) return { v };
  for (const g of G.groupes.values()) { const c = G.habs.get(g.chef); if (c && c.race === race && !g.colons && !g.bateau && dist2(c.x, c.y, x, y) < 144) return { g }; }
  return null;
}
function installer(membres, x, y) {
  const race = membres[0].race, a = grAccueil(race, x, y), R = RACES[race];
  for (const h of membres) h.metier = 'nomade';
  if (a && a.v) {
    for (const h of membres) { rejoindreVillage(h, a.v); h.metier = 'aucun'; }
    noter(membres.length > 1 ? `Une famille ${R.nom.toLowerCase()} rejoint ${a.v.nom}.` : `${nomComplet(membres[0])} rejoint ${a.v.nom}.`, { type: 'divers', x, y, qui: membres.map(h => h.id) });
    return membres;
  }
  const g = a ? a.g : { id: nouvelId(), chef: (membres.find(estAdulte) || membres[0]).id, membres: [], but: null, colons: false, roy: 0 };
  G.groupes.set(g.id, g);
  for (const h of membres) { g.membres.push(h.id); h.groupe = g.id; }
  if (g.membres.length < 5) g.patience = G.temps + 14; // seul ou à quelques-uns, on attend de voir si d'autres arrivent
  return membres;
}
// Un personnage choisi trait par trait (voir createur.js). o : { sexe, age, prenom, nom, traits, passe, app }
function poserPersonnage(race, x, y, o) {
  const h = creerHabitant(race, o.sexe, o.age, x, y, { prenom: o.prenom || '', nom: o.nom || '', traits: o.traits && o.traits.length ? o.traits.slice() : undefined });
  if (o.app) h.app = Object.assign({}, o.app);
  h.esperance = Math.max(h.esperance, o.age + hasard(3, 8)); // on ne pose pas quelqu'un pour le voir mourir le jour même
  ajouterBio(h, 'Apparu' + accordE(h) + ' dans le monde par la volonté des dieux.');
  if (estAdulte(h)) Combat.passe(h, o.passe);
  installer([h], x, y);
  return h;
}

function fonderDepuisGroupe(g, chef) {
  G.groupes.delete(g.id);
  const membres = g.membres.map(id => G.habs.get(id)).filter(Boolean);
  for (const h of membres) { h.groupe = 0; if (h.tache && (h.tache.type === 'suivre' || h.tache.type === 'migrer')) finTache(h); h.metier = 'aucun'; }
  const roy = g.roy ? G.roys.get(g.roy) : null;
  const v = fonderVillage(chef.race, chef.x, chef.y, membres, roy);
  if (!v) {
    // pas de place ici : on cherche plus loin
    const ng = { id: nouvelId(), chef: chef.id, membres: membres.map(h => h.id), but: null, colons: g.colons, roy: g.roy, depuis: g.depuis, echecs: (g.echecs || 0) + 1 };
    if (ng.echecs > 4) { for (const h of membres) h.metier = 'nomade'; return; }
    G.groupes.set(ng.id, ng);
    for (const h of membres) h.groupe = ng.id;
    return;
  }
  if (g.colons && g.ressources) { for (const k in g.ressources) v.res[k] += g.ressources[k]; }
}

function envoyerColons(v) {
  const membres = [...v.membres].map(id => G.habs.get(id)).filter(Boolean);
  // un jeune couple, ses enfants, et un ou deux célibataires
  const couples = membres.filter(h => h.conjoint && h.sexe === 'f' && estAdulte(h) && !estVieux(h) && h.id !== v.chef && G.habs.get(h.conjoint) && G.habs.get(h.conjoint).vil === v.id && G.habs.get(h.conjoint).id !== v.chef)
    .sort((a, b) => age(a) - age(b));
  if (!couples.length || Arenes.actifs.some(c => c.vil === v.id)) return false; // personne ne part un soir de duel
  const f = couples[0], m = G.habs.get(f.conjoint);
  const groupe = [f, m];
  for (const id of f.enfants) { const e = G.habs.get(id); if (e && estEnfant(e) && e.vil === v.id) groupe.push(e); }
  const celibs = membres.filter(h => !h.conjoint && estAdulte(h) && !estVieux(h) && h.id !== v.chef && !groupe.includes(h) && h.metier !== 'soldat' && !h.visite);
  melanger(celibs);
  for (const h of celibs.slice(0, hasardEntier(1, 3))) groupe.push(h);
  if (groupe.length < 3) return false;
  const site = trouverSiteVillage(v.x, v.y, v.race, v.id);
  if (!site) {
    // plus de place sur l'île : la mer
    const port = G.bats.get(v.port);
    v.echecsColons = (v.echecsColons || 0) + 1;
    if (port && port.prog >= 1 && v.res.bois >= 20) return lancerExpedition(v, groupe);
    return false;
  }
  const g = { id: nouvelId(), chef: m.id, membres: groupe.map(h => h.id), but: site, colons: true, roy: v.roy, depuis: v.id, ressources: { nourriture: 8, bois: 8 } };
  v.res.nourriture = Math.max(0, v.res.nourriture - 8); v.res.bois = Math.max(0, v.res.bois - 8);
  G.groupes.set(g.id, g);
  for (const h of groupe) { quitterVillage(h); h.groupe = g.id; h.metier = 'nomade'; finTache(h); h.dedans = 0; ajouterBio(h, `A quitté ${v.nom} pour fonder un nouveau village.`); }
  noter(`Des colons quittent ${v.nom} pour fonder un nouveau village.`, { type: 'divers', x: v.x, y: v.y, qui: groupe.map(h => h.id) });
  return true;
}

// --- Bateaux ---
function lancerExpedition(v, groupe) {
  const port = G.bats.get(v.port);
  if (!port || port.eau < 0) return false;
  // une côte lointaine, sur une autre île
  const ileIci = M.ile[idx(Math.floor(v.x), Math.floor(v.y))];
  let best = null, bs = -Infinity;
  for (let k = 0; k < 120; k++) {
    const x = hasardEntier(4, M.W - 5), y = hasardEntier(4, M.H - 5);
    const i = idx(x, y);
    if (M.ile[i] === ileIci || M.type[i] !== TY.HERBE) continue;
    const s = scoreSite(x, y, v.race) - dist(x, y, v.x, v.y) * 0.15;
    if (s > bs) { bs = s; best = { x, y }; }
  }
  if (!best || bs < 0) return false;
  const rive = chercherCase(best.x, best.y, 12, i => marchable(i) && bordDeau(i) && M.ile[i] === M.ile[idx(best.x, best.y)]);
  if (rive < 0) return false;
  const eauArr = eauVoisine(rive);
  if (eauArr < 0) return false;
  const chemin = Chemins.trouver(caseX(port.eau), caseY(port.eau), caseX(eauArr), caseY(eauArr), false, 20000, true);
  if (!chemin) return false;
  v.res.bois -= 20;
  const b = {
    id: nouvelId(), vil: v.id, roy: v.roy, x: caseX(port.eau) + 0.5, y: caseY(port.eau) + 0.5, px: 0, py: 0, dir: 1,
    chemin, i: 0, etat: 'embarque', passagers: groupe.map(h => h.id), rive, site: best, t: 0, depart: port.eau, retour: null
  };
  b.px = b.x; b.py = b.y;
  G.bateaux.set(b.id, b);
  const g = { id: nouvelId(), chef: groupe[1].id, membres: groupe.map(h => h.id), but: null, colons: true, roy: v.roy, depuis: v.id, bateau: b.id, ressources: { nourriture: 10, bois: 6 } };
  G.groupes.set(g.id, g);
  for (const h of groupe) { quitterVillage(h); h.groupe = g.id; h.metier = 'nomade'; finTache(h); h.dedans = 0; h.tache = { type: 'embarquer', t: 0, bateau: b.id }; ajouterBio(h, `A pris la mer depuis ${v.nom}.`); }
  noter(`Un navire quitte ${v.nom} vers des terres lointaines.`, { type: 'divers', x: b.x, y: b.y, qui: groupe.map(h => h.id), imp: 1 });
  return true;
}

TACHES.embarquer = function (h, t, dt) {
  const b = G.bateaux.get(t.bateau);
  if (!b) return true;
  if (b.etat !== 'embarque') return false;
  h.act = 'monte à bord du navire';
  const port = caseDe(b.x, b.y);
  const r = aller(h, caseX(port), caseY(port), true);
  if (r === 'echec') { b.passagers = b.passagers.filter(id => id !== h.id); return true; }
  if (r === 'ok') { h.dansBateau = b.id; h.tache = { type: 'aBord', t: 0, bateau: b.id }; }
  return false;
};
TACHES.aBord = function (h, t, dt) {
  const b = G.bateaux.get(t.bateau);
  if (!b) { h.dansBateau = 0; return true; }
  h.act = b.etat === 'voyage' ? 'navigue vers une terre nouvelle' : 'attend le départ';
  h.x = b.x; h.y = b.y;
  return false;
};

function majBateaux(dt) {
  for (const b of G.bateaux.values()) {
    b.px = b.x; b.py = b.y; b.t += dt;
    if (b.etat === 'embarque') {
      const tous = b.passagers.every(id => { const h = G.habs.get(id); return !h || h.dansBateau === b.id; });
      if (tous || b.t > 40) { b.passagers = b.passagers.filter(id => { const h = G.habs.get(id); return h && h.dansBateau === b.id; }); b.etat = 'voyage'; b.t = 0; }
      continue;
    }
    if (b.etat === 'voyage' || b.etat === 'retour') {
      if (b.i >= b.chemin.length) {
        if (b.etat === 'voyage') debarquer(b);
        else { G.bateaux.delete(b.id); }
        continue;
      }
      const c = b.chemin[b.i];
      const tx = caseX(c) + 0.5, ty = caseY(c) + 0.5;
      const d = dist(b.x, b.y, tx, ty), pas = 2.1 * dt;
      if (d <= pas) { b.x = tx; b.y = ty; b.i++; } else { b.x += (tx - b.x) / d * pas; b.y += (ty - b.y) / d * pas; }
      if (Math.abs(tx - b.x) > 0.02) b.dir = tx > b.x ? 1 : -1;
      if (chance(dt * 3)) Effets.ajouter('sillage', b.x - b.dir * 0.4, b.y + 0.2, {});
      for (const id of b.passagers) { const h = G.habs.get(id); if (h) { h.x = b.x; h.y = b.y; } }
    }
  }
}
function debarquer(b) {
  const g = [...G.groupes.values()].find(g => g.bateau === b.id);
  for (const id of b.passagers) {
    const h = G.habs.get(id);
    if (!h) continue;
    h.dansBateau = 0; h.x = caseX(b.rive) + 0.5 + hasard(-0.3, 0.3); h.y = caseY(b.rive) + 0.5 + hasard(-0.2, 0.2);
    finTache(h);
  }
  if (g) { g.but = b.site; g.bateau = 0; }
  noter(`Le navire a accosté sur une terre nouvelle.`, { type: 'divers', x: b.x, y: b.y, qui: b.passagers });
  b.passagers = [];
  b.chemin = b.chemin.slice().reverse(); b.i = 0; b.etat = 'retour';
}

// --- Le village vit ---
function majVillages(dt) {
  for (const v of G.vils.values()) {
    v.timer -= dt;
    if (v.fete > 0) v.fete -= dt;
    if (v.timer > 0) continue;
    v.timer = 1;
    try { majVillage(v); } catch (e) { erreurSim('village', e); }
  }
}

// Où brûle le feu du village (il dépend du bâtiment central, voir SPR.batiment) : on s'y retrouve le soir
function feuDuVillage(v) { return v.niveau < 2 ? { x: v.x, y: v.y + 0.1 } : v.race === 'sylvain' ? { x: v.x, y: v.y + 1.25 } : { x: v.x + 0.63, y: v.y + 1.2 }; }
function membresDe(v) { const l = []; for (const id of v.membres) { const h = G.habs.get(id); if (h) l.push(h); else v.membres.delete(id); } return l; }

function majVillage(v) {
  const membres = membresDe(v);
  const pop = membres.length;
  if (!pop) { abandonnerVillage(v); return; }
  const adultes = membres.filter(h => estAdulte(h) && !estVieux(h) && !h.groupe);
  // chef
  if (!v.chef || !G.habs.has(v.chef)) {
    const c = membres.filter(estAdulte).sort((a, b) => scoreChef(b) - scoreChef(a))[0];
    v.chef = c ? c.id : 0;
    if (c) { ajouterBio(c, `Est devenu${accordE(c)} ${c.sexe === 'f' ? 'cheffe' : 'chef'} ${de_(v.nom)}.`); if (v.niveau > 0) Ame.souvenir(c, 'chef', `On m'a confié ${v.nom}. J'ai dit oui avant de réfléchir.`, 7); Ame.verifierReve(c); }
  }
  // niveau
  let n = 0;
  for (let k = 0; k < SEUILS_NIVEAU.length; k++) if (pop >= SEUILS_NIVEAU[k]) n = k;
  if (n > v.niveau) {
    v.niveau = n;
    const c = G.bats.get(v.centre);
    if (c) { c.niv = n; c.pvMax = DEF_BAT.centre.pv * (1 + n * 0.5); c.pv = c.pvMax; c.prog = n >= 2 ? 0.35 : 1; }
    noter(`${v.nom} est devenu${n >= 4 ? 'e une cité' : n === 3 ? ' un bourg' : n === 2 ? ' un village' : ' un hameau'} (${pop} habitants).`, { type: 'divers', x: v.x, y: v.y, imp: n >= 3 ? 1 : 0 });
    Effets.ajouter('confettis', v.x, v.y - 1, { n: 16 });
  }
  // territoire
  const rayonVoulu = Math.min(15, 5 + v.niveau * 1.4 + Math.min(4, pop / 9));
  v.rayon = rayonVoulu;
  if (Math.abs(v.ancienRayon - v.rayon) > 0.4 || (G.pas + v.id) % 300 < 20) { revendiquer(v); v.ancienRayon = v.rayon; }
  // feux
  v.feux = 0;
  for (const i of G.feux.keys()) if (M.terr[i] === v.id) v.feux++;
  // logement, chantiers, champs, métiers
  loger(v, membres);
  if ((G.pas + v.id) % 3 === 0 || v.bats.length < 3) planifier(v, membres, adultes);
  planifierChamps(v, adultes);
  v.tMetiers -= 1;
  if (v.tMetiers <= 0) { v.tMetiers = 4; repartirMetiers(v, adultes); }
  // ce qu'ils inventent, ce qu'ils forgent, comment ils se protègent
  Zombies.veiller(v, membres);
  Captifs.majVillage(v, membres);
  Arenes.majVillage(v, membres);
  Savoirs.majVillage(v, membres, adultes);
  Equipement.majVillage(v);
  Defenses.majVillage(v, membres);
  // grenier vide : un village voisin partage
  if (v.res.nourriture < pop * 0.5 && G.temps > (v.tSecours || 0)) secourir(v, pop);
  // rencontres amoureuses
  const hj = heureJour();
  if (hj > 0.3 && hj < 0.72 && chance(0.18)) entremetteur(v, membres);
  // garde de nuit
  if (hj > 0.76 && hj < 0.8 && !membres.some(h => h.garde)) {
    const s = adultes.find(h => h.metier === 'soldat' && !h.dedans);
    if (s) { s.garde = true; if (s.tache && s.tache.type !== 'combattre') finTache(s); }
  }
  if (hj > 0.24 && hj < 0.3) for (const h of membres) { h.garde = false; h.torche = false; }
  // fête de l'été
  if (indexSaison() === 1 && hj > 0.7 && hj < 0.74 && v.fete <= 0 && annee() > v.derniereFete && pop >= 6) {
    const humeur = membres.reduce((s, h) => s + h.humeur, 0) / pop;
    if (humeur > 55 && v.res.nourriture > pop * 1.5) {
      v.fete = JOUR * 0.42; v.derniereFete = annee();
      v.res.nourriture -= Math.min(v.res.nourriture * 0.2, pop);
      if (!v.dejaFete || v.niveau >= 2 && annee() - v.dejaFete >= 4) { v.dejaFete = annee(); noter(`Grande fête de l'été à ${v.nom} : on danse autour du feu !`, { type: 'divers', x: v.x, y: v.y }); }
    }
  }
  // colons
  v.tColons -= 1;
  const maxPop = 30 + v.niveau * 4 + (v.race === 'orque' ? 6 : 0);
  if (v.tColons <= 0) {
    v.tColons = AN * hasard(0.6, 1.2);
    const roy = G.roys.get(v.roy);
    const nbVils = roy ? [...G.vils.values()].filter(x => x.roy === roy.id).length : 1;
    if ((pop > maxPop || v.echecsMaison > 3 || (pop > 16 && chance(0.35))) && nbVils < 9) {
      if (envoyerColons(v)) v.echecsMaison = 0;
    }
  }
  // un voyageur s'installe parfois
  v.tVoyageur = (v.tVoyageur === undefined ? AN * hasard(1, 3) : v.tVoyageur) - 1;
  if (v.tVoyageur <= 0) {
    v.tVoyageur = AN * hasard(1.5, 3.5);
    if (pop < 26 && chance(0.55) && !(G.regles && G.regles.voyageurs === false)) arriveeVoyageur(v, membres);
  }
  // historique
  if (!v.histo.length || G.temps - v.histo[v.histo.length - 1][0] > AN) { v.histo.push([G.temps, pop]); if (v.histo.length > 200) v.histo.shift(); }
}

// Un village ami dont le grenier déborde envoie de quoi manger (sans cela, un hiver sans blé tuait tout le monde)
function secourir(v, pop) {
  v.tSecours = G.temps + JOUR * 0.6;
  const r = G.roys.get(v.roy);
  let best = null, m = 0;
  for (const w of G.vils.values()) {
    if (w === v) continue;
    const o = G.roys.get(w.roy), d = dist(w.x, w.y, v.x, v.y), trop = w.res.nourriture - w.membres.size * 2.2;
    if (trop < 8 || d > 70 || (r && o && (enGuerre(r, o) || (o !== r && !lies(r, o) && (o.relations[r.id] || 0) < -25)))) continue; // un seigneur nourrit ceux qui lui paient tribut
    const s = Math.min(trop, 60) - d * 0.5 + (o === r ? 40 : 0);
    if (s > m || !best) { m = s; best = w; }
  }
  if (!best) return;
  const don = Math.min((best.res.nourriture - best.membres.size * 2.2) * 0.5, pop * 2.5 + 6);
  best.res.nourriture -= don; v.res.nourriture += don; v.tSecours = G.temps + JOUR * 1.2;
  const o = G.roys.get(best.roy);
  if (r && o && o !== r) { r.relations[o.id] = Math.min(100, (r.relations[o.id] || 0) + 12); o.relations[r.id] = Math.min(100, (o.relations[r.id] || 0) + 5); }
  if (annee() - (v.dernierSecours || -9) >= 3) noter(`${best.nom} envoie du pain à ${v.nom}, dont le grenier était vide.`, { type: 'paix', x: v.x, y: v.y });
  v.dernierSecours = annee();
  for (const id of v.membres) { const h = G.habs.get(id); if (h && h.ame && !estBebe(h) && chance(0.25)) Ame.souvenir(h, 'fete', `On avait faim. Du pain est arrivé de ${best.nom}.`, 6); }
}
// Quelqu'un qui n'a plus de village trouve refuge chez les siens, ou chez des voisins paisibles
function trouverRefuge(h) {
  let best = null, m = Infinity; const ile = M.ile[caseDe(h.x, h.y)];
  for (const w of G.vils.values()) {
    if (M.ile[caseDe(w.x, w.y)] !== ile) continue;
    const d = dist(w.x, w.y, h.x, h.y) + (w.race === h.race ? 0 : 45) + (w.res.nourriture < w.membres.size ? 25 : 0);
    if (d < m && d < 95) { m = d; best = w; }
  }
  if (!best) return false;
  rejoindreVillage(h, best); if (h.metier === 'nomade') h.metier = 'aucun';
  ajouterBio(h, `Errait sans toit, et a trouvé refuge à ${best.nom}.`);
  if (h.ame) Ame.souvenir(h, 'refuge', `Je n'avais plus rien. À ${best.nom}, quelqu'un a dit : « Assieds-toi, il reste de la soupe. »`, 8);
  return true;
}

// Deux célibataires qui se plaisent vont se parler
function compatibles(a, b) {
  if (a.race !== b.race || a.sexe === b.sexe || a.conjoint || b.conjoint) return false;
  if (estEnfant(a) || estEnfant(b) || estVieux(a) || estVieux(b) || a.deuil > 0 || b.deuil > 0) return false;
  if (a.pere && a.pere === b.pere) return false;
  if (a.mere && a.mere === b.mere) return false;
  if (a.pere === b.id || a.mere === b.id || b.pere === a.id || b.mere === a.id) return false;
  return Math.abs(age(a) - age(b)) < RACES[a.race].adulte * 1.3;
}
const DISPONIBLE = new Set(['flaner', 'repos', 'couper', 'champ', 'pecher', 'chercherNourriture', 'miner', 'patrouiller', 'entrainer', 'sexercer', 'contempler', 'bavarder']);
function disponible(h) { return !h.dedans && !h.groupe && !h.dansBateau && (!h.tache || (DISPONIBLE.has(h.tache.type) && !h.porte)); }
function entremetteur(v, membres) {
  const celibs = membres.filter(h => !h.conjoint && estAdulte(h) && !estVieux(h) && disponible(h));
  melanger(celibs);
  for (const a of celibs) {
    // d'abord celle ou celui qu'on aime déjà
    let b = a.amour && G.habs.get(a.amour.id);
    if (!b || !compatibles(a, b) || !disponible(b)) {
      b = celibs.find(c => c !== a && compatibles(a, c));
      if (!b) {
        // dans un village voisin du même peuple
        for (const w of G.vils.values()) {
          if (w === v || w.race !== v.race || dist2(w.x, w.y, v.x, v.y) > 34 * 34) continue;
          for (const id of w.membres) { const c = G.habs.get(id); if (c && compatibles(a, c) && disponible(c)) { b = c; break; } }
          if (b) break;
        }
      }
    }
    if (!b) continue;
    finTache(a); finTache(b);
    a.tache = { type: 'discussion', t: 0, ami: b.id, cour: true };
    b.tache = { type: 'discussion', t: 0, ami: a.id, passif: true, cour: true };
    return;
  }
}

function arriveeVoyageur(v, membres) {
  // on fait venir quelqu'un du sexe qui manque parmi les célibataires
  const celibs = membres.filter(h => !h.conjoint && estAdulte(h) && !estVieux(h));
  const hommes = celibs.filter(h => h.sexe === 'h').length, femmes = celibs.length - hommes;
  const sexe = hommes > femmes ? 'f' : femmes > hommes ? 'h' : (chance(0.5) ? 'h' : 'f');
  // il arrive du bord du territoire
  const a = alea() * Math.PI * 2;
  const i = chercherCase(v.x + Math.cos(a) * (v.rayon + 4), v.y + Math.sin(a) * (v.rayon + 4), 6, j => marchable(j) && M.ile[j] === M.ile[caseDe(v.x, v.y)]);
  if (i < 0) return;
  const R = RACES[v.race];
  const h = creerHabitant(v.race, sexe, hasard(R.adulte + 1, R.adulte + 10), caseX(i) + 0.5, caseY(i) + 0.5);
  rejoindreVillage(h, v);
  ajouterBio(h, `Voyageur venu de loin, s'est installé${accordE(h)} à ${v.nom}.`);
  noter(`${h.sexe === 'f' ? 'Une voyageuse' : 'Un voyageur'}, ${nomComplet(h)}, s'installe à ${v.nom}.`, { type: 'divers', x: h.x, y: h.y, qui: [h.id] });
}

function revendiquer(v) {
  const r = v.rayon, r2 = (r + 1.5) * (r + 1.5);
  const x0 = Math.max(0, Math.floor(v.x - r - 2)), x1 = Math.min(M.W - 1, Math.ceil(v.x + r + 2));
  const y0 = Math.max(0, Math.floor(v.y - r - 2)), y1 = Math.min(M.H - 1, Math.ceil(v.y + r + 2));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * M.W + x;
    const d2 = dist2(x + 0.5, y + 0.5, v.x, v.y);
    const ondule = r + Math.sin(x * 0.9 + y * 0.4) * 0.6 + Math.cos(y * 0.8 - x * 0.3) * 0.5;
    const dedans = d2 <= ondule * ondule && M.alt[i] >= 0;
    if (dedans && !M.terr[i]) M.terr[i] = v.id;
    else if (!dedans && M.terr[i] === v.id && d2 > r2) M.terr[i] = 0;
  }
  G.versionTerritoire = (G.versionTerritoire || 0) + 1;
}

function libererTerritoire(v) {
  for (let i = 0; i < M.N; i++) if (M.terr[i] === v.id) M.terr[i] = 0;
  for (const i of v.champs) if (M.champ[i] === v.id) { M.champ[i] = 0; M.champEtat[i] = 0; }
  G.versionTerritoire = (G.versionTerritoire || 0) + 1;
}

function abandonnerVillage(v) {
  G.vils.delete(v.id);
  G.mortsVils.push(v.nom);
  libererTerritoire(v);
  Defenses.raser(v);
  for (const id of v.bats.slice()) { const b = G.bats.get(id); if (b) { b.vil = 0; b.abandon = true; b.pv = Math.min(b.pv, b.pvMax * 0.5); } }
  noter(`${v.nom} a été abandonné.`, { type: 'catastrophe', x: v.x, y: v.y, imp: 1 });
  const roy = G.roys.get(v.roy);
  if (roy && roy.capitale === v.id) roy.capitale = 0;
}

function loger(v, membres) {
  const maisons = v.bats.map(id => G.bats.get(id)).filter(b => b && b.type === 'maison' && (b.prog >= 1 || b.amelio));
  for (const b of maisons) b.habitants = b.habitants.filter(id => { const h = G.habs.get(id); return h && h.maison === b.id && h.vil === v.id; });
  const libre = b => capacite(b) - b.habitants.length;
  let sansLogis = 0;
  for (const h of membres) {
    if (h.maison && G.bats.has(h.maison)) continue;
    h.maison = 0;
    if (h.groupe || h.dansBateau) continue;
    // avec sa famille d'abord
    const proches = [G.habs.get(h.conjoint), estEnfant(h) ? G.habs.get(h.mere) : null, estEnfant(h) ? G.habs.get(h.pere) : null].filter(Boolean);
    let fait = false;
    for (const p of proches) { const b = G.bats.get(p.maison); if (b && libre(b) > 0) { demenager(h, b); fait = true; break; } }
    if (fait) continue;
    // une maison vide pour un couple, sinon la place qui reste
    const besoin = h.conjoint && G.habs.get(h.conjoint) && !G.habs.get(h.conjoint).maison ? 2 : 1;
    const b = maisons.filter(b => libre(b) >= besoin).sort((a, b) => (a.habitants.length - b.habitants.length))[0];
    if (b) { demenager(h, b); const c = G.habs.get(h.conjoint); if (c && !c.maison) demenager(c, b); }
    else sansLogis++;
  }
  // un couple qui partage sa maison avec un autre couple s'installe chez lui dès qu'il le peut
  let etroit = 0;
  for (const b of maisons) {
    const couples = b.habitants.map(id => G.habs.get(id)).filter(h => h && h.sexe === 'f' && h.conjoint && G.habs.get(h.conjoint) && G.habs.get(h.conjoint).maison === b.id);
    if (couples.length < 2) continue;
    const f = couples.sort((a, c) => c.naissance - a.naissance)[0];
    const famille = [f, G.habs.get(f.conjoint), ...f.enfants.map(id => G.habs.get(id)).filter(e => e && estEnfant(e) && e.maison === b.id)];
    const cible = maisons.find(m => m !== b && libre(m) >= famille.length && !m.habitants.some(id => G.habs.get(id)?.conjoint));
    if (cible) { for (const u of famille) if (!u.dedans) demenager(u, cible); }
    else etroit++;
  }
  v.sansLogis = sansLogis + etroit * 2;
  v.placesLibres = maisons.reduce((s, b) => s + libre(b), 0) - etroit * 2;
}

function planifier(v, membres, adultes) {
  const pop = membres.length;
  const chantiers = v.bats.filter(id => { const b = G.bats.get(id); return b && b.prog < 1 && b.type !== 'arene'; }).length; // le chantier de l'arène ne prend la place d'aucun autre
  if (chantiers >= 1 + Math.floor(pop / 14)) return;
  const a = (type, niv) => {
    const cout = coutBatiment(type, niv || 0);
    for (const k in cout) if ((v.res[k] || 0) < cout[k]) return false;
    const e = trouverEmplacement(v, type);
    if (!e) { if (type === 'maison') v.echecsMaison++; return false; }
    payer(v, cout);
    const b = poserBatiment(v, type, e);
    if (['grenier', 'mine', 'forge', 'temple', 'caserne', 'port', 'moulin', 'ecole', 'atelier', 'geole', 'arene'].includes(type)) v[type] = b.id;
    if (type === 'maison') v.echecsMaison = 0;
    return true;
  };
  const existe = t => { const b = G.bats.get(v[t]); return b && G.bats.has(b.id); };
  // le cœur du village a brûlé ou s'est écroulé : on le relève avant tout le reste
  if (!existe('centre')) {
    const cx = Math.round(v.x - 1), cy = Math.round(v.y - 1), j = emplacementValide('centre', cx, cy, null) ? { x: cx, y: cy } : (() => { for (let k = 0; k < 40; k++) { const x = cx + hasardEntier(-3, 3), y = cy + hasardEntier(-3, 3); if (emplacementValide('centre', x, y, null)) return { x, y }; } return null; })();
    if (j) { const c = creerBatiment('centre', v, j.x, j.y, v.niveau, false); c.prog = 0.1; v.centre = c.id; if (pop >= 4) noter(`À ${v.nom}, on relève le cœur du village.`, { type: 'divers', x: v.x, y: v.y }); return; }
  }
  const maxPop = 34 + v.niveau * 5 + Savoirs.age(v) * 3;
  // une maison s'il en faut
  if ((v.sansLogis > 0 || v.placesLibres < 2) && pop < maxPop + 6) { if (a('maison')) return; }
  if (v.nbCaptifs > 0 && !existe('geole') && a('geole')) return;
  if (pop >= 6 && !existe('grenier') && a('grenier')) return;
  if (pop >= 5 && !v.bats.some(id => G.bats.get(id)?.type === 'ponton')) {
    let eau = false;
    for (let dy = -v.rayon; dy <= v.rayon && !eau; dy += 2) for (let dx = -v.rayon; dx <= v.rayon; dx += 2) { const i = caseDe(v.x + dx, v.y + dy); if (i >= 0 && estEau(i)) { eau = true; break; } }
    if (eau && a('ponton')) return;
  }
  if (pop >= 11 && !existe('mine')) {
    let roche = 0;
    for (let dy = -v.rayon - 3; dy <= v.rayon + 3; dy++) for (let dx = -v.rayon - 3; dx <= v.rayon + 3; dx++) { const i = caseDe(v.x + dx, v.y + dy); if (i >= 0 && M.type[i] >= TY.COLLINE && M.type[i] <= TY.MONT) roche++; }
    if (roche > 8 && a('mine')) return;
  }
  if (pop >= (v.voie === 'foyer' ? 14 : 11) && !existe('forge') && a('forge')) return;
  if (pop >= 9 && Savoirs.sait(v, 'moulin') && !existe('moulin') && v.champs.length > 3 && a('moulin')) return;
  if (pop >= 14 && Savoirs.sait(v, 'ecole') && !existe('ecole') && a('ecole')) return;
  if (pop >= 14 && Savoirs.sait(v, 'vapeur') && !existe('atelier') && a('atelier')) return;
  if (pop >= 20 && !existe('temple') && a('temple')) return;
  const roy = G.roys.get(v.roy);
  const tours = v.bats.filter(id => G.bats.get(id)?.type === 'tour').length;
  if (Savoirs.sait(v, 'tours') && (pop >= 20 || v.voie === 'bouclier' || (roy && roy.guerres.length && pop >= 10)) && tours < (v.niveau >= 3 ? 3 : 1) + (v.voie === 'bouclier' ? 2 : 0) && a('tour')) return;
  if (pop >= (v.voie === 'lame' ? 18 : 28) && !existe('caserne') && a('caserne')) return;
  // une arène, quand on sait fondre le fer et qu'on est assez nombreux pour remplir les gradins
  if (Savoirs.sait(v, 'jeux') && pop >= { orque: 10, humain: 12, nain: 11, sylvain: 14 }[v.race] && !v.menace && !v.sansLogis && v.res.bois >= 56 && !existe('arene') && a('arene')) { // du bois en trop, et un toit pour chacun d'abord
     noter(`${v.nom} trace un grand cercle dans la terre : ce sera ${{ humain: 'une arène', orque: 'une fosse de combat', nain: 'un cercle de pierre', sylvain: 'une clairière des joutes' }[v.race]}.`, { type: 'arene', x: v.x, y: v.y }); return; }
  if (pop >= 16 && !existe('port') && (v.echecsMaison > 2 || v.echecsColons > 0) && a('port')) return;
  // améliorer les maisons
  if (chantiers === 0) {
    const maisons = v.bats.map(id => G.bats.get(id)).filter(b => b && b.type === 'maison' && b.prog >= 1);
    const m0 = maisons.find(b => b.niv === 0);
    const m1 = maisons.find(b => b.niv === 1);
    const m2 = Savoirs.age(v) >= 3 && maisons.find(b => b.niv === 2);
    const tente = (b) => {
      const cout = coutBatiment('maison', b.niv + 1);
      for (const k in cout) if ((v.res[k] || 0) < cout[k] * 1.6) return false;
      payer(v, cout);
      b.niv++; b.prog = 0; b.amelio = true; b.pvMax *= 1.4; b.pv = b.pvMax;
      return true;
    };
    if (m0 && v.niveau >= 1 && tente(m0)) return;
    if (m1 && v.niveau >= 2 && tente(m1)) return;
    if (m2 && v.niveau >= 2 && tente(m2)) return;
    // une maison d'avance
    if (v.placesLibres < 4 && pop < maxPop && v.res.bois > 25) a('maison');
  }
}

function planifierChamps(v, adultes) {
  const s = indexSaison();
  if (s === 3) return;
  v.champs = v.champs.filter(i => M.champ[i] === v.id);
  const coef = { humain: 1.7, sylvain: 0.5, nain: 0.9, orque: 0.7 }[v.race];
  const voulu = Math.round(adultes.length * coef) + 2;
  if (v.champs.length >= voulu || adultes.length < 3) return;
  // une parcelle de quelques cases, près des champs existants ou du village
  const pres = v.champs.length && chance(0.75) ? choisir(v.champs) : -1;
  const ox = pres >= 0 ? caseX(pres) : v.x, oy = pres >= 0 ? caseY(pres) : v.y;
  const ok = i => M.type[i] === TY.HERBE && M.alt[i] < 0.36 && M.hum[i] > 0.18 && !M.occ[i] && !M.bloc[i] && !M.champ[i] && !M.murVil[i]
    && M.terr[i] === v.id && M.usure[i] < 0.35 && dist2(caseX(i) + 0.5, caseY(i) + 0.5, v.x, v.y) > 12
    && !(v.cimetiere && dist2(caseX(i), caseY(i), v.cimetiere.x, v.cimetiere.y) < 5) && !estDevantPorte(i);
  const depart = pres >= 0 ? chercherCase(ox, oy, 3, ok) : caseAuHasardAutour(v.x, v.y, v.rayon, ok, 40);
  if (depart < 0) return;
  // une petite parcelle de 2 x 3
  const x0 = caseX(depart), y0 = caseY(depart);
  let n = 0;
  for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 3; dx++) {
    const x = x0 + dx, y = y0 + dy;
    if (!dans(x, y)) continue;
    const i = idx(x, y);
    if (!ok(i)) continue;
    M.champ[i] = v.id; M.champEtat[i] = -2; v.champs.push(i); n++;
  }
  if (n) G.versionChamps = (G.versionChamps || 0) + 1;
}
function estDevantPorte(i) {
  const x = caseX(i), y = caseY(i);
  for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 1; dx++) {
    const j = caseDe(x + dx, y + dy);
    if (j < 0) continue;
    const b = G.bats.get(M.occ[j]);
    if (b && b.porteX === x && b.porteY === y) return true;
  }
  return false;
}

// changer de métier n'interrompt ni un repas, ni un combat, ni un duel dans l'arène
const OCCUPES = new Set(['dormir', 'manger', 'combattre', 'fuir', 'areneCombat', 'areneGradin', 'visiteArene', 'rentrerVisite', 'escorter', 'bagarre', 'noce', 'adieu', 'veillee', 'berceau']);
function repartirMetiers(v, adultes) {
  const roy = G.roys.get(v.roy);
  const guerre = (roy && roy.guerres.length > 0) || v.menace > 0;
  const n = adultes.length;
  if (!n) return;
  const voulu = {};
  const pop = v.membres.size;
  voulu.soldat = pop >= 7 ? Math.max(1, Math.round(n * (guerre ? (v.voie === 'foyer' ? 0.28 : 0.35) : v.voie === 'lame' ? 0.26 : v.voie === 'bouclier' ? 0.2 : 0.1) * (v.race === 'orque' ? 1.2 : 1))) : 0;
  voulu.soldat = Math.min(n, Math.max(voulu.soldat, Zombies.renfort(v, n), Math.ceil((v.nbCaptifs || 0) / 4))); // il faut bien garder les prisonniers
  const chantiers = v.bats.filter(id => { const b = G.bats.get(id); return b && b.prog < 1; }).length;
  const mur = Defenses.aFaire(v);
  voulu.batisseur = chantiers ? Math.min(4, 1 + Math.floor(n / 8)) : (n >= 10 || mur ? 1 : 0);
  if (mur > 4 && n >= 6) voulu.batisseur += v.voie === 'bouclier' || guerre ? 2 : 1;
  voulu.forgeron = G.bats.get(v.forge)?.prog >= 1 ? 1 : 0;
  voulu.pretre = G.bats.get(v.temple)?.prog >= 1 ? 1 : 0;
  const mine = G.bats.get(v.mine);
  voulu.mineur = mine ? Math.max(1, Math.round(n * (v.race === 'nain' ? 0.25 : 0.1))) : (n >= 7 && v.res.pierre < 15 ? 1 : 0);
  if (mur > 4 && v.res.pierre < 12 && Savoirs.rang(v, 'mur') > 1 && n >= 8) voulu.mineur++;
  let reste = n - voulu.soldat - voulu.batisseur - voulu.forgeron - voulu.pretre - voulu.mineur;
  const famine = v.res.nourriture < pop * 1.5;
  const besoinBois = famine ? (v.res.bois < 10 ? 0.1 : 0) : v.res.bois < 20 + pop ? 0.35 : v.res.bois < 60 + pop * 2 ? 0.2 : 0.08;
  if (famine) { voulu.mineur = 0; voulu.batisseur = Math.min(voulu.batisseur, 1); voulu.soldat = Math.min(voulu.soldat, guerre ? voulu.soldat : 1); if (n < 7) { voulu.forgeron = voulu.pretre = voulu.batisseur = 0; if (!guerre) voulu.soldat = 0; } reste = n - voulu.soldat - voulu.batisseur - voulu.forgeron - voulu.pretre; } // à quelques-uns, tout le monde cherche à manger
  let vivres = Math.max(1, reste - (famine ? Math.round(reste * besoinBois) : Math.max(n >= 3 ? 1 : 0, Math.round(reste * besoinBois))));
  const champsOk = v.champs.length;
  voulu.fermier = Math.min(Math.ceil(champsOk / 5), Math.round(vivres * 0.6));
  const ponton = v.bats.some(id => G.bats.get(id)?.type === 'ponton');
  voulu.pecheur = ponton ? Math.max(1, Math.round(vivres * 0.3)) : 0;
  voulu.chasseur = vivres - voulu.fermier - voulu.pecheur > 1 ? 1 : 0;
  if (v.race === 'sylvain' || v.race === 'orque') voulu.chasseur += vivres > 3 ? 1 : 0;
  voulu.cueilleur = Math.max(0, vivres - voulu.fermier - voulu.pecheur - voulu.chasseur);
  reste -= vivres;
  voulu.bucheron = Math.max(n >= 3 ? 1 : 0, reste);
  // garder chacun à son poste si possible
  const libres = [];
  const compte = {};
  for (const h of adultes) {
    // une vocation choisie passe avant les besoins du village
    const vo = Esprit.vocation(h, v);
    if (vo) { if (h.metier !== vo) { h.metier = vo; if (vo !== 'soldat') h.ordre = null; if (h.tache && !['allerVoir', 'discussion'].includes(h.tache.type) && !OCCUPES.has(h.tache.type)) finTache(h); } compte[vo] = (compte[vo] || 0) + 1; continue; }
    const m = h.metier;
    if ((compte[m] || 0) < (voulu[m] || 0) && !(m === 'soldat' && Esprit.jurePaix(h))) compte[m] = (compte[m] || 0) + 1;
    else libres.push(h);
  }
  const preferer = (h, m) => {
    let s = 0;
    if (m === 'soldat') s += (G.roys.get(v.roy)?.souverain === h.id ? -50 : 0) + (aTrait(h, 'courageux') || aTrait(h, 'bagarreur') ? 3 : 0) - (aTrait(h, 'peureux') || aTrait(h, 'pacifique') ? 4 : 0) + (h.sexe === 'h' ? 0.5 : 0);
    if (m === 'pretre') s += aTrait(h, 'pieux') || aTrait(h, 'sage') ? 4 : 0;
    if (m === 'forgeron' || m === 'batisseur') s += aTrait(h, 'habile') ? 2 : 0;
    if (m === 'mineur') s += h.race === 'nain' ? 2 : 0;
    if (m === 'soldat' && Esprit.jurePaix(h)) return -999;
    if (m === 'soldat') s += Combat.niveau(h) / 14; // on confie les armes à ceux qui savent s'en servir
    const e = Esprit.lire(h); if (e && e.exp[m]) s += Math.min(2.5, e.exp[m] / 25); // on revient à ce qu'on sait faire
    return s + alea();
  };
  for (const m of Object.keys(voulu)) {
    while ((compte[m] || 0) < voulu[m] && libres.length) {
      libres.sort((a, b) => preferer(b, m) - preferer(a, m));
      if (preferer(libres[0], m) < -500) break; // personne ne veut porter les armes
      const h = libres.shift();
      if (h.metier !== m) {
        if (h.metier !== 'aucun' && h.metier !== 'nomade') ajouterBio(h, `Est devenu${accordE(h)} ${METIERS[m][h.sexe === 'f' ? 1 : 0].toLowerCase()}.`);
        h.metier = m;
        if (h.tache && !OCCUPES.has(h.tache.type)) finTache(h);
      }
      compte[m] = (compte[m] || 0) + 1;
    }
  }
  for (const h of libres) if (h.metier === 'aucun' || h.metier === 'nomade') h.metier = 'bucheron';
  for (const h of v.membres) { const u = G.habs.get(h); if (u && (estEnfant(u) || estVieux(u)) && u.metier !== 'aucun') u.metier = 'aucun'; }
}

function batimentTermine(b, h) {
  b.prog = 1;
  const v = G.vils.get(b.vil);
  const etait = b.amelio;
  b.amelio = false;
  Effets.ajouter('confettis', b.x + b.w / 2, b.y + b.h / 2 - 0.5, { n: 8 });
  Son.jouer('fini', b.x, b.y);
  if (!v) return;
  if (h && b.type === 'maison') Ame.accomplir(h, 'maison', { je: `J'ai posé la dernière pierre. Je suis resté${accordE(h)} devant jusqu'à la nuit.` });
  if (h) ajouterBio(h, `A bâti ${etait ? 'l\'agrandissement d\'' : ''}${b.type === 'maison' ? 'une ' : 'le bâtiment : '}${nomBatiment(b).toLowerCase()} à ${v.nom}.`);
  if (['temple', 'forge', 'caserne', 'port', 'mine'].includes(b.type)) noter(`${v.nom} a désormais : ${nomBatiment(b).toLowerCase()}.`, { type: 'divers', x: b.x + 1, y: b.y + 1 });
  if (b.type === 'arene' && !etait) { b.dernier = G.temps - JOUR; noter(`${premiereMaj(nomBatiment(b))} ${de_(v.nom)} : le sable est posé, les gradins attendent. Qui entre en premier ?`, { type: 'arene', x: b.x + 2.5, y: b.y + 2, imp: 1 }); Savoirs.friser(v, '🏟️', `${nomBatiment(b)} : les gradins sont prêts.`, 1); aVoir(b.x + 2.5, b.y + 2, h ? [h.id] : [], `${v.nom} a son arène.`, 6); }
  if (b.type === 'centre' && b.niv >= 4) noter(`${nomBatiment(b)} ${de_(v.nom)} est achevé${b.race === 'nain' ? 'e' : ''} !`, { type: 'divers', x: b.x + 1, y: b.y + 1, imp: 1 });
  if (b.type === 'maison' && !etait && (b.race !== 'sylvain') && chance(0.45)) {
    for (let k = 0; k < hasardEntier(1, 2); k++) { const p = creerAnimal('poule', b.x + b.w / 2 + hasard(-0.5, 0.5), b.y + b.h + 0.5); p.maison = b.id; p.naissance = G.temps - AN; }
  }
}

// --- Entretien des bâtiments (usure, réparation, abandon) ---
function majBatiments(dt) {
  for (const b of G.bats.values()) {
    if (b.enFeu > 0) b.enFeu = Math.max(0, b.enFeu - dt);
    if (b.abandon || !G.vils.has(b.vil)) {
      b.pv -= dt * 0.12;
      if (b.pv <= 0) detruireBatiment(b, null);
    } else if (b.pv < b.pvMax && !b.enFeu) b.pv = Math.min(b.pvMax, b.pv + dt * 0.5);
  }
  if (G.pas % 20 === 0) for (const o of G.objets.values()) if (o.type === 'decombres') { o.t -= dt * 20; if (o.t <= 0) retirerObjet(o); }
  // les tours de guet tirent sur les ennemis
  if (G.pas % 6 === 0) for (const b of G.bats.values()) {
    if (b.type !== 'tour' || b.prog < 1) continue;
    const v = G.vils.get(b.vil); const r = v && G.roys.get(v.roy);
    if (!r || (!r.guerres.length && !v.menace)) continue;
    b.cd = (b.cd || 0) - dt * 6;
    if (b.cd > 0) continue;
    const portee = [7, 8.5, 9.5][b.niv || 0] + (Savoirs.sait(v, 'ballon') ? 1.5 : 0);
    // une machine de guerre d'abord, si l'on a de quoi la briser
    if (b.niv > 0) { let e = null, m = portee; for (const x of G.engins.values()) { const o = G.roys.get(x.roy), d = dist(x.x, x.y, b.x + 0.5, b.y + 1); if (o && enGuerre(r, o) && d < m) { m = d; e = x; } } if (e) { b.cd = 3; G.projectiles.push({ sol: b.niv > 1 ? 'boulet' : 'pieu', x: b.x + 0.5, y: b.y - 1.7, x0: b.x + 0.5, y0: b.y - 1.7, tx: e.x + hasard(-0.4, 0.4), ty: e.y, engin: e.id, deg: b.niv > 1 ? 34 : 18, t: 0, d: Math.max(0.3, m / 11) }); Son.jouer(b.niv > 1 ? 'canon' : 'arc', b.x, b.y); continue; } }
    let cible = null, bd = portee * portee;
    Spatial.autour(b.x + 0.5, b.y + 1, portee, u => { if (u.esp === 'zombie' && Zombies.debout(u)) { const d = dist2(u.x, u.y, b.x + 0.5, b.y + 1); if (d < bd) { bd = d; cible = u; } return; } if (!u.race || u.dedans) return; const ru = royDe(u); if (ru && enGuerre(r, ru)) { const d = dist2(u.x, u.y, b.x + 0.5, b.y + 1); if (d < bd) { bd = d; cible = u; } } });
    if (!cible) continue;
    b.cd = b.niv > 1 ? 2.6 : 1.6;
    if (b.niv > 1) { G.projectiles.push({ sol: 'boulet', x: b.x + 0.5, y: b.y - 1.7, x0: b.x + 0.5, y0: b.y - 1.7, tx: cible.x + hasard(-0.3, 0.3), ty: cible.y, deg: 12, t: 0, d: Math.max(0.25, Math.sqrt(bd) / 12) }); Son.jouer('canon', b.x, b.y); Effets.ajouter('fumee', b.x + 0.5, b.y - 1.5, { n: 4 }); continue; }
    G.projectiles.push({ x: b.x + 0.5, y: b.y - 1.6, x0: b.x + 0.5, y0: b.y - 1.6, cible: cible.id, deg: b.niv ? 12 : 7, auteur: 0, t: 0, d: Math.max(0.3, Math.sqrt(bd) / 9) });
    Son.jouer('arc', b.x, b.y);
  }
}
