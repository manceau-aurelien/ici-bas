'use strict';
// ===== Ici-Bas · les prisonniers : capture, escorte, geôle, travail forcé, évasion, liberté =====
// Un prisonnier n'appartient plus à aucun village (h.vil = 0) : il ne compte ni dans les naissances, ni parmi les soldats, ni pour le chef.
// h.captif = { vil, roy (qui le détient), etat: 'route' | 'travail' | 'fuite', par, t0, an, orig: { vil, roy, nomVil, nomRoy, coul }, fin (temps prévu de sa liberté), bon }
// h.escorte = id du prisonnier qu'un soldat ramène ; h.retour = village vers lequel un libéré marche.

const Captifs = (() => {
  const G_ = (u, m, f) => u.sexe === 'f' ? f : m, E = accordE;
  const liste = () => { if (G._cPas !== G.pas) { G._cPas = G.pas; G._c = []; for (const h of G.habs.values()) if (h.captif) G._c.push(h); } return G._c; };
  const de = v => liste().filter(h => h.captif.vil === v.id);                 // ceux qu'un village détient
  const detenus = r => liste().filter(h => h.captif.roy === r.id);            // ceux qu'un royaume détient
  const perdus = r => liste().filter(h => h.captif.orig.roy === r.id);        // les siens, retenus ailleurs
  const geole = v => { const b = v && G.bats.get(v.geole); return b && b.prog >= 1 ? b : null; };
  const place = v => { const b = geole(v); return b ? { x: b.porteX, y: b.porteY } : { x: Math.floor(v.x + 1), y: Math.floor(v.y + 2) }; };

  // ---------- la capture ----------
  // Au moment où l'autre va tomber : le vainqueur baisse-t-il son arme ?
  function peut(a, c, loin) {
    if (!a || !a.race || a.captif || c.captif || c.infecte || estEnfant(c) || estVieux(c) || estEnfant(a)) return false;
    const ra = royDe(a), rc = royDe(c), v = villageDe(a);
    if (!ra || !rc || ra === rc || !enGuerre(ra, rc) || !v || (a.enrage && a.enrage > G.temps)) return false;
    if (M.ile[caseDe(a.x, a.y)] !== M.ile[caseDe(v.x, v.y)]) return false;
    if (detenus(ra).length >= 2 + populationRoyaume(ra) * 0.3) return false; // on ne garde pas plus de monde qu'on ne peut en surveiller
    let p = cultureDe(a).capture * (loin ? 0.35 : 1);
    if (aTrait(a, 'genereux') || aTrait(a, 'pacifique') || aTrait(a, 'sage')) p += 0.2;
    if (rc.souverain === c.id) p += 0.3; // un souverain vaut mieux vivant
    return chance(Math.min(0.92, p));
  }
  function prendre(a, c) {
    const ra = royDe(a), rc = royDe(c), va = villageDe(a), vc = villageDe(c), roi = rc.souverain === c.id;
    finTache(c); c.ordre = null; c.garde = false; c.porte = null; c.enrage = 0;
    c.pv = Math.max(4, c.pvMax * 0.2);
    if (c.eq && c.eq.arme) { const w = c.eq.arme; c.eq.arme = null; if (w.r > Equipement.rangDe(a, 'arme')) Equipement.donner(a, 'arme', w, true); } // son arme change de main
    quitterVillage(c); if (c.groupe) c.groupe = 0;
    c.captif = { vil: va.id, roy: ra.id, etat: 'route', par: nomComplet(a), t0: G.temps, an: annee(), orig: { vil: vc ? vc.id : 0, roy: rc.id, nomVil: vc ? vc.nom : '', nomRoy: rc.nom, coul: rc.couleur }, fin: 0, bon: 0, roi: roi ? 1 : 0 };
    G._cPas = -1;
    compter(ra, rc, 'pris');
    a.prises = (a.prises || 0) + 1; Combat.victoire(a, c);
    if (!a.escorte) a.escorte = c.id;
    c.tache = { type: 'emmene', t: 0 };
    Ame.geste(c, 'bras_haut', 2.4); Ame.emouvoir(c, 'peur', 8); Ame.dire(c, choisir(['Je me rends ! JE ME RENDS !', 'Assez… Assez.', 'Je pose ma lance. Regarde. Je la pose.', roi ? 'Ma couronne contre ma vie.' : 'J\'ai une famille.']), { ton: 'crie' });
    Ame.dire(a, choisir(a.race === 'orque' ? ['Celui-là a de bons bras !', 'Debout. Tu marches devant.'] : a.race === 'sylvain' ? ['Personne ne te fera de mal.', 'Assieds-toi. Je regarde ta blessure.'] : ['Pose ça. Doucement.', 'C\'est fini pour toi. Allez, viens.']));
    ajouterBio(c, `A été fait${E(c)} ${G_(c, 'prisonnier', 'prisonnière')} par ${nomComplet(a)}, ${duR(ra)}.`); ajouterBio(a, `A capturé ${nomComplet(c)}.`);
    Ame.souvenir(c, 'captif', 'J\'ai ouvert les mains. Ma lance a fait un petit bruit en tombant.', -9);
    noter(roi ? `${titreSouverain(rc, c)} ${nomComplet(c)}, à la tête ${duR(rc)}, est ${G_(c, 'fait prisonnier', 'faite prisonnière')} par ${leR(ra)} !` : `${nomComplet(c)}${vc ? ` (${vc.nom})` : ''} est ${G_(c, 'fait prisonnier', 'faite prisonnière')} par ${nomComplet(a)}.`, { type: 'guerre', x: c.x, y: c.y, qui: [c.id, a.id], imp: roi ? 2 : 0 });
    aVoir(c.x, c.y, [c.id, a.id], `${c.prenom} se rend à ${a.prenom}.`, roi ? 8 : 5);
    for (const id of [c.conjoint, c.pere, c.mere, ...c.enfants]) { const u = G.habs.get(id); if (u && u.ame && !estBebe(u)) { Ame.souvenir(u, 'captif', `Ils ont emmené ${c.prenom}. J'ai laissé sa place, à table.`, -8, { qui: c.id }); Ame.emouvoir(u, 'tristesse', 8); } }
    if (roi) { rc.regence = c.id; succession(rc, c); }
  }
  // Un village conquis : les vainqueurs emmènent des bras
  function deporter(v, vainqueur, n) {
    const cible = villagesDe(vainqueur).filter(w => w !== v && M.ile[caseDe(w.x, w.y)] === M.ile[caseDe(v.x, v.y)]).sort((a, b) => dist2(a.x, a.y, v.x, v.y) - dist2(b.x, b.y, v.x, v.y))[0];
    if (!cible) return 0;
    const l = membresDe(v).filter(h => estAdulte(h) && !estVieux(h) && !h.infecte && !h.dansBateau && h.race !== vainqueur.race), gardes = soldatsDe(vainqueur).filter(s => dist2(s.x, s.y, v.x, v.y) < 200);
    melanger(l); let k = 0;
    n = Math.min(n, gardes.length * 2, l.length - 4); if (n <= 0) return 0; // on ne vide pas un village : il faut des bras pour nourrir les petits
    for (const h of l.slice(0, n)) {
      const o = { vil: v.id, roy: v._ancienRoy ? v._ancienRoy.id : 0, nomVil: v.nom, nomRoy: v._ancienRoy ? v._ancienRoy.nom : '', coul: v._ancienRoy ? v._ancienRoy.couleur : '#999999' };
      if (h.dedans) sortir(h); finTache(h); h.ordre = null; quitterVillage(h);
      h.captif = { vil: cible.id, roy: vainqueur.id, etat: 'route', par: 'les vainqueurs', t0: G.temps, an: annee(), orig: o, fin: 0, bon: 0 };
      const g = gardes[k % Math.max(1, gardes.length)]; if (g && !g.escorte) g.escorte = h.id;
      h.tache = { type: 'emmene', t: 0 }; k++;
      ajouterBio(h, `A été emmené${E(h)} de force à ${cible.nom}, après la chute ${de_(v.nom)}.`);
      Ame.souvenir(h, 'captif', `J'ai vu les toits ${de_(v.nom)} devenir petits. Puis plus rien.`, -9);
    }
    G._cPas = -1;
    if (k) { compter(vainqueur, v._ancienRoy, 'pris', k); noter(`${premiereMaj(leR(vainqueur))} emmène ${accord(k, 'habitant')} ${de_(v.nom)} travailler à ${cible.nom}.`, { type: 'guerre', x: v.x, y: v.y, qui: l.slice(0, k).map(h => h.id), imp: 1 }); }
    return k;
  }

  // ---------- la liberté ----------
  const MOTIFS = {
    paix: c => `La paix a rendu ${c.prenom} aux siens.`, rancon: (c, o) => `${c.prenom} est libre : ${o.txt || 'la rançon est payée'}.`, dette: c => `${c.prenom} a payé sa dette et repart libre.`, grace: c => `${c.prenom} est relâché${E(c)}, soigné${E(c)}, avec du pain pour la route.`,
    bravoure: (c, o) => o.duel ? `${c.prenom} a gagné sa liberté à mains nues !` : `${c.prenom} a gagné sa liberté dans l'arène !`, evade: c => `${c.prenom} s'est évadé${E(c)} !`, secours: c => `Les siens ont délivré ${c.prenom} !`, ciel: c => `Une lumière brise les liens ${de_(c.prenom)}.`, main: c => `Une main géante a sorti ${c.prenom} de sa prison.`,
    chute: c => `Plus personne ne garde ${c.prenom} : ${ilElle(c)} est libre.`, bonte: (c, o) => `${o.par ? o.par.prenom : 'Quelqu\'un'} a laissé la porte ouverte : ${c.prenom} est libre.`, ordre: (c, o) => `${o.par ? nomComplet(o.par) : 'Le chef'} libère ${c.prenom}.`
  };
  function liberer(h, motif, o = {}) {
    const c = h.captif; if (!c) return false;
    const detient = G.vils.get(c.vil), ans_ = Math.max(0, annee() - c.an);
    h.captif = null; G._cPas = -1; finTache(h); if (h.dedans) sortir(h);
    if (!o.muet) noter(MOTIFS[motif](h, o), { type: motif === 'evade' || motif === 'secours' ? 'exploit' : 'paix', x: h.x, y: h.y, qui: [h.id].concat(o.par ? [o.par.id] : []), imp: c.roi || G.favoris.has(h.id) || motif === 'bravoure' ? 1 : 0 });
    ajouterBio(h, { evade: `S'est évadé${E(h)}`, secours: `A été délivré${E(h)} par les siens`, bravoure: o.duel ? 'A gagné sa liberté à mains nues' : 'A gagné sa liberté dans l\'arène', dette: 'A payé sa dette à la mine et retrouvé sa liberté', ciel: 'A été libéré' + E(h) + ' par une lumière venue du ciel' }[motif] || 'A retrouvé la liberté');
    const b = h.bio[h.bio.length - 1]; b.texte += ans_ ? `, après ${ans(ans_)} de captivité.` : '.';
    Ame.souvenir(h, 'liberte', { evade: 'J\'ai couru sans me retourner jusqu\'à ne plus entendre que moi.', bravoure: 'Ils criaient mon nom. Les mêmes qui m\'avaient attaché' + E(h) + '.', bonte: 'La porte n\'était pas fermée. Quelqu\'un avait posé un pain à côté.' }[motif] || 'Mes poignets sont légers. Je n\'arrête pas de les regarder.', 9);
    Ame.emouvoir(h, 'joie', 9); h.humeur = Math.min(100, h.humeur + 30);
    // rester avec ceux qui l'ont bien traité, ou rentrer chez soi
    const orig = G.vils.get(c.orig.vil), veut = detient && !['evade', 'secours', 'ciel', 'main'].includes(motif) && (motif === 'bravoure' ? 0.3 : c.bon * 0.12) + (orig ? 0 : 0.45) + (h.conjoint && G.habs.has(h.conjoint) || h.enfants.some(id => G.habs.has(id)) ? -0.6 : 0);
    if (veut && chance(veut)) {
      rejoindreVillage(h, detient); if (h.metier === 'nomade') h.metier = 'aucun';
      if (motif === 'bravoure' && !h.titre) h.titre = genre(h, 'l\'Indompté', 'l\'Indomptée');
      ajouterBio(h, `A choisi de rester à ${detient.nom}, ${G_(h, 'libre', 'libre')} cette fois.`); noter(`${nomComplet(h)}, hier ${G_(h, 'prisonnier', 'prisonnière')}, choisit de rester vivre à ${detient.nom}.`, { type: 'paix', x: h.x, y: h.y, qui: [h.id], imp: 1 });
      return true;
    }
    h.metier = 'nomade'; h.retour = orig ? orig.id : 0;
    if (orig) h.tache = { type: 'rentrer', t: 0 };
    return true;
  }
  // la paix : chacun rend les siens (sauf les orques, quand ils ont gagné)
  function echanger(r, o) {
    let n = 0, gardes = 0;
    for (const [a, b] of [[r, o], [o, r]]) for (const h of detenus(a)) {
      if (h.captif.orig.roy !== b.id) continue;
      if (a.race === 'orque' && avantage(a, b) > 0.12) { gardes++; continue; }
      liberer(h, 'paix', { muet: true }); n++;
    }
    return { n, gardes };
  }

  // ---------- la vie d'un prisonnier ----------
  function tache(h) {
    const c = h.captif, v = G.vils.get(c.vil), hj = heureJour();
    if (!v) { liberer(h, 'chute'); return h.tache; }
    if (c.etat === 'route') return { type: 'emmene', t: 0 };
    if (c.etat === 'fuite') return { type: 'evasion', t: 0 };
    if (hj > 0.79 || hj < 0.26) return { type: 'geole', t: 0 };
    if (chance(0.05) && !G.vie.prieres.some(p => p.qui === h.id && !p.fin)) return { type: 'prierCiel', t: 0 };
    if (h.faim > 0.62) return v.res.nourriture >= 1 ? { type: 'pitance', t: 0 } : { type: 'chercherNourriture', t: 0, phase: 'chercher', pourSoi: true };
    if (h.pv < h.pvMax * 0.45 || h.malade > 0) return { type: 'geole', t: 0, repos: 8 };
    return { type: 'corvee', t: 0, phase: 'chercher' };
  }
  function besoinDe(v) {
    const pop = v.membres.size;
    if (v.res.nourriture < pop * 1.6) return 'nourriture';
    if (v.res.pierre < 26 && (v.mine || chance(0.6))) return 'pierre';
    return chance(v.race === 'nain' || v.race === 'orque' ? 0.5 : 0.3) ? 'pierre' : 'bois';
  }

  // ---------- le village et ses prisonniers (chaque seconde) ----------
  function majVillage(v, membres) {
    const l = de(v); v.nbCaptifs = l.length; if (!l.length) return;
    const soldats = membres.filter(h => h.metier === 'soldat' && !h.ordre), cu = CULTURES[v.race];
    for (const h of l) {
      const c = h.captif; if (h.tache && h.tache.type === 'areneCombat') continue; // son sort se joue sur le sable
      if (c.etat === 'travail' && !c.fin) c.fin = G.temps + { orque: 1.6, humain: 1.1, nain: 2.4, sylvain: 0.3 }[v.race] * AN * hasard(0.8, 1.3);
      // les siens sont là, et plus personne ne le garde
      let ami = null, garde = false;
      Spatial.autour(h.x, h.y, 4.5, u => { if (!u.race || u.captif || u.mort) return; const r = royDe(u); if (!r) return; if (r.id === c.orig.roy && (u.ordre || u.metier === 'soldat') && dist2(u.x, u.y, h.x, h.y) < 7) ami = u; else if (r.id === c.roy && u.metier === 'soldat') garde = true; });
      if (ami && !garde) { ajouterBio(ami, `A délivré ${nomComplet(h)}.`); liberer(h, 'secours', { par: ami }); Ame.attacher(h, ami, 45); Ame.dire(ami, `${h.prenom} ! Viens. VIENS !`, { ton: 'crie' }); continue; }
      if (c.etat !== 'travail' || G.temps < c.fin) continue;
      sort(h, c, v, cu.sort, membres);
    }
    // une fois par jour : quelqu'un tente sa chance, ou tous ensemble
    const jour = Math.floor(G.temps / JOUR); if (v._jourCaptifs === jour || heureJour() < 0.32) return; v._jourCaptifs = jour;
    const prets = l.filter(h => h.captif && h.captif.etat === 'travail' && h.pv > h.pvMax * 0.45 && !h.malade && !(h.tache && h.tache.type === 'areneCombat'));
    if (prets.length >= 4 && prets.length > soldats.length * 1.6 && chance(0.12)) {
      noter(`Les prisonniers ${de_(v.nom)} se soulèvent ! ${prets.length} d'entre eux s'échappent.`, { type: 'guerre', x: v.x, y: v.y, qui: prets.map(h => h.id), imp: 2 }); aVoir(v.x, v.y, prets.slice(0, 3).map(h => h.id), `Les prisonniers ${de_(v.nom)} se soulèvent.`, 9); Son.jouer('cor', v.x, v.y);
      for (const h of prets) fuir(h); return;
    }
    for (const h of prets) {
      let p = 0.012 + (aTrait(h, 'courageux') ? 0.05 : 0) + (aTrait(h, 'rapide') ? 0.04 : 0) + (aTrait(h, 'peureux') ? -0.03 : 0) + Combat.val(h, 'sangfroid') * 0.0009 - soldats.length * 0.012 - (Defenses.complete(v) ? 0.025 : 0) - h.captif.bon * 0.01;
      if (chance(clamp(p, 0.006, 0.2))) { fuir(h); break; }
    }
  }
  function fuir(h) {
    h.captif.etat = 'fuite'; finTache(h); if (h.dedans) sortir(h); h.tache = { type: 'evasion', t: 0 };
    Ame.dire(h, choisir(['Maintenant. MAINTENANT.', 'Ne pas courir. Pas encore… Si. Courir.', 'La porte. Elle est ouverte.']), { ton: 'murmure' }); aVoir(h.x, h.y, [h.id], `${h.prenom} tente de s'évader.`, 6);
  }
  // le moment où son sort se décide, à la façon de chaque peuple
  function sort(h, c, v, genre_, membres) {
    c.fin = G.temps + JOUR * hasard(1.2, 2.4); // si rien n'aboutit, on en reparlera
    const r = G.roys.get(c.roy), o = G.roys.get(c.orig.roy);
    if (genre_ === 'grace') { if (h.pv > h.pvMax * 0.7) { v.res.nourriture = Math.max(0, v.res.nourriture - 2); if (r && o) o.relations[r.id] = Math.min(100, (o.relations[r.id] || 0) + 14); c.bon += 3; liberer(h, 'grace'); } else h.pv = Math.min(h.pvMax, h.pv + h.pvMax * 0.35); return; }
    if (genre_ === 'dette' && !c.vu && Arenes.de(v) && (aTrait(h, 'courageux') || aTrait(h, 'bagarreur') || Combat.niveau(h) > 26)) { c.vu = 1; c.arene = 1; ajouterBio(h, 'A choisi l\'arène plutôt que la mine.'); return; }
    if (genre_ === 'dette') { liberer(h, 'dette'); return; }
    if (genre_ === 'rancon') {
      if (r && o && enGuerre(r, o)) return;
      const cap = o && G.vils.get(o.capitale);
      const prix = cap && (cap.res.or >= 1 ? ['or', Math.min(3, Math.floor(cap.res.or)), n => accord(n, 'pièce') + ' d\'or'] : cap.res.nourriture > cap.membres.size * 1.5 + 10 ? ['nourriture', 10, () => 'dix sacs de grain'] : cap.res.fer >= 4 ? ['fer', 4, () => 'quatre lingots de fer'] : null);
      if (prix) { cap.res[prix[0]] -= prix[1]; v.res[prix[0]] = (v.res[prix[0]] || 0) + prix[1]; liberer(h, 'rancon', { txt: `${cap.nom} a payé ${prix[2](prix[1])}` }); return; }
      if (!c.vu && Arenes.de(v) && G.temps - c.t0 > AN * 0.8 && chance(aTrait(h, 'peureux') ? 0.1 : 0.5)) { c.vu = 1; c.arene = 1; return; } // personne ne paie : reste le sable
      if (G.temps - c.t0 > AN * 3) liberer(h, 'ordre', { par: G.habs.get(v.chef) }); // personne ne paiera : on finit par ouvrir la porte
      return;
    }
    if (Arenes.de(v)) { c.arene = 1; return; } // il attend son tour sur le sable
    // pas encore d'arène : un duel à mains nues, au milieu du village
    if (h.pv < h.pvMax * 0.75 || h.dedans || (h.tache && !['corvee', 'pitance'].includes(h.tache.type))) return;
    if (Combat.niveau(h) < 20 && !aTrait(h, 'courageux') && G.temps - c.t0 < AN * 4) return;
    const a = membres.find(u => u.race === 'orque' && estAdulte(u) && !estVieux(u) && Scenes.libre(u) && u.pv > u.pvMax * 0.7 && dist2(u.x, u.y, h.x, h.y) < 150); if (!a) return;
    noter(`À ${v.nom}, ${nomComplet(h)}, ${G_(h, 'prisonnier', 'prisonnière')}, défie ${nomComplet(a)} à mains nues pour sa liberté.`, { type: 'exploit', x: h.x, y: h.y, qui: [h.id, a.id], imp: 1 });
    Scenes.bagarre(h, a, { arene: true }); Ame.dire(h, choisir(['Si je gagne, vous ouvrez la porte.', 'Une seule règle : je pars d\'ici.']), { ton: 'crie' }); aVoir(h.x, h.y, [h.id, a.id], `${h.prenom} se bat pour sa liberté.`, 9);
  }
  function finArene(gagnant, perdant) {
    const h = gagnant.captif ? gagnant : perdant.captif ? perdant : null; if (!h) return;
    if (h === gagnant) { Ame.dire(perdant, choisir(['…Ouvrez-lui la porte.', 'Celui-là est des nôtres. Ou presque.']), { ton: 'crie' }); liberer(h, 'bravoure', { duel: 1 }); } else { h.captif.fin = G.temps + AN * hasard(0.6, 1); h.captif.bon++; ajouterBio(h, 'A perdu son duel pour la liberté. Les orques ont quand même applaudi.'); }
  }

  // ---------- les tâches ----------
  const vers = (h, t, x, y, d = 1.4) => { if (!t.but || t.t > t.but) { t.but = t.t + d; h.ch = null; } return aller(h, Math.floor(x), Math.floor(y), true); };
  Object.assign(TACHES, {
    // le soldat qui ramène son prisonnier
    escorter(h, t) {
      const c = G.habs.get(h.escorte); if (!c || !c.captif || c.captif.etat !== 'route') { h.escorte = 0; h.ordre = null; return true; }
      const v = G.vils.get(c.captif.vil); if (!v || !villageDe(h)) { h.escorte = 0; return true; }
      h.act = `ramène ${c.prenom}, ${G_(c, 'prisonnier', 'prisonnière')}, à ${v.nom}`; t.vitesse = 0.82;
      if (dist2(h.x, h.y, c.x, c.y) > 9 && t.t > 1) { h.ch = null; h.cibleFine = null; h.anim = 'idle'; h.dir = c.x > h.x ? 1 : -1; if (t.t > 60) { h.escorte = 0; return true; } return false; }
      const p = place(v);
      if (dist2(h.x, h.y, p.x + 0.5, p.y + 0.5) < 4) {
        c.captif.etat = 'travail'; finTache(c); h.escorte = 0; h.ordre = null;
        Ame.dire(h, choisir(['Tu dors là. Tu manges là. Tu travailles là-bas.', 'Bienvenue. Enfin… voilà.', `Voici ${c.prenom}. ${G_(c, 'Il', 'Elle')} reste.`])); aVoir(h.x, h.y, [c.id, h.id], `${c.prenom} arrive à ${v.nom}, les mains liées.`, 4);
        return true;
      }
      return vers(h, t, p.x, p.y, 3) === 'echec' && t.t > 20 ? (h.escorte = 0, true) : false;
    },
    emmene(h, t, dt) {
      const c = h.captif; if (!c || c.etat !== 'route') return true;
      if (h.faim > 0.6) h.faim = 0.15; // on partage le pain de l'escorte
      let g = t.garde && G.habs.get(t.garde);
      if (!g || g.escorte !== h.id) { g = null; Spatial.autour(h.x, h.y, 9, u => { if (u.race && u.escorte === h.id) { g = u; return false; } }); }
      if (!g) { // plus personne ne tient la corde : un autre soldat la reprend, sinon c'est la liberté
        let garde = false; Spatial.autour(h.x, h.y, 13, u => { const r = u.race && !u.captif && u.metier === 'soldat' && royDe(u); if (r && r.id === c.roy) { garde = true; return false; } });
        t.seul = garde ? Math.min(t.seul || 0, 2) + dt * 0.5 : (t.seul || 0) + dt; h.anim = 'lie'; h.act = 'attend, les mains liées'; h.ch = null; h.cibleFine = null;
        if (t.seul > 1) Spatial.autour(h.x, h.y, 7, u => { const r = u.race && !u.captif && royDe(u); if (r && r.id === c.roy && u.metier === 'soldat' && !u.escorte && !(u.tache && ['combattre', 'fuir'].includes(u.tache.type))) { u.escorte = h.id; finTache(u); return false; } });
        if (t.seul > 9) { let ami = null; Spatial.autour(h.x, h.y, 9, u => { const r = u.race && !u.captif && royDe(u); if (r && r.id === c.orig.roy) { ami = u; return false; } }); liberer(h, ami ? 'secours' : 'evade', ami ? { par: ami } : {}); }
        return false;
      }
      t.seul = 0; t.garde = g.id; t.t = Math.min(t.t, 30);
      h.act = `suit ${g.prenom}, les mains liées`; t.vitesse = 0.95; h.anim = 'lie';
      const d = dist(h.x, h.y, g.x, g.y);
      if (d > 3) vers(h, t, g.x, g.y, 1); else if (d > 0.95) { h.ch = null; h.cibleFine = { x: g.x - (g.x - h.x) / d * 0.8, y: g.y - (g.y - h.y) / d * 0.8 }; } else { h.ch = null; h.cibleFine = null; h.dir = g.x > h.x ? 1 : -1; }
      return false;
    },
    // la nuit : la geôle, ou le pied du feu quand il n'y en a pas encore
    geole(h, t) {
      const c = h.captif, v = c && G.vils.get(c.vil); if (!v) return true;
      const b = geole(v), hj = heureJour(), jour = hj > 0.27 && hj < 0.78;
      if (h.dedans) { h.act = jour ? 'reprend des forces dans la geôle' : 'dort dans la geôle'; h.pv = Math.min(h.pvMax, h.pv + 0.01); if (t.repos ? t.t > t.repos && jour : jour) { sortir(h); return true; } t.t = Math.min(t.t, 80); return false; }
      if (b) { h.act = 'rentre à la geôle'; h.anim = 'lie'; const r = aller(h, b.porteX, b.porteY, false, b.porteX + 0.5, b.porteY + 0.3); if (r === 'ok') { entrer(h, b); t.t = 0; } return r === 'echec'; }
      if (!t.p) { const a = h.id % 7; t.p = { x: v.x - 1.6 + a * 0.5, y: v.y + 2.2 }; }
      if (!t.la) { h.act = 'va s\'asseoir près du feu, sous bonne garde'; if (aller(h, Math.floor(t.p.x), Math.floor(t.p.y), true)) { t.la = 1; t.t = 0; } return false; }
      h.anim = 'dort'; h.act = 'dort dehors, attaché' + E(h); t.t = Math.min(t.t, 80); return t.repos ? t.t > t.repos : jour;
    },
    pitance(h, t) {
      const v = h.captif && G.vils.get(h.captif.vil); if (!v) return true;
      if (!t.mange) { if (v.res.nourriture < 1) return true; const b = depot(v, 'nourriture') || { porteX: Math.floor(v.x), porteY: Math.floor(v.y) + 1 }; h.act = 'attend sa part'; const r = aller(h, b.porteX, b.porteY, true); if (r === 'ok') { t.mange = 1; t.t = 0; v.res.nourriture -= 1; } return r === 'echec'; }
      h.anim = 'mange'; h.act = 'mange sa part de pain'; if (t.t > 2) { h.faim = Math.max(0, h.faim - 0.72); return true; } return false;
    },
    // le travail forcé : bois, pierre ou vivres, pour le village qui le détient
    corvee(h, t, dt) {
      const v = h.captif && G.vils.get(h.captif.vil); if (!v) return true;
      if (t.phase === 'chercher') {
        t.quoi = besoinDe(v); const R = v.rayon + 5;
        const essai = { bois: () => chercherObjet(v.x, v.y, R, o => o.type === 'arbre' && o.taille > 0.65 && !o.brule && !o.chute && !o.reservePar && !G.feux.has(o.i)), pierre: () => chercherObjet(v.x, v.y, R + 2, o => o.type === 'rocher' && o.q > 0 && !o.reservePar), nourriture: () => chercherObjet(v.x, v.y, R, o => (o.type === 'buisson' && o.baies > 0) || (o.type === 'arbre' && o.fruits > 0 && !o.brule)) };
        let o = essai[t.quoi](); if (!o) { t.quoi = 'bois'; o = essai.bois(); } if (!o) return true;
        if (t.quoi !== 'nourriture') { o.reservePar = h.id; t.reserve = o.id; } t.cible = o.id; t.phase = 'aller';
      }
      const o = G.objets.get(t.cible);
      if (t.phase === 'aller') {
        if (!o || o.chute) return true; h.act = 'part à la corvée'; t.vitesse = 0.85; const cote = h.x < o.x ? -1 : 1, r = aller(h, caseX(o.i), caseY(o.i), true, o.x + 0.36 * cote, o.y + 0.04);
        if (r === 'echec') return true; if (r === 'ok') { t.phase = 'faire'; t.t = 0; h.dir = -cote; } return false;
      }
      if (t.phase === 'faire') {
        if (!o || o.chute) return true;
        h.anim = { bois: 'hache', pierre: 'pioche', nourriture: 'cueille' }[t.quoi]; h.act = { bois: 'coupe du bois', pierre: 'casse des pierres', nourriture: 'cueille' }[t.quoi] + ', sous surveillance';
        if (chance(dt * 0.012)) Ame.dire(h, choisir(['Chez nous, cet arbre aurait un nom.', 'Encore une. Et après, encore une.', 'Je compte les pas jusqu\'à la forêt. Il y en a cent douze.', 'Ils ont une belle rivière. C\'est injuste.', 'Un jour, je raconterai ça en riant. Pas aujourd\'hui.']), { ton: 'murmure' });
        if ((h.animT % 0.75) < dt) { o.secousse = 0.2; if (t.quoi !== 'nourriture') { Effets.ajouter(t.quoi === 'bois' ? 'copeaux' : 'eclats', o.x, o.y - 0.12, { n: 2 }); Son.jouer(t.quoi === 'bois' ? 'hache' : 'pioche', o.x, o.y, 0.7); } }
        if (t.t < (t.quoi === 'nourriture' ? 4 : 5) / rendement(h)) return false;
        if (t.quoi === 'bois') { const q = Math.max(1, Math.round(ESPECES_ARBRE[o.esp].bois * o.taille)); o.chute = 0.01; o.chuteDir = h.dir; o.reservePar = 0; (G._chutes || (G._chutes = new Set())).add(o); if (M.occ[o.i] === o.id) M.occ[o.i] = 0; h.porte = { res: 'bois', q }; Son.jouer('chute', o.x, o.y); }
        else if (t.quoi === 'pierre') { const q = Math.min(o.q, o.nature === 'or' ? 1 : 3); o.q -= o.nature === 'or' ? 3 : q; h.porte = { res: o.nature, q }; o.reservePar = 0; if (o.q <= 0) retirerObjet(o); }
        else { const q = o.type === 'buisson' ? Math.min(3, o.baies) : Math.min(3, o.fruits); if (o.type === 'buisson') o.baies -= q; else o.fruits -= q; h.porte = { res: 'nourriture', q: q * 2 }; }
        t.reserve = 0; t.phase = 'porter'; t.t = 0; return false;
      }
      const p = h.porte; if (!p) return true; const b = depot(v, p.res); if (!b) { h.porte = null; return true; }
      h.act = 'porte ce qu\'on lui a demandé'; t.vitesse = 0.9; const r = aller(h, b.porteX, b.porteY, true);
      if (r) { if (r === 'ok') { v.res[p.res] = (v.res[p.res] || 0) + p.q; v.corvees = (v.corvees || 0) + p.q; } h.porte = null; return true; }
      return false;
    },
    // la fuite, et le soldat qui court derrière
    evasion(h, t) {
      const c = h.captif; if (!c) return true; const v = G.vils.get(c.vil); if (!v) { liberer(h, 'chute'); return false; }
      h.act = 's\'évade !'; t.vitesse = 1.28;
      if (!t.fuite) { const o = G.vils.get(c.orig.vil), a = o ? Math.atan2(o.y - v.y, o.x - v.x) : alea() * 6.283; const i = chercherCase(v.x + Math.cos(a) * (v.rayon + 11), v.y + Math.sin(a) * (v.rayon + 11), 9, j => marchable(j) && M.ile[j] === M.ile[caseDe(h.x, h.y)]); if (i < 0) { c.etat = 'travail'; return true; } t.fuite = i; }
      if (!t.vu && t.t > 0.7) { t.vu = 1; const s = membresDe(v).filter(u => u.metier === 'soldat' && !u.ordre && !u.dedans && dist2(u.x, u.y, h.x, h.y) < 100).sort((x, y) => dist2(x.x, x.y, h.x, h.y) - dist2(y.x, y.y, h.x, h.y)).slice(0, 2); for (const u of s) if (chance(0.75)) { finTache(u); u.tache = { type: 'rattraper', t: 0, qui: h.id }; Ame.dire(u, choisir(['HÉ ! Reviens !', 'Il se sauve !', 'ARRÊTEZ-LE !']).replace(/^Il/, G_(h, 'Il', 'Elle')).replace('ARRÊTEZ-LE', G_(h, 'ARRÊTEZ-LE', 'ARRÊTEZ-LA')), { ton: 'crie' }); } }
      if (dist2(h.x, h.y, v.x, v.y) > (v.rayon + 8) ** 2) { liberer(h, 'evade'); return false; }
      const r = aller(h, caseX(t.fuite), caseY(t.fuite)); if (r === 'ok') { liberer(h, 'evade'); return false; } if (r === 'echec') { c.etat = 'travail'; return true; }
      return false;
    },
    rattraper(h, t) {
      const c = G.habs.get(t.qui); if (!c || !c.captif || c.captif.etat !== 'fuite' || t.t > 22) return true;
      h.act = 'court après ' + c.prenom; t.vitesse = 1.3; const d = dist(h.x, h.y, c.x, c.y);
      if (d < 0.75) { c.captif.etat = 'route'; finTache(c); h.escorte = c.id; c.pv = Math.max(c.pvMax * 0.25, c.pv - 5); ajouterBio(c, `A tenté de s'évader. ${nomComplet(h)} l'a rattrapé${E(c)}.`); Ame.dire(c, choisir(['Presque.', 'La prochaine fois.', '…Je voyais déjà les arbres.'])); return true; }
      if (d < 2) { h.ch = null; h.cibleFine = { x: c.x, y: c.y }; } else vers(h, t, c.x, c.y, 0.8);
      return false;
    },
    // un soldat garde ceux qui travaillent
    surveiller(h, t) {
      const c = G.habs.get(t.qui); if (!c || !c.captif || c.dedans || t.t > 14) return true;
      h.act = 'surveille ' + c.prenom; const d = dist(h.x, h.y, c.x, c.y);
      if (d > 2.4) vers(h, t, c.x, c.y, 1.5); else { h.ch = null; h.cibleFine = null; h.anim = 'idle'; h.dir = c.x > h.x ? 1 : -1; }
      return false;
    },
    // du pain, un mot : certains ne supportent pas de voir quelqu'un attaché
    compassion(h, t) {
      const c = G.habs.get(t.qui), v = villageDe(h); if (!c || !c.captif || c.dedans || !v || t.t > 24) return true;
      h.act = 'apporte du pain à ' + c.prenom; const d = dist(h.x, h.y, c.x, c.y);
      if (d > 0.95 && !t.la) { vers(h, t, c.x, c.y, 1.2); return false; }
      if (!t.la) { t.la = t.t; h.ch = null; h.cibleFine = null; if (v.res.nourriture > 1) v.res.nourriture -= 1; c.faim = Math.max(0, c.faim - 0.4); c.captif.bon++; Ame.geste(h, 'offre', 2); const l = choisir([['Tiens. Ne le dis à personne.', 'Pourquoi tu fais ça ?', 'J\'ai un frère de ton âge.'], ['Tu as froid ?', 'J\'ai surtout loin.', 'Je sais. Mange.'], ['C\'est comment, chez toi ?', 'Pareil. Avec ma mère dedans.', '…Tiens. Prends les deux.']]); Ame.dire(h, l[0]); t.l = l; Ame.attacher(h, c, 9); Ame.attacher(c, h, 16); Ame.souvenir(c, 'console', `${h.prenom} m'a donné du pain, sans regarder si on nous voyait.`, 7, { qui: h.id }); aVoir(h.x, h.y, [h.id, c.id], `${h.prenom} partage son pain avec un prisonnier.`.replace('un prisonnier', G_(c, 'un prisonnier', 'une prisonnière')), 4); }
      h.dir = c.x > h.x ? 1 : -1; c.dir = -h.dir; if (t.t - t.la > 2 && !t.r1) { t.r1 = 1; Ame.dire(c, t.l[1]); } if (t.t - t.la > 4 && !t.r2) { t.r2 = 1; Ame.dire(h, t.l[2]); }
      if (t.t - t.la > 5.6) { if (c.captif.bon >= 4 && v.race !== 'orque' && chance(0.3)) liberer(c, 'bonte', { par: h }); return true; }
      return false;
    },
    // rentrer chez soi, enfin
    rentrer(h, t) {
      const v = G.vils.get(h.retour); if (!v || M.ile[caseDe(v.x, v.y)] !== M.ile[caseDe(h.x, h.y)]) { h.retour = 0; return true; }
      h.act = 'rentre chez ' + G_(h, 'lui', 'elle') + ', à ' + v.nom; t.t = Math.min(t.t, 40); t.vitesse = 1.1;
      if (dist2(h.x, h.y, v.x, v.y) > 14) { if (vers(h, t, v.x, v.y + 1, 4) === 'echec') { t.ko = (t.ko || 0) + 1; if (t.ko > 3) { h.retour = 0; return true; } } return false; }
      h.retour = 0; rejoindreVillage(h, v); h.metier = 'aucun'; ajouterBio(h, `Est rentré${E(h)} à ${v.nom}.`);
      const r = G.roys.get(v.roy); if (r && r.regence === h.id) { r.regence = 0; const s = G.habs.get(r.souverain); couronner(r, h); noter(`${nomComplet(h)} revient de captivité et reprend sa couronne${s ? ` des mains ${de_(s.prenom)}` : ''}.`, { type: 'royaume', x: h.x, y: h.y, qui: [h.id], imp: 2 }); }
      Ame.dire(h, choisir(['Je suis rentré' + E(h) + '. Je suis RENTRÉ' + (E(h) ? 'E' : '') + ' !', 'Rien n\'a bougé. Tout est plus petit.', 'Qui a repeint la porte ?']), { ton: 'crie' }); Effets.ajouter('coeurs', h.x, h.y - 0.5, { n: 6 });
      for (const id of [h.conjoint, h.pere, h.mere, ...h.enfants]) { const u = G.habs.get(id); if (!u || !u.ame || estBebe(u)) continue; Ame.souvenir(u, 'liberte', `${h.prenom} est ${G_(h, 'revenu', 'revenue')}. J'avais gardé son bol.`, 10, { qui: h.id }); Ame.emouvoir(u, 'joie', 10); u.humeur = Math.min(100, u.humeur + 25); if (!u.dedans && dist2(u.x, u.y, h.x, h.y) < 90) Ame.dire(u, `${h.prenom} !`, { ton: 'crie' }); }
      noter(`${nomComplet(h)} est rentré${E(h)} à ${v.nom}.`, { type: 'paix', x: h.x, y: h.y, qui: [h.id], imp: G.favoris.has(h.id) ? 1 : 0 }); aVoir(h.x, h.y, [h.id], `${h.prenom} retrouve les siens.`, 6);
      return true;
    }
  });

  // ce qu'un villageois peut avoir envie de faire quand il en voit un
  function tacheVillageois(h, v) {
    if (!v.nbCaptifs || h.dedans) return null;
    if (h.metier === 'soldat') { if (!chance(0.4)) return null; const l = de(v).filter(c => c.captif.etat === 'travail' && !c.dedans); return l.length ? { type: 'surveiller', t: 0, qui: choisir(l).id } : null; }
    const p = (aTrait(h, 'genereux') ? 0.05 : 0) + (aTrait(h, 'pacifique') ? 0.03 : 0) + (aTrait(h, 'sage') ? 0.02 : 0) + (aTrait(h, 'pieux') ? 0.02 : 0) + (h.race === 'sylvain' ? 0.04 : 0);
    if (!p || !chance(p)) return null;
    const l = de(v).filter(c => c.captif.etat === 'travail' && !c.dedans); return l.length ? { type: 'compassion', t: 0, qui: choisir(l).id } : null;
  }
  const SORTS = { arene: 'Il pourra gagner sa liberté en combattant.', rancon: 'On attend une rançon.', dette: 'Il sera libre quand sa dette sera payée.', grace: 'On le soigne, puis on le laissera partir.' };
  const avenir = h => { const v = G.vils.get(h.captif.vil); if (h.captif.arene) return 'Prochain combat : dans l\'arène, pour sa liberté. Et sa vie.'; return v ? SORTS[CULTURES[v.race].sort].replace(/^Il /, G_(h, 'Il ', 'Elle ')).replace('on le ', G_(h, 'on le ', 'on la ')).replace('On le ', G_(h, 'On le ', 'On la ')).replace('Il sera', G_(h, 'Il sera', 'Elle sera')) : ''; };

  return { liste, de, detenus, perdus, geole, peut, prendre, deporter, liberer, echanger, tache, majVillage, finArene, tacheVillageois, avenir, fuir };
})();
