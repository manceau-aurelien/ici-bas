'use strict';
// ===== Ici-Bas · l'interface : barres, fiches, chronique, royaumes, favoris, courbes, options =====

const Interface = (() => {
  const $ = id => document.getElementById(id);
  let fiche = null;            // { type: 'hab'|'mort'|'vil'|'roy'|'bat'|'ani', id }
  let fenetre = null;
  let filtre = 'tout';
  let categorie = 'divin';
  let tMaj = 0, tFiche = 0, tMini = 0, tEvol = 0, tCombat = 0, tDir = 0;
  let actifUI = false;
  const ICONES = { naissance: '👶', mort: '🕯️', mariage: '💍', fondation: '🏘️', royaume: '👑', guerre: '⚔️', paix: '🕊️', catastrophe: '🔥', divin: '✨', exploit: '🏅', savoir: '💡', arene: '🏟️', divers: '📜' };

  function init() {
    // vitesses
    $('vitesses').addEventListener('click', e => { const b = e.target.closest('button'); if (b) Jeu.regler(+b.dataset.v); });
    document.querySelectorAll('[data-fen]').forEach(b => b.addEventListener('click', () => basculerFenetre(b.dataset.fen)));
    document.querySelectorAll('[data-fermer]').forEach(b => b.addEventListener('click', () => fermerFenetre()));
    // onglets et pouvoirs
    const onglets = $('onglets');
    for (const c of CATEGORIES) {
      const b = document.createElement('button');
      b.dataset.cat = c.id; b.innerHTML = `<span>${c.ic}</span>${c.nom}`;
      b.addEventListener('click', () => { categorie = c.id; dessinerPouvoirs(); Son.jouer('clic'); });
      onglets.appendChild(b);
    }
    dessinerPouvoirs();
    $('combien').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; Pouvoirs.combien[$('combien').dataset.cle] = +b.dataset.n; Son.jouer('clic'); majAide(); });
    Createur.init();
    $('taillePinceau').addEventListener('input', e => { Pouvoirs.rayon = +e.target.value; });
    $('fiche').addEventListener('click', e => {
      const s = e.target.closest('[data-dire]'); if (s && fiche && fiche.type === 'hab') { parlerA(fiche.id, s.textContent); return; }
      const p = e.target.closest('[data-exaucer]'); if (p) exaucer(+p.dataset.exaucer);
      const ev = e.target.closest('[data-evolution]'); if (ev) { Evolution.ouvrir(+ev.dataset.evolution, 'arbre'); ouvrirFenetre('evolution'); }
    });
    $('guerres').addEventListener('click', () => { Dirigeants.aller('guerres'); ouvrirFenetre('dirigeants'); });
    $('btnFlaner').addEventListener('click', () => flaner(!Vie.flane.actif));
    $('fiche').addEventListener('click', e => { if (e.target.closest('#fCorps [data-a="fermer"]')) fermerFiche(); });
    // liens partout (fiches, fenêtres, annonces)
    document.body.addEventListener('click', e => {
      const l = e.target.closest('[data-lien]');
      if (!l) return;
      e.stopPropagation();
      const [type, id] = l.dataset.lien.split(':');
      ouvrir({ type, id: +id }, true);
    });
    // minicarte
    const mc = $('miniCanvas');
    const allerMini = e => {
      const r = mc.getBoundingClientRect();
      Rendu.cam.x = (e.clientX - r.left) / r.width * M.W; Rendu.cam.y = (e.clientY - r.top) / r.height * M.H; Rendu.cam.suivre = 0;
    };
    let mcBas = false;
    mc.addEventListener('pointerdown', e => { mcBas = true; allerMini(e); });
    window.addEventListener('pointermove', e => { if (mcBas) allerMini(e); });
    window.addEventListener('pointerup', () => { mcBas = false; });
  }

  function dessinerPouvoirs() {
    document.querySelectorAll('#onglets button').forEach(b => b.classList.toggle('actif', b.dataset.cat === categorie));
    const zone = $('pouvoirs');
    zone.innerHTML = '';
    for (const p of POUVOIRS.filter(p => p.cat === categorie)) {
      const b = document.createElement('button');
      b.innerHTML = `<span class="i">${p.ic}</span><span class="n">${p.nom}</span>`;
      b.classList.toggle('actif', Pouvoirs.actif === p.id);
      b.addEventListener('click', () => { choisirPouvoir(p.id); });
      b.addEventListener('mouseenter', e => infobulle(`<b>${p.nom}</b><br>${p.desc}`, e.clientX, e.clientY - 70));
      b.addEventListener('mouseleave', () => infobulle(null));
      zone.appendChild(b);
    }
    majAide();
  }
  function choisirPouvoir(id) {
    Pouvoirs.choisir(id);
    const p = Pouvoirs.def(id);
    if (p.cat !== categorie) categorie = p.cat;
    dessinerPouvoirs();
    Son.jouer('clic');
  }
  function relacherPouvoir() { // on revient à l'observation, sans quitter l'onglet où l'on était
    if (Pouvoirs.actif === 'inspecter') return false;
    Pouvoirs.choisir('inspecter'); dessinerPouvoirs(); Rendu.pinceau = null; $('ecran').style.cursor = 'default'; Son.jouer('clic');
    return true;
  }
  function majAide() {
    const p = Pouvoirs.def(Pouvoirs.actif);
    $('aidePouvoir').textContent = p ? p.desc : '';
    const cle = p && p.race && p.id !== 'personnage' ? 'peuple' : p && p.id === 'zombies' ? 'zombies' : '', cz = $('combien');
    cz.classList.toggle('cache', !cle);
    cz.innerHTML = cle ? COMBIEN[cle].map(([n, t]) => `<button type="button" data-n="${n}" class="${Pouvoirs.combien[cle] === n ? 'on' : ''}">${t}</button>`).join('') : ''; cz.dataset.cle = cle;
    Createur.montrer(actifUI && !!p && p.id === 'personnage');
    $('pinceau').querySelector('label').style.display = p && p.pinceau ? '' : 'none';
  }

  function montrerJeu(oui) {
    actifUI = oui;
    flaner(false);
    for (const id of ['haut', 'bas', 'minicarte']) $(id).classList.toggle('cache', !oui);
    $('accueil').classList.toggle('cache', oui);
    if (!oui) { fermerFenetre(); fermerFiche(); Createur.montrer(false); Dirigeants.majBarre(false); }
  }

  // --- annonces (à gauche) ---
  function annoncer(e) {
    if (!actifUI) return;
    const fav = e.qui && e.qui.some(id => G.favoris.has(id));
    if (e.imp < 1 && !fav) return;
    if (Jeu.vitesse >= 30 && e.imp < 2 && !fav && e.type !== 'royaume' && e.type !== 'fondation') return;
    const zone = $('annonces');
    while (zone.children.length >= 5) zone.removeChild(zone.firstChild);
    const d = document.createElement('div');
    d.className = 'annonce ' + e.type + (fav ? ' fav' : '');
    d.innerHTML = `<span class="ic">${fav ? '⭐' : ICONES[e.type] || '📜'}</span><span><span class="an">An ${e.an} · ${SAISONS[e.s]}</span>${echapper(e.texte)}</span>`;
    d.addEventListener('click', () => {
      if (e.x !== undefined) { Rendu.cam.x = e.x; Rendu.cam.y = e.y; Rendu.cam.suivre = 0; if (Rendu.cam.zc < 30) Rendu.cam.zc = 44; }
      const vivant = (e.qui || []).find(id => G.habs.has(id));
      if (vivant) ouvrir({ type: 'hab', id: vivant }, false);
      d.remove();
    });
    zone.appendChild(d);
    setTimeout(() => { d.classList.add('part'); setTimeout(() => d.remove(), 700); }, fav || e.imp >= 2 ? 9000 : 6500);
  }
  // un duel va commencer : un clic, et on y est
  function annonceArene(c, v, b) {
    if (!actifUI || Jeu.vitesse > 10) return;
    const zone = $('annonces'); while (zone.children.length >= 5) zone.removeChild(zone.firstChild);
    const d = document.createElement('div'), fav = c.f.some(f => G.favoris.has(f.h.id)); d.className = 'annonce arene-a' + (fav ? ' fav' : '');
    d.innerHTML = `<span class="ic">🏟️</span><span><span class="an">${c.genre === 'prisonnier' ? 'Un prisonnier joue sa vie' : c.genre === 'visite' ? 'Un défi venu d\'ailleurs' : 'Duel de champions'} · ${echapper(v.nom)}</span><b>${echapper(c.f[0].h.prenom)}</b> contre <b>${echapper(c.f[1].h.prenom)}</b><em>Aller voir ›</em></span>`;
    d.addEventListener('click', () => { if (Vie.flane.actif) flaner(false); if (Jeu.vitesse > 1 || !Jeu.vitesse) Jeu.regler(1); fermerFenetre(); fermerFiche(); const cam = Rendu.cam; cam.suivre = 0; cam.ancre = null; cam.x = b.x + 2.5; cam.y = b.y + 1.9; cam.zc = Math.max(cam.zc, clamp(innerHeight / 7.4, 70, 128)); d.remove(); });
    zone.appendChild(d); const t = setInterval(() => { if (!Arenes.actifs.includes(c) || !d.isConnected) { clearInterval(t); d.classList.add('part'); setTimeout(() => d.remove(), 700); } }, 1000);
  }
  function message(t, duree = 2600) {
    const m = $('message');
    m.innerHTML = echapper(t).replace(/\n/g, '<br>'); m.classList.remove('cache');
    clearTimeout(message._t);
    message._t = setTimeout(() => m.classList.add('cache'), duree);
  }
  function infobulle(html, x, y) {
    const b = $('infobulle');
    if (!html) { b.classList.add('cache'); return; }
    b.innerHTML = html; b.classList.remove('cache');
    const w = b.offsetWidth, h = b.offsetHeight;
    b.style.left = clamp(x + 14, 4, window.innerWidth - w - 4) + 'px';
    b.style.top = clamp(y + 16, 4, window.innerHeight - h - 4) + 'px';
  }
  const echapper = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  // --- mise à jour régulière ---
  function maj(dt) {
    Duel.maj(dt, actifUI && !!G);
    if (!actifUI || !G) return;
    tMaj -= dt; tFiche -= dt; tMini -= dt;
    if (tMaj <= 0) { tMaj = 0.25; majHaut(); }
    if (tFiche <= 0 && fiche) { tFiche = 0.3; majFiche(); }
    if (tMini <= 0) { tMini = 0.25; majMini(); }
  }
  function majHaut() {
    const s = indexSaison();
    $('date').textContent = `An ${annee()} · ${SAISONS[s]}`;
    const m = moment();
    const ic = m === 'Nuit' ? '🌙' : m === 'Aube' ? '🌅' : m === 'Soir' ? '🌇' : '☀️';
    const meteo = G.meteo.pluie > 0.3 ? (s === 3 ? ' ❄️' : ' 🌧️') : '';
    $('heure').textContent = `${ic} ${m}${meteo}`;
    let guerres = 0;
    for (const r of G.roys.values()) guerres += r.guerres.length;
    guerres /= 2;
    $('compteurs').innerHTML = `<span title="Habitants">👥 <b>${G.habs.size}</b></span><span title="Villages">🏘️ <b>${G.vils.size}</b></span><span title="Royaumes">👑 <b>${G.roys.size}</b></span>`
      + (guerres ? `<span title="Guerres en cours">⚔️ <b>${guerres}</b></span>` : '') + (() => { const nz = Zombies.nombre(), t = Zombies.liste().length; let mo = 0; for (const h of G.habs.values()) if (h.infecte) mo++; const np = Captifs.liste().length; return `<span title="Animaux">🐾 <b>${G.anis.size - t}</b></span>` + (nz ? `<span class="cz" title="Morts-vivants debout">🧟 <b>${nz}</b></span>` : '') + (mo ? `<span class="cz" title="Habitants mordus : le mal couve">🩸 <b>${mo}</b></span>` : '') + (np ? `<span title="Prisonniers">⛓️ <b>${np}</b></span>` : ''); })();
    document.querySelectorAll('#vitesses button').forEach(b => b.classList.toggle('actif', +b.dataset.v === Jeu.vitesse));
    if (fenetre === 'favoris') remplirFavoris();
    if (fenetre === 'prieres') remplirPrieres();
    if (fenetre === 'dirigeants') { tDir = (tDir || 0) + 1; if (tDir % 6 === 0) Dirigeants.remplir($('fenCorps')); }
    Dirigeants.majBarre(actifUI && !Vie.flane.actif);
    if (fenetre === 'combattants') { tCombat = (tCombat || 0) + 1; if (tCombat % 8 === 0) remplirCombattants(); }
    if (fenetre === 'evolution') { tEvol = (tEvol || 0) + 1; if (tEvol % 6 === 0) Evolution.remplir($('fenCorps')); }
    majPrieres();
  }
  function majMini() {
    const c = $('miniCanvas');
    const k = Math.min(220 / M.W, 160 / M.H) * 1.0;
    const w = Math.round(M.W * k), h = Math.round(M.H * k);
    if (c.width !== w) { c.width = w; c.height = h; }
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = true;
    x.drawImage(Terrain.carte, 0, 0, w, h);
    // territoires
    x.globalAlpha = 0.45;
    for (const v of G.vils.values()) {
      const r = G.roys.get(v.roy);
      if (!r) continue;
      x.fillStyle = r.couleur; x.beginPath(); x.arc(v.x * k, v.y * k, v.rayon * k, 0, 7); x.fill();
    }
    x.globalAlpha = 1;
    for (const v of G.vils.values()) { const r = G.roys.get(v.roy); x.fillStyle = r ? r.couleur : '#fff'; x.strokeStyle = '#000'; x.lineWidth = 1; x.beginPath(); x.arc(v.x * k, v.y * k, 2.5, 0, 7); x.fill(); x.stroke(); }
    if (!G.vils.size) { x.fillStyle = '#ffffff'; for (const h of G.habs.values()) x.fillRect(h.x * k - 1, h.y * k - 1, 2.4, 2.4); } // les premiers habitants d'un monde vide
    x.fillStyle = '#c4f06a'; for (const a of Zombies.liste()) x.fillRect(a.x * k - 1.2, a.y * k - 1.2, 2.6, 2.6);
    const cam = Rendu.cam;
    x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 1.5;
    x.strokeRect(cam.x0 * k, cam.y0 * k, (cam.x1 - cam.x0) * k, (cam.y1 - cam.y0) * k);
  }

  // --- fiches ---
  function ouvrir(cible, centrer) {
    if (!cible) return;
    if (Pouvoirs.actif === 'personnage') choisirPouvoir('inspecter'); // les deux panneaux se partagent la même place
    if (cible.type === 'hab' && !G.habs.has(cible.id) && G.morts.has(cible.id)) cible = { type: 'mort', id: cible.id };
    fiche = { type: cible.type, id: cible.id };
    $('fiche').classList.remove('cache');
    $('fiche').innerHTML = '';
    Rendu.batChoisi = cible.type === 'bat' ? cible.id : 0;
    Rendu.selection = cible.type === 'hab' || cible.type === 'ani' ? cible.id : 0;
    if (centrer) {
      const p = positionDe(fiche);
      if (p) { Rendu.cam.x = p.x; Rendu.cam.y = p.y; Rendu.cam.suivre = 0; if (Rendu.cam.zc < 34) Rendu.cam.zc = 48; }
    }
    construireFiche();
    majFiche();
  }
  function positionDe(f) {
    if (f.type === 'hab') { const h = G.habs.get(f.id); return h && { x: h.x, y: h.y }; }
    if (f.type === 'ani') { const a = G.anis.get(f.id); return a && { x: a.x, y: a.y }; }
    if (f.type === 'vil') { const v = G.vils.get(f.id); return v && { x: v.x, y: v.y }; }
    if (f.type === 'bat') { const b = G.bats.get(f.id); return b && { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }
    if (f.type === 'roy') { const r = G.roys.get(f.id); const v = r && G.vils.get(r.capitale); return v && { x: v.x, y: v.y }; }
    if (f.type === 'mort') { const t = [...G.objets.values()].find(o => o.type === 'tombe' && o.hab === f.id); return t && { x: t.x, y: t.y }; }
    return null;
  }
  function fermerFiche() { fiche = null; $('fiche').classList.add('cache'); Rendu.selection = 0; Rendu.batChoisi = 0; }

  const lienHab = (id, texte) => {
    const h = G.habs.get(id) || G.morts.get(id);
    if (!h) return '';
    const mort = !G.habs.has(id);
    return `<span class="lien ${mort ? 'mortt' : ''}" data-lien="hab:${id}">${echapper(texte || (h.prenom + ' ' + h.nom))}${mort ? ' †' : ''}</span>`;
  };
  const lienVil = v => v ? `<span class="lien" data-lien="vil:${v.id}">${echapper(v.nom)}</span>` : '';
  const lienRoy = r => r ? `<span class="lien" data-lien="roy:${r.id}">${echapper(r.nom)}</span>` : '';

  function construireFiche() {
    const f = fiche;
    const el = $('fiche');
    if (f.type === 'hab' || f.type === 'mort') {
      el.innerHTML = `<div class="fiche-tete"><canvas class="portrait" id="portrait" width="184" height="224"></canvas><div><h3 id="fNom"></h3><div class="titre-h" id="fTitre"></div><div class="sous" id="fSous"></div><div class="actions" id="fActions"></div></div></div>
        <div class="activite" id="fAct"></div><div class="pensee cache" id="fPensee"></div>
        ${f.type === 'hab' ? `<div class="parler" id="fParler"><div class="echange" id="fEchange"></div>
          <form id="fForm"><input id="fTexte" type="text" maxlength="240" autocomplete="off" placeholder="Dis-lui ce que tu veux…"><button type="submit" title="Dire (Entrée)">💬</button></form>
          <div class="idees" id="fIdees"></div></div>` : ''}
        <div class="jauges" id="fJauges"></div>
        <div id="fVie"></div>
        <div id="fCombat"></div>
        <div class="ame" id="fEquip"></div>
        <div id="fTete"></div>
        <h4>Son âme</h4><div class="ame" id="fAme"></div>
        <h4>Caractère</h4><div class="traits" id="fTraits"></div>
        <h4>Famille</h4><div class="famille" id="fFamille"></div>
        <h4>Sa vie</h4><ul class="bio" id="fBio"></ul>`;
      const form = el.querySelector('#fForm');
      if (form) {
        form.addEventListener('submit', e => { e.preventDefault(); const i = form.querySelector('input'), t = i.value.trim(); if (t) { i.value = ''; parlerA(f.id, t); } });
        remplirEchange(f.id); remplirIdees(f.id);
      }
      el.querySelector('#fActions').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.a === 'fav') { if (G.favoris.has(f.id)) G.favoris.delete(f.id); else G.favoris.add(f.id); majFiche(true); }
        if (b.dataset.a === 'suivre') { Rendu.cam.suivre = Rendu.cam.suivre === f.id ? 0 : f.id; if (Rendu.cam.zc < 44) Rendu.cam.zc = 56; majFiche(true); }
        if (b.dataset.a === 'fermer') fermerFiche();
      });
    } else {
      el.innerHTML = `<div id="fCorps"></div>`;
    }
  }

  function majFiche(force) {
    const f = fiche;
    if (!f) return;
    if (f.type === 'hab') {
      const h = G.habs.get(f.id);
      if (!h) { if (G.morts.has(f.id)) { fiche = { type: 'mort', id: f.id }; construireFiche(); majFiche(); } else fermerFiche(); return; }
      ficheHabitant(h, false, force);
    } else if (f.type === 'mort') { const d = G.morts.get(f.id); if (!d) { fermerFiche(); return; } ficheHabitant(d, true, force); }
    else if (f.type === 'vil') ficheVillage(G.vils.get(f.id));
    else if (f.type === 'roy') ficheRoyaume(G.roys.get(f.id));
    else if (f.type === 'bat') ficheBatiment(G.bats.get(f.id));
    else if (f.type === 'ani') ficheAnimal(G.anis.get(f.id));
  }

  function ficheHabitant(h, mort, force) {
    const el = $('fiche');
    const v = mort ? null : villageDe(h);
    const r = v ? G.roys.get(v.roy) : null;
    const a = Math.floor(mort ? (h.deces - h.naissance) / AN : age(h));
    const souverain = r && r.souverain === h.id;
    const R = RACES[h.race];
    const can = el.querySelector('#portrait');
    if (can) {
      if (mort) { if (!can._fait) { Persos.portrait(can, Object.assign({}, h, { anim: '', humeur: 60, dir: 1, pasAnim: 0, animT: 0, metier: h.metier || 'aucun', torche: false, porte: null, tache: null, enfants: h.enfants || [] }), '#999'); can._fait = true; const c = can.getContext('2d'); c.fillStyle = 'rgba(40,30,20,0.35)'; c.fillRect(0, 0, can.width, can.height); } }
      else Persos.portrait(can, h, r ? r.couleur : '#bbbbbb');
    }
    el.querySelector('#fNom').innerHTML = `${souverain ? '👑 ' : ''}${echapper(h.prenom + ' ' + h.nom)}`;
    el.querySelector('#fTitre').textContent = (souverain ? titreSouverain(r, h) + (h.titre ? ', ' : '') : '') + (h.titre ? '« ' + h.titre + ' »' : '') + (h.nomJeuneFille ? ` (née ${h.nomJeuneFille})` : '');
    const metier = mort ? (METIERS[h.metier] || METIERS.aucun)[h.sexe === 'f' ? 1 : 0] : nomMetier(h);
    el.querySelector('#fSous').innerHTML = `${h.sexe === 'f' ? R.singF : R.sing} · ${a} an${a > 1 ? 's' : ''} · ${metier}<br>` +
      (mort ? `<span class="mortt">${h.vilNom ? 'de ' + echapper(h.vilNom) : ''}</span>` : h.captif ? `<span class="captif-l">⛓️ ${h.sexe === 'f' ? 'prisonnière' : 'prisonnier'} à ${lienVil(G.vils.get(h.captif.vil))}</span>${h.captif.orig.nomVil ? ` · de ${echapper(h.captif.orig.nomVil)}` : ''}` : v ? `${lienVil(v)}${r ? ' · ' + lienRoy(r) : ''}` : '<i>sans village</i>');
    const fav = G.favoris.has(h.id);
    const act = el.querySelector('#fActions');
    const htmlA = `<button data-a="fav" class="${fav ? 'on' : ''}">${fav ? '★ Favori' : '☆ Favori'}</button>` + (mort ? '' : `<button data-a="suivre" class="${Rendu.cam.suivre === h.id ? 'on' : ''}">📍 ${Rendu.cam.suivre === h.id ? 'Suivi' : 'Suivre'}</button>`) + `<button data-a="fermer">✕</button>`;
    if (act.innerHTML !== htmlA) act.innerHTML = htmlA;
    if (mort) {
      el.querySelector('#fAct').innerHTML = `🕯️ Mort${h.sexe === 'f' ? 'e' : ''} en l'an ${Math.floor(h.deces / AN) + 1}, ${echapper(h.cause)}.`;
      el.querySelector('#fJauges').innerHTML = '';
    } else {
      const activite = h.dedans ? (h.tache && h.tache.type === 'dormir' ? 'dort à la maison' : h.act || 'est à l\'intérieur') : (h.act || (estBebe(h) ? 'est porté' + accordE(h) + ' par sa mère' : 'flâne'));
      el.querySelector('#fAct').innerHTML = `<b>${echapper(h.prenom)}</b> ${echapper(activite)}${h.infecte ? ` <span class="mordu">🩸 ${h.infecte.t / h.infecte.d > 0.62 ? 'mordu' + accordE(h) : h.infecte.etat === 'cache' ? 'mordu' + accordE(h) + ', le cache' : 'mordu' + accordE(h) + ', la fièvre monte'} · il lui reste environ ${h.infecte.t > JOUR ? (h.infecte.t / JOUR).toFixed(1).replace('.', ',') + ' jour' + (h.infecte.t >= JOUR * 2 ? 's' : '') : 'quelques heures'}</span>` : h.malade ? ' <span style="color:#9ad06a">(malade)</span>' : ''}${h.deuil > 0 ? ' <span class="mortt">(en deuil)</span>' : ''}${h.captif ? `<br><span class="sous">Pris${h.sexe === 'f' ? 'e' : ''} en l'an ${h.captif.an} par ${echapper(h.captif.par)}. ${Captifs.avenir(h)}</span>` : ''}`;
      const j = (nom, val, coul) => `<span>${nom}</span><div class="jauge"><i style="width:${Math.round(clamp(val, 0, 1) * 100)}%;background:${coul}"></i></div>`;
      el.querySelector('#fJauges').innerHTML = j('Santé', h.pv / h.pvMax, '#e56b5a') + j('Ventre', 1 - h.faim, '#e8c46a') + j('Humeur', h.humeur / 100, '#8fd06a') + (h.ame && h.ame.voix && h.ame.esprit ? j('Confiance', h.ame.esprit.conf / 100, '#a9a0f0') : '');
    }
    if (force || !el.querySelector('#fTraits').childElementCount) {
      el.querySelector('#fTraits').innerHTML = (h.heros ? '<span class="trait" title="Choisi par les dieux">🛡️ Héros</span>' : '') + (h.traits || []).map(t => `<span class="trait" title="${TRAITS[t].d}">${nomTrait(h, t)}</span>`).join('');
    }
    ficheCombat(el, h, mort);
    ficheTete(el, h, mort);
    ficheAme(el, h, mort);
    poser(el.querySelector('#fEquip'), Evolution.equipement(h));
    // famille
    const parts = [];
    if (h.pere || h.mere) parts.push(`Parents : ${[lienHab(h.pere), lienHab(h.mere)].filter(Boolean).join(' et ') || '<i>inconnus</i>'}`);
    else parts.push('<i>Venu' + (h.sexe === 'f' ? 'e' : '') + ' au monde par la volonté des dieux</i>');
    if (h.conjoint) parts.push(`${h.sexe === 'f' ? 'Époux' : 'Épouse'} : ${lienHab(h.conjoint)}`);
    else if (h.veuf) parts.push(`${h.sexe === 'f' ? 'Veuve de' : 'Veuf de'} ${lienHab(h.veuf)}`);
    else if (!mort && h.amour && h.amour.v > 0.4 && G.habs.get(h.amour.id)) parts.push(`Amoureux${h.sexe === 'f' ? 'e' : ''} de ${lienHab(h.amour.id)} ❤️`);
    const enf = (h.enfants || []).filter(id => G.habs.has(id) || G.morts.has(id));
    if (enf.length) parts.push(`Enfants (${enf.length}) : ${enf.map(id => lienHab(id, (G.habs.get(id) || G.morts.get(id)).prenom)).join(', ')}`);
    const pf = (h.enfants || []).reduce((n, id) => n + ((G.habs.get(id) || G.morts.get(id) || {}).enfants || []).length, 0);
    if (pf) parts.push(`Petits-enfants : ${pf}`);
    const fam = el.querySelector('#fFamille');
    const htmlF = parts.map(p => `<div>${p}</div>`).join('');
    if (fam.innerHTML !== htmlF) fam.innerHTML = htmlF;
    const bio = (h.bio || []).slice().reverse();
    const htmlB = bio.map(b => `<li><span>An ${b.an}</span>${echapper(b.texte)}</li>`).join('');
    const ul = el.querySelector('#fBio');
    if (ul.innerHTML !== htmlB) ul.innerHTML = htmlB;
  }

  // --- savoir se battre : ce que la pratique lui a appris ---
  function ficheCombat(el, h, mort) {
    const z = el.querySelector('#fCombat'), c = h.cbt;
    if (!c || (mort ? (h.deces - h.naissance) / AN < RACES[h.race].adulte : estEnfant(h))) { poser(z, ''); return; }
    const r = Combat.rang(h), n = Combat.niveau(h), suite = Combat.RANGS[r + 1];
    const etoiles = '<i class="on"></i>'.repeat(r) + '<i></i>'.repeat(5 - r);
    const g = h.gloire, sable = g && (g.v || g.d) ? `<div class="cb-arene">🏟️ <b>${Arenes.nomGloire(h)}</b><span title="Prestige gagné dans l'arène">prestige ${Math.round(g.p)}</span><small>${accord(g.v, 'victoire')}, ${accord(g.d, 'défaite')}${g.m ? `, ${accord(g.m, 'mise à mort', 'mises à mort')}` : ''}</small></div>` : '';
    const faits = [c.n ? accord(c.n, 'combat') : 'aucun combat', h.tues ? `${accord(h.tues, 'adversaire')} vaincu${h.tues > 1 ? 's' : ''}` : '', c.z ? `${accord(c.z, 'mort')} remis sous terre` : ''].filter(Boolean).join(' · ');
    poser(z, `<h4>Au combat</h4><div class="combat"><div class="cb-rang"><b>${Combat.RANGS[r].n[h.sexe === 'f' ? 1 : 0]}</b><span class="galons">${etoiles}</span><em>${Math.round(n)}</em></div><small>${mort ? '' : echapper(premiereMaj(Combat.RANGS[r].d)) + '. '}${premiereMaj(faits)}.</small>
      <div class="cb-stats">${Combat.CLES.map(k => { const s = Combat.STATS[k]; return `<span title="${echapper(s.d)}">${s.ic} ${s.nom}</span><div class="jauge" title="${echapper(s.d)}"><i style="width:${Math.round(c[k])}%;background:${c[k] >= 64 ? '#f2c93a' : c[k] >= 32 ? '#e8a05a' : '#a89a80'}"></i></div><b>${Math.round(c[k])}</b>`; }).join('')}</div>${sable}</div>`);
  }
  // --- les combattants du monde, du meilleur au moins bon ---
  function remplirCombattants() {
    const l = [...G.habs.values()].filter(estAdulte).map(h => [h, Combat.niveau(h)]).sort((a, b) => b[1] - a[1]), corps = $('fenCorps');
    const compte = Combat.RANGS.map((r, i) => l.filter(x => Combat.rang(x[0]) === i).length);
    const html = l.length ? `<div class="sous" style="margin-bottom:8px">On ne naît pas combattant : chaque coup donné, évité ou reçu apprend quelque chose. L'entraînement aide, mais seuls les vrais combats font les vétérans.</div>
      <div class="traits" style="margin-bottom:10px">${Combat.RANGS.map((r, i) => compte[i] ? `<span class="trait" title="${echapper(premiereMaj(r.d))}">${r.n[0]} × ${compte[i]}</span>` : '').join('')}</div>
      <table class="combattants"><tr><th></th><th>Habitant</th>${Combat.CLES.map(k => `<th title="${echapper(Combat.STATS[k].nom + ' : ' + Combat.STATS[k].d)}">${Combat.STATS[k].ic}</th>`).join('')}<th title="Combats livrés">Combats</th><th title="Morts-vivants abattus">🧟</th><th title="Prestige gagné dans l'arène">🏟️</th></tr>
      ${l.slice(0, 60).map(([h, n], i) => { const v = villageDe(h); return `<tr class="r${Combat.rang(h)}"><td><em>${Math.round(n)}</em></td><td>${h.infecte ? '🩸 ' : ''}${lienHab(h.id)}<small>${Combat.nomRang(h)} · ${nomMetier(h).toLowerCase()}${v ? ' · ' + echapper(v.nom) : ''}</small></td>${Combat.CLES.map(k => `<td>${Math.round(h.cbt[k])}</td>`).join('')}<td>${h.cbt.n}</td><td>${h.cbt.z || ''}</td><td>${Math.round(Arenes.prestige(h)) || ''}</td></tr>`; }).join('')}</table>${l.length > 60 ? `<div class="sous">… et ${l.length - 60} autres.</div>` : ''}` : '<div class="vide">Personne pour l\'instant. Fais naître quelqu\'un (onglet « Peuples »).</div>';
    if (corps._p !== html) { corps._p = html; corps.innerHTML = html; }
  }

  // --- l'âme : rêve, manie, ce qu'il pense de toi, ses proches, ses souvenirs ---
  const poser = (el, html) => { if (el && el._h !== html) { el._h = html; el.innerHTML = html; } };
  let pensee = { id: 0, t: 0, txt: '' };
  function ficheAme(el, h, mort) {
    const a = h.ame, z = el.querySelector('#fAme'), pe = el.querySelector('#fPensee');
    if (!mort) {
      if (pensee.id !== h.id || performance.now() - pensee.t > 5200) pensee = { id: h.id, t: performance.now(), txt: Recits.pensee(h) };
      pe.classList.remove('cache'); poser(pe, `💭 ${echapper(pensee.txt.replace(/^\((rêve|cauchemar)\) /, '💤 '))}`);
    } else {
      poser(el.querySelector('#fVie'), `<div class="recit">${echapper(Recits.vie(h))}</div>${h.derniers ? `<div class="derniers">« ${echapper(h.derniers)} »<span>ses derniers mots, à ${echapper(h.derniersA)}</span></div>` : ''}${a ? `<div class="epitaphe">🪦 ${echapper(Recits.epitaphe(h))}</div>` : ''}`);
    }
    if (!a) { poser(z, '<span class="sous">Son âme s\'est envolée avant qu\'on ait pu la connaître.</span>'); return; }
    const l = [], ligne = (ic, t, s) => l.push(`<div class="la"><span>${ic}</span><div>${t}${s ? `<small>${s}</small>` : ''}</div></div>`);
    const enfant = mort ? (h.deces - h.naissance) / AN < RACES[h.race].adulte : estEnfant(h), r = a.reve;
    if (enfant) ligne('🌈', `Plus tard, ${mort ? 'voulait' : 'veut'} <b>${echapper(a.reveE)}</b>`);
    else if (r) ligne(REVES[r.type].ic, `${r.etat ? 'A réalisé son rêve :' : (mort ? 'Rêvait ' : 'Rêve ') + (voyelle(REVES[r.type].il) ? 'd\'' : 'de ')}<b>${r.etat ? ' ' : ''}${echapper(Ame.texteReve(h, 'il', r))}</b>`, r.her && !r.etat ? `C'était le rêve ${de_(r.her)}.` : r.etat ? `an ${r.fin}` : r.type === 'foret' && r.n ? `${r.n} arbre${r.n > 1 ? 's' : ''} sur 5` : '');
    if (!mort) ligne('🎭', `${premiereMaj(MANIES[a.manie].il)}.`);
    if (!mort) {
      const nom = nomDuCiel(h);
      ligne('👁️', a.crainte > 45 ? 'Te craint.' : a.foi > 70 ? 'Croit en toi, de tout son cœur.' : a.foi > 40 ? 'Croit que quelqu\'un veille.' : a.foi > 15 ? 'Se demande s\'il y a quelqu\'un là-haut.' : 'Ne croit à rien qui ne se touche pas.', `T'appelle « ${echapper(nom)} »${a.voix ? ` · tu lui as parlé ${a.voix} fois` : ''}`);
      const an = G.anis.get(a.compagnon); if (an) ligne('🐾', `Inséparable ${de_(`<span class="lien" data-lien="ani:${an.id}">${echapper(an.nom)}</span>`).replace('d\'<', 'de <')}`, ESPECES_ANI[an.esp].nom.toLowerCase());
      const li = Object.entries(a.liens).map(([id, x]) => [G.habs.get(+id), x]).filter(x => x[0] && !Ame.parente(h, x[0]) && Math.abs(x[1].a) > 14).sort((x, y) => Math.abs(y[1].a) - Math.abs(x[1].a)).slice(0, 5);
      if (li.length) l.push(`<div class="liens-ame">${li.map(([u, x]) => `<span class="${x.a > 0 ? 'bon' : 'mauvais'}">${x.a >= 55 ? '💛' : x.a > 0 ? '🙂' : x.a <= -45 ? '💢' : '🙄'} ${lienHab(u.id, u.prenom)}${x.raison ? `<small>${echapper(x.raison)}</small>` : ''}</span>`).join('')}</div>`);
      const pr = G.vie.prieres.find(p => p.qui === h.id && !p.fin);
      if (pr) l.push(`<div class="priere">🙏 « ${echapper(pr.txt)} »<button class="btn" data-exaucer="${pr.id}">Exaucer</button></div>`);
    } else { if (a.amiNom) ligne('💛', `Grande amitié avec ${lienHab(a.ami, a.amiNom)}`); if (a.ennemiNom) ligne('💢', `N'a jamais fait la paix avec ${lienHab(a.ennemi, a.ennemiNom)}`); if (h.nomDe) ligne('🕯️', `Portait le prénom ${de_(echapper((G.morts.get(h.nomDe) || {}).prenom || '…'))}`); }
    const so = (a.souvenirs || []).slice().sort((x, y) => mort ? Math.abs(y.v) - Math.abs(x.v) : Math.abs(y.v) + (y.an || 0) * 0.2 - Math.abs(x.v) - (x.an || 0) * 0.2).slice(0, 4);
    if (so.length) l.push(`<div class="souvenirs">${so.map(m => `<div class="${m.v < 0 ? 'triste' : ''}">« ${echapper(m.txt)}${m.d ? ' ' + echapper(m.d) : ''} »${m.an ? `<small>an ${m.an}</small>` : ''}</div>`).join('')}</div>`);
    poser(z, l.join(''));
  }

  // --- dans sa tête : ce qui l'occupe, ce qu'il a décidé, ce qu'il croit, et ce que tes paroles ont changé ---
  function ficheTete(el, h, mort) {
    const z = el.querySelector('#fTete'), e = h.ame && h.ame.esprit, l = [], f = h.sexe === 'f', ligne = (ic, t, s) => l.push(`<div class="la"><span>${ic}</span><div>${t}${s ? `<small>${s}</small>` : ''}</div></div>`);
    if (mort) { for (const p of h.parole || []) ligne('🗣️', `Tu lui avais dit : « ${echapper(p.txt)} »`, `« ${echapper(p.suite)} »`); if (h.annonce !== undefined) ligne('🔮', 'Tu lui avais annoncé sa mort.', h.annonce ? `${accord(h.annonce, 'an')} plus tôt` : 'la même année'); poser(z, l.length ? `<h4>Toi et ${f ? 'elle' : 'lui'}</h4><div class="ame">${l.join('')}</div>` : ''); return; }
    if (!e || estBebe(h)) { poser(z, ''); return; }
    if (e.souci) ligne('💭', `Ce qui l'occupe : <b>${echapper(e.souci.txt)}</b>`, `« ${echapper(e.souci.je)} »`);
    for (const b of e.buts.slice().reverse()) ligne('🎯', `${b.serment ? 'A juré' : 'A décidé'} ${echapper(voyelle(Esprit.texteBut(h, b)) ? 'd\'' : 'de ')}<b>${echapper(Esprit.texteBut(h, b))}</b>`, `${b.src === 'ciel' ? 'parce que tu le lui as demandé' : b.src > 0 ? `sur le conseil ${de_(echapper(Esprit.nomDe(b.src)))}` : f ? 'd\'elle-même' : 'de lui-même'} · an ${b.an}`);
    for (const c of e.croit) { const t = Esprit.texteCroyance(h, c); if (t) ligne('🔮', `${c.doute ? 'Doute' : c.id === 'promesse' ? 'Attend' : 'Croit'} ${c.doute || c.id !== 'promesse' ? qu_(`<b>${echapper(t)}</b>`).replace('que <b>', voyelle(t) ? 'qu\'<b>' : 'que <b>') : `: <b>${echapper(t)}</b>`}`, c.src === 'ciel' ? `tu le lui as dit, ${f ? 'elle' : 'il'} attend de voir` : ''); }
    for (const a of e.file.slice(0, 2)) if (a.src === 'ciel' && Actes.DEF[a.id] && a.id !== 'avertir') { const x = Actes.normal(h, a); let t = ''; try { t = a.o && a.o.sujet === 'verifier' ? `demander des explications à ${Esprit.nomDe(a.qui)}` : Actes.infinitif(h, x); } catch (_) { } if (t) ligne('📌', `Doit encore <b>${echapper(t)}</b>`); }
    const d = e.dits.filter(y => y.suite.length).slice(-3).reverse();
    poser(z, (l.length ? `<h4>Dans sa tête</h4><div class="ame">${l.join('')}</div>` : '') + (d.length ? `<h4>Ce que tes mots ont changé</h4><div class="suites">${d.map(y => `<div><i>« ${echapper(y.txt)} »</i><small>an ${y.an}</small>${y.suite.slice(-2).map(s => `<p>${echapper(s.txt)}${s.an > y.an ? `<small>an ${s.an}</small>` : ''}</p>`).join('')}</div>`).join('')}</div>` : ''));
  }

  // --- parler à quelqu'un ---
  const echanges = new Map(); // ce qu'on s'est dit depuis l'ouverture du jeu
  let conversation = 0;
  const suspendues = new Map();
  function noterEchange(id, qui, txt, ref) { const l = echanges.get(id) || []; l.push({ qui, txt, ref }); if (l.length > 24) l.shift(); echanges.set(id, l); remplirEchange(id); }
  function remplirEchange(id) {
    const z = $('fEchange'); if (!z || !fiche || fiche.id !== id) return;
    const l = echanges.get(id) || [];
    z.innerHTML = l.slice(-14).map(e => e.qui === 'compris' ? `<div class="compris${e.ref.ok === false ? ' refuse' : e.ref.ok ? ' accepte' : ''}"><span>${e.ref.ordre ? '🧠 compris : ' : '🧠 '}${echapper(e.txt)}</span>${(e.ref.puces || []).map(p => `<em class="${p.plus ? 'plus' : 'moins'}">${p.plus ? '+' : '−'} ${echapper(p.t)}</em>`).join('')}</div>` : `<div class="${e.qui}">${e.ref ? `<b>${echapper(e.ref)}</b> ` : ''}${echapper(e.txt)}</div>`).join('');
    z.scrollTop = z.scrollHeight;
  }
  function remplirIdees(id) { const z = $('fIdees'), h = G.habs.get(id); if (z && h && !estBebe(h)) z.innerHTML = Oreille.suggestions(h).map(s => `<button type="button" data-dire="1">${echapper(s)}</button>`).join(''); else if (z) z.innerHTML = ''; }
  const temps_ = ms => new Promise(r => setTimeout(r, ms));
  async function parlerA(id, texte) {
    const h = G.habs.get(id); if (!h) return;
    Son.demarrer();
    const monde = G, jeton = ++conversation;
    flaner(false);
    if (Jeu.vitesse > 3) Jeu.regler(1);
    noterEchange(id, 'toi', texte);
    Vie.voixDuCiel(h, texte); Son.jouer('voixciel');
    Rendu.cam.suivre = id; if (Rendu.cam.zc < 88) Rendu.cam.zc = 100;
    if (estBebe(h)) { await temps_(1300); if (G !== monde || !G.habs.has(id)) return; noterEchange(id, 'lui', choisir(['Gah.', '…', 'Bou !', '(Un petit poing s\'agite vers le ciel.)']), h.prenom); return; }
    const retenir = () => { // il s'arrête pour écouter, sauf s'il court un danger ou s'il est pris dans une cérémonie
      if (h.mort || h.dedans || h.dansBateau || h.tenu) return;
      if (h.tache && ['combattre', 'fuir', 'nager', 'assaut', 'noce', 'adieu', 'veillee', 'berceau', 'invention', 'assemblee', 'dormir'].includes(h.tache.type) && h.tache.type !== 'dormir') return;
      if (h.tache && h.tache.type === 'ecouteCiel') { h.tache.fin = h.tache.t + 9; return; }
      if (h.tache && h.tache.type !== 'discussion') suspendues.set(id, h.tache); // il reprendra ce qu'il faisait
      h._act = h.act; finTache(h); h.tache = { type: 'ecouteCiel', t: 0 };
    };
    const conclure = () => { // les effets de tes paroles, même si tu l'as interrompu
      if (r.apres) { const f = r.apres; r.apres = null; f(); }
      const s = suspendues.get(id); suspendues.delete(id); if (!s || h.mort || h.dedans) return;
      if (!h.tache || h.tache.type === 'ecouteCiel') { if (jeton !== conversation) { suspendues.set(id, s); return; } if (h.tache) finTache(h); s.t = Math.min(s.t, 20); h.tache = s; } else if (s.x && s.x.src === 'ciel' && s !== h.tache) Actes.enFile(h, s.x, { t0: G.temps + 8 });
    };
    let r = {};
    retenir();
    await temps_(1150);
    if (G !== monde || !G.habs.has(id)) return;
    r = Oreille.entendre(h, texte);
    for (const c of r.compris) noterEchange(id, 'compris', c.txt, c); // ce qu'il a compris, et ce qui a pesé
    for (const x of r.lignes) {
      if (G !== monde || !G.habs.has(id)) return;
      if (jeton !== conversation) { conclure(); return; }
      retenir();
      if (x.g) Ame.geste(h, x.g, 1.7); if (x.e) Ame.emouvoir(h, x.e, 6);
      const d = clamp(1.5 + x.txt.length * 0.043, 1.8, 5);
      h.parole = { txt: x.txt, t: d, d, ton: x.ton || 'dit' };
      Vie.parler(h, x.txt, x.ton || 'dit', d); Son.voix(h, x.txt, x.ton || 'dit');
      noterEchange(id, 'lui', x.txt, h.prenom);
      await temps_(d * 740);
    }
    if (G !== monde || !G.habs.has(id)) return;
    if (jeton !== conversation) { conclure(); return; }
    if (r.temoin && G.habs.has(r.temoin.u.id) && !r.temoin.u.dedans) { const w = r.temoin.u, x = r.temoin.l; if (x.g) Ame.geste(w, x.g, 1.6); Vie.parler(w, x.txt, 'dit', 2.4); Son.voix(w, x.txt, 'dit'); noterEchange(id, 'autre', x.txt, w.prenom); }
    conclure();
    if (r.obeit) noterEchange(id, 'fait', r.demain ? `${h.prenom} le fera demain matin.` : `${h.prenom} s'en occupe.`);
    if (r.aide) noterEchange(id, 'fait', 'Si tu parles de toi, pas du jeu : le 3114 répond jour et nuit, gratuitement. Et parle à quelqu\'un près de toi, ce soir.');
    remplirIdees(id); majFiche(true);
  }
  // quelqu'un revient te dire ce que tes paroles ont changé
  let dernierRetour = 0;
  function retour(h, txt, o = {}) {
    if (!actifUI) return;
    noterEchange(h.id, 'lui', txt, h.prenom);
    if (fiche && fiche.type === 'hab' && fiche.id === h.id && Jeu.vitesse <= 3) { majFiche(true); return; }
    const t = performance.now(); if (t - dernierRetour < (G.favoris.has(h.id) ? 600 : 1800)) return; dernierRetour = t;
    const zone = $('annonces'); while (zone.children.length >= 5) zone.removeChild(zone.firstChild);
    const d = document.createElement('div'); d.className = 'annonce retour-a' + (o.mal ? ' mal' : '');
    d.innerHTML = `<span class="ic">💬</span><span><span class="an">${echapper(nomComplet(h))} te parle</span>« ${echapper(txt)} »</span>`;
    d.addEventListener('click', () => { if (G.habs.has(h.id)) ouvrir({ type: 'hab', id: h.id }, true); d.remove(); });
    zone.appendChild(d); setTimeout(() => { d.classList.add('part'); setTimeout(() => d.remove(), 700); }, 9000);
  }
  function parlerFiche() { const i = $('fTexte'); if (i) { i.focus(); return true; } return false; }

  // --- les prières ---
  let dernierePriere = 0;
  function nouvellePriere(p) {
    if (!actifUI || p.type === 'merci' && !G.favoris.has(p.qui)) return;
    majPrieres();
    const fav = G.favoris.has(p.qui);
    if (Jeu.vitesse > 3 || (!fav && performance.now() - dernierePriere < 45000)) return;
    dernierePriere = performance.now();
    const zone = $('annonces'); while (zone.children.length >= 5) zone.removeChild(zone.firstChild);
    const d = document.createElement('div'); d.className = 'annonce priere-a';
    d.innerHTML = `<span class="ic">🙏</span><span><span class="an">${echapper(p.nom)} te prie</span>« ${echapper(p.txt)} »</span>`;
    d.addEventListener('click', () => { if (G.habs.has(p.qui)) ouvrir({ type: 'hab', id: p.qui }, true); d.remove(); });
    zone.appendChild(d); setTimeout(() => { d.classList.add('part'); setTimeout(() => d.remove(), 700); }, 9000);
  }
  function majPrieres() { const b = $('nbPrieres'); if (!b || !G.vie) return; const n = G.vie.prieres.filter(p => !p.fin).length; b.textContent = n || ''; b.classList.toggle('cache', !n); }
  function exaucer(id) {
    const p = G.vie.prieres.find(x => x.id === id); if (!p) return;
    const r = Ciel.repondre(p); if (!r) return;
    const h = G.habs.get(p.qui);
    if (h) { Rendu.cam.x = h.x; Rendu.cam.y = h.y; Rendu.cam.suivre = h.id; if (Rendu.cam.zc < 58) Rendu.cam.zc = 66; }
    if (r.txt) message(r.txt, 4500);
    if (fenetre === 'prieres') remplirPrieres(); majFiche(true); majPrieres();
  }
  function remplirPrieres() {
    const l = G.vie.prieres.slice().sort((a, b) => (a.fin ? 1 : 0) - (b.fin ? 1 : 0) || b.t - a.t), c = G.vie.ciel;
    const ETAT = { exaucee: ['✨', 'exaucée'], oubliee: ['🍂', 'restée sans réponse'], refusee: ['🌑', 'trop tard'], morte: ['🕯️', 'mort avant la réponse'], dite: ['🌼', 'un merci'] };
    const noms = [...G.vils.values()].filter(v => v.nomCiel).map(v => `<span class="trait">${echapper(v.nom)} : « ${echapper(v.nomCiel)} »</span>`).join('');
    const html = `<div class="sous" style="margin-bottom:8px">Ils parlent au ciel, et le ciel, c'est toi. Tu peux exaucer une prière d'un clic, te servir d'un pouvoir (la pluie, la guérison, l'abondance…) ou leur répondre de vive voix.${c.exauces ? ` Tu en as déjà exaucé <b>${c.exauces}</b>.` : ''}</div>
      ${noms ? `<div class="traits" style="margin-bottom:10px">${noms}</div>` : ''}
      ${l.map(p => { const h = G.habs.get(p.qui), e = ETAT[p.fin]; return `<div class="une-priere ${p.fin ? 'finie' : ''}"><span class="ic">${Ciel.ICONE[p.type] || '🙏'}</span><div><div>« ${echapper(p.txt)} »</div><small>${h ? lienHab(p.qui) : echapper(p.nom) + ' †'} · an ${p.an}${e ? ` · ${e[0]} ${e[1]}` : ''}</small></div>${p.fin || !h ? '' : `<div class="boutons-p"><button class="btn" data-voir="${p.qui}">Aller voir</button><button class="btn or" data-exa="${p.id}">Exaucer</button></div>`}</div>`; }).join('') || '<div class="vide">Personne ne prie pour l\'instant. C\'est bon signe, ou alors personne n\'y croit.</div>'}`;
    const z = $('fenCorps'); if (z._p === html && z.querySelector('.une-priere,.vide')) return; z._p = html; z.innerHTML = html;
    z.querySelectorAll('[data-voir]').forEach(b => b.addEventListener('click', () => { ouvrir({ type: 'hab', id: +b.dataset.voir }, true); fermerFenetre(); }));
    z.querySelectorAll('[data-exa]').forEach(b => b.addEventListener('click', () => { exaucer(+b.dataset.exa); fermerFenetre(); }));
  }

  // --- flâner ---
  function flaner(oui) {
    if (!oui && !Vie.flane.actif) return;
    if (oui) { fermerFiche(); fermerFenetre(); if (Jeu.vitesse > 1 || !Jeu.vitesse) Jeu.regler(1); infobulle(null); Rendu.survol = 0; }
    document.body.classList.toggle('flane', oui); $('btnFlaner').classList.toggle('actif', oui);
    Vie.flaner(oui);
  }
  function legende(txt, sous) {
    const z = $('legende'); if (!txt) { z.classList.remove('vu'); return; }
    if (z._t !== txt + sous) { z._t = txt + sous; z.innerHTML = `<div>${echapper(txt)}</div>${sous ? `<small>${echapper(sous)}</small>` : ''}`; }
    z.classList.add('vu');
  }

  function ficheVillage(v) {
    if (!v) { fermerFiche(); return; }
    const r = G.roys.get(v.roy);
    const chef = G.habs.get(v.chef);
    const membres = membresDe(v);
    const metiers = {};
    for (const h of membres) { const m = estEnfant(h) ? 'enfant' : estVieux(h) ? 'ancien' : h.metier; metiers[m] = (metiers[m] || 0) + 1; }
    const bats = {};
    for (const id of v.bats) { const b = G.bats.get(id); if (b && b.prog >= 1) { const n = nomBatiment(b); bats[n] = (bats[n] || 0) + 1; } }
    const chantiers = v.bats.map(id => G.bats.get(id)).filter(b => b && b.prog < 1);
    const res = Object.entries(RESSOURCES).map(([k, ic]) => `<div>${ic}<b>${Math.floor(v.res[k] || 0)}</b>${k}</div>`).join('');
    $('fCorps').innerHTML = `<div class="fiche-tete"><canvas class="blason" id="blasonV" width="80" height="96"></canvas><div><h3>${echapper(v.nom)}</h3>
      <div class="sous">${NIVEAUX_VILLAGE[v.niveau]} ${RACES[v.race].nom.toLowerCase()} · fondé en l'an ${Math.floor(v.fondation / AN) + 1}<br>${r ? lienRoy(r) + (r.capitale === v.id ? ' · capitale' : '') : ''}</div>
      <div class="actions"><button data-lien="vil:${v.id}">📍 Aller voir</button><button data-a="fermer">✕</button></div></div></div>
      ${v.joug ? `<div class="d-ligne soumis-l">⛓️ Village conquis en l'an ${v.joug.an}, pris ${v.joug.genre === 'f' ? 'à la' : 'au'} ${echapper(v.joug.de)}.</div>` : ''}<div class="activite">${membres.length} habitants${v.nbCaptifs ? ` et ${accord(v.nbCaptifs, 'prisonnier')}` : ''}${chef ? ' · ' + (chef.sexe === 'f' ? 'cheffe' : 'chef') + ' : ' + lienHab(chef.id) : ''}${v.fete > 0 ? ' · 🎉 fête !' : ''}${v.feux ? ' · 🔥 incendie !' : ''}${v.nomCiel ? `<br><span class="sous">Ici, on t'appelle « ${echapper(v.nomCiel)} ».</span>` : ''}</div>
      ${v.savoirs ? `<div class="ev-mini" data-evolution="${v.id}"><span>${AGES[Savoirs.age(v)].ic} <b>${AGES[Savoirs.age(v)].nom}</b>${VOIES[v.voie] ? ` · ${VOIES[v.voie].ic} ${VOIES[v.voie].nom.replace('la ', '')}` : ''}</span><small>${v.recherche ? `On cherche ${echapper(Savoirs.nomMin(v.recherche.id, v.race))}. ` : ''}Voir leur évolution ›</small></div>` : ''}
      <h4>Réserves</h4><div class="ressources">${res}</div>
      <h4>Métiers</h4><div class="traits">${Object.entries(metiers).sort((a, b) => b[1] - a[1]).map(([m, n]) => `<span class="trait">${(METIERS[m] || [m])[0]} × ${n}</span>`).join('')}</div>
      <h4>Bâtiments</h4><div class="traits">${Object.entries(bats).map(([n, c]) => `<span class="trait">${n}${c > 1 ? ' × ' + c : ''}</span>`).join('')}${chantiers.map(b => `<span class="trait">🚧 ${nomBatiment(b)} ${Math.round(b.prog * 100)} %</span>`).join('')}</div>
      ${v.nbCaptifs ? `<h4>Prisonniers</h4><div class="famille">${Captifs.de(v).map(h => lienHab(h.id) + ` <span class="sous">${h.captif.orig.nomVil ? 'de ' + echapper(h.captif.orig.nomVil) : ''}</span>`).join('<br>')}</div>` : ''}
      <h4>Habitants</h4><div class="famille">${membres.sort((a, b) => a.naissance - b.naissance).slice(0, 60).map(h => lienHab(h.id) + ` <span class="sous">${Math.floor(age(h))} ans</span>`).join('<br>')}</div>`;
    if (r) dessinerBlason($('blasonV'), r);
  }

  function ficheRoyaume(r) {
    if (!r) { fermerFiche(); return; }
    const s = G.habs.get(r.souverain);
    const vils = villagesDe(r);
    const rel = [];
    for (const o of G.roys.values()) {
      if (o === r) continue;
      const etat = enGuerre(r, o) ? 'guerre' : r.alliances.includes(o.id) ? 'alliance' : 'paix';
      if (etat === 'paix' && r.relations[o.id] === undefined) continue;
      rel.push(`<span class="rel ${etat}" data-lien="roy:${o.id}">${etat === 'guerre' ? '⚔️' : etat === 'alliance' ? '🤝' : '•'} ${echapper(o.nom)}${etat === 'paix' ? ' (' + Math.round(r.relations[o.id] || 0) + ')' : ''}</span>`);
    }
    $('fCorps').innerHTML = `<div class="fiche-tete"><canvas class="blason" id="blasonR" width="80" height="96"></canvas><div><h3>${echapper(r.nom)}</h3>
      <div class="sous">${RACES[r.race].nom} · fondé en l'an ${Math.floor(r.fondation / AN) + 1}<br>${populationRoyaume(r)} habitants · ${accord(vils.length, 'village')}</div>
      <div class="actions"><button data-lien="roy:${r.id}">📍 Capitale</button><button data-a="fermer">✕</button></div></div></div>
      <div class="activite">${s ? titreSouverain(r, s) + ' : ' + lienHab(s.id) : 'Le trône est vide'}${r.dynastie ? ' · dynastie ' + echapper(r.dynastie) : ''}</div>
      <div class="d-ligne">${CULTURES[r.race].ic} <b>${CULTURES[r.race].nom}</b>. ${echapper(CULTURES[r.race].txt)}</div>
      ${r.suzerain && G.roys.has(r.suzerain) ? `<div class="d-ligne soumis-l">⛓️ Soumis à ${lienRoy(G.roys.get(r.suzerain))} depuis l'an ${r.soumisAn}.</div>` : ''}${vassauxDe(r).length ? `<div class="d-ligne">👑 A soumis ${vassauxDe(r).map(lienRoy).join(', ')}.</div>` : ''}
      <h4>Villages</h4><div class="famille">${vils.map(v => lienVil(v) + ` <span class="sous">${v.membres.size} hab.${r.capitale === v.id ? ' · capitale' : ''}</span>`).join('<br>')}</div>
      <h4>Voisins</h4><div>${rel.join('') || '<span class="vide">Aucun contact</span>'}</div>
      <h4>Souverains</h4><div class="famille">${(r.souverains || []).slice().reverse().slice(0, 12).map(x => `${lienHab(x.id, x.nom)} <span class="sous">depuis l'an ${x.debut}</span>`).join('<br>')}</div>`;
    dessinerBlason($('blasonR'), r);
  }

  function ficheBatiment(b) {
    if (!b) { fermerFiche(); return; }
    const v = G.vils.get(b.vil);
    const hab = b.habitants.filter(id => G.habs.has(id));
    $('fCorps').innerHTML = `<h3 style="font-family:Georgia,serif;font-weight:normal;margin:0">${echapper(nomBatiment(b))}</h3>
      <div class="sous">${v ? lienVil(v) : '<i>abandonné</i>'}${b.prog < 1 ? ` · 🚧 en chantier (${Math.round(b.prog * 100)} %)` : ''}</div>
      <div class="actions"><button data-a="fermer">✕</button></div>
      <div class="jauges"><span>Solidité</span><div class="jauge"><i style="width:${Math.round(b.pv / b.pvMax * 100)}%;background:#8fd06a"></i></div></div>
      ${b.type === 'arene' ? ficheArene(b) : ''}
      ${b.type === 'geole' && v ? `<h4>Prisonniers</h4><div class="famille">${Captifs.de(v).map(h => lienHab(h.id) + ` <span class="sous">${h.dedans === b.id ? 'à l\'intérieur' : echapper(h.act || '')}</span>`).join('<br>') || '<span class="vide">Personne</span>'}</div>` : ''}
      ${b.type === 'maison' ? `<h4>Ceux qui y vivent (${hab.length}/${capacite(b)})</h4><div class="famille">${hab.map(id => lienHab(id)).join('<br>') || '<span class="vide">Personne</span>'}</div>` : ''}`;
  }

  function ficheArene(b) {
    const ch = b.champion, l = (b.palmares || []).slice().reverse(), c = Arenes.combatDe(b), inv = [...G.habs.values()].filter(h => h.visite && h.visite.arene === b.id && h.visite.etat !== 'retour');
    return `${c ? `<div class="activite">⚔️ En ce moment : ${lienHab(c.f[0].h.id)} contre ${lienHab(c.f[1].h.id)}</div>` : ''}${ch ? `<h4>${G.habs.has(ch.id) ? 'En titre' : 'Dernier champion'}</h4><div class="d-ligne">👑 ${lienHab(ch.id, ch.nom) || echapper(ch.nom)}${G.vils.has(ch.vil) && ch.vil !== b.vil ? `, de ${lienVil(G.vils.get(ch.vil))}` : ''} <span class="sous">depuis l'an ${ch.an}${ch.def ? ` · ${accord(ch.def, 'défense')}` : ''}</span></div>` : ''}
      ${inv.length ? `<h4>Venus d'ailleurs</h4>${inv.map(h => `<div class="d-ligne">${lienHab(h.id)} <span class="sous">${echapper(h.act || '')}</span></div>`).join('')}` : ''}
      <h4>Combats${b.combats ? ` (${b.combats}${b.morts ? `, dont ${accord(b.morts, 'mortel')}` : ''})` : ''}</h4>${l.map(p => `<div class="ligne-info"><span>${p.mort ? '🕯️' : p.genre === 'visite' ? '🧭' : p.genre === 'prisonnier' ? '⛓️' : '⚔️'} ${lienHab(p.gi, p.g) || echapper(p.g)} <span class="sous">bat</span> ${lienHab(p.pi, p.p) || echapper(p.p)}</span><span class="sous">an ${p.an}</span></div>`).join('') || '<div class="vide">Le sable est encore lisse.</div>'}`;
  }

  function ficheZombie(a) {
    const q = a.qui, n = Zombies.nomDe(a), etat = { corps: 'ne bouge plus. Pour l\'instant', sort: 'sort de terre', leve: 'se relève', erre: 'erre, sans but', chasse: 'a senti quelqu\'un', maison: 'frappe à une porte' }[a.phase] || 'erre';
    if (!$('zPortrait')) $('fCorps').innerHTML = `<div class="fiche-tete"><canvas class="portrait" id="zPortrait" width="184" height="224"></canvas><div><h3>${n ? echapper(n) : 'Un mort sans nom'}</h3><div class="sous">Mort-vivant · ${(q.sexe === 'f' ? RACES[q.race].singF : RACES[q.race].sing).toLowerCase()} autrefois</div><div class="actions"><button data-a="fermer">✕</button></div></div></div><div class="activite" id="zAct"></div><div class="jauges" id="zJ"></div><div class="famille" id="zQui"></div>`;
    Persos.portrait($('zPortrait'), Persos.mortVivant(a), '#6d6a5c');
    poser($('zAct'), `${premiereMaj(etat)}.`);
    poser($('zJ'), `<span>Ce qui tient</span><div class="jauge"><i style="width:${Math.round(clamp(a.pv / a.pvMax, 0, 1) * 100)}%;background:#a9b88a"></i></div><span>Force</span><div class="jauge"><i style="width:${Math.round(clamp(a.deg / 7, 0, 1) * 100)}%;background:#e56b5a"></i></div>`);
    poser($('zQui'), q.id && G.morts.has(q.id) ? `Avant, c'était ${lienHab(q.id)}. Quand quelqu'un l'abattra, son corps rentrera au cimetière.` : 'Personne ne sait plus qui c\'était.');
  }

  function ficheAnimal(a) {
    if (!a) { fermerFiche(); return; }
    if (a.esp === 'zombie') { ficheZombie(a); return; }
    const E = ESPECES_ANI[a.esp];
    const etat = { repos: E.gibier ? 'broute tranquillement' : 'se repose', marche: 'se promène', fuite: 's\'enfuit !', chasse: 'chasse', mange: 'mange sa proie' }[a.etat] || '';
    const m = a.maitre && (G.habs.get(a.maitre) || G.morts.get(a.maitre));
    $('fCorps').innerHTML = `<h3 style="font-family:Georgia,serif;font-weight:normal;margin:0">${a.nom ? echapper(a.nom) : E.nom}${a.sexe === 'f' && a.esp !== 'poule' && !a.nom ? ' (femelle)' : ''}</h3>
      ${m ? `<div class="sous">${E.nom} ${G.habs.has(a.maitre) ? 'de' : 'qui attend'} ${lienHab(a.maitre)}</div>` : ''}
      <div class="sous">${Math.floor(ageAns(a.naissance))} an(s)</div><div class="actions"><button data-a="fermer">✕</button></div>
      <div class="activite">${a.veille ? 'veille sur une tombe' : m ? 'ne quitte pas son ami' : etat}</div>`;
  }

  // --- blasons ---
  function dessinerBlason(c, r) {
    if (!c) return;
    const x = c.getContext('2d');
    const w = c.width, h = c.height;
    x.clearRect(0, 0, w, h);
    x.save();
    x.beginPath(); x.moveTo(4, 4); x.lineTo(w - 4, 4); x.lineTo(w - 4, h * 0.55); x.quadraticCurveTo(w - 4, h * 0.85, w / 2, h - 3); x.quadraticCurveTo(4, h * 0.85, 4, h * 0.55); x.closePath();
    x.fillStyle = r.couleur; x.fill();
    x.save(); x.clip();
    x.fillStyle = r.couleur2;
    const p = r.blason.partition;
    if (p === 'pal') x.fillRect(w / 2, 0, w / 2, h);
    else if (p === 'fasce') x.fillRect(0, h / 2 - 2, w, h / 2 + 4);
    else if (p === 'chevron') { x.beginPath(); x.moveTo(0, h * 0.8); x.lineTo(w / 2, h * 0.38); x.lineTo(w, h * 0.8); x.lineTo(w, h); x.lineTo(0, h); x.fill(); }
    else if (p === 'croix') { x.fillRect(w / 2 - 6, 0, 12, h); x.fillRect(0, h * 0.4 - 6, w, 12); }
    else if (p === 'bande') { x.beginPath(); x.moveTo(0, 0); x.lineTo(16, 0); x.lineTo(w, h - 16); x.lineTo(w, h); x.lineTo(w - 16, h); x.lineTo(0, 16); x.fill(); }
    else if (p === 'ecartele') { x.fillRect(w / 2, 0, w / 2, h / 2); x.fillRect(0, h / 2, w / 2, h / 2); }
    x.restore();
    x.lineWidth = 3; x.strokeStyle = '#d8b860'; x.stroke();
    // motif
    x.fillStyle = p === 'plein' ? r.couleur2 : '#f2d26a'; x.strokeStyle = 'rgba(20,10,0,0.6)'; x.lineWidth = 1.5;
    const cx = w / 2, cy = h * 0.42, s = w * 0.22;
    x.beginPath();
    switch (r.blason.motif) {
      case 'etoile': for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); break;
      case 'lune': x.arc(cx, cy, s, 0.3, Math.PI * 2 - 0.3); x.arc(cx + s * 0.45, cy, s * 0.8, Math.PI * 2 - 0.5, 0.5, true); break;
      case 'soleil': x.arc(cx, cy, s * 0.55, 0, 7); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.moveTo(cx + Math.cos(a) * s * 0.7, cy + Math.sin(a) * s * 0.7); x.lineTo(cx + Math.cos(a + 0.2) * s, cy + Math.sin(a + 0.2) * s); x.lineTo(cx + Math.cos(a - 0.2) * s, cy + Math.sin(a - 0.2) * s); } break;
      case 'arbre': x.arc(cx, cy - s * 0.2, s * 0.7, 0, 7); x.rect(cx - s * 0.15, cy, s * 0.3, s); break;
      case 'marteau': x.rect(cx - s * 0.8, cy - s * 0.7, s * 1.6, s * 0.55); x.rect(cx - s * 0.15, cy - s * 0.2, s * 0.3, s * 1.3); break;
      case 'epee': x.rect(cx - s * 0.12, cy - s, s * 0.24, s * 1.6); x.rect(cx - s * 0.6, cy + s * 0.4, s * 1.2, s * 0.2); x.rect(cx - s * 0.15, cy + s * 0.6, s * 0.3, s * 0.5); break;
      case 'couronne': x.moveTo(cx - s, cy + s * 0.5); x.lineTo(cx - s, cy - s * 0.4); x.lineTo(cx - s * 0.5, cy + s * 0.05); x.lineTo(cx, cy - s * 0.7); x.lineTo(cx + s * 0.5, cy + s * 0.05); x.lineTo(cx + s, cy - s * 0.4); x.lineTo(cx + s, cy + s * 0.5); x.closePath(); break;
      case 'tour': x.rect(cx - s * 0.6, cy - s * 0.5, s * 1.2, s * 1.4); for (let i = 0; i < 3; i++) x.rect(cx - s * 0.6 + i * s * 0.45, cy - s * 0.85, s * 0.3, s * 0.4); break;
      case 'croc': x.moveTo(cx - s * 0.5, cy - s); x.quadraticCurveTo(cx + s * 0.8, cy - s * 0.4, cx + s * 0.2, cy + s); x.quadraticCurveTo(cx + s * 0.1, cy - s * 0.2, cx - s * 0.5, cy - s); break;
      case 'feuille': x.ellipse(cx, cy, s * 0.5, s, 0.5, 0, 7); break;
      case 'montagne': x.moveTo(cx - s, cy + s * 0.6); x.lineTo(cx - s * 0.2, cy - s * 0.8); x.lineTo(cx + s * 0.2, cy - s * 0.2); x.lineTo(cx + s * 0.5, cy - s * 0.5); x.lineTo(cx + s, cy + s * 0.6); x.closePath(); break;
      case 'vague': for (let i = 0; i <= 20; i++) { const u = i / 20; x.lineTo(cx - s + u * 2 * s, cy + Math.sin(u * Math.PI * 3) * s * 0.3 - s * 0.2); } for (let i = 20; i >= 0; i--) { const u = i / 20; x.lineTo(cx - s + u * 2 * s, cy + Math.sin(u * Math.PI * 3) * s * 0.3 + s * 0.25); } break;
      case 'flamme': x.moveTo(cx, cy - s); x.quadraticCurveTo(cx + s, cy, cx + s * 0.4, cy + s * 0.8); x.quadraticCurveTo(cx, cy + s, cx - s * 0.4, cy + s * 0.8); x.quadraticCurveTo(cx - s, cy, cx, cy - s); break;
      case 'coeur': x.moveTo(cx, cy + s * 0.8); x.bezierCurveTo(cx - s * 1.4, cy - s * 0.2, cx - s * 0.5, cy - s * 1.1, cx, cy - s * 0.4); x.bezierCurveTo(cx + s * 0.5, cy - s * 1.1, cx + s * 1.4, cy - s * 0.2, cx, cy + s * 0.8); break;
    }
    x.fill(); x.stroke();
    x.restore();
  }

  // --- fenêtres ---
  function basculerFenetre(nom) { if (fenetre === nom) fermerFenetre(); else ouvrirFenetre(nom); }
  function ouvrirFenetre(nom) {
    fenetre = nom;
    $('fenetre').classList.remove('cache'); $('fenetre').classList.toggle('large', nom === 'evolution'); $('fenCorps')._ev = $('fenCorps')._p = '';
    document.querySelectorAll('[data-fen]').forEach(b => b.classList.toggle('actif', b.dataset.fen === nom));
    const titres = { chronique: 'Chronique du monde', dirigeants: 'Qui dirige ce monde', favoris: 'Tes favoris', combattants: 'Les combattants', courbes: 'Courbes de population', prieres: 'Les prières', evolution: 'L\'évolution des villages', options: 'Options et sauvegardes' };
    $('fenTitre').textContent = titres[nom];
    ({ chronique: remplirChronique, dirigeants: () => Dirigeants.remplir($('fenCorps'), true), favoris: remplirFavoris, combattants: remplirCombattants, prieres: remplirPrieres, evolution: () => Evolution.remplir($('fenCorps')), courbes: remplirCourbes, options: remplirOptions })[nom]();
  }
  function fermerFenetre() { fenetre = null; Evolution.arreter(); $('fenetre').classList.add('cache'); document.querySelectorAll('[data-fen]').forEach(b => b.classList.remove('actif')); }

  function remplirChronique() {
    const corps = $('fenCorps');
    const filtres = [['tout', 'Tout'], ['grands', 'Grands moments'], ['naissance', 'Naissances'], ['mariage', 'Mariages'], ['mort', 'Morts'], ['fondation', 'Villages'], ['savoir', '💡 Savoirs'], ['arene', '🏟️ Arène'], ['guerre', 'Guerres et paix'], ['catastrophe', 'Catastrophes'], ['fav', '⭐ Favoris']];
    const liste = G.chronique.filter(e => {
      if (filtre === 'tout') return true;
      if (filtre === 'grands') return e.imp >= 1;
      if (filtre === 'fav') return e.qui && e.qui.some(id => G.favoris.has(id));
      if (filtre === 'guerre') return e.type === 'guerre' || e.type === 'paix';
      if (filtre === 'fondation') return e.type === 'fondation' || e.type === 'royaume';
      if (filtre === 'catastrophe') return e.type === 'catastrophe' || e.type === 'divin';
      return e.type === filtre;
    }).slice(-400).reverse();
    corps.innerHTML = `<div class="filtres">${filtres.map(([k, n]) => `<button data-f="${k}" class="${filtre === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <ul class="chronique">${liste.map((e, i) => `<li data-i="${G.chronique.indexOf(e)}" class="${e.imp >= 2 ? 'imp2' : e.imp >= 1 ? 'imp' : ''}"><span class="an">An ${e.an}<br>${SAISONS[e.s]}</span>${ICONES[e.type] || ''} ${echapper(e.texte)}</li>`).join('') || '<div class="vide">Rien encore : l\'histoire commence.</div>'}</ul>`;
    corps.querySelector('.filtres').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) { filtre = b.dataset.f; remplirChronique(); } });
    corps.querySelector('.chronique').addEventListener('click', ev => {
      const li = ev.target.closest('li'); if (!li) return;
      const e = G.chronique[+li.dataset.i];
      if (!e) return;
      if (e.x !== undefined) { Rendu.cam.x = e.x; Rendu.cam.y = e.y; Rendu.cam.suivre = 0; if (Rendu.cam.zc < 30) Rendu.cam.zc = 44; }
      const qui = (e.qui || []).find(id => G.habs.has(id) || G.morts.has(id));
      if (qui) ouvrir({ type: 'hab', id: qui }, false);
    });
  }

  function remplirFavoris() {
    const corps = $('fenCorps');
    const l = [...G.favoris].map(id => G.habs.get(id) || G.morts.get(id)).filter(Boolean);
    corps.innerHTML = l.length ? l.map(h => {
      const vivant = G.habs.has(h.id);
      const v = vivant ? villageDe(h) : null;
      return `<div class="ligne-info"><span>${lienHab(h.id)} ${vivant ? `<span class="sous">${Math.floor(age(h))} ans · ${nomMetier(h)}${v ? ' · ' + echapper(v.nom) : ''}</span>` : `<span class="sous">${echapper(h.cause || '')}</span>`}</span><span class="sous">${vivant ? echapper(h.act || '') : '†'}</span></div>`;
    }).join('') : '<div class="vide">Aucun favori. Clique sur un habitant puis sur « ☆ Favori », ou utilise le pouvoir ⭐ Favori : tu seras prévenu de ses mariages, de ses enfants et de sa mort.</div>';
  }

  const h_z = () => Zombies.liste().length > 0;
  function remplirCourbes() {
    const corps = $('fenCorps');
    corps.innerHTML = `<canvas id="courbe" width="680" height="300" style="width:100%;background:rgba(0,0,0,0.2);border-radius:10px"></canvas><div class="sous" style="margin-top:6px">Population totale (blanc) et par royaume, saison après saison. Naissances : ${G.stats.naissances} · morts : ${G.stats.morts}.${G.stats.zombies || h_z() ? ` En pointillés verts, les morts-vivants : ${G.stats.releves || 0} habitants relevés, ${G.stats.zombies || 0} zombies abattus.` : ''}</div>`;
    const c = $('courbe'), x = c.getContext('2d');
    const h = G.stats.histo;
    if (h.length < 2) { x.fillStyle = '#c9b99c'; x.font = '14px sans-serif'; x.fillText('Il faut laisser passer un peu de temps…', 20, 40); return; }
    const max = Math.max(10, ...h.map(p => Math.max(p.pop, p.z || 0)));
    const t0 = h[0].t, t1 = h[h.length - 1].t;
    const X = t => 40 + (t - t0) / Math.max(1, t1 - t0) * (c.width - 56), Y = v => c.height - 26 - v / max * (c.height - 46);
    x.strokeStyle = 'rgba(255,255,255,0.12)'; x.fillStyle = '#c9b99c'; x.font = '11px sans-serif';
    for (let k = 0; k <= 4; k++) { const v = max * k / 4; x.beginPath(); x.moveTo(40, Y(v)); x.lineTo(c.width - 10, Y(v)); x.stroke(); x.fillText(Math.round(v), 6, Y(v) + 4); }
    x.fillText('An ' + (Math.floor(t0 / AN) + 1), 40, c.height - 8); x.fillText('An ' + (Math.floor(t1 / AN) + 1), c.width - 60, c.height - 8);
    const ids = new Set(); h.forEach(p => Object.keys(p.roys || {}).forEach(k => ids.add(k)));
    for (const id of ids) {
      const r = G.roys.get(+id);
      x.strokeStyle = r ? r.couleur : 'rgba(160,160,160,0.6)'; x.lineWidth = 2; x.beginPath();
      let commence = false;
      for (const p of h) { const v = p.roys && p.roys[id]; if (v === undefined) { commence = false; continue; } if (!commence) { x.moveTo(X(p.t), Y(v)); commence = true; } else x.lineTo(X(p.t), Y(v)); }
      x.stroke();
    }
    if (h.some(p => p.z)) { x.strokeStyle = '#c4f06a'; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); h.forEach((p, i) => i ? x.lineTo(X(p.t), Y(p.z || 0)) : x.moveTo(X(p.t), Y(p.z || 0))); x.stroke(); x.setLineDash([]); }
    x.strokeStyle = '#ffffff'; x.lineWidth = 2.5; x.beginPath(); h.forEach((p, i) => i ? x.lineTo(X(p.t), Y(p.pop)) : x.moveTo(X(p.t), Y(p.pop))); x.stroke();
  }

  async function remplirOptions() {
    const corps = $('fenCorps');
    const o = Rendu.opts;
    corps.innerHTML = `<div class="opts">
      <label><input type="checkbox" data-o="son" ${Son.actif ? 'checked' : ''}> Sons</label>
      <label><input type="checkbox" data-o="musique" ${Son.musique ? 'checked' : ''}> Musique douce</label>
      <label><input type="checkbox" data-o="noms" ${o.noms ? 'checked' : ''}> Noms des habitants quand on zoome</label>
      <label><input type="checkbox" data-o="bulles" ${o.bulles ? 'checked' : ''}> Petites bulles vues de loin</label>
      <label><input type="checkbox" data-v="paroles" ${Vie.reg.paroles ? 'checked' : ''}> Paroles et pensées écrites (de près)</label>
      <label><input type="checkbox" data-v="interieurs" ${Vie.reg.interieurs ? 'checked' : ''}> Ouvrir les maisons quand on s'approche</label>
      <label><input type="checkbox" data-o="frontieres" ${o.frontieres ? 'checked' : ''}> Frontières des royaumes</label>
      <h4>Sauvegardes</h4>
      <div class="rangee"><button class="btn" data-b="sauver">💾 Sauvegarder maintenant</button><button class="btn" data-b="exporter">📤 Exporter dans un fichier</button><button class="btn" data-b="importer">📥 Ouvrir un fichier</button></div>
      <div class="sous">Le monde est aussi sauvegardé tout seul toutes les deux minutes, dans ce navigateur.</div>
      <div class="sauvegardes" id="listeSauv"></div>
      <h4>Monde</h4>
      <label><input type="checkbox" id="optVoyageurs" ${G.regles && G.regles.voyageurs === false ? '' : 'checked'}> Des voyageurs viennent d'eux-mêmes s'installer dans les villages</label>
      <div class="rangee"><button class="btn danger" data-b="nouveau">🌍 Nouveau monde</button></div>
      <div class="sous">Graine de ce monde : ${G.graine}</div></div>`;
    corps.querySelectorAll('[data-o]').forEach(i => i.addEventListener('change', () => {
      const k = i.dataset.o;
      if (k === 'son') { if (Son.actif !== i.checked) Son.basculer(); }
      else if (k === 'musique') { if (Son.musique !== i.checked) Son.basculerMusique(); }
      else o[k] = i.checked;
      Jeu.memoriserOptions();
    }));
    $('optVoyageurs').addEventListener('change', e => { G.regles = Object.assign({}, G.regles, { voyageurs: e.target.checked }); });
    corps.querySelectorAll('[data-v]').forEach(i => i.addEventListener('change', () => { Vie.reg[i.dataset.v] = i.checked; Jeu.memoriserOptions(); }));
    corps.querySelectorAll('[data-b]').forEach(b => b.addEventListener('click', async () => {
      const a = b.dataset.b;
      if (a === 'sauver') { const nom = 'monde-' + G.graine + '-an' + annee(); await Sauvegarde.enregistrer(nom); await Sauvegarde.enregistrer('auto'); message('Monde sauvegardé.'); remplirOptions(); }
      if (a === 'exporter') Sauvegarde.exporter();
      if (a === 'importer') $('fichierImport').click();
      if (a === 'nouveau') { fermerFenetre(); Jeu.versAccueil(); }
    }));
    try {
      const l = await Sauvegarde.liste();
      $('listeSauv').innerHTML = l.map(s => `<div><span>${s.nom === 'auto' ? '⏱️ Sauvegarde automatique' : '💾 ' + echapper(s.nom)} · An ${s.an} · ${s.pop} hab. · ${new Date(s.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span><span><button class="btn" data-ch="${echapper(s.nom)}">Ouvrir</button>${s.nom !== 'auto' ? ` <button class="btn" data-su="${echapper(s.nom)}">✕</button>` : ''}</span></div>`).join('');
      $('listeSauv').querySelectorAll('[data-ch]').forEach(b => b.addEventListener('click', async () => { await Jeu.chargerMonde(b.dataset.ch); fermerFenetre(); }));
      $('listeSauv').querySelectorAll('[data-su]').forEach(b => b.addEventListener('click', async () => { if (confirm('Effacer cette sauvegarde ?')) { await Sauvegarde.supprimer(b.dataset.su); remplirOptions(); } }));
    } catch (e) { }
  }

  return { init, annonceArene, relacherPouvoir, retour, parlerA, parlerFiche, nouvellePriere, flaner, legende, exaucer, basculerFenetre, annoncer, message, infobulle, maj, ouvrir, fermerFiche, fermerFenetre, montrerJeu, choisirPouvoir, get fiche() { return fiche; }, get fenetre() { return fenetre; }, dessinerBlason, echapper };
})();
