'use strict';
// ===== Ici-Bas · les animaux =====

const ESPECES_ANI = {
  mouton: { nom: 'Mouton', art: 'un ', pv: 10, vit: 0.8, gibier: true, viande: 5, vie: [9, 14], fert: 0.9, max: 0.018, troupeau: true, peur: 0 },
  cerf: { nom: 'Cerf', art: 'un ', pv: 14, vit: 1.7, gibier: true, viande: 7, vie: [10, 16], fert: 0.7, max: 0.012, peur: 4.5, foret: true },
  lapin: { nom: 'Lapin', art: 'un ', pv: 4, vit: 1.9, gibier: true, viande: 2, vie: [4, 7], fert: 1.6, max: 0.02, peur: 3 },
  loup: { nom: 'Loup', art: 'un ', pv: 22, vit: 1.75, predateur: true, deg: 3.5, vie: [10, 14], fert: 0.45, max: 0.004, meute: true },
  ours: { nom: 'Ours', art: 'un ', pv: 55, vit: 1.25, predateur: true, deg: 9, vie: [20, 30], fert: 0.25, max: 0.002, foret: true },
  poule: { nom: 'Poule', art: 'une ', pv: 3, vit: 0.7, vie: [5, 8], fert: 0, max: 1, domestique: true, viande: 1 }
};

function creerAnimal(esp, x, y, ageA) {
  const E = ESPECES_ANI[esp];
  const a = {
    id: nouvelId(), esp, x, y, px: x, py: y, dir: chance(0.5) ? 1 : -1, naissance: G.temps - (ageA === undefined ? hasard(1, E.vie[0] * 0.6) : ageA) * AN,
    esperance: hasard(E.vie[0], E.vie[1]), pv: E.pv, faim: hasard(0, 0.4), etat: 'repos', t: hasard(0, 3), but: null, cible: 0, pasAnim: alea() * 10,
    maison: 0, sexe: chance(0.5) ? 'h' : 'f', prochainDanger: alea(), touche: 0
  };
  G.anis.set(a.id, a);
  return a;
}

function blesserAnimal(a, deg, auteur) {
  a.pv -= deg; a.touche = 0.25;
  if (a.esp === 'zombie') { // un mort ne fuit pas : il se tourne vers celui qui l'a frappé
    if (a.pv <= 0) Zombies.abattre(a, auteur);
    else if (auteur && auteur.race && Zombies.debout(a) && a.phase !== 'leve') { a.cible = auteur.id; a.phase = 'chasse'; }
    return;
  }
  if (a.pv <= 0) {
    a.mort = true;
    G.anis.delete(a.id);
    perdreCompagnon(a);
    const E = ESPECES_ANI[a.esp];
    Effets.ajouter('poussiere', a.x, a.y, { n: 5, r: 0.2 });
    if (auteur && auteur.race && auteur.tache && E.viande) {
      if (auteur.tache.type === 'chasser') { auteur.tache.carcasse = { x: a.x, y: a.y, viande: E.viande }; auteur.tache.phase = 'depecer'; }
      else if (E.predateur) { auteur.tues++; Combat.victoire(auteur, a); if (a.esp === 'ours') { ajouterBio(auteur, 'A terrassé un ours.'); Recits.courir('ours', auteur, null, null, 4); noter(`${nomComplet(auteur)} a terrassé un ours !`, { type: 'exploit', x: a.x, y: a.y, qui: [auteur.id] }); } }
    }
    for (const b of G.anis.values()) if (b.cible === a.id) { b.cible = 0; if (b.etat === 'chasse') { b.etat = 'mange'; b.t = 0; b.x2 = a.x; b.y2 = a.y; } }
  } else if (!ESPECES_ANI[a.esp].predateur && auteur) { a.etat = 'fuite'; a.fuyant = { x: auteur.x, y: auteur.y }; a.t = 0; a.but = null; }
  else if (auteur && ESPECES_ANI[a.esp].predateur) { a.cible = auteur.id; a.etat = 'chasse'; }
}

