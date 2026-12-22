'use strict';
// ===== Ici-Bas · les habitants : peuples, traits, besoins, vie quotidienne =====

const RACES = {
  humain: {
    nom: 'Humains', sing: 'Humain', singF: 'Humaine', adulte: 14, vieux: 52, vie: [56, 80], fert: 1, pv: 30, force: 4, vit: 1.5, taille: 1,
    peaux: ['#f6d7bf', '#eec1a0', '#e0a982', '#c98b62', '#a0694a', '#7a4e35', '#5b3a27'],
    cheveux: ['#2b1d16', '#4a2f1f', '#6b4226', '#8d5a2b', '#b07b3f', '#d9b26a', '#e8cf8f', '#a33f1f', '#c55a2a', '#1b1b1b'],
    habits: ['#c0504d', '#4f81bd', '#9bbb59', '#8064a2', '#d9883b', '#3c8d8d', '#b88a50', '#7a5c3e', '#a8435f', '#5d7a3a', '#cdb36a', '#6f6f9e'],
    bas: ['#5a4632', '#3e3a36', '#6b5a43', '#4a4f5a', '#7a6a50'],
    titre: ['Roi', 'Reine'], couleurs: ['#d6453d', '#3f6fd8', '#e0a526', '#8a4fc9', '#2f9e74', '#d2652a']
  },
  sylvain: {
    nom: 'Sylvains', sing: 'Sylvain', singF: 'Sylvaine', adulte: 20, vieux: 150, vie: [170, 240], fert: 0.5, pv: 26, force: 3.5, vit: 1.6, taille: 1.08, archer: true,
    peaux: ['#f3e2cf', '#e9d3b8', '#d8c09a', '#c9b48c', '#cfd9bd', '#b9a07c'],
    cheveux: ['#f2e6b8', '#e5e5ef', '#c9a14a', '#8a4b2a', '#2e3a5c', '#d8d0a0', '#6a3a28'],
    habits: ['#4f8a4a', '#2f7a6a', '#7a9a3a', '#5a7a9a', '#8aa86a', '#3a6a5a', '#a0a060', '#6a8a7a'],
    bas: ['#3e5a3a', '#4a4a3a', '#5a6a4a', '#3a4a4a'],
    titre: ['Seigneur', 'Dame'], couleurs: ['#3fae5a', '#5bc0c8', '#c8d65b', '#7fd6a0', '#a07fd6']
  },
  nain: {
    nom: 'Nains', sing: 'Nain', singF: 'Naine', adulte: 18, vieux: 95, vie: [100, 140], fert: 0.75, pv: 40, force: 5, vit: 1.25, taille: 0.82,
    peaux: ['#f0c8a8', '#e0b090', '#c99070', '#a87050', '#f3d2b8'],
    cheveux: ['#7a3b1c', '#b5542a', '#4a2a18', '#2a1a12', '#c9c2b5', '#d98c3a', '#e2c27a'],
    habits: ['#8a3a2a', '#5a4a8a', '#3a5a7a', '#7a6a2a', '#6a3a5a', '#4a6a4a', '#9a5a2a'],
    bas: ['#4a3a2a', '#3a3a3a', '#5a4a3a'],
    titre: ['Thane', 'Thane'], couleurs: ['#b8752f', '#8f97a8', '#c23b3b', '#d6b33c', '#5c6bc0']
  },
  orque: {
    nom: 'Orques', sing: 'Orque', singF: 'Orque', adulte: 11, vieux: 36, vie: [38, 56], fert: 1.45, pv: 38, force: 5.5, vit: 1.55, taille: 1.06,
    peaux: ['#7a9a4a', '#6b8f3e', '#5c7f3a', '#8aa257', '#6f7f3f', '#7d8c55', '#869a6a'],
    cheveux: ['#1e1a14', '#3a2a1a', '#5a3a20', '#2a2a2a'],
    habits: ['#6a4a2a', '#5a3a2a', '#7a5a3a', '#4a3a2a', '#8a3a2a', '#5a5a3a'],
    bas: ['#3a2a1a', '#4a3a2a', '#2a2a22'],
    titre: ['Chef de guerre', 'Cheffe de guerre'], couleurs: ['#b8402e', '#9a7a1a', '#7a9a2a', '#8a4a9a', '#c8682a']
  }
};

const TRAITS = {
  courageux: { n: ['Courageux', 'Courageuse'], d: 'ne recule devant rien', o: 'peureux' },
  peureux: { n: ['Peureux', 'Peureuse'], d: 'fuit au moindre danger', o: 'courageux' },
  travailleur: { n: ['Travailleur', 'Travailleuse'], d: 'abat beaucoup d\'ouvrage', o: 'paresseux' },
  paresseux: { n: ['Paresseux', 'Paresseuse'], d: 'adore les siestes', o: 'travailleur' },
  gourmand: { n: ['Gourmand', 'Gourmande'], d: 'a toujours un petit creux' },
  romantique: { n: ['Romantique', 'Romantique'], d: 'tombe vite amoureux', o: 'solitaire' },
  bavard: { n: ['Bavard', 'Bavarde'], d: 'adore discuter', o: 'solitaire' },
  solitaire: { n: ['Solitaire', 'Solitaire'], d: 'préfère sa tranquillité', o: 'bavard' },
  sage: { n: ['Sage', 'Sage'], d: 'de bon conseil' },
  bagarreur: { n: ['Bagarreur', 'Bagarreuse'], d: 'cherche la bagarre', o: 'pacifique' },
  pacifique: { n: ['Pacifique', 'Pacifique'], d: 'déteste la violence', o: 'bagarreur' },
  robuste: { n: ['Robuste', 'Robuste'], d: 'solide comme un roc', o: 'fragile' },
  fragile: { n: ['Fragile', 'Fragile'], d: 'de santé délicate', o: 'robuste' },
  rapide: { n: ['Rapide', 'Rapide'], d: 'court comme le vent' },
  habile: { n: ['Habile', 'Habile'], d: 'a des doigts d\'or' },
  reveur: { n: ['Rêveur', 'Rêveuse'], d: 'contemple souvent le paysage' },
  curieux: { n: ['Curieux', 'Curieuse'], d: 'veut voir le monde' },
  joyeux: { n: ['Joyeux', 'Joyeuse'], d: 'toujours de bonne humeur', o: 'grincheux' },
  grincheux: { n: ['Grincheux', 'Grincheuse'], d: 'râle sans arrêt', o: 'joyeux' },
  pieux: { n: ['Pieux', 'Pieuse'], d: 'prie souvent' },
  ambitieux: { n: ['Ambitieux', 'Ambitieuse'], d: 'rêve de commander' },
  genereux: { n: ['Généreux', 'Généreuse'], d: 'partage tout' }
};
const nomTrait = (h, t) => TRAITS[t].n[h.sexe === 'f' ? 1 : 0];

const METIERS = {
  aucun: ['Sans métier', 'Sans métier'], enfant: ['Enfant', 'Enfant'], ancien: ['Ancien', 'Ancienne'], bebe: ['Bébé', 'Bébé'],
  cueilleur: ['Cueilleur', 'Cueilleuse'], bucheron: ['Bûcheron', 'Bûcheronne'], fermier: ['Fermier', 'Fermière'],
  pecheur: ['Pêcheur', 'Pêcheuse'], chasseur: ['Chasseur', 'Chasseuse'], mineur: ['Mineur', 'Mineuse'],
  batisseur: ['Bâtisseur', 'Bâtisseuse'], forgeron: ['Forgeron', 'Forgeronne'], pretre: ['Prêtre', 'Prêtresse'],
  soldat: ['Soldat', 'Soldate'], nomade: ['Nomade', 'Nomade']
};

function tirerTraits(parents, race) {
  const res = [];
  const n = chance(0.35) ? 3 : 2;
  const pool = Object.keys(TRAITS);
  // héritage
  if (parents) for (const p of parents) if (p && p.traits && chance(0.45)) { const t = choisir(p.traits); if (TRAITS[t] && !res.includes(t)) res.push(t); }
  let essais = 0;
  while (res.length < n && essais++ < 40) {
    const t = race ? Peuples.tirerTrait(race) : choisir(pool); // chaque peuple a son tempérament (peuples.js)
    if (res.includes(t) || res.some(r => TRAITS[r].o === t || TRAITS[t].o === r)) continue;
    res.push(t);
  }
  return res.slice(0, n);
}

function apparence(race, sexe, parents) {
  const R = RACES[race];
  let peau = choisir(R.peaux), cheveux = choisir(R.cheveux);
  const p = parents && parents.filter(Boolean);
  if (p && p.length) {
    const a = choisir(p), b = choisir(p);
    if (a.app && chance(0.85)) peau = a.app.peau;
    if (b.app && chance(0.75)) cheveux = b.app.cheveux;
  }
  const coiffure = sexe === 'f'
    ? choisir(race === 'orque' ? ['queue', 'tresses', 'court'] : ['long', 'chignon', 'queue', 'tresses', 'mi', 'long'])
    : choisir(race === 'sylvain' ? ['long', 'mi', 'queue'] : race === 'orque' ? ['crete', 'court', 'chauve'] : ['court', 'court', 'herisse', 'mi', 'court']);
  return {
    peau, cheveux, coiffure,
    habit: choisir(R.habits), bas: choisir(R.bas),
    barbe: sexe === 'h' && (race === 'nain' || (race === 'humain' && chance(0.3))),
    yeux: race === 'sylvain' ? choisir(['#2a5a6a', '#3a6a3a', '#5a4a8a']) : race === 'orque' ? '#5a1a0a' : '#2a1f1a'
  };
}

// --- Création ---
function creerHabitant(race, sexe, age, x, y, o = {}) {
  const R = RACES[race];
  const parents = o.parents || null;
  const h = {
    id: nouvelId(), race, sexe, prenom: o.prenom || prenomUnique(race, sexe, o.eviter), nom: o.nom || familleAuHasard(race),
    naissance: G.temps - age * AN, esperance: hasard(R.vie[0], R.vie[1]),
    x, y, px: x, py: y, dir: chance(0.5) ? 1 : -1, ox: hasard(-0.22, 0.22), oy: hasard(-0.14, 0.14),
    vil: 0, maison: 0, pere: o.pere || 0, mere: o.mere || 0, conjoint: 0, enfants: [],
    traits: o.traits || tirerTraits(parents, race), metier: 'aucun',
    faim: hasard(0, 0.3), humeur: 65, pv: R.pv, pvMax: R.pv,
    porte: null, tache: null, act: '', anim: '', animT: 0, pasAnim: alea() * 10, bulle: null, ch: null, dedans: 0,
    bio: [], app: apparence(race, sexe, parents), malade: 0, heros: false, tues: 0, amour: null, deuil: 0, deuilDe: 0,
    reveil: hasard(0.23, 0.3), coucher: hasard(0.8, 0.86), nuitRepro: -1, prochainDanger: alea(), titre: '', groupe: 0, cdAttaque: 0
  };
  if (h.traits.includes('robuste')) h.pvMax *= 1.3;
  if (h.traits.includes('fragile')) h.pvMax *= 0.75;
  if (h.traits.includes('sage')) h.esperance *= 1.08;
  if (h.traits.includes('fragile')) h.esperance *= 0.9;
  h.pv = h.pvMax;
  G.habs.set(h.id, h);
  Ame.donner(h, parents);
  Combat.donner(h, parents);
  return h;
}

function prenomUnique(race, sexe, eviter) {
  let p = prenomAuHasard(race, sexe);
  for (let k = 0; k < 10 && eviter && eviter.has(p); k++) p = prenomAuHasard(race, sexe);
  return p;
}

// --- Petits outils ---
const age = h => ageAns(h.naissance);
const aTrait = (h, t) => h.traits.includes(t);
const estBebe = h => age(h) < 1.5;
const estEnfant = h => age(h) < RACES[h.race].adulte;
const estVieux = h => age(h) >= RACES[h.race].vieux;
const estAdulte = h => !estEnfant(h);
const nomComplet = h => h.prenom + ' ' + h.nom;
const ilElle = h => h.sexe === 'f' ? 'elle' : 'il';
const accordE = h => h.sexe === 'f' ? 'e' : '';
const villageDe = h => G.vils.get(h.vil);
const royDe = h => { const v = G.vils.get(h.vil); return v ? G.roys.get(v.roy) : null; };
function nomMetier(h) {
  if (h.captif) return h.sexe === 'f' ? 'Prisonnière' : 'Prisonnier';
  if (estBebe(h)) return METIERS.bebe[0];
  if (estEnfant(h)) return METIERS.enfant[0];
  if (estVieux(h) && (h.metier === 'aucun' || !h.metier)) return METIERS.ancien[h.sexe === 'f' ? 1 : 0];
  const m = METIERS[h.metier] || METIERS.aucun;
  return m[h.sexe === 'f' ? 1 : 0];
}
function bulle(h, ic, d = 2.4) { h.bulle = { ic, t: d, d }; }
function rendement(h) {
  let r = 1.05; // un peu plus vif qu'avant : ils passent davantage de temps à vivre ensemble
  if (aTrait(h, 'travailleur')) r *= 1.3;
  if (aTrait(h, 'paresseux')) r *= 0.75;
  if (aTrait(h, 'habile')) r *= 1.15;
  if (estVieux(h)) r *= 0.7;
  if (h.heros) r *= 1.3;
  r *= 0.75 + h.humeur / 250;
  r *= Esprit.savoirFaire(h); // on fait mieux ce qu'on fait depuis longtemps
  const v = villageDe(h);
  r *= 1 + Equipement.rangDe(h, 'outil') * 0.09;
  if (v) { r *= 1 + Math.min(0.2, (v.res.outils || 0) * 0.02); if (Savoirs.sait(v, 'vapeur') && G.bats.has(v.atelier)) r *= 1.12; }
  if (h.malade) r *= 0.6;
  return r;
}
function vitesse(h) {
  const R = RACES[h.race];
  let v = R.vit;
  const a = age(h);
  if (a < 4) v *= 0.6; else if (estEnfant(h)) v *= 0.95;
  if (estVieux(h)) v *= 0.72;
  if (aTrait(h, 'rapide')) v *= 1.2;
  if (h.faim > 0.85) v *= 0.8;
  if (h.malade) v *= 0.75;
  if (h.porte) v *= 0.85;
  const vl = G.vils.get(h.vil);
  if (vl && vl.savoirs && vl.savoirs.roues) { const i = caseDe(h.x, h.y); if (i >= 0 && M.terr[i] === vl.id && M.usure[i] > 0.45) v *= 1.16; }
  return v;
}

// --- Grille spatiale (voisins proches) ---
const Spatial = (() => {
  const T = 4;
  let cases = [], nx = 0, ny = 0, utilisees = [];
  function vider() {
    const vx = Math.ceil(M.W / T) + 1, vy = Math.ceil(M.H / T) + 1;
    if (vx !== nx || vy !== ny) { nx = vx; ny = vy; cases = []; for (let i = 0; i < nx * ny; i++) cases.push([]); utilisees = []; }
    for (const l of utilisees) l.length = 0;
    utilisees.length = 0;
  }
  function ajouter(u) {
    const cx = clamp((u.x / T) | 0, 0, nx - 1), cy = clamp((u.y / T) | 0, 0, ny - 1);
    const l = cases[cy * nx + cx];
    if (!l.length) utilisees.push(l);
    l.push(u);
  }
  function autour(x, y, r, fn) {
    const x0 = Math.max(0, ((x - r) / T) | 0), x1 = Math.min(nx - 1, ((x + r) / T) | 0), y0 = Math.max(0, ((y - r) / T) | 0), y1 = Math.min(ny - 1, ((y + r) / T) | 0);
    const r2 = r * r;
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
      const l = cases[cy * nx + cx];
      for (let k = 0; k < l.length; k++) { const u = l[k]; const dx = u.x - x, dy = u.y - y; if (dx * dx + dy * dy <= r2) { if (fn(u) === false) return; } }
    }
  }
  return { vider, ajouter, autour };
})();

