'use strict';
// ===== Ici-Bas · la nature : arbres, rochers, buissons, champs, poissons, feu, météo =====

const ESPECES_ARBRE = {
  chene: { nom: 'Chêne', bois: 5 },
  bouleau: { nom: 'Bouleau', bois: 4 },
  sapin: { nom: 'Sapin', bois: 4 },
  palmier: { nom: 'Palmier', bois: 3 },
  pommier: { nom: 'Pommier', bois: 3, fruits: true }
};

function especePour(i) {
  const a = M.alt[i], h = M.hum[i];
  if (a < 0.065 && h > 0.25 && chance(0.6)) return 'palmier';
  if (a > 0.36) return chance(0.85) ? 'sapin' : 'bouleau';
  if (chance(0.06)) return 'pommier';
  if (h > 0.68) return chance(0.45) ? 'bouleau' : 'chene';
  if (h < 0.3) return chance(0.5) ? 'sapin' : 'chene';
  return chance(0.18) ? 'bouleau' : 'chene';
}

function caseLibre(i) { return !M.occ[i] && !M.bloc[i] && !M.champ[i] && !M.murVil[i]; }

function creerArbre(i, esp, taille) {
  if (M.occ[i]) return null;
  const a = {
    id: nouvelId(), type: 'arbre', esp: esp || especePour(i), i,
    x: caseX(i) + 0.5 + hasard(-0.18, 0.18), y: caseY(i) + 0.62 + hasard(-0.12, 0.12),
    v: hasardEntier(0, 2), taille: taille === undefined ? hasard(0.6, 1) : taille,
    coupe: 0, feu: 0, brule: false, secousse: 0, fruits: 0, chute: 0
  };
  G.objets.set(a.id, a); M.occ[i] = a.id;
  return a;
}
function creerRocher(i, nature, q) {
  if (M.occ[i]) return null;
  const r = {
    id: nouvelId(), type: 'rocher', nature: nature || 'pierre', i,
    x: caseX(i) + 0.5 + hasard(-0.15, 0.15), y: caseY(i) + 0.6 + hasard(-0.1, 0.1),
    v: hasardEntier(0, 2), q: q || hasardEntier(18, 36), secousse: 0
  };
  r.qMax = r.q;
  G.objets.set(r.id, r); M.occ[i] = r.id;
  return r;
}
function creerBuisson(i) {
  if (M.occ[i]) return null;
  const b = { id: nouvelId(), type: 'buisson', i, x: caseX(i) + 0.5 + hasard(-0.2, 0.2), y: caseY(i) + 0.6, v: hasardEntier(0, 2), baies: hasardEntier(2, 4), secousse: 0 };
  G.objets.set(b.id, b); M.occ[i] = b.id;
  return b;
}
function creerTombe(x, y, h, vil) {
  const i = caseDe(x, y);
  const t = {
    id: nouvelId(), type: 'tombe', i: -1, x, y, nom: h.prenom + ' ' + h.nom, an: annee(), naissance: annee() - Math.floor(ageAns(h.naissance)),
    race: h.race, vil: vil ? vil.id : 0, hab: h.id, v: hasardEntier(0, 2), fleurs: 0
  };
  G.objets.set(t.id, t);
  return t;
}
function retirerObjet(o) {
  if (!o) return;
  G.objets.delete(o.id);
  if (o.i >= 0 && M.occ[o.i] === o.id) M.occ[o.i] = 0;
  o.retire = true;
}
const objetSur = i => { const id = M.occ[i]; return id ? (G.objets.get(id) || G.bats.get(id)) : null; };

function peuplerNature(graine) {
  const bf = creerBruit(graine + 404), bb = creerBruit(graine + 505);
  for (let i = 0; i < M.N; i++) {
    const t = M.type[i];
    if (t < TY.SABLE || t > TY.MONT) continue;
    const x = caseX(i), y = caseY(i);
    const foret = bf.fbm(x / 14, y / 14, 4) + (M.hum[i] - 0.5) * 0.5;
    if (t === TY.MONT || t === TY.COLLINE) {
      const pr = t === TY.MONT ? 0.16 : 0.05;
      if (chance(pr)) {
        const n = t === TY.MONT ? choisirPondere([['pierre', 60], ['fer', 30], ['or', 7]]) : choisirPondere([['pierre', 85], ['fer', 15]]);
        creerRocher(i, n);
        continue;
      }
    }
    if (t === TY.SABLE) { if (M.alt[i] < 0.06 && chance(0.04)) creerArbre(i, 'palmier', hasard(0.5, 1)); continue; }
    if (foret > 0.17 && chance(0.42 + foret)) { creerArbre(i, null, hasard(0.35, 1)); continue; }
    if (foret > -0.05 && chance(0.035)) { creerArbre(i, null, hasard(0.3, 1)); continue; }
    if (t === TY.HERBE && foret > -0.1 && bb(x / 6, y / 6) > 0.25 && chance(0.18)) { creerBuisson(i); continue; }
    if (t === TY.HERBE && chance(0.006)) creerRocher(i, 'pierre', hasardEntier(6, 12));
  }
}

