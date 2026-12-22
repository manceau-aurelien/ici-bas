'use strict';
// ===== Ici-Bas · les pouvoirs du dieu (toi) =====

const CATEGORIES = [
  { id: 'divin', nom: 'Regarder', ic: '👁️' },
  { id: 'terre', nom: 'Façonner', ic: '⛰️' },
  { id: 'vie', nom: 'Peuples', ic: '🧑‍🤝‍🧑' },
  { id: 'animaux', nom: 'Animaux', ic: '🐑' },
  { id: 'bienfaits', nom: 'Bienfaits', ic: '✨' },
  { id: 'calamites', nom: 'Calamités', ic: '🌩️' }
];

const POUVOIRS = [
  { id: 'inspecter', cat: 'divin', nom: 'Observer', ic: '🔍', desc: 'Clique sur un habitant, un animal, un bâtiment ou un village pour tout savoir de lui.' },
  { id: 'parler', cat: 'divin', nom: 'Parler', ic: '💬', desc: 'Clique sur un habitant et parle-lui avec tes mots. Il réfléchit, te répond, et peut changer de vie… ou te demander pourquoi.' },
  { id: 'main', cat: 'divin', nom: 'Main divine', ic: '✋', desc: 'Attrape un habitant ou un animal et dépose-le ailleurs.' },
  { id: 'favori', cat: 'divin', nom: 'Favori', ic: '⭐', desc: 'Marque un habitant : tu seras prévenu de ce qui lui arrive.' },

  { id: 'elever', cat: 'terre', nom: 'Terre', ic: '🟫', desc: 'Fait monter la terre (maintiens le bouton).', pinceau: true },
  { id: 'creuser', cat: 'terre', nom: 'Eau', ic: '🌊', desc: 'Creuse la terre, la mer monte (maintiens le bouton).', pinceau: true },
  { id: 'montagne', cat: 'terre', nom: 'Montagne', ic: '🏔️', desc: 'Dresse des montagnes, riches en pierre et en fer.', pinceau: true },
  { id: 'aplanir', cat: 'terre', nom: 'Aplanir', ic: '〰️', desc: 'Adoucit le relief en douces prairies.', pinceau: true },
  { id: 'foret', cat: 'terre', nom: 'Forêt', ic: '🌳', desc: 'Fait pousser des arbres.', pinceau: true },
  { id: 'prairie', cat: 'terre', nom: 'Prairie fleurie', ic: '🌼', desc: 'Rend la terre plus verte et plus fertile, fait pousser des buissons à baies.', pinceau: true },

  { id: 'humain', cat: 'vie', nom: 'Humains', ic: '🧑', desc: 'Ambitieux et bavards : bons fermiers, vite alliés, vite envieux du champ d\'à côté.', race: true },
  { id: 'sylvain', cat: 'vie', nom: 'Sylvains', ic: '🧝', desc: 'Pacifiques et rêveurs : longue vie, peu d\'enfants, excellents archers. Ils relâchent leurs prisonniers.', race: true },
  { id: 'nain', cat: 'vie', nom: 'Nains', ic: '🧔', desc: 'Travailleurs, têtus et rancuniers. Ils aiment les collines et n\'oublient aucun affront.', race: true },
  { id: 'orque', cat: 'vie', nom: 'Orques', ic: '👹', desc: 'Belliqueux : ils vivent vite, grandissent vite, et font la guerre à tout ce qui n\'est pas orque.', race: true },

  { id: 'personnage', cat: 'vie', nom: 'Personnage', ic: '✍️', desc: 'Compose quelqu\'un toi-même (peuple, âge, nom, caractère, passé), puis clique sur la terre pour l\'y faire naître.', race: true },

  { id: 'mouton', cat: 'animaux', nom: 'Moutons', ic: '🐑', desc: 'Paisibles, ils broutent en troupeau.' },
  { id: 'cerf', cat: 'animaux', nom: 'Cerfs', ic: '🦌', desc: 'Gibier farouche des forêts.' },
  { id: 'lapin', cat: 'animaux', nom: 'Lapins', ic: '🐇', desc: 'Petits et vite nombreux.' },
  { id: 'loup', cat: 'animaux', nom: 'Loups', ic: '🐺', desc: 'Chassent en meute, la nuit ils rôdent.' },
  { id: 'ours', cat: 'animaux', nom: 'Ours', ic: '🐻', desc: 'Solitaires et très forts. Mieux vaut ne pas les déranger.' },

  { id: 'pluie', cat: 'bienfaits', nom: 'Pluie', ic: '🌧️', desc: 'Fait pleuvoir : les champs et les arbres poussent, les incendies s\'éteignent.', pinceau: true },
  { id: 'benir', cat: 'bienfaits', nom: 'Bénédiction', ic: '🌟', desc: 'Une lumière dorée pour un an : récoltes doublées, bonne humeur, naissances.', pinceau: true },
  { id: 'abondance', cat: 'bienfaits', nom: 'Abondance', ic: '🍞', desc: 'Remplit le grenier du village le plus proche.' },
  { id: 'guerir', cat: 'bienfaits', nom: 'Guérison', ic: '💚', desc: 'Soigne les blessés et les malades.', pinceau: true },
  { id: 'heros', cat: 'bienfaits', nom: 'Héros', ic: '🛡️', desc: 'Clique sur un habitant : il devient un héros, plus fort, et vivra plus longtemps.' },
  { id: 'inspirer', cat: 'bienfaits', nom: 'Inspiration', ic: '💡', desc: 'Clique sur un habitant : une idée lui traverse la tête, et son village avance d\'un bond dans ce qu\'il cherche.' },
  { id: 'delivrer', cat: 'bienfaits', nom: 'Délivrance', ic: '🗝️', desc: 'Brise les liens des prisonniers touchés : ils rentrent chez eux.', pinceau: true },
  { id: 'concorde', cat: 'bienfaits', nom: 'Concorde', ic: '🕊️', desc: 'Clique sur un village : son royaume fait la paix avec tous ses ennemis.' },

  { id: 'foudre', cat: 'calamites', nom: 'Foudre', ic: '⚡', desc: 'Frappe le sol, peut tuer et mettre le feu.' },
  { id: 'incendie', cat: 'calamites', nom: 'Incendie', ic: '🔥', desc: 'Met le feu. Les villageois courront chercher de l\'eau.' },
  { id: 'meteore', cat: 'calamites', nom: 'Météore', ic: '☄️', desc: 'Une pierre du ciel : un cratère, des flammes, parfois un lac.' },
  { id: 'seisme', cat: 'calamites', nom: 'Séisme', ic: '💥', desc: 'La terre tremble et les maisons s\'écroulent.' },
  { id: 'zombies', cat: 'calamites', nom: 'Zombies', ic: '🧟', desc: 'Les morts sortent de terre. Leur morsure couve un jour ou deux, puis le mordu meurt… et se relève. La Guérison soigne la morsure, la Bénédiction brûle les morts.' },
  { id: 'peste', cat: 'calamites', nom: 'Épidémie', ic: '🦠', desc: 'Une maladie qui passe d\'un habitant à l\'autre.' },
  { id: 'discorde', cat: 'calamites', nom: 'Discorde', ic: '😡', desc: 'Rend fous de rage les habitants touchés, et pousse leurs royaumes à la guerre.', pinceau: true }
];