// --- Déplacement ---
// Renvoie 'ok' à l'arrivée, 'echec' si impossible, null en route.
function aller(h, tx, ty, proche, fx, fy) {
  tx = clamp(tx | 0, 0, M.W - 1); ty = clamp(ty | 0, 0, M.H - 1);
  if (!h.ch || h.ch.tx !== tx || h.ch.ty !== ty || h.ch.proche !== !!proche) {
    const cx = Math.floor(h.x), cy = Math.floor(h.y);
    const surPlace = proche ? (Math.abs(cx - tx) <= 1 && Math.abs(cy - ty) <= 1) : (cx === tx && cy === ty);
    if (surPlace) h.ch = { etat: 'ok', pts: [], i: 0, tx, ty, proche: !!proche };
    else Chemins.demander(h, tx, ty, proche);
    h.tAller = 0;
  }
  const ch = h.ch;
  if (ch.etat === 'attente') return null;
  if (ch.etat === 'echec') { h.ch = null; h.cibleFine = null; return 'echec'; }
  if (ch.i < ch.pts.length) return null;
  if (fx !== undefined && fy !== undefined) {
    if (dist2(h.x, h.y, fx, fy) > 0.004) { h.cibleFine = { x: fx, y: fy }; return null; }
  }
  h.cibleFine = null; h.ch = null;
  return 'ok';
}

function deplacer(h, dt, facteur = 1) {
  const ch = h.ch;
  let tx, ty;
  if (ch && ch.etat === 'ok' && ch.i < ch.pts.length) {
    const c = ch.pts[ch.i];
    if (!marchable(c) && !(ch.i === ch.pts.length - 1 && ch.proche)) { Chemins.demander(h, ch.tx, ch.ty, ch.proche); return; }
    if (M.mur[c] && Defenses.fermee(h, c)) { // la porte d'un ennemi : on l'enfonce, ou on renonce
      if (h.metier === 'soldat' || h.ordre) { if (!h.tache || h.tache.type !== 'briser') { finTache(h); h.tache = { type: 'briser', t: 0, case: c }; } } else h.ch.etat = 'echec';
      return;
    }
    tx = (c % M.W) + 0.5 + h.ox; ty = ((c / M.W) | 0) + 0.5 + h.oy;
    const d = Math.hypot(tx - h.x, ty - h.y);
    const pas = vitesse(h) * facteur * dt / Math.max(0.55, coutCase(caseDe(h.x, h.y) >= 0 && marchable(caseDe(h.x, h.y)) ? caseDe(h.x, h.y) : c) * 0.85);
    if (d <= pas || d < 0.05) {
      h.x = tx; h.y = ty; ch.i++;
      M.usure[c] = Math.min(1, M.usure[c] + 0.014);
    } else { h.x += (tx - h.x) / d * pas; h.y += (ty - h.y) / d * pas; }
    if (Math.abs(tx - h.x) > 0.01) h.dir = tx > h.x ? 1 : -1;
    h.pasAnim += pas * 7;
    h.marche = true;
    h.tAller = (h.tAller || 0) + dt;
  } else if (h.cibleFine) {
    const f = h.cibleFine;
    const d = Math.hypot(f.x - h.x, f.y - h.y);
    const pas = vitesse(h) * facteur * dt;
    const cm = d > 0 ? caseDe(h.x + (f.x - h.x) / d * Math.min(d, 0.35), h.y + (f.y - h.y) / d * Math.min(d, 0.35)) : -1; // on ne traverse pas un mur
    if (cm >= 0 && M.mur[cm] && (M.bloc[cm] || Defenses.fermee(h, cm)) && cm !== caseDe(h.x, h.y)) { h.cibleFine = null; return; }
    if (d <= pas) { h.x = f.x; h.y = f.y; }
    else { h.x += (f.x - h.x) / d * pas; h.y += (f.y - h.y) / d * pas; if (Math.abs(f.x - h.x) > 0.02) h.dir = f.x > h.x ? 1 : -1; }
    h.pasAnim += pas * 7;
    h.marche = true;
  }
}

function entrer(h, b) { h.dedans = b.id; h.x = b.porteX + 0.5; h.y = b.porteY + 0.3; h.px = h.x; h.py = h.y; h.anim = ''; }
function sortir(h) { if (!h.dedans) return; h.dedans = 0; }

// --- Mise à jour générale ---
function majHabitants(dt) {
  Spatial.vider();
  for (const h of G.habs.values()) if (!h.dedans && !h.dansBateau) Spatial.ajouter(h);
  for (const a of G.anis.values()) Spatial.ajouter(a);
  for (const h of G.habs.values()) {
    h.px = h.x; h.py = h.y;
    if (h.tenu) { h.anim = 'joue'; h.animT += dt; continue; }
    try { majHabitant(h, dt); } catch (e) { erreurSim('habitant', e); h.tache = null; h.ch = null; h.cibleFine = null; }
  }
}

function majHabitant(h, dt) {
  h.marche = false;
  const a = age(h);
  const R = RACES[h.race];
  // besoins
  h.faim = Math.min(1, h.faim + dt / (JOUR * 1.9) * (aTrait(h, 'gourmand') ? 1.25 : 1) * (a < 4 ? 0.5 : 1));
  if (h.faim >= 1) { h.pv -= dt * 0.35; if (chance(dt * 0.3)) bulle(h, '🍖'); }
  else if (h.pv < h.pvMax) h.pv = Math.min(h.pvMax, h.pv + dt * (Savoirs.sait(villageDe(h), 'medecine') ? 0.28 : 0.15));
  if (h.infecte && Zombies.incuber(h, dt)) return; // mordu : le mal couve
  if (h.malade > 0) {
    h.malade -= dt * (Savoirs.sait(villageDe(h), 'medecine') ? 2 : 1); h.pv -= dt * 0.12 * (aTrait(h, 'robuste') ? 0.5 : aTrait(h, 'fragile') ? 1.6 : 1);
    if (h.malade <= 0) { h.malade = 0; ajouterBio(h, 'A guéri de la maladie.'); }
  }
  if (h.pv <= 0) { mourir(h, h.malade > 0 ? 'de la maladie' : h.faim >= 1 ? 'de faim' : 'de ses blessures'); return; }
  if ((G.pas + h.id) % 200 === 0 && a > h.esperance && chance(0.35)) { mourir(h, 'de vieillesse'); return; }
  if (h.bulle) { h.bulle.t -= dt; if (h.bulle.t <= 0) h.bulle = null; }
  if (h.deuil > 0) h.deuil -= dt;
  if (h.cdAttaque > 0) h.cdAttaque -= dt;
  h.animT += dt;
  // humeur
  if ((G.pas + h.id) % 20 === 0) majHumeur(h);

  // bébé : porté par sa mère
  if (a < 1.5) {
    const m = G.habs.get(h.mere) || G.habs.get(h.pere);
    h.faim = 0;
    if (m) { h.x = m.x; h.y = m.y; h.dedans = m.dedans; h.porteParent = m.id; if (h.vil !== m.vil) { const vm = G.vils.get(m.vil); if (vm) rejoindreVillage(h, vm); else if (h.vil) quitterVillage(h); } h.maison = m.maison; }
    else { h.porteParent = 0; adopter(h); }
    return;
  }
  if (h.porteParent) { h.porteParent = 0; h.dedans = 0; const m = G.habs.get(h.mere) || G.habs.get(h.pere); if (m) { h.x = m.x; h.y = m.y + 0.1; if (m.dedans) h.dedans = m.dedans; } }

  if (h.dansBateau) { if (h.tache) executerTache(h, dt); else h.dansBateau = 0; return; }
  if (h.dedans) {
    // à l'intérieur : on ne fait que la tâche en cours (dormir, se cacher)
    if (!h.tache) { sortir(h); }
    else { executerTache(h, dt); }
    return;
  }

  // dans l'eau : nager vers la rive
  const ic = caseDe(h.x, h.y);
  if (ic < 0 || !marchable(ic)) {
    if (!h.tache || h.tache.type !== 'nager') {
      if (ic >= 0 && M.bloc[ic]) { const j = chercherCase(h.x, h.y, 4, marchable); if (j >= 0) { h.x = caseX(j) + 0.5; h.y = caseY(j) + 0.5; h.px = h.x; h.py = h.y; h.ch = null; h.cibleFine = null; return; } }
      if (h.porte && h.porte.res !== 'nourriture') h.porte = null;
      finTache(h);
      h.tache = { type: 'nager', t: 0 };
    }
  }

  // danger
  h.prochainDanger -= dt;
  if (h.prochainDanger <= 0) { h.prochainDanger = 0.5 + alea() * 0.3; verifierDanger(h); }

  // la faim passe avant le travail
  if (h.tache && h.faim > 0.8 && INTERRUPTIBLES.has(h.tache.type)) {
    if (h.porte && h.porte.res === 'nourriture' && h.porte.q >= 1) { h.porte.q -= 1; h.faim = Math.max(0, h.faim - 0.7); bulle(h, '🍖', 1.2); if (h.porte.q < 1) h.porte = null; }
    else if (!h.porte) finTache(h);
    else if (h.tache.phase && h.tache.phase !== 'rapporter' && TACHES[h.tache.type].length) h.tache.phase = 'rapporter';
  }
  if (!h.tache) choisirTache(h);
  if (h.tache) executerTache(h, dt);
}
const INTERRUPTIBLES = new Set(['couper', 'champ', 'chasser', 'miner', 'construire', 'forger', 'prier', 'patrouiller', 'entrainer', 'sexercer', 'flaner',
  'jouer', 'bavarder', 'discussion', 'contempler', 'explorer', 'repos', 'chercherNourriture', 'pecher', 'ecouter', 'suivreParent', 'chat',
  'attrouper', 'musique', 'danserAutour', 'neige', 'bonhomme', 'flaques', 'cerfvolant', 'planter', 'apprivoiser', 'offrir', 'prierCiel', 'etoiles', 'emerveille', 'corvee', 'surveiller', 'compassion']);

function majHumeur(h) {
  let cible = 60;
  const v = villageDe(h);
  if (aTrait(h, 'joyeux')) cible += 15;
  if (aTrait(h, 'grincheux')) cible -= 15;
  if (h.faim > 0.7) cible -= 25;
  if (h.malade) cible -= 15;
  if (h.deuil > 0) cible -= 25;
  if (h.captif) cible -= 24;
  if (h.conjoint) cible += 8;
  if (v) {
    if (!h.maison && estAdulte(h)) cible -= 10;
    if (v.fete > 0) cible += 20;
    if (v.niveau >= 2) cible += 4;
    if (v.joug) cible -= 9; // un village conquis
    if (G.bats.has(v.temple)) cible += 6;
    const r = G.roys.get(v.roy);
    if (r && r.guerres && r.guerres.length) cible -= 8;
  } else if (estAdulte(h)) cible -= 5;
  if (benedictionEn(caseDe(h.x, h.y)) > 1) cible += 25;
  cible = clamp(cible + Esprit.humeur(h), 0, 100);
  h.humeur += (cible - h.humeur) * 0.08;
}

// --- Choix de ce qu'on fait ---
function choisirTache(h) {
  const v = villageDe(h);
  const nuit = estNuit();
  const hj = heureJour();
  const a = age(h);
  const enfant = estEnfant(h), vieux = estVieux(h);
  h.anim = '';
  // prisonnier, libéré qui rentre chez lui, ou soldat qui ramène quelqu'un
  if (h.captif) { h.tache = Captifs.tache(h) || { type: 'flaner', t: 0 }; return; }
  if (h.retour && !h.vil && h.faim < 0.75) { h.tache = { type: 'rentrer', t: 0 }; return; }
  if (h.escorte && v) { ration(h, v); h.tache = { type: 'escorter', t: 0 }; return; }
  if (h.visite && v) { h.tache = { type: h.visite.etat === 'retour' ? 'rentrerVisite' : 'visiteArene', t: 0 }; return; } // un guerrier en route vers une arène
  // migration en cours
  if (h.groupe) { const g = G.groupes && G.groupes.get(h.groupe); if (g) { h.tache = g.chef === h.id ? { type: 'migrer', t: 0 } : { type: 'suivre', t: 0 }; return; } h.groupe = 0; }
  // un soldat en campagne ne rentre ni dormir ni manger : les vivres suivent l'armée, tant qu'il tient debout
  if (h.ordre && h.metier === 'soldat' && v && !enfant) {
    ration(h, v);
    if (h.faim < 0.9 && h.pv > h.pvMax * 0.3) { h.tache = tacheDeMetier(h, v); return; }
    h.ordre = null;
  }
  // fête au village
  if (v && v.fete > 0 && (hj > 0.74 || hj < 0.1) && !h.garde) { h.tache = { type: 'danser', t: 0, ang: alea() * Math.PI * 2 }; return; }
  // dormir
  const coucher = enfant ? h.coucher - 0.04 : h.coucher;
  if (v && hj > h.coucher && !h.garde) { const tn = Scenes.tacheDeNuit(h, v, hj); if (tn) { h.tache = tn; return; } }
  // les morts sont aux portes : les soldats se lèvent
  if (h.metier === 'soldat' && v && v.menace && !enfant && h.pv > h.pvMax * 0.5 && h.faim < 0.85) { h.tache = { type: 'defendre', t: 0 }; return; }
  if ((hj > coucher || hj < h.reveil) && !(h.garde && v)) { h.tache = { type: 'dormir', t: 0, phase: 'aller' }; return; }
  if (h.garde && v && nuit) { h.tache = { type: 'garde', t: 0 }; return; }
  // feu dans le village
  if (v && !enfant && !vieux && v.feux > 0 && chance(0.8)) {
    const f = feuProche(v);
    if (f >= 0) { h.tache = { type: 'eteindre', t: 0, feu: f, phase: 'eau' }; return; }
  }
  // faim
  if (h.faim > 0.55) {
    if (v && v.res.nourriture >= 1) { h.tache = { type: 'manger', t: 0, phase: 'aller' }; return; }
    h.tache = { type: 'chercherNourriture', t: 0, phase: 'chercher', pourSoi: true }; return;
  }
  // deuil
  if (h.deuil > 0 && h.deuilDe && chance(0.5)) {
    const tombe = tombeDe(h.deuilDe);
    h.deuilDe = 0;
    if (tombe) { h.tache = { type: 'pleurer', t: 0, tombe: tombe.id }; return; }
  }
  // ce qu'il a décidé, ce qu'on lui a demandé
  const te = Esprit.tache(h, v, hj);
  if (te) { h.tache = te; return; }
  // enfants
  if (enfant) { h.tache = choisirJeu(h); return; }
  // nomade sans village
  if (h.ratees > 3) { h.ratees = 0; h.tache = { type: 'repos', t: 0, duree: hasard(2, 4), sieste: false }; return; }
  if (!v) {
    if (!estBebe(h) && chance(0.12) && G.vils.size && trouverRefuge(h)) return;
    if (chance(0.3)) { h.tache = { type: 'chercherNourriture', t: 0, phase: 'chercher', pourSoi: true }; return; }
    h.tache = { type: 'flaner', t: 0 }; return;
  }
  // anciens
  if (vieux && chance(0.65)) {
    h.tache = chance(0.6) ? { type: 'repos', t: 0, duree: hasard(6, 12) } : { type: 'bavarder', t: 0 }; return;
  }
  // loin de chez soi après une bataille : on rentre d'abord
  if (h.metier === 'soldat' && dist2(h.x, h.y, v.x, v.y) > (v.rayon + 9) ** 2) { h.tache = { type: 'flaner', t: 0 }; return; }
  // ce qu'on a sur le cœur : prier, poursuivre son rêve, une attention pour quelqu'un
  const tc = Captifs.tacheVillageois(h, v) || Peuples.tache(h, v, hj);
  if (tc) { if (tc !== h.tache) h.tache = tc; return; }
  const tv = Scenes.tacheDeVie(h, v, hj);
  if (tv) { h.tache = tv; return; }
  // de temps en temps, on passe voir ses morts
  if (chance(0.006)) { const m = Paroles.mortDe(h), tb = m && tombeDe(m.id); if (tb && dist2(tb.x, tb.y, h.x, h.y) < 500) { h.tache = { type: 'pleurer', t: 0, tombe: tb.id }; return; } }
  // un peu de vie sociale
  const social = (aTrait(h, 'bavard') ? 0.22 : aTrait(h, 'solitaire') ? 0.04 : 0.11) * (v.res.nourriture < v.membres.size * 0.7 ? 0.25 : 1);
  if (chance(social)) { h.tache = { type: 'bavarder', t: 0 }; return; }
  if (aTrait(h, 'reveur') && hj > 0.68 && hj < 0.8 && chance(0.4)) { h.tache = { type: 'contempler', t: 0, phase: 'aller' }; return; }
  if (aTrait(h, 'curieux') && chance(0.04)) { h.tache = { type: 'explorer', t: 0, phase: 'aller' }; return; }
  if (aTrait(h, 'paresseux') && chance(0.12)) { h.tache = { type: 'repos', t: 0, duree: hasard(4, 8), sieste: true }; return; }
  if (aTrait(h, 'pieux') && G.bats.has(v.temple) && chance(0.08)) { h.tache = { type: 'prier', t: 0 }; return; }
  // une pièce m'attend à la forge
  if (v.pret && v.pret.length && v.pret.some(p => p.hab === h.id) && !h.ordre) { h.tache = { type: 'recuperer', t: 0 }; return; }
  // travail
  const t = tacheDeMetier(h, v);
  if (t) { h.tache = t; return; }
  h.tache = { type: 'flaner', t: 0 };
}