// Le terrain a changé de nature sous une case (pouvoir divin)
function terrainAChangeSous(i, avant, t) {
  const o = objetSur(i);
  if (t <= TY.EAU || t === TY.NEIGE) {
    if (o && o.type && o.type !== 'bat' && G.objets.has(o.id)) retirerObjet(o);
    else if (o && G.bats.has(o.id)) detruireBatiment(o, t <= TY.EAU ? 'englouti par les eaux' : 'enseveli sous la neige');
    G.feux.delete(i);
  }
}

// --- Mise à jour ---
let _curseurNature = 0;
function majNature(dt) {
  const s = indexSaison();
  const pluie = G.meteo.pluie;
  // arbres, buissons : on en traite une tranche à chaque pas
  const objs = G._listeObjets || (G._listeObjets = []);
  if (G.pas % 20 === 0) { objs.length = 0; for (const o of G.objets.values()) objs.push(o); }
  const n = Math.ceil(objs.length / 40);
  const dtt = dt * 40;
  for (let k = 0; k < n && objs.length; k++) {
    _curseurNature = (_curseurNature + 1) % objs.length;
    const o = objs[_curseurNature];
    if (!o || o.retire) continue;
    if (o.type === 'arbre') majArbre(o, dtt, s, pluie);
    else if (o.type === 'buisson') {
      if (s <= 2 && o.baies < 5 && chance(dtt / (JOUR * (s === 2 ? 0.5 : 0.25)) * (1 + pluie))) o.baies++;
      if (s === 3 && o.baies > 0 && chance(dtt / JOUR)) o.baies--;
    } else if (o.type === 'tombe') {
      if (s <= 1 && o.fleurs < 3 && chance(dtt / (AN * 1.5))) o.fleurs++;
    }
  }
  // arbres qui tombent
  if (G._chutes && G._chutes.size) for (const o of G._chutes) { o.chute += dt; if (o.chute > 1.2) { retirerObjet(o); G._chutes.delete(o); } }
  // champs et poissons, par tranches de cases
  const tranche = Math.ceil(M.N / 30), dtc = dt * 30;
  const debut = (G.pas % 30) * tranche;
  for (let i = debut; i < Math.min(M.N, debut + tranche); i++) {
    if (M.champ[i]) {
      const e = M.champEtat[i];
      if (e >= 0 && e < 1) {
        if (s <= 1) M.champEtat[i] = Math.min(1, e + dtc / (JOUR * 1.3) * (1 + pluie * 0.8) * benedictionEn(i));
        else if (s === 2) M.champEtat[i] = Math.min(1, e + dtc / (JOUR * 3));
        else if (s === 3 && chance(dtc / (JOUR * 0.6))) M.champEtat[i] = -1; // gel
      }
      if (!G.vils.has(M.champ[i])) { M.champ[i] = 0; M.champEtat[i] = 0; }
    } else if (M.alt[i] < 0 && M.alt[i] > -0.45 && M.poisson[i] < 1) M.poisson[i] = Math.min(1, M.poisson[i] + dtc * 0.004);
    if (M.usure[i] > 0) M.usure[i] = Math.max(0, M.usure[i] - dtc * 0.0009);
    if (M.brule[i] > 0) M.brule[i] = Math.max(0, M.brule[i] - dtc * (0.004 + pluie * 0.01));
  }
  majFeux(dt);
  majMeteo(dt);
  // bénédictions qui s'éteignent
  for (let k = G.benedictions.length - 1; k >= 0; k--) {
    const b = G.benedictions[k]; b.t -= dt;
    if (b.t <= 0) G.benedictions.splice(k, 1);
  }
}

function benedictionEn(i) {
  if (!G.benedictions.length) return 1;
  const x = caseX(i) + 0.5, y = caseY(i) + 0.5;
  for (const b of G.benedictions) if (dist2(x, y, b.x, b.y) < b.r * b.r) return 2.2;
  return 1;
}

