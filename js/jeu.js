'use strict';
// ===== Ici-Bas · la boucle du jeu, la souris, le clavier, l'accueil =====

const Jeu = (() => {
  let vitesse = 1, vitesseAvantPause = 1;
  let acc = 0, dernier = performance.now();
  let enJeu = false;
  let tSauve = 120;
  const souris = { x: 0, y: 0, bas: false, bouton: -1, glisse: false, dx: 0, dy: 0, depart: null, tSurvol: 0 };
  const ecran = document.getElementById('ecran');

  const lent = { t: 0, f: 1 }; // au moment décisif d'un duel qu'on regarde, le temps s'étire
  Effets.ralenti = (d, f) => { if (typeof Duel !== 'undefined' && Duel.visible && vitesse <= 1) { lent.t = d; lent.f = f; } };
  function regler(v) {
    if (v === 0 && vitesse === 0) v = vitesseAvantPause || 1;
    if (v !== 0) vitesseAvantPause = v;
    vitesse = v;
    Rendu.vitesse = Math.max(1, v); Vie.vitesse(v);
  }

  // --- démarrage ---
  async function demarrer() {
    Rendu.init(ecran);
    Interface.init();
    lireOptions();
    brancherSouris();
    brancherClavier();
    document.getElementById('btnNouveau').addEventListener('click', () => { Son.demarrer(); nouveauMondeDepuisAccueil(); });
    document.getElementById('btnContinuer').addEventListener('click', async () => { Son.demarrer(); await chargerMonde('auto'); });
    document.getElementById('fichierImport').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const t = await f.text(); Sauvegarde.restaurer(t); apresChargement(); Interface.message('Monde ouvert.'); } catch (err) { Interface.message('Ce fichier ne contient pas de monde valide.'); }
      e.target.value = '';
    });
    window.addEventListener('pointerdown', () => Son.demarrer(), { once: true });
    // un monde de démonstration derrière l'accueil
    afficherChargement(true);
    await new Promise(r => setTimeout(r, 30));
    creerMonde({ graine: Math.floor(Math.random() * 1e9), forme: 'ile', peuples: true });
    for (let k = 0; k < Math.round(AN * 1.6 / TICK); k++) pasSimulation();
    G.chronique.length = 0;
    Rendu.nouveauMonde();
    Terrain.toutDessiner();
    centrerSurVillage(40);
    afficherChargement(false);
    Interface.montrerJeu(false);
    regler(1);
    try { const s = await Sauvegarde.existe('auto'); if (s) { const b = document.getElementById('btnContinuer'); b.classList.remove('cache'); b.textContent = `Continuer mon monde (an ${s.an}, ${s.pop} habitants)`; } } catch (e) { }
    requestAnimationFrame(boucle);
  }

  // le monde change : on oublie les bulles et les scènes de l'ancien
  function oublierScenes() { Vie.vider(); Ages.vider(); Rendu.oublierPhotos(); Scenes.actives.length = 0; Arenes.actifs.length = 0; for (const k in Scenes.attentes) Scenes.attentes[k].length = 0; }

  function afficherChargement(oui) { document.getElementById('chargement').classList.toggle('cache', !oui); }

  function centrerSurVillage(z) {
    const vils = [...G.vils.values()];
    const v = vils.length ? choisir(vils) : null;
    const cam = Rendu.cam;
    if (v) { cam.x = v.x; cam.y = v.y + 1; }
    else { const h = [...G.habs.values()][0]; if (h) { cam.x = h.x; cam.y = h.y; } else { cam.x = M.W / 2; cam.y = M.H / 2; } }
    cam.zc = cam.z = z;
  }

  async function nouveauMondeDepuisAccueil() {
    const forme = document.querySelector('input[name=forme]:checked').value;
    const peuples = document.querySelector('input[name=peuples]:checked').value === 'tous', animaux = document.querySelector('input[name=animaux]:checked').value === 'sauvages';
    const g = document.getElementById('graine').value.trim();
    let graine = g ? (isNaN(+g) ? [...g].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) : +g) : Math.floor(Math.random() * 1e9);
    afficherChargement(true);
    await new Promise(r => setTimeout(r, 30));
    oublierScenes();
    creerMonde({ graine, forme, peuples, animaux, voyageurs: peuples });
    Rendu.nouveauMonde();
    Terrain.toutDessiner();
    const cam = Rendu.cam;
    const h = [...G.habs.values()].find(u => u.race === 'humain') || [...G.habs.values()][0];
    if (h) { cam.x = h.x; cam.y = h.y; cam.zc = cam.z = 46; }
    else { const s = meilleurDepart('humain', []); cam.x = s ? s.x : M.W / 2; cam.y = s ? s.y : M.H / 2; cam.zc = cam.z = 34; } // un bel endroit pour commencer
    afficherChargement(false);
    entrerEnJeu();
    noter(peuples ? 'Le monde est né. Quatre tribus s\'éveillent, chacune sur sa terre.' : 'Le monde est né, vide et silencieux. À toi d\'y faire naître la vie.', { type: 'divin', imp: 1 });
    if (!peuples) { Interface.choisirPouvoir('personnage'); Interface.message('Ton île est vide. Compose quelqu\'un à droite, puis clique sur la terre pour le poser.\nPour aller plus vite : choisis un peuple en bas (une personne, un couple, une famille ou une tribu).', 11000); }
    else Interface.message('Approche-toi (molette) : tu les entendras parler, et les maisons s\'ouvriront le soir.\nClique sur quelqu\'un pour lire sa vie et lui parler · 🎬 Flâner : la caméra te montre ce qui se passe', 12000);
    await Sauvegarde.enregistrer('auto').catch(() => { });
  }

  async function chargerMonde(nom) {
    afficherChargement(true);
    await new Promise(r => setTimeout(r, 30));
    const ok = await Sauvegarde.charger(nom).catch(e => { console.error(e); return false; });
    if (!ok) { afficherChargement(false); Interface.message('Impossible d\'ouvrir cette sauvegarde.'); return; }
    apresChargement();
  }
  function apresChargement() {
    oublierScenes();
    Rendu.nouveauMonde();
    Terrain.toutDessiner();
    const cam = Rendu.cam;
    if (G.camera) { cam.x = G.camera.x; cam.y = G.camera.y; cam.zc = cam.z = G.camera.z; } else centrerSurVillage(40);
    afficherChargement(false);
    entrerEnJeu();
    Interface.message(`Bon retour dans ton monde : an ${annee()}, ${G.habs.size} habitants.`);
  }

  function entrerEnJeu() {
    enJeu = true;
    Interface.montrerJeu(true);
    Interface.choisirPouvoir(Pouvoirs.actif || 'inspecter');
    regler(1);
    tSauve = 120;
  }
  function versAccueil() {
    sauverAuto();
    enJeu = false;
    Interface.montrerJeu(false);
    Sauvegarde.existe('auto').then(s => { if (s) { const b = document.getElementById('btnContinuer'); b.classList.remove('cache'); b.textContent = `Continuer mon monde (an ${s.an}, ${s.pop} habitants)`; } });
  }
  function sauverAuto() { if (enJeu && G) Sauvegarde.enregistrer('auto').catch(e => console.warn('sauvegarde', e)); }

  // --- boucle ---
  // Une erreur imprévue ne doit jamais arrêter le monde : on la note dans la console et on continue.
  const erreurs = { n: 0, vues: new Map() };
  window.ERREURS_ICIBAS = erreurs;
  function signaler(ou, e) {
    erreurs.n++;
    const cle = ou + ' ' + (e && e.message);
    const k = (erreurs.vues.get(cle) || 0) + 1;
    erreurs.vues.set(cle, k);
    if (k <= 3) console.error('[Ici-Bas] erreur (' + ou + ')', e);
  }
  function boucle(maintenant) {
    requestAnimationFrame(boucle);
    const dt = Math.min(0.1, (maintenant - dernier) / 1000);
    dernier = maintenant;
    if (!G) return;
    try {
      if (lent.t > 0) lent.t -= dt;
      acc += dt * vitesse * (lent.t > 0 ? lent.f : 1);
      const maxPas = vitesse >= 30 ? 16 : vitesse >= 10 ? 10 : 6;
      let n = 0;
      const t0 = performance.now();
      // la simulation n'a droit qu'à une partie de l'image, le reste est pour le dessin
      const budget = vitesse >= 10 ? 14 : 10;
      while (acc >= TICK && n < maxPas) {
        pasSimulation();
        Pouvoirs.majImpacts(TICK); Pouvoirs.majMaladies(TICK);
        acc -= TICK; n++;
        if (performance.now() - t0 > budget) break;
      }
      if (acc > TICK * 2) acc = TICK * 0.99;
    } catch (e) { signaler('simulation', e); acc = 0; }
    try {
      if (!enJeu) {
        // l'accueil : la caméra se promène doucement
        Rendu.cam.x += Math.sin(maintenant / 9000) * dt * 0.35; Rendu.cam.y += Math.cos(maintenant / 11000) * dt * 0.2;
      }
      actionContinue(dt);
      Vie.maj(dt); if (enJeu) Vie.majFlanerie(dt);
    } catch (e) { signaler('pouvoir', e); }
    try { Rendu.image(dt, vitesse ? clamp(acc / TICK, 0, 1) : 1); } catch (e) { signaler('dessin', e); Rendu.reparer(); }
    try { if (enJeu) Rendu.majPhotos(dt); } catch (e) { signaler('photo', e); }
    try { Interface.maj(dt); } catch (e) { signaler('interface', e); }
    try { Son.majAmbiance(dt); } catch (e) { signaler('son', e); }
    if (enJeu) { tSauve -= dt; if (tSauve <= 0) { tSauve = 180; sauverAuto(); } }
  }

  // --- souris ---
  function brancherSouris() {
    ecran.addEventListener('contextmenu', e => e.preventDefault());
    // clic droit sur les barres ou le panneau du personnage : le même effet que sur la carte
    for (const id of ['bas', 'createur', 'combien']) { const z = document.getElementById(id); if (z) z.addEventListener('contextmenu', e => { if (e.target.tagName === 'INPUT') return; e.preventDefault(); Interface.relacherPouvoir(); }); }
    ecran.addEventListener('wheel', e => {
      e.preventDefault();
      if (Vie.flane.actif) Interface.flaner(false);
      const cam = Rendu.cam;
      const [wx, wy] = Rendu.versMonde(e.clientX, e.clientY);
      cam.ancre = { sx: e.clientX, sy: e.clientY, wx, wy };
      cam.zc = clamp(cam.zc * Math.exp(-e.deltaY * 0.0016), 4, 140);
      if (cam.suivre) cam.ancre = null;
    }, { passive: false });
    ecran.addEventListener('pointerdown', e => {
      if (!enJeu) return;
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      if (Vie.flane.actif) { Interface.flaner(false); return; } // un clic : on reprend la main
      ecran.setPointerCapture(e.pointerId);
      souris.bas = true; souris.bouton = e.button; souris.glisse = false; souris.x = e.clientX; souris.y = e.clientY;
      souris.depart = { x: e.clientX, y: e.clientY };
      Rendu.cam.ancre = null;
      if (e.button !== 0) return;
      const p = Pouvoirs.actif;
      const cible = Rendu.trouverSous(e.clientX, e.clientY);
      const [wx, wy] = Rendu.versMonde(e.clientX, e.clientY);
      if (p === 'inspecter') return; // décidé au relâcher (clic ou glisser)
      if (p === 'parler') {
        if (cible && cible.type === 'hab') { Interface.ouvrir({ type: 'hab', id: cible.o.id }, false); Rendu.cam.suivre = cible.o.id; if (Rendu.cam.zc < 88) Rendu.cam.zc = 100; setTimeout(() => Interface.parlerFiche(), 30); Son.jouer('clic'); }
        else souris.panoramique = true;
        return;
      }
      if (p === 'main') { if (!Pouvoirs.attraper(cible)) souris.panoramique = true; return; }
      if (p === 'favori') {
        if (cible && cible.type === 'hab') {
          const h = cible.o;
          if (G.favoris.has(h.id)) { G.favoris.delete(h.id); Interface.message(`${h.prenom} n'est plus dans tes favoris.`); }
          else { G.favoris.add(h.id); Interface.message(`⭐ ${h.prenom} ${h.nom} est dans tes favoris.`); bulle(h, '⭐', 2); }
        } else Interface.message('Clique sur un habitant.');
        return;
      }
      Pouvoirs.appliquer(wx, wy, 1 / 60, true, cible);
    });
    ecran.addEventListener('pointermove', e => {
      const ddx = e.clientX - souris.x, ddy = e.clientY - souris.y;
      souris.x = e.clientX; souris.y = e.clientY;
      if (!enJeu) return;
      const cam = Rendu.cam;
      if (souris.bas) {
        if (souris.depart && Math.hypot(e.clientX - souris.depart.x, e.clientY - souris.depart.y) > 5) souris.glisse = true;
        const panoramique = souris.bouton === 2 || souris.bouton === 1 || (souris.bouton === 0 && (Pouvoirs.actif === 'inspecter' || souris.panoramique));
        if (panoramique && souris.glisse) { cam.x -= ddx / cam.z; cam.y -= ddy / cam.z; cam.suivre = 0; }
        if (Pouvoirs.tenu) { const [wx, wy] = Rendu.versMonde(e.clientX, e.clientY); Pouvoirs.deplacerTenu(wx, wy); }
      }
      // survol
      souris.tSurvol++;
      if (souris.tSurvol % 3 === 0) majSurvol();
    });
    const relacher = e => {
      if (!souris.bas) return;
      souris.bas = false;
      if (Pouvoirs.tenu) Pouvoirs.lacher();
      if (enJeu && souris.bouton === 2 && !souris.glisse) Interface.relacherPouvoir(); // un clic droit sans glisser : on lâche le pouvoir
      if (enJeu && souris.bouton === 0 && !souris.glisse && Pouvoirs.actif === 'inspecter') {
        const cible = Rendu.trouverSous(e.clientX, e.clientY);
        if (cible) { Interface.ouvrir({ type: cible.type, id: cible.o.id }, false); Son.jouer('clic'); }
        else Interface.fermerFiche();
      }
      souris.panoramique = false;
      souris.bouton = -1;
    };
    ecran.addEventListener('pointerup', relacher);
    ecran.addEventListener('pointercancel', relacher);
    ecran.addEventListener('pointerleave', () => { Interface.infobulle(null); Rendu.survol = 0; Rendu.survoleBat = 0; Rendu.pinceau = null; });
  }

  function majSurvol() {
    const p = Pouvoirs.def(Pouvoirs.actif);
    const [wx, wy] = Rendu.versMonde(souris.x, souris.y);
    if (Vie.flane.actif) return;
    Rendu.regard = { x: wx, y: wy, t: 3 }; // ils te suivent des yeux
    Rendu.pinceau = p && p.pinceau ? { x: wx, y: wy, r: Pouvoirs.rayon, coul: p.cat === 'calamites' ? 'rgba(255,140,120,0.9)' : p.cat === 'bienfaits' ? 'rgba(255,230,140,0.9)' : 'rgba(255,255,255,0.85)' } : null;
    ecran.style.cursor = Pouvoirs.actif === 'inspecter' ? (souris.bas && souris.glisse ? 'grabbing' : 'default') : Pouvoirs.actif === 'main' ? (Pouvoirs.tenu ? 'grabbing' : 'grab') : 'crosshair';
    if (souris.bas && souris.glisse) { Interface.infobulle(null); return; }
    const c = Rendu.trouverSous(souris.x, souris.y);
    Rendu.survol = c && (c.type === 'hab' || c.type === 'ani') ? c.o.id : 0;
    Rendu.survoleBat = c && c.type === 'bat' ? c.o.id : c && c.type === 'hab' && c.o.dedans ? c.o.dedans : 0;
    if (c && c.type === 'hab') {
      const h = c.o;
      Interface.infobulle(`<b>${Interface.echapper(h.prenom + ' ' + h.nom)}</b>${G.favoris.has(h.id) ? ' ⭐' : ''}<br>${Math.floor(age(h))} ans · ${nomMetier(h)}${estAdulte(h) ? ' · ' + Combat.nomRang(h).toLowerCase() : ''}${h.infecte ? '<br>🩸 mordu' + accordE(h) : ''}<br><i>${Interface.echapper(h.act || '')}</i>`, souris.x, souris.y);
    } else if (c && c.type === 'ani' && c.o.esp === 'zombie') { const n = Zombies.nomDe(c.o); Interface.infobulle(`<b>🧟 ${n ? Interface.echapper(n) : 'Un mort-vivant'}</b>${n ? '<br><i>ou ce qu\'il en reste</i>' : ''}`, souris.x, souris.y); }
    else if (c && c.type === 'ani') Interface.infobulle(c.o.nom ? `<b>${Interface.echapper(c.o.nom)}</b><br>${ESPECES_ANI[c.o.esp].nom.toLowerCase()} ${de_(Interface.echapper(c.o.maitreNom || '?'))}` : `<b>${ESPECES_ANI[c.o.esp].nom}</b>`, souris.x, souris.y);
    else if (c && c.type === 'bat') { const v = G.vils.get(c.o.vil); Interface.infobulle(`<b>${nomBatiment(c.o)}</b>${v ? '<br>' + Interface.echapper(v.nom) : ''}${c.o.prog < 1 ? '<br>🚧 en chantier' : ''}`, souris.x, souris.y); }
    else if (c && c.type === 'vil') Interface.infobulle(`<b>${Interface.echapper(c.o.nom)}</b><br>${c.o.membres.size} habitants`, souris.x, souris.y);
    else {
      const i = caseDe(wx, wy);
      if (i >= 0 && Pouvoirs.actif === 'inspecter' && Rendu.cam.z > 20) {
        const o = objetSur(i);
        let t = NOM_TY[M.type[i]];
        if (o && o.type === 'arbre') t = o.brule ? 'Arbre calciné' : ESPECES_ARBRE[o.esp].nom + (o.taille < 0.4 ? ' (jeune pousse)' : '');
        else if (o && o.type === 'rocher') t = o.nature === 'or' ? 'Filon d\'or' : o.nature === 'fer' ? 'Minerai de fer' : 'Rocher';
        else if (o && o.type === 'buisson') t = `Buisson (${o.baies} baies)`;
        else if (o && o.type === 'tombe') t = `🕯️ ${o.nom} (an ${o.naissance} – an ${o.an})`;
        else if (M.champ[i]) t = 'Champ' + (M.champEtat[i] >= 1 ? ' (blé mûr)' : M.champEtat[i] >= 0 ? ' (le blé pousse)' : '');
        let tombe = null;
        for (const ob of G.objets.values()) if (ob.type === 'tombe' && Math.abs(ob.x - wx) < 0.3 && Math.abs(ob.y - 0.2 - wy) < 0.35) { tombe = ob; break; }
        if (tombe) t = `🕯️ ${tombe.nom} (an ${tombe.naissance} – an ${tombe.an})`;
        Interface.infobulle(t, souris.x, souris.y);
      } else Interface.infobulle(null);
    }
  }

  // les pouvoirs qu'on maintient (pinceaux)
  function actionContinue(dt) {
    if (!enJeu || !souris.bas || souris.bouton !== 0) return;
    const p = Pouvoirs.def(Pouvoirs.actif);
    if (!p || p.cat === 'divin' || p.race || ['meteore', 'seisme', 'peste', 'heros', 'inspirer', 'concorde', 'abondance', 'benir', 'zombies'].includes(p.id)) return;
    const [wx, wy] = Rendu.versMonde(souris.x, souris.y);
    Pouvoirs.appliquer(wx, wy, dt, false, null);
    majSurvol();
  }

  // --- clavier ---
  function brancherClavier() {
    const touches = new Set();
    window.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') e.target.blur(); return; }
      if (!enJeu) return;
      const k = e.key.toLowerCase();
      touches.add(k);
      if (k === ' ') { e.preventDefault(); regler(vitesse === 0 ? vitesseAvantPause : 0); }
      else if (k === '0' || k === 'à') regler(0.5); else if (k === '1' || k === '&') regler(1); else if (k === '2' || k === 'é') regler(3); else if (k === '3' || k === '"') regler(10); else if (k === '4' || k === '\'') regler(30);
      else if (k === 'escape' && Vie.flane.actif) Interface.flaner(false);
      else if (k === 'v') Interface.flaner(!Vie.flane.actif);
      else if (k === 'p') Interface.basculerFenetre('prieres');
      else if (k === 'e') Interface.basculerFenetre('evolution');
      else if (k === 'k') Interface.basculerFenetre('combattants');
      else if (k === 'r') Interface.basculerFenetre('dirigeants');
      else if ((k === 'enter' || k === 't') && Interface.fiche && Interface.fiche.type === 'hab') { e.preventDefault(); Interface.parlerFiche(); }
      else if (k === 'escape') { Interface.choisirPouvoir('inspecter'); Interface.fermerFiche(); Interface.fermerFenetre(); Rendu.cam.suivre = 0; }
      else if (k === '+' || k === '=') Rendu.cam.zc *= 1.25;
      else if (k === '-') Rendu.cam.zc /= 1.25;
      else if (k === 'f') { const f = Interface.fiche; if (f && f.type === 'hab') Rendu.cam.suivre = Rendu.cam.suivre === f.id ? 0 : f.id; }
      else if (k === 'c') Interface.fenetre === 'chronique' ? Interface.fermerFenetre() : document.querySelector('[data-fen=chronique]').click();
    });
    window.addEventListener('keyup', e => touches.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => touches.clear());
    // déplacement continu au clavier
    setInterval(() => {
      if (!enJeu) return;
      const cam = Rendu.cam;
      const v = 14 / cam.z * 2;
      let dx = 0, dy = 0;
      if (touches.has('arrowleft') || touches.has('q') || touches.has('a')) dx -= v;
      if (touches.has('arrowright') || touches.has('d')) dx += v;
      if (touches.has('arrowup') || touches.has('z') || touches.has('w')) dy -= v;
      if (touches.has('arrowdown') || touches.has('s')) dy += v;
      if (dx || dy) { if (Vie.flane.actif) Interface.flaner(false); cam.x += dx; cam.y += dy; cam.suivre = 0; cam.ancre = null; }
    }, 16);
  }

  // --- options gardées entre deux visites ---
  const CLE = 'ici-bas.options.v1';
  function lireOptions() {
    try {
      const o = JSON.parse(localStorage.getItem(CLE) || '{}');
      for (const k of ['noms', 'frontieres', 'bulles']) if (k in o) Rendu.opts[k] = o[k];
      for (const k of ['paroles', 'interieurs']) if (k in o) Vie.reg[k] = o[k];
      if (o.son === false && Son.actif) Son.basculer();
      if (o.musique === false && Son.musique) Son.basculerMusique();
    } catch (e) { }
  }
  function memoriserOptions() {
    try { localStorage.setItem(CLE, JSON.stringify({ noms: Rendu.opts.noms, frontieres: Rendu.opts.frontieres, bulles: Rendu.opts.bulles, paroles: Vie.reg.paroles, interieurs: Vie.reg.interieurs, son: Son.actif, musique: Son.musique })); } catch (e) { }
  }

  window.addEventListener('visibilitychange', () => { if (document.hidden) sauverAuto(); });
  window.addEventListener('pagehide', sauverAuto);

  return { demarrer, regler, get vitesse() { return vitesse; }, chargerMonde, versAccueil, memoriserOptions, _entrer: entrerEnJeu, get enJeu() { return enJeu; } };
})();

Jeu.demarrer();