function ration(h, v) { if (h.faim > 0.6 && v && v.res.nourriture >= 1) { v.res.nourriture -= 1; h.faim = 0.05; bulle(h, '🍖', 1.4); } }
function tombeDe(id) {
  for (const o of G.objets.values()) if (o.type === 'tombe' && o.hab === id) return o;
  return null;
}

function choisirJeu(h) {
  const a = age(h);
  const v = villageDe(h);
  const tj = Scenes.jeuDeVie(h, v);
  if (tj) return tj;
  // les grands enfants donnent un coup de main quand les réserves baissent
  if (v && a > RACES[h.race].adulte * 0.55 && v.res.nourriture < v.membres.size * 3 && chance(0.45)) return { type: 'chercherNourriture', t: 0, phase: 'chercher' };
  if (v && a > 3) {
    if (chance(0.3)) {
      let ami = null;
      Spatial.autour(h.x, h.y, 7, u => { if (u !== h && u.race && estEnfant(u) && age(u) > 3 && !u.dedans && (!u.tache || u.tache.type === 'jouer')) { ami = u; return false; } });
      if (ami) {
        h.tache = { type: 'chat', t: 0, ami: ami.id, chasseur: true };
        ami.tache = { type: 'chat', t: 0, ami: h.id, chasseur: false };
        bulle(h, '😄'); bulle(ami, '😆');
        return h.tache;
      }
    }
    const ancien = chance(0.25) && [...v.membres].map(id => G.habs.get(id)).find(u => u && u.tache && u.tache.type === 'repos' && !u.tache.sieste);
    if (ancien) return { type: 'ecouter', t: 0, ancien: ancien.id };
    if (chance(0.15) && a > RACES[h.race].adulte * 0.6) {
      const p = G.habs.get(h.sexe === 'f' ? h.mere : h.pere) || G.habs.get(h.pere) || G.habs.get(h.mere);
      if (p && !p.dedans && estAdulte(p)) return { type: 'suivreParent', t: 0, parent: p.id };
    }
  }
  return { type: 'jouer', t: 0 };
}

function tacheDeMetier(h, v) {
  const m = h.metier;
  const s = indexSaison();
  switch (m) {
    case 'bucheron': return { type: 'couper', t: 0, phase: 'chercher' };
    case 'cueilleur': return { type: 'chercherNourriture', t: 0, phase: 'chercher' };
    case 'fermier': return s === 3 ? (chance(0.5) ? { type: 'couper', t: 0, phase: 'chercher' } : { type: 'repos', t: 0, duree: 5 }) : { type: 'champ', t: 0, phase: 'chercher' };
    case 'pecheur': return { type: 'pecher', t: 0, phase: 'chercher' };
    case 'chasseur': return { type: 'chasser', t: 0, phase: 'chercher' };
    case 'mineur': return { type: 'miner', t: 0, phase: 'chercher' };
    case 'batisseur': return { type: 'construire', t: 0, phase: 'chercher' };
    case 'forgeron': return { type: 'forger', t: 0, phase: 'aller' };
    case 'pretre': return { type: 'prier', t: 0 };
    case 'soldat': {
      if (h.ordre) {
        if (G.engins.size) for (const e of G.engins.values()) if (e.roy === v.roy && (e.nb || 0) < 3 && dist2(e.x, e.y, h.x, h.y) < 900 && !(e.serv && [...e.serv].filter(id => { const u = G.habs.get(id); return u && u.tache && u.tache.engin === e.id; }).length >= 3)) { (e.serv || (e.serv = new Set())).add(h.id); return { type: 'pousser', t: 0, engin: e.id }; }
        return { type: 'assaut', t: 0 };
      }
      return chance(0.5) ? { type: 'entrainer', t: 0 } : { type: 'patrouiller', t: 0, phase: 'aller' };
    }
  }
  return null;
}

// --- Exécution des tâches ---
function executerTache(h, dt) {
  const t = h.tache;
  t.t += dt;
  const f = TACHES[t.type];
  if (!f) { finTache(h); return; }
  let fini = false;
  try { fini = f(h, t, dt); } catch (e) { console.error('tâche', t.type, e); fini = true; }
  if (fini) finTache(h);
  else if (!h.dedans) deplacer(h, dt, t.vitesse || 1);
  if (t.t > 90 && t.type !== 'dormir' && t.type !== 'migrer' && t.type !== 'suivre' && t.type !== 'assaut' && t.type !== 'garde' && t.type !== 'aBord' && t.type !== 'embarquer') finTache(h);
}
function finTache(h) {
  if (h.tache) { if (h.tache.t < 0.2 && h.tache.type !== 'discussion') h.ratees = (h.ratees || 0) + 1; else h.ratees = 0; }
  if (h.tache && h.tache.reserve) { const o = G.objets.get(h.tache.reserve); if (o && o.reservePar === h.id) o.reservePar = 0; }
  h.tache = null; h.anim = ''; h.ch = null; h.cibleFine = null; h.act = '';
}

function depot(v, res) {
  if (res === 'nourriture') { const g = G.bats.get(v.grenier); if (g && g.prog >= 1) return g; }
  return G.bats.get(v.centre);
}

// Ramène ce qu'on porte au village ; renvoie true quand c'est fait
function rapporter(h, t) {
  const v = villageDe(h);
  if (!h.porte) return true;
  if (!v) { if (h.porte.res === 'nourriture') { h.faim = Math.max(0, h.faim - 0.25 * h.porte.q); } h.porte = null; return true; }
  const b = depot(v, h.porte.res) || { porteX: Math.floor(v.x), porteY: Math.floor(v.y) + 1 }; // le cœur du village a brûlé : on dépose sur la place
  h.act = 'rapporte ' + { bois: 'du bois', pierre: 'des pierres', fer: 'du fer', or: 'de l\'or', nourriture: 'de quoi manger' }[h.porte.res] + ' au village';
  const r = aller(h, b.porteX, b.porteY, false, b.porteX + 0.5 + h.ox * 0.5, b.porteY + 0.35);
  if (r === 'ok' || r === 'echec') {
    if (r === 'ok') {
      v.res[h.porte.res] = (v.res[h.porte.res] || 0) + h.porte.q;
      v.prod[h.porte.res] = (v.prod[h.porte.res] || 0) + h.porte.q;
      if (aTrait(h, 'genereux') && h.porte.res === 'nourriture') v.res.nourriture += 1;
    }
    h.porte = null;
    return true;
  }
  return false;
}

function chercherObjet(x, y, rayon, test) {
  // au hasard d'abord, puis en spirale
  let i = caseAuHasardAutour(x, y, rayon, j => { const o = objetSur(j); return o && test(o); }, 26);
  if (i < 0) i = chercherCase(x, y, Math.ceil(rayon), j => { const o = objetSur(j); return o && test(o); });
  return i >= 0 ? objetSur(i) : null;
}
const centreTravail = h => { const v = villageDe(h); return v ? { x: v.x, y: v.y, r: v.rayon + 5 } : { x: h.x, y: h.y, r: 10 }; };