function perdreCompagnon(a) {
  const m = a.maitre && G.habs.get(a.maitre);
  if (!m || !m.ame || m.ame.compagnon !== a.id) return;
  m.ame.compagnon = 0; m.deuil = Math.max(m.deuil, JOUR * 0.4);
  ajouterBio(m, `A perdu ${a.nom}, sa vieille compagnie à quatre pattes.`);
  Ame.souvenir(m, 'bete', `${a.nom} ne s'est pas réveillé. On dit que ce n'est qu'une bête. On dit n'importe quoi.`, -7);
}

function majAnimaux(dt) {
  const compte = G._compteAni || (G._compteAni = {});
  if (G.pas % 40 === 0) {
    for (const k in compte) compte[k] = 0;
    for (const a of G.anis.values()) compte[a.esp] = (compte[a.esp] || 0) + 1;
  }
  for (const a of G.anis.values()) {
    a.px = a.x; a.py = a.y;
    if (a.tenu) continue;
    try { majAnimal(a, dt, compte); } catch (e) { erreurSim('animal', e); a.etat = 'repos'; a.but = null; a.cible = 0; }
  }
}

function terreLibreAni(i) { return i >= 0 && M.type[i] >= TY.SABLE && M.type[i] <= TY.MONT && !M.bloc[i]; }

