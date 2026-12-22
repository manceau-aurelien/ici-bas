'use strict';
// ===== Ici-Bas · le caractère de chaque peuple : naissances, humeur du jour, guerre et paix, ce qu'on fait des vaincus =====

const CULTURES = {
  orque: {
    ic: '🔥', nom: 'Belliqueux', nomF: 'Belliqueuse', txt: 'Ils vivent pour se battre et méprisent ce qui n\'est pas orque. Leurs prisonniers travaillent pour eux jusqu\'à ce qu\'ils gagnent leur liberté dans l\'arène.',
    traits: { bagarreur: 4.5, courageux: 3.2, ambitieux: 1.8, robuste: 1.8, gourmand: 1.4, pacifique: 0.15, peureux: 0.35, sage: 0.5, reveur: 0.5, pieux: 0.7 },
    // guerre : envie de la déclarer (toutes les 3 s) ; seuil : opinion en dessous de laquelle on y pense ; ose : rapport de force accepté ; loin : distance de plus qu'on accepte de marcher
    milice: 0.95, front: 0.15,
    guerre: 0.045, seuil: -14, ageMin: 6, popMin: 10, ose: 0.62, bravade: 0.4, loin: 30, repos: 2, engage: 0.85, lasse: 0.55,
    capture: 0.62, sort: 'arene', soumet: 0.5
  },
  humain: {
    ic: '🦊', nom: 'Ambitieux', nomF: 'Ambitieuse', txt: 'Bavards et curieux, ils s\'allient vite, puis convoitent le champ du voisin. Ils échangent leurs prisonniers contre une rançon.',
    traits: { curieux: 2.4, ambitieux: 2.4, bavard: 2.2, genereux: 1.5, joyeux: 1.4, romantique: 1.4 },
    milice: 0.55, front: 0.42, // milice : part des adultes qui défendent leur village ; front : envie d'aider un voisin attaqué
    guerre: 0.03, seuil: -27, ageMin: 8, popMin: 12, ose: 0.85, bravade: 0.2, loin: 6, repos: 3, engage: 0.7, lasse: 1,
    capture: 0.45, sort: 'rancon', soumet: 0.42
  },
  nain: {
    ic: '⛰️', nom: 'Rancunier', nomF: 'Rancunière', txt: 'Travailleurs et têtus. Ils attaquent rarement les premiers, mais n\'oublient aucun affront. Leurs prisonniers paient une dette à la mine, puis repartent libres.',
    traits: { travailleur: 3.4, grincheux: 3, robuste: 2.2, habile: 2.2, gourmand: 1.8, rapide: 0.2, reveur: 0.4, paresseux: 0.4, curieux: 0.7 },
    milice: 0.8, front: 0.34,
    guerre: 0.022, seuil: -44, ageMin: 9, popMin: 11, ose: 0.9, bravade: 0.15, loin: 8, repos: 3, engage: 0.7, lasse: 0.6,
    capture: 0.45, sort: 'dette', soumet: 0.25
  },
  sylvain: {
    ic: '🍃', nom: 'Pacifique', nomF: 'Pacifique', txt: 'Rêveurs et patients, ils ne déclarent presque jamais la guerre et cherchent vite la paix. Ils soignent leurs prisonniers, puis les laissent partir.',
    traits: { reveur: 3.4, pacifique: 3.4, sage: 2.6, solitaire: 1.8, habile: 1.4, pieux: 1.5, bagarreur: 0.15, ambitieux: 0.4, gourmand: 0.5, grincheux: 0.6 },
    milice: 0.45, front: 0.2,
    guerre: 0.004, seuil: -72, ageMin: 14, popMin: 14, ose: 1.1, bravade: 0.05, loin: 0, repos: 5, engage: 0.45, lasse: 2,
    capture: 0.6, sort: 'grace', soumet: 0
  }
};
const cultureDe = x => CULTURES[x.race] || CULTURES.humain;

