'use strict';
// ===== Ici-Bas · savoir se battre : cinq qualités que seule la pratique fait grandir =====
// h.cbt = { melee, tir, garde, endurance, sangfroid (0 à 100), apt (facilité d'apprendre), n (combats), t (dernier coup), z (zombies abattus), rang, cic (cicatrice) }

const Combat = (() => {
  const STATS = {
    melee: { ic: '⚔️', nom: 'Mêlée', d: 'Frappe plus fort, plus vite et plus juste. S\'apprend en frappant.' },
    tir: { ic: '🏹', nom: 'Tir', d: 'Touche plus souvent, et plus fort, à l\'arc ou au fusil. S\'apprend en tirant, même à la chasse.' },
    garde: { ic: '🛡️', nom: 'Garde', d: 'Esquive les coups et les morsures. S\'apprend quand on est attaqué.' },
    endurance: { ic: '💪', nom: 'Endurance', d: 'Encaisse davantage de blessures. S\'apprend en survivant aux coups.' },
    sangfroid: { ic: '🧊', nom: 'Sang-froid', d: 'Ose se battre et ne s\'enfuit pas trop tôt. S\'apprend en faisant face au danger.' }
  };
  const CLES = Object.keys(STATS);
  const RANGS = [
    { min: 0, n: ['Novice', 'Novice'], d: 'n\'a presque jamais tenu une arme' },
    { min: 18, n: ['Dégourdi', 'Dégourdie'], d: 'sait par quel bout tenir une lance' },
    { min: 32, n: ['Aguerri', 'Aguerrie'], d: 'a déjà regardé la mort en face' },
    { min: 48, n: ['Vétéran', 'Vétérane'], d: 'a survécu à bien des batailles' },
    { min: 64, n: ['Maître d\'armes', 'Maîtresse d\'armes'], d: 'peut tenir seul contre plusieurs' },
    { min: 80, n: ['Légende vivante', 'Légende vivante'], d: 'on raconte ses combats le soir' }
  ];

  // --- ce qu'on a en naissant : presque rien, mais pas tout à fait la même chose pour tous ---
  function donner(h, parents) {
    const T = t => h.traits.includes(t), R = h.race, c = { n: 0, t: -999, z: 0, rang: 0, cic: 0, apt: {} };
    c.melee = hasard(3, 10) + (T('bagarreur') ? 9 : 0) + (T('courageux') ? 3 : 0) - (T('pacifique') ? 4 : 0) + (R === 'orque' ? 5 : R === 'nain' ? 3 : 0);
    c.tir = hasard(3, 10) + (T('habile') ? 6 : 0) + (R === 'sylvain' ? 9 : 0);
    c.garde = hasard(3, 10) + (T('rapide') ? 8 : 0) + (T('peureux') ? 3 : 0) + (R === 'nain' ? 3 : 0);
    c.endurance = hasard(3, 10) + (T('robuste') ? 10 : 0) - (T('fragile') ? 5 : 0) + (R === 'nain' ? 4 : R === 'orque' ? 2 : 0);
    c.sangfroid = hasard(4, 12) + (T('courageux') ? 16 : 0) + (T('sage') ? 6 : 0) - (T('peureux') ? 9 : 0);
    const p = (parents || []).filter(u => u && u.cbt && u.cbt.apt);
    for (const k of CLES) {
      c[k] = clamp(c[k], 0, 100);
      const base = p.length ? p.reduce((s, u) => s + (u.cbt.apt[k] || 1), 0) / p.length : 1; // les dons passent des parents aux enfants, pas les batailles
      c.apt[k] = clamp(base * 0.6 + 0.4 + hasard(-0.22, 0.22), 0.6, 1.5);
    }
    h.cbt = c;
    const f = vie_(c.endurance); h.pvMax *= f; h.pv *= f;
    c.rang = rangDe(niveau(h));
    return c;
  }
  const de = h => h.cbt || donner(h);
  const vie_ = e => 1 + e * 0.006;                       // jusqu'à +60 % de santé
  const val = (h, k) => h.cbt ? h.cbt[k] : 8;

  // le niveau d'ensemble : la meilleure de ses deux façons de frapper compte double
  function niveau(h) { const c = h.cbt; if (!c) return 8; return Math.max(c.melee, c.tir) * 0.4 + Math.min(c.melee, c.tir) * 0.04 + c.garde * 0.24 + c.endurance * 0.14 + c.sangfroid * 0.18; }
  function rangDe(n) { let r = 0; for (let k = 0; k < RANGS.length; k++) if (n >= RANGS[k].min) r = k; return r; }
  const rang = h => rangDe(niveau(h));
  const nomRang = h => RANGS[rang(h)].n[h.sexe === 'f' ? 1 : 0];

  // --- apprendre : beaucoup au début, de moins en moins ensuite ---
  function apprendre(h, k, q, plafond) {
    const c = de(h), s = c[k];
    if (plafond !== undefined && s >= plafond) return;
    let g = q * Math.pow(1 - s / 100, 1.1) * (c.apt[k] || 1);
    if (estEnfant(h)) g *= 0.5; else if (estVieux(h)) g *= 0.55;
    if (aTrait(h, 'paresseux')) g *= 0.85;
    c[k] = Math.min(plafond === undefined ? 100 : plafond, s + g);
    if (k === 'endurance') { const f = vie_(c[k]) / vie_(s); h.pvMax *= f; h.pv *= f; }
    const r = rang(h);
    if (r > c.rang) monter(h, r);
  }
  function monter(h, r) {
    const c = h.cbt; c.rang = r;
    if (h.mort || r < 2) return;
    const n = RANGS[r].n[h.sexe === 'f' ? 1 : 0], v = villageDe(h);
    bulle(h, r >= 4 ? '🌟' : '⭐', 3); Ame.emouvoir(h, 'fierte', 7);
    if (r === 2) { ajouterBio(h, `S'est aguerri${accordE(h)} au combat.`); return; }
    ajouterBio(h, r === 3 ? `Est devenu${accordE(h)} ${genre(h, 'un vétéran', 'une vétérane')}, après ${accord(Math.max(1, c.n), 'combat')}.` : r === 4 ? `Est devenu${accordE(h)} ${genre(h, 'maître', 'maîtresse')} d'armes.` : 'Est devenu' + accordE(h) + ' une légende vivante.');
    Ame.souvenir(h, 'combat', r === 3 ? 'Mes mains savent se battre sans moi, maintenant. Je ne sais pas si c\'est une bonne nouvelle.' : 'On s\'écarte quand je passe. Même mes amis.', 6);
    if (r >= 4 && !h.titre) h.titre = r === 5 ? genre(h, 'l\'Inébranlable', 'l\'Inébranlable') : choisir(genre(h, ['le Rempart', 'la Lame', 'Bras-de-Fer'], ['la Muraille', 'la Lame', 'Bras-de-Fer']));
    noter(`${nomComplet(h)}${v ? `, ${de_(v.nom)},` : ''} est ${r === 3 ? 'maintenant ' + genre(h, 'un vétéran', 'une vétérane') + ' endurci' + accordE(h) : r === 4 ? 'désormais ' + n.toLowerCase() + ' : rares sont ceux qui lui tiennent tête' : 'une légende vivante'}.`, { type: 'exploit', x: h.x, y: h.y, qui: [h.id], imp: r >= 4 ? 1 : 0 });
    aVoir(h.x, h.y, [h.id], `${h.prenom} : ${n.toLowerCase()}.`, 2 + r * 0.5);
  }

  // --- ce que ça change ---
  const degats = (h, tir) => 0.85 + val(h, tir ? 'tir' : 'melee') * 0.0115;            // de 0,85 à 2
  const precision = (h, tir) => tir ? 0.56 + val(h, 'tir') * 0.0042 : 0.7 + val(h, 'melee') * 0.003;
  const cadence = (h, tir) => 1.14 - val(h, tir ? 'tir' : 'melee') * 0.0042;            // délai entre deux coups
  // esquiver ou parer : moins facile quand on est entouré, âgé, malade ou endormi
  function esquive(h) {
    if (h.dedans || h.anim === 'dort') return 0;
    let e = 0.04 + val(h, 'garde') * 0.0062, n = 0;
    Spatial.autour(h.x, h.y, 1.1, u => { if (u !== h && (u.cible === h.id || (u.tache && u.tache.type === 'combattre' && u.tache.cible === h.id))) n++; });
    if (n > 1) e *= Math.max(0.45, 1 - (n - 1) * (0.2 - val(h, 'sangfroid') * 0.0011));  // le sang-froid aide à ne pas se laisser déborder
    if (h.tache && h.tache.type === 'fuir') e *= 0.7;
    if (estVieux(h)) e *= 0.65; if (estEnfant(h)) e *= 0.6; if (h.malade > 0) e *= 0.7;
    return clamp(e, 0.02, 0.72);
  }
  const seuilRepli = h => clamp(0.44 - val(h, 'sangfroid') * 0.0036, 0.1, 0.44);        // en dessous de cette santé, on se replie

  // Ose-t-on se battre ? Le métier et le caractère d'abord, puis l'expérience, puis le nombre d'en face
  function ose(h, menace) {
    if (!estAdulte(h) || estVieux(h) || h.captif) return false;
    const enrage = h.enrage && h.enrage > G.temps;
    if (enrage) return true;
    if (h.pv < h.pvMax * seuilRepli(h) && !h.heros) return false;
    if (menace.esp === 'ours') return h.metier === 'soldat' || h.heros || val(h, 'sangfroid') > 50;
    if (menace.race && Esprit.jurePaix(h)) return false;
    const metier = h.metier === 'soldat' || h.metier === 'chasseur' || h.heros;
    const cran = metier || h.race === 'orque' || ((aTrait(h, 'courageux') || aTrait(h, 'bagarreur')) && !aTrait(h, 'peureux')) || val(h, 'sangfroid') > (aTrait(h, 'peureux') ? 45 : 32);
    if (menace.race && !cran && h.vil && M.terr[caseDe(h.x, h.y)] === h.vil && !aTrait(h, 'peureux') && (h.id * 37 % 100) / 100 < cultureDe(h).milice) return true; // on défend sa maison, même sans savoir s'y prendre
    if (menace.esp !== 'zombie') return cran;
    // face aux morts : on compte les siens et les leurs ; on ne laisse pas un petit derrière soi
    let eux = 0, nous = 0, petit = false;
    Spatial.autour(h.x, h.y, 4.5, u => {
      if (u.esp === 'zombie') { if (Zombies.debout(u)) eux++; }
      else if (u.race && u !== h) { if (u.tache && u.tache.type === 'combattre') nous += 0.4 + niveau(u) / 50; else if (h.enfants.includes(u.id) && estEnfant(u)) petit = true; }
    });
    if (petit && dist2(h.x, h.y, menace.x, menace.y) < 9 && eux < 3) return true;
    const courage = (metier ? 1.6 : 0) + (cran ? 1 : 0) + niveau(h) / 26 + val(h, 'sangfroid') / 45 + nous - (aTrait(h, 'peureux') ? 1 : 0);
    return cran && courage >= eux * 0.8 || courage >= eux * 1.9 + 1.1;
  }

  // --- un combat commence (deux escarmouches rapprochées ne comptent que pour une) ---
  function engager(h) { const c = de(h); if (G.temps - c.t > JOUR * 0.6) c.n++; c.t = G.temps; }

  // Quelqu'un porte un coup. Renvoie 'rate', 'esquive' ou 'touche'.
  function frapper(h, e, deg, o = {}) {
    const k = o.tir ? 'tir' : 'melee', gibier = e.esp && ESPECES_ANI[e.esp].gibier;
    if (!o.tir) engager(h);
    const p = gibier ? Math.max(0.8, precision(h, o.tir)) : precision(h, o.tir);
    let r = 'touche';
    if (!chance(p)) r = 'rate';
    else if (e.race) { engager(e); const s = esquive(e) * (o.balle ? 0.12 : o.tir ? 0.45 : 1); if (chance(s)) r = 'esquive'; }
    apprendre(h, k, gibier ? 0.3 : r === 'touche' ? 0.75 : 0.45, gibier ? 42 : undefined);
    if (!gibier) apprendre(h, 'sangfroid', 0.14);
    if (e.race) apprendre(e, 'garde', r === 'esquive' ? 0.75 : 0.45);
    if (r === 'touche') blesser(e, deg, h);
    else if (r === 'esquive') Effets.ajouter('mot', e.x, e.y - 0.75, { c: chance(0.5) ? 'esquivé' : 'paré', coul: '#cfe6ff' });
    return r;
  }
  // Une bête ou un mort attaque un habitant
  function subir(c, a, deg, precis = 0.85) {
    engager(c);
    const r = !chance(precis) ? 'rate' : chance(esquive(c)) ? 'esquive' : 'touche';
    apprendre(c, 'garde', r === 'esquive' ? 1 : 0.6); apprendre(c, 'sangfroid', 0.2);
    if (r === 'touche') blesser(c, deg, a);
    else if (r === 'esquive') Effets.ajouter('mot', c.x, c.y - 0.75, { c: chance(0.5) ? 'esquivé' : 'paré', coul: '#cfe6ff' });
    return r;
  }
  // on apprend à encaisser en encaissant
  function blessure(h, deg) {
    apprendre(h, 'endurance', Math.min(3, deg * 0.13));
    if (h.pv > 0 && h.pv < h.pvMax * 0.22 && !de(h).cic && estAdulte(h)) { h.cbt.cic = 1 + h.id % 3; ajouterBio(h, 'A frôlé la mort au combat, et en garde une cicatrice.'); }
  }
  // l'ennemi est tombé : la leçon qu'on n'oublie pas
  function victoire(h, e) {
    const loin = Equipement.aDistance(h) || h.anim === 'arc', f = e.race ? 1 + niveau(e) / 60 : e.esp === 'ours' ? 2 : 1;
    apprendre(h, loin ? 'tir' : 'melee', 4 * f); apprendre(h, 'sangfroid', 3.8 * f); apprendre(h, 'garde', 2.2 * f); apprendre(h, 'endurance', 1.2 * f);
    if (e.esp === 'zombie') { const c = de(h); c.z++; if (c.z === 10) { if (!h.titre) h.titre = genre(h, 'le Fossoyeur', 'la Fossoyeuse'); ajouterBio(h, 'A abattu son dixième mort-vivant.'); noter(`${nomComplet(h)} a renvoyé dix morts sous terre. On ${h.sexe === 'f' ? 'la' : 'le'} surnomme « ${h.titre} ».`, { type: 'exploit', x: h.x, y: h.y, qui: [h.id], imp: 1 }); } }
  }
  function epaule(h) { const k = Equipement.aDistance(h) || h.anim === 'arc' ? 'tir' : 'melee'; apprendre(h, k, 1.8); apprendre(h, 'sangfroid', 2); apprendre(h, 'garde', 1); }
  // s'entraîner : utile, mais rien ne remplace un vrai combat ; un bon partenaire emmène plus loin
  function entrainement(h, partenaire, dt) {
    const p = partenaire ? niveau(partenaire) : 0, max = clamp(24 + p * 0.42, 24, 58), tir = RACES[h.race].archer || Equipement.aDistance(h);
    apprendre(h, tir ? 'tir' : 'melee', dt * 0.2, max); apprendre(h, 'garde', dt * 0.15, max); apprendre(h, 'endurance', dt * 0.08, max * 0.8); apprendre(h, 'sangfroid', dt * 0.05, max * 0.6);
  }
  // un passé choisi quand on pose quelqu'un dans le monde
  function passe(h, p) {
    if (!p || p === 'novice') return;
    const b = p === 'veteran' ? 60 : 38, c = de(h), avant = vie_(c.endurance);
    for (const k of CLES) c[k] = clamp(Math.max(c[k], b + hasard(-6, 8)), 0, 100);
    if (RACES[h.race].archer) c.tir = Math.min(100, c.tir + 6); else c.tir = Math.max(8, c.tir - 18);
    const f = vie_(c.endurance) / avant; h.pvMax *= f; h.pv = h.pvMax;
    c.n = p === 'veteran' ? hasardEntier(14, 26) : hasardEntier(4, 8); c.rang = rang(h);
    if (p === 'veteran' && !c.cic) c.cic = 1 + h.id % 3;
    ajouterBio(h, p === 'veteran' ? `A survécu à ${c.n} combats, dans une autre vie dont ${ilElle(h)} parle peu.` : 'S\'est déjà battu' + accordE(h) + ', ailleurs.');
  }
  // les mondes d'avant : on devine l'expérience de chacun d'après sa vie
  function completer() {
    for (const h of G.habs.values()) {
      if (h.cbt) continue;
      donner(h);
      const f = clamp((h.tues || 0) * 7 + (h.metier === 'soldat' ? 20 : h.metier === 'chasseur' ? 8 : 0) + (h.heros ? 40 : 0), 0, 78);
      if (f) for (const k of CLES) apprendre(h, k, f * 1.3, f);
      h.cbt.n = (h.tues || 0) * 2;
    }
  }
  const puissance = h => (0.7 + niveau(h) / 45);

  return { STATS, CLES, RANGS, donner, de, val, niveau, rang, nomRang, apprendre, degats, precision, cadence, esquive, seuilRepli, ose, engager, frapper, subir, blessure, victoire, epaule, entrainement, passe, completer, puissance };
})();
