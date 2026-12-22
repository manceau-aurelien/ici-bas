'use strict';
// ===== Ici-Bas · les morts qui marchent : hordes, morsures, incubation, retour =====
// Un zombie est un être de G.anis (esp: 'zombie'). a.qui = ce qu'il était ({ id, prenom, nom, race, sexe, app, metier… }), a.phase = où il en est.
// Un habitant mordu porte h.infecte = { t (secondes restantes), d (durée totale), an, etat: '' | 'avoue' | 'cache' }.

ESPECES_ANI.zombie = { nom: 'Zombie', art: 'un ', pv: 24, vit: 0.62, zombie: true, predateur: true, deg: 3.5, vie: [9999, 9999], fert: 0, max: 0, viande: 0 };

const Zombies = (() => {
  const G_ = (u, m, f) => u.sexe === 'f' ? f : m, E = accordE;
  const liste = () => { if (G._zPas !== G.pas) { G._zPas = G.pas; G._z = []; for (const a of G.anis.values()) if (a.esp === 'zombie' && !a.mort) G._z.push(a); } return G._z; };
  const debout = a => a.phase !== 'corps' && a.phase !== 'sort' && !a.mort;
  const nombre = () => { let n = 0; for (const a of liste()) if (debout(a)) n++; return n; };
  const nomDe = a => a.qui && a.qui.prenom ? a.qui.prenom + ' ' + a.qui.nom : '';
  const pres = (x, y, r) => { for (const a of liste()) if (debout(a) && dist2(a.x, a.y, x, y) < r * r) return a; return null; };
  function plusProche(x, y, r) { let b = null, m = r * r; for (const a of liste()) { if (!debout(a)) continue; const d = dist2(a.x, a.y, x, y); if (d < m) { m = d; b = a; } } return b; }

  // --- faire venir les morts ---
  function creer(x, y, qui, o = {}) {
    const a = creerAnimal('zombie', x, y, 0);
    const race = qui ? qui.race : choisir(['humain', 'humain', 'sylvain', 'nain', 'orque']), sexe = qui ? qui.sexe : chance(0.5) ? 'f' : 'h';
    const app = qui ? qui.app : apparence(race, sexe, null);
    // la peau verdit, les habits passent
    const vert = choisir(['#8ea37c', '#97a78c', '#84977f', '#a3a98a']);
    a.qui = { id: qui ? qui.id : 0, prenom: qui ? qui.prenom : '', nom: qui ? qui.nom : '', race, sexe, metier: qui && ['soldat', 'pretre', 'forgeron'].includes(qui.metier) ? qui.metier : 'aucun', eq: qui && qui.metier === 'soldat' ? qui.eq || null : null,
      naissance: qui ? qui.naissance : G.temps - RACES[race].adulte * 1.6 * AN, vil: qui ? qui.vil || 0 : 0,
      app: Object.assign({}, app, { peau: melangeCoul(app.peau, vert, 0.72), cheveux: melangeCoul(app.cheveux, '#4a4a40', 0.45), habit: melangeCoul(app.habit, '#77705c', 0.45), bas: melangeCoul(app.bas, '#524b3e', 0.45) }) };
    const enfant = qui && (G.temps - qui.naissance) / AN < RACES[race].adulte, c = qui && qui.cbt;
    // un bon combattant fait un mort plus dangereux
    a.pvMax = a.pv = ESPECES_ANI.zombie.pv * (RACES[race].pv / 32) * (enfant ? 0.55 : 1) * (c ? 1 + c.endurance * 0.004 : 1) * hasard(0.9, 1.1);
    a.deg = ESPECES_ANI.zombie.deg * (RACES[race].force / 4.2) * (enfant ? 0.5 : 1) * (c ? 1 + c.melee * 0.004 : 1);
    a.allure = hasard(0.82, 1.18) * (enfant ? 1.15 : 1);
    a.phase = o.phase || 'sort'; a.t = 0; a.attente = o.attente || hasard(1.4, 2.4); a.animT = alea() * 5; a.cible = 0; a.cd = 0; a.calme = 0; a.an = annee();
    G._zPas = -1;
    return a;
  }
  function invoquer(x, y, n) {
    let k = 0;
    for (let i = 0; i < n; i++) {
      const j = n === 1 ? caseDe(x, y) : caseAuHasardAutour(x, y, 0.7 + Math.sqrt(n) * 0.75, marchable, 12);
      if (j < 0 || !marchable(j)) continue;
      const a = creer(n === 1 ? x : caseX(j) + hasard(0.2, 0.8), n === 1 ? y : caseY(j) + hasard(0.2, 0.8));
      a.attente = hasard(1.2, 1.8 + Math.min(3, n * 0.18)); k++;
      Effets.ajouter('terre', a.x, a.y, { n: 6 }); Effets.ajouter('poussiere', a.x, a.y, { n: 4, r: 0.3 });
    }
    return k;
  }

  // --- la morsure ---
  function infecter(h, a) {
    if (h.infecte || h.immunise || h.mort) return;
    const v = villageDe(h);
    const d = JOUR * hasard(1.3, 2.7) * (aTrait(h, 'robuste') ? 1.3 : aTrait(h, 'fragile') ? 0.7 : 1) * (h.heros ? 1.5 : 1) * (Savoirs.sait(v, 'medecine') ? 1.4 : 1);
    h.infecte = { t: d, d, an: annee(), etat: '', par: a && nomDe(a) };
    ajouterBio(h, `A été mordu${E(h)} par ${a && nomDe(a) ? 'ce qui restait ' + de_(nomDe(a)) : 'un mort-vivant'}.`);
    Ame.souvenir(h, 'morsure', 'J\'ai regardé mon bras. Les dents avaient laissé un dessin bien rond.', -9);
    Effets.ajouter('mot', h.x, h.y - 0.85, { c: 'mordu' + E(h) + ' !', coul: '#ff8a7a' }); Effets.ajouter('sang', h.x, h.y - 0.4, { n: 6 }); Son.jouer('morsure', h.x, h.y);
    if (G.favoris.has(h.id) || h.heros) noter(`${nomComplet(h)} a été mordu${E(h)}.`, { type: 'catastrophe', x: h.x, y: h.y, qui: [h.id], imp: 1 });
  }
  function guerir(h) {
    if (!h.infecte) return false;
    h.infecte = null; h.malade = 0;
    ajouterBio(h, 'La morsure s\'est refermée, comme si elle n\'avait jamais existé.');
    Ame.souvenir(h, 'miracle', 'Je sentais le froid monter. Et puis une lumière, et plus rien. Juste mon bras, tout neuf.', 10);
    return true;
  }
  // chaque pas de simulation, pour quelqu'un qui a été mordu
  function incuber(h, dt) {
    const i = h.infecte; i.t -= dt;
    const f = 1 - i.t / i.d;
    if (f > 0.38) h.malade = Math.max(h.malade || 0, 2); // la fièvre : les autres voient qu'il est malade, sans toujours savoir de quoi
    if (f > 0.38 && !i.etat && !estBebe(h)) avouerOuCacher(h, i);
    if (f > 0.74 && i.etat === 'avoue' && !i.parti && !h.dedans && !estEnfant(h) && (!h.tache || !['combattre', 'fuir', 'nager'].includes(h.tache.type))) partir(h, i);
    if (f > 0.38 && !h.dedans && chance(dt * 0.12)) bulle(h, choisir(['🤒', '🥶', '🩸']), 1.6);
    if (i.t > 0) return false;
    // l'heure est venue
    const v = villageDe(h);
    if (Savoirs.sait(v, 'medecine') && chance(aTrait(h, 'robuste') ? 0.5 : 0.3)) {
      h.infecte = null; h.malade = 0; h.immunise = 1;
      ajouterBio(h, 'A survécu à la morsure. Personne ne sait pourquoi.'); noter(`${nomComplet(h)} a survécu à la morsure d'un mort ! Les soins ${v ? de_(v.nom) : ''} y sont pour quelque chose.`, { type: 'exploit', x: h.x, y: h.y, qui: [h.id], imp: 1 });
      Ame.souvenir(h, 'miracle', 'La fièvre est tombée ce matin. J\'ai demandé de la soupe. Tout le monde a pleuré.', 10); Ame.dire(h, 'J\'ai… faim. De soupe ! DE SOUPE !', { ton: 'crie' });
      return false;
    }
    mourir(h, 'emporté' + E(h) + ' par une morsure', null);
    return true;
  }
  // le dire, ou le cacher : c'est son caractère qui décide
  function avouerOuCacher(h, i) {
    const T = t => aTrait(h, t), petits = h.enfants.some(id => { const u = G.habs.get(id); return u && estEnfant(u); });
    const s = (T('genereux') ? 22 : 0) + (T('sage') ? 22 : 0) + (T('courageux') ? 16 : 0) + (T('pieux') ? 8 : 0) + (petits ? 14 : 0) + (estEnfant(h) ? 10 : 0) - (T('peureux') ? 30 : 0) - (T('ambitieux') ? 16 : 0) - (T('solitaire') ? 10 : 0) + hasard(-24, 24);
    i.etat = s > 0 || !h.vil ? 'avoue' : 'cache';
    if (i.etat === 'avoue') {
      ajouterBio(h, 'A montré sa morsure aux autres.');
      Ame.dire(h, choisir(estEnfant(h) ? ['Maman… ça gratte. Ça fait froid.', 'Le monsieur vert m\'a mordu' + E(h) + '.'] : ['Regardez. Il m\'a mordu' + E(h) + '. Éloignez les petits.', 'Je ne vais pas vous mentir. Regardez mon bras.', 'Il me reste une journée. Peut-être deux.']));
      Ame.geste(h, 'pointe', 2); Ame.emouvoir(h, 'tristesse', 8);
      if (h.ame && !estEnfant(h)) Recits.courir('mordu', h, null, null, 3);
      for (const id of [h.conjoint, h.pere, h.mere, ...h.enfants]) { const u = G.habs.get(id); if (u && u.ame && !estBebe(u)) { Ame.souvenir(u, 'morsure', `${h.prenom} m'a montré son bras. On n'a rien dit. On s'est tenus.`, -8, { qui: h.id }); Ame.emouvoir(u, 'tristesse', 8); } }
      aVoir(h.x, h.y, [h.id], `${h.prenom} montre sa morsure aux siens.`, 5);
    } else {
      ajouterBio(h, 'A caché sa morsure sous sa manche.'); Ame.emouvoir(h, 'peur', 8);
      Ame.dire(h, choisir(['Ce n\'est rien. Une ronce.', 'J\'ai froid, c\'est tout.', 'Ne me regarde pas comme ça. Je vais bien.']), { ton: 'murmure' });
    }
  }
  // partir avant de devenir un danger pour les siens
  function partir(h, i) {
    i.parti = 1; const v = villageDe(h); if (!v) return;
    const a = Math.atan2(h.y - v.y, h.x - v.x) + hasard(-0.5, 0.5), r = v.rayon + 9;
    const j = chercherCase(v.x + Math.cos(a) * r, v.y + Math.sin(a) * r, 7, k => marchable(k) && M.terr[k] !== v.id && M.ile[k] === M.ile[caseDe(h.x, h.y)]);
    if (j < 0) return;
    finTache(h); h.ordre = null; h.tache = { type: 'exil', t: 0, but: j };
    const c = G.habs.get(h.conjoint), e = h.enfants.map(id => G.habs.get(id)).find(u => u && !estBebe(u));
    Ame.dire(h, c ? `${c.prenom}. Ne me suis pas.` : e ? `${e.prenom}, tu fermes bien la porte, ce soir.` : 'Je m\'en vais. Barrez la porte derrière moi.');
    ajouterBio(h, `A quitté ${v.nom} avant de se transformer, pour protéger les siens.`);
    for (const u of [c, e]) if (u && u.ame) Ame.souvenir(u, 'morsure', `${h.prenom} est parti${E(h)} vers les arbres. ${G_(h, 'Il', 'Elle')} ne s'est retourné${E(h)} qu'une fois.`, -9, { qui: h.id });
    noter(`${nomComplet(h)}, mordu${E(h)}, quitte ${v.nom} avant de se transformer.`, { type: 'catastrophe', x: h.x, y: h.y, qui: [h.id], imp: 1 });
    aVoir(h.x, h.y, [h.id], `${h.prenom} s'en va, pour protéger les siens.`, 7);
  }

  // --- celui-là se relèvera-t-il ? (appelé quand quelqu'un meurt ; renvoie true s'il n'y a pas de tombe à creuser) ---
  function releve(h, cause, tueur) {
    if (!(h.infecte || (tueur && tueur.esp === 'zombie'))) return false;
    if (/météore|noyé|foudroy/.test(cause) || estEnfant(h)) return false; // les enfants ne reviennent pas : ils reposent en paix
    const i = caseDe(h.x, h.y); if (i < 0 || M.alt[i] < 0) return false;
    const b = h.dedans && G.bats.get(h.dedans);
    const a = creer(h.x, h.y, h, { phase: 'corps', attente: h.infecte && !tueur ? hasard(3, 5) : hasard(7, 13) });
    a.dir = h.dir; if (b) { a.x = a.px = b.porteX + 0.5; a.y = a.py = b.porteY + 0.45; a.chez = b.id; }
    return true;
  }
  function seLever(a) {
    a.phase = 'leve'; a.t = 0;
    Son.jouer('zombie', a.x, a.y); Effets.ajouter('poussiere', a.x, a.y, { n: 6, r: 0.3 });
    const n = nomDe(a), b = a.chez && G.bats.get(a.chez);
    if (b) { // il s'est transformé chez lui : ceux qui dormaient là sortent en courant
      for (const h of G.habs.values()) if (h.dedans === b.id) { finTache(h); sortir(h); h.tache = { type: 'fuir', t: 0, dx: a.x, dy: a.y - 1, cache: 0 }; Ame.emouvoir(h, 'peur', 8); if (n) Ame.dire(h, `C'est pas ${a.qui.prenom}. C'EST PLUS ${a.qui.prenom.toUpperCase()} !`, { ton: 'crie' }); }
      a.chez = 0;
    }
    if (!n) return;
    const m = G.morts.get(a.qui.id); if (m) { m.zombie = 1; ajouterBio(m, 'S\'est relevé' + E(m) + ', mais ce n\'était plus ' + G_(m, 'lui', 'elle') + '.'); }
    G.stats.releves = (G.stats.releves || 0) + 1;
    noter(`${n} s'est relevé${E(a.qui)} d'entre les morts.`, { type: 'catastrophe', x: a.x, y: a.y, qui: [a.qui.id], imp: G.favoris.has(a.qui.id) || nombre() < 4 ? 1 : 0 });
    Spatial.autour(a.x, a.y, 7, u => { if (u.race && u.ame && !u.dedans && !estBebe(u) && [u.conjoint, u.veuf, u.pere, u.mere, ...u.enfants].includes(a.qui.id)) { Ame.dire(u, `${a.qui.prenom} ? C'est toi ?`, { ton: 'murmure' }); Ame.emouvoir(u, 'surprise', 5); } });
    aVoir(a.x, a.y, [], `${a.qui.prenom} se relève. Mais ce n'est plus ${G_(a.qui, 'lui', 'elle')}.`, 7);
  }

  // --- et pour de bon cette fois ---
  function abattre(a, auteur, lumiere) {
    a.mort = true; G.anis.delete(a.id); G._zPas = -1;
    Effets.ajouter('poussiere', a.x, a.y, { n: 8, r: 0.3 }); Effets.ajouter('ame', a.x, a.y - 0.4, {});
    G.stats.zombies = (G.stats.zombies || 0) + 1;
    const h = auteur && auteur.race ? auteur : null, n = nomDe(a), q = a.qui;
    if (h) Combat.victoire(h, a);
    // ceux qui se battaient à ses côtés apprennent aussi
    Spatial.autour(a.x, a.y, 5, u => { if (u.race && u !== h && !u.mort && u.tache && u.tache.type === 'combattre' && u.tache.cible === a.id) Combat.epaule(u); });
    if (!n) return;
    // son corps rentre enfin chez lui
    const m = G.morts.get(q.id), v = G.vils.get(q.vil), fiche = m || Object.assign({ enfants: [] }, q);
    const p = v && placeTombe(v);
    if (p) creerTombe(p.x, p.y, fiche, v); else if (M.alt[caseDe(a.x, a.y)] >= 0) creerTombe(a.x, a.y, fiche, null);
    if (m) { m.zombie = 0; ajouterBio(m, h ? `Repose enfin : ${nomComplet(h)} a mis fin à son errance.` : lumiere ? 'Repose enfin : une lumière a mis fin à son errance.' : 'Repose enfin.'); }
    if (!h) return;
    const lien = h.conjoint === q.id || h.veuf === q.id ? G_(q, 'son mari', 'sa femme') : h.pere === q.id ? 'son père' : h.mere === q.id ? 'sa mère' : h.enfants.includes(q.id) ? G_(q, 'son fils', 'sa fille') : '';
    if (lien) {
      ajouterBio(h, `A dû abattre ${lien}, ${q.prenom}, revenu${E(q)} d'entre les morts.`);
      Ame.souvenir(h, 'deuil', `${q.prenom} avait encore ses yeux. J'ai frappé quand même. Je lui ai demandé pardon à chaque coup.`, -10, { qui: q.id });
      h.deuil = Math.max(h.deuil, JOUR * 1.4); h.deuilDe = q.id; Ame.emouvoir(h, 'tristesse', 14); Ame.dire(h, choisir([`Dors, maintenant. Dors, ${q.prenom}.`, 'Pardon. Pardon. Pardon.']));
      noter(`${nomComplet(h)} a dû abattre ${lien}, ${q.prenom}, revenu${E(q)} d'entre les morts.`, { type: 'mort', x: a.x, y: a.y, qui: [h.id, q.id], imp: 1 });
      aVoir(a.x, a.y, [h.id], `${h.prenom} a dû abattre ${lien}.`, 8);
    } else noter(`${nomComplet(h)} a rendu ${nomDe(a)} au repos.`, { type: 'exploit', x: a.x, y: a.y, qui: [h.id, q.id] });
  }

  // --- comment ils marchent ---
  const allure = (a, chasse) => ESPECES_ANI.zombie.vit * a.allure * (chasse ? 1.75 : 1) * (estNuit() ? 1.28 : 1) * (indexSaison() === 3 ? 0.82 : 1); // le froid les ralentit, la nuit les réveille
  function avancer(a, tx, ty, v, dt) { // tout droit si la voie est libre, sinon par un vrai chemin
    const d = dist(a.x, a.y, tx, ty);
    if (d < 2.4 || !a.ch) {
      const pas = Math.min(d, v * dt), nx = a.x + (tx - a.x) / (d || 1) * pas, ny = a.y + (ty - a.y) / (d || 1) * pas, c = caseDe(nx, ny), ici = caseDe(a.x, a.y);
      if (c === ici || (c >= 0 && marchable(c) && !(M.mur[c] && Defenses.fermee(a, c)))) { a.x = nx; a.y = ny; a.ch = d < 2.4 ? null : a.ch; pied(a, tx, pas); if (d > 6 && (a.tCh || 0) < G.temps) demander(a, tx, ty); return; }
      if (c >= 0 && M.mur[c] && Defenses.fermee(a, c)) { cogner(a, c); return; }
      if (!a.ch && (a.tCh || 0) < G.temps) demander(a, tx, ty);
      if (!a.ch) return;
    }
    const ch = a.ch;
    if (ch.etat === 'attente') return;
    if (ch.etat === 'echec' || ch.i >= ch.pts.length) { a.ch = null; if (ch.etat === 'echec') a.bloque = (a.bloque || 0) + 1; return; }
    const c = ch.pts[ch.i];
    if (!marchable(c)) { a.ch = null; return; }
    if (M.mur[c] && Defenses.fermee(a, c)) { cogner(a, c); return; }
    const px = caseX(c) + 0.5 + ((a.id % 7) - 3) * 0.07, py = caseY(c) + 0.5 + ((a.id % 5) - 2) * 0.07, e = dist(a.x, a.y, px, py), pas = v * dt / Math.max(0.7, coutCase(c) * 0.8);
    if (e <= pas) { a.x = px; a.y = py; ch.i++; } else { a.x += (px - a.x) / e * pas; a.y += (py - a.y) / e * pas; }
    pied(a, px, pas); a.bloque = 0;
    if ((a.tCh || 0) < G.temps && dist2(ch.tx, ch.ty, tx, ty) > 4) demander(a, tx, ty);
  }
  function pied(a, tx, pas) { if (Math.abs(tx - a.x) > 0.03) a.dir = tx > a.x ? 1 : -1; a.pasAnim += pas * 7; a.marche = true; }
  function demander(a, tx, ty) { a.tCh = G.temps + 1.4 + (a.id % 10) * 0.06; Chemins.demander(a, tx | 0, ty | 0, true); }
  function cogner(a, c) { // une porte fermée : ils frappent, encore et encore
    a.anim = 'frappe'; a.dir = caseX(c) + 0.5 > a.x ? 1 : -1;
    const v = G.vils.get(M.murVil[c]); if (v) v._siege = G.temps + 8;
    if (a.cd > 0) return;
    a.cd = 1.3; Defenses.frapper(c, a.deg * [0, 0.5, 0.2, 0.1][Defenses.niv(c)], a.x, a.y); Son.jouer('coup', a.x, a.y, 0.6);
  }
  function mordre(a, c) {
    if (a.cd > 0) return;
    a.cd = hasard(1.3, 1.8);
    const armure = Equipement.rangDe(c, 'armure'), g = Combat.val(c, 'garde');
    const r = Combat.subir(c, a, a.deg * hasard(0.7, 1.3), 0.82);
    Son.jouer('zombie', a.x, a.y, 0.5);
    // plus on sait se garder, moins les dents trouvent la peau
    if (r === 'touche' && !c.mort && !c.infecte && chance(0.12 * Math.pow(1 - g / 100, 1.2) * (1 - armure * 0.2))) infecter(c, a);
  }

  // --- un pas de la vie d'un mort ---
  function maj(a, dt) {
    a.animT = (a.animT || 0) + dt; if (a.cd > 0) a.cd -= dt;
    if (a.phase === 'corps') { a.anim = 'dort'; if (a.t > a.attente) seLever(a); return; }
    if (a.phase === 'sort') { if (a.t > a.attente) { a.phase = 'erre'; a.t = 0; a.but = null; a.attente = hasard(0.5, 2); Son.jouer('zombie', a.x, a.y); } else if (chance(dt * 5)) Effets.ajouter('terre', a.x, a.y, { n: 2 }); return; }
    if (a.phase === 'leve') { if (a.t > 1.5) { a.phase = 'erre'; a.t = 0; a.but = null; a.attente = 0.3; } return; }
    const ic = caseDe(a.x, a.y);
    if (G.feux.has(ic)) { a.pv -= dt * 5; if (chance(dt * 6)) Effets.ajouter('etincelles', a.x, a.y - 0.3, { n: 2 }); }
    if (G.benedictions.length && benedictionEn(ic) > 1) { a.pv -= dt * 4; a.touche = 0.1; if (chance(dt * 6)) Effets.ajouter('etoiles', a.x, a.y - 0.4, { n: 1, r: 0.2 }); if (a.pv <= 0) { abattre(a, null, true); return; } }
    if (a.pv <= 0) { abattre(a, null); return; }
    a.anim = '';
    const nuit = estNuit();
    // sentir les vivants
    if ((G.pas + a.id) % 10 === 0) {
      const c0 = a.cible && G.habs.get(a.cible);
      let best = c0 && visible(c0) ? c0 : null, m = best ? dist2(best.x, best.y, a.x, a.y) * 0.6 : Infinity;
      Spatial.autour(a.x, a.y, nuit ? 8.5 : 6.5, u => { if (!u.race || !visible(u)) return; const d = dist2(u.x, u.y, a.x, a.y) * (estEnfant(u) ? 2.5 : 1); if (d < m) { m = d; best = u; } });
      if (!best) for (const b of liste()) if (b !== a && b.phase === 'chasse' && dist2(b.x, b.y, a.x, a.y) < 49) { const u = G.habs.get(b.cible); if (u && visible(u)) { best = u; break; } } // un mort qui court en entraîne d'autres
      if (best && (a.bloque || 0) < 4) { if (a.cible !== best.id) { a.cible = best.id; a.ch = null; a.tCh = 0; } if (a.phase !== 'chasse') { a.phase = 'chasse'; a.t = 0; if (chance(0.4)) Son.jouer('zombie', a.x, a.y); } }
      else if (a.phase === 'chasse') lacher(a, c0);
      if (!best && (a.bloque || 0) >= 4 && chance(0.1)) a.bloque = 0;
    }
    if (a.phase === 'chasse') {
      const c = G.habs.get(a.cible);
      if (!c || !visible(c)) { lacher(a, c); return; }
      if (dist2(a.x, a.y, c.x, c.y) < 0.42) { a.ch = null; a.anim = 'frappe'; a.dir = c.x > a.x ? 1 : -1; mordre(a, c); }
      else avancer(a, c.x, c.y, allure(a, true), dt);
      return;
    }
    if (a.phase === 'maison') { assieger(a, dt); return; }
    // errer : au hasard, avec les autres, ou vers l'odeur d'un village
    if (!a.but) {
      if (a.t < a.attente) return;
      if (nuit && chance(0.35)) { const b = maisonHabitee(a, 5); if (b) { a.phase = 'maison'; a.bat = b.id; a.t = 0; a.ch = null; return; } }
      a.but = ouAller(a); a.t = 0; a.ch = null; a.tCh = 0;
      if (!a.but) { a.attente = 1; return; }
    }
    if (dist2(a.x, a.y, a.but.x, a.but.y) < 0.5 || a.t > 16) { a.but = null; a.t = 0; a.attente = hasard(0.5, 3.5); a.ch = null; return; }
    avancer(a, a.but.x, a.but.y, allure(a, false), dt);
  }
  const visible = u => !u.mort && !u.dedans && !u.dansBateau && !u.tenu && !(u.porteParent && age(u) < 1.5);
  function lacher(a, c) { // la proie s'est enfermée ? on frappe à la porte
    a.cible = 0; a.ch = null; a.t = 0;
    const b = c && c.dedans && G.bats.get(c.dedans);
    if (b && dist2(a.x, a.y, b.porteX + 0.5, b.porteY + 0.5) < 64) { a.phase = 'maison'; a.bat = b.id; return; }
    a.phase = 'erre'; a.but = null; a.attente = hasard(0.5, 2);
  }
  function maisonHabitee(a, r) {
    const vues = new Set(); let best = null, m = r * r;
    for (const v of G.vils.values()) { if (dist2(v.x, v.y, a.x, a.y) > (v.rayon + r) ** 2) continue; for (const id of v.membres) { const h = G.habs.get(id); if (!h || !h.dedans || vues.has(h.dedans)) continue; vues.add(h.dedans); const b = G.bats.get(h.dedans); if (!b) continue; const d = dist2(b.porteX + 0.5, b.porteY + 0.5, a.x, a.y); if (d < m) { m = d; best = b; } } }
    return best;
  }
  function assieger(a, dt) {
    const b = G.bats.get(a.bat);
    if (!b || a.t > 26) { a.phase = 'erre'; a.but = null; a.t = 0; a.attente = hasard(0.5, 2); return; }
    const x = b.porteX + 0.5 + ((a.id % 9) - 4) * 0.16, y = b.porteY + 0.2 + (a.id % 3) * 0.12;
    if (dist2(a.x, a.y, x, y) > 0.35) { avancer(a, x, y, allure(a, true), dt); return; }
    a.anim = 'frappe'; a.dir = b.x + b.w / 2 > a.x ? 1 : -1;
    if (a.cd > 0) return;
    a.cd = 1.2; b.pv -= a.deg * 0.28; Effets.ajouter('copeaux', a.x + a.dir * 0.2, b.porteY, { n: 3 }); Son.jouer('coup', a.x, a.y, 0.7);
    if (b.pv <= 0) {
      const gens = [...G.habs.values()].filter(h => h.dedans === b.id), v = G.vils.get(b.vil);
      detruireBatiment(b, 'éventré par les morts');
      for (const h of gens) { finTache(h); Ame.emouvoir(h, 'peur', 8); verifierDanger(h); }
      if (gens.length) noter(`Les morts ont enfoncé une maison${v ? ` à ${v.nom}` : ''} : ${accord(gens.length, 'habitant')} dehors.`, { type: 'catastrophe', x: a.x, y: a.y, qui: gens.map(h => h.id), imp: 1 });
    }
  }
  function ouAller(a) {
    const ile = M.ile[caseDe(a.x, a.y)], ok = i => marchable(i) && M.ile[i] === ile;
    // la horde se resserre
    if (chance(0.3)) { let n = 0, x = 0, y = 0; for (const b of liste()) if (b !== a && debout(b) && dist2(a.x, a.y, b.x, b.y) < 80) { n++; x += b.x; y += b.y; } if (n > 1) { const i = chercherCase(x / n + hasard(-1.5, 1.5), y / n + hasard(-1.5, 1.5), 3, ok); if (i >= 0) return { x: caseX(i) + 0.5, y: caseY(i) + 0.5 }; } }
    // l'odeur des vivants, de loin
    if (chance(estNuit() ? 0.65 : 0.4)) {
      let c = null, m = 48 * 48;
      for (const v of G.vils.values()) { const d = dist2(v.x, v.y, a.x, a.y); if (d < m && M.ile[caseDe(v.x, v.y)] === ile) { m = d; c = v; } }
      if (!c) for (const g of G.groupes.values()) { const h = G.habs.get(g.chef); if (h && !h.dansBateau) { const d = dist2(h.x, h.y, a.x, a.y); if (d < m) { m = d; c = h; } } }
      if (!c && G.habs.size < 40) for (const h of G.habs.values()) { const d = dist2(h.x, h.y, a.x, a.y); if (d < m) { m = d; c = h; } }
      if (c) { const d = Math.sqrt(m), f = Math.min(1, 9 / (d || 1)), i = chercherCase(lerp(a.x, c.x, f) + hasard(-2, 2), lerp(a.y, c.y, f) + hasard(-2, 2), 4, ok); if (i >= 0) return { x: caseX(i) + 0.5, y: caseY(i) + 0.5 }; }
    }
    const i = caseAuHasardAutour(a.x, a.y, 5, ok, 10);
    return i >= 0 ? { x: caseX(i) + hasard(0.2, 0.8), y: caseY(i) + hasard(0.2, 0.8) } : null;
  }

  // --- le village face aux morts (chaque seconde) ---
  function veiller(v, membres) {
    let n = 0, loin = 0; const r = (v.rayon + 8) ** 2;
    for (const a of liste()) { if (!debout(a)) continue; const d = dist2(a.x, a.y, v.x, v.y); if (d < r) n++; if (d < 2500) loin++; }
    v.menace = n; v.menaceLoin = loin;
    if (!n) return;
    v._siege = G.temps + 6; // on ferme les portes
    v.attaques = Math.max(v.attaques || 0, Math.min(1.2, 0.5 + n * 0.05));
    if (!v.alerteMorts || G.temps - v.alerteMorts > AN) {
      const premier = !v.alerteMorts; v.alerteMorts = G.temps; v.tMetiers = 0;
      noter(premier ? `Des morts marchent vers ${v.nom}.` : `Les morts reviennent rôder autour ${de_(v.nom)}.`, { type: 'catastrophe', x: v.x, y: v.y, imp: 1 });
      if (premier) { Savoirs.friser(v, '🧟', 'Les morts se sont levés.', 1); const h = membres.find(u => estAdulte(u) && !u.dedans); if (h) Recits.courir('zombie', h, null, null, 3); }
      Son.jouer('cor', v.x, v.y);
    }
  }
  // combien de soldats en plus quand les morts rôdent
  function renfort(v, n) { return v.menace ? Math.max(1, Math.round(n * Math.min(0.55, 0.28 + v.menace * 0.025))) : v.menaceLoin > 2 ? Math.max(v.membres.size >= 5 ? 1 : 0, Math.round(n * 0.22)) : 0; }

  Object.assign(TACHES, {
    // un soldat va au-devant des morts qui approchent
    defendre(h, t) {
      const v = villageDe(h); if (!v || !v.menace) return true;
      if (h.pv < h.pvMax * 0.45) return true;
      const a = plusProche(v.x, v.y, v.rayon + 9); if (!a) return true;
      h.act = 'défend ' + v.nom + ' contre les morts';
      if (dist2(a.x, a.y, h.x, h.y) < 36 && Combat.ose(h, a)) { h.ch = null; h.tache = { type: 'combattre', t: 0, cible: a.id }; return false; }
      if (!t.but || t.t > t.but) { t.but = t.t + 1.6; h.ch = null; }
      t.vitesse = 1.15; if (aller(h, Math.floor(a.x), Math.floor(a.y), true) === 'echec') return true;
      return t.t > 40;
    },
    // partir mourir loin des siens
    exil(h, t, dt) {
      if (!h.infecte) return true;
      if (!t.arrive) { h.act = 's\'éloigne des siens'; if (aller(h, caseX(t.but), caseY(t.but))) { t.arrive = true; t.t = 0; } return false; }
      h.anim = 'assis'; h.act = 'attend, loin des siens'; t.t = Math.min(t.t, 40);
      if (!t.dit && h.infecte.t < 8) { t.dit = 1; Ame.dire(h, choisir(['Il fait beau, quand même.', 'Un, deux, trois… Je sens encore mes doigts.', 'Personne ne m\'a suivi' + E(h) + '. Bien.', 'Je me souviens de tout. Encore un peu.'])); }
      return false;
    }
  });

  return { liste, debout, nombre, nomDe, pres, plusProche, creer, invoquer, infecter, guerir, incuber, releve, abattre, maj, veiller, renfort };
})();
