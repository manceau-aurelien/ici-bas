'use strict';
// ===== Ici-Bas · les scènes : ce que les habitants vivent ensemble =====
// Conversations jouées, noces, adieux, veillées, présentations de bébés, bagarres, rêves poursuivis, jeux de saison.
// Une scène réunit des gens en un lieu et déroule un petit script ; elle n'est jamais sauvegardée.

// Le temps qu'il faut pour lire une phrase (plus long quand le jeu va plus vite, pour rester lisible)
const lecture = txt => clamp(1.3 + txt.length * 0.036, 1.7, 4) * (Effets.tempo || 1);

// Une nouvelle action : on salue, on s'étreint… la pose est dessinée par-dessus ce que la personne fait
const LIBRES = new Set(['flaner', 'repos', 'couper', 'champ', 'pecher', 'chercherNourriture', 'miner', 'patrouiller', 'entrainer', 'sexercer', 'contempler', 'bavarder', 'jouer', 'explorer', 'construire', 'prier', 'suivreParent', 'ecouter', 'chat', 'attrouper', 'musique', 'neige', 'cerfvolant', 'flaques']);

const Scenes = (() => {
  const actives = [];
  let compteur = 0;

  const libre = u => !!u && !u.mort && !u.captif && !u.escorte && !u.retour && !u.visite && !u.dedans && !u.dansBateau && !u.tenu && !estBebe(u) && !u.groupe && !u.ordre && !u.garde && !u.porte && u.faim < 0.75 && (!u.tache || LIBRES.has(u.tache.type));
  // au travail, on ne se laisse pas déranger trop souvent (sinon les greniers se vident)
  const AU_TRAVAIL = new Set(['couper', 'champ', 'pecher', 'chercherNourriture', 'miner', 'construire', 'patrouiller', 'entrainer', 'sexercer', 'prier']);
  // pour ses propres noces, on lâche tout, même le panier
  const convocable = u => !!u && !u.mort && !u.captif && !u.dedans && !u.dansBateau && !u.tenu && !u.groupe && !u.ordre && !(u.tache && ['combattre', 'fuir', 'nager', 'eteindre', 'bagarre', 'noce', 'adieu', 'veillee', 'berceau', 'invention', 'ecouteCiel', 'assemblee', 'areneCombat', 'areneGradin', 'visiteArene', 'rentrerVisite'].includes(u.tache.type));
  const oisif = u => !u.tache || !AU_TRAVAIL.has(u.tache.type);
  const derangeable = u => { const d = G.temps - (u._derange || -99); return oisif(u) ? d > 5 || d < 0 : d > JOUR * 1.3 || d < 0; };
  const sceneDe = v => actives.find(s => s.vil === v.id);

  // --- deux personnes se parlent ---
  function engager(h, a, o = {}) {
    if (!libre(a) || a === h || !derangeable(a)) return false;
    a._derange = G.temps;
    if (h.tache) finTache(h);
    finTache(a);
    h.tache = Object.assign({ type: 'discussion', t: 0, ami: a.id }, o);
    a.tache = { type: 'discussion', t: 0, ami: h.id, passif: true, cour: o.cour };
    return true;
  }

  // ================= le moteur des scènes =================
  // s : { type, vil, x, y, roles: {nom: id}, script: [[durée, fn]…], act }
  function lancer(s) {
    s.id = ++compteur; s.t = 0; s.i = -1; s.attente = 0; s.pret = false;
    s.gens = s.gens || [];
    actives.push(s);
    for (const g of s.gens) {
      const u = G.habs.get(g.id); if (!u) continue;
      if (u.tache) finTache(u);
      const c = caseDe(g.x, g.y);
      if (c < 0 || !marchable(c)) { const j = chercherCase(g.x, g.y, 3, marchable); if (j >= 0) { g.x = caseX(j) + 0.5; g.y = caseY(j) + 0.5; } }
      u.tache = { type: s.type, t: 0, scene: s.id, px: g.x, py: g.y, role: g.role || '' };
    }
    return s;
  }
  const present = (s, id) => { const u = G.habs.get(id); return u && u.tache && u.tache.scene === s.id ? u : null; };
  const presents = (s, role) => s.gens.map(g => present(s, g.id)).filter(u => u && (!role || u.tache.role === role));
  function finir(s) {
    s.finie = true;
    for (const g of s.gens) { const u = present(s, g.id); if (u) finTache(u); }
  }
  function majScenes(dt) {
    for (let k = actives.length - 1; k >= 0; k--) {
      const s = actives[k];
      try { majScene(s, dt); } catch (e) { erreurSim('scène ' + s.type, e); finir(s); }
      if (s.finie) { actives.splice(k, 1); }
    }
  }
  function majScene(s, dt) {
    for (const id of s.principaux) if (!present(s, id)) { finir(s); return; }
    if (!s.pret) {
      s.attente += dt;
      const la = s.principaux.every(id => G.habs.get(id).tache.arrive);
      const n = presents(s).filter(u => u.tache.arrive).length;
      if (la && (n >= presents(s).length * 0.75 || s.attente > 7)) { s.pret = true; s.t = 0; s.i = 0; if (s.debut) s.debut(s); }
      else if (s.attente > (s.patience || 22)) { finir(s); return; }
      if (!s.pret) return;
      jouerEtape(s);
      return;
    }
    s.t += dt;
    if (s.pendant) s.pendant(s, dt);
    if (s.t >= s.duree) { s.i++; s.t = 0; if (s.i >= s.script.length) { if (s.apres) s.apres(s); finir(s); return; } jouerEtape(s); }
  }
  function jouerEtape(s) {
    const e = s.script[s.i];
    const vu = Effets.vu(s.x, s.y);
    let d = e[0];
    const r = e[1] ? e[1](s) : null;
    if (typeof r === 'string') d = Math.max(d, lecture(r)); // on laisse le temps de lire
    s.duree = vu ? d : Math.min(d, 1.4);
  }
  // quelqu'un dit une phrase notée « [geste/émotion]texte »
  function replique(u, txt, ton) {
    if (!u || !txt) return '';
    const m = /^\[(\w*)(?:\/(\w*))?(?:\/(\w*))?\]/.exec(txt);
    if (m) { txt = txt.slice(m[0].length); if (m[1]) Ame.geste(u, m[1], 1.6); if (m[2]) Ame.emouvoir(u, m[2], 5); if (m[3]) ton = m[3]; }
    Ame.dire(u, txt, { ton, d: lecture(txt) + 0.25 });
    return txt;
  }

  // la tâche commune à tous ceux qui participent
  const ACTES = {
    noce: s => 'assiste au mariage ' + de_(s.noms), adieu: s => 'dit adieu à ' + s.noms, veillee: s => 'écoute la veillée', berceau: s => 'vient voir le bébé', invention: s => 'découvre ' + s.noms, assemblee: s => 'écoute ' + s.noms
  };
  function tacheScene(h, t) {
    const s = actives.find(x => x.id === t.scene);
    if (!s) return true;
    h.act = (t.role && s.actes && s.actes[t.role]) || ACTES[s.type](s);
    if (!t.arrive) {
      const c = caseDe(t.px, t.py);
      t.vitesse = 1.15;
      const r = c >= 0 && marchable(c) ? aller(h, caseX(c), caseY(c), false, t.px, t.py) : 'ok';
      if (r) { t.arrive = true; t.vitesse = 1; }
      return t.t > 40;
    }
    h.ch = null; h.cibleFine = null;
    const foc = (t.role && s.regard && s.regard(s, h)) || s;
    if (Math.abs(foc.x - h.x) > 0.05) h.dir = foc.x > h.x ? 1 : -1;
    h.anim = s.pose ? s.pose(s, h, t) : 'idle';
    return false;
  }

  // une place dans la ronde autour d'un point (en demi-cercle ouvert vers le bas ou tout autour)
  function places(x, y, n, r0 = 1.5, tout = false) {
    const l = [];
    for (let k = 0; k < n; k++) {
      const rang = Math.floor(k / 9), dans = Math.min(9, n - rang * 9);
      const f = dans > 1 ? (k % 9) / (dans - (tout ? 0 : 1)) : 0.5;
      const a = tout ? f * Math.PI * 2 + rang * 0.3 : Math.PI * (1.08 + f * 0.84) + Math.PI; // devant, face à nous
      l.push({ x: x + Math.cos(a) * (r0 + rang * 0.65) + hasard(-0.08, 0.08), y: y + Math.sin(a) * (r0 + rang * 0.6) * 0.72 + hasard(-0.06, 0.06) });
    }
    return l;
  }
  function invites(v, n, sauf, tri, tous) {
    const l = [];
    for (const id of v.membres) { const u = G.habs.get(id); if (u && !sauf.includes(id) && libre(u) && (tous || derangeable(u)) && dist2(u.x, u.y, v.x, v.y) < (tous ? 320 : oisif(u) ? 190 : 80)) l.push(u); }
    if (tri) l.sort((a, b) => tri(b) - tri(a));
    l.length = Math.min(l.length, n);
    for (const u of l) u._derange = G.temps;
    return l;
  }
  const orateurDe = (v, sauf) => { for (const id of [v.chef]) { const u = G.habs.get(id); if (u && !sauf.includes(id) && libre(u)) return u; } return membresDe(v).find(u => !sauf.includes(u.id) && libre(u) && (u.metier === 'pretre' || (estVieux(u) && aTrait(u, 'sage')))) || membresDe(v).find(u => !sauf.includes(u.id) && libre(u) && estVieux(u)); };

  // ---------- les noces ----------
  function noce(v, a, b) {
    const x = v.x - (v.niveau < 2 ? 0 : 0.35), y = v.y + (v.niveau < 2 ? 1.3 : 1.55); // devant la maison commune, à côté du feu
    const off = orateurDe(v, [a.id, b.id]);
    const proches = u => Ame.sentiment(u, a) + Ame.sentiment(u, b) + (estEnfant(u) ? 12 : 0) + alea() * 20;
    const inv = invites(v, 10, [a.id, b.id, off ? off.id : 0], proches, true);
    if (inv.length < 2) return false;
    const pl = places(x, y + 0.35, inv.length, 1.55);
    const gens = [{ id: a.id, x: x - 0.33, y, role: 'epoux' }, { id: b.id, x: x + 0.33, y, role: 'epoux' }];
    if (off) gens.push({ id: off.id, x: x + 0.02, y: y - 0.42, role: 'officiant' });
    inv.forEach((u, k) => gens.push({ id: u.id, x: pl[k].x, y: pl[k].y, role: 'invite' }));
    const vx = Recits.voeux(a, b);
    const parents = [a.mere, a.pere, b.mere, b.pere];
    lancer({
      type: 'noce', vil: v.id, x, y, noms: a.prenom + ' et ' + b.prenom, principaux: [a.id, b.id], gens, actes: { epoux: 'se marie', officiant: 'célèbre un mariage' },
      regard: (s, h) => h === a ? b : h === b ? a : s,
      pose: (s, h, t) => s.danse ? 'danse' : 'idle',
      debut: s => { Recits.courir('noces', a, b, null, 1.4); aVoir(x, y, [a.id, b.id], `${a.prenom} et ${b.prenom} se marient. Tout le monde est là, sauf ceux qui sont en retard.`, 6); a.fete = b.fete = G.temps + 40; },
      script: [
        [2, s => off && replique(off, choisir([`Approchez, tout le monde. Même toi, au fond.`, `On est réunis pour ${a.prenom} et ${b.prenom}.`, `${a.prenom}. ${b.prenom}. Vous êtes bien sûrs ?`]))],
        [2, () => replique(a, '[/amour]' + vx[0])],
        [2, () => replique(b, '[/amour]' + vx[1])],
        [1.6, s => { // les parents s'essuient les yeux
          const p = presents(s, 'invite').find(u => parents.includes(u.id));
          return p ? replique(p, choisir(['[/joie]Je ne pleure pas. C\'est la fumée.', '[/amour]Mon bébé…', '[/fierte]C\'est moi qui l\'ai fait' + accordE(parents.indexOf(p.id) < 2 ? a : b) + ' !'])) : off ? replique(off, 'Alors c\'est dit.') : '';
        }],
        [2.2, s => {
          Ame.geste(a, 'baiser', 2, 1); Ame.geste(b, 'baiser', 2, -1); Ame.emouvoir(a, 'amour', 12); Ame.emouvoir(b, 'amour', 12);
          Effets.ajouter('coeurs', x, y - 0.8, { n: 12 }); Effets.ajouter('confettis', x, y - 1.2, { n: 30 }); Son.jouer('mariage', x, y);
          for (const u of presents(s, 'invite')) { Ame.geste(u, chance(0.6) ? 'applaudit' : 'saute', 2.2); Ame.emouvoir(u, 'joie', 7); u.humeur = Math.min(100, u.humeur + 8); if (chance(0.3)) Ame.souvenir(u, 'fete', `J'étais au mariage ${de_(a.prenom)} et ${b.prenom}. On a dansé.`, 5, { qui: a.id }); }
          const c = presents(s, 'invite').filter(estEnfant); if (c.length) replique(choisir(c), choisir(['Beurk !', 'Ils font un BISOU !', 'On mange quand ?'])); else replique(choisir(presents(s, 'invite')) || null, choisir(['Vive les mariés !', 'Enfin !', 'Longue vie !']));
        }],
        [7, s => { s.danse = true; Son.jouer('fete', x, y); }]
      ],
      pendant: (s, dt) => { if (s.danse) { for (const u of presents(s)) if (chance(dt * 0.25)) Effets.ajouter('note', u.x, u.y - 0.8, {}); if (chance(dt * 0.9)) Effets.ajouter('confettis', x + hasard(-1.5, 1.5), y - 1, { n: 3 }); } }
    });
    return true;
  }

  // ---------- les adieux ----------
  function adieu(v, m) {
    const tombe = [...G.objets.values()].find(o => o.type === 'tombe' && o.hab === m.id);
    if (!tombe) return false;
    const famille = [m.conjoint, ...m.enfants, m.pere, m.mere, m.ame ? m.ame.ami : 0].map(id => G.habs.get(id)).filter(u => u && u.vil === v.id && libre(u)).slice(0, 7);
    const fid = famille.map(u => u.id);
    const ora = famille.find(u => u.id === (m.ame && m.ame.ami)) || orateurDe(v, fid) || famille.find(estAdulte);
    if (!ora) return false;
    const autres = invites(v, 6, [...fid, ora.id], u => (u.ame && u.ame.liens[m.id] ? u.ame.liens[m.id].a : 0) + alea() * 10, true);
    if (famille.length + autres.length < 2) return false;
    const x = tombe.x, y = tombe.y + 0.5;
    const pl = places(x, y + 0.2, famille.length + autres.length, 1.05);
    const gens = [{ id: ora.id, x: x + 0.45, y: y - 0.28, role: 'orateur' }];
    [...famille.filter(u => u !== ora), ...autres].forEach((u, k) => gens.push({ id: u.id, x: pl[k].x, y: pl[k].y, role: fid.includes(u.id) ? 'famille' : 'proche' }));
    const mots = Recits.eloge(m, ora);
    lancer({
      type: 'adieu', vil: v.id, x: tombe.x, y: tombe.y, noms: m.prenom, principaux: [ora.id], gens, patience: 26, actes: { orateur: 'dit adieu à ' + m.prenom },
      pose: (s, h, t) => t.role === 'famille' && !(h.geste) ? 'pleure' : 'tete',
      debut: s => aVoir(tombe.x, tombe.y, [ora.id], `On dit adieu à ${m.prenom} ${m.nom}.`, 5),
      script: [
        ...mots.map(p => [2, () => replique(ora, '[tete/tristesse]' + p)]),
        [2, s => { const f = presents(s, 'famille'); const u = f.length ? choisir(f) : null; if (!u) return ''; Ame.emouvoir(u, 'tristesse', 9);
          return replique(u, u.conjoint === m.id || m.conjoint === u.id ? choisir(['Attends-moi. Pas trop longtemps.', 'J\'ai gardé ta place, à table.']) : m.enfants.includes(u.id) ? choisir([`Au revoir, ${m.sexe === 'f' ? 'maman' : 'papa'}.`, 'Je ferai comme tu m\'as montré.']) : estEnfant(m) ? 'Mon tout petit…' : choisir(['Au revoir, toi.', 'Tu vas nous manquer.'])); }],
        [2.6, s => { // chacun pose une fleur
          tombe.fleurs = Math.max(tombe.fleurs || 0, 3); Effets.ajouter('feuilles', tombe.x, tombe.y - 0.5, { n: 10 });
          for (const u of presents(s)) Ame.geste(u, 'courbette', 2);
          const f = presents(s, 'famille'), p = presents(s, 'proche');
          if (f.length && p.length) { const a = choisir(p), b = choisir(f); Ame.geste(a, 'calin', 2.4); Ame.attacher(b, a, 12); }
          for (const u of f) { u.deuil *= 0.7; }
          if (ora.ame) Ame.souvenir(ora, 'deuil', `J'ai parlé sur la tombe ${de_(m.prenom)}. Je ne sais pas si c'était assez.`, -5, { qui: m.id });
        }]
      ]
    });
    return true;
  }

  // ---------- la veillée ----------
  function veillee(v) {
    const m = membresDe(v).filter(u => (libre(u) || (u.tache && u.tache.type === 'dormir' && u.tache.phase === 'aller')) && !u.dedans && !u.garde && dist2(u.x, u.y, v.x, v.y) < 200);
    if (m.length < 4) return false;
    const adultes = m.filter(estAdulte);
    const conteur = adultes.sort((a, b) => scoreConteur(b) - scoreConteur(a))[0];
    if (!conteur) return false;
    const musicien = m.find(u => u !== conteur && u.ame && ((u.ame.reve && u.ame.reve.type === 'musique' && !u.ame.reve.etat && u.ame.reve.n >= 2) || ['flute', 'tambour', 'chante'].includes(u.ame.manie)));
    const publ = m.filter(u => u !== conteur).sort((a, b) => (estEnfant(b) ? 3 : 0) + (b === musicien ? 9 : 0) - (estEnfant(a) ? 3 : 0) - (a === musicien ? 9 : 0)).slice(0, 11);
    const f = feuDuVillage(v);
    const pl = places(f.x, f.y + 0.12, publ.length, 0.95);
    const c = Recits.conte(conteur, v);
    const gens = [{ id: conteur.id, x: f.x - 0.62, y: f.y - 0.14, role: 'conteur' }];
    publ.forEach((u, k) => gens.push({ id: u.id, x: pl[k].x, y: pl[k].y, role: u === musicien ? 'musicien' : 'public' }));
    const reagit = s => { const l = presents(s, 'public'); if (!l.length) return ''; const e = l.filter(estEnfant); return replique(choisir(e.length && chance(0.7) ? e : l), Recits.reactions()); };
    const script = [[1.6, () => replique(conteur, choisir(['Approchez. Plus près du feu.', 'Chut. Écoutez.', 'Encore une, et au lit.', 'Celle-là, je ne l\'ai jamais racontée. Enfin, pas ce mois-ci.']))]];
    c.l.forEach((p, k) => { script.push([2.2, () => replique(conteur, (k === c.l.length - 1 ? '[ciel]' : chance(0.4) ? '[pointe]' : '') + p)]); if (k === 1 || k === c.l.length - 1) script.push([1.3, reagit]); });
    if (musicien) script.push([4.5, s => { s.musique = musicien.id; Ame.dire(musicien, choisir(['La la la, le feu descend…', 'Dors, village, dors…', 'Là-haut, la lune fait semblant…']), { ton: 'chante' }); Son.jouer('flute', v.x, v.y); for (const u of presents(s, 'public')) Ame.emouvoir(u, 'joie', 5); if (musicien.ame.reve && musicien.ame.reve.type === 'musique') Ame.accomplir(musicien, 'musique', { je: 'J\'ai joué. Tout le monde s\'est tu. Même le feu.' }); }]);
    lancer({
      type: 'veillee', feu: v.niveau >= 2 && (v.race === 'sylvain' || !((G.bats.get(v.centre) || {}).prog >= 1)), vil: v.id, x: f.x, y: f.y, noms: '', principaux: [conteur.id], gens, patience: 9, actes: { conteur: 'raconte une histoire', musicien: 'joue de la musique' },
      pose: (s, h, t) => t.role === 'conteur' ? 'parle' : s.musique === h.id ? 'flute' : 'assis',
      debut: () => { aVoir(f.x, f.y, [conteur.id], c.titre + '.', 4); if (c.nouvelle) c.nouvelle.poids += 0.5; },
      script,
      pendant: (s, dt) => { if (s.musique && chance(dt * 2)) { const u = G.habs.get(s.musique); if (u) Effets.ajouter('note', u.x, u.y - 0.8, {}); } if (chance(dt * 1.5)) Effets.ajouter('etincelles', f.x, f.y - 0.2, { n: 2 }); },
      apres: s => { for (const u of presents(s, 'public')) { u.humeur = Math.min(100, u.humeur + 7); Ame.attacher(u, conteur, 5); if (c.nouvelle) u.ame.sait[c.nouvelle.id] = Math.max(2, u.ame.sait[c.nouvelle.id] || 0); if (estEnfant(u) && chance(0.35)) Ame.souvenir(u, 'fete', `Le soir, ${conteur.prenom} racontait des histoires près du feu.`, 6, { qui: conteur.id }); } }
    });
    return true;
  }
  const scoreConteur = u => (estVieux(u) ? 6 : 0) + (aTrait(u, 'bavard') ? 4 : 0) + (aTrait(u, 'sage') ? 4 : 0) + (u.metier === 'pretre' ? 3 : 0) + (u.ame && u.ame.manie === 'exagere' ? 5 : 0) + (u.ame && u.ame.manie === 'proverbes' ? 2 : 0) + alea() * 6;

  // ---------- quelqu'un montre ce qu'il a trouvé ----------
  function invention(v, h, sv) {
    const inv = invites(v, 7, [h.id], u => (estEnfant(u) ? 14 : 0) + (oisif(u) ? 20 : 0) + (aTrait(u, 'curieux') ? 25 : 0) + (v.chef === u.id ? 15 : 0) + alea() * 15);
    if (inv.length < 2) return false;
    const x = v.x - (v.niveau < 2 ? 0 : 0.4), y = v.y + (v.niveau < 2 ? 1.3 : 1.6), pl = places(x, y + 0.3, inv.length, 1.25), n = Savoirs.nomMin(sv, v.race);
    const gens = [{ id: h.id, x, y, role: 'inventeur' }]; inv.forEach((u, k) => gens.push({ id: u.id, x: pl[k].x, y: pl[k].y, role: 'public' }));
    const boum = ['poudre', 'mousquet', 'canon', 'fusil'].includes(sv.id);
    lancer({
      type: 'invention', vil: v.id, x, y, noms: n, principaux: [h.id], gens, patience: 18, actes: { inventeur: 'montre son invention' }, savoir: sv.id,
      pose: (s, u, t) => t.role === 'inventeur' ? 'parle' : 'idle',
      debut: () => aVoir(x, y, [h.id], `${h.prenom} montre ${n} au village.`, 5.5),
      script: [
        [1.6, () => replique(h, choisir(['[saute/joie/crie]J\'AI TROUVÉ !', '[bras_haut/joie/crie]VENEZ VOIR !', '[saute/fierte/crie]ÇA MARCHE !']))],
        [2, () => replique(h, '[pointe/fierte]' + sv.d)],
        [1.4, s => { if (boum) { Effets.ajouter('explosion', x + 1.1, y - 0.2, { r: 1 }); Effets.ajouter('fumee', x + 1.1, y - 0.4, { n: 12 }); Effets.secousse(0.7); Son.jouer('canon', x, y); for (const u of presents(s, 'public')) { Ame.geste(u, 'peur', 1.5); Ame.emouvoir(u, 'peur', 3); } } else Effets.ajouter('etoiles', x, y - 0.6, { n: 14, r: 0.7 }); }],
        [2, s => { const l = presents(s, 'public').filter(u => sv.r !== 'Je suis là, tu sais.' || estAdulte(u)); return l.length ? replique(choisir(l), sv.r) : ''; }],
        [1.8, s => { for (const u of presents(s, 'public')) { Ame.geste(u, chance(0.7) ? 'applaudit' : 'saute', 1.7); Ame.emouvoir(u, 'emerveille', 5); Ame.attacher(u, h, 4); if (chance(0.35)) Ame.souvenir(u, 'fete', `J'étais là quand ${h.prenom} a montré ${n}.`, 5, { qui: h.id }); } Effets.ajouter('confettis', x, y - 1, { n: 14 }); }]
      ]
    });
    return true;
  }

  // ---------- on présente le bébé ----------
  function berceau(v, bebe) {
    const mere = G.habs.get(bebe.mere), pere = G.habs.get(bebe.pere);
    const p = libre(mere) ? mere : null, q = libre(pere) ? pere : null;
    if (!p) return false;
    const b = G.bats.get(p.maison);
    const x = b ? b.porteX + 0.5 : v.x + 1, y = b ? b.porteY + 0.75 : v.y + 1.4;
    const inv = invites(v, 5, [p.id, q ? q.id : 0], u => Ame.sentiment(u, p) + (Ame.parente(u, p) ? 50 : 0) + (estEnfant(u) ? 45 : 0) + (oisif(u) ? 30 : 0) + alea() * 12);
    if (inv.length < 2) return false;
    const pl = places(x, y + 0.2, inv.length, 1.05);
    const gens = [{ id: p.id, x, y, role: 'parent' }];
    if (q) gens.push({ id: q.id, x: x + 0.5, y: y - 0.05, role: 'parent' });
    inv.forEach((u, k) => gens.push({ id: u.id, x: pl[k].x, y: pl[k].y, role: 'invite' }));
    const nomme = bebe.nomDe && G.morts.get(bebe.nomDe);
    const E = accordE(bebe), e = bebe.sexe === 'f' ? 'Elle' : 'Il';
    lancer({
      type: 'berceau', vil: v.id, x, y, noms: bebe.prenom, principaux: [p.id], gens, patience: 18, actes: { parent: 'présente ' + bebe.prenom + ' au village' },
      regard: (s, h) => null, pose: () => 'idle',
      debut: () => aVoir(x, y, [p.id], nomme ? `On présente ${bebe.prenom}, qui porte le prénom ${de_(bebe.nomLien)}.` : `${p.prenom} présente ${bebe.prenom} au village.`, 4),
      script: [
        [2, () => replique(p, '[bras_haut/fierte]' + (nomme ? `Voici ${bebe.prenom}. Comme ${bebe.nomLien}.` : choisir([`Voici ${bebe.prenom} !`, `${bebe.prenom}. ${e} est né${E} cette nuit.`, `Regardez-${bebe.sexe === 'f' ? 'la' : 'le'}. C'est ${bebe.prenom}.`])))],
        [1.8, s => replique(choisir(presents(s, 'invite')), nomme ? choisir(['[/tristesse]Le même nom…', `[/joie]${nomme.prenom} aurait été ${nomme.sexe === 'f' ? 'fière' : 'fier'}.`]) : choisir(['[/emerveille]Oh…', `[/joie]${e} te ressemble.`, `${e} a l'air fâché${E}.`, '[/joie]Ces petites mains !', `[rire]${e} n'a pas de cheveux !`]))],
        [1.8, s => { const c = presents(s, 'invite').filter(estEnfant); return c.length ? replique(choisir(c), choisir(['Ça parle ?', `Je peux ${bebe.sexe === 'f' ? 'la' : 'le'} porter ?`, 'C\'est tout petit.', `${e} sent bizarre.`])) : ''; }],
        [1.5, s => { for (const u of presents(s)) { Ame.emouvoir(u, 'joie', 5); Ame.attacher(u, p, 4); if (chance(0.5)) Ame.geste(u, 'applaudit', 1.4); } Effets.ajouter('coeurs', x, y - 0.6, { n: 5 }); }]
      ]
    });
    return true;
  }

  // ================= ce qui se décide au village, une fois par seconde =================
  const attentes = { noces: [], deuils: [], bebes: [], idees: [] };
  function prevoir(type, x) { const l = attentes[type]; if (l.length < 12) l.push(Object.assign({ t: G.temps }, x)); }
  function majVillageVivant(v) {
    if (sceneDe(v)) return;
    const hj = heureJour(), r = G.roys.get(v.roy);
    const jourOk = hj > 0.27 && hj < 0.72 && v.feux === 0 && v.fete <= 0;
    if (jourOk) {
      for (const [nom, delai, f] of [['deuils', JOUR * 2.5, x => { const m = G.morts.get(x.id); return m && adieu(v, m); }], ['noces', JOUR * 3, x => { const a = G.habs.get(x.a), b = G.habs.get(x.b); return a && b && a.conjoint === b.id && convocable(a) && convocable(b) && noce(v, a, b); }], ['bebes', JOUR * 1.6, x => { const b = G.habs.get(x.id); return b && berceau(v, b); }], ['idees', JOUR * 1.8, x => { const h = G.habs.get(x.id); return h && convocable(h) && invention(v, h, SAV[x.s]); }]]) {
        const l = attentes[nom];
        for (let k = 0; k < l.length; k++) {
          if (G.temps - l[k].t > delai || l[k].t > G.temps + 1) { l.splice(k--, 1); continue; }
          if (l[k].v !== v.id) continue;
          if (f(l[k])) { l.splice(k, 1); return; }
        }
      }
    }
    // la veillée, certains soirs
    const jour = Math.floor(G.temps / JOUR);
    if (hj > 0.72 && hj < 0.79 && v.veillee !== jour) {
      v.veillee = jour;
      if (v.fete <= 0 && G.meteo.pluie < 0.3 && v.membres.size >= 6 && chance(indexSaison() === 3 ? 0.55 : 0.38)) veillee(v);
    }
  }

  // ================= une bagarre =================
  function bagarre(h, a, o = {}) { // o.amicale : une lutte entre orques ; o.arene : un prisonnier joue sa liberté
    for (const [x, y] of [[h, a], [a, h]]) { finTache(x); x.tache = Object.assign({ type: 'bagarre', t: 0, ami: y.id, premier: x === h }, o); }
    aVoir(h.x, h.y, [h.id, a.id], o.arene ? `${h.prenom} se bat pour sa liberté.` : o.amicale ? `${h.prenom} et ${a.prenom} luttent, pour le plaisir.` : `${h.prenom} et ${a.prenom} se battent comme des chiffonniers.`, o.arene ? 9 : 4);
    let n = 0;
    Spatial.autour(h.x, h.y, 7, u => { if (n < 7 && u.race && u !== h && u !== a && libre(u)) { n++; finTache(u); const an = alea() * Math.PI * 2; u.tache = { type: 'attrouper', t: 0, x: h.x, y: h.y, px: h.x + Math.cos(an) * hasard(1.1, 1.5), py: h.y + 0.1 + Math.sin(an) * hasard(0.7, 1), duree: 6.5 }; } });
  }

  // ================= ce qu'on a envie de faire, en plus du travail =================
  function tacheDeNuit(h, v, hj) { // avant d'aller dormir
    if (hj < h.coucher || G.meteo.pluie > 0.15 || h.faim > 0.7 || h.malade) return null;
    const a = Ame.de(h);
    const etoiles = a.manie === 'etoiles' || (a.reve && a.reve.type === 'etoiles' && !a.reve.etat);
    if (h._nuit === Math.floor(G.temps / JOUR)) return null;
    h._nuit = Math.floor(G.temps / JOUR);
    if (chance(etoiles ? 0.3 : aTrait(h, 'reveur') ? 0.07 : 0.008)) return { type: 'etoiles', t: 0 };
    return null;
  }
  function tacheDeVie(h, v, hj) { // pour les adultes d'un village
    const a = Ame.de(h);
    if (h.malade > 0 || v.feux > 0) return null;
    const ok = v.res.nourriture > v.membres.size * 0.8;
    // prier dehors, quand quelque chose nous dépasse
    const besoin = h.pv < h.pvMax * 0.45 || h.deuil > 0 || !ok || [h.conjoint, ...h.enfants].some(id => { const u = G.habs.get(id); return u && u.malade > 0; });
    if (chance((0.003 + a.foi * 0.00018) * (besoin ? 6 : 1) * (a.reve && a.reve.type === 'ciel' && !a.reve.etat ? 5 : 1)) && G.vie.prieres.filter(p => !p.fin).length < 9 && !G.vie.prieres.some(p => p.qui === h.id && !p.fin)) return { type: 'prierCiel', t: 0 };
    // poursuivre son rêve, si on a mangé et qu'il reste de la journée
    const r = a.reve;
    if (r && !r.etat && ok && hj < 0.55 && h.faim < 0.4 && !h.ordre) {
      const p = { sommet: 0.05, bout: 0.05, foret: 0.09, animal: 0.09, musique: 0.09, maison: 0.12, ami: 0.08, amour: 0.05, ciel: 0 }[r.type] || 0;
      if (chance(p)) {
        if (r.type === 'maison') { if (v.bats.some(id => { const b = G.bats.get(id); return b && b.prog < 1 && b.type === 'maison'; })) return { type: 'construire', t: 0, phase: 'chercher' }; }
        else if (r.type === 'ami' || r.type === 'amour') return { type: 'bavarder', t: 0 };
        else return { type: { sommet: 'reveSommet', bout: 'reveBout', foret: 'planter', animal: 'apprivoiser', musique: 'musique' }[r.type], t: 0 };
      }
    }
    if (a.manie === 'betes' && !a.compagnon && chance(0.02) && ok) return { type: 'apprivoiser', t: 0 };
    if ((a.manie === 'flute' || a.manie === 'tambour') && chance(0.02)) return { type: 'musique', t: 0 };
    // une attention pour qui on aime
    const c = G.habs.get(h.conjoint);
    if (c && libre(c) && dist2(c.x, c.y, h.x, h.y) < 150) {
      if (chance(aTrait(h, 'romantique') ? 0.05 : 0.012)) return { type: 'offrir', t: 0, ami: c.id };
      if (chance(0.015)) { if (engager(h, c)) return h.tache; }
    }
    return null;
  }
  function jeuDeVie(h, v) { // pour les enfants
    const s = indexSaison(), a = age(h);
    if (a < 3 || !v) return null;
    if (v.res.nourriture < v.membres.size * 0.7) return a > RACES[h.race].adulte * 0.4 && chance(0.7) ? { type: 'chercherNourriture', t: 0, phase: 'chercher' } : null; // quand on a faim, même les enfants cherchent
    if (chance(0.1)) { // une question à un grand
      let g = null;
      for (const id of [h.mere, h.pere]) { const u = G.habs.get(id); if (u && libre(u) && dist2(u.x, u.y, h.x, h.y) < 130) { g = u; break; } }
      if (!g || chance(0.25)) Spatial.autour(h.x, h.y, 5, u => { if (u.race && estAdulte(u) && libre(u) && (estVieux(u) || chance(0.3))) { g = u; return false; } });
      if (g && engager(h, g)) return h.tache;
    }
    if (chance(0.09)) { // deux enfants bavardent
      let g = null;
      Spatial.autour(h.x, h.y, 6, u => { if (u !== h && u.race && estEnfant(u) && age(u) > 3 && libre(u)) { g = u; return false; } });
      if (g && engager(h, g)) return h.tache;
    }
    if (s === 3 && chance(0.3)) {
      let g = null;
      Spatial.autour(h.x, h.y, 8, u => { if (u !== h && u.race && libre(u) && (estEnfant(u) ? age(u) > 3 : chance(0.12))) { g = u; return false; } });
      if (g && chance(0.75)) { finTache(g); g.tache = { type: 'neige', t: 0, ami: h.id }; return { type: 'neige', t: 0, ami: g.id }; }
      if (G.vie.choses.filter(c => c.type === 'bonhomme').length < 14) return { type: 'bonhomme', t: 0 };
    }
    if (G.meteo.pluie > 0.3 && s !== 3 && chance(0.3)) return { type: 'flaques', t: 0 };
    if ((s === 0 || s === 2) && G.meteo.pluie < 0.2 && G.meteo.vent > 0.2 && chance(0.1)) return { type: 'cerfvolant', t: 0 };
    return null;
  }

  // ================= chaque habitant, à chaque pas =================
  const doucement = (h, k) => (G.pas + h.id) % k === 0;
  function majAmes(dt) {
    majScenes(dt);
    if (G.pas % 20 === 0) { try { Ciel.maj(); } catch (e) { erreurSim('ciel', e); } majChoses(); }
    for (const v of G.vils.values()) if (doucement(v, 20)) { try { majVillageVivant(v); } catch (e) { erreurSim('vie du village', e); } }
    for (const h of G.habs.values()) {
      if (h.parole || h.geste || h.emo) Ame.passer(h, dt);
      if (doucement(h, 20)) { try { majAme(h); } catch (e) { erreurSim('âme', e); } }
    }
  }
  function majAme(h) {
    const a = Ame.de(h);
    if (estBebe(h)) return;
    if (doucement(h, 200)) {
      Ame.verifierReve(h);
      const j = Math.floor(G.temps / JOUR);
      if (a.jour !== j) { a.jour = j; Ame.jour(h); try { Esprit.jour(h); } catch (e) { erreurSim('esprit', e); } }
    }
    if (h.dedans || h.dansBateau || h.tenu) return;
    const vu = Effets.vu(h.x, h.y);
    // on se croise : un signe, un mot
    if ((!h._salut || G.temps - h._salut > 9 || h._salut > G.temps) && h.anim !== 'dort' && h.anim !== 'pleure' && !h.ordre && (h.marche || (h.tache && h.tache.type === 'repos')) && !(h.tache && (h.tache.type === 'fuir' || h.tache.type === 'combattre' || h.tache.type === 'assaut' || h.tache.type === 'discussion'))) {
      let qui = null;
      Spatial.autour(h.x, h.y, 1.5, u => { if (u !== h && u.race && u.ame && !u.ordre && !estBebe(u) && u.anim !== 'dort' && u.vil && !(u.tache && u.tache.type === 'discussion')) { qui = u; if (Ame.parente(h, u) || Math.abs(Ame.sentiment(h, u)) > 40) return false; } });
      if (qui) {
        h._salut = G.temps;
        const s = Ame.sentiment(h, qui), p = Ame.parente(h, qui), w = qui.x > h.x ? 1 : -1;
        const proche = p === 'conjoint' || p === 'parent' || p === 'enfant';
        if (proche && chance(0.4)) { Ame.geste(h, p === 'conjoint' ? 'baiser' : 'calin', 1.3, w); if (qui.anim !== 'hache') Ame.geste(qui, p === 'conjoint' ? 'baiser' : 'calin', 1.3, -w); if (vu) Effets.ajouter('coeurs', (h.x + qui.x) / 2, h.y - 0.7, { n: 1 }); }
        else if (s < -40) { Ame.geste(h, 'bras', 1.2, -w); Ame.emouvoir(h, 'colere', 3); }
        else { Ame.geste(h, 'coucou', 1.1, w); if (chance(0.6)) Ame.geste(qui, 'coucou', 1.1, -w); if (!p) { Ame.attacher(h, qui, 0.8); } }
        if (vu && !h.parole && chance(s > 40 || s < -40 || proche ? 0.6 : 0.3)) Ame.dire(h, Paroles.salutation(h, qui), { d: 1.7 * (Effets.tempo || 1) });
      }
    }
    // on chante en travaillant
    if (a.manie === 'chante' && ['hache', 'houe', 'faucille', 'marteau', 'pioche', 'seme'].includes(h.anim) && chance(0.12)) { Effets.ajouter('note', h.x, h.y - 0.8, {}); if (vu && !h.parole && chance(0.5)) Ame.dire(h, choisir(['Tralala, tralalère…', 'La la la…', 'Et le bois, et le vent, et le bois…', 'Oh hisse, et la la la…']), { ton: 'chante' }); }
    if (a.manie === 'danse' && h.tache && h.tache.type === 'flaner' && !h.marche && chance(0.1)) { h.anim = 'danse'; }
  }

  // --- les petites choses laissées dans le monde (bonshommes de neige) ---
  function majChoses() {
    const l = G.vie.choses, s = indexSaison();
    for (let k = l.length - 1; k >= 0; k--) {
      const c = l[k];
      if (c.type === 'bonhomme') { if (s !== 3) { c.fonte = (c.fonte || 0) + 1 / 9; if (c.fonte >= 1) l.splice(k, 1); } }
      else l.splice(k, 1);
    }
  }

  return { actives, libre, engager, lancer, replique, invites, places, majAmes, prevoir, bagarre, tacheDeVie, tacheDeNuit, jeuDeVie, tacheScene, presents, sceneDe, veillee, noce, adieu, berceau, attentes };
})();
function majAmes(dt) { Scenes.majAmes(dt); }