const TACHES = {
  dormir(h, t, dt) {
    const v = villageDe(h);
    const hj = heureJour();
    const reveil = hj > h.reveil && hj < 0.7 && !(v && v.fete > 0 && hj > 0.74);
    if (t.phase === 'aller') {
      h.act = 'rentre se coucher';
      const b = G.bats.get(h.maison);
      if (b && b.prog >= 1 || (b && b.amelio)) {
        const r = aller(h, b.porteX, b.porteY, false, b.porteX + 0.5, b.porteY + 0.3);
        if (r === 'ok') {
          entrer(h, b); t.phase = 'dedans';
          if (h.faim > 0.35 && v && v.res.nourriture >= 1) { v.res.nourriture -= 1; h.faim = Math.max(0, h.faim - 0.6); }
          essayerEnfant(h);
        } else if (r === 'echec') t.phase = 'dehorsAller';
        if (reveil) { sortir(h); return true; }
        return false;
      }
      t.phase = 'dehorsAller';
    }
    if (t.phase === 'dehorsAller') {
      if (v && !t.place) { const a = alea() * Math.PI * 2; t.place = { x: v.x + Math.cos(a) * hasard(1.4, 2.6), y: v.y + Math.sin(a) * hasard(1.4, 2.4) }; }
      if (!t.place) t.place = { x: h.x, y: h.y };
      const c = caseDe(t.place.x, t.place.y);
      const r = c >= 0 && marchable(c) ? aller(h, caseX(c), caseY(c), false, t.place.x, t.place.y) : 'ok';
      if (r) t.phase = 'dehors';
      h.act = 'cherche un coin pour dormir';
      return reveil;
    }
    if (t.phase === 'dedans') { h.act = hj > 0.7 && hj < 0.92 ? 'est chez soi, au chaud' : 'dort à la maison'; if (reveil) { sortir(h); if (chance(0.5)) Ame.geste(h, 'etire', 1.5); return true; } return false; }
    // dehors, à la belle étoile
    h.anim = 'dort'; h.act = 'dort à la belle étoile';
    if (chance(dt * 0.15)) bulle(h, '💤', 2);
    return reveil;
  },

  manger(h, t) {
    const v = villageDe(h);
    if (!v || v.res.nourriture < 1) { if (t.phase !== 'mange') return true; }
    if (t.phase === 'aller') {
      h.act = 'va manger';
      const b = depot(v, 'nourriture') || { porteX: Math.floor(v.x), porteY: Math.floor(v.y) + 1 };
      const r = aller(h, b.porteX, b.porteY, true);
      if (r === 'echec') return true;
      if (r === 'ok') { t.phase = 'mange'; t.t = 0; v.res.nourriture -= 1; bulle(h, '🍖', 1.6); }
      return false;
    }
    h.anim = 'mange'; h.act = 'mange un morceau';
    if (t.t > 2) { h.faim = Math.max(0, h.faim - (Savoirs.sait(v, 'four') ? 0.9 : 0.78)); return true; }
    return false;
  },

  chercherNourriture(h, t, dt) {
    const c = centreTravail(h);
    if (t.phase === 'chercher') {
      const o = chercherObjet(c.x, c.y, c.r, o => (o.type === 'buisson' && o.baies > 0) || (o.type === 'arbre' && o.fruits > 0 && !o.brule));
      if (!o) {
        // pas de baies : on pêche au bord de l'eau si possible
        if (t.pourSoi || chance(0.5)) { h.tache = { type: 'pecher', t: 0, phase: 'chercher', pourSoi: t.pourSoi }; return false; }
        return true;
      }
      t.cible = o.id; t.phase = 'aller';
    }
    const o = G.objets.get(t.cible);
    if (t.phase === 'aller') {
      if (!o) return true;
      h.act = o.type === 'buisson' ? 'va cueillir des baies' : 'va cueillir des pommes';
      const r = aller(h, caseX(o.i), caseY(o.i), true, o.x - 0.32 * (h.x < o.x ? 1 : -1), o.y + 0.05);
      if (r === 'echec') return true;
      if (r === 'ok') { t.phase = 'cueillir'; t.t = 0; h.dir = o.x > h.x ? 1 : -1; }
      return false;
    }
    if (t.phase === 'cueillir') {
      h.anim = 'cueille'; h.act = 'cueille';
      if (!o) return true;
      if (t.t > 1.6 / rendement(h)) {
        t.t = 0;
        o.secousse = 0.4;
        const pris = o.type === 'buisson' ? (o.baies > 0 ? (o.baies--, 1) : 0) : (o.fruits > 0 ? (o.fruits--, 1) : 0);
        if (!pris) { t.phase = 'fin'; }
        else if (t.pourSoi) { h.faim = Math.max(0, h.faim - 0.3); bulle(h, o.type === 'buisson' ? '🫐' : '🍎', 1.2); if (h.faim < 0.15) return true; }
        else {
          if (!h.porte) h.porte = { res: 'nourriture', q: 0 };
          h.porte.q += 2;
          if (h.porte.q >= 8) t.phase = 'fin';
        }
      }
      return false;
    }
    if (!h.porte) return true;
    return rapporter(h, t);
  },

  couper(h, t, dt) {
    const c = centreTravail(h);
    if (t.phase === 'chercher') {
      const o = chercherObjet(c.x, c.y, c.r + 3, o => o.type === 'arbre' && o.taille > 0.65 && !o.brule && !o.chute && !o.reservePar && !G.feux.has(o.i) && (!M.terr[o.i] || M.terr[o.i] === h.vil));
      if (!o) return true;
      o.reservePar = h.id; t.reserve = o.id;
      t.cible = o.id; t.phase = 'aller';
    }
    const o = G.objets.get(t.cible);
    if (t.phase === 'aller') {
      if (!o || o.chute) return true;
      h.act = 'va couper un ' + ESPECES_ARBRE[o.esp].nom.toLowerCase();
      const cote = (h.x < o.x ? -1 : 1);
      const r = aller(h, caseX(o.i), caseY(o.i), true, o.x + 0.34 * cote, o.y + 0.04);
      if (r === 'echec') return true;
      if (r === 'ok') { t.phase = 'couper'; t.t = 0; h.dir = -cote; }
      return false;
    }
    if (t.phase === 'couper') {
      if (!o || o.chute || o.brule) return true;
      h.anim = 'hache'; h.act = 'coupe un ' + ESPECES_ARBRE[o.esp].nom.toLowerCase();
      if ((h.animT % 0.7) < dt) { o.secousse = 0.25; Effets.ajouter('copeaux', o.x, o.y - 0.15, { n: 3 }); Son.jouer('hache', o.x, o.y); }
      if (t.t > 3.6 / rendement(h)) {
        const q = Math.max(1, Math.round(ESPECES_ARBRE[o.esp].bois * o.taille));
        o.chute = 0.01; o.chuteDir = h.dir; o.reservePar = 0;
        (G._chutes || (G._chutes = new Set())).add(o);
        if (M.occ[o.i] === o.id) M.occ[o.i] = 0;
        h.porte = { res: 'bois', q };
        t.reserve = 0;
        // les Sylvains replantent toujours, les autres parfois
        if (h.race === 'sylvain' || chance(0.25)) t.replanter = o.i;
        t.phase = 'rapporter';
        Son.jouer('chute', o.x, o.y);
      }
      return false;
    }
    if (t.replanter !== undefined) {
      const i = t.replanter; t.replanter = undefined;
      const j = chercherCase(caseX(i), caseY(i), 2, c => (M.type[c] === TY.HERBE || M.type[c] === TY.COLLINE) && caseLibre(c) && M.usure[c] < 0.3);
      if (j >= 0) { creerArbre(j, null, 0.06); Effets.ajouter('feuilles', caseX(j) + 0.5, caseY(j) + 0.5, { n: 4 }); }
    }
    return rapporter(h, t);
  },

  champ(h, t, dt) {
    const v = villageDe(h);
    if (!v) return true;
    const s = indexSaison();
    if (t.phase === 'chercher' && h.faim > 0.6) { if (h.porte) { t.phase = 'rapporter'; return false; } return true; }
    if (t.phase === 'chercher') {
      // la case qui demande le plus d'attention
      let best = -1, score = -1;
      for (const i of v.champs) {
        if (M.champ[i] !== v.id) continue;
        const e = M.champEtat[i];
        let sc = -1;
        if (e >= 1) sc = 3;
        else if (e === -2) sc = 2;
        else if (e === -1 && s <= 1) sc = 1.5;
        if (sc < 0) continue;
        const q = G.reserveChamp && G.reserveChamp.get(i); // réservée, mais seulement si l'autre y travaille encore
        if (q && q !== h.id) { const u = G.habs.get(q); if (u && u.tache && u.tache.type === 'champ' && u.tache.case === i) continue; }
        sc -= dist(caseX(i), caseY(i), h.x, h.y) * 0.02 + alea() * 0.3;
        if (sc > score) { score = sc; best = i; }
      }
      if (best < 0) { if (h.porte) { t.phase = 'rapporter'; return false; } return true; }
      if (!G.reserveChamp) G.reserveChamp = new Map();
      G.reserveChamp.set(best, h.id); t.case = best; t.phase = 'aller';
    }
    const i = t.case;
    if (t.phase === 'aller') {
      h.act = 'va aux champs';
      const r = aller(h, caseX(i), caseY(i), false, caseX(i) + 0.5 + h.ox * 0.5, caseY(i) + 0.55);
      if (r === 'echec') { G.reserveChamp.delete(i); return true; }
      if (r === 'ok') { t.phase = 'travail'; t.t = 0; }
      return false;
    }
    if (t.phase === 'travail') {
      if (M.champ[i] !== v.id) { G.reserveChamp.delete(i); return true; }
      const e = M.champEtat[i];
      if (e >= 1) { h.anim = 'faucille'; h.act = 'moissonne'; }
      else if (e === -2) { h.anim = 'houe'; h.act = 'laboure la terre'; }
      else { h.anim = 'seme'; h.act = 'sème le grain'; }
      if ((h.animT % 0.8) < dt) Effets.ajouter('terre', h.x + h.dir * 0.25, h.y, { n: 2 });
      if (t.t > 2.2 / rendement(h)) {
        G.reserveChamp.delete(i);
        if (e >= 1) {
          M.champEtat[i] = indexSaison() <= 1 ? 0.02 : -1; // on ressème aussitôt au printemps et en été
          if (!h.porte) h.porte = { res: 'nourriture', q: 0 };
          h.porte.q += 4.5 * (h.race === 'humain' ? 1.15 : 1) * (Savoirs.sait(v, 'araire') ? 1.12 : 1) * (Savoirs.sait(v, 'moulin') && G.bats.has(v.moulin) ? 1.14 : 1);
          Effets.ajouter('ble', caseX(i) + 0.5, caseY(i) + 0.5, { n: 4 });
          if (h.porte.q >= 9) { t.phase = 'rapporter'; return false; }
        } else if (e === -2) M.champEtat[i] = -1;
        else if (e === -1) M.champEtat[i] = 0;
        t.phase = 'chercher';
      }
      return false;
    }
    return rapporter(h, t);
  },

  pecher(h, t, dt) {
    const v = villageDe(h);
    if (t.phase === 'chercher') {
      // le ponton du village, sinon la rive la plus proche
      const p = v && v.bats.map(id => G.bats.get(id)).find(b => b && b.type === 'ponton' && b.prog >= 1 && !b.occupe);
      if (p) { t.ponton = p.id; p.occupe = h.id; t.quai = idx(p.porteX, p.porteY); t.eau = idx(p.x, p.y); }
      else {
        const c = centreTravail(h);
        const q = chercherCase(c.x, c.y, Math.ceil(c.r + 4), i => marchable(i) && bordDeau(i) && (!M.terr[i] || M.terr[i] === h.vil) && eauVoisine(i) >= 0 && M.poisson[eauVoisine(i)] > 0.25);
        if (q < 0) return true;
        t.quai = q; t.eau = eauVoisine(q);
      }
      t.phase = 'aller';
    }
    if (t.phase === 'aller') {
      h.act = 'part pêcher';
      const ex = caseX(t.eau) + 0.5, ey = caseY(t.eau) + 0.5;
      const qx = caseX(t.quai) + 0.5, qy = caseY(t.quai) + 0.5;
      const fx = qx + (ex - qx) * (t.ponton ? 0.55 : 0.3), fy = qy + (ey - qy) * (t.ponton ? 0.55 : 0.3);
      const r = aller(h, caseX(t.quai), caseY(t.quai), false, fx, fy);
      if (r === 'echec') return libererPonton(t);
      if (r === 'ok') { t.phase = 'peche'; t.t = 0; h.dir = ex > h.x ? 1 : -1; t.duree = hasard(3, 6); t.prises = 0; }
      return false;
    }
    if (t.phase === 'peche') {
      h.anim = 'peche'; h.act = 'pêche';
      t.ligne = { x: caseX(t.eau) + 0.5 + (h.dir * 0.3), y: caseY(t.eau) + 0.6 };
      if (t.t > t.duree / rendement(h)) {
        t.t = 0; t.duree = hasard(2.5, 5.5);
        const e = t.eau;
        if (chance(0.35 + M.poisson[e] * 0.6)) {
          const q = hasardEntier(1, 3);
          M.poisson[e] = Math.max(0, M.poisson[e] - 0.08 * q);
          Effets.ajouter('poisson', t.ligne.x, t.ligne.y, {});
          bulle(h, '🐟', 1.2);
          if (t.pourSoi) { h.faim = Math.max(0, h.faim - 0.35 * q); if (h.faim < 0.15) { libererPonton(t); return true; } }
          else { if (!h.porte) h.porte = { res: 'nourriture', q: 0 }; h.porte.q += q * 1.4; }
        } else Effets.ajouter('ronds', t.ligne.x, t.ligne.y, {});
        t.prises++;
        if ((h.porte && h.porte.q >= 7) || t.prises > 5) { t.phase = 'rapporter'; libererPonton(t); t.ligne = null; }
      }
      return false;
    }
    t.ligne = null;
    return rapporter(h, t);
  },

  chasser(h, t, dt) {
    const c = centreTravail(h);
    if (t.phase === 'chercher') {
      let proie = null, best = Infinity;
      for (const a of G.anis.values()) {
        if (!ESPECES_ANI[a.esp].gibier || a.mort || a.maitre) continue;
        const d = dist2(a.x, a.y, c.x, c.y);
        if (d < (c.r + 8) * (c.r + 8) && d < best && M.ile[caseDe(a.x, a.y)] === M.ile[caseDe(h.x, h.y)]) { best = d; proie = a; }
      }
      if (!proie) { h.tache = { type: 'chercherNourriture', t: 0, phase: 'chercher' }; return false; }
      t.proie = proie.id; t.phase = 'traque';
    }
    if (t.phase === 'traque') {
      const a = G.anis.get(t.proie);
      if (!a) { t.phase = t.carcasse ? 'depecer' : 'chercher'; return false; }
      h.act = 'chasse ' + (ESPECES_ANI[a.esp].art || 'un ') + ESPECES_ANI[a.esp].nom.toLowerCase();
      const d = dist(h.x, h.y, a.x, a.y);
      const portee = 4.5;
      if (d < portee) {
        h.ch = null; h.cibleFine = null; h.anim = 'arc'; h.dir = a.x > h.x ? 1 : -1;
        if (h.cdAttaque <= 0) {
          h.cdAttaque = 1.3 * Combat.cadence(h, true);
          tirerFleche(h, a, (6 + RACES[h.race].force) * Combat.degats(h, true));
        }
      } else {
        h.anim = '';
        if (!t.prochain || t.t > t.prochain) { t.prochain = t.t + 1.2; h.ch = null; }
        aller(h, Math.floor(a.x), Math.floor(a.y), true);
      }
      if (t.t > 40) return true;
      return false;
    }
    if (t.phase === 'depecer') {
      const cx = t.carcasse;
      if (!cx) return true;
      h.act = 'récupère la viande';
      const r = aller(h, Math.floor(cx.x), Math.floor(cx.y), true, cx.x - 0.3, cx.y);
      if (r === 'echec') return true;
      if (r === 'ok') { h.porte = { res: 'nourriture', q: cx.viande }; t.phase = 'rapporter'; bulle(h, '🍖', 1.5); }
      return false;
    }
    return rapporter(h, t);
  },

  miner(h, t, dt) {
    const v = villageDe(h);
    if (t.phase === 'chercher') {
      const mine = v && G.bats.get(v.mine);
      const c = centreTravail(h);
      const o = chercherObjet(c.x, c.y, c.r + 4, o => o.type === 'rocher' && o.q > 0 && !o.reservePar);
      if (o && (!mine || chance(0.55))) { o.reservePar = h.id; t.reserve = o.id; t.cible = o.id; t.phase = 'aller'; }
      else if (mine && mine.prog >= 1) { t.mine = mine.id; t.phase = 'allerMine'; }
      else { h.tache = { type: 'couper', t: 0, phase: 'chercher' }; return false; }
    }
    if (t.phase === 'allerMine') {
      const b = G.bats.get(t.mine);
      if (!b) return true;
      h.act = 'descend à la mine';
      const r = aller(h, b.porteX, b.porteY, false, b.porteX + 0.5, b.porteY + 0.25);
      if (r === 'echec') return true;
      if (r === 'ok') { entrer(h, b); t.phase = 'dansMine'; t.t = 0; }
      return false;
    }
    if (t.phase === 'dansMine') {
      h.act = 'creuse au fond de la mine';
      if (t.t > 7 / rendement(h)) {
        sortir(h);
        const n = choisirPondere([['pierre', 70], ['fer', 24], ['or', 6]]);
        h.porte = { res: n, q: n === 'or' ? 1 : 3 };
        t.phase = 'rapporter';
      }
      return false;
    }
    const o = G.objets.get(t.cible);
    if (t.phase === 'aller') {
      if (!o) return true;
      h.act = 'va extraire ' + { pierre: 'de la pierre', fer: 'du fer', or: 'de l\'or' }[o.nature];
      const cote = h.x < o.x ? -1 : 1;
      const r = aller(h, caseX(o.i), caseY(o.i), true, o.x + 0.38 * cote, o.y + 0.03);
      if (r === 'echec') return true;
      if (r === 'ok') { t.phase = 'piocher'; t.t = 0; h.dir = -cote; }
      return false;
    }
    if (t.phase === 'piocher') {
      if (!o) return true;
      h.anim = 'pioche'; h.act = 'pioche la roche';
      if ((h.animT % 0.75) < dt) { o.secousse = 0.2; Effets.ajouter('eclats', o.x, o.y - 0.1, { n: 3, c: o.nature === 'or' ? '#f2d04a' : o.nature === 'fer' ? '#b87a5a' : '#9a958d' }); Son.jouer('pioche', o.x, o.y); }
      if (t.t > 3.2 / rendement(h)) {
        const q = Math.min(o.q, o.nature === 'or' ? 1 : 3);
        o.q -= o.nature === 'or' ? 3 : q;
        h.porte = { res: o.nature, q };
        o.reservePar = 0; t.reserve = 0;
        if (o.q <= 0) { retirerObjet(o); Effets.ajouter('poussiere', o.x, o.y, { n: 6, r: 0.3 }); }
        t.phase = 'rapporter';
      }
      return false;
    }
    return rapporter(h, t);
  },

  construire(h, t, dt) {
    const v = villageDe(h);
    if (!v) return true;
    if (t.phase === 'chercher') {
      let chantiers = v.bats.map(id => G.bats.get(id)).filter(b => b && b.prog < 1);
      if (chantiers.some(b => b.type !== 'arene')) chantiers = chantiers.filter(b => b.type !== 'arene'); // les jeux après le toit
      if (!chantiers.length && Defenses.prochain(v, h) >= 0) { h.tache = { type: 'muraille', t: 0, phase: 'chercher', n: 0 }; return false; }
      if (!chantiers.length) {
        // rien à bâtir : on va chercher du bois ou de la pierre
        h.tache = v.res.bois < 30 || chance(0.6) ? { type: 'couper', t: 0, phase: 'chercher' } : { type: 'miner', t: 0, phase: 'chercher' };
        return false;
      }
      chantiers.sort((a, b) => (a.type === 'maison' ? 0 : 1) - (b.type === 'maison' ? 0 : 1) || dist2(a.x, a.y, h.x, h.y) - dist2(b.x, b.y, h.x, h.y));
      const b = chantiers[Math.min(chantiers.length - 1, alea() < 0.7 ? 0 : 1)];
      t.bat = b.id; t.phase = 'aller';
      // un point au pied du chantier (sur la terre ferme)
      t.px = b.x + hasard(0.2, b.w - 0.2); t.py = b.y + b.h + 0.15;
      const c = caseDe(t.px, t.py);
      if (c < 0 || !marchable(c)) { t.px = b.porteX + 0.5 + hasard(-0.25, 0.25); t.py = b.porteY + 0.4; }
    }
    const b = G.bats.get(t.bat);
    if (!b || b.prog >= 1) return true;
    if (t.phase === 'aller') {
      h.act = 'va sur le chantier (' + nomBatiment(b).toLowerCase() + ')';
      const r = aller(h, b.porteX, b.porteY, true, t.px, t.py);
      if (r === 'echec') return true;
      if (r === 'ok') { t.phase = 'batir'; t.t = 0; h.dir = (b.x + b.w / 2) > h.x ? 1 : -1; }
      return false;
    }
    h.anim = 'marteau'; h.act = 'construit : ' + nomBatiment(b).toLowerCase();
    const taille = b.w * b.h * (b.type === 'centre' ? 2 : 1);
    b.prog = Math.min(1, b.prog + dt * rendement(h) / (taille * 2.2));
    if ((h.animT % 0.5) < dt) { Effets.ajouter('poussiere', t.px + h.dir * 0.3, t.py - 0.2, { n: 1, r: 0.1 }); Son.jouer('marteau', b.x, b.y); }
    if (b.prog >= 1) batimentTermine(b, h);
    if (t.t > 14) return true;
    return false;
  },

  forger(h, t, dt) {
    const v = villageDe(h);
    const b = v && G.bats.get(v.forge);
    if (!b || b.prog < 1) return true;
    if (t.phase === 'aller') {
      h.act = 'va à la forge';
      const r = aller(h, b.porteX, b.porteY, false, b.porteX + 0.75, b.porteY + 0.2);
      if (r === 'echec') return true;
      if (r === 'ok') { t.phase = 'forger'; t.t = 0; h.dir = -1; }
      return false;
    }
    if (!t.pour) { // on forge pour quelqu'un : une épée pour l'une, un marteau pour l'autre
      const c = Equipement.commande(v);
      if (c) { const o = Equipement.fabriquer(v, c, h); if (o) t.pour = { hab: c.h.id, genre: c.genre, o, nom: c.h.prenom }; }
    }
    if (t.pour) {
      const u = G.habs.get(t.pour.hab);
      h.anim = 'marteau'; h.act = `forge ${u ? Equipement.nomObjet(u, t.pour.genre, t.pour.o, true) : 'une pièce'} pour ${t.pour.nom}`;
      if ((h.animT % 0.55) < dt) { Effets.ajouter('etincelles', h.x - 0.35, h.y - 0.25, { n: 4 }); Son.jouer('enclume', h.x, h.y); }
      if (t.t > (3.5 + t.pour.o.r) / rendement(h)) {
        (v.pret || (v.pret = [])).push({ hab: t.pour.hab, genre: t.pour.genre, o: t.pour.o, t: G.temps });
        if (t.pour.o.nom) { ajouterBio(h, `A forgé « ${t.pour.o.nom} » pour ${t.pour.nom}.`); noter(`${nomComplet(h)} a forgé « ${t.pour.o.nom} », ${u ? Equipement.nomObjet(u, 'arme', t.pour.o, true) : 'une arme'}, pour ${t.pour.nom}.`, { type: 'exploit', x: h.x, y: h.y, qui: [h.id, t.pour.hab] }); Ame.dire(h, `Celle-là a un nom. « ${t.pour.o.nom} ».`); }
        return true;
      }
      return false;
    }
    if ((v.res.fer || 0) < 4 || v.res.bois < 1 || v.res.outils >= 12) { h.tache = { type: 'miner', t: 0, phase: 'chercher' }; return false; }
    h.anim = 'marteau'; h.act = 'forge des outils';
    if ((h.animT % 0.55) < dt) { Effets.ajouter('etincelles', h.x - 0.35, h.y - 0.25, { n: 4 }); Son.jouer('enclume', h.x, h.y); }
    if (t.t > 5 / rendement(h)) { v.res.fer -= 1; v.res.bois -= 1; v.res.outils = (v.res.outils || 0) + 1; return true; }
    return false;
  },

  prier(h, t, dt) {
    const v = villageDe(h);
    const b = v && G.bats.get(v.temple);
    if (!b || b.prog < 1) return true;
    if (!t.phase) t.phase = 'aller';
    if (t.phase === 'aller') {
      h.act = 'se rend au temple';
      const r = aller(h, b.porteX, b.porteY, true, b.porteX + 0.5 + hasard(-0.6, 0.6), b.porteY + 0.45);
      if (r === 'echec') return true;
      if (r === 'ok') { t.phase = 'prie'; t.t = 0; h.dir = chance(0.5) ? 1 : -1; }
      return false;
    }
    h.anim = 'prie'; h.act = 'prie';
    if (chance(dt * 0.4)) bulle(h, '🙏', 1.5);
    if (t.t > 7) { for (const id of v.membres) { const u = G.habs.get(id); if (u) u.humeur = Math.min(100, u.humeur + 0.3); } return true; }
    return false;
  },

  repos(h, t, dt) {
    const v = villageDe(h);
    if (!t.place) {
      if (v && !t.sieste) { const a = alea() * Math.PI * 2; t.place = { x: v.x + Math.cos(a) * hasard(1.3, 2.3), y: v.y + 0.4 + Math.sin(a) * hasard(1, 1.8) }; }
      else t.place = { x: h.x, y: h.y };
    }
    const c = caseDe(t.place.x, t.place.y);
    if (!t.arrive) {
      h.act = t.sieste ? 'cherche un coin pour la sieste' : 'va s\'asseoir';
      const r = c >= 0 && marchable(c) ? aller(h, caseX(c), caseY(c), false, t.place.x, t.place.y) : 'ok';
      if (r) { t.arrive = true; t.t = 0; if (v) h.dir = v.x > h.x ? 1 : -1; }
      return false;
    }
    h.anim = t.sieste ? 'dort' : 'assis';
    h.act = t.sieste ? 'fait la sieste' : (estVieux(h) ? 'se repose au coin du feu' : 'se repose');
    if (chance(dt * 0.12)) bulle(h, t.sieste ? '💤' : choisir(['💭', '📖', '☕']), 2);
    return t.t > (t.duree || 8);
  },

  bavarder(h, t, dt) {
    if (!t.ami) {
      let ami = null, best = Infinity;
      Spatial.autour(h.x, h.y, 9, u => {
        if (u === h || !u.race || u.dedans || estBebe(u) || estEnfant(u) !== estEnfant(h)) return;
        if (u.tache && !['flaner', 'repos', 'jouer'].includes(u.tache.type)) return;
        const d = dist2(u.x, u.y, h.x, h.y) - (h.amour && h.amour.id === u.id ? 30 : 0);
        if (d < best) { best = d; ami = u; }
      });
      if (!ami) { h.tache = { type: 'flaner', t: 0 }; return false; }
      t.ami = ami.id;
      ami.tache = { type: 'discussion', t: 0, ami: h.id, passif: true };
      ami.ch = null; ami.cibleFine = null;
      t.type = 'discussion';
    }
    return false;
  },

  discussion(h, t, dt) {
    const a = G.habs.get(t.ami);
    if (!a || a.dedans || !a.tache || a.tache.ami !== h.id) return true;
    const d = dist(h.x, h.y, a.x, a.y);
    if (!t.passif && d > 0.85) {
      h.act = 'va parler à ' + a.prenom;
      if (!t.but || t.t > t.but) { t.but = t.t + 1.5; h.ch = null; }
      const cote = h.x < a.x ? -1 : 1;
      aller(h, Math.floor(a.x), Math.floor(a.y), true, a.x + 0.7 * cote, a.y + 0.02);
      if (t.t > (t.cour ? 35 : 18)) return true;
      return false;
    }
    if (t.passif && d > 1.1) { h.anim = 'idle'; h.act = 'attend ' + a.prenom; h.dir = a.x > h.x ? 1 : -1; return t.t > 45; }
    if (!t.passif && !t.debut) { t.debut = t.t; }
    h.dir = a.x > h.x ? 1 : -1;
    h.anim = 'parle'; h.act = (t.cour ? 'fait la cour à ' : 'discute avec ') + a.prenom;
    const amoureux = h.conjoint === a.id || (h.amour && h.amour.id === a.id) || (t.cour && chance(0.5));
    if (chance(dt * 0.7)) bulle(h, amoureux ? choisir(['❤️', '💬', '😊']) : aTrait(h, 'grincheux') ? choisir(['😠', '💬', '🙄']) : choisir(['💬', '😄', '💬', '🎵', '❓', '😂']), 1.3);
    if (!t.passif && t.t - (t.debut || 0) > 5) {
      finDiscussion(h, a);
      finTache(a);
      return true;
    }
    return false;
  },

  flaner(h, t, dt) {
    const v = villageDe(h);
    if (!t.but) {
      const cx = v ? v.x : h.x, cy = v ? v.y : h.y, r = v ? v.rayon : 5;
      const i = caseAuHasardAutour(cx, cy, r, marchable, 20);
      if (i < 0) return true;
      t.but = i;
    }
    h.act = v ? 'se promène' : 'erre sans but';
    const r = aller(h, caseX(t.but), caseY(t.but), false, caseX(t.but) + 0.5 + h.ox, caseY(t.but) + 0.5 + h.oy);
    if (r === 'echec') return true;
    if (r === 'ok') { if (!t.pause) t.pause = t.t + hasard(1, 4); h.anim = 'idle'; return t.t > t.pause; }
    return false;
  },

  contempler(h, t, dt) {
    if (t.phase === 'aller') {
      if (!t.but) {
        const i = chercherCase(h.x, h.y, 14, j => marchable(j) && bordDeau(j));
        if (i < 0) return true;
        t.but = i; t.eau = eauVoisine(i);
      }
      h.act = 'va admirer le coucher du soleil';
      const r = aller(h, caseX(t.but), caseY(t.but));
      if (r === 'echec') return true;
      if (r === 'ok') { t.phase = 'assis'; t.t = 0; if (t.eau >= 0) h.dir = caseX(t.eau) >= caseX(t.but) ? 1 : -1; }
      return false;
    }
    h.anim = 'assis'; h.act = 'contemple le paysage';
    if (chance(dt * 0.15)) bulle(h, choisir(['🌅', '💭', '✨']), 2);
    return t.t > 9;
  },

  explorer(h, t, dt) {
    if (t.phase === 'aller') {
      if (!t.but) {
        const i = caseAuHasardAutour(h.x, h.y, 26, j => marchable(j) && M.ile[j] === M.ile[caseDe(h.x, h.y)], 40);
        if (i < 0) return true;
        t.but = i; bulle(h, '⭐');
        ajouterBio(h, 'Est parti' + accordE(h) + ' explorer les environs.');
      }
      h.act = 'explore le monde';
      const r = aller(h, caseX(t.but), caseY(t.but));
      if (r === 'echec') return true;
      if (r === 'ok') { t.phase = 'regarde'; t.t = 0; }
      return false;
    }
    if (t.phase === 'regarde') { h.anim = 'idle'; h.act = 'observe les alentours'; if (t.t > 3) { bulle(h, choisir(['😮', '✨', '🗺️'])); return true; } return false; }
    return true;
  },

  pleurer(h, t, dt) {
    const o = G.objets.get(t.tombe);
    if (!o) return true;
    if (!t.arrive) {
      h.act = 'se rend sur une tombe';
      const r = aller(h, Math.floor(o.x), Math.floor(o.y), true, o.x + hasard(-0.4, 0.4), o.y + 0.42);
      if (r === 'echec') return true;
      if (r === 'ok') { t.arrive = true; t.t = 0; }
      return false;
    }
    h.anim = 'pleure'; h.act = 'se recueille sur la tombe ' + de_(o.nom.split(' ')[0]);
    if (chance(dt * 0.6)) bulle(h, choisir(['💧', '😢']), 1.5);
    if (t.t > 7) { if (o.fleurs < 3) o.fleurs++; return true; }
    return false;
  },

  jouer(h, t, dt) {
    const v = villageDe(h);
    if (!t.but) {
      const cx = v ? v.x : h.x, cy = v ? v.y : h.y;
      const i = caseAuHasardAutour(cx, cy, v ? Math.min(v.rayon, 6) : 3, marchable, 20);
      if (i < 0) return true;
      t.but = i; t.vitesse = 1.25;
    }
    h.act = choisir(['joue', 'court partout', 'joue à cache-cache', 'ramasse des cailloux']);
    h.act = t.act || (t.act = h.act);
    const r = aller(h, caseX(t.but), caseY(t.but), false, caseX(t.but) + 0.5 + h.ox, caseY(t.but) + 0.5 + h.oy);
    if (r === 'echec') return true;
    if (r === 'ok') { h.anim = 'joue'; if (!t.p) { t.p = t.t + hasard(1, 3); if (chance(0.3)) bulle(h, choisir(['😄', '⭐', '🎵'])); } return t.t > t.p; }
    return false;
  },

  chat(h, t, dt) {
    const a = G.habs.get(t.ami);
    if (!a || a.dedans || !a.tache || a.tache.type !== 'chat' || t.t > 9) return true;
    t.vitesse = 1.3;
    if (t.chasseur) {
      h.act = 'joue à chat avec ' + a.prenom;
      if (dist(h.x, h.y, a.x, a.y) < 0.5) {
        // touché ! on échange les rôles
        t.chasseur = false; a.tache.chasseur = true; t.cd = t.t + 1.2; a.tache.cd = a.tache.t + 0.6;
        bulle(h, '😆', 1); bulle(a, '😮', 1);
        return false;
      }
      if (t.cd && t.t < t.cd) { h.anim = 'joue'; return false; }
      h.ch = null; h.cibleFine = { x: a.x, y: a.y };
    } else {
      h.act = 'joue à chat avec ' + a.prenom;
      // s'éloigner du chasseur
      const dx = h.x - a.x, dy = h.y - a.y, d = Math.hypot(dx, dy) || 1;
      const nx = h.x + dx / d * 1.2, ny = h.y + dy / d * 1.2;
      const c = caseDe(nx, ny);
      const v = villageDe(h);
      const loin = v && dist(nx, ny, v.x, v.y) > v.rayon;
      if (c >= 0 && marchable(c) && !loin) { h.ch = null; h.cibleFine = { x: nx, y: ny }; }
      else { h.ch = null; h.cibleFine = { x: h.x - dy / d * 1.0, y: h.y + dx / d * 1.0 }; const c2 = caseDe(h.cibleFine.x, h.cibleFine.y); if (c2 < 0 || !marchable(c2)) h.cibleFine = null; }
    }
    return false;
  },

  ecouter(h, t, dt) {
    const a = G.habs.get(t.ancien);
    if (!a || !a.tache || a.tache.type !== 'repos') return true;
    if (!t.arrive) {
      h.act = 'va écouter ' + a.prenom;
      const ang = alea() * Math.PI;
      if (!t.place) t.place = { x: a.x + Math.cos(ang) * 0.8, y: a.y + 0.25 + Math.sin(ang) * 0.4 };
      const c = caseDe(t.place.x, t.place.y);
      const r = c >= 0 && marchable(c) ? aller(h, caseX(c), caseY(c), false, t.place.x, t.place.y) : 'ok';
      if (r) { t.arrive = true; t.t = 0; }
      return false;
    }
    h.anim = 'assis'; h.dir = a.x > h.x ? 1 : -1;
    h.act = 'écoute les histoires ' + de_(a.prenom);
    if (chance(dt * 0.3)) bulle(a, choisir(['📖', '🐉', '⚔️', '👑', '🌊']), 1.8);
    if (chance(dt * 0.15)) bulle(h, choisir(['😮', '😄', '✨']), 1.2);
    return t.t > 8;
  },

  suivreParent(h, t, dt) {
    const p = G.habs.get(t.parent);
    if (!p || p.dedans || t.t > 15) return true;
    h.act = 'aide ' + (p.sexe === 'f' ? 'sa mère' : 'son père');
    if (!t.vu && t.t > 6) { t.vu = 1; const e = Esprit.de(h); if (METIERS[p.metier] && !['aucun', 'nomade'].includes(p.metier)) e.exp[p.metier] = Math.min(40, (e.exp[p.metier] || 0) + 1.5); } // on apprend en regardant
    const d = dist(h.x, h.y, p.x, p.y);
    if (d > 1.4) { if (!t.but || t.t > t.but) { t.but = t.t + 1.5; h.ch = null; } aller(h, Math.floor(p.x), Math.floor(p.y), true, p.x - p.dir * 0.6, p.y + 0.15); }
    else { h.ch = null; h.cibleFine = null; h.anim = p.anim === 'hache' || p.anim === 'pioche' || p.anim === 'houe' ? 'cueille' : 'idle'; h.dir = p.x > h.x ? 1 : -1; }
    return false;
  },

  eteindre(h, t, dt) {
    if (!G.feux.has(t.feu)) {
      const v = villageDe(h);
      const f = v ? feuProche(v) : -1;
      if (f < 0) return true;
      t.feu = f;
    }
    const fx = caseX(t.feu), fy = caseY(t.feu);
    if (t.phase === 'eau') {
      if (!t.quai) { t.quai = chercherCase(fx, fy, 16, i => marchable(i) && bordDeau(i)); if (t.quai < 0) return true; }
      h.act = 'court chercher de l\'eau';
      const r = aller(h, caseX(t.quai), caseY(t.quai));
      t.vitesse = 1.3;
      if (r === 'echec') return true;
      if (r === 'ok') { t.phase = 'remplir'; t.t = 0; }
      return false;
    }
    if (t.phase === 'remplir') { h.anim = 'cueille'; h.act = 'remplit un seau'; if (t.t > 1) { t.phase = 'feu'; h.porte = { res: 'eau', q: 1 }; } return false; }
    if (t.phase === 'feu') {
      h.act = 'court éteindre le feu';
      const r = aller(h, fx, fy, true);
      if (r === 'echec') { h.porte = null; return true; }
      if (r === 'ok') {
        h.porte = null; h.dir = fx + 0.5 > h.x ? 1 : -1;
        const f = G.feux.get(t.feu);
        if (f) { f.t -= 5 * rendement(h); if (f.t <= 0) G.feux.delete(t.feu); }
        Effets.ajouter('eclaboussure', fx + 0.5, fy + 0.5, { n: 10 });
        t.phase = 'eau'; t.t = 0;
        if (t.voyages = (t.voyages || 0) + 1, t.voyages > 4) return true;
      }
      return false;
    }
    return true;
  },

  fuir(h, t, dt) {
    t.vitesse = 1.35;
    h.act = 'fuit, terrorisé' + accordE(h);
    if (t.cache) {
      h.act = 'se cache dans sa maison';
      const b = G.bats.get(t.cache);
      if (!b) return true;
      const r = aller(h, b.porteX, b.porteY, false);
      if (r === 'ok') { entrer(h, b); t.dedans = true; t.cache = 0; t.t = 0; }
      if (r === 'echec') t.cache = 0;
      return false;
    }
    if (t.dedans) { h.act = 'se cache, tremblant' + accordE(h); if (t.t > 6 && !(t.t < 40 && Zombies.pres(h.x, h.y, 6))) { sortir(h); return true; } return false; }
    if (!t.but) {
      const dx = h.x - t.dx, dy = h.y - t.dy, d = Math.hypot(dx, dy) || 1;
      const i = chercherCase(h.x + dx / d * 6, h.y + dy / d * 6, 4, marchable);
      if (i < 0) return true;
      t.but = i;
    }
    const r = aller(h, caseX(t.but), caseY(t.but));
    if (r) return true;
    if (chance(dt)) bulle(h, choisir(['😱', '❗']), 1);
    return t.t > 8;
  },

  combattre(h, t, dt) {
    const e = G.habs.get(t.cible) || G.anis.get(t.cible);
    if (!e || e.mort || e.dedans || e.captif || t.t > 25) return true;
    if (h.pv < h.pvMax * Combat.seuilRepli(h) * (aTrait(h, 'courageux') ? 0.5 : 1) && (e.race || e.esp === 'zombie') && !h.heros && t.t > 1) { // trop blessé : on se replie, plus ou moins tôt selon son sang-froid
      h.ordre = null; Ame.emouvoir(h, 'peur', 5); if (chance(0.4)) Ame.dire(h, choisir(['Je rentre. JE RENTRE.', 'On se replie !', 'Pas aujourd\'hui.']), { ton: 'crie' });
      h.tache = { type: 'fuir', t: 0, dx: e.x, dy: e.y, cache: 0 }; return false;
    }
    const d = dist(h.x, h.y, e.x, e.y);
    const loin = Equipement.aDistance(h);
    const archer = loin || h.metier === 'chasseur' || (RACES[h.race].archer && h.metier === 'soldat');
    const portee = loin === 'fusil' ? 6.8 : loin ? 5.4 : archer ? 4 : 0.7;
    h.act = 'se bat contre ' + (e.esp === 'zombie' && Zombies.nomDe(e) ? `ce qui reste ${de_(Zombies.nomDe(e))}` : e.prenom ? e.prenom + ' ' + e.nom : (ESPECES_ANI[e.esp].art || 'un ') + ESPECES_ANI[e.esp].nom.toLowerCase());
    if (d > portee) {
      h.anim = '';
      if (d < 2.2) { h.ch = null; h.cibleFine = { x: e.x - (e.x > h.x ? 0.55 : -0.55), y: e.y }; }
      else { if (!t.but || t.t > t.but) { t.but = t.t + 1; h.ch = null; } aller(h, Math.floor(e.x), Math.floor(e.y), true); }
      t.vitesse = 1.15;
      return false;
    }
    h.ch = null; h.cibleFine = null; h.dir = e.x > h.x ? 1 : -1;
    h.anim = archer ? 'arc' : 'combat';
    if (h.cdAttaque <= 0) {
      h.cdAttaque = (loin === 'mousquet' ? 3 : loin === 'fusil' ? 2.2 : loin === 'arbalete' ? 2 : archer ? 1.4 : 0.9) * Combat.cadence(h, archer);
      const deg = forceAttaque(h, archer);
      if (archer) { Combat.engager(h); tirerFleche(h, e, deg); }
      else { if (Combat.frapper(h, e, deg) === 'touche') Effets.ajouter('choc', (h.x + e.x) / 2, (h.y + e.y) / 2 - 0.3, {}); Son.jouer('epee', h.x, h.y); }
    }
    return false;
  },

  nager(h, t, dt) {
    h.anim = 'nage'; h.act = 'nage vers la rive';
    if (!t.but) { t.but = chercherCase(h.x, h.y, 12, marchable); if (t.but < 0) { mourir(h, 'noyé' + accordE(h) + ' au large'); return true; } }
    const bx = caseX(t.but) + 0.5, by = caseY(t.but) + 0.5;
    const d = dist(h.x, h.y, bx, by);
    const pas = 0.8 * dt;
    if (d < pas) { h.x = bx; h.y = by; return true; }
    h.x += (bx - h.x) / d * pas; h.y += (by - h.y) / d * pas; h.dir = bx > h.x ? 1 : -1;
    h.pv -= dt * 0.4;
    return false;
  },

  danser(h, t, dt) {
    const v = villageDe(h);
    const hj = heureJour();
    if (!v || v.fete <= 0 || (hj > 0.12 && hj < 0.7)) return true;
    const rayon = estEnfant(h) ? 1.5 : 2.2;
    t.ang += dt * 0.55;
    const tx = v.x + Math.cos(t.ang) * rayon, ty = v.y + 0.3 + Math.sin(t.ang) * rayon * 0.75;
    if (!t.arrive) {
      h.act = 'rejoint la fête';
      const c = caseDe(tx, ty);
      const r = c >= 0 && marchable(c) ? aller(h, caseX(c), caseY(c), false, tx, ty) : 'ok';
      if (r) t.arrive = true;
      return false;
    }
    h.ch = null; h.cibleFine = { x: tx, y: ty };
    h.anim = 'danse'; h.act = 'danse autour du feu';
    if (chance(dt * 0.3)) bulle(h, choisir(['🎵', '🎶', '😄', '❤️']), 1.2);
    return false;
  },

  garde(h, t, dt) {
    const v = villageDe(h);
    if (!v || !estNuit()) { h.garde = false; return true; }
    h.act = 'monte la garde, torche à la main'; h.torche = true;
    if (!t.but || h.ch === null && !h.cibleFine && t.t > (t.pause || 0)) {
      const a = alea() * Math.PI * 2;
      const i = caseDe(v.x + Math.cos(a) * v.rayon * 0.7, v.y + Math.sin(a) * v.rayon * 0.6);
      t.but = i >= 0 && marchable(i) ? i : caseDe(v.x, v.y + 2);
      t.pause = t.t + hasard(4, 8);
    }
    if (t.but >= 0) aller(h, caseX(t.but), caseY(t.but));
    return false;
  },

  entrainer(h, t, dt) {
    const v = villageDe(h);
    if (!v) return true;
    if (!t.ami) {
      let ami = null;
      for (const id of v.membres) { const u = G.habs.get(id); if (u && u !== h && u.metier === 'soldat' && !u.dedans && (!u.tache || u.tache.type === 'flaner')) { ami = u; break; } }
      if (!ami) { h.tache = chance(0.6) ? { type: 'sexercer', t: 0 } : { type: 'patrouiller', t: 0, phase: 'aller' }; return false; }
      t.ami = ami.id;
      const c = G.bats.get(v.caserne) || G.bats.get(v.centre);
      t.px = c ? c.porteX + 0.5 + hasard(-1.5, 1.5) : v.x + 2; t.py = c ? c.porteY + 1.2 : v.y + 2;
      ami.tache = { type: 'entrainer', t: 0, ami: h.id, passif: true, px: t.px + 0.75, py: t.py };
      ami.ch = null;
    }
    const a = G.habs.get(t.ami);
    if (!a || !a.tache || a.tache.ami !== h.id) return true;
    if (!t.arrive) {
      h.act = 'va à l\'entraînement';
      const c = caseDe(t.px, t.py);
      const r = c >= 0 && marchable(c) ? aller(h, caseX(c), caseY(c), false, t.px, t.py) : 'ok';
      if (r) t.arrive = true;
      return t.t > 25;
    }
    h.dir = a.x > h.x ? 1 : -1;
    h.anim = dist(h.x, h.y, a.x, a.y) < 1.1 ? 'combat' : 'idle'; h.act = 's\'entraîne au combat avec ' + a.prenom;
    if (h.anim === 'combat') Combat.entrainement(h, a, dt);
    if (h.anim === 'combat' && (h.animT % 0.9) < dt && chance(0.5)) Son.jouer('epee', h.x, h.y, 0.4);
    return t.t > 10;
  },

  // seul, devant un poteau : on apprend moins vite, mais on apprend
  sexercer(h, t, dt) {
    const v = villageDe(h); if (!v) return true;
    if (!t.place) { const c = G.bats.get(v.caserne) || G.bats.get(v.centre), i = c ? chercherCase(c.porteX + hasard(-2, 2), c.porteY + 1, 3, marchable) : -1; if (i < 0) return true; t.place = i; }
    if (!t.arrive) { h.act = 'va s\'exercer'; const r = aller(h, caseX(t.place), caseY(t.place)); if (r) { t.arrive = true; t.t = 0; } return t.t > 25; }
    const tir = Equipement.aDistance(h) || RACES[h.race].archer;
    h.anim = t.t % 3.4 < 2.5 ? (tir ? 'arc' : 'combat') : 'idle'; h.act = tir ? 's\'exerce au tir' : 's\'exerce contre un poteau';
    if (h.anim !== 'idle') Combat.entrainement(h, null, dt);
    return t.t > 11;
  },

  patrouiller(h, t, dt) {
    const v = villageDe(h);
    if (!v) return true;
    if (!t.but) {
      const a = alea() * Math.PI * 2;
      const i = chercherCase(v.x + Math.cos(a) * v.rayon, v.y + Math.sin(a) * v.rayon, 3, marchable);
      if (i < 0) return true;
      t.but = i;
    }
    h.act = 'patrouille aux frontières';
    const r = aller(h, caseX(t.but), caseY(t.but));
    if (r === 'echec') return true;
    if (r === 'ok') { h.anim = 'idle'; if (!t.p) t.p = t.t + 2; return t.t > t.p; }
    return false;
  },

  assaut(h, t, dt) {
    const o = h.ordre;
    if (!o) return true;
    ration(h, villageDe(h));
    const cible = G.vils.get(o.vil);
    if (!cible || cible.roy === royDe(h)?.id) { h.ordre = null; return true; }
    h.act = 'marche sur ' + cible.nom;
    // ennemi à portée ? (vérifierDanger s'en charge) ; sinon on avance vers la place
    const d = dist(h.x, h.y, cible.x, cible.y);
    if (d < 2.5) {
      h.anim = 'idle'; h.act = 'occupe la place de ' + cible.nom;
      return false;
    }
    if (!t.but || t.t > t.but) { t.but = t.t + 3; h.ch = null; }
    const r = aller(h, Math.floor(cible.x), Math.floor(cible.y + 2), true);
    if (r === 'echec') { h.ordre = null; return true; }
    return false;
  },

  migrer(h, t, dt) {
    const g = G.groupes.get(h.groupe);
    if (!g) { h.groupe = 0; return true; }
    h.act = g.colons ? 'emmène les colons vers une nouvelle terre' : 'cherche une terre où s\'installer';
    if (!g.but) {
      g.but = trouverSiteVillage(h.x, h.y, h.race, g.colons ? g.depuis : null);
      if (!g.but) { g.but = { x: Math.floor(h.x), y: Math.floor(h.y) }; }
    }
    const r = aller(h, g.but.x, g.but.y, true);
    if (r === 'echec') { g.echecs = (g.echecs || 0) + 1; g.but = g.echecs > 2 ? { x: Math.floor(h.x), y: Math.floor(h.y) } : null; return false; }
    if (r === 'ok') {
      // attendre un peu les retardataires
      const membres = g.membres.map(id => G.habs.get(id)).filter(Boolean);
      const tous = membres.every(u => dist(u.x, u.y, h.x, h.y) < 4 || estBebe(u));
      t.attente = (t.attente || 0) + dt;
      if (g.patience > G.temps) { h.anim = 'assis'; h.act = g.membres.length > 1 ? 'attend que tout le monde soit là' : 'attend, seul' + accordE(h) + ' au monde'; return false; }
      if (tous || t.attente > 6) { fonderDepuisGroupe(g, h); return true; }
      h.anim = 'idle';
    }
    return false;
  },

  suivre(h, t, dt) {
    const g = G.groupes && G.groupes.get(h.groupe);
    if (!g) { h.groupe = 0; return true; }
    const chef = G.habs.get(g.chef);
    if (!chef) { g.chef = h.id; return true; }
    h.act = 'suit ' + chef.prenom;
    const d = dist(h.x, h.y, chef.x, chef.y);
    if (d > 1.6) {
      if (!t.but || t.t > t.but) { t.but = t.t + 1.2; h.ch = null; }
      aller(h, Math.floor(chef.x), Math.floor(chef.y), true, chef.x + h.ox * 3, chef.y + h.oy * 3);
    } else { h.ch = null; h.cibleFine = null; h.anim = 'idle'; }
    return false;
  }
};

