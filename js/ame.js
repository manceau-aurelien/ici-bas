'use strict';
// ===== Ici-Bas · l'âme des habitants : manies, rêves, souvenirs, liens, émotions, rumeurs =====
// Rien ici ne touche à l'écran. Tout ce qui est gardé tient dans h.ame et G.vie (objets simples, sauvegardables).

// --- Manies : ce qui fait qu'on reconnaît quelqu'un entre mille ---
// il : « Emma … » ; je : ce que la personne en dit
const MANIES = {
  poules: { il: 'parle aux poules', je: 'Je parle aux poules. Elles écoutent mieux que les gens.' },
  chante: { il: 'chante en travaillant', je: 'Je chante en travaillant. Le bois tombe plus droit.' },
  cailloux: { il: 'collectionne les cailloux ronds', je: 'Je garde les cailloux ronds. Un jour, on comprendra pourquoi.' },
  etoiles: { il: 'compte les étoiles', je: 'Je compte les étoiles. Je me trompe toujours vers la même.' },
  ombres: { il: 'évite de marcher sur les ombres', je: 'Je ne marche pas sur les ombres. Elles non plus ne me marchent pas dessus.' },
  arbres: { il: 'donne un nom à chaque arbre', je: 'Chaque arbre a un nom. Celui-là, c\'est Gaston.' },
  rire: { il: 'rit beaucoup trop fort', je: 'On me dit que je ris trop fort. Ça me fait rire.' },
  flute: { il: 'joue de la flûte', je: 'Ma flûte dit ce que je ne sais pas dire.' },
  tambour: { il: 'tape sur tout ce qui sonne', je: 'Tout sonne, si on tape assez.' },
  danse: { il: 'danse quand personne ne regarde', je: 'Je danse quand personne ne regarde. Enfin… presque personne.' },
  lune: { il: 'se méfie de la lune', je: 'La lune me suit. Je ne sais pas ce qu\'elle veut.' },
  sieste: { il: 's\'endort n\'importe où', je: 'Je ne dors pas. Je réfléchis les yeux fermés.' },
  soupe: { il: 'juge la soupe des autres', je: 'Leur soupe manque de sel. Tout manque de sel.' },
  lapins: { il: 'a peur des lapins', je: 'Les lapins. Regarde leurs yeux. Regarde-les bien.' },
  proverbes: { il: 'invente des proverbes', je: 'Qui se lève tôt a sommeil plus tôt. C\'est de moi.' },
  fleur: { il: 'porte toujours une fleur', je: 'Une fleur par jour. C\'est ma règle.' },
  exagere: { il: 'exagère tout', je: 'Je n\'exagère jamais. Je l\'ai dit mille fois.' },
  retard: { il: 'arrive toujours en retard', je: 'Je ne suis pas en retard. Le soleil est pressé.' },
  echarpe: { il: 'ne quitte jamais son écharpe', je: 'Mon écharpe ? Même en été. Surtout en été.' },
  betes: { il: 'recueille toutes les bêtes', je: 'Une bête qui te regarde, tu ne peux plus la laisser.' },
  seul: { il: 'se parle à voix basse', je: 'Je me parle. Au moins, on est d\'accord. Souvent.' },
  excuse: { il: 's\'excuse auprès des arbres', je: 'Je demande pardon aux arbres. Ils ne disent jamais non.' }
};