function majAnimal(a, dt, compte) {
  const E = ESPECES_ANI[a.esp];
  a.t += dt;
  a.marche = false;
  if (a.touche > 0) a.touche -= dt;
  const ageA = ageAns(a.naissance);
  if ((G.pas + a.id) % 240 === 0) {
    if (ageA > a.esperance && chance(0.4)) { a.mort = true; G.anis.delete(a.id); perdreCompagnon(a); return; }
    // naissances (printemps et été)
    const terre = Math.max(1, M.N * 0.35);
    if (E.fert && indexSaison() <= 1 && ageA > 1.5 && a.sexe === 'f' && (compte[a.esp] || 0) < terre * E.max && chance(0.35 * E.fert)) {
      const p = creerAnimal(a.esp, a.x + hasard(-0.3, 0.3), a.y + hasard(-0.2, 0.2), 0);
      p.suit = a.id;
    }
  }
  if (E.predateur) a.faim = Math.min(1, a.faim + dt / (JOUR * 2.2));
  // case sous les pattes
  const ic = caseDe(a.x, a.y);
  if (!terreLibreAni(ic)) {
    const j = chercherCase(a.x, a.y, 6, terreLibreAni);
    if (j < 0) { a.mort = true; G.anis.delete(a.id); return; }
    const bx = caseX(j) + 0.5, by = caseY(j) + 0.5, d = dist(a.x, a.y, bx, by);
    a.x += (bx - a.x) / d * Math.min(d, dt * 0.8); a.y += (by - a.y) / d * Math.min(d, dt * 0.8);
    a.nage = true; a.pv -= dt * 0.5; if (a.pv <= 0) { a.mort = true; G.anis.delete(a.id); }
    return;
  }
  a.nage = false;
  if (E.zombie) { Zombies.maj(a, dt); return; }
  // une bête apprivoisée suit son maître
  if (a.maitre && majCompagnon(a, dt)) return;

  // les poules restent près de leur maison
  if (E.domestique) {
    const b = G.bats.get(a.maison);
    if (!b) { if ((G.pas + a.id) % 60 === 0 && chance(0.2)) { a.mort = true; G.anis.delete(a.id); } }
    if (a.etat === 'repos' && a.t > a.attente) {
      const cx = b ? b.x + b.w / 2 : a.x, cy = b ? b.y + b.h + 0.6 : a.y;
      const i = caseAuHasardAutour(cx, cy, 2.2, terreLibreAni, 8);
      if (i >= 0) { a.but = { x: caseX(i) + hasard(0.2, 0.8), y: caseY(i) + hasard(0.3, 0.9) }; a.etat = 'marche'; }
      a.t = 0; a.attente = hasard(1, 4);
    }
    if (a.etat === 'repos') a.anim = (a.t % 1.2) < 0.5 ? 'picore' : '';
    bougerVersBut(a, dt, E.vit);
    return;
  }

  // danger (proies)
  a.prochainDanger -= dt;
  if (a.prochainDanger <= 0 && !E.predateur && !(a.calme > G.temps)) {
    a.prochainDanger = 0.6;
    let menace = null;
    Spatial.autour(a.x, a.y, 5, u => {
      if (u === a || u.dedans) return;
      if (u.esp && ESPECES_ANI[u.esp].predateur) { menace = u; return false; }
      if (u.race && E.peur && dist2(u.x, u.y, a.x, a.y) < E.peur * E.peur && !estEnfant(u)) { menace = u; return false; }
    });
    if (menace) { a.etat = 'fuite'; a.fuyant = { x: menace.x, y: menace.y }; a.t = 0; a.but = null; }
  }

  if (a.etat === 'fuite') {
    if (!a.but) {
      const dx = a.x - a.fuyant.x, dy = a.y - a.fuyant.y, d = Math.hypot(dx, dy) || 1;
      const i = chercherCase(a.x + dx / d * 5, a.y + dy / d * 5, 3, terreLibreAni);
      a.but = i >= 0 ? { x: caseX(i) + 0.5, y: caseY(i) + 0.5 } : null;
      if (!a.but) { a.etat = 'repos'; return; }
    }
    if (bougerVersBut(a, dt, E.vit * 1.35) || a.t > 4) { a.etat = 'repos'; a.t = 0; a.but = null; }
    return;
  }

  // la foule d'une arène fait fuir les bêtes
  if (Arenes.actifs.length && (G.pas + a.id) % 20 === 0) for (const c of Arenes.actifs) { const b = G.bats.get(c.arene); if (b && dist2(a.x, a.y, b.x + 2.5, b.y + 2) < 42) { a.etat = 'fuite'; a.fuyant = { x: b.x + 2.5, y: b.y + 2 }; a.t = 0; a.but = null; a.cible = 0; return; } }
  if (E.predateur) {
    if (a.etat === 'mange') { a.anim = 'mange'; if (a.t > 5) { a.faim = 0; a.etat = 'repos'; a.t = 0; } return; }
    if (a.etat === 'chasse') {
      const c = G.anis.get(a.cible) || G.habs.get(a.cible);
      if (!c || c.dedans || c.mort || a.t > 18 || dist2(c.x, c.y, a.x, a.y) > 200) { a.etat = 'repos'; a.cible = 0; a.t = 0; return; }
      const d = dist(a.x, a.y, c.x, c.y);
      if (d < 0.6) {
        a.anim = 'attaque'; a.dir = c.x > a.x ? 1 : -1;
        a.cd = (a.cd || 0) - dt;
        if (a.cd <= 0) {
          a.cd = 1.1;
          if (c.race) Combat.subir(c, a, E.deg * hasard(0.7, 1.3), 0.95);
          else { blesserAnimal(c, E.deg * 1.5, a); if (c.mort) { a.etat = 'mange'; a.t = 0; } }
          Son.jouer(a.esp === 'ours' ? 'grogne' : 'grogne', a.x, a.y, 0.5);
        }
      } else { a.but = { x: c.x, y: c.y }; bougerVersBut(a, dt, E.vit * 1.1); }
      return;
    }
    if (a.faim > 0.6 && (G.pas + a.id) % 15 === 0) {
      // chercher une proie
      let proie = null, best = 100;
      Spatial.autour(a.x, a.y, 9, u => {
        if (u === a || u.dedans || u.mort) return;
        let ok = false;
        if (u.esp) ok = !u.maitre && !a.maitre && (ESPECES_ANI[u.esp].gibier || u.esp === 'poule') && (!M.terr[caseDe(u.x, u.y)] || a.faim > 0.97);
        else if (u.race) ok = a.esp === 'loup' && estNuit() && !M.terr[caseDe(u.x, u.y)] && a.faim > 0.99 && !estEnfant(u);
        if (!ok) return;
        const d = dist2(u.x, u.y, a.x, a.y);
        if (d < best) { best = d; proie = u; }
      });
      if (proie) { a.cible = proie.id; a.etat = 'chasse'; a.t = 0; return; }
    }
  }

  // errer, brouter
  if (a.suit) {
    const m = G.anis.get(a.suit);
    if (!m || ageA > 1.2) a.suit = 0;
    else if (dist2(a.x, a.y, m.x, m.y) > 1.2) { a.but = { x: m.x + hasard(-0.4, 0.4), y: m.y + hasard(-0.3, 0.3) }; bougerVersBut(a, dt, E.vit * 1.1); return; }
  }
  if (a.etat === 'repos') {
    a.anim = E.gibier && (a.t % 3) < 1.6 ? 'broute' : '';
    if (a.t > (a.attente || 2)) {
      let cx = a.x, cy = a.y, r = 3.5;
      // les animaux sauvages évitent les villages
      if (M.terr[caseDe(a.x, a.y)]) {
        const v = G.vils.get(M.terr[caseDe(a.x, a.y)]);
        if (v) { const dx = a.x - v.x, dy = a.y - v.y, d = Math.hypot(dx, dy) || 1; cx = a.x + dx / d * 3; cy = a.y + dy / d * 3; }
      }
      if (E.foret && chance(0.5)) {
        const o = chercherObjet(a.x, a.y, 6, o => o.type === 'arbre');
        if (o) { cx = o.x; cy = o.y + 0.5; r = 1.5; }
      }
      const i = caseAuHasardAutour(cx, cy, r, j => terreLibreAni(j) && (!M.terr[j] || chance(E.predateur ? 0.02 : 0.1)), 10);
      if (i >= 0) { a.but = { x: caseX(i) + hasard(0.2, 0.8), y: caseY(i) + hasard(0.2, 0.8) }; a.etat = 'marche'; }
      a.t = 0; a.attente = hasard(1.5, 5);
    }
    return;
  }
  if (a.etat === 'marche') {
    if (bougerVersBut(a, dt, E.vit * (E.predateur ? 0.6 : 0.55)) || a.t > 6) { a.etat = 'repos'; a.t = 0; a.but = null; }
  }
}

