'use strict';
// ===== Ici-Bas · toi, vu d'en bas : témoins de tes gestes, surnoms, prières, gratitude et crainte =====

const Ciel = (() => {
  const majuscule = premiereMaj;
  // ce que chaque geste divin fait aux gens qui le voient
  // foi, crainte : effet ; dit : ce qui leur échappe ; mem : le souvenir ; nom : les surnoms qu'il peut te valoir ; n : la nouvelle, de la vérité à la légende
  const ACTES = {
    main: { bien: 0, foi: 6, crainte: 10, emo: 'surprise', dit: ['UNE MAIN !', 'Dans le ciel ! Là !', 'Il a été… soulevé ?', 'Ne bougez plus. Elle cherche.'], mem: 'J\'ai vu une main géante descendre du ciel.', nom: ['la Grande Main', 'Celui qui soulève', 'la Main du Ciel'],
      n: q => [`Une main a soulevé ${q} !`, `Une main grande comme une maison a pris ${q}.`, `La main avait mille doigts. Elle a emporté ${q} dans les nuages.`, `${q} a volé trois jours dans la paume du ciel, et en est redescendu avec une étoile dans la poche.`] },
    benir: { bien: 2, foi: 18, crainte: -8, emo: 'emerveille', dit: ['Cette lumière…', 'Il fait chaud, tout à coup. Dedans.', 'C\'est doux.', 'Pleurez pas, c\'est de la joie.'], mem: 'Une lumière dorée est tombée sur nous. J\'ai pleuré sans être triste.', nom: ['la Douce Lumière', 'Celui qui réchauffe', 'le Bon Soleil'],
      n: () => ['Une lumière est descendue du ciel.', 'La lumière était tiède comme du pain.', 'Ceux que la lumière a touchés ne vieilliront plus.', 'Le soleil est venu s\'asseoir parmi nous, et il a demandé du pain.'] },
    abondance: { bien: 2, foi: 15, crainte: -5, emo: 'joie', dit: ['Le grenier est PLEIN !', 'D\'où ça vient ?', 'Du pain ! Il y a du pain partout !'], mem: 'Un matin, le grenier débordait. Personne n\'y avait rien mis.', nom: ['Celui qui nourrit', 'la Main Pleine', 'le Grand Boulanger'],
      n: v => [`Le grenier de ${v} s'est rempli tout seul.`, `À ${v}, le pain pousse la nuit.`, `À ${v}, il a plu du pain chaud pendant deux jours.`, `À ${v}, on a dû manger une maison : elle s'était changée en brioche.`] },
    guerir: { bien: 1.5, foi: 14, crainte: -5, emo: 'emerveille', dit: ['Je n\'ai plus mal !', 'Regarde ! C\'est refermé !', 'Merci… Merci !'], mem: 'Une lumière verte m\'a traversé. Je n\'avais plus mal nulle part.', nom: ['Celui qui soigne', 'le Grand Guérisseur', 'la Main Douce'],
      n: () => ['Une lumière a guéri les malades.', 'Elle guérit même les vieux genoux.', 'Un mort s\'est relevé pour demander l\'heure.', 'Plus personne ne tombe malade là-bas. Même les cailloux ont bonne mine.'] },
    pluie: { bien: 0.5, foi: 5, crainte: 0, emo: 'surprise', dit: ['De la pluie ! Il pleut !', 'Le ciel était bleu, à l\'instant !'], mem: '', nom: ['Celui qui arrose', 'le Grand Arrosoir', 'Celui qui pleure'], n: null },
    heros: { bien: 1, foi: 12, crainte: 0, emo: 'emerveille', dit: ['Tu brilles !', 'C\'est un signe !', 'Pourquoi pas moi ?'], mem: 'J\'ai vu quelqu\'un se mettre à briller.', nom: ['Celui qui choisit', 'le Doigt d\'Or'],
      n: q => [`Le ciel a choisi ${q}.`, `${q} brille la nuit. On n'a plus besoin de torche.`, `${q} arrache les arbres d'une main et les replante plus droits.`, `${q} a fait la course avec un orage. L'orage s'est assis pour souffler.`] },
    concorde: { bien: 2, foi: 10, crainte: -4, emo: 'joie', dit: ['Les armes… Je n\'ai plus envie.', 'C\'est fini ? C\'est vraiment fini ?'], mem: 'La colère est tombée d\'un coup, comme le vent.', nom: ['Celui qui apaise', 'la Grande Paix'], n: () => ['La colère est tombée d\'un coup.', 'Les épées ont refusé de sortir.', 'Les épées ont fondu, et on en a fait des cuillères.', 'Les deux armées ont échangé leurs chaussures, et plus personne n\'a su qui il était.'] },
    foudre: { bien: -1.5, foi: -4, crainte: 22, emo: 'peur', dit: ['LE CIEL ATTAQUE !', 'Il est en colère !', 'À l\'abri !', 'Qu\'est-ce qu\'on a FAIT ?'], mem: 'La foudre est tombée à côté de moi. Le ciel était pourtant calme.', nom: ['le Doigt de Feu', 'Celui qui gronde', 'le Grand Fâché'],
      n: () => ['La foudre est tombée sans nuage.', 'La foudre a visé. J\'en suis sûr.', 'Le ciel a écrit son nom avec la foudre.', 'La foudre cherchait quelqu\'un. Elle a demandé son chemin.'] },
    incendie: { bien: -2, foi: -8, crainte: 16, emo: 'peur', dit: ['Au feu !', 'Ça s\'est allumé TOUT SEUL !'], mem: 'Le feu est parti de rien. De rien du tout.', nom: ['Celui qui brûle', 'le Souffle Rouge'], n: () => ['Le feu s\'est allumé tout seul.', 'Le feu suivait les gens.', 'Le feu savait nos noms.', 'Le feu est entré, s\'est assis à table et a tout mangé. Même la table.'] },
    meteore: { bien: -4, foi: -12, crainte: 38, emo: 'peur', dit: ['LE CIEL TOMBE !', 'Courez ! COUREZ !', 'C\'est la fin !'], mem: 'Le ciel est tombé. Pour de vrai.', nom: ['Celui qui jette des pierres', 'le Briseur', 'la Main Lourde'],
      n: () => ['Une pierre en feu est tombée du ciel.', 'La pierre était grande comme le village.', 'Dans la pierre, il y avait des yeux.', 'C\'était la lune d\'avant. Celle qu\'on voit est neuve.'] },
    seisme: { bien: -3, foi: -8, crainte: 30, emo: 'peur', dit: ['LA TERRE BOUGE !', 'Sortez des maisons !', 'Tiens-moi !'], mem: 'La terre s\'est secouée comme un chien mouillé.', nom: ['Celui qui secoue', 'le Pied Lourd'], n: () => ['La terre a tremblé.', 'La terre s\'est ouverte et refermée.', 'La terre a mâché une maison.', 'La terre s\'est retournée dans son lit. Le nord est au sud, maintenant.'] },
    peste: { bien: -4, foi: -12, crainte: 20, emo: 'peur', dit: ['Je ne me sens pas bien…', 'Ne me touchez pas !'], mem: 'La maladie est venue d\'un coup. Comme un doigt posé sur nous.', nom: ['Celui qui souffle le froid', 'l\'Haleine Noire'], n: () => ['Un mal étrange frappe les gens.', 'Il suffit de le nommer pour l\'attraper.', 'Le mal a frappé à la porte. Poliment.', 'Le mal portait un chapeau et connaissait tous les prénoms.'] },
    zombies: { bien: -5, foi: -14, crainte: 34, emo: 'peur', dit: ['LA TERRE S\'OUVRE !', 'Ils sont morts. ILS SONT MORTS ET ILS MARCHENT !', 'Fermez les portes !', 'Celui-là, je l\'ai enterré !'], mem: 'La terre s\'est ouverte, et ce qui en est sorti nous regardait.', nom: ['Celui qui réveille les morts', 'le Grand Fossoyeur', 'la Main sous la Terre'],
      n: () => ['Des morts sont sortis de terre.', 'Les morts connaissent le chemin des maisons.', 'Les morts reviennent chercher ce qu\'on leur a emprunté.', 'Un mort est entré, s\'est assis à sa place, et a demandé pourquoi on avait changé les rideaux.'] },
    discorde: { bien: -3, foi: -5, crainte: 12, emo: 'colere', dit: ['TOI ! TOUT EST TA FAUTE !', 'Pourquoi je suis si en colère ?'], mem: 'J\'ai été en colère, d\'un coup, contre tout le monde. Ce n\'était pas moi.', nom: ['Celui qui agace', 'le Souffle Aigre'], n: null },
    terre: { bien: 0, foi: 7, crainte: 9, emo: 'surprise', dit: ['La terre… elle monte !', 'Ce n\'était pas là hier !', 'Quelqu\'un déplace les montagnes !'], mem: 'J\'ai vu la terre changer de forme, comme de la pâte.', nom: ['le Grand Potier', 'Celui qui pétrit', 'le Faiseur de Collines'],
      n: () => ['La terre a changé de forme.', 'La colline s\'est levée et s\'est rassise.', 'La montagne a marché jusqu\'à la mer pour boire.', 'Le monde est une pâte, et on n\'a pas fini de le cuire.'] },
    foret: { bien: 0.5, foi: 5, crainte: 1, emo: 'emerveille', dit: ['Un arbre vient de pousser. LÀ.', 'Ça pousse ! Ça pousse !'], mem: 'Un arbre a poussé sous mes yeux, d\'un coup.', nom: ['le Grand Jardinier', 'Celui qui plante'], n: null },
    voix: { bien: 1, foi: 0, crainte: 0, emo: 'emerveille', dit: [], mem: '', nom: ['la Voix', 'Celui qui parle', 'la Voix d\'En-Haut'], n: null }
  };
  const FAMILLE = { elever: 'terre', creuser: 'terre', montagne: 'terre', aplanir: 'terre', prairie: 'foret' };
  const derniers = {}; // pour les pinceaux : pas de réaction à chaque image

  // appelé après chaque pouvoir : qui a vu ? qu'est-ce que ça leur fait ?
  function acte(type, x, y, r = 4, o = {}) {
    if (!G.vie) return;
    type = FAMILLE[type] || type;
    const A = ACTES[type]; if (!A) return;
    const t = G.temps;
    if (derniers[type] && t - derniers[type].t < 3 && t >= derniers[type].t && dist2(x, y, derniers[type].x, derniers[type].y) < 36 && !o.seul) return;
    derniers[type] = { t, x, y };
    const c = G.vie.ciel;
    if (A.bien > 0) { c.bien += A.bien; c.agi = G.temps; } else c.mal -= A.bien;
    if (type === 'main') c.main++;
    c.recent = 1;
    const temoins = [];
    Spatial.autour(x, y, r + 5, u => { if (u.race && !u.dedans && !estBebe(u) && !u.mort) temoins.push(u); });
    if (o.qui && !temoins.includes(o.qui) && !o.qui.mort) temoins.push(o.qui);
    let parleurs = 0;
    for (const h of temoins) {
      Ame.de(h);
      const p = clamp(1.25 - dist(h.x, h.y, x, y) / (r + 7), 0.3, 1);
      h.ame.foi = clamp(h.ame.foi + A.foi * p * (aTrait(h, 'pieux') ? 1.4 : 1), 0, 100);
      h.ame.crainte = clamp(h.ame.crainte + A.crainte * p * (aTrait(h, 'peureux') ? 1.5 : aTrait(h, 'courageux') ? 0.6 : 1), 0, 100);
      if (h.tache && ['combattre', 'fuir', 'nager'].includes(h.tache.type)) continue;
      Ame.emouvoir(h, A.emo, 6);
      if (A.mem && !(type === 'guerir' && !o.soigne)) Ame.souvenir(h, 'miracle', A.mem, A.bien >= 0 ? 7 : -7);
      if (h.dedans) continue;
      if (A.dit.length && parleurs < 3 && chance(0.55)) { parleurs++; Ame.dire(h, choisir(A.dit), { ton: A.bien < 0 ? 'crie' : 'dit' }); }
      // un genou à terre, les bras levés, ou la fuite
      if (h.metier !== 'soldat' || !h.ordre) {
        const w = x > h.x ? 1 : -1;
        if (A.bien < -1 && p > 0.6) { if (chance(0.7)) { finTache(h); h.tache = { type: 'fuir', t: 0, dx: x, dy: y, cache: 0 }; } }
        else if (p > 0.45 && chance(0.6) && !h.porte && (!h.tache || INTERRUPTIBLES.has(h.tache.type))) { finTache(h); h.dir = w; h.tache = { type: 'emerveille', t: 0, duree: hasard(2.5, 4.5), genou: h.ame.foi > 45 || h.ame.crainte > 45 }; }
        else Ame.geste(h, A.bien < 0 ? 'peur' : 'ciel', 2, w);
      }
    }
    if (temoins.length && A.n) Ame.nouvelle('ciel', A.n(o.nom || (o.qui ? o.qui.prenom : 'quelqu\'un')), { qui: o.qui ? [o.qui.id] : [], poids: 3, x, y, r: r + 5 });
    surnommer(type, A, temoins);
    signe(x, y, r + 3, temoins);
  }

  // un village finit par te donner un nom, selon ce que tu fais le plus
  function surnommer(type, A, temoins) {
    const parVil = new Map();
    for (const h of temoins) if (h.vil) parVil.set(h.vil, (parVil.get(h.vil) || 0) + 1);
    for (const [id, n] of parVil) {
      const v = G.vils.get(id); if (!v || n < 2) continue;
      const s = v.signes || (v.signes = {});
      s[type] = (s[type] || 0) + 1;
      const meilleur = Object.keys(s).sort((a, b) => s[b] * Math.abs(ACTES[b].bien || 0.6) - s[a] * Math.abs(ACTES[a].bien || 0.6))[0];
      if (v.nomCielType === meilleur || (v.nomCiel && s[meilleur] < (s[v.nomCielType] || 0) + 2)) continue;
      const avant = v.nomCiel;
      const pris = new Set([...G.vils.values()].map(w => w.nomCiel));
      const choix = ACTES[meilleur].nom.filter(x => !pris.has(x));
      v.nomCiel = choisir(choix.length ? choix : ACTES[meilleur].nom); v.nomCielType = meilleur;
      noter(avant ? `À ${v.nom}, on ne t'appelle plus « ${avant} », mais « ${v.nomCiel} ».` : `À ${v.nom}, on t'a donné un nom : « ${v.nomCiel} ».`, { type: 'divin', x: v.x, y: v.y, imp: 1 });
    }
  }

  // ---------- les prières ----------
  const ICONE = { guerison: '💚', pluie: '🌧️', nourriture: '🍞', amour: '❤️', enfant: '👶', paix: '🕊️', feu: '🔥', mort: '🕯️', signe: '✨', merci: '🌼', liberte: '🗝️' };
  function besoin(h) {
    const v = villageDe(h), S = [], p = (t, w, c) => S.push([{ type: t, cible: c }, w]);
    if (v && v.feux > 1) p('feu', 40);
    if (h.captif) p('liberte', 60, h); else for (const id of [h.conjoint, h.pere, h.mere, ...h.enfants]) { const u = G.habs.get(id); if (u && u.captif) { p('liberte', 45, u); break; } }
    if (h.malade > 0 || h.pv < h.pvMax * 0.45) p('guerison', 25, h);
    for (const id of [h.conjoint, ...h.enfants]) { const u = G.habs.get(id); if (u && (u.malade > 0 || u.pv < u.pvMax * 0.45)) { p('guerison', 40, u); break; } }
    if (v && v.res.nourriture < v.membres.size * 0.5) p('nourriture', 14);
    if (h.metier === 'fermier' && indexSaison() <= 1 && G.meteo.pluie < 0.1 && G.meteo.pluieVoulue <= 0) p('pluie', 9);
    const r = royDe(h); if (r && r.guerres.length) p('paix', aTrait(h, 'bagarreur') ? 1 : 8);
    if (!h.conjoint && !estVieux(h) && !estEnfant(h) && !h.deuil) p('amour', aTrait(h, 'romantique') ? 12 : 4);
    if (h.conjoint && h.maison && !h.enfants.length && !estVieux(h)) p('enfant', 8);
    if (h.deuil > 0) { const m = G.morts.get(h.ame.dernierDeuil); if (m) p('mort', 12, m); }
    p('signe', h.ame.voix ? 1 : 5);
    if (h.humeur > 70) p('merci', 4);
    return choisirPondere(S);
  }
  function prier(h) {
    const l = G.vie.prieres;
    if (l.some(p => p.qui === h.id && !p.fin)) return null;
    const b = besoin(h);
    const p = { id: nouvelId(), qui: h.id, nom: nomComplet(h), type: b.type, cible: b.cible ? b.cible.id : 0, txt: Recits.texte_priere(h, b.type, b), t: G.temps, an: annee(), fin: '', vil: h.vil, n0: h.enfants.length };
    if (b.type === 'merci') { p.fin = 'dite'; p.tFin = G.temps; }
    l.push(p);
    if (l.length > 40) { const k = l.findIndex(x => x.fin); l.splice(k >= 0 ? k : 0, 1); }
    if (typeof Interface !== 'undefined' && Interface.nouvellePriere) Interface.nouvellePriere(p);
    return p;
  }
  // la prière a-t-elle reçu sa réponse ?
  function accomplie(p, h) {
    const v = villageDe(h), c = G.habs.get(p.cible);
    switch (p.type) {
      case 'guerison': return c && !c.malade && c.pv > c.pvMax * 0.7;
      case 'pluie': return G.meteo.pluie > 0.25;
      case 'liberte': return c && !c.captif;
      case 'nourriture': return v && v.res.nourriture > v.membres.size * 1.6;
      case 'amour': return !!h.conjoint;
      case 'enfant': return h.enfants.length > p.n0;
      case 'paix': { const r = royDe(h); return !r || !r.guerres.length; }
      case 'feu': return !v || v.feux === 0;
    }
    return false;
  }
  function exaucer(p, h, parToi) {
    p.fin = 'exaucee'; p.tFin = G.temps; p.parToi = !!parToi;
    h.ame.foi = clamp(h.ame.foi + (parToi ? 24 : 12), 0, 100);
    h.humeur = Math.min(100, h.humeur + 18);
    Ame.emouvoir(h, 'emerveille', 8);
    Ame.souvenir(h, 'miracle', { guerison: 'J\'ai prié pour une guérison, et elle est venue.', pluie: 'J\'ai demandé la pluie. Il a plu.', nourriture: 'J\'ai demandé du pain. Le grenier s\'est rempli.', amour: 'J\'ai demandé l\'amour au ciel. Il avait déjà quelqu\'un en tête.', enfant: 'On a demandé un enfant au ciel. Il nous a entendus.', paix: 'J\'ai demandé la paix, et la guerre a cessé.', feu: 'J\'ai crié vers le ciel, et le feu s\'est éteint.', mort: 'J\'ai demandé des nouvelles d\'un mort. J\'ai senti une chaleur sur ma joue.', signe: 'J\'ai demandé un signe. Je l\'ai eu.' }[p.type] || 'J\'ai été entendu.', 9);
    if (!h.dedans && !estBebe(h)) { Ame.dire(h, choisir(['Tu m\'as entendu…', 'Merci. MERCI !', 'C\'était toi. Je sais que c\'était toi.', 'Quelqu\'un écoute !'])); if (!h.tache || INTERRUPTIBLES.has(h.tache.type)) { finTache(h); h.tache = { type: 'emerveille', t: 0, duree: 4, genou: true }; } }
    Effets.ajouter('etoiles', h.x, h.y - 0.4, { n: 10, r: 0.5 });
    ajouterBio(h, `A prié, et a été entendu${accordE(h)}.`);
    if (p.type === 'signe' || p.type === 'mort') Ame.accomplir(h, 'ciel', { je: 'Le ciel m\'a répondu. À moi. Je n\'en parlerai à personne. Ou à tout le monde.' });
    const cie = G.vie.ciel; cie.recent = 1; if (parToi) cie.exauces = (cie.exauces || 0) + 1;
    aVoir(h.x, h.y, [h.id], `La prière ${de_(h.prenom)} a été entendue.`, 3);
  }
  // tout geste bienveillant tout près de quelqu'un qui demandait un signe en est un
  function signe(x, y, r, temoins) {
    for (const p of G.vie.prieres) { if (p.fin || (p.type !== 'signe' && p.type !== 'mort')) continue; const h = G.habs.get(p.qui); if (h && (temoins.includes(h) || dist2(h.x, h.y, x, y) < r * r)) exaucer(p, h, true); }
  }
  function majPrieres() {
    for (const p of G.vie.prieres) {
      if (p.fin) continue;
      const h = G.habs.get(p.qui);
      if (!h) { p.fin = 'morte'; p.tFin = G.temps; continue; }
      if (accomplie(p, h)) { const d = G.temps - (G.vie.ciel.agi || -99); exaucer(p, h, p.aide || (d >= 0 && d < 8)); continue; }
      if (p.type === 'guerison' && p.cible !== p.qui && !G.habs.has(p.cible)) { p.fin = 'refusee'; p.tFin = G.temps; h.ame.foi = Math.max(0, h.ame.foi - 30); Ame.souvenir(h, 'miracle', 'J\'ai supplié le ciel. Il n\'a pas répondu.', -9); continue; }
      if (G.temps - p.t > AN * 1.6) { p.fin = 'oubliee'; p.tFin = G.temps; h.ame.foi = Math.max(0, h.ame.foi - (aTrait(h, 'pieux') ? 4 : 11)); if (h.ame.foi < 15 && chance(0.4)) Ame.souvenir(h, 'miracle', 'J\'ai parlé au ciel longtemps. Je crois qu\'il n\'y a personne.', -5); }
    }
    const l = G.vie.prieres;
    for (let k = l.length - 1; k >= 0; k--) if (l[k].fin && G.temps - l[k].tFin > AN * 1.5) l.splice(k, 1);
  }
  // le bouton « Exaucer » : tu réponds toi-même, avec un rai de lumière
  function repondre(p) {
    const h = G.habs.get(p.qui); if (!h || p.fin) return false;
    const v = villageDe(h); p.aide = true;
    let ok = true, txt = '';
    switch (p.type) {
      case 'guerison': { const c = G.habs.get(p.cible); if (!c) return false; Zombies.guerir(c); c.malade = 0; c.pv = c.pvMax; ajouterBio(c, `A été guéri${accordE(c)} : ${c === h ? 'quelqu\'un, là-haut, l\'a entendu' + accordE(c) : h.prenom + ' avait prié'}.`); Effets.ajouter('etoiles', c.x, c.y - 0.4, { n: 20, r: 0.5 }); Effets.rayon(c.x, c.y); if (c !== h) Ame.souvenir(c, 'miracle', `${h.prenom} a prié pour moi, et j'ai guéri.`, 9, { qui: h.id }); if (c !== h) Ame.attacher(c, h, 20); break; }
      case 'liberte': { const c = G.habs.get(p.cible); if (!c || !c.captif) return false; Captifs.liberer(c, 'ciel'); Effets.rayon(c.x, c.y); break; }
      case 'pluie': G.meteo.pluieVoulue = 1; G.meteo.pluie = Math.max(G.meteo.pluie, 0.3); G.meteo.prochainChangement = JOUR * 0.6; break;
      case 'nourriture': if (v) { v.res.nourriture += 40 + v.membres.size * 2; Effets.ajouter('etoiles', v.x, v.y, { n: 30, r: 2 }); } break;
      case 'feu': for (const f of [...G.feux.keys()]) if (!v || M.terr[f] === v.id) G.feux.delete(f); G.meteo.pluie = Math.max(G.meteo.pluie, 0.5); break;
      case 'paix': { const r = royDe(h); if (r) for (const id of r.guerres.slice()) { const o = G.roys.get(id); if (o) faireLaPaix(r, o); } break; }
      case 'amour': {
        // on ne force pas un cœur : on organise une rencontre
        let best = null, bs = -1e9;
        for (const u of G.habs.values()) if (compatibles(h, u) && dist2(u.x, u.y, h.x, h.y) < 1200) { const s = Ame.entente(h, u) - dist(u.x, u.y, h.x, h.y) * 0.4 + (h.amour && h.amour.id === u.id ? 40 : 0); if (s > bs) { bs = s; best = u; } }
        if (!best) { ok = false; txt = `Personne ne convient à ${h.prenom} pour l'instant. Il faudra attendre.`; break; }
        for (const [a, b] of [[h, best], [best, h]]) if (!a.amour || a.amour.id !== b.id || a.amour.v < 0.75) a.amour = { id: b.id, v: 0.75 };
        if (disponible(h) && disponible(best)) { finTache(h); finTache(best); h.tache = { type: 'discussion', t: 0, ami: best.id, cour: true }; best.tache = { type: 'discussion', t: 0, ami: h.id, passif: true, cour: true }; }
        Effets.ajouter('coeurs', best.x, best.y - 0.5, { n: 5 });
        txt = `Tu pousses un peu le destin : ${h.prenom} et ${best.prenom} vont se croiser.`; break;
      }
      case 'enfant': { const c = G.habs.get(h.conjoint); if (!c) { ok = false; break; } const m = h.sexe === 'f' ? h : c, pe = m === h ? c : h; const b = G.bats.get(m.maison); naissance(m, pe, b && b.habitants.length < capacite(b) + 1 ? b : null); break; }
      case 'mort': case 'signe': exaucer(p, h, true); break;
    }
    if (ok) { Effets.rayon(h.x, h.y); Son.jouer('benir', h.x, h.y); G.vie.ciel.bien += 1; }
    if (ok && p.type !== 'amour' && !p.fin && accomplie(p, h)) exaucer(p, h, true);
    return { ok, txt };
  }

  function majCiel() { // une fois par seconde
    const c = G.vie.ciel;
    c.recent *= 0.985;
    majPrieres();
  }
  return { acte, prier, repondre, majPrieres, maj: majCiel, ICONE, ACTES };
})();