// --- Rêves ---
// il : « rêve de … » ; je : « je voudrais … » ; bio et regret : ce qu'on en dira
const REVES = {
  sommet: { ic: '🏔️', il: 'voir le monde depuis le plus haut sommet', je: 'monter tout là-haut et voir le monde d\'un seul coup', bio: 'A vu le monde depuis le plus haut sommet.', regret: 'n\'est jamais monté{e} au sommet' },
  bout: { ic: '🌊', il: 'marcher jusqu\'au bout du monde', je: 'marcher jusqu\'à l\'endroit où la terre s\'arrête', bio: 'A marché jusqu\'au bout du monde.', regret: 'n\'a jamais vu le bout du monde' },
  famille: { ic: '👨‍👩‍👧‍👦', il: 'fonder une grande famille', je: 'une maison pleine de cris et de petites chaussures', bio: 'A fondé la grande famille dont {il} rêvait.', regret: 'aurait voulu une maison pleine d\'enfants' },
  amour: { ic: '❤️', il: 'trouver le grand amour', je: 'que quelqu\'un me regarde comme si j\'étais le feu en hiver', bio: 'A trouvé l\'amour qu\'{il} attendait.', regret: 'n\'a jamais trouvé l\'amour' },
  chef: { ic: '👑', il: 'mener les siens', je: 'qu\'on m\'écoute quand je parle', bio: 'Mène enfin les siens, comme {il} en rêvait.', regret: 'n\'a jamais été chef' },
  ami: { ic: '🤝', il: 'avoir un véritable ami', je: 'un ami. Un seul. Mais un vrai', bio: 'A enfin un véritable ami.', regret: 'n\'a jamais eu de véritable ami' },
  maison: { ic: '🏠', il: 'bâtir une maison de ses mains', je: 'bâtir une maison et poser la dernière pierre moi-même', bio: 'A bâti une maison de ses mains.', regret: 'n\'a jamais bâti sa maison' },
  legende: { ic: '⚔️', il: 'devenir une légende', je: 'qu\'on raconte encore mon nom quand je n\'y serai plus', bio: 'Est entré{e} dans la légende.', regret: 'rêvait qu\'on se souvienne de son nom' },
  musique: { ic: '🎵', il: 'jouer un air devant tout le village', je: 'jouer un air et que tout le monde se taise pour l\'écouter', bio: 'A joué devant tout le village.', regret: 'n\'a jamais joué son air devant les autres' },
  animal: { ic: '🐑', il: 'apprivoiser une bête sauvage', je: 'qu\'une bête sauvage vienne manger dans ma main', bio: 'A apprivoisé une bête sauvage.', regret: 'n\'a jamais apprivoisé de bête' },
  ciel: { ic: '✨', il: 'recevoir une réponse du ciel', je: 'que le ciel me réponde, une fois', bio: 'A reçu une réponse du ciel.', regret: 'attendait encore une réponse du ciel' },
  petits: { ic: '👶', il: 'tenir un petit-enfant dans ses bras', je: 'tenir l\'enfant de mon enfant', bio: 'A tenu un petit-enfant dans ses bras.', regret: 'n\'a pas connu ses petits-enfants' },
  foret: { ic: '🌳', il: 'planter une forêt', je: 'planter une forêt sous laquelle je ne m\'assiérai pas', bio: 'A planté sa petite forêt.', regret: 'n\'a pas fini de planter sa forêt' },
  etoiles: { ic: '🌠', il: 'connaître toutes les étoiles', je: 'compter toutes les étoiles, une bonne fois', bio: 'A fini de compter les étoiles.', regret: 'n\'a pas fini de compter les étoiles' },
  paix: { ic: '🕊️', il: 'voir la fin de la guerre', je: 'que la guerre finisse', bio: 'A vu la fin de la guerre.', regret: 'n\'aura pas vu la paix' },
  inventer: { ic: '💡', il: 'inventer quelque chose qui n\'existe pas', je: 'inventer une chose que personne n\'a jamais vue', bio: 'A inventé quelque chose que personne n\'avait jamais vu.', regret: 'n\'a jamais rien inventé' },
  venger: { ic: '🗡️', il: 'venger {cible}', je: 'que justice soit faite pour {cible}', bio: 'La mort de {cible} a été vengée.', regret: 'n\'a jamais vengé {cible}' }
};
const REVES_ENFANT = ['devenir un ours', 'épouser la lune', 'manger toutes les pommes du monde', 'voler plus haut que les oiseaux', 'avoir une barbe jusqu\'aux pieds',
  'être le chef des lapins', 'vivre dans un arbre', 'attraper un nuage', 'devenir invisible', 'dormir dans la mer', 'dompter un dragon', 'être plus grand que papa',
  'construire une échelle jusqu\'au ciel', 'parler le chat', 'ne plus jamais dormir', 'devenir pirate', 'avoir cent poules'];

