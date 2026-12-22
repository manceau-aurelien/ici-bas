'use strict';
// ===== Ici-Bas · l'arène : duels de champions, prisonniers qui jouent leur vie, guerriers venus des royaumes voisins =====
// Un duel vit dans Arenes.actifs (jamais enregistré). Il avance coup par coup : approche, frappe, parade, chute, second souffle, coup final, verdict.
// h.gloire = { p (prestige), v, d (victoires, défaites), m (morts données), t, rival, rang } ; h.visite = { arene, vil, etat: 'aller' | 'attend' | 'retour', t, res }
// b.champion = { id, nom, vil, an, def } ; b.palmares = [{ an, a, b, g, genre, mort }] ; b.dernier = temps du dernier duel

const Arenes = (() => {
  const G_ = (u, m, f) => u.sexe === 'f' ? f : m, E = accordE, Il = u => G_(u, 'Il', 'Elle');
  const actifs = []; let compteur = 0;
  // le sable, en cases depuis le coin du bâtiment (5 × 4) ; dessin-arene.js utilise les mêmes nombres
  const SABLE = { x: 2.5, y: 2.36, rx: 1.98, ry: 1.02 };
  const centre = b => ({ x: b.x + SABLE.x, y: b.y + SABLE.y });
  const de = v => { const b = v && G.bats.get(v.arene); return b && b.prog >= 1 ? b : null; };
  const combatDe = b => actifs.find(c => c.arene === b.id) || null;
  const combatDeHab = h => h.tache && h.tache.type === 'areneCombat' ? actifs.find(c => c.id === h.tache.c) || null : null;
  const vieDe = h => { const c = combatDeHab(h); return c ? Math.max(0, c.f[c.f[0].h === h ? 0 : 1].vie) : 1; };

  // ---------- le prestige ----------
  const PALIERS = [{ min: 0, n: 'Inconnu des gradins' }, { min: 10, n: 'Remarqué' }, { min: 26, n: 'Applaudi' }, { min: 50, n: 'Champion' }, { min: 85, n: 'Idole des foules' }, { min: 130, n: 'Mythe vivant' }];
  const gloire = h => h.gloire || (h.gloire = { p: 0, v: 0, d: 0, m: 0, t: -999, rival: 0, rang: 0 });
  const prestige = h => h.gloire ? h.gloire.p : 0;
  const rangGloire = p => { let r = 0; PALIERS.forEach((x, i) => { if (p >= x.min) r = i; }); return r; };
  const nomGloire = h => { const n = PALIERS[rangGloire(prestige(h))].n; return h.sexe === 'f' ? n.replace('Inconnu', 'Inconnue').replace('Remarqué', 'Remarquée').replace('Applaudi', 'Applaudie').replace('Champion', 'Championne') : n; };
  function prestigeRoy(r) { const l = []; for (const v of villagesDe(r)) for (const id of v.membres) { const h = G.habs.get(id); if (h && h.gloire) l.push(h.gloire.p); } return Math.round(l.sort((a, b) => b - a).slice(0, 5).reduce((s, x) => s + x, 0)); }
  const SURNOMS = { h: ['le Lion', 'Poing-de-Sable', 'l\'Orage', 'le Dernier Debout', 'Cœur-de-Bronze', 'la Tempête'], f: ['la Lionne', 'Poing-de-Sable', 'l\'Orage', 'la Dernière Debout', 'Cœur-de-Bronze', 'la Tempête'] };
  function gagner(h, q) {
    const g = gloire(h); g.p = clamp(g.p + q, 0, 250); const r = rangGloire(g.p); if (r <= (g.rang || 0)) return; g.rang = r; if (h.mort) return;
    if (r >= 2) ajouterBio(h, `Est devenu${E(h)} « ${nomGloire(h).toLowerCase()} » dans l'arène.`);
    if (r >= 3) { if (!h.titre) h.titre = choisir(SURNOMS[h.sexe]); noter(`${nomComplet(h)}, dit${E(h)} « ${h.titre} », est désormais ${r === 3 ? 'un nom que les gradins scandent' : r === 4 ? 'l\'idole des foules' : 'un mythe vivant'}.`, { type: 'exploit', x: h.x, y: h.y, qui: [h.id], imp: 1 }); Ame.verifierReve(h); }
  }

  // ---------- qui peut entrer sur le sable ----------
  const apte = h => estAdulte(h) && !estVieux(h) && !h.malade && !h.infecte && !h.ordre && !h.groupe && !h.dansBateau && !h.escorte && !h.retour && !h.tenu && !h.mort && h.pv > h.pvMax * 0.72 && h.faim < 0.75 && !Esprit.jurePaix(h);
  const dispo = h => apte(h) && !h.dedans && !h.garde && !(h.tache && ['combattre', 'fuir', 'nager', 'eteindre', 'bagarre', 'noce', 'adieu', 'veillee', 'berceau', 'invention', 'ecouteCiel', 'assemblee', 'areneCombat', 'dormir'].includes(h.tache.type));
  const valeur = h => Combat.niveau(h) + prestige(h) * 0.12;
  // les meilleurs du village : ceux qui savent se battre et ceux qui en ont envie
  function champions(v, sauf) {
    return membresDe(v).filter(h => dispo(h) && h !== sauf && !h.visite && !aTrait(h, 'peureux') && !aTrait(h, 'pacifique')).map(h => [h, valeur(h) + (aTrait(h, 'bagarreur') ? 6 : 0) + (aTrait(h, 'courageux') ? 4 : 0) + (h.metier === 'soldat' ? 5 : 0) + (h.defi ? 40 : 0) - (G.temps - gloire(h).t < AN * 0.8 ? 14 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
  }
  function adversaire(h, l) { const o = l.filter(u => u !== h && (h.gloire ? h.gloire.rival !== u.id || chance(0.25) : true)); return o.length ? choisirPondere(o.map(u => [u, 1 / (1 + Math.abs(valeur(u) - valeur(h)) / 9)])) : null; } // un duel serré plaît mieux qu'une correction

  // ---------- le duel commence ----------
  const ARMES = { humain: 'epee', sylvain: 'epee', nain: 'hacheGuerre', orque: 'couperet' };
  const armeDe = h => { const a = h.eq && h.eq.arme; return a && ['epee', 'hacheGuerre', 'couperet'].includes(a.t) ? a.t : ARMES[h.race]; };
  function lancer(v, b, a, d, genre) {
    const c = { id: ++compteur, arene: b.id, vil: v.id, genre, mort: genre === 'prisonnier', phase: 'appel', t: 0, com: '', tc: 0, ang: 0, sens: chance(0.5) ? 1 : -1, ec: 1.5, attente: 0.8, file: [], spectacle: 0, coups: 0, public: [], f: [], ciel: '', titre: '' };
    for (const h of [a, d]) {
      finTache(h); if (h.dedans) sortir(h); h.defi = 0; h.faim = Math.min(h.faim, 0.25); // on ne se bat pas le ventre vide
      c.f.push({ h, vie: 1, elan: 0, souffle: false, rage: 0, sol: 0, sable: false, pret: false });
      h.tache = c.f[c.f.length - 1].tache = { type: 'areneCombat', t: 0, c: c.id, arme: armeDe(h), coup: null };
    }
    const ch = b.champion && [a, d].find(h => h.id === b.champion.id); if (ch && genre !== 'prisonnier') c.titre = ch.id;
    b.dernier = G.temps; actifs.push(c); convoquer(c, v, b);
    c.nom = `${a.prenom} contre ${d.prenom}`;
    noter(genre === 'prisonnier' ? `À l'arène ${de_(v.nom)}, ${nomComplet(a)} joue sa vie et sa liberté contre ${nomComplet(d)}.` : genre === 'visite' ? `${nomComplet(a)}, ${de_((villageDe(a) || v).nom)}, défie ${nomComplet(d)} dans l'arène ${de_(v.nom)}.` : `Duel à l'arène ${de_(v.nom)} : ${nomComplet(a)} contre ${nomComplet(d)}${c.titre ? ', pour le titre' : ''}.`, { type: 'arene', x: b.x + 2.5, y: b.y + 2, qui: [a.id, d.id] });
    aVoir(b.x + 2.5, b.y + 2.3, [a.id, d.id], `${a.prenom} contre ${d.prenom}, dans l'arène ${de_(v.nom)}.`, 9);
    if (typeof Interface !== 'undefined' && Interface.annonceArene) Interface.annonceArene(c, v, b);
    return c;
  }
  // les places : deux rangs de gradins au fond, et les côtés
  const PLACES = (() => { const l = []; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.09 + i * 0.1025); l.push({ x: SABLE.x + Math.cos(a) * 2.28, y: SABLE.y + Math.sin(a) * 1.3, e: 0.3 }); } for (let i = 0; i < 8; i++) { const a = Math.PI * (1.14 + i * 0.1029); l.push({ x: SABLE.x + Math.cos(a) * 2.42, y: SABLE.y + Math.sin(a) * 1.62, e: 0.62 }); } for (const s of [-1, 1]) for (let i = 0; i < 2; i++) l.push({ x: SABLE.x + s * (2.42 - i * 0.16), y: SABLE.y + 0.12 + i * 0.52, e: 0 }); return l.sort((a, b) => Math.abs(a.x - SABLE.x) + (a.e > 0.4 ? 0.35 : a.e ? 0 : 3) - Math.abs(b.x - SABLE.x) - (b.e > 0.4 ? 0.35 : b.e ? 0 : 3)); })(); // les meilleures places d'abord, face au sable
  function convoquer(c, v, b) {
    const poids = u => !estAdulte(u) || estVieux(u) ? 0 : u.conjoint ? 2 : 1; // les couples passent la soirée chez eux s'il reste d'autres spectateurs
    const pris = new Set(c.public.map(p => p.i)), libres = PLACES.map((_, i) => i).filter(i => !pris.has(i)); if (!libres.length) return;
    let n = 0; const max = PLACES.length - c.public.length, travaille = u => estAdulte(u) && !estVieux(u), bras = membresDe(v).filter(travaille).length; let adultes = Math.max(2, Math.round(bras * (c.mort ? 0.5 : 0.36))) - c.public.filter(p => { const u = G.habs.get(p.id); return u && travaille(u); }).length; // les champs n'attendent pas : enfants et anciens d'abord
    const l = membresDe(v).filter(u => Scenes.libre(u) && !estBebe(u) && age(u) > 4 && !(c.mort && estEnfant(u)) && !u.tache?.c && dist2(u.x, u.y, b.x + 2.5, b.y + 2) < 900).sort((x, y) => poids(x) - poids(y)); // pas d'enfant quand une vie est en jeu
    for (const u of G.habs.values()) if (u.visite && u.visite.arene === b.id && u.visite.etat === 'attend' && !c.f.some(x => x.h === u)) l.unshift(u);
    for (const u of l) { if (n >= max || !libres.length) break; if (travaille(u) && !u.visite && adultes-- <= 0) continue; const i = libres.shift(), p = PLACES[i]; finTache(u); u.tache = { type: 'areneGradin', t: 0, c: c.id, x: b.x + p.x, y: b.y + p.y, e: p.e }; c.public.push({ id: u.id, i }); n++; }
  }
  const assis = c => c.public.map(p => G.habs.get(p.id)).filter(u => u && u.tache && u.tache.type === 'areneGradin' && u.tache.la);
  function foule(c, humeur, force = 0.5) { // la foule réagit ; de temps en temps, quelqu'un crie
    const l = assis(c), b = G.bats.get(c.arene); if (!b) return;
    const g = { joie: ['bras_haut', 'applaudit', 'saute'], oh: ['bras_haut', 'peur', 'pointe'], hue: ['poing', 'bras', 'non'], silence: ['tete'], salut: ['applaudit', 'coucou'] }[humeur];
    for (const u of l) if (chance(force)) { Ame.geste(u, choisir(g), hasard(1, 1.8)); if (humeur !== 'silence') Ame.emouvoir(u, humeur === 'hue' ? 'colere' : humeur === 'oh' ? 'surprise' : 'joie', 2.5); }
    Son.jouer(humeur === 'hue' ? 'hue' : 'foule', b.x + 2.5, b.y + 2, humeur === 'oh' ? 0.6 : 0.9);
    if (l.length && chance(0.42)) { const u = choisir(l), x = c.f[chance(0.5) ? 0 : 1].h; Ame.dire(u, choisir({ joie: [`${x.prenom} ! ${x.prenom} !`, 'ENCORE !', 'Tu as vu ça ? TU AS VU ÇA ?', 'Je le savais ! J\'ai parié deux pains !'], oh: ['OOOOH !', 'À gauche ! TA GAUCHE !', 'Ça a dû faire mal.', 'Ne regarde pas. Si, regarde !'], hue: ['BOUUUH !', 'Tricheur !', 'Bats-toi !'], silence: ['…'], salut: [`Vas-y, ${x.prenom} !`, 'Assieds-toi, je ne vois rien !', 'Deux pains sur ' + x.prenom + ' !'] }[humeur]), { ton: humeur === 'silence' ? 'murmure' : 'crie', d: 1.5 }); }
  }
  const dire = (c, txt) => { c.com = txt; c.tc = 0; };
  const mot = (h, txt, coul, gros) => Effets.ajouter('mot', h.x, h.y - 0.95, { c: txt, coul: coul || '#fff2c4', gros: gros || 1 });
  const jouerCoup = (h, type, d) => { if (h.tache && h.tache.type === 'areneCombat') h.tache.coup = { type, t: 0, d }; };
  const plus = (c, t, f) => c.file.push({ t, f });

  // ---------- les coups ----------
  // d : dégâts ; esq, par : ce que ça change pour l'autre ; sol : chance de le mettre à terre ; ph : ce que dit le crieur
  const COUPS = {
    frappe: { d: 1, esq: 0, par: 0, sol: 0.03, ph: (a, b) => [`${a} frappe !`, `${a} avance et frappe.`, `Un coup sec de ${a}.`] },
    enchaine: { d: 0.55, esq: -0.02, par: 0.04, sol: 0.02, ph: (a, b) => [`${a} enchaîne ! Une, deux, trois !`, `${a} ne laisse plus respirer ${b}.`] },
    charge: { d: 1.25, esq: 0.1, par: -0.08, sol: 0.24, ph: (a, b) => [`${a} CHARGE ! Le sable vole.`, `${a} baisse la tête et fonce sur ${b} !`] },
    lourd: { d: 1.85, esq: 0.16, par: -0.12, sol: 0.3, ph: (a, b) => [`${a} lève son arme très haut…`, `${a} prend tout son élan…`, `Oh. ${a} prépare quelque chose…`] },
    balayage: { d: 0.5, esq: 0.05, par: -0.15, sol: 0.6, ph: (a, b) => [`${a} se baisse et fauche les jambes !`, `${a} vise les chevilles de ${b} !`] },
    sable: { d: 0.25, esq: -0.1, par: -0.3, sol: 0.05, ph: (a, b) => [`${a} jette une poignée de sable ! Est-ce permis ?`, `Du sable dans les yeux de ${b} ! Les gradins hurlent.`] },
    provoque: { d: 0, ph: (a, b) => [`${a} ouvre les bras. « Viens ! »`, `${a} fait signe à ${b} d'approcher.`, `${a} salue la foule. En plein combat.`] }
  };
  const force_ = h => (RACES[h.race].force * 0.42 + 2.5) * Combat.degats(h) * (1 + (Equipement.force(h) - 1) * 0.45) * (h.heros ? 1.2 : 1) * (aTrait(h, 'robuste') ? 1.06 : 1);
  const resiste = h => h.pvMax * 0.5 + 16 + Equipement.rangDe(h, 'armure') * 3;

  function prochainCoup(c) {
    const [x, y] = c.f, w = f => Math.max(0.15, 1 + Combat.val(f.h, 'melee') * 0.006 + f.elan * 0.14 + (f.rage > 0 ? 0.6 : 0) + (aTrait(f.h, 'rapide') ? 0.15 : 0) - (f.sol > 0 ? 9 : 0));
    const i = chance(w(x) / (w(x) + w(y))) ? 0 : 1, A = c.f[i], D = c.f[1 - i], a = A.h, d = D.h, T = t => aTrait(a, t);
    if (D.sol > 0 && (T('genereux') || T('sage') || T('pacifique') || chance(0.35))) { if (chance(0.5)) { dire(c, `${a.prenom} recule d'un pas et attend que ${d.prenom} se relève. Respect.`); c.spectacle += 1; foule(c, 'joie', 0.4); } c.attente = 0.7; return; }
    const m = choisirPondere([['frappe', 5], ['enchaine', 1.3 + A.elan * 0.6 + Combat.val(a, 'melee') * 0.012], ['charge', 1.1 + (T('courageux') ? 0.8 : 0) + (T('bagarreur') ? 0.8 : 0) + (a.race === 'orque' ? 0.7 : 0)], ['lourd', 1 + (T('robuste') ? 0.9 : 0) + (['orque', 'nain'].includes(a.race) ? 0.7 : 0) + (A.rage > 0 ? 1 : 0)],
      ['balayage', 0.8 + (T('habile') ? 0.9 : 0) + (T('rapide') ? 0.7 : 0)], ['sable', A.sable || T('genereux') || T('sage') ? 0 : 0.18 + (T('bagarreur') ? 0.3 : 0) + (A.vie < 0.4 ? 0.3 : 0)], ['provoque', c.coups > 2 && !D.sol ? 0.25 + (T('ambitieux') ? 0.4 : 0) + (A.elan > 1 ? 0.4 : 0) : 0]]);
    const k = COUPS[m]; c.coups++;
    if (m !== 'frappe' || chance(0.4)) dire(c, choisir(k.ph(a.prenom, d.prenom)));
    switch (m) {
      case 'frappe': c.ec = 0.78; plus(c, 0.22, () => jouerCoup(a, 'frappe', 0.5)); plus(c, 0.42, () => resoudre(c, i, k)); c.attente = hasard(0.85, 1.25); break;
      case 'enchaine': c.ec = 0.74; for (let n = 0; n < 3; n++) { plus(c, 0.2 + n * 0.34, () => jouerCoup(a, 'frappe', 0.32)); plus(c, 0.34 + n * 0.34, () => resoudre(c, i, k)); } c.attente = 1.6; break;
      case 'charge': c.ec = 2.5; plus(c, 0.42, () => { c.ec = 0.62; c.vif = 0.45; jouerCoup(a, 'charge', 0.5); Son.jouer('coup', a.x, a.y, 0.6); }); plus(c, 0.5, () => Effets.ajouter('poussiere', a.x, a.y, { n: 8, r: 0.35 })); plus(c, 0.78, () => { resoudre(c, i, k); Effets.secousse(1); }); c.attente = 1.5; break;
      case 'lourd': c.ec = 0.95; plus(c, 0.1, () => { jouerCoup(a, 'lourd', 1.05); mot(a, '…', '#ffd27a', 1.3); }); plus(c, 0.78, () => { resoudre(c, i, k); Effets.secousse(1.8); Effets.ajouter('poussiere', d.x, d.y, { n: 12, r: 0.5 }); Son.jouer('impact', d.x, d.y); }); c.attente = 1.75; break;
      case 'balayage': c.ec = 0.72; plus(c, 0.18, () => jouerCoup(a, 'balayage', 0.55)); plus(c, 0.42, () => { resoudre(c, i, k); Effets.ajouter('terre', d.x, d.y, { n: 6 }); }); c.attente = 1.3; break;
      case 'sable': A.sable = true; c.ec = 0.95; plus(c, 0.15, () => { jouerCoup(a, 'sable', 0.5); Effets.ajouter('terre', (a.x + d.x) / 2, a.y - 0.4, { n: 14 }); }); plus(c, 0.35, () => { resoudre(c, i, k); D.aveugle = 2.2; mot(d, 'Mes yeux !', '#ffd0a0'); }); foule(c, 'hue', 0.8); c.spectacle -= 1; c.attente = 1.1; break;
      case 'provoque': jouerCoup(a, 'provoque', 1.1); Ame.dire(a, choisir(['Viens !', 'C\'est tout ?', 'Ma grand-mère frappe plus fort !', 'Je m\'ennuie !', 'Encore !']), { ton: 'crie', d: 1.3 }); A.elan++; c.spectacle += 1; foule(c, 'joie', 0.6); c.attente = 1.4; break;
    }
  }
  function resoudre(c, i, k, contre) {
    if (c.phase !== 'lutte') return;
    const A = c.f[i], D = c.f[1 - i], a = A.h, d = D.h, g = Combat.val(d, 'garde');
    Combat.apprendre(a, 'melee', 0.55); Combat.apprendre(d, 'garde', 0.5); Combat.apprendre(a, 'sangfroid', 0.12); Combat.apprendre(d, 'sangfroid', 0.14);
    if (!(D.sol > 0)) {
      const aveugle = D.aveugle > 0 ? 0.12 : 0, pe = clamp(0.07 + g * 0.0044 + (k.esq || 0) - aveugle, 0.02, 0.55), pp = clamp(0.11 + g * 0.0032 + (k.par || 0) - aveugle, 0.02, 0.45), r = alea();
      if (r < pe) {
        jouerCoup(d, 'esquive', 0.45); mot(d, 'esquivé', '#cfe6ff'); A.elan = 0; c.spectacle += 0.5; Effets.ajouter('poussiere', d.x, d.y, { n: 3, r: 0.2 });
        if (chance(0.45)) dire(c, choisir([`${d.prenom} s'efface d'un pas.`, `Dans le vide ! ${d.prenom} n'est plus là.`, `${d.prenom} plonge sous le coup !`]));
        if (!contre && chance(0.2 + g * 0.0035)) { plus(c, 0.3, () => { jouerCoup(d, 'frappe', 0.36); mot(d, 'CONTRE !', '#ffd76a', 1.15); dire(c, `Contre-attaque de ${d.prenom} !`); }); plus(c, 0.46, () => resoudre(c, 1 - i, { d: 1.15, sol: 0.12 }, true)); c.attente += 0.6; c.spectacle += 1; }
        return;
      }
      if (r < pe + pp) {
        jouerCoup(d, 'parade', 0.4); mot(d, 'paré', '#e6eefc'); Effets.ajouter('etincelles', (a.x + d.x) / 2, (a.y + d.y) / 2 - 0.45, { n: 9 }); Son.jouer('epee', d.x, d.y); D.vie -= 0.012; A.elan = Math.max(0, A.elan - 1); c.spectacle += 0.4;
        if (chance(0.35)) dire(c, choisir([`Parade ! Les lames chantent.`, `${d.prenom} tient bon.`, `Fer contre fer !`]));
        if (!contre && chance(0.1 + g * 0.0022)) { plus(c, 0.26, () => { jouerCoup(d, 'frappe', 0.36); mot(d, 'RIPOSTE !', '#ffd76a', 1.1); }); plus(c, 0.42, () => resoudre(c, 1 - i, { d: 1, sol: 0.06 }, true)); c.attente += 0.5; }
        return;
      }
    }
    const eclat = chance(0.07 + Combat.val(a, 'melee') * 0.0013 + (A.rage > 0 ? 0.1 : 0));
    let q = force_(a) / resiste(d) * 1.02 * k.d * hasard(0.8, 1.22) * (1 + Math.min(4, A.elan) * 0.05) * (A.rage > 0 ? 1.25 : 1) * (eclat ? 1.7 : 1) * (D.sol > 0 ? 0.8 : 1);
    D.vie -= q; A.elan++; D.elan = 0; c.spectacle += 0.3; Combat.apprendre(d, 'endurance', Math.min(1.6, q * 7));
    d.touche = 0.2; jouerCoup(d, 'touche', 0.4); Effets.ajouter('choc', d.x, d.y - 0.45, {}); Son.jouer('coup', d.x, d.y, 0.9);
    const dx = (d.x - a.x) || 0.01, l = Math.hypot(dx, d.y - a.y) || 1; D.px = dx / l * (0.18 + q); D.py = (d.y - a.y) / l * (0.1 + q * 0.5);
    if (eclat) { mot(a, 'COUP D\'ÉCLAT !', '#ffcf4a', 1.35); Effets.secousse(2.4); Effets.ajouter('etincelles', d.x, d.y - 0.4, { n: 16 }); dire(c, choisir([`QUEL COUP ! ${d.prenom} vacille !`, `Oh ! ${a.prenom} vient de faire trembler les gradins !`, `Celui-là, on en parlera longtemps !`])); foule(c, 'oh', 0.9); c.spectacle += 2.5; }
    if (D.vie <= 0) { coupFinal(c, i); return; }
    if (!(D.sol > 0) && chance((k.sol || 0) + (eclat ? 0.25 : 0))) { D.sol = 1.5; jouerCoup(d, 'sol', 1.5); mot(d, 'À TERRE !', '#ffb59a', 1.2); Effets.ajouter('poussiere', d.x, d.y, { n: 10, r: 0.4 }); dire(c, choisir([`${d.prenom} est à terre !`, `${d.prenom} mord le sable !`])); foule(c, 'oh', 0.7); c.spectacle += 1; }
    if (D.vie < 0.34 && !D.souffle && chance(0.34 + Combat.val(d, 'sangfroid') * 0.005 + (aTrait(d, 'courageux') ? 0.2 : 0) + (d.captif ? 0.12 : 0))) {
      D.souffle = true; plus(c, 0.9, () => { if (c.phase !== 'lutte') return; D.vie = Math.min(0.55, D.vie + 0.17); D.rage = 5; D.sol = 0; D.elan = 1; jouerCoup(d, 'provoque', 1); mot(d, 'SECOND SOUFFLE !', '#ff9a5a', 1.4); Effets.ajouter('etoiles', d.x, d.y - 0.4, { n: 14, r: 0.5 }); Effets.secousse(1.2); Ame.emouvoir(d, 'colere', 5); dire(c, choisir([`${d.prenom} crache du sable et sourit. Ce n'est pas fini !`, `Impossible ! ${d.prenom} se redresse !`, d.captif ? `${d.prenom} pense à chez ${G_(d, 'lui', 'elle')}. ${Il(d)} se relève.` : `On scande son nom. ${d.prenom} se relève !`])); foule(c, 'joie', 1); c.spectacle += 3; }); c.attente += 1.3;
    }
  }
  function coupFinal(c, i) {
    const a = c.f[i].h, d = c.f[1 - i].h; c.gagne = i; c.phase = 'chute'; c.t = 0; c.file.length = 0; c.f[1 - i].vie = 0;
    jouerCoup(a, 'frappe', 0.6); jouerCoup(d, 'sol', 99); mot(a, choisir(['LE COUP FINAL !', 'TERMINÉ !', 'KO !']), '#ffe27a', 1.6);
    Effets.ralenti(1.5, 0.32); Effets.secousse(4); Effets.ajouter('poussiere', d.x, d.y, { n: 22, r: 0.8 }); Effets.ajouter('etincelles', d.x, d.y - 0.4, { n: 18 }); Son.jouer('gong', d.x, d.y);
    dire(c, choisir([`${d.prenom} tombe. Et ne se relève pas.`, `C'est fini ! ${a.prenom} est ${G_(a, 'le dernier', 'la dernière')} debout !`, `Le sable retombe. ${a.prenom} est toujours là.`])); foule(c, 'oh', 1);
  }

  // ---------- un pas de duel ----------
  caseOccupee = i => { if (!actifs.length) return false; const x = caseX(i), y = caseY(i); for (const c of actifs) { const b = G.bats.get(c.arene); if (b && x >= b.x && x < b.x + 5 && y >= b.y && y < b.y + 4) return true; } return false; };
  function maj(dt) {
    for (let n = actifs.length - 1; n >= 0; n--) { const c = actifs[n]; try { if (majCombat(c, dt)) finir(c); } catch (e) { erreurSim('arène', e); finir(c); } }
  }
  function finir(c) {
    const k = actifs.indexOf(c); if (k >= 0) actifs.splice(k, 1); c.phase = 'fini';
    for (const f of c.f) if (f.h.tache && f.h.tache.type === 'areneCombat' && f.h.tache.c === c.id) finTache(f.h);
    for (const p of c.public) { const u = G.habs.get(p.id); if (u && u.tache && u.tache.type === 'areneGradin' && u.tache.c === c.id) finTache(u); }
    if (c.libre && c.libre.captif) Captifs.liberer(c.libre, 'bravoure'); // il quitte le sable, et personne ne l'arrête
  }
  // le sable est aux deux adversaires : les passants sont poussés vers le bord, et font le tour
  function ecarter(c, b, dt) {
    const o = centre(b); c.tEcart = (c.tEcart || 0) - dt;
    if (c.tEcart <= 0) { c.tEcart = 0.25; c.genants = []; for (const u of G.habs.values()) { if (u.dedans || u.mort || u === c.f[0].h || u === c.f[1].h || Math.abs(u.x - o.x) > 2.4 || Math.abs(u.y - o.y) > 1.6) continue; const t = u.tache; if (t && (t.type === 'areneGradin' && t.la || ['combattre', 'fuir'].includes(t.type))) continue; c.genants.push(u); if (t && t.type === 'flaner') finTache(u); u.ch = null; } }
    for (const u of c.genants) { const dx = (u.x - o.x) / (SABLE.rx + 0.45), dy = (u.y - o.y) / (SABLE.ry + 0.45), d = Math.hypot(dx, dy); if (d >= 1) continue; const l = Math.hypot(dx * SABLE.rx, dy * SABLE.ry) || 1, vx = d < 0.05 ? 0 : dx * SABLE.rx / l, vy = d < 0.05 ? 1 : dy * SABLE.ry / l; u.x += vx * 2.8 * dt; u.y += vy * 2.8 * dt; u.dir = vx < 0 ? -1 : 1; }
  }
  function majCombat(c, dt) {
    const b = G.bats.get(c.arene), v = G.vils.get(c.vil); if (!b || !v) { c.raison = 'plus d\'arène'; return true; }
    const [X, Y] = c.f, mort = c.phase === 'triomphe' || c.phase === 'mise';
    for (const f of c.f) { const h = f.h, t = h.tache; if (h.mort || (t && t.type === 'areneCombat' && t.c === c.id)) continue; if (h.dedans || h.groupe || h.ordre || h.tenu || h.dansBateau || (t && ['combattre', 'fuir', 'nager', 'emmene', 'evasion'].includes(t.type))) continue; if (t) finTache(h); h.garde = false; h.tache = f.tache; }
    for (const f of c.f) if ((f.h.mort && !mort) || (!f.h.mort && !(f.h.tache && f.h.tache.type === 'areneCombat' && f.h.tache.c === c.id))) { c.raison = (f.h.mort ? 'mort' : (f.h.tache || {}).type || 'rien') + ' en ' + c.phase + (f.h.captif ? ' captif ' + f.h.captif.etat : ''); if (c.phase !== 'appel' && c.phase !== 'triomphe') noter(`Le duel de l'arène ${de_(v.nom)} est interrompu.`, { type: 'arene', x: b.x + 2.5, y: b.y + 2 }); return true; }
    c.t += dt; c.tc += dt; if (c.phase !== 'appel' && !mort) ecarter(c, b, dt);
    for (const f of c.f) { if (f.h.tache && f.h.tache.coup && (f.h.tache.coup.t += dt) > f.h.tache.coup.d) f.h.tache.coup = null; }
    const o = centre(b);
    switch (c.phase) {
      case 'appel':
        if (Math.floor(c.t) !== Math.floor(c.t - dt) && Math.floor(c.t) % 2 === 0) convoquer(c, v, b);
        if (X.pret && Y.pret && c.t > 9) { c.phase = 'salut'; c.t = 0; Son.jouer('tambours', o.x, o.y); presenter(c, v, 0); }
        return c.t > 55;
      case 'salut':
        placer(c, o, dt, 2.5, 1.6);
        if (!c.p2 && c.t > 1.9) { c.p2 = 1; presenter(c, v, 1); }
        if (c.t > 3.9) { c.phase = 'lutte'; c.t = 0; c.ec = 1.4; Son.jouer('gong', o.x, o.y); dire(c, choisir(['Que le sable décide !', 'BATTEZ-VOUS !', 'Personne ne respire. C\'est parti !'])); for (const f of c.f) mot(f.h, '⚔️', '#fff', 1.2); }
        return false;
      case 'lutte': {
        for (const f of c.f) { if (f.rage > 0) f.rage -= dt; if (f.aveugle > 0) f.aveugle -= dt; if (f.sol > 0 && (f.sol -= dt) <= 0) { f.sol = 0; jouerCoup(f.h, 'releve', 0.4); } }
        c.ang += dt * 0.34 * c.sens; if (chance(dt * 0.16)) c.sens *= -1; if (c.vif > 0) c.vif -= dt;
        placer(c, o, dt, c.ec, c.vif > 0 ? 7 : 2.1);
        for (let k = c.file.length - 1; k >= 0; k--) { const e = c.file[k]; e.t -= dt; if (e.t <= 0) { c.file.splice(k, 1); e.f(); if (c.phase !== 'lutte') return false; } }
        c.attente -= dt;
        if (c.attente <= 0 && !c.file.length) { if (c.t > 32) { const i = X.vie >= Y.vie ? 0 : 1; c.ec = 0.7; coupFinal(c, i); return false; } c.ec = hasard(1.05, 1.6); prochainCoup(c); }
        return false;
      }
      case 'chute': {
        const a = c.f[c.gagne].h, d = c.f[1 - c.gagne].h; a.anim = 'idle'; d.anim = 'idle';
        if (c.t < 2) return false;
        if (c.mort) { c.phase = 'verdict'; c.t = 0; const ch = G.habs.get(v.chef); c.juge = ch && ch !== a && ch !== d ? ch : null; dire(c, `${d.prenom} est à la merci ${de_(a.prenom)}. ${c.juge ? c.juge.prenom + ' lève la main…' : 'La foule retient son souffle…'}`); Ame.geste(d, 'peur', 3); foule(c, 'oh', 0.6); return false; }
        const accident = chance(0.022); return conclure(c, v, b, accident);
      }
      case 'verdict': {
        const a = c.f[c.gagne].h, d = c.f[1 - c.gagne].h;
        if (c.t > 1.1 && !c.cri) { c.cri = 1; const l = assis(c); for (const u of l.slice(0, 5)) if (chance(0.6)) Ame.dire(u, aTrait(u, 'genereux') || aTrait(u, 'pacifique') || aTrait(u, 'sage') || (c.spectacle > 12 && chance(0.6)) ? choisir(['Grâce !', 'Laisse-le vivre !', 'ASSEZ !']).replace('Laisse-le', G_(d, 'Laisse-le', 'Laisse-la')) : choisir(['Finis-en !', 'Achève !', 'Le sable a soif !']), { ton: 'crie', d: 1.8 }); }
        if (c.t < 4.2) return false;
        // le courage émeut, le peuple compte, et le ciel a parfois son mot à dire
        const grace = c.ciel ? (c.ciel === 'grace' ? 1 : 0) : clamp({ orque: 0.22, humain: 0.3, nain: 0.36, sylvain: 0.97 }[v.race] + Math.min(0.18, c.spectacle * 0.007) + (aTrait(a, 'genereux') || aTrait(a, 'pacifique') ? 0.2 : 0) + (c.juge && (aTrait(c.juge, 'sage') || aTrait(c.juge, 'genereux')) ? 0.14 : 0) + prestige(d) * 0.002, 0.05, 0.97);
        if (chance(grace)) { dire(c, c.ciel === 'grace' ? 'Un rai de lumière traverse l\'arène. Grâce !' : choisir([`Le pouce se lève. ${d.prenom} vivra.`, `${a.prenom} baisse son arme et tend la main.`])); foule(c, 'joie', 0.8); return conclure(c, v, b, false); }
        c.phase = 'mise'; c.t = 0; dire(c, `Le pouce se baisse. ${a.prenom} lève son arme.`); jouerCoup(a, 'lourd', 1); return false;
      }
      case 'mise': if (c.t < 0.8) return false; return conclure(c, v, b, true);
      case 'triomphe': {
        const a = c.f[c.gagne].h; if (a.mort) return true;
        if (a.tache && !a.tache.coup) jouerCoup(a, 'triomphe', 1.6);
        const d = c.f[1 - c.gagne].h; if (!c.tue && !c.leve && c.t > 1.9) { c.leve = 1; jouerCoup(d, 'releve', 0.9); if (!c.f[c.gagne].sable) { Ame.dire(d, choisir(['Beau combat.', 'La prochaine fois…', 'Tu frappes comme une porte.', 'Aide-moi à me lever. Doucement.'])); } }
        if (chance(dt * 1.6)) foule(c, 'joie', 0.6); if (chance(dt * 5)) Effets.ajouter('confettis', o.x + hasard(-1.4, 1.4), o.y - 0.5, { n: 5 });
        return c.t > 4.6;
      }
    }
    return true;
  }
  function presenter(c, v, i) {
    const h = c.f[i].h, g = gloire(h), w = villageDe(h); jouerCoup(h, 'triomphe', 1.5); foule(c, 'salut', 0.7);
    dire(c, `${i ? 'Face à ' + G_(c.f[0].h, 'lui', 'elle') : 'Voici'} : ${nomComplet(h)}${h.titre ? ', « ' + h.titre + ' »' : ''}, ${h.captif ? `${G_(h, 'prisonnier', 'prisonnière')}${h.captif.orig.nomVil ? ' ' + de_(h.captif.orig.nomVil) : ''}` : w && w.id !== v.id ? G_(h, 'venu ', 'venue ') + de_(w.nom) : c.titre === h.id ? G_(h, 'champion', 'championne') + ' en titre' : Combat.nomRang(h).toLowerCase()}${g.v ? `, ${accord(g.v, 'victoire')}` : ', première fois sur le sable'} !`);
  }
  // les deux tournent l'un autour de l'autre
  function placer(c, o, dt, ec, v) {
    c.f.forEach((f, i) => {
      const h = f.h, s = i ? 1 : -1; let tx = o.x + Math.cos(c.ang) * s * ec / 2, ty = o.y + Math.sin(c.ang) * s * ec / 2 * 0.5;
      if (f.sol > 0) { tx = h.x; ty = h.y; }
      if (f.px) { h.x += f.px * Math.min(1, dt * 7); h.y += f.py * Math.min(1, dt * 7); f.px *= 1 - Math.min(1, dt * 7); f.py *= 1 - Math.min(1, dt * 7); if (Math.abs(f.px) < 0.01) f.px = 0; }
      const nx = (tx - o.x) / SABLE.rx, ny = (ty - o.y) / SABLE.ry, r = Math.hypot(nx, ny); if (r > 0.86) { tx = o.x + nx / r * 0.86 * SABLE.rx; ty = o.y + ny / r * 0.86 * SABLE.ry; }
      const d = dist(h.x, h.y, tx, ty), p = Math.min(d, v * dt); h.marche = p > 0.012; if (d > 0.001) { h.x += (tx - h.x) / d * p; h.y += (ty - h.y) / d * p; } h.pasAnim += p * 7;
      h.anim = 'duel'; h.dir = c.f[1 - i].h.x > h.x ? 1 : -1;
    });
  }

  // ---------- la fin : ce que ça change ----------
  function conclure(c, v, b, tue) {
    const W = c.f[c.gagne], L = c.f[1 - c.gagne], w = W.h, l = L.h, gw = gloire(w), gl = gloire(l), sp = Math.max(0, c.spectacle), ecart = valeur(l) - valeur(w);
    const rw = royDe(w), rl = royDe(l), hote = G.roys.get(v.roy);
    c.tue = tue; c.phase = 'triomphe'; c.t = 0; jouerCoup(w, 'triomphe', 1.6); Son.jouer('fanfare', w.x, w.y);
    gw.v++; gl.d++; gw.t = gl.t = G.temps; gw.rival = l.id; gl.rival = w.id; if (tue) gw.m++;
    // l'expérience : un vrai combat, pour les deux
    Combat.victoire(w, l); for (const k of ['melee', 'garde', 'sangfroid', 'endurance']) Combat.apprendre(l, k, 1.7);
    w.cbt.n++; l.cbt.n++;
    gagner(w, clamp(5 + prestige(l) * 0.14 + ecart * 0.16 + sp * 0.34, 3, 26)); gagner(l, clamp(1 + sp * 0.2 - (W.vie > 0.75 ? 2 : 0), -2, 7));
    w.pv = Math.min(w.pv, w.pvMax * clamp(0.55 + W.vie * 0.45, 0.55, 1)); if (!tue) l.pv = Math.max(2, l.pvMax * hasard(0.34, 0.5));
    Ame.emouvoir(w, 'fierte', 10); w.humeur = Math.min(100, w.humeur + 14);
    ajouterBio(w, tue ? `A tué ${nomComplet(l)} dans l'arène ${de_(v.nom)}.` : `A vaincu ${nomComplet(l)} dans l'arène ${de_(v.nom)}.`); if (!tue) ajouterBio(l, `A perdu contre ${nomComplet(w)} dans l'arène ${de_(v.nom)}${sp > 11 ? ', après un combat dont on parle encore' : ''}.`);
    (b.palmares || (b.palmares = [])).push({ an: annee(), g: nomComplet(w), p: nomComplet(l), gi: w.id, pi: l.id, genre: c.genre, mort: tue ? 1 : 0 }); b.tour = c.genre; if (b.palmares.length > 16) b.palmares.shift(); b.combats = (b.combats || 0) + 1; if (tue) b.morts = (b.morts || 0) + 1;
    // le titre
    if (c.genre !== 'prisonnier') {
      const ch = b.champion, vivant = ch && G.habs.get(ch.id);
      if (ch && ch.id === w.id) { ch.def++; dire(c, `${w.prenom} garde son titre ! ${accord(ch.def, 'défense')}.`); }
      else if (!vivant || ch.id === l.id || valeur(w) > valeur(vivant) + 6) {
        b.champion = { id: w.id, nom: nomComplet(w), vil: w.vil, an: annee(), def: 0 }; gagner(w, 5); const ext = w.vil !== v.id;
        noter(ext ? `Le titre ${de_(v.nom)} s'en va : ${nomComplet(w)} l'emporte à ${(villageDe(w) || v).nom}.` : `${nomComplet(w)} est ${G_(w, 'le nouveau champion', 'la nouvelle championne')} de l'arène ${de_(v.nom)}.`, { type: 'arene', x: w.x, y: w.y, qui: [w.id], imp: 1 }); dire(c, `${w.prenom} est ${G_(w, 'le nouveau champion', 'la nouvelle championne')} !`); ajouterBio(w, `Est devenu${E(w)} ${G_(w, 'champion', 'championne')} de l'arène ${de_(v.nom)}.`);
      } else dire(c, `Victoire de ${w.prenom} !`);
    } else if (!tue) dire(c, w.captif ? `${w.prenom} a gagné sa liberté !` : `Victoire de ${w.prenom} !`);
    // entre eux, et dans les gradins
    if (!tue) { const tr = W.sable; Ame.attacher(l, w, tr ? -14 : 10); Ame.attacher(w, l, 8); Ame.souvenir(l, 'arene', tr ? `${w.prenom} m'a jeté du sable dans les yeux. Tout le monde l'a vu.` : `J'étais par terre, et ${w.prenom} m'a tendu la main. Les gradins criaient nos deux noms.`, tr ? -6 : 6, { qui: w.id }); }
    Ame.souvenir(w, 'arene', tue ? `${l.prenom} me regardait encore. La foule criait. Moi, je n'entendais rien.` : `J'ai levé les bras, et le bruit m'est tombé dessus comme la pluie.`, tue ? -5 : 8, { qui: l.id });
    const temoins = assis(c); for (const u of temoins) { Combat.apprendre(u, 'sangfroid', 0.4, 16); u.humeur = clamp(u.humeur + (tue ? (u.race === 'orque' ? 4 : -4) : 7), 0, 100); if (u.ame && !estBebe(u)) Ame.attacher(u, w, 3); }
    if (sp > 9 || tue || c.genre === 'visite') Recits.courir('arene', w, l, { x: w.x, y: w.y, tue, lieu: v.nom }, tue ? 3 : 2 + Math.min(1.5, sp * 0.08));
    if (!tue) noter(`${nomComplet(w)} l'emporte sur ${nomComplet(l)} à l'arène ${de_(v.nom)}${sp > 13 ? ', au bout d\'un combat de légende' : ''}.`, { type: 'arene', x: w.x, y: w.y, qui: [w.id, l.id], imp: sp > 13 || G.favoris.has(w.id) || G.favoris.has(l.id) ? 1 : 0 });
    // entre royaumes : l'honneur rapproche, la mort d'un invité se paie
    if (rw && rl && rw !== rl) { const q = tue ? -30 : 6; for (const [x, y] of [[rw, rl], [rl, rw]]) x.relations[y.id] = clamp((x.relations[y.id] || 0) + q, -100, 100); if (tue && c.genre === 'visite') { (rl.affronts || (rl.affronts = {}))[rw.id] = annee(); if (chance(CULTURES[rl.race].guerre * 9) && !enGuerre(rl, rw) && !lies(rl, rw)) declarerGuerre(rl, rw, `venger ${l.prenom}, mort${E(l)} dans l'arène`); } }
    for (const h of [w, l]) if (h.visite) { h.visite.etat = 'retour'; h.visite.res = h === w ? 'v' : 'd'; }
    if (tue) { const cause = `dans l'arène ${de_(v.nom)}, de la main ${de_(nomComplet(w))}`; w.tues++; mourir(l, cause, w); foule(c, v.race === 'orque' ? 'joie' : 'silence', 0.8); }
    else foule(c, 'joie', 1);
    // le prisonnier
    if (c.genre === 'prisonnier') { const p = c.f[0].h; if (w === p) c.libre = p; else if (!tue && p.captif) { p.captif.arene = 0; p.captif.fin = G.temps + AN * hasard(0.8, 1.4); p.captif.bon++; } }
    return false;
  }

  // ---------- la vie de l'arène (chaque seconde, pour un village) ----------
  const REPOS = { orque: 4.2, humain: 5.2, nain: 5.6, sylvain: 7 }; // en jours : environ un grand duel par an, sinon les champs et les berceaux en souffrent
  function majVillage(v, membres) {
    const b = de(v), jour = Math.floor(G.temps / JOUR);
    if (v._jourGloire !== jour) { v._jourGloire = jour; for (const h of membres) if (h.gloire && h.gloire.p > 0) h.gloire.p = Math.max(0, h.gloire.p - 0.05 - h.gloire.p * 0.004); } // la gloire s'use si l'on ne remonte pas sur le sable
    if (!b) return;
    if (v._jourVisite !== jour && heureJour() > 0.3) { v._jourVisite = jour; inviter(v, b); }
    const hj = heureJour(); if (combatDe(b) || hj < 0.36 || hj > 0.64 || v.menace || v.feux || v.fete > 0 || G.meteo.pluie > 0.55 || (v._siege || 0) > G.temps || v.res.nourriture < membres.length * 0.7) return;
    const depuis = G.temps - (b.dernier || 0), r = G.roys.get(v.roy);
    // un guerrier venu d'ailleurs attend son adversaire : l'invité passe d'abord
    const inv = [...G.habs.values()].find(h => h.visite && h.visite.arene === b.id && h.visite.etat === 'attend' && h.pv > h.pvMax * 0.72 && !h.malade);
    if (inv && depuis > JOUR * 0.8) { const ch = b.champion && G.habs.get(b.champion.id), l = champions(v); const d = ch && l.includes(ch) && chance(0.6) ? ch : adversaire(inv, l); if (d) { lancer(v, b, inv, d, 'visite'); return; } }
    // un prisonnier qui a demandé l'arène, ou qu'on y envoie
    if (depuis > JOUR * (b.tour === 'prisonnier' && champions(v).length > 1 ? 7 : 2.6)) { const p = Captifs.de(v).find(h => h.captif.arene && h.captif.etat === 'travail' && !h.dedans && h.pv > h.pvMax * 0.72 && !h.malade && !h.infecte); if (p) { const d = adversaire(p, champions(v)); if (d) { p.porte = null; lancer(v, b, p, d, 'prisonnier'); return; } } }
    if (depuis < JOUR * REPOS[v.race] * (b.tour === 'prisonnier' ? 0.65 : 1) || !chance(r && r.guerres.length ? 0.035 : 0.08)) return; // en temps de guerre, les bras servent surtout ailleurs
    const l = champions(v), a = l.find(h => h.defi) || (l.length > 1 ? l[chance(0.6) ? 0 : 1] : null); if (!a) return;
    const vise = a.defi > 1 && l.find(h => h.id === a.defi), d = vise || adversaire(a, l); if (d) lancer(v, b, a, d, 'champions');
  }
  // en temps de paix, les royaumes voisins envoient leurs meilleurs guerriers
  function inviter(v, b) {
    const r = G.roys.get(v.roy); if (!r || r.guerres.length || !chance(0.2)) return;
    if ([...G.habs.values()].some(h => h.visite && h.visite.arene === b.id)) return;
    const cand = [];
    for (const w of G.vils.values()) {
      const o = G.roys.get(w.roy); if (w === v || !o || o.guerres.length || M.ile[caseDe(w.x, w.y)] !== M.ile[caseDe(v.x, v.y)] || dist2(w.x, w.y, v.x, v.y) > 82 * 82) continue;
      if (o !== r && ((o.relations[r.id] || 0) < -58 || (r.relations[o.id] || 0) < -58)) continue;
      const h = champions(w)[0]; if (h && h.id !== o.souverain && Combat.niveau(h) >= 17) cand.push([h, (o === r ? 0.5 : 1.4) * (1 + valeur(h) / 40)]);
    }
    if (!cand.length) return; const h = choisirPondere(cand), w = villageDe(h);
    finTache(h); h.visite = { arene: b.id, vil: v.id, etat: 'aller', t: G.temps, res: '' }; h.tache = { type: 'visiteArene', t: 0 };
    ajouterBio(h, `Est parti${E(h)} défier l'arène ${de_(v.nom)}.`); Ame.dire(h, choisir([`On verra ce que valent les gens ${de_(v.nom)}.`, 'Je reviens avec des bleus. Ou avec leur titre.']));
    noter(`${nomComplet(h)}, ${de_(w.nom)}, prend la route pour défier l'arène ${de_(v.nom)}.`, { type: 'arene', x: h.x, y: h.y, qui: [h.id], imp: w.roy !== v.roy ? 1 : 0 });
  }

  // ---------- les tâches ----------
  const vers = (h, t, x, y, d) => { if (!t.but || t.t > t.but) { t.but = t.t + d; h.ch = null; } return aller(h, Math.floor(x), Math.floor(y), true); };
  Object.assign(TACHES, {
    areneCombat(h, t) {
      const c = actifs.find(x => x.id === t.c); if (!c) return true;
      t.t = Math.min(t.t, 40); const i = c.f[0].h === h ? 0 : 1, f = c.f[i], b = G.bats.get(c.arene); if (!b) return true;
      h.faim = Math.min(h.faim, 0.45); // un duel dure plus d'un jour : on n'en sort pas affamé
      if (c.phase !== 'appel') { h.ch = null; h.cibleFine = null; h.act = c.phase === 'triomphe' ? 'salue la foule' : `se bat dans l'arène contre ${c.f[1 - i].h.prenom}`; if (c.phase === 'chute' || c.phase === 'verdict' || c.phase === 'mise' || c.phase === 'triomphe') h.anim = 'duel'; return false; }
      const o = centre(b), x = o.x + (i ? 1.25 : -1.25);
      if (f.pret) { h.anim = 'duel'; h.dir = i ? -1 : 1; h.act = 'attend sur le sable'; return false; }
      h.act = 'entre dans l\'arène'; t.vitesse = 1.15; const r = aller(h, Math.floor(x), Math.floor(o.y), false, x, o.y); if (r === 'ok') f.pret = true; return r === 'echec';
    },
    areneGradin(h, t) {
      const c = actifs.find(x => x.id === t.c); if (!c) return true; t.t = Math.min(t.t, 40); const o = centre(G.bats.get(c.arene) || { x: h.x, y: h.y });
      if (t.la) { if (h.faim > 0.6) ration(h, G.vils.get(c.vil)); h.ch = null; h.cibleFine = null; h.anim = 'idle'; h.dir = o.x > h.x ? 1 : -1; h.act = `regarde ${c.nom}`; return false; }
      if (c.phase !== 'appel' && c.phase !== 'salut') return true; // on n'entre plus une fois le duel commencé
      h.act = 'va s\'asseoir dans les gradins'; t.vitesse = 1.2; const r = aller(h, Math.floor(t.x), Math.floor(t.y), false, t.x, t.y); if (r === 'ok') { t.la = 1; h.x = t.x; h.y = t.y; } return r === 'echec';
    },
    // un guerrier en visite : la route, l'attente, le retour
    visiteArene(h, t) {
      const vi = h.visite, b = vi && G.bats.get(vi.arene), v = vi && G.vils.get(vi.vil), w = villageDe(h); if (!vi) return true;
      const rv = v && G.roys.get(v.roy), rw = w && G.roys.get(w.roy); if (!b || !v || !w || (rv && rw && rv !== rw && (enGuerre(rv, rw) || rw.guerres.length))) { vi.etat = 'retour'; return true; }
      if (h.faim > 0.55) { if (vi.etat === 'attend' && v.res.nourriture > 1) v.res.nourriture -= 1; h.faim = 0.1; bulle(h, '🍖', 1.2); }
      const o = centre(b); t.t = Math.min(t.t, 60);
      if (vi.etat === 'aller') {
        h.act = `voyage vers l'arène ${de_(v.nom)}`; t.vitesse = 1.2;
        if (dist2(h.x, h.y, o.x, b.y + b.h + 0.6) < 7) { vi.etat = 'attend'; vi.t = G.temps; h.ch = null; Ame.dire(h, choisir(['Qui est le meilleur, ici ?', 'Je viens pour l\'arène. Il paraît que vous savez vous battre.', `Bonjour ${v.nom} ! Qui veut perdre en premier ?`]), { ton: 'crie' }); noter(`${nomComplet(h)}, ${de_(w.nom)}, se présente à l'arène ${de_(v.nom)}.`, { type: 'arene', x: h.x, y: h.y, qui: [h.id] }); return false; }
        if (vers(h, t, o.x, b.y + b.h + 0.6, 6) === 'echec') { t.ko = (t.ko || 0) + 1; if (t.ko > 3) { vi.etat = 'retour'; return true; } } return false;
      }
      if (vi.etat !== 'attend') return true;
      if (G.temps - vi.t > JOUR * 5) { vi.etat = 'retour'; vi.res = ''; Ame.dire(h, 'Personne ? Vraiment personne ?'); return true; }
      if (!t.p) t.p = { x: o.x + (h.id % 2 ? 1.7 : -1.7), y: b.y + b.h + 0.7 };
      if (!t.la) { h.act = 's\'installe devant l\'arène'; const c = caseDe(t.p.x, t.p.y), r = c >= 0 && marchable(c) ? aller(h, caseX(c), caseY(c)) : 'ok'; if (r) t.la = 1; return false; }
      const hj = heureJour(); if (hj > 0.82 || hj < 0.24) { h.anim = 'dort'; h.act = 'dort devant l\'arène'; } else { const e = (G.temps + h.id) % 7 < 3.4; h.anim = e ? 'combat' : 'idle'; h.act = `attend un adversaire à ${v.nom}`; if (e) Combat.entrainement(h, null, 0.05); }
      return false;
    },
    rentrerVisite(h, t) {
      const vi = h.visite, v = villageDe(h); if (!vi || !v) { h.visite = null; return true; } h.act = 'rentre chez ' + G_(h, 'lui', 'elle') + ', à ' + v.nom; t.vitesse = 1.05; t.t = Math.min(t.t, 60); if (h.faim > 0.6) h.faim = 0.15;
      if (dist2(h.x, h.y, v.x, v.y) > 16) { if (vers(h, t, v.x, v.y + 1, 6) === 'echec') { t.ko = (t.ko || 0) + 1; if (t.ko > 3) { h.visite = null; return true; } } return false; }
      h.visite = null; if (vi.res === 'v') { const w = G.vils.get(vi.vil); gagner(h, 4); for (const u of membresDe(v)) if (!u.dedans && !estBebe(u) && dist2(u.x, u.y, h.x, h.y) < 70) { Ame.geste(u, choisir(['applaudit', 'bras_haut']), 2); Ame.emouvoir(u, 'joie', 4); Ame.attacher(u, h, 4); } Effets.ajouter('confettis', h.x, h.y - 0.6, { n: 18 }); Ame.dire(h, choisir(['Ils se souviendront de nous !', 'J\'ai GAGNÉ ! Qui a gardé de la soupe ?']), { ton: 'crie' }); noter(`${nomComplet(h)} rentre à ${v.nom} en ${G_(h, 'vainqueur', 'triomphe')}${w ? `, après sa victoire à ${w.nom}` : ''}.`, { type: 'arene', x: h.x, y: h.y, qui: [h.id], imp: 1 }); } else if (vi.res === 'd') Ame.dire(h, choisir(['J\'ai perdu. Mais quel endroit !', 'La prochaine fois. La prochaine fois.']));
      return true;
    }
  });
  const demander = (h, u) => { h.defi = u ? u.id : 1; }; // « Va te battre dans l'arène »
  return { actifs, SABLE, PLACES, PALIERS, de, centre, combatDe, combatDeHab, vieDe, gloire, prestige, rangGloire, nomGloire, prestigeRoy, champions, lancer, maj, majVillage, inviter, demander, apte, valeur };
})();