// Combien à la fois ? (choix affiché sous les pouvoirs)
const COMBIEN = { peuple: [[1, 'Une personne'], [2, 'Un couple'], [4, 'Une famille'], [6, 'Une tribu']], zombies: [[1, 'Un seul'], [5, 'Une bande'], [15, 'Une horde']] };

const Pouvoirs = (() => {
  const combien = { peuple: 6, zombies: 5 };
  let actif = 'inspecter';
  let rayon = 3;
  let tenu = null;     // habitant ou animal attrapé par la main divine
  let derniereFois = 0;

  const def = id => POUVOIRS.find(p => p.id === id);

  function choisir(id) { actif = id; lacher(); }
  function terre(i) { return i >= 0 && M.alt[i] >= 0; }

  // appelé à l'appui puis en continu tant que le bouton est enfoncé
  function appliquer(wx, wy, dt, debut, cible) {
    const p = def(actif);
    const i = caseDe(wx, wy);
    // ceux qui te voient faire n'oublient pas
    if (['elever', 'creuser', 'montagne', 'aplanir', 'foret', 'prairie', 'guerir', 'incendie', 'discorde', 'pluie', 'foudre'].includes(actif)) Ciel.acte(actif, wx, wy, rayon + (actif === 'foudre' ? 3 : 0));
    switch (actif) {
      case 'elever': modifierTerrain(wx, wy, rayon, (j, w) => { M.alt[j] += 0.42 * w * dt; if (M.alt[j] > 0.62) M.alt[j] -= 0.3 * w * dt; }); break;
      case 'creuser': modifierTerrain(wx, wy, rayon, (j, w) => { M.alt[j] -= 0.42 * w * dt; }); break;
      case 'montagne': modifierTerrain(wx, wy, rayon, (j, w) => { M.alt[j] = Math.min(1.05, M.alt[j] + 0.75 * w * w * dt); }); break;
      case 'aplanir': modifierTerrain(wx, wy, rayon, (j, w) => { const c = M.alt[j] < 0 ? -0.05 : 0.2; M.alt[j] += (c - M.alt[j]) * Math.min(1, 1.6 * w * dt); }); break;
      case 'foret': {
        if (!debut && performance.now() - derniereFois < 70) break;
        derniereFois = performance.now();
        for (let k = 0; k < Math.ceil(rayon / 2); k++) {
          const j = caseAuHasardAutour(wx, wy, rayon, c => (M.type[c] === TY.HERBE || M.type[c] === TY.COLLINE || M.type[c] === TY.SABLE) && caseLibre(c), 8);
          if (j >= 0) { creerArbre(j, null, hasard(0.45, 0.85)); Effets.ajouter('feuilles', caseX(j) + 0.5, caseY(j) + 0.3, { n: 2 }); }
        }
        break;
      }
      case 'prairie': {
        const x0 = Math.floor(wx - rayon), x1 = Math.ceil(wx + rayon), y0 = Math.floor(wy - rayon), y1 = Math.ceil(wy + rayon);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          if (!dans(x, y)) continue;
          const d = Math.hypot(x + 0.5 - wx, y + 0.5 - wy);
          if (d > rayon) continue;
          const j = idx(x, y);
          M.hum[j] = Math.min(1, M.hum[j] + 0.6 * dt * (1 - d / rayon));
          M.type[j] = typeDe(M.alt[j], M.hum[j]);
          if (M.brule[j]) M.brule[j] = Math.max(0, M.brule[j] - dt);
        }
        if (chance(dt * 4)) { const j = caseAuHasardAutour(wx, wy, rayon, c => M.type[c] === TY.HERBE && caseLibre(c), 6); if (j >= 0) creerBuisson(j); }
        Terrain.marquer(x0, y0, x1, y1);
        if (chance(dt * 10)) Effets.ajouter('etoiles', wx, wy, { n: 2, r: rayon * 0.7 });
        break;
      }
      case 'humain': case 'sylvain': case 'nain': case 'orque': {
        if (!debut) break;
        if (!terre(i) || !marchable(i)) { Interface.message('Il faut poser les habitants sur la terre ferme.'); break; }
        const membres = creerTribu(actif, wx, wy, combien.peuple === 6 ? hasardEntier(5, 6) : combien.peuple);
        Effets.ajouter('etoiles', wx, wy, { n: 16, r: 1 });
        Son.jouer('apparition', wx, wy);
        if (!membres[0].vil) noter(membres.length === 1 ? `${nomComplet(membres[0])} apparaît, seul${accordE(membres[0])} au milieu du monde.` : membres.length < 5 ? `${nomComplet(membres[0])} et ${nomComplet(membres[1])} apparaissent${membres.length > 2 ? ' avec leurs enfants' : ', main dans la main'}.` : `Une tribu ${RACES[actif].nom.toLowerCase()} apparaît, menée par ${nomComplet(membres[0])}.`, { type: 'divin', x: wx, y: wy, qui: membres.map(h => h.id), imp: 1 });
        break;
      }
      case 'personnage': {
        if (!debut) break;
        if (!terre(i) || !marchable(i)) { Interface.message('Il faut poser les habitants sur la terre ferme.'); break; }
        Createur.poser(wx, wy);
        break;
      }
      case 'zombies': {
        if (!debut) break;
        if (!terre(i) || !marchable(i)) { Interface.message('Les morts sortent de la terre ferme, pas de l\'eau.'); break; }
        const n = Zombies.invoquer(wx, wy, combien.zombies);
        if (!n) break;
        Son.jouer('zombie', wx, wy); Effets.secousse(n > 5 ? 1.6 : 0.7);
        noter(n > 1 ? `La terre s'ouvre : ${n} morts en sortent.` : 'La terre s\'ouvre : un mort en sort.', { type: 'catastrophe', x: wx, y: wy, imp: 1 });
        Ciel.acte('zombies', wx, wy, 5);
        break;
      }
      case 'mouton': case 'cerf': case 'lapin': case 'loup': case 'ours': {
        if (!debut && performance.now() - derniereFois < 350) break;
        derniereFois = performance.now();
        if (!terre(i) || !marchable(i)) break;
        const n = actif === 'ours' ? 1 : 2;
        for (let k = 0; k < n; k++) { const a = creerAnimal(actif, wx + hasard(-0.4, 0.4), wy + hasard(-0.3, 0.3), hasard(1.5, 4)); a.sexe = k ? 'f' : 'h'; }
        Effets.ajouter('etoiles', wx, wy, { n: 6, r: 0.4 });
        break;
      }
      case 'pluie': {
        G.meteo.pluieVoulue = 1; G.meteo.prochainChangement = Math.max(G.meteo.prochainChangement, JOUR * 0.5);
        G.meteo.pluie = Math.max(G.meteo.pluie, 0.5);
        for (const f of [...G.feux.keys()]) if (dist2(caseX(f), caseY(f), wx, wy) < (rayon + 4) ** 2) G.feux.delete(f);
        const x0 = Math.floor(wx - rayon), y0 = Math.floor(wy - rayon);
        for (let y = y0; y <= y0 + rayon * 2; y++) for (let x = x0; x <= x0 + rayon * 2; x++) if (dans(x, y)) { const j = idx(x, y); M.hum[j] = Math.min(1, M.hum[j] + 0.08 * dt); }
        if (debut) Son.jouer('pluie', wx, wy);
        if (chance(dt * 6)) Terrain.marquer(x0, y0, x0 + rayon * 2, y0 + rayon * 2);
        break;
      }
      case 'benir': {
        if (!debut) break;
        G.benedictions.push({ x: wx, y: wy, r: rayon + 2, t: AN });
        Effets.ajouter('etoiles', wx, wy, { n: 40, r: rayon + 2 });
        for (const h of G.habs.values()) if (dist2(h.x, h.y, wx, wy) < (rayon + 2) ** 2) { h.humeur = Math.min(100, h.humeur + 30); bulle(h, '✨', 2); }
        Son.jouer('benir', wx, wy);
        noter('Une lumière dorée descend du ciel et bénit la terre.', { type: 'divin', x: wx, y: wy });
        Effets.rayon(wx, wy); Ciel.acte('benir', wx, wy, rayon + 2);
        break;
      }
      case 'abondance': {
        if (!debut) break;
        let v = null, bd = 400;
        for (const vv of G.vils.values()) { const d = dist2(vv.x, vv.y, wx, wy); if (d < bd) { bd = d; v = vv; } }
        if (!v) { Interface.message('Aucun village près d\'ici.'); break; }
        v.res.nourriture += 40 + v.membres.size * 2;
        Effets.ajouter('etoiles', v.x, v.y, { n: 30, r: 2 });
        Son.jouer('benir', v.x, v.y);
        noter(`Les greniers ${de_(v.nom)} débordent soudain de vivres.`, { type: 'divin', x: v.x, y: v.y });
        Ciel.acte('abondance', v.x, v.y, v.rayon, { nom: v.nom }); Ciel.majPrieres();
        break;
      }
      case 'guerir': {
        for (const h of G.habs.values()) if (dist2(h.x, h.y, wx, wy) < rayon * rayon) {
          if (h.malade && debut) { h.malade = 0; ajouterBio(h, 'A été guéri' + accordE(h) + ' par une lumière venue du ciel.'); bulle(h, '💚'); }
          if (h.infecte && debut) { Zombies.guerir(h); bulle(h, '💚'); }
          h.pv = Math.min(h.pvMax, h.pv + 25 * dt);
        }
        if (chance(dt * 12)) Effets.ajouter('etoiles', wx, wy, { n: 2, r: rayon });
        break;
      }
      case 'heros': {
        if (!debut) break;
        const h = cible && cible.type === 'hab' ? cible.o : null;
        if (!h) { Interface.message('Clique sur un habitant pour en faire un héros.'); break; }
        if (h.heros) { Interface.message(`${h.prenom} est déjà un héros.`); break; }
        if (estEnfant(h)) { Interface.message('Il faut attendre qu\'il grandisse.'); break; }
        h.heros = true; h.pvMax *= 1.35; h.esperance *= 1.25;
        for (const k of Combat.CLES) Combat.apprendre(h, k, 90, 62); // les dieux lui apprennent en un instant ce que d'autres mettent des années à savoir
        h.pv = h.pvMax;
        h.titre = h.sexe === 'f' ? 'la Bénie' : 'le Béni';
        if (!h.traits.includes('courageux')) { h.traits = h.traits.filter(t => t !== 'peureux'); h.traits.push('courageux'); }
        ajouterBio(h, 'A été choisi' + accordE(h) + ' par les dieux et est devenu' + accordE(h) + ' un héros.');
        noter(`${nomComplet(h)} a été choisi${accordE(h)} par les dieux : ${ilElle(h)} sera désormais « ${h.titre} ».`, { type: 'divin', x: h.x, y: h.y, qui: [h.id], imp: 1 });
        Effets.ajouter('etoiles', h.x, h.y - 0.4, { n: 30, r: 0.6 });
        Son.jouer('benir', h.x, h.y);
        Effets.rayon(h.x, h.y); Ciel.acte('heros', h.x, h.y, 4, { qui: h }); Ame.verifierReve(h);
        break;
      }
      case 'inspirer': {
        if (!debut) break;
        const h = cible && cible.type === 'hab' ? cible.o : null;
        if (!h || estBebe(h)) { Interface.message('Clique sur un habitant pour lui souffler une idée.'); break; }
        if (estEnfant(h)) { Interface.message(`${h.prenom} a déjà mille idées. Attends que ${ilElle(h)} grandisse.`); break; }
        const r = Savoirs.inspirer(h);
        if (!r || !r.ok) { Interface.message(r ? 'Son village sait déjà tout ce qui est à sa portée.' : `${h.prenom} n'a pas de village où faire vivre une idée.`); break; }
        Effets.rayon(h.x, h.y); Effets.ajouter('etoiles', h.x, h.y - 0.8, { n: 16, r: 0.3 }); Son.jouer('benir', h.x, h.y); bulle(h, '💡', 3);
        Ame.geste(h, 'pointe', 2); Ame.emouvoir(h, 'emerveille', 7); Ame.dire(h, choisir(['Attends. ATTENDS.', 'Et si… Oh. Oh !', 'Je viens de penser à quelque chose de très bête. Ou de très grand.', 'Ça vient de tomber dans ma tête.']));
        Ame.souvenir(h, 'miracle', 'Une idée m\'est tombée du ciel, toute chaude.', 7); h.ame.foi = Math.min(100, h.ame.foi + 10);
        noter(`Une idée tombe du ciel dans la tête ${de_(nomComplet(h))} : ${Savoirs.nomMin(r.ok, h.race)}.`, { type: 'divin', x: h.x, y: h.y, qui: [h.id] });
        Interface.message(`${h.prenom} pense ${Savoirs.aNom(r.ok, h.race)}.`);
        break;
      }
      case 'delivrer': {
        const l = Captifs.liste().filter(h => dist2(h.x, h.y, wx, wy) < rayon * rayon);
        if (debut && !l.length) { Interface.message(Captifs.liste().length ? 'Aucun prisonnier ici. Cherche l\'icône ⛓️ au-dessus d\'un nom.' : 'Il n\'y a aucun prisonnier en ce moment.'); break; }
        for (const h of l) { Captifs.liberer(h, 'ciel'); Effets.ajouter('etoiles', h.x, h.y - 0.4, { n: 16, r: 0.5 }); Effets.rayon(h.x, h.y); Son.jouer('benir', h.x, h.y); h.ame.foi = Math.min(100, h.ame.foi + 30); }
        break;
      }
      case 'concorde': {
        if (!debut) break;
        const r = royaumeSous(wx, wy, cible);
        if (!r) { Interface.message('Clique sur un village ou un habitant.'); break; }
        if (!r.guerres.length) { for (const id in r.relations) r.relations[id] = Math.min(100, r.relations[id] + 30); Interface.message(`${LeR(r)} est en paix ; ses voisins l'apprécient davantage.`); break; }
        for (const id of r.guerres.slice()) { const o = G.roys.get(id); if (o) faireLaPaix(r, o); }
        Effets.ajouter('etoiles', wx, wy, { n: 30, r: 3 });
        Ciel.acte('concorde', wx, wy, 8); Ciel.majPrieres();
        break;
      }
      case 'foudre': {
        if (!debut && performance.now() - derniereFois < 300) break;
        derniereFois = performance.now();
        Effets.eclair(wx, wy); Effets.secousse(1.2); Son.jouer('tonnerre', wx, wy);
        for (const h of [...G.habs.values()]) if (!h.dedans && dist2(h.x, h.y, wx, wy) < 0.8) { blesser(h, 30, null); if (h.mort) G.morts.get(h.id).cause = 'foudroyé' + accordE(h); }
        for (const a of [...G.anis.values()]) if (dist2(a.x, a.y, wx, wy) < 0.8) blesserAnimal(a, 40, null);
        if (terre(i) && chance(0.7)) allumerFeu(i, 1);
        Effets.ajouter('etincelles', wx, wy, { n: 12 });
        break;
      }
      case 'incendie': {
        if (!debut && performance.now() - derniereFois < 120) break;
        derniereFois = performance.now();
        if (terre(i)) allumerFeu(i, 1.3);
        break;
      }
      case 'meteore': {
        if (!debut) break;
        if (!G.impacts) G.impacts = [];
        G.impacts.push({ x: wx, y: wy, t: 1.1, d: 1.1 });
        Son.jouer('sifflement', wx, wy);
        break;
      }
      case 'seisme': {
        if (!debut) break;
        seisme(wx, wy, 7);
        break;
      }
      case 'peste': {
        if (!debut) break;
        let n = 0;
        for (const h of G.habs.values()) if (dist2(h.x, h.y, wx, wy) < 4 && !h.malade) { h.malade = JOUR * hasard(1.5, 3); ajouterBio(h, 'Est tombé' + accordE(h) + ' malade.'); n++; }
        if (!n) { Interface.message('Personne n\'a été touché : vise un groupe d\'habitants.'); break; }
        noter(`Une étrange maladie frappe ${n} habitant${n > 1 ? 's' : ''}.`, { type: 'catastrophe', x: wx, y: wy, imp: 1 });
        Ciel.acte('peste', wx, wy, 3);
        break;
      }
      case 'discorde': {
        if (!debut && performance.now() - derniereFois < 400) break;
        derniereFois = performance.now();
        let touches = 0;
        const roys = new Set();
        for (const h of G.habs.values()) if (!h.dedans && estAdulte(h) && dist2(h.x, h.y, wx, wy) < rayon * rayon) { h.enrage = G.temps + 14; bulle(h, '😡', 3); touches++; const r = royDe(h); if (r) roys.add(r); }
        for (const r of roys) for (const o of G.roys.values()) if (o !== r && voisins(r, o)) { r.relations[o.id] = (r.relations[o.id] || 0) - 45; o.relations[r.id] = (o.relations[r.id] || 0) - 30; }
        if (debut && touches) noter('Un vent de colère souffle sur le pays.', { type: 'divin', x: wx, y: wy });
        break;
      }
    }
  }

  function royaumeSous(wx, wy, cible) {
    if (cible && cible.type === 'hab') return royDe(cible.o);
    if (cible && cible.type === 'vil') return G.roys.get(cible.o.roy);
    if (cible && cible.type === 'bat') { const v = G.vils.get(cible.o.vil); return v ? G.roys.get(v.roy) : null; }
    const i = caseDe(wx, wy);
    const v = i >= 0 && G.vils.get(M.terr[i]);
    return v ? G.roys.get(v.roy) : null;
  }

  function seisme(wx, wy, r) {
    Effets.secousse(5);
    Son.jouer('seisme', wx, wy);
    let abimes = 0;
    for (const b of [...G.bats.values()]) {
      const d = dist(b.x + b.w / 2, b.y + b.h / 2, wx, wy);
      if (d > r) continue;
      b.pv -= b.pvMax * hasard(0.3, 0.9) * (1 - d / r);
      abimes++;
      Effets.ajouter('poussiere', b.x + b.w / 2, b.y + b.h - 0.3, { n: 8, r: b.w * 0.5 });
      if (b.pv <= 0) detruireBatiment(b, 'effondré lors du séisme');
    }
    for (const h of G.habs.values()) if (dist2(h.x, h.y, wx, wy) < r * r && !h.dedans) { bulle(h, '😱', 2); if (chance(0.1)) blesser(h, 12, null); }
    modifierTerrain(wx, wy, r, (j, w) => { if (M.alt[j] > 0.05) M.alt[j] += (Math.random() - 0.5) * 0.08 * w; });
    for (let k = 0; k < 4; k++) { const j = caseAuHasardAutour(wx, wy, r, c => M.type[c] >= TY.HERBE && M.type[c] <= TY.MONT && caseLibre(c), 6); if (j >= 0) creerRocher(j, 'pierre', hasardEntier(6, 12)); }
    Ciel.acte('seisme', wx, wy, r);
    noter(`La terre a tremblé${abimes ? ' : ' + accord(abimes, 'bâtiment touché', 'bâtiments touchés') : ''}.`, { type: 'catastrophe', x: wx, y: wy, imp: 1 });
  }

  // Les météores en chute (simulation)
  function majImpacts(dt) {
    if (!G.impacts || !G.impacts.length) return;
    for (let k = G.impacts.length - 1; k >= 0; k--) {
      const m = G.impacts[k];
      m.t -= dt;
      if (m.t > 0) continue;
      G.impacts.splice(k, 1);
      impactMeteore(m.x, m.y);
    }
  }
  function impactMeteore(wx, wy) {
    Effets.secousse(6);
    Effets.ajouter('explosion', wx, wy, { r: 3.5 });
    Effets.ajouter('debris', wx, wy, { n: 40 });
    Effets.ajouter('poussiere', wx, wy, { n: 30, r: 2.5 });
    Son.jouer('explosion', wx, wy);
    let morts = 0;
    for (const h of [...G.habs.values()]) { const d = dist(h.x, h.y, wx, wy); if (d < 3) { if (d < 2.2 || h.dedans) { mourir(h, 'emporté' + accordE(h) + ' par un météore'); morts++; } else blesser(h, 15, null); } }
    for (const a of [...G.anis.values()]) if (dist2(a.x, a.y, wx, wy) < 6) blesserAnimal(a, 99, null);
    for (const b of [...G.bats.values()]) { const d = dist(b.x + b.w / 2, b.y + b.h / 2, wx, wy); if (d < 4.5) { b.pv -= b.pvMax * (1.3 - d / 4.5); if (b.pv <= 0) detruireBatiment(b, 'pulvérisé par un météore'); } }
    for (const o of [...G.objets.values()]) if (o.type === 'arbre' && dist2(o.x, o.y, wx, wy) < 6) retirerObjet(o);
    modifierTerrain(wx, wy, 3.2, (j, w, d) => { M.alt[j] -= 0.32 * w * w; });
    for (let k = 0; k < 14; k++) { const a = alea() * 6.28, r = hasard(2, 5); const j = caseDe(wx + Math.cos(a) * r, wy + Math.sin(a) * r); if (j >= 0 && M.alt[j] >= 0) allumerFeu(j, 1); }
    for (let k = 0; k < 3; k++) { const j = caseAuHasardAutour(wx, wy, 4, c => M.type[c] >= TY.SABLE && M.type[c] <= TY.MONT && caseLibre(c), 6); if (j >= 0) creerRocher(j, chance(0.4) ? 'fer' : chance(0.2) ? 'or' : 'pierre', hasardEntier(10, 25)); }
    Ciel.acte('meteore', wx, wy, 9);
    noter(`Un météore s'est écrasé${morts ? ', emportant ' + accord(morts, 'vie', 'vies') : ''}.`, { type: 'catastrophe', x: wx, y: wy, imp: 1 });
  }

  // Les maladies se propagent par contact
  function majMaladies(dt) {
    if ((G.pas % 10) !== 0) return;
    for (const h of G.habs.values()) {
      if (!h.malade || h.dedans || h.infecte) continue; // la fièvre d'une morsure ne s'attrape pas en toussant
      Spatial.autour(h.x, h.y, 1.3, u => {
        if (u === h || !u.race || u.malade || u.dedans) return;
        if (chance(0.05 * (aTrait(u, 'robuste') ? 0.4 : aTrait(u, 'fragile') ? 1.6 : 1))) { u.malade = JOUR * hasard(1.2, 2.5); ajouterBio(u, 'Est tombé' + accordE(u) + ' malade.'); }
      });
    }
  }

  // Main divine
  function attraper(cible) {
    if (!cible || (cible.type !== 'hab' && cible.type !== 'ani')) return false;
    tenu = cible.o; tenu.tenu = true;
    if (tenu.race) { finTache(tenu); bulle(tenu, '😲', 2); }
    Son.jouer('attrape', tenu.x, tenu.y);
    return true;
  }
  function deplacerTenu(wx, wy) { if (tenu) { tenu.x = wx; tenu.y = wy + 0.6; tenu.px = tenu.x; tenu.py = tenu.y; } }
  function lacher() {
    if (!tenu) return;
    const u = tenu; tenu = null; u.tenu = false;
    const i = caseDe(u.x, u.y);
    if (u.race) {
      bulle(u, i >= 0 && M.alt[i] < 0 ? '😱' : '😵', 2);
      if (i >= 0 && marchable(i)) {
        ajouterBio(u, 'A été soulevé' + accordE(u) + ' par une main géante venue du ciel.');
        Ciel.acte('main', u.x, u.y, 5, { qui: u, seul: true });
        if (u.captif) { const vc = G.vils.get(u.captif.vil); if (!vc || dist2(u.x, u.y, vc.x, vc.y) > (vc.rayon + 2) ** 2) Captifs.liberer(u, 'main'); }
        if (u.ame && !estBebe(u)) { Ame.souvenir(u, 'miracle', 'J\'ai volé dans une main grande comme une maison. J\'ai vu nos toits, tout petits.', 9); Ame.dire(u, choisir(['J\'AI VOLÉ !', 'Encore !', 'Plus jamais ça.', 'Ma maison est toute petite, de là-haut.', 'Quelqu\'un a vu ? QUELQU\'UN A VU ?']), { ton: 'crie' }); if (aTrait(u, 'curieux') || estEnfant(u)) Ame.emouvoir(u, 'joie', 7); }
      }
    }
    Effets.ajouter('poussiere', u.x, u.y, { n: 5, r: 0.2 });
  }

  return {
    combien, get actif() { return actif; }, get rayon() { return rayon; }, set rayon(r) { rayon = clamp(r, 1, 9); },
    def, choisir, appliquer, majImpacts, majMaladies, attraper, deplacerTenu, lacher, get tenu() { return tenu; }
  };
})();