function bougerVersBut(a, dt, v) {
  if (!a.but) return true;
  const d = dist(a.x, a.y, a.but.x, a.but.y);
  const pas = v * dt;
  if (d <= pas) { a.x = a.but.x; a.y = a.but.y; return true; }
  const nx = a.x + (a.but.x - a.x) / d * pas, ny = a.y + (a.but.y - a.y) / d * pas;
  const c = caseDe(nx, ny);
  if (!terreLibreAni(c) || (M.mur[c] && ESPECES_ANI[a.esp].predateur && !a.maitre)) { a.but = null; return true; } // une porte arrête les loups
  a.x = nx; a.y = ny;
  if (Math.abs(a.but.x - a.x) > 0.02) a.dir = a.but.x > a.x ? 1 : -1;
  a.pasAnim += pas * 8; a.marche = true; a.anim = '';
  return false;
}

function peuplerAnimaux() {
  const especes = [['mouton', 0.006], ['cerf', 0.005], ['lapin', 0.006], ['loup', 0.001], ['ours', 0.0004]];
  let terre = 0; for (let i = 0; i < M.N; i++) if (M.type[i] >= TY.SABLE && M.type[i] <= TY.MONT) terre++;
  for (const [esp, densite] of especes) {
    const n = Math.round(terre * densite);
    const E = ESPECES_ANI[esp];
    for (let k = 0; k < n; k++) {
      const i = caseAuHasardAutour(M.W / 2, M.H / 2, M.W, j => M.type[j] === TY.HERBE || (M.type[j] === TY.COLLINE && esp !== 'mouton'), 60);
      if (i < 0) continue;
      const groupe = E.troupeau ? hasardEntier(2, 4) : E.meute ? hasardEntier(2, 3) : 1;
      for (let g = 0; g < groupe; g++) creerAnimal(esp, caseX(i) + hasard(0, 1), caseY(i) + hasard(0, 1));
    }
  }
}