const NOMS_BETES = ['Biscotte', 'Noisette', 'Patapouf', 'Câpre', 'Brindille', 'Gribouille', 'Moustache', 'Pruneau', 'Ficelle', 'Bouton', 'Caramel', 'Flocon', 'Tartine',
  'Chausson', 'Pépin', 'Grelot', 'Madame', 'Général', 'Pissenlit', 'Truffe', 'Mirabelle', 'Zéphyr', 'Baluchon', 'Cornichon', 'Princesse'];

// --- Les moments à regarder (pour la flânerie) : jamais sauvegardés ---
const Moments = [];
function aVoir(x, y, qui, txt, force = 1) {
  Moments.push({ t: G.temps, x, y, qui: qui.filter(Boolean), txt, force });
  if (Moments.length > 40) Moments.shift();
}

const Ame = (() => {
  // --- naissance d'une âme ---
  function donner(h, parents) {
    const p = (parents || []).filter(u => u && u.ame);
    const a = {
      manie: p.length && chance(0.22) ? choisir(p).ame.manie : choisir(Object.keys(MANIES)),
      reve: null, faits: [], reveE: choisir(REVES_ENFANT),
      liens: {}, souvenirs: [], sait: {},
      foi: clamp(hasard(5, 35) + (aTrait(h, 'pieux') ? 35 : 0) - (aTrait(h, 'grincheux') ? 10 : 0), 0, 100), crainte: hasard(0, 12),
      voix: 0, compte: hasardEntier(0, 60), compagnon: 0, pensee: null, vecu: 0
    };
    h.ame = a;
    if (!estEnfant(h)) nouveauReve(h);
    return a;
  }
  const de = h => h.ame || donner(h);

  // Un monde sauvegardé avant cette version : on donne une âme à chacun, avec ce que sa biographie permet de savoir
  function completer() {
    if (!G.vie) G.vie = nouvelleVie();
    for (const h of G.habs.values()) {
      if (h.ame) continue;
      donner(h);
      const c = G.habs.get(h.conjoint);
      if (c) souvenir(h, 'mariage', `J'ai épousé ${c.prenom}.`, 8, { qui: c.id, an: null });
      for (const id of h.enfants.slice(-3)) { const e = G.habs.get(id); if (e) souvenir(h, 'enfant', `${e.prenom} est né${accordE(e)}.`, 7, { qui: e.id, an: Math.floor(e.naissance / AN) + 1 }); }
      for (const id of [h.pere, h.mere, h.veuf, ...h.enfants]) { const d = G.morts.get(id); if (d) souvenir(h, 'deuil', `J'ai perdu ${quiEst(h, d)}, ${d.prenom}.`, -8, { qui: d.id, an: Math.floor(d.deces / AN) + 1 }); }
    }
  }

  // --- les rêves ---
  function nouveauReve(h, type) {
    const a = h.ame, v = villageDe(h);
    if (!type) {
      const deja = new Set(a.faits);
      const w = [];
      const p = (t, n) => { if (!deja.has(t) && n > 0) w.push([t, n]); };
      const T = t => aTrait(h, t);
      p('sommet', 3 + (T('curieux') ? 6 : 0) + (T('courageux') ? 2 : 0) + (h.race === 'nain' ? 2 : 0));
      p('bout', 3 + (T('curieux') ? 6 : 0) + (T('reveur') ? 3 : 0));
      if (h.enfants.length < 2 && !estVieux(h)) p('famille', 3 + (T('genereux') ? 2 : 0) + (h.race === 'orque' ? 3 : 0));
      if (!h.conjoint && !estVieux(h)) p('amour', 4 + (T('romantique') ? 9 : 0));
      if (!v || v.chef !== h.id) p('chef', T('ambitieux') ? 14 : 0.4);
      if (!meilleurAmi(h)) p('ami', 2 + (T('solitaire') ? 6 : 0) + (T('grincheux') ? 3 : 0));
      p('maison', 2 + (T('travailleur') ? 5 : 0) + (T('habile') ? 5 : 0));
      if (!h.titre) p('legende', 1 + (T('courageux') ? 5 : 0) + (T('bagarreur') ? 4 : 0) + (h.race === 'orque' ? 3 : 0));
      p('musique', a.manie === 'flute' || a.manie === 'tambour' || a.manie === 'chante' ? 14 : 0);
      if (!a.compagnon) p('animal', 2 + (a.manie === 'betes' ? 12 : 0) + (T('solitaire') ? 3 : 0));
      p('ciel', 1 + (T('pieux') ? 9 : 0) + (T('sage') ? 1 : 0));
      if (h.enfants.length) p('petits', estVieux(h) ? 9 : 3);
      p('inventer', 1.5 + (T('habile') ? 7 : 0) + (T('curieux') ? 5 : 0) + (h.metier === 'forgeron' ? 4 : 0));
      p('foret', 1 + (h.race === 'sylvain' ? 6 : 0) + (a.manie === 'arbres' || a.manie === 'excuse' ? 8 : 0));
      p('etoiles', a.manie === 'etoiles' ? 14 : T('reveur') ? 5 : 0.7);
      if (!w.length) return;
      type = choisirPondere(w);
    }
    a.reve = { type, an: annee(), etat: 0, n: 0 };
  }
  function texteReve(h, champ, r) {
    r = r || (h.ame && h.ame.reve);
    if (!r || !REVES[r.type]) return '';
    return REVES[r.type][champ].replace(/\{e\}/g, h.sexe === 'f' ? 'e' : '').replace(/\{il\}/g, h.sexe === 'f' ? 'elle' : 'il').replace(/de \{cible\}/g, de_(r.nom || 'les siens')).replace(/\{cible\}/g, r.nom || 'les siens');
  }
  function accomplir(h, type, o = {}) {
    const a = h.ame, r = a && a.reve;
    if (!r || r.type !== type || r.etat) return false;
    r.etat = 1; r.fin = annee();
    a.faits.push(type);
    const bio = texteReve(h, 'bio');
    ajouterBio(h, bio + (r.her ? ` C'était le rêve ${de_(r.her)}.` : ''));
    souvenir(h, 'reve', o.je || 'J\'ai fait ce que je m\'étais promis. ' + { sommet: 'De là-haut, tout était petit. Même mes soucis.', bout: 'La terre s\'arrête. L\'eau, non.', amour: 'On m\'a regardé comme le feu en hiver.', chef: 'Ils m\'écoutent. C\'est lourd.', ami: 'J\'ai un ami. Un vrai.', venger: 'Je pensais que ça ferait moins mal.', paix: 'On n\'entend plus que les oiseaux.' }[type] || '', 9);
    h.humeur = Math.min(100, h.humeur + 28);
    emouvoir(h, type === 'venger' ? 'tristesse' : 'joie', 10);
    geste(h, type === 'venger' ? 'tete' : 'saute', 2.2);
    if (type !== 'venger') Effets.ajouter('etoiles', h.x, h.y - 0.4, { n: 14, r: 0.5 });
    noter(`${nomComplet(h)} a réalisé son rêve${r.her ? `, qui était celui ${de_(r.her)}` : ''} : ${texteReve(h, 'il')}.`, { type: 'exploit', x: h.x, y: h.y, qui: [h.id] });
    aVoir(h.x, h.y, [h.id], `${h.prenom} vient de réaliser le rêve de sa vie : ${texteReve(h, 'il')}.`, 5);
    a.prochainReve = G.temps + AN * hasard(1.5, 4);
    return true;
  }
  // les rêves qui se réalisent d'eux-mêmes, vérifiés de temps en temps
  function verifierReve(h) {
    const a = h.ame, r = a.reve;
    if (!r) { if (!estEnfant(h)) { nouveauReve(h); if (a.reve) a.reve.enfance = true; } return; }
    if (r.etat) { if (a.prochainReve && G.temps > a.prochainReve) { a.prochainReve = 0; nouveauReve(h); } return; }
    const v = villageDe(h);
    switch (r.type) {
      case 'famille': if (h.enfants.length >= (h.race === 'orque' ? 5 : h.race === 'sylvain' ? 2 : 3)) accomplir(h, 'famille', { je: `La maison est pleine de cris. ${prenomsDe(h.enfants)}… Je n'échangerais rien.` }); break;
      case 'amour': if (h.conjoint) accomplir(h, 'amour'); break;
      case 'chef': if (v && v.chef === h.id) accomplir(h, 'chef'); break;
      case 'ami': { const m = meilleurAmi(h); if (m) accomplir(h, 'ami', { je: `${m.prenom}. Il me fallait un ami, et c'est ${m.prenom}.` }); break; }
      case 'legende': if (h.titre || h.heros) accomplir(h, 'legende', { je: `On m'appelle « ${h.titre || 'l\'Élu'} ». Je me retourne encore, pour voir de qui on parle.` }); break;
      case 'animal': if (a.compagnon && G.anis.has(a.compagnon)) accomplir(h, 'animal', { je: `${G.anis.get(a.compagnon).nom} a mangé dans ma main. Je n'ai plus bougé de la journée.` }); break;
      case 'petits': { for (const id of h.enfants) { const e = G.habs.get(id); const pt = e && e.enfants.map(i => G.habs.get(i)).find(Boolean); if (pt) { accomplir(h, 'petits', { je: `J'ai tenu ${pt.prenom} dans mes bras. Une main grande comme une noix.` }); break; } } break; }
      case 'foret': if (r.n >= 5) accomplir(h, 'foret', { je: 'Cinq arbres. Pour les autres, c\'est un bosquet. Pour moi, c\'est une forêt.' }); break;
      case 'etoiles': if (r.n >= 4) accomplir(h, 'etoiles', { je: `J'ai fini de compter. Il y en a ${1200 + (h.id * 37) % 900}. Ne me demande pas de recommencer.` }); break;
      case 'paix': { const roy = royDe(h); if (roy && !roy.guerres.length) accomplir(h, 'paix'); break; }
      case 'venger': if (r.cible && !G.habs.has(r.cible)) accomplir(h, 'venger'); break;
    }
  }

  // --- les souvenirs ---
  // un détail qu'on n'oublie pas : le temps qu'il faisait
  function detail() {
    const s = indexSaison(), hj = heureJour();
    if (G.meteo.pluie > 0.35) return s === 3 ? 'Il neigeait.' : 'Il pleuvait.';
    if (hj < 0.22 || hj > 0.86) return choisir(['C\'était la nuit.', 'On entendait les grillons.', 'La lune était là.']);
    if (hj > 0.74) return choisir(['Le soir tombait.', 'Le ciel était tout orange.']);
    if (hj < 0.32) return choisir(['C\'était le matin, très tôt.', 'L\'herbe était encore mouillée.']);
    return choisir([['L\'air sentait la terre.', 'Tout était en fleurs.'], ['Il faisait une chaleur !', 'Les blés étaient hauts.'], ['Les feuilles tombaient.', 'Le vent se levait.'], ['Le froid piquait les mains.', 'Tout était blanc.']][s]);
  }
  function souvenir(h, type, txt, v, o = {}) {
    const l = de(h).souvenirs;
    if (estBebe(h)) return;
    // le même genre de souvenir avec la même personne se remplace
    const deja = l.findIndex(m => m.type === type && (m.qui || 0) === (o.qui || 0) && ['ami', 'dispute', 'fete', 'neige', 'voix', 'miracle'].includes(type));
    const m = { an: o.an === undefined ? annee() : o.an, type, txt: txt.trim(), v, qui: o.qui || 0, d: o.an === undefined && Math.abs(v) >= 5 ? detail() : '' };
    if (deja >= 0) l.splice(deja, 1);
    l.push(m);
    if (l.length > 16) { // on oublie d'abord ce qui a le moins compté
      let k = 0, best = Infinity;
      l.forEach((s, i) => { const f = Math.abs(s.v) - (annee() - (s.an || 0)) * 0.04 + (i === l.length - 1 ? 9 : 0); if (f < best) { best = f; k = i; } });
      l.splice(k, 1);
    }
  }
  const plusFort = (h, signeV) => de(h).souvenirs.filter(m => !signeV || m.v * signeV > 0).sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0] || null;

  // --- les liens ---
  const parente = (h, u) => h.conjoint === u.id ? 'conjoint' : h.pere === u.id || h.mere === u.id ? 'parent' : u.pere === h.id || u.mere === h.id ? 'enfant'
    : (h.pere && h.pere === u.pere) || (h.mere && h.mere === u.mere) ? 'fratrie' : '';
  const BASE = { conjoint: 60, parent: 62, enfant: 75, fratrie: 32 };
  function sentiment(h, u) {
    const l = h.ame && h.ame.liens[u.id];
    if (l) return l.a;
    return BASE[parente(h, u)] || 0;
  }
  // ce qui rapproche ou éloigne deux caractères, toujours pareil pour les deux mêmes personnes
  function entente(h, u) {
    let e = ((Math.imul(h.id ^ u.id, 2654435761) >>> 0) % 21) - 9;
    for (const t of h.traits) { if (u.traits.includes(t)) e += 9; if (TRAITS[t].o && u.traits.includes(TRAITS[t].o)) e -= 13; }
    for (const x of [h, u]) { if (aTrait(x, 'genereux')) e += 5; if (aTrait(x, 'joyeux')) e += 4; if (aTrait(x, 'grincheux')) e -= 5; if (aTrait(x, 'bagarreur')) e -= 4; }
    if (h.ame && u.ame && h.ame.manie === u.ame.manie) e += 12;
    if (h.race !== u.race) e -= 5;
    return e;
  }
  function attacher(h, u, d) {
    if (!u || u === h || !u.race) return;
    const liens = de(h).liens;
    let l = liens[u.id];
    if (!l) l = liens[u.id] = { a: BASE[parente(h, u)] || 0, n: 0, t: G.temps, nom: u.prenom };
    const avant = l.a;
    // plus on est proche, plus chaque pas compte peu
    l.a = clamp(l.a + (d > 0 && l.a > 40 ? d * 0.55 : d), -100, 100);
    l.t = G.temps; l.n++;
    if (!parente(h, u) && !estBebe(u)) {
      if (avant < 55 && l.a >= 55 && !l.ami) {
        l.ami = 1;
        souvenir(h, 'ami', `${u.prenom} est devenu${accordE(u)} mon ami${accordE(u)}. Ça ne s'explique pas.`, 6, { qui: u.id });
        ajouterBio(h, `S'est lié${accordE(h)} d'amitié avec ${nomComplet(u)}.`);
        if (u.ame && u.ame.liens[h.id] && u.ame.liens[h.id].ami) { aVoir(h.x, h.y, [h.id, u.id], `${h.prenom} et ${u.prenom} sont devenus inséparables.`, 2); if (G.favoris.has(h.id) || G.favoris.has(u.id)) noter(`${nomComplet(h)} et ${nomComplet(u)} sont devenus amis.`, { type: 'divers', x: h.x, y: h.y, qui: [h.id, u.id] }); }
      }
      if (avant > -45 && l.a <= -45 && !l.ennemi) {
        l.ennemi = 1;
        ajouterBio(h, `Ne peut plus supporter ${nomComplet(u)}.`);
        aVoir(h.x, h.y, [h.id, u.id], `${h.prenom} ne supporte plus ${u.prenom}.`, 2);
      }
    }
    const cles = Object.keys(liens);
    if (cles.length > 18) {
      let pire = null, m = Infinity;
      for (const k of cles) { const u2 = G.habs.get(+k); const f = Math.abs(liens[k].a) + (u2 && parente(h, u2) ? 200 : 0) + (+k === u.id ? 200 : 0) + (u2 ? 0 : -8); if (f < m) { m = f; pire = k; } }
      delete liens[pire];
    }
  }
  function meilleurAmi(h) {
    let best = null, m = 54;
    for (const k in h.ame.liens) { const l = h.ame.liens[k]; if (l.a > m) { const u = G.habs.get(+k); if (u && !parente(h, u)) { m = l.a; best = u; } } }
    return best;
  }
  function pireEnnemi(h) {
    let best = null, m = -24;
    for (const k in h.ame.liens) { const l = h.ame.liens[k]; if (l.a < m) { const u = G.habs.get(+k); if (u) { m = l.a; best = u; } } }
    return best;
  }
  // « sa mère », « mon voisin »… vu par h
  function quiEst(h, u, pos = 'mon') {
    const f = u.sexe === 'f', m = pos === 'mon' ? ['mon', 'ma'] : ['son', 'sa'];
    const p = parente(h, u) || (h.veuf === u.id ? 'conjoint' : '');
    if (p === 'conjoint') return f ? m[1] + ' femme' : m[0] + ' mari';
    if (p === 'parent') return f ? m[1] + ' mère' : m[0] + ' père';
    if (p === 'enfant') return f ? m[1] + ' fille' : m[0] + ' fils';
    if (p === 'fratrie') return f ? m[1] + ' sœur' : m[0] + ' frère';
    const s = G.habs.has(h.id) || h.ame ? sentiment(h, u) : 0;
    if (s >= 55) return m[0] + ' ami' + (f ? 'e' : '');
    if (s <= -45) return f ? m[1] + ' pire ennemie' : m[0] + ' pire ennemi';
    return h.vil && h.vil === u.vil ? (f ? m[1] + ' voisine' : m[0] + ' voisin') : (f ? 'une certaine' : 'un certain');
  }
  const prenomsDe = ids => { const l = ids.map(id => G.habs.get(id)).filter(Boolean).map(u => u.prenom).slice(0, 4); return l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0] || ''; };

  // --- les émotions, les gestes, la voix (tout est passager) ---
  // joie, colere, peur, tristesse, amour, surprise, honte, fierte, emerveille
  function emouvoir(h, type, d = 5) { h.emo = { type, t: d }; }
  // coucou, rire, oui, non, tete, applaudit, saute, courbette, hausse, pointe, ciel, calin, baiser, offre, bras, poing
  function geste(h, type, d = 1.4, vers = 0) { h.geste = { type, t: 0, d, vers }; }
  // o.ton : 'dit' (défaut), 'pense', 'crie', 'chante', 'prie', 'murmure'
  function dire(h, txt, o = {}) {
    if (!txt || !(o.force || Effets.vu(h.x, h.y))) return;
    const d = o.d || clamp(1.5 + txt.length * 0.038, 1.9, 4.6);
    h.parole = { txt, t: d, d, ton: o.ton || 'dit' };
    Effets.parler(h, txt, o.ton || 'dit', d);
    if (o.ton !== 'pense') Son.voix(h, txt, o.ton);
  }
  function passer(h, dt) { // appelé à chaque pas
    if (h.parole && (h.parole.t -= dt) <= 0) h.parole = null;
    if (h.geste && (h.geste.t += dt) >= h.geste.d) h.geste = null;
    if (h.emo && (h.emo.t -= dt) <= 0) h.emo = null;
  }

  // --- les nouvelles : elles passent de bouche à oreille et grandissent en route ---
  // versions : quatre façons de raconter, de la vérité à la légende
  function nouvelle(type, versions, o = {}) {
    const l = G.vie.nouvelles;
    const n = { id: nouvelId(), type, an: annee(), v: versions, qui: o.qui || [], poids: o.poids || 1, legende: 0 };
    l.push(n);
    if (l.length > 70) l.splice(0, l.length - 70);
    for (const id of n.qui) { const h = G.habs.get(id); if (h && h.ame) h.ame.sait[n.id] = 0; }
    if (o.x !== undefined) Spatial.autour(o.x, o.y, o.r || 6, u => { if (u.race && u.ame && !estBebe(u)) u.ame.sait[n.id] = 0; });
    return n;
  }
  const nouvelleDe = id => G.vie.nouvelles.find(n => n.id === +id);
  // ce que h sait et que a ne sait pas encore (la plus fraîche et la plus lourde d'abord)
  function aRaconter(h, a) {
    let best = null, m = 0;
    for (const n of G.vie.nouvelles) {
      if (!(n.id in h.ame.sait) || (a && n.id in a.ame.sait)) continue;
      if (a && n.qui.includes(a.id)) continue;
      const s = n.poids * 3 - (annee() - n.an) * 0.7 + alea();
      if (s > m || !best) { m = s; best = n; }
    }
    return best;
  }
  function transmettre(h, a, n) {
    const niv = h.ame.sait[n.id] || 0;
    const grandit = n.qui.includes(h.id) ? 0.1 : h.ame.manie === 'exagere' ? 0.85 : aTrait(h, 'bavard') ? 0.4 : aTrait(h, 'sage') ? 0.05 : 0.22;
    const nn = Math.min(3, niv + (chance(grandit) ? 1 : 0));
    a.ame.sait[n.id] = nn;
    if (nn === 3 && !n.legende) {
      let nb = 0;
      const v = villageDe(a);
      if (v) for (const id of v.membres) { const u = G.habs.get(id); if (u && u.ame && u.ame.sait[n.id] >= 2) nb++; }
      if (nb >= 3 && v) {
        n.legende = v.id; n.legendeNom = v.nom;
        noter(`Une légende est née à ${v.nom} : ${n.v[3]}`, { type: 'divers', x: v.x, y: v.y, qui: n.qui, imp: 1 });
      }
    }
    return nn;
  }

  // une fois par jour environ : les sentiments tièdes s'effacent, les vieilles nouvelles aussi
  function jour(h) {
    const a = h.ame;
    for (const k in a.liens) { const l = a.liens[k]; if (Math.abs(l.a) < 50) l.a *= 0.985; if (Math.abs(l.a) < 1.5) delete a.liens[k]; }
    const vivantes = new Set(G.vie.nouvelles.map(n => '' + n.id));
    for (const k in a.sait) if (!vivantes.has(k)) delete a.sait[k];
    a.crainte *= 0.99;
  }

  // ce qu'on garde d'un mort
  function trace(h) {
    const a = de(h);
    const m = meilleurAmi(h), e = pireEnnemi(h);
    return { manie: a.manie, reve: a.reve, faits: a.faits, reveE: a.reveE, foi: a.foi, ami: m ? m.id : 0, amiNom: m ? nomComplet(m) : '', ennemi: e ? e.id : 0, ennemiNom: e ? nomComplet(e) : '',
      souvenirs: a.souvenirs.slice().sort((x, y) => Math.abs(y.v) - Math.abs(x.v)).slice(0, 5), voix: a.voix };
  }

  return { donner, de, completer, nouveauReve, texteReve, accomplir, verifierReve, detail, souvenir, plusFort, parente, sentiment, entente, attacher, meilleurAmi, pireEnnemi, quiEst, prenomsDe,
    emouvoir, geste, dire, passer, nouvelle, nouvelleDe, aRaconter, transmettre, jour, trace };
})();

function nouvelleVie() {
  return { nouvelles: [], prieres: [], ciel: { bien: 0, mal: 0, main: 0, voix: 0, recent: 0 }, choses: [] };
}