// ================= les nouvelles tâches =================
Object.assign(TACHES, {
  noce: Scenes.tacheScene, adieu: Scenes.tacheScene, veillee: Scenes.tacheScene, berceau: Scenes.tacheScene, invention: Scenes.tacheScene,

  // chercher quelqu'un à qui parler : d'abord ceux qui comptent, ou ceux qui vont mal
  bavarder(h, t) {
    if (t.ami) return true;
    let ami = null, best = -Infinity;
    Spatial.autour(h.x, h.y, 9, u => {
      if (u === h || !u.race || !u.ame || estEnfant(u) !== estEnfant(h) || !Scenes.libre(u)) return;
      if (u.tache && !['flaner', 'repos', 'jouer', 'contempler', 'attrouper'].includes(u.tache.type) && !chance(0.06)) return;
      if (Esprit.but(h, 'eviter', u.id)) return;
      const s = Ame.sentiment(h, u);
      const n = -dist2(u.x, u.y, h.x, h.y) * 0.8 + (h.amour && h.amour.id === u.id ? 45 : 0) + (u.deuil > 0 ? 35 : 0) + (u.malade > 0 ? 12 : 0) + (s > 0 ? s * 0.35 : aTrait(h, 'bagarreur') || h.race === 'orque' ? -s * 0.25 : s * 0.25) + alea() * 14;
      if (n > best) { best = n; ami = u; }
    });
    if (!ami || !Scenes.engager(h, ami)) h.tache = { type: 'flaner', t: 0 };
    return false;
  },

  // une vraie conversation
  discussion(h, t, dt) {
    const a = G.habs.get(t.ami);
    if (!a || a.dedans || !a.tache || a.tache.ami !== h.id || a.tenu) return true;
    const d = dist(h.x, h.y, a.x, a.y);
    if (!t.passif && d > 0.85 && !t.conv) {
      h.act = 'va parler à ' + a.prenom;
      if (!t.but || t.t > t.but) { t.but = t.t + 1.5; h.ch = null; }
      const cote = h.x < a.x ? -1 : 1;
      aller(h, Math.floor(a.x), Math.floor(a.y), true, a.x + 0.7 * cote, a.y + 0.02);
      return t.t > (t.cour ? 35 : 18);
    }
    h.dir = a.x > h.x ? 1 : -1;
    if (t.passif) {
      if (d > 1.1) { h.anim = 'idle'; h.act = 'attend ' + a.prenom; return t.t > 60; }
      h.anim = 'parle'; h.act = (a.tache.titre ? a.tache.titreCourt : 'discute avec ' + a.prenom);
      return t.t > 80;
    }
    h.ch = null; h.cibleFine = null;
    if (!t.conv) {
      t.conv = Paroles.converser(h, a, t);
      t.debut = t.t; t.i = -1; t.prochain = 0;
      if (!t.conv) { finTache(a); return true; }
      t.titreCourt = 'discute avec ' + h.prenom;
      a.tache.titre = 1; a.tache.titreCourt = t.titreCourt;
      const f = { message: 5, verifier: 5, refus: 3.4, avertir: 2.6, conseil: 2.4, reconfort: 2, demande: 5, dispute: 3, pardon: 3, deuil: 3, reve: 2.5, cour: 2.5, question: 2, souvenir: 2, gamins: 2, nouvelle: 1.8, bebe: 1.5, ciel: 2 }[t.conv.s] || 1;
      const ti = t.conv.titre; // « parlent du travail » demande un sujet, « Emma console Paul » l'a déjà
      aVoir(h.x, h.y, [h.id, a.id], (/^(parlent|se |s'|font)/.test(ti) ? `${h.prenom} et ${a.prenom} ${ti}` : premiereMaj(ti)) + '.', f);
    }
    h.anim = 'parle'; h.act = ({ cour: 'fait la cour à ', dispute: 'se dispute avec ', deuil: 'console ', demande: 'demande la main ', question: 'questionne ' }[t.conv.s] || 'discute avec ') + (t.conv.s === 'demande' ? de_(a.prenom) : a.prenom);
    const vu = Effets.vu(h.x, h.y), ecoule = t.t - t.debut;
    if (vu || t.i >= 0) {
      if (ecoule >= t.prochain) {
        t.i++;
        if (t.i < t.conv.l.length) {
          const [q, txt, g, e, ton] = t.conv.l[t.i];
          const u = q ? a : h, w = (u === h ? a : h).x > u.x ? 1 : -1, dl = lecture(txt);
          if (g) Ame.geste(u, g, Math.min(2.2, dl), w);
          if (e) Ame.emouvoir(u, e, dl + 2);
          Ame.dire(u, txt, { ton: ton || 'dit', d: dl + 0.2 });
          t.prochain = ecoule + dl;
          return false;
        }
      } else return false;
    } else {
      if (chance(dt * 0.6)) bulle(chance(0.5) ? h : a, t.conv.ic, 1.3);
      if (ecoule < 5) return false;
    }
    // la conversation est finie : ce qu'elle change
    const suite = t.conv.fin ? t.conv.fin() : '';
    const demande = t.demande;
    const suiteAmour = demande ? '' : finDiscussion(h, a);
    if (demande) { finTache(a); finTache(h); marier(h, a); return false; }
    if (suiteAmour === 'demande') { finTache(a); finTache(h); a.tache = { type: 'discussion', t: 0, ami: h.id, passif: true, cour: true }; h.tache = { type: 'discussion', t: 0, ami: a.id, cour: true, demande: true }; return false; }
    if (suite === 'bagarre' && !Esprit.jurePaix(h) && !Esprit.jurePaix(a)) { Scenes.bagarre(h, a); return false; }
    finTache(a);
    return true;
  },

  bagarre(h, t, dt) {
    const a = G.habs.get(t.ami);
    if (!a || !a.tache || a.tache.type !== 'bagarre' || a.dedans) return true;
    h.act = 'se bat avec ' + a.prenom;
    const d = dist(h.x, h.y, a.x, a.y);
    if (d > 0.5 && t.t < 4) { h.ch = null; h.cibleFine = { x: a.x + (h.x < a.x ? -0.42 : 0.42), y: a.y }; }
    else h.cibleFine = null;
    h.dir = a.x > h.x ? 1 : -1; h.anim = 'combat';
    Ame.emouvoir(h, 'colere', 1);
    if (t.premier) {
      if (chance(dt * 5)) Effets.ajouter('poussiere', (h.x + a.x) / 2, h.y, { n: 3, r: 0.4 });
      if (chance(dt * 2.4)) { Effets.ajouter('choc', (h.x + a.x) / 2, h.y - 0.4, {}); Son.jouer('coup', h.x, h.y); }
      if (chance(dt * 0.5)) Ame.dire(chance(0.5) ? h : a, choisir(['Aïe !', 'Prends ça !', 'Ma dent !', 'Et ça, c\'est pour la soupe !', 'Tu mords ?!', 'Lâche mes cheveux !']), { ton: 'crie', d: 1.4 });
      if (t.t > 4.8) {
        // ça se termine
        const nus = u => (RACES[u.race].force * 0.4 + 2.6) * Combat.degats(u) * hasard(0.55, 1.45) * (aTrait(u, 'robuste') ? 1.1 : 1), poids = t.arene || t.amicale ? nus : forceAttaque;
        const perdant = poids(h) < poids(a) ? h : a, gagnant = perdant === h ? a : h;
        for (const x of [h, a]) { Combat.apprendre(x, 'melee', x === gagnant ? 1.6 : 1, 28); Combat.apprendre(x, 'garde', 1, 28); x.pv = Math.max(Math.min(x.pv, x.pvMax * 0.3), x.pv - (x === perdant ? 5 : 2)); x.oeil = G.temps + JOUR * (x === perdant ? 2 : 0.7); }
        if (t.arene) { finTache(a); finTache(h); Captifs.finArene(gagnant, perdant); return false; }
        if (t.amicale) { finTache(a); finTache(h); perdant.oeil = 0; for (const [x, y] of [[h, a], [a, h]]) { Ame.attacher(x, y, 7); Ame.geste(x, 'rire', 2.2); Ame.emouvoir(x, 'joie', 6); } Ame.dire(gagnant, choisir(['HA ! Encore !', 'Tu tapes comme ma tante. Elle tape bien.', 'Bien. Demain, avec les dents.']), { ton: 'crie' }); return false; }
        Recits.courir('bagarre', perdant, gagnant);
        ajouterBio(perdant, `A pris une raclée ${de_(nomComplet(gagnant))}. Œil au beurre noir.`);
        Ame.souvenir(perdant, 'dispute', `${gagnant.prenom} m'a mis un œil au beurre noir.`, -6, { qui: gagnant.id });
        const sage = [...(villageDe(h) ? villageDe(h).membres : [])].map(id => G.habs.get(id)).find(u => u && u !== h && u !== a && u.tache && u.tache.type === 'attrouper' && (aTrait(u, 'sage') || aTrait(u, 'pacifique') || estVieux(u)));
        finTache(a); finTache(h);
        if (chance(0.3)) { // ça se termine en fou rire
          Ame.dire(perdant, choisir(['…Tu as une dent dans l\'oreille.', 'Pourquoi on se battait, déjà ?']), { force: false }); Ame.geste(h, 'rire', 2.4); Ame.geste(a, 'rire', 2.4);
          for (const [x, y] of [[h, a], [a, h]]) { Ame.attacher(x, y, 40); const l = x.ame.liens[y.id]; if (l) l.raison = ''; Ame.emouvoir(x, 'joie', 5); }
          ajouterBio(h, `S'est battu${accordE(h)} avec ${nomComplet(a)}, puis en a ri.`);
        } else {
          for (const [x, y] of [[h, a], [a, h]]) Ame.attacher(x, y, -8);
          if (sage) Ame.dire(sage, choisir(['ÇA SUFFIT ! Vous avez quel âge ?', 'Assez ! On vous entend de la mer.', 'Séparez-vous. Maintenant.']), { ton: 'crie' });
          else Ame.dire(gagnant, choisir(['Voilà.', 'On en reste là.', 'Et que ça te serve.']));
        }
        return false;
      }
    }
    return t.t > 8;
  },
  attrouper(h, t, dt) {
    h.act = 'regarde ce qui se passe';
    if (!t.arrive) {
      const c = caseDe(t.px, t.py);
      const r = c >= 0 && marchable(c) ? aller(h, caseX(c), caseY(c), false, t.px, t.py) : 'ok';
      if (r) t.arrive = true;
      return t.t > (t.duree || 6);
    }
    h.dir = t.x > h.x ? 1 : -1; h.anim = 'idle';
    if (!h.geste && chance(dt * 0.7)) Ame.geste(h, choisir(['poing', 'saute', 'applaudit', 'non']), 1.2);
    if (chance(dt * 0.12)) Ame.dire(h, choisir(['Vas-y !', 'Arrêtez !', 'Oh là là…', 'Je mets deux pommes sur le grand.', 'Pas dans les salades !', 'Séparez-les !']), { ton: 'crie', d: 1.5 });
    return t.t > (t.duree || 6);
  },

  // ce que provoque un miracle
  emerveille(h, t) {
    h.ch = null; h.cibleFine = null;
    h.anim = t.genou ? 'adore' : 'ciel'; h.act = t.genou ? 'tombe à genoux' : 'regarde le ciel, bouche bée';
    return t.t > (t.duree || 3);
  },
  // tu lui parles
  ecouteCiel(h, t) {
    h.ch = null; h.cibleFine = null; h.anim = h.geste ? 'idle' : 'ciel'; h.act = 'écoute le ciel';
    if (t.fin === undefined) t.fin = t.t + 9;
    return t.t > t.fin;
  },
  prierCiel(h, t, dt) {
    if (!t.phase) { t.phase = 'prie'; h.dir = chance(0.5) ? 1 : -1; }
    h.anim = 'adore'; h.act = 'parle au ciel';
    if (!t.dit && t.t > 1) { t.dit = Ciel.prier(h); if (!t.dit) return true; Ame.dire(h, t.dit.txt, { ton: 'prie', d: lecture(t.dit.txt) + 1 }); if (!h.parole) bulle(h, '🙏', 2.5); if (t.dit.type !== 'merci') aVoir(h.x, h.y, [h.id], `${h.prenom} te parle.`, 4); }
    return t.t > 6;
  },

  // une visite au cimetière : on donne des nouvelles
  pleurer(h, t, dt) {
    const o = G.objets.get(t.tombe);
    if (!o) return true;
    if (!t.arrive) {
      h.act = 'se rend sur une tombe';
      if (!t.px) { t.px = o.x + hasard(-0.4, 0.4); t.py = o.y + 0.42; }
      const r = aller(h, Math.floor(o.x), Math.floor(o.y), true, t.px, t.py);
      if (r === 'echec') return true;
      if (r === 'ok') { t.arrive = true; t.t = 0; }
      return false;
    }
    h.anim = 'pleure'; h.act = 'se recueille sur la tombe ' + de_(o.nom.split(' ')[0]);
    const m = G.morts.get(o.hab);
    if (m && !t.dit && t.t > 1.2) { t.dit = 1; const x = Recits.auMort(h, m); Ame.dire(h, x, { ton: 'murmure', d: lecture(x) + 0.6 }); aVoir(h.x, h.y, [h.id], `${h.prenom} parle à ${m.prenom}, qui n'est plus là.`, 3.5); }
    if (chance(dt * 0.4) && !h.parole) bulle(h, choisir(['💧', '😢']), 1.5);
    if (t.t > 7) { if (o.fleurs < 3) o.fleurs++; return true; }
    return false;
  },

  // ---------- poursuivre son rêve ----------
  reveSommet(h, t) {
    if (!t.but) {
      const ile = M.ile[caseDe(h.x, h.y)];
      const cache = G._sommets || (G._sommets = {});
      let c = cache[ile];
      if (!c || G.temps - c.t > 60 || G.temps < c.t) {
        let best = -1, m = -Infinity;
        for (let i = 0; i < M.N; i++) if (M.ile[i] === ile && M.alt[i] > m && marchable(i)) { m = M.alt[i]; best = i; }
        c = cache[ile] = { i: best, t: G.temps };
      }
      if (c.i < 0) return true;
      t.but = c.i;
      const v = villageDe(h); if (v && v.res.nourriture > 3) { v.res.nourriture -= 1; h.faim = 0; }
      Ame.dire(h, choisir(['Aujourd\'hui, je monte.', 'Je reviens avant la nuit. Peut-être.']));
      aVoir(h.x, h.y, [h.id], `${h.prenom} part voir le monde depuis le plus haut sommet.`, 4);
    }
    h.act = 'monte vers le sommet';
    if (!t.arrive) { const r = aller(h, caseX(t.but), caseY(t.but)); if (r === 'echec') return true; if (r === 'ok') { t.arrive = true; t.fin = t.t + 7; } return false; }
    h.anim = 'ciel'; h.act = 'regarde le monde d\'en haut';
    if (!t.fait && t.t > t.fin - 5.5) { t.fait = 1; if (h.ame.reve && h.ame.reve.type === 'sommet') Ame.accomplir(h, 'sommet'); Recits.courir('sommet', h); Ame.dire(h, choisir(['JE VOIS TOUT !', 'C\'est chez nous, ce petit point ?', 'On est si petits. C\'est bien.']), { ton: 'crie' }); }
    return t.t > t.fin;
  },
  reveBout(h, t) {
    if (!t.but) {
      const ile = M.ile[caseDe(h.x, h.y)];
      let best = -1, m = -1;
      for (let k = 0; k < 500; k++) { const i = (alea() * M.N) | 0; if (M.ile[i] !== ile || !marchable(i) || !bordDeau(i)) continue; const d = dist2(caseX(i), caseY(i), h.x, h.y); if (d > m && d < 2500) { m = d; best = i; } }
      if (best < 0) return true;
      t.but = best;
      const v = villageDe(h); if (v && v.res.nourriture > 3) { v.res.nourriture -= 1; h.faim = 0; }
      Ame.dire(h, 'Je vais voir où ça s\'arrête.');
      aVoir(h.x, h.y, [h.id], `${h.prenom} part marcher jusqu'au bout du monde.`, 4);
    }
    h.act = 'marche vers le bout du monde';
    if (!t.arrive) { const r = aller(h, caseX(t.but), caseY(t.but)); if (r === 'echec') return true; if (r === 'ok') { t.arrive = true; t.fin = t.t + 7; const e = eauVoisine(t.but); if (e >= 0) h.dir = caseX(e) >= caseX(t.but) ? 1 : -1; } return false; }
    h.anim = 'assis'; h.act = 'regarde le bout du monde';
    if (!t.fait && t.t > t.fin - 5.5) { t.fait = 1; Ame.accomplir(h, 'bout'); Recits.courir('bout', h); Ame.dire(h, choisir(['Alors c\'est là.', 'La terre s\'arrête. L\'eau, non.', 'Et après ?'])); }
    return t.t > t.fin;
  },
  planter(h, t) {
    if (!t.but) {
      const v = villageDe(h), r = h.ame.reve;
      const cx = r && r.lieu ? r.lieu.x : v ? v.x + Math.cos(h.id) * (v.rayon + 1) : h.x, cy = r && r.lieu ? r.lieu.y : v ? v.y + Math.sin(h.id) * (v.rayon + 1) : h.y;
      t.but = chercherCase(cx, cy, 6, c => (M.type[c] === TY.HERBE || M.type[c] === TY.COLLINE) && caseLibre(c) && M.usure[c] < 0.25);
      if (t.but < 0) return true;
      if (r && r.type === 'foret' && !r.lieu) r.lieu = { x: caseX(t.but), y: caseY(t.but) };
    }
    h.act = 'va planter un arbre';
    if (!t.arrive) { const r = aller(h, caseX(t.but), caseY(t.but), true); if (r === 'echec') return true; if (r === 'ok') { t.arrive = true; t.t = 0; h.dir = caseX(t.but) + 0.5 > h.x ? 1 : -1; } return false; }
    h.anim = 'cueille'; h.act = 'plante un arbre';
    if (t.t > 2.6) {
      if (caseLibre(t.but)) { creerArbre(t.but, null, 0.06); Effets.ajouter('feuilles', caseX(t.but) + 0.5, caseY(t.but) + 0.5, { n: 6 }); }
      const r = h.ame.reve;
      if (r && r.type === 'foret' && !r.etat) { r.n++; Ame.dire(h, choisir(['Pousse, toi.', `${choisir(['Gaston', 'Huguette', 'Firmin', 'Ondine', 'Barnabé'])}. Tu t'appelleras ${choisir(['comme ça', 'comme mon oncle'])}.`, `Le ${['premier', 'deuxième', 'troisième', 'quatrième', 'dernier'][Math.min(4, r.n - 1)]}. Il m'en faut cinq.`])); if (r.n >= 5) Ame.verifierReve(h); }
      return true;
    }
    return false;
  },
  apprivoiser(h, t, dt) {
    if (!t.cible) {
      let best = null, bd = 420;
      for (const a of G.anis.values()) { if (a.maitre || a.mort || ESPECES_ANI[a.esp].domestique || a.esp === 'zombie' || a.esp === 'ours' || (a.esp === 'loup' && !aTrait(h, 'courageux'))) continue; const d = dist2(a.x, a.y, h.x, h.y) + alea() * 40; if (d < bd && M.ile[caseDe(a.x, a.y)] === M.ile[caseDe(h.x, h.y)]) { bd = d; best = a; } }
      if (!best) return true;
      t.cible = best.id;
    }
    const a = G.anis.get(t.cible);
    if (!a || a.maitre) return true;
    const d = dist(h.x, h.y, a.x, a.y);
    h.act = 'approche doucement ' + (ESPECES_ANI[a.esp].art || 'un ') + ESPECES_ANI[a.esp].nom.toLowerCase();
    if (d > 1) { t.vitesse = d < 4 ? 0.7 : 1; if (d < 5) { a.calme = G.temps + 3; } if (!t.but || t.t > t.but) { t.but = t.t + 1; h.ch = null; } aller(h, Math.floor(a.x), Math.floor(a.y), true); return t.t > 38; }
    h.ch = null; h.cibleFine = null; h.dir = a.x > h.x ? 1 : -1; h.anim = 'offre'; a.calme = G.temps + 3; a.etat = 'repos'; a.t = 0; a.but = null; a.dir = -h.dir;
    if (!t.face) { t.face = t.t; Ame.dire(h, choisir(['Doucement… Là.', 'Je ne te veux pas de mal.', 'Tiens. C\'est pour toi.']), { ton: 'murmure' }); aVoir(h.x, h.y, [h.id], `${h.prenom} tend la main à ${(ESPECES_ANI[a.esp].art || 'un ')}${ESPECES_ANI[a.esp].nom.toLowerCase()}.`, 3.5); }
    if (t.t - t.face > 3.5) {
      if (chance(h.ame.manie === 'betes' ? 0.8 : 0.55)) adopterBete(h, a);
      else { Ame.dire(h, choisir(['…Une autre fois.', 'Il a eu peur. Moi aussi.'])); a.calme = 0; a.etat = 'fuite'; a.fuyant = { x: h.x, y: h.y }; a.t = 0; }
      return true;
    }
    return false;
  },
  musique(h, t, dt) {
    const v = villageDe(h);
    if (!t.place) { const a = alea() * Math.PI * 2; t.place = v ? { x: v.x + Math.cos(a) * 2.2, y: v.y + 0.4 + Math.sin(a) * 1.6 } : { x: h.x, y: h.y }; }
    if (!t.arrive) { h.act = 'cherche un coin pour jouer'; const c = caseDe(t.place.x, t.place.y); const r = c >= 0 && marchable(c) ? aller(h, caseX(c), caseY(c), false, t.place.x, t.place.y) : 'ok'; if (r) { t.arrive = true; t.t = 0; } return false; }
    h.anim = h.ame.manie === 'tambour' ? 'tambour' : 'flute'; h.act = h.ame.manie === 'tambour' ? 'joue du tambour' : 'joue de la flûte';
    if (!t.son) { t.son = 1; Son.jouer(h.ame.manie === 'tambour' ? 'tambour' : 'flute', h.x, h.y); Spatial.autour(h.x, h.y, 6, u => { if (u.race && u !== h && estEnfant(u) && Scenes.libre(u) && chance(0.6)) { finTache(u); const a = hasard(0.2, 2.9); u.tache = { type: 'danserAutour', t: 0, x: h.x, y: h.y, px: h.x + Math.cos(a) * 1.1, py: h.y + 0.2 + Math.sin(a) * 0.6 }; } }); }
    if (chance(dt * 1.6)) Effets.ajouter('note', h.x, h.y - 0.8, {});
    if (t.t > 7) { const r = h.ame.reve; if (r && r.type === 'musique' && !r.etat) { r.n++; if (r.n === 2) Ame.dire(h, 'Un soir, je jouerai devant tout le monde.'); } return true; }
    return false;
  },
  danserAutour(h, t) {
    h.act = 'danse sur la musique';
    if (!t.arrive) { const c = caseDe(t.px, t.py); const r = c >= 0 && marchable(c) ? aller(h, caseX(c), caseY(c), false, t.px, t.py) : 'ok'; if (r) t.arrive = true; return t.t > 7; }
    h.anim = 'danse'; h.dir = t.x > h.x ? 1 : -1; Ame.emouvoir(h, 'joie', 1);
    return t.t > 7;
  },
  etoiles(h, t, dt) {
    if (!t.place) { const v = villageDe(h); const j = caseAuHasardAutour(h.x, h.y, 4, i => marchable(i) && !M.champ[i] && M.usure[i] < 0.4, 12); t.place = j >= 0 ? j : caseDe(h.x, h.y); }
    if (!t.arrive) { h.act = 'cherche un coin d\'herbe'; const r = aller(h, caseX(t.place), caseY(t.place)); if (r) { t.arrive = true; t.t = 0; } return false; }
    h.anim = 'couche'; h.act = 'compte les étoiles'; h.ame.compte += dt * 3;
    if (!t.dit && t.t > 1.5) { t.dit = 1; const n = Math.floor(h.ame.compte) + 200; Ame.dire(h, choisir([`${n}… ${n + 1}… ${n + 2}…`, 'Celle-là, elle a bougé.', 'Et si quelqu\'un nous comptait aussi ?', 'Il y en a une de plus qu\'hier.']), { ton: 'murmure' }); aVoir(h.x, h.y, [h.id], `${h.prenom} compte les étoiles.`, 2.5); }
    if (t.t > 8 || heureJour() > h.reveil && heureJour() < 0.7) { const r = h.ame.reve; if (r && r.type === 'etoiles' && !r.etat) r.n++; return true; }
    return false;
  },
  offrir(h, t) {
    const c = G.habs.get(t.ami);
    if (!c || c.dedans) return true;
    if (!t.fleur) {
      if (!t.but) { t.but = caseAuHasardAutour(h.x, h.y, 5, i => marchable(i) && M.type[i] === TY.HERBE && M.usure[i] < 0.3, 14); if (t.but < 0) return true; }
      h.act = 'cherche une fleur';
      const r = aller(h, caseX(t.but), caseY(t.but)); if (r === 'echec') return true;
      if (r === 'ok') { t.fleur = 1; t.t2 = t.t; h.anim = 'cueille'; }
      return false;
    }
    if (t.t - t.t2 < 1.2) { h.anim = 'cueille'; return false; }
    h.anim = ''; h.act = 'apporte une fleur à ' + c.prenom; h.bouquet = G.temps + 1;
    const d = dist(h.x, h.y, c.x, c.y);
    if (d > 0.85) { if (!t.r || t.t > t.r) { t.r = t.t + 1; h.ch = null; } aller(h, Math.floor(c.x), Math.floor(c.y), true, c.x + (h.x < c.x ? -0.6 : 0.6), c.y + 0.02); return t.t > 25; }
    const w = c.x > h.x ? 1 : -1;
    h.dir = w; h.bouquet = 0;
    Ame.geste(h, 'offre', 1.8, w); Ame.emouvoir(c, 'amour', 6); Ame.emouvoir(h, 'amour', 6); Effets.ajouter('coeurs', (h.x + c.x) / 2, h.y - 0.6, { n: 4 });
    if (c.tache && c.tache.type !== 'dormir') Ame.geste(c, 'calin', 1.8, -w);
    Ame.dire(h, choisir(['Tiens. C\'est toi, en plus petit.', 'Elle poussait. J\'ai pensé à toi.', 'Pour rien. Parce que c\'est aujourd\'hui.', 'J\'en ai fait tomber la moitié. Voilà l\'autre.']));
    Ame.attacher(h, c, 5); Ame.attacher(c, h, 9); c.humeur = Math.min(100, c.humeur + 12); c.fleur = G.temps + JOUR;
    aVoir(h.x, h.y, [h.id, c.id], `${h.prenom} apporte une fleur à ${c.prenom}.`, 3);
    if (chance(0.3)) Ame.souvenir(c, 'fete', `${h.prenom} m'a apporté une fleur. Pour rien.`, 6, { qui: h.id });
    return true;
  },

  // ---------- les jeux ----------
  neige(h, t, dt) {
    const a = G.habs.get(t.ami);
    if (!a || !a.tache || a.tache.type !== 'neige' || t.t > 9 || indexSaison() !== 3) return true;
    h.act = 'fait une bataille de boules de neige avec ' + a.prenom;
    const d = dist(h.x, h.y, a.x, a.y);
    h.dir = a.x > h.x ? 1 : -1;
    if (d > 4) { h.ch = null; h.cibleFine = { x: a.x, y: a.y }; h.anim = ''; return false; }
    if (d < 1.6) { const n = { x: h.x - (a.x - h.x), y: h.y - (a.y - h.y) * 0.5 }; const c = caseDe(n.x, n.y); h.ch = null; h.cibleFine = c >= 0 && marchable(c) ? n : null; }
    else h.cibleFine = null;
    h.anim = 'joue'; Ame.emouvoir(h, 'joie', 1);
    if (!t.lance || t.t > t.lance) {
      t.lance = t.t + hasard(1.1, 2.2); Ame.geste(h, 'lance', 0.5, h.dir);
      Effets.ajouter('boule', h.x, h.y - 0.5, { tx: a.x, ty: a.y - 0.45 });
      if (chance(0.55)) { Ame.geste(a, 'saute', 0.6); Son.jouer('ploc', a.x, a.y); if (chance(0.35)) Ame.dire(a, choisir(['En pleine face !', 'J\'en ai dans le cou !', 'Raté ! …Non, pas raté.', 'Vengeance !', 'Hé !']), { ton: 'crie', d: 1.5 }); }
    }
    return false;
  },
  bonhomme(h, t, dt) {
    if (!t.but) { const v = villageDe(h); t.but = caseAuHasardAutour(v ? v.x : h.x, v ? v.y : h.y, 5, i => marchable(i) && caseLibre(i) && !M.champ[i], 20); if (t.but < 0) return true; }
    if (!t.arrive) { h.act = 'cherche de la belle neige'; const r = aller(h, caseX(t.but), caseY(t.but), true); if (r === 'echec') return true; if (r === 'ok') { t.arrive = true; t.t = 0; h.dir = caseX(t.but) + 0.5 > h.x ? 1 : -1; } return false; }
    h.anim = 'cueille'; h.act = 'fait un bonhomme de neige';
    if (t.t > 5) {
      const nom = choisir(['Gros-Froid', 'Monsieur Blanc', 'Boule', 'Oncle Glaçon', 'Gontran', 'Le Chef']);
      G.vie.choses.push({ type: 'bonhomme', x: caseX(t.but) + 0.5, y: caseY(t.but) + 0.6, par: h.prenom, nom, s: h.id });
      Ame.dire(h, `Tu t'appelles ${nom}. Ne bouge pas.`); Ame.geste(h, 'saute', 1.2); Ame.emouvoir(h, 'joie', 6);
      aVoir(h.x, h.y, [h.id], `${h.prenom} a fait un bonhomme de neige. Il s'appelle ${nom}.`, 2.5);
      Ame.souvenir(h, 'neige', `J'ai fait un bonhomme de neige. Il s'appelait ${nom}.`, 5);
      return true;
    }
    return indexSaison() !== 3;
  },
  flaques(h, t, dt) {
    if (!t.n) { t.n = 1; t.vitesse = 1.2; }
    h.act = 'saute dans les flaques';
    if (!t.but) { t.but = caseAuHasardAutour(h.x, h.y, 2.5, marchable, 10); if (t.but < 0) return true; }
    const r = aller(h, caseX(t.but), caseY(t.but));
    if (r === 'echec') return true;
    if (r === 'ok') { Effets.ajouter('eclaboussure', h.x, h.y, { n: 9 }); Son.jouer('ploc', h.x, h.y); Ame.geste(h, 'saute', 0.8); Ame.emouvoir(h, 'joie', 4); if (chance(0.25)) Ame.dire(h, choisir(['PLOUF !', 'Encore !', 'J\'ai les pieds qui nagent !']), { ton: 'crie', d: 1.4 }); t.but = 0; t.n++; }
    return t.n > 5;
  },
  cerfvolant(h, t, dt) {
    if (!t.a) t.a = alea() * 6;
    const v = villageDe(h);
    h.act = 'fait voler un cerf-volant'; t.vitesse = 1.1; t.a += dt * 0.7;
    if (!t.but) { t.but = caseAuHasardAutour(v ? v.x : h.x, v ? v.y : h.y, 6, marchable, 12); if (t.but < 0) return true; }
    const r = aller(h, caseX(t.but), caseY(t.but));
    if (r === 'echec') return true;
    if (r === 'ok') t.but = 0;
    h.volant = { x: h.x - h.dir * 0.7 + Math.sin(t.a * 2) * 0.35, y: h.y - 2.6 + Math.sin(t.a * 3.1) * 0.25, t: G.temps };
    if (t.t > 12) { h.volant = null; return true; }
    return false;
  }
});

// Une bête adoptée : elle a un nom, elle suit, elle attend
function adopterBete(h, a) {
  const pris = new Set([...G.anis.values()].map(x => x.nom));
  a.nom = choisir(NOMS_BETES.filter(n => !pris.has(n)).concat(['Machin'])); a.maitre = h.id; a.suit = 0; a.cible = 0; a.etat = 'repos'; a.t = 0; a.maitreNom = h.prenom;
  a.esperance = Math.max(a.esperance, ageAns(a.naissance) + 6);
  Ame.de(h).compagnon = a.id;
  const E = ESPECES_ANI[a.esp];
  ajouterBio(h, `A apprivoisé ${E.art || 'un '}${E.nom.toLowerCase()}, « ${a.nom} ».`);
  Ame.souvenir(h, 'bete', `${a.nom} a mangé dans ma main.`, 8);
  Ame.dire(h, choisir([`${a.nom}. Tu t'appelles ${a.nom}.`, `Bonjour, ${a.nom}.`, `Tu viens, ${a.nom} ?`])); Ame.emouvoir(h, 'emerveille', 7);
  Effets.ajouter('coeurs', a.x, a.y - 0.5, { n: 5 });
  Recits.courir('bete', h, null, a);
  noter(`${nomComplet(h)} a apprivoisé ${E.art || 'un '}${E.nom.toLowerCase()} : ${a.nom}.`, { type: 'divers', x: h.x, y: h.y, qui: [h.id] });
  if (h.ame.reve && h.ame.reve.type === 'animal') Ame.verifierReve(h);
}
// ce que fait une bête qui a un maître ; renvoie true si elle s'en est occupée
function majCompagnon(a, dt) {
  const m = G.habs.get(a.maitre), E = ESPECES_ANI[a.esp];
  if (!m) {
    // son maître est mort : elle reste près de la tombe, puis quelqu'un la recueille
    const mort = G.morts.get(a.maitre);
    if (mort && !a.veille) {
      const tombe = [...G.objets.values()].find(o => o.type === 'tombe' && o.hab === a.maitre);
      a.veille = { x: tombe ? tombe.x + 0.45 : a.x, y: tombe ? tombe.y + 0.25 : a.y, t: G.temps };
      if (tombe) { noter(`${a.nom} ne quitte plus la tombe ${de_(mort.prenom)}.`, { type: 'divers', x: tombe.x, y: tombe.y, qui: [mort.id] }); aVoir(tombe.x, tombe.y, [], `${a.nom} attend ${mort.prenom}, qui ne viendra plus.`, 5); }
    }
    if (!a.veille) { a.maitre = 0; a.nom = ''; return false; }
    if (G.temps - a.veille.t > JOUR * 2.5) {
      let nv = null;
      if (mort) for (const id of mort.enfants.concat([mort.conjoint])) { const u = G.habs.get(id); if (u && u.ame && !estBebe(u) && !u.ame.compagnon) { nv = u; break; } }
      if (!nv) Spatial.autour(a.x, a.y, 9, u => { if (u.race && u.ame && !estBebe(u) && !u.ame.compagnon && !u.dedans) { nv = u; if (estEnfant(u)) return false; } });
      if (nv) { a.maitre = nv.id; a.maitreNom = nv.prenom; nv.ame.compagnon = a.id; a.veille = null; ajouterBio(nv, `A recueilli ${a.nom}${mort ? `, la bête ${de_(mort.prenom)}` : ''}.`); Ame.dire(nv, `Viens, ${a.nom}. On rentre.`); }
      else if (G.temps - a.veille.t > JOUR * 6) { a.maitre = 0; a.nom = ''; a.veille = null; return false; }
      return true;
    }
    if (dist2(a.x, a.y, a.veille.x, a.veille.y) > 0.15) { a.but = { x: a.veille.x, y: a.veille.y }; bougerVersBut(a, dt, E.vit); } else { a.anim = 'couche'; a.but = null; }
    return true;
  }
  if (M.ile[caseDe(a.x, a.y)] !== M.ile[caseDe(m.x, m.y)] && !m.dedans && !m.dansBateau) { return false; }
  const d2 = dist2(a.x, a.y, m.x, m.y);
  if (d2 > 1.8 && !(m.dedans && d2 < 4)) { a.but = { x: m.x + Math.cos(a.id) * 0.6, y: m.y + 0.12 + Math.sin(a.id) * 0.25 }; bougerVersBut(a, dt, Math.min(2.4, E.vit * (d2 > 16 ? 1.6 : 1.25) + 0.3)); return true; }
  a.anim = m.dedans || m.anim === 'dort' ? 'couche' : (a.t % 3) < 1.4 && E.gibier ? 'broute' : '';
  if (a.t > 4) { a.t = 0; if (!m.dedans && chance(0.3)) a.but = { x: m.x + hasard(-0.9, 0.9), y: m.y + hasard(-0.3, 0.5) }; if (m.tache && ['repos', 'flaner'].includes(m.tache.type) && chance(0.12)) { Ame.geste(m, 'caresse', 1.6, a.x > m.x ? 1 : -1); if (chance(0.4)) Ame.dire(m, choisir([`Hein, ${a.nom} ?`, `C'est qui, le plus beau ? C'est ${a.nom}.`, `${a.nom}, arrête de manger ça.`, `Toi, tu me comprends.`])); } }
  if (a.but) { if (bougerVersBut(a, dt, E.vit * 0.6)) a.but = null; }
  return true;
}