function majArbre(a, dt, s, pluie) {
  if (a.brule) { // tronc calciné : il finit par tomber
    if (a.feu <= 0 && chance(dt / (AN * 0.8))) retirerObjet(a);
    return;
  }
  if (a.taille < 1 && s <= 2) a.taille = Math.min(1, a.taille + dt / (AN * 2.2) * (1 + pluie) * benedictionEn(a.i));
  if (a.esp === 'pommier') {
    if (s === 1 && a.taille > 0.7 && a.fruits < 4 && chance(dt / (JOUR * 0.4))) a.fruits++;
    if (s === 3) a.fruits = 0;
  }
  // semis naturels au printemps
  if (s === 0 && a.taille > 0.8 && chance(dt / (AN * 2.5))) {
    if (G.objets.size < M.N * 0.28) {
      const j = caseAuHasardAutour(a.x, a.y, 2.6, c => (M.type[c] === TY.HERBE || M.type[c] === TY.COLLINE) && caseLibre(c) && !M.terr[c] && M.usure[c] < 0.2 && M.hum[c] > 0.2, 6);
      if (j >= 0) creerArbre(j, a.esp === 'pommier' ? especePour(j) : (chance(0.8) ? a.esp : null), 0.08);
    }
  }
}

// --- Feu ---
function allumerFeu(i, force = 1) {
  if (i < 0 || M.alt[i] < 0) return;
  const f = G.feux.get(i);
  if (f) { f.t = Math.max(f.t, 4 * force); return; }
  const o = objetSur(i);
  let combustible = 1.6;
  if (o && o.type === 'arbre' && !o.brule) combustible = 9;
  else if (o && G.bats.has(o.id)) combustible = 14;
  else if (M.type[i] === TY.SABLE || M.type[i] >= TY.MONT) combustible = 0.6;
  G.feux.set(i, { t: combustible * force, max: combustible * force });
}
function majFeux(dt) {
  if (!G.feux.size) return;
  const pluie = G.meteo.pluie;
  const nouveaux = [];
  for (const [i, f] of G.feux) {
    f.t -= dt * (1 + pluie * 6);
    const o = objetSur(i);
    if (o && o.type === 'arbre' && !o.brule && f.max - f.t > 3) { o.brule = true; o.fruits = 0; }
    if (o && G.bats.has(o.id)) { o.pv -= dt * 6; o.enFeu = 1; if (o.pv <= 0) detruireBatiment(o, 'détruit par les flammes'); }
    if (o && o.type === 'buisson') retirerObjet(o);
    M.brule[i] = Math.min(1, M.brule[i] + dt * 0.5);
    if (M.champ[i] && M.champEtat[i] >= 0) M.champEtat[i] = -1;
    if (f.t <= 0) { G.feux.delete(i); continue; }
    // propagation
    if (chance(dt * 0.9 * (1 - pluie))) {
      const x = caseX(i) + hasardEntier(-1, 1), y = caseY(i) + hasardEntier(-1, 1);
      if (dans(x, y)) {
        const j = idx(x, y);
        if (!G.feux.has(j) && M.alt[j] >= 0 && M.brule[j] < 0.7) {
          const oj = objetSur(j);
          let p = 0.12 * (1.2 - M.hum[j]);
          if (oj && oj.type === 'arbre' && !oj.brule) p = 0.75;
          else if (oj && G.bats.has(oj.id)) p = 0.5;
          else if (M.champ[j]) p = 0.5;
          if (indexSaison() === 1) p *= 1.3;
          if (chance(p)) nouveaux.push(j);
        }
      }
    }
  }
  for (const j of nouveaux) allumerFeu(j, 1);
}

// --- Météo ---
function majMeteo(dt) {
  const m = G.meteo;
  m.prochainChangement -= dt;
  if (m.prochainChangement <= 0) {
    if (m.pluieVoulue > 0) { m.pluieVoulue = 0; m.prochainChangement = JOUR * hasard(1, 2.5); }
    else if (chance(indexSaison() === 1 ? 0.25 : 0.45)) { m.pluieVoulue = hasard(0.4, 1); m.prochainChangement = JOUR * hasard(0.3, 0.8); }
    else m.prochainChangement = JOUR * hasard(0.6, 1.5);
  }
  m.pluie += (m.pluieVoulue - m.pluie) * Math.min(1, dt * 0.25);
  if (m.pluie < 0.01 && m.pluieVoulue === 0) m.pluie = 0;
  m.vent = 0.3 + 0.25 * Math.sin(G.temps * 0.013) + m.pluie * 0.4;
}