const Peuples = (() => {
  // un trait au hasard, selon ce qu'on est chez soi
  function tirerTrait(race) { const w = (CULTURES[race] || {}).traits || {}; return choisirPondere(Object.keys(TRAITS).map(t => [t, w[t] === undefined ? 1 : w[t]])); }

  // pourquoi cette guerre ? (la phrase qu'on lira dans la chronique et dans le menu des dirigeants)
  function motif(r, o) {
    const s = G.habs.get(r.souverain), n = s ? s.prenom : 'le trône', deja = r.affronts && r.affronts[o.id];
    if (r.race === 'orque') return choisir(o.race === 'orque' ? ['un clan de trop sur cette île', `${n} et l'autre chef se sont regardés trop longtemps`] : [`ils ne sont pas orques, et ça suffit`, `les tambours s'ennuyaient`, `il faut des bras pour la mine`, `${n} veut entendre leurs portes craquer`, `ils ont ri pendant la danse des haches`]);
    if (r.race === 'nain') return deja ? choisir([`personne n'a oublié l'affront de l'an ${deja}`, `c'est écrit dans le livre des rancunes, à l'an ${deja}`]) : choisir(['une borne a bougé de trois pas', 'ils ont appelé leur pierre « du caillou »', 'une dette n\'a jamais été payée']);
    if (r.race === 'sylvain') return choisir(['on a coupé un arbre qui avait un nom', 'il n\'y avait plus d\'autre façon de les arrêter']);
    return choisir(['leurs champs sont plus beaux', `${n} veut une plus grande carte`, 'chacun jure que la rivière est à lui', 'un mariage a mal tourné', 'la frontière avance, et personne ne recule']);
  }

  // l'opinion qu'un peuple a d'un autre, en plus de l'affinité de base
  function penchant(r, o) {
    let p = 0;
    if (r.race === 'orque' && o.race !== 'orque') p -= 20;                              // tout ce qui n'est pas orque
    if (r.race === 'humain' && o.race !== 'orque') p += 8;                              // on s'entend, tant qu'on y gagne
    if (r.race === 'humain') { const s = G.habs.get(r.souverain); if (s && aTrait(s, 'ambitieux') && populationRoyaume(o) < populationRoyaume(r) * 0.8) p -= 20; } // la convoitise
    if (r.race === 'sylvain') p += 10;
    if (r.affronts && r.affronts[o.id] && r.race === 'nain' && annee() - r.affronts[o.id] < 30) p -= 24; // la rancune
    if (r.suzerain === o.id) p -= 25;
    for (const id of o.guerres) if (enGuerre(r, G.roys.get(id) || r) && id !== r.id) { p += 24; break; } // l'ennemi de mon ennemi
    return p;
  }

  // ce que chacun aime faire quand rien ne presse : rarement, une journée est courte
  function tache(h, v, hj) {
    if (hj > 0.7 || h.faim > 0.5 || v.res.nourriture < v.membres.size) return null;
    switch (h.race) {
      case 'orque': if (h.metier !== 'soldat' && !estVieux(h) && chance(0.05)) return { type: 'sexercer', t: 0 }; if (chance(0.012)) return lutte(h, v); break;
      case 'sylvain': if (chance(0.035)) return { type: 'contempler', t: 0, phase: 'aller' }; if (chance(0.012)) return { type: 'planter', t: 0 }; break;
      case 'nain': if (v.mine && chance(0.03)) return { type: 'miner', t: 0, phase: 'chercher' }; break;
      case 'humain': if (chance(0.035)) return { type: 'bavarder', t: 0 }; if (chance(0.008)) return { type: 'explorer', t: 0, phase: 'aller' }; break;
    }
    return null;
  }
  // chez les orques, on se bat aussi par amitié
  function lutte(h, v) {
    const a = membresDe(v).find(u => u !== h && u.race === 'orque' && estAdulte(u) && !estVieux(u) && Scenes.libre(u) && dist2(u.x, u.y, h.x, h.y) < 90 && u.pv > u.pvMax * 0.7);
    if (!a || h.pv < h.pvMax * 0.7) return null;
    Scenes.bagarre(h, a, { amicale: true }); Ame.dire(h, choisir(['Toi. Moi. Maintenant.', 'Le perdant porte l\'eau !', 'Montre tes bras.']), { ton: 'crie' });
    return h.tache;
  }

  // ce qu'ils se disent entre eux, et qu'on n'entendrait pas ailleurs
  const DITS = {
    orque: [['Les autres peuples plantent des carottes.', 'Pour quoi faire ?', '[rire]Pour qu\'on vienne les chercher.'], ['[poing]Ça fait deux jours que personne n\'a crié.', '[/tristesse]Je sais. Je dors mal.'], ['Il paraît que les Sylvains parlent aux arbres.', 'Et ils répondent ?', '[rire]Ils demandent qu\'on les coupe.'], ['[/fierte]J\'ai gagné, hier.', 'Contre qui ?', '[/honte]La porte.'],
      ['Si on n\'avait plus d\'ennemis…', '[/peur]Ne dis pas ça.', '[poing/joie]On s\'en ferait.']],
    humain: [['Le champ du voisin est plus grand.', 'Il est aussi plus loin.', '[/joie]On pourrait le rapprocher.'], ['Je connais quelqu\'un qui connaît quelqu\'un.', 'Et alors ?', '[hausse]Alors rien. Mais ça fait bien.'], ['Avec les Nains, il faut parler de pierre.', 'Et avec les Orques ?', '[/peur]Il faut parler vite.'], ['On devrait signer un traité.', 'Avec qui ?', 'On verra après.']],
    nain: [['[bras]Ton grand-père a emprunté un marteau à mon grand-père.', 'Il l\'a rendu.', '[bras]En retard.'], ['Trois générations sans excuse.', 'Pour quoi, déjà ?', '[/colere]C\'est dans le livre.'], ['Belle pierre.', '[tete]Belle pierre.', '…', '+Belle pierre.'], ['Tu te reposes ?', '[/colere]Je réfléchis en position assise.']],
    sylvain: [['Le chêne près de l\'eau a perdu une feuille.', '[/tristesse]Laquelle ?'], ['On m\'a demandé de me dépêcher.', '[/surprise]De quoi ?', '[hausse]Je suis encore en train d\'y réfléchir.'], ['Les Orques viennent.', 'Ils passeront. Tout passe.', '[/peur]Ils passent par ici.'], ['Tu te souviens de l\'an trois ?', '[/joie]Hier, donc.']]
  };
  const PENSEES = {
    orque: ['Ce calme est suspect. Il faudrait taper sur quelque chose.', 'Les autres peuples ont l\'air fragile. C\'est touchant.', 'Ma hache s\'ennuie. Je la comprends.'],
    humain: ['Et si on construisait plus grand que les autres ?', 'Il doit y avoir une affaire à faire, quelque part.', 'Qui est chef, là-bas ? On devrait l\'inviter à dîner.'],
    nain: ['Ce mur est de travers. D\'un cheveu. Je ne dormirai pas.', 'Je n\'ai rien dit. Mais je l\'ai noté.', 'Encore un coup de pioche. Après, un autre.'],
    sylvain: ['Rien ne presse. Même le vent s\'assoit, parfois.', 'Dans cent ans, cet arbre me fera de l\'ombre.', 'Pourquoi crier ? L\'herbe pousse sans bruit.']
  };
  return { tirerTrait, motif, penchant, tache, lutte, DITS, PENSEES };
})();