function libererPonton(t) {
  if (t.ponton) { const p = G.bats.get(t.ponton); if (p) p.occupe = 0; t.ponton = 0; }
  return true;
}
function feuProche(v) {
  let best = -1, bd = Infinity;
  for (const i of G.feux.keys()) {
    if (M.terr[i] !== v.id) continue;
    const d = dist2(caseX(i), caseY(i), v.x, v.y);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}

// --- Discussions, amours, familles ---
function finDiscussion(h, a) {
  // chaque conversation rapproche ou éloigne un peu
  const lien = 3.5 + Ame.entente(h, a) * 0.28;
  Ame.attacher(h, a, lien); Ame.attacher(a, h, lien);
  if (estEnfant(h) || estEnfant(a)) return '';
  const libres = !h.conjoint && !a.conjoint && h.race === a.race && h.sexe !== a.sexe && !estVieux(h) && !estVieux(a)
    && !(h.pere && (h.pere === a.pere)) && !(h.mere && h.mere === a.mere) && h.pere !== a.id && h.mere !== a.id && a.pere !== h.id && a.mere !== h.id
    && Math.abs(age(h) - age(a)) < RACES[h.race].adulte * 1.2;
  if (libres) {
    const gain = 0.45 * (aTrait(h, 'romantique') ? 1.6 : 1) * (aTrait(a, 'romantique') ? 1.4 : 1) * (aTrait(h, 'grincheux') ? 0.6 : 1) * clamp(1.05 + Ame.entente(h, a) / 45, 0.65, 1.5);
    for (const [x, y] of [[h, a], [a, h]]) {
      if (!x.amour || x.amour.id !== y.id) {
        const autre = x.amour && G.habs.get(x.amour.id);
        if (x.amour && autre && !autre.conjoint && x.amour.v >= 0.3) { x.amour.v -= 0.35; continue; }
        x.amour = { id: y.id, v: 0 };
      }
      x.amour.v += gain * hasard(0.6, 1.4);
    }
    if (h.amour && a.amour && h.amour.id === a.id && a.amour.id === h.id && h.amour.v >= 1 && a.amour.v >= 1) return 'demande';
    else if (h.amour && h.amour.id === a.id && h.amour.v > 0.5) { bulle(h, '❤️', 2); }
  }
  return '';
}

function marier(a, b) {
  a.conjoint = b.id; b.conjoint = a.id; a.amour = null; b.amour = null;
  const v = villageDe(a) || villageDe(b);
  const texte = `${nomComplet(a)} et ${nomComplet(b)} se sont mariés${v ? ' à ' + v.nom : ''}.`;
  noter(texte, { type: 'mariage', x: a.x, y: a.y, qui: [a.id, b.id] });
  ajouterBio(a, 'A épousé ' + nomComplet(b) + '.');
  ajouterBio(b, 'A épousé ' + nomComplet(a) + '.');
  bulle(a, '💍', 3); bulle(b, '💍', 3);
  Effets.ajouter('coeurs', (a.x + b.x) / 2, (a.y + b.y) / 2 - 0.5, { n: 10 });
  Son.jouer('mariage', a.x, a.y);
  a.humeur = Math.min(100, a.humeur + 20); b.humeur = Math.min(100, b.humeur + 20);
  for (const [x, y] of [[a, b], [b, a]]) { Ame.attacher(x, y, 45); Ame.souvenir(x, 'mariage', `J'ai épousé ${y.prenom}.`, 9, { qui: y.id }); Ame.emouvoir(x, 'amour', 12); Ame.verifierReve(x); }
  if (v) Scenes.prevoir('noces', { a: a.id, b: b.id, v: v.id });
  // la femme prend souvent le nom du mari chez les humains et les nains ; les Sylvains gardent le leur
  if ((a.race === 'humain' || a.race === 'nain') && chance(0.7)) { const f = a.sexe === 'f' ? a : b, m = a.sexe === 'f' ? b : a; f.nomJeuneFille = f.nom; f.nom = m.nom; }
  // emménager ensemble
  const ma = G.bats.get(a.maison), mb = G.bats.get(b.maison);
  if (ma && ma.habitants.length < capacite(ma) && (!mb || ma.habitants.length <= mb.habitants.length)) demenager(b, ma);
  else if (mb && mb.habitants.length < capacite(mb)) demenager(a, mb);
  else { quitterMaison(a); quitterMaison(b); }
  if (a.vil !== b.vil && b.vil && a.vil) { const va = G.vils.get(a.vil); if (va) rejoindreVillage(b, va); }
}

function demenager(h, b) {
  quitterMaison(h);
  h.maison = b.id; if (!b.habitants.includes(h.id)) b.habitants.push(h.id);
}
function quitterMaison(h) {
  const b = G.bats.get(h.maison);
  if (b) b.habitants = b.habitants.filter(id => id !== h.id);
  h.maison = 0;
}

function essayerEnfant(h) {
  if (!h.conjoint) return;
  const c = G.habs.get(h.conjoint);
  if (!c || c.dedans !== h.dedans || !h.dedans) return;
  const mere = h.sexe === 'f' ? h : c.sexe === 'f' ? c : null;
  const pere = h.sexe === 'h' ? h : c.sexe === 'h' ? c : null;
  if (!mere || !pere) return;
  const jour = Math.floor(G.temps / JOUR);
  if (mere.nuitRepro === jour) return;
  mere.nuitRepro = jour;
  const R = RACES[mere.race];
  const am = age(mere);
  if (am > R.vieux * 0.9 || am < R.adulte) return;
  const b = G.bats.get(mere.maison);
  const v = villageDe(mere);
  if (!b || (b.habitants.length >= capacite(b) && (!v || v.placesLibres <= 0))) return;
  const nbVivants = mere.enfants.filter(id => G.habs.has(id)).length;
  if (nbVivants >= (mere.race === 'orque' ? 7 : 5)) return;
  let p = 0.63 * R.fert * (0.6 + mere.humeur / 160);
  if (v && v.res.nourriture < v.membres.size * 1.2) p *= 0.35;
  if (benedictionEn(caseDe(mere.x, mere.y)) > 1) p *= 2.5;
  if (G.bonusFertilite && G.bonusFertilite > G.temps) p *= 2;
  p *= Esprit.desirEnfant(mere, pere);
  if (!chance(p)) return;
  naissance(mere, pere, b);
}

function naissance(mere, pere, maison) {
  const sexe = chance(0.5) ? 'h' : 'f';
  const nom = mere.race === 'sylvain' ? (chance(0.5) ? mere.nom : pere.nom) : pere.nom;
  const eviter = new Set([mere.prenom, pere.prenom]);
  for (const id of mere.enfants.concat(pere.enfants)) { const e = G.habs.get(id) || G.morts.get(id); if (e) eviter.add(e.prenom); }
  const vm = villageDe(mere);
  if (vm) for (const id of vm.membres) { const u = G.habs.get(id); if (u && u.nom === nom) eviter.add(u.prenom); }
  // parfois, l'enfant porte le prénom de quelqu'un qu'on a aimé et perdu
  let memoire = null;
  if (chance(0.35)) for (const id of [mere.mere, mere.pere, pere.mere, pere.pere, mere.ame.dernierDeuil, pere.ame.dernierDeuil, ...mere.enfants]) { const d = G.morts.get(id); if (d && d.sexe === sexe && d.race === mere.race && ![...(vm ? vm.membres : [])].some(k => { const u = G.habs.get(k); return u && u.prenom === d.prenom; })) { memoire = d; break; } }
  const bebe = creerHabitant(mere.race, sexe, 0, mere.x, mere.y, { nom, prenom: memoire ? memoire.prenom : '', pere: pere.id, mere: mere.id, parents: [mere, pere], eviter });
  if (memoire) {
    bebe.nomDe = memoire.id;
    bebe.nomLien = [mere.mere, mere.pere, pere.mere, pere.pere].includes(memoire.id) ? (sexe === 'f' ? 'sa grand-mère' : 'son grand-père') : mere.enfants.includes(memoire.id) || pere.enfants.includes(memoire.id) ? (sexe === 'f' ? 'sa sœur' : 'son frère') : (sexe === 'f' ? 'une amie qu\'on n\'oublie pas' : 'un ami qu\'on n\'oublie pas');
  }
  mere.enfants.push(bebe.id); pere.enfants.push(bebe.id);
  const v = villageDe(mere);
  if (v) rejoindreVillage(bebe, v);
  if (maison) { bebe.maison = maison.id; maison.habitants.push(bebe.id); bebe.dedans = mere.dedans; }
  ajouterBio(bebe, `Né${sexe === 'f' ? 'e' : ''}${v ? ' à ' + v.nom : ''}, enfant ${de_(mere.prenom)} et ${de_(pere.prenom)}.`);
  if (memoire) ajouterBio(bebe, `Porte le prénom ${de_(nomComplet(memoire))}, ${bebe.nomLien}.`);
  for (const p of [mere, pere]) { Ame.souvenir(p, 'enfant', `${bebe.prenom} est né${accordE(bebe)}. ${choisir(['Je n\'ai pas dormi. Je n\'avais pas envie.', 'J\'ai compté ses doigts. Trois fois.', 'Il pesait moins qu\'un pain.', 'J\'ai eu peur de lui faire mal en respirant.']).replace(/^Il/, bebe.sexe === 'f' ? 'Elle' : 'Il')}`, 9, { qui: bebe.id }); Ame.emouvoir(p, 'amour', 10); }
  Ame.dire(mere, memoire ? `${bebe.prenom}. Comme ${bebe.nomLien}.` : choisir([`Bonjour, ${bebe.prenom}.`, `${bebe.sexe === 'f' ? 'Une fille' : 'Un garçon'} ! ${bebe.prenom} !`, `On t'attendait, ${bebe.prenom}.`]));
  if (v && (memoire || G.favoris.has(mere.id) || chance(0.6))) Scenes.prevoir('bebes', { id: bebe.id, v: v.id });
  ajouterBio(mere, `A donné naissance à ${bebe.prenom}.`);
  ajouterBio(pere, `Est devenu père ${de_(bebe.prenom)}.`);
  G.stats.naissances++;
  if (v) v.naissances = (v.naissances || 0) + 1;
  const fav = G.favoris.has(mere.id) || G.favoris.has(pere.id);
  noter(`Naissance ${de_(bebe.prenom)} ${bebe.nom}${v ? ' à ' + v.nom : ''}.`, { type: 'naissance', x: mere.x, y: mere.y, qui: [bebe.id, mere.id, pere.id], imp: fav ? 1 : 0 });
  Son.jouer('naissance', mere.x, mere.y);
  return bebe;
}

function adopter(h) {
  // un orphelin rejoint une famille du village
  const v = villageDe(h);
  if (!v) return;
  for (const id of v.membres) {
    const u = G.habs.get(id);
    if (u && u.sexe === 'f' && u.conjoint && estAdulte(u) && !estVieux(u) && u !== h) {
      h.mere = u.id; u.enfants.push(h.id);
      const p = G.habs.get(u.conjoint);
      if (p) { h.pere = p.id; p.enfants.push(h.id); }
      if (u.maison) { const b = G.bats.get(u.maison); if (b) demenager(h, b); }
      ajouterBio(h, `A été recueilli${accordE(h)} par ${nomComplet(u)}.`);
      return;
    }
  }
}

// --- Danger et combats ---
function verifierDanger(h) {
  if (estBebe(h)) return;
  const t = h.tache;
  if (t && (t.type === 'combattre' || t.type === 'nager')) return;
  const roy = royDe(h);
  let menace = null, md = Infinity;
  const rayon = h.metier === 'soldat' ? 7 : 5;
  if (t && t.type === 'exil') return;
  if (h.captif && h.captif.etat === 'fuite') return;
  const auSable = t && (t.type === 'areneCombat' || t.type === 'areneGradin'); // le bruit de la foule tient les bêtes à distance : seuls des morts ou un ennemi arrêtent un duel
  Spatial.autour(h.x, h.y, rayon, u => {
    if (u === h || u.mort || u.dedans) return;
    let hostile = false;
    if (u.race) {
      const ru = royDe(u);
      hostile = roy && ru && ru !== roy && enGuerre(roy, ru) && !estEnfant(u);
      if (u.captif) return;
      if (!hostile && u.enrage && u.enrage > G.temps) hostile = true;
    } else if (u.esp === 'zombie') hostile = Zombies.debout(u);
    else if (u.esp && !auSable) {
      const e = ESPECES_ANI[u.esp];
      hostile = e.predateur && (u.cible === h.id || (u.etat === 'chasse' && G.habs.has(u.cible) && dist2(u.x, u.y, h.x, h.y) < 9));
      if (hostile && u.esp === 'ours' && h.metier !== 'soldat' && !h.heros) { h._ours = true; }
    }
    if (hostile) { const d = dist2(u.x, u.y, h.x, h.y); if (d < md) { md = d; menace = u; } }
  });
  if (h.enrage && h.enrage > G.temps && !menace) {
    Spatial.autour(h.x, h.y, 5, u => { if (u !== h && u.race && !u.dedans && !estBebe(u)) { menace = u; return false; } });
  }
  if (!menace) return;
  Esprit.alerter(h, menace); // ceux qui ont promis de veiller sur lui accourent
  const combat = Combat.ose(h, menace);
  if (combat) {
    if (t && t.type === 'combattre' && t.cible === menace.id) return;
    finTache(h);
    h.tache = { type: 'combattre', t: 0, cible: menace.id };
    if (chance(0.5)) bulle(h, choisir(['⚔️', '😠', '❗']), 1.2);
  } else {
    if (t && t.type === 'fuir') return;
    if (h.porte && h.porte.res !== 'eau') { h.porte = null; }
    finTache(h);
    const b = G.bats.get(h.maison);
    const v = villageDe(h);
    const cache = b && b.prog >= 1 && v && dist(h.x, h.y, b.porteX, b.porteY) < 12 && (!menace.race || chance(0.85)) ? b.id : 0;
    h.tache = { type: 'fuir', t: 0, dx: menace.x, dy: menace.y, cache };
    bulle(h, '😱', 1.2);
  }
}

function forceAttaque(h, tir) {
  let f = RACES[h.race].force * hasard(0.7, 1.3) * Equipement.force(h) * Combat.degats(h, tir);
  if (h.metier === 'soldat') f *= 1.25;
  if (h.heros) f *= 1.3;
  if (aTrait(h, 'bagarreur')) f *= 1.2;
  if (aTrait(h, 'pacifique')) f *= 0.7;
  if (estEnfant(h)) f *= 0.3;
  const v = villageDe(h);
  if (h.metier === 'soldat' && Savoirs.sait(v, 'tactique')) f *= 1.1;
  // on se bat mieux chez soi
  const ic = caseDe(h.x, h.y);
  if (v && ic >= 0 && M.terr[ic]) { const vt = G.vils.get(M.terr[ic]); if (vt && vt.roy === v.roy) f *= 1.3; }
  return f;
}

function blesser(cible, deg, auteur) {
  if (!cible || cible.mort) return;
  if (cible.race) {
    if (cible.heros) deg *= 0.6;
    deg *= 1 - Equipement.protection(cible, auteur);
    cible.pv -= deg;
    cible.touche = 0.25;
    if (auteur && cible.pv > 0) Combat.blessure(cible, deg);
    if (cible.pv <= 0 && Captifs.peut(auteur, cible, auteur && dist2(auteur.x, auteur.y, cible.x, cible.y) > 6)) { Captifs.prendre(auteur, cible); return; } // il se rend
    if (cible.pv <= 0) {
      const cause = auteur ? (auteur.race ? 'au combat, de la main ' + de_(nomComplet(auteur)) : 'dévoré' + accordE(cible) + ' par ' + (auteur.esp === 'zombie' ? (Zombies.nomDe(auteur) ? `${Zombies.nomDe(auteur)}, revenu${accordE(auteur.qui)} d'entre les morts` : 'un mort-vivant') : (ESPECES_ANI[auteur.esp].art || 'un ') + ESPECES_ANI[auteur.esp].nom.toLowerCase())) : 'de ses blessures';
      if (auteur && auteur.race) { Combat.victoire(auteur, cible); auteur.tues++; if (auteur.tues === 5) devenirVeteran(auteur); }
      mourir(cible, cause, auteur);
    } else if (auteur && cible.tache && cible.tache.type !== 'combattre' && cible.tache.type !== 'fuir') verifierDanger(cible);
  } else blesserAnimal(cible, deg, auteur);
}

function devenirVeteran(h) {
  h.titre = h.titre || (h.sexe === 'f' ? 'la Vaillante' : 'le Vaillant');
  ajouterBio(h, 'Est devenu' + accordE(h) + ' une légende des champs de bataille.');
  noter(`${h.prenom} ${h.nom}, dit${accordE(h)} « ${h.titre} », est craint${accordE(h)} de tous ses ennemis.`, { type: 'exploit', x: h.x, y: h.y, qui: [h.id], imp: 1 });
}

function tirerFleche(h, cible, deg) {
  const l = Equipement.aDistance(h);
  if (h.metier === 'soldat' && (l === 'mousquet' || l === 'fusil')) { // un coup de feu : du bruit et de la fumée
    G.projectiles.push({ balle: 1, x: h.x + h.dir * 0.4, y: h.y - 0.42, x0: h.x + h.dir * 0.4, y0: h.y - 0.42, cible: cible.id, deg: deg * (l === 'fusil' ? 1.7 : 1.9), auteur: h.id, t: 0, d: Math.max(0.08, dist(h.x, h.y, cible.x, cible.y) / 26) });
    Effets.ajouter('fumee', h.x + h.dir * 0.5, h.y - 0.4, { n: 4 }); Effets.ajouter('etincelles', h.x + h.dir * 0.45, h.y - 0.42, { n: 4 }); Son.jouer('mousquet', h.x, h.y); return;
  }
  G.projectiles.push({ x: h.x + h.dir * 0.2, y: h.y - 0.35, x0: h.x + h.dir * 0.2, y0: h.y - 0.35, cible: cible.id, deg, auteur: h.id, t: 0, d: Math.max(0.25, dist(h.x, h.y, cible.x, cible.y) / 9) });
  Son.jouer('arc', h.x, h.y);
}
function majProjectiles(dt) {
  for (let k = G.projectiles.length - 1; k >= 0; k--) {
    const p = G.projectiles[k];
    p.t += dt;
    if (p.sol) { // pierre, boulet ou grand pieu, lancé vers un endroit
      const f = Math.min(1, p.t / p.d), h = p.sol === 'pierre' ? 3.2 : p.sol === 'boulet' ? 0.7 : 0.4;
      p.px = p.x; p.py = p.y; p.x = lerp(p.x0, p.tx, f); p.y = lerp(p.y0, p.ty, f) - Math.sin(f * Math.PI) * h;
      if (f >= 1) { G.projectiles.splice(k, 1); Defenses.impact(p); }
      continue;
    }
    const c = G.habs.get(p.cible) || G.anis.get(p.cible);
    if (c) { p.tx = c.x; p.ty = c.y - 0.3; }
    if (p.tx === undefined) { G.projectiles.splice(k, 1); continue; }
    const f = Math.min(1, p.t / p.d);
    p.px = p.x; p.py = p.y;
    p.x = lerp(p.x0, p.tx, f); p.y = lerp(p.y0, p.ty, f) - (p.balle ? 0 : Math.sin(f * Math.PI) * 0.6);
    if (f >= 1) {
      G.projectiles.splice(k, 1);
      const tireur = G.habs.get(p.auteur);
      if (c && !c.mort && c.phase !== 'corps' && !(c.captif && tireur)) { if (tireur) Combat.frapper(tireur, c, p.deg, { tir: true, balle: p.balle }); else if (chance(0.85)) blesser(c, p.deg, null); }
    }
  }
}

// --- La mort ---
function mourir(h, cause, tueur) {
  if (h.mort) return;
  h.mort = true;
  G.habs.delete(h.id);
  G.stats.morts++;
  const v = villageDe(h);
  const a = Math.floor(age(h));
  // fiche du défunt
  G.morts.set(h.id, {
    id: h.id, prenom: h.prenom, nom: h.nom, race: h.race, sexe: h.sexe, naissance: h.naissance, deces: G.temps, cause,
    pere: h.pere, mere: h.mere, conjoint: h.conjoint, enfants: h.enfants.slice(), titre: h.titre, app: h.app, vilNom: v ? v.nom : h.captif ? h.captif.orig.nomVil : '',
    bio: h.bio, traits: h.traits, metier: h.metier, heros: h.heros, ame: Ame.trace(h), nomDe: h.nomDe || 0, eq: h.eq || null, cbt: h.cbt || null, gloire: h.gloire || null, tues: h.tues || 0, tueur: tueur && tueur.race ? tueur.id : 0
  });
  if (G.morts.size > 1400) eclaircirMorts();
  ajouterBio(G.morts.get(h.id), `Mort${accordE(h)} ${cause}, à ${ans(a)}.`);
  // famille
  const c = G.habs.get(h.conjoint);
  if (c) { c.conjoint = 0; c.veuf = h.id; c.deuil = JOUR * 1.2; c.deuilDe = h.id; ajouterBio(c, `A perdu ${h.sexe === 'f' ? 'son épouse' : 'son époux'}, ${h.prenom}.`); bulle(c, '😢', 3); }
  for (const id of h.enfants) { const e = G.habs.get(id); if (e && !estBebe(e)) { e.deuil = JOUR * 0.8; e.deuilDe = h.id; ajouterBio(e, `A perdu ${h.sexe === 'f' ? 'sa mère' : 'son père'}, ${h.prenom}.`); } }
  for (const id of [h.pere, h.mere]) { const p = G.habs.get(id); if (p) { p.deuil = JOUR; p.deuilDe = h.id; ajouterBio(p, `A perdu ${h.sexe === 'f' ? 'sa fille' : 'son fils'}, ${h.prenom}.`); } }
  Esprit.mort(h, G.morts.get(h.id));
  peine(h, cause, tueur, a);
  Equipement.heriter(h, tueur);
  if (tueur && tueur.race) { const ra = royDe(h), rb = royDe(tueur); if (ra && rb && ra !== rb && ra.pertes) { ra.pertes[rb.id] = (ra.pertes[rb.id] || 0) + 4; rb.pertes[ra.id] = (rb.pertes[ra.id] || 0) + 1; if (enGuerre(ra, rb)) compter(rb, ra, 'tues'); } } // chaque mort rapproche de la paix
  quitterMaison(h);
  if (h.groupe && G.groupes) { const g = G.groupes.get(h.groupe); if (g) { g.membres = g.membres.filter(id => id !== h.id); if (g.chef === h.id) g.chef = g.membres.find(id => { const u = G.habs.get(id); return u && estAdulte(u); }) || 0; if (!g.chef) G.groupes.delete(g.id); } }
  // tombe… sauf pour ceux qui vont se relever
  const fav = G.favoris.has(h.id), revient = Zombies.releve(h, cause, tueur);
  if (v) {
    const p = !revient && placeTombe(v);
    if (p) { creerTombe(p.x, p.y, h, v); if (a >= 1) Scenes.prevoir('deuils', { id: h.id, v: v.id }); }
    quitterVillage(h);
  } else if (!revient && h.captif && G.vils.has(h.captif.vil)) { const vc = G.vils.get(h.captif.vil), p = placeTombe(vc); if (p) creerTombe(p.x, p.y, h, vc); } // enterré avec les autres, malgré tout
  else if (!revient && M.alt[caseDe(h.x, h.y)] >= 0) creerTombe(h.x, h.y, h, null);
  const roy = v ? G.roys.get(v.roy) : null;
  const souverain = roy && roy.souverain === h.id;
  const imp = souverain || fav || h.heros ? 1 : 0;
  const titre = souverain ? (RACES[h.race].titre[h.sexe === 'f' ? 1 : 0] + ' ') : '';
  noter(`${titre}${nomComplet(h)}${h.titre ? ' « ' + h.titre + ' »' : ''} est mort${accordE(h)} ${cause}, à ${ans(a)}${v ? ' (' + v.nom + ')' : ''}.`, { type: 'mort', x: h.x, y: h.y, qui: [h.id], imp });
  if (fav) Son.jouer('deuil', h.x, h.y);
  if (v && v.chef === h.id) v.chef = 0;
  if (souverain) succession(roy, h);
  if (G.anis) for (const an of G.anis.values()) if (an.cible === h.id) an.cible = 0;
  Effets.ajouter('ame', h.x, h.y - 0.4, {});
}

// Ce que la mort de quelqu'un fait à ceux qui restent
function peine(h, cause, tueur, a) {
  const mort = G.morts.get(h.id);
  if (tueur && tueur.esp && villageDe(h)) Recits.courir(tueur.esp === 'zombie' ? 'zombie' : 'loup', mort, null, null, 3);
  const famille = new Set([h.conjoint, h.pere, h.mere, ...h.enfants]);
  const v = villageDe(h);
  const proches = [...famille].map(id => G.habs.get(id)).filter(u => u && !estBebe(u));
  if (v) for (const id of v.membres) { const u = G.habs.get(id); if (u && u.ame && !famille.has(id) && u.ame.liens[h.id] && Math.abs(u.ame.liens[h.id].a) >= 45) proches.push(u); }
  for (const u of proches) {
    if (!u.ame) continue;
    const s = Ame.sentiment(u, h), fam = famille.has(u.id);
    if (!fam && s <= -45) { Ame.souvenir(u, 'deuil', `${h.prenom} est mort${accordE(h)}. On ne s'était pas réconciliés.`, -5, { qui: h.id }); ajouterBio(u, `N'a jamais pu se réconcilier avec ${nomComplet(h)}.`); continue; }
    const qui = Ame.quiEst(u, mort);
    u.ame.dernierDeuil = h.id;
    if (!fam) { u.deuil = Math.max(u.deuil, JOUR * 0.6); u.deuilDe = h.id; ajouterBio(u, `A perdu ${h.sexe === 'f' ? 'son amie' : 'son ami'}, ${h.prenom}.`); }
    Ame.souvenir(u, 'deuil', `J'ai perdu ${fam ? qui : h.sexe === 'f' ? 'mon amie' : 'mon ami'}, ${h.prenom}.`, -9, { qui: h.id });
    Ame.emouvoir(u, 'tristesse', 15);
    // vu mourir : ce qui échappe
    if (!u.dedans && dist2(u.x, u.y, h.x, h.y) < 60) Ame.dire(u, choisir([`${h.prenom} ? ${h.prenom} !`, `Non. Non, non, non.`, `${h.prenom}, réveille-toi.`]), { ton: 'crie' });
    // reprendre son rêve, ou vouloir justice
    const r = h.ame && h.ame.reve;
    if (tueur && tueur.race && estAdulte(u) && !aTrait(u, 'pacifique') && !aTrait(u, 'sage') && chance(0.4) && u.ame.reve && !u.ame.reve.etat) { u.ame.reve = { type: 'venger', an: annee(), etat: 0, n: 0, cible: tueur.id, nom: h.prenom }; ajouterBio(u, `S'est juré de venger ${h.prenom}.`); }
    else if (r && !r.etat && r.type !== 'venger' && estEnfant(u) === false && h.enfants.includes(u.id) && chance(0.3) && ['sommet', 'bout', 'foret', 'etoiles', 'musique', 'maison'].includes(r.type)) { u.ame.reve = { type: r.type, an: annee(), etat: 0, n: 0, her: h.prenom, lieu: r.lieu }; ajouterBio(u, `A repris le rêve ${de_(h.prenom)} : ${REVES[r.type].il}.`); }
  }
  // un adieu soufflé à quelqu'un, quand la vieillesse vient doucement
  if (cause === 'de vieillesse') { const q = proches.find(u => dist2(u.x, u.y, h.x, h.y) < 120); if (q) { const mots = choisir(['Je suis un peu fatigué' + accordE(h) + '. C\'est tout.', 'C\'était bien. Toi, surtout.', 'N\'oublie pas de nourrir les poules.', 'Regarde comme il fait beau.', 'Raconte-leur.', h.ame.reve && !h.ame.reve.etat ? `Fais-le pour moi. ${premiereMaj(Ame.texteReve(h, 'il'))}.` : 'J\'ai fait tout ce que je voulais.']); mort.derniers = mots; mort.derniersA = q.prenom; Ame.souvenir(q, 'deuil', `Les derniers mots ${de_(h.prenom)} : « ${mots} »`, -8, { qui: h.id }); } }
}

function eclaircirMorts() {
  const garder = new Set(G.favoris);
  for (const h of G.habs.values()) { garder.add(h.pere); garder.add(h.mere); garder.add(h.conjoint); garder.add(h.veuf); for (const e of h.enfants) garder.add(e); }
  for (const r of G.roys.values()) for (const s of r.souverains || []) garder.add(s.id);
  let trop = G.morts.size - 1000;
  for (const id of [...G.morts.keys()]) { if (trop <= 0) break; if (!garder.has(id)) { G.morts.delete(id); trop--; } }
}

function placeTombe(v) {
  if (!v.cimetiere) {
    // un coin calme au bord du village
    let best = null, bs = -Infinity;
    for (let k = 0; k < 40; k++) {
      const a = alea() * Math.PI * 2, r = v.rayon * hasard(0.6, 0.95);
      const x = Math.floor(v.x + Math.cos(a) * r), y = Math.floor(v.y + Math.sin(a) * r);
      if (!dans(x, y)) continue;
      let ok = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = caseDe(x + dx, y + dy); if (i >= 0 && marchable(i) && !M.occ[i] && !M.champ[i]) ok++; }
      const s = ok - M.usure[idx(x, y)] * 5 + alea();
      if (s > bs) { bs = s; best = { x: x + 0.5, y: y + 0.5 }; }
    }
    v.cimetiere = best || { x: v.x + 3, y: v.y + 3 };
    v.nbTombes = 0;
  }
  const n = v.nbTombes++;
  // en rangées de cinq
  const col = n % 5, rang = Math.floor(n / 5);
  const x = v.cimetiere.x - 1.2 + col * 0.6 + (rang % 2) * 0.3, y = v.cimetiere.y - 0.6 + (rang % 6) * 0.55;
  return { x, y };
}
