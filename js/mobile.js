'use strict';
// ===== Ici-Bas · téléphone et tablette : le doigt, la barre du haut, les feuilles qui montent du bas =====
// Ce fichier ne fait RIEN sur un ordinateur : tout dépend de la classe « mobile » posée sur <html> par index.html
// (écran tactile, ou « ?mobile » dans l'adresse pour essayer). L'habillage est dans mobile.css, avec la même règle.
// Les gestes sont traduits en gestes de souris pour jeu.js, qui n'a pas besoin de savoir qu'un téléphone existe.

const Mobile = (() => {
  const html = document.documentElement;
  if (!html.classList.contains('mobile')) return { actif: false };
  const $ = id => document.getElementById(id);
  const ecran = $('ecran'), cam = Rendu.cam;
  const el = (nom, classe, contenu) => { const e = document.createElement(nom); if (classe) e.className = classe; if (contenu) e.innerHTML = contenu; return e; };

  Rendu.sobre = true; // rendu.js peint alors les arbres, les ombres et les maisons lointaines sur un calque

  // --- au plus 60 images par seconde ; 30 quand on regarde sans toucher (la batterie et la chaleur comptent aussi) ---
  const image0 = window.requestAnimationFrame.bind(window); let tImage = 0, tActif = 0;
  const calme = () => performance.now() - tActif > 1600 && Math.abs(cam.zc - cam.z) < 0.05;
  window.requestAnimationFrame = f => image0(function g(t) { if (t !== tImage && t - tImage < (calme() ? 26 : 11)) image0(g); else { tImage = t; f(t); } });

  // --- la finesse du dessin s'adapte au téléphone ---
  // rendu.js lit devicePixelRatio : on lui donne une valeur plus douce si les images peinent à suivre.
  const natif = window.devicePixelRatio || 1;
  let finesse = Math.min(2, natif);
  try { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => finesse }); } catch (e) { }
  // Si l'adoucir n'accélère rien (c'est alors le processeur qui peine), on rend au téléphone sa belle image.
  let nImg = 0, sImg = 0, attenteMesure = 4, avant = 0, regle = false;
  const affiner = f => { finesse = f; attenteMesure = 2; setTimeout(() => window.dispatchEvent(new Event('resize')), 0); };
  function mesurer(dt) {
    if (regle || !Jeu.enJeu || document.hidden || Jeu.vitesse > 3 || dt > 0.25) return;
    if (!calme()) { nImg = sImg = 0; return; }
    if (attenteMesure > 0) { attenteMesure -= dt; return; }
    nImg++; sImg += dt;
    if (nImg < 90) return;
    const moy = sImg / nImg; nImg = sImg = 0;
    if (avant && moy > avant * 0.88) { regle = true; affiner(Math.min(2, natif, finesse + 0.5)); return; }
    if (moy > 0.044 && finesse > 1) { avant = moy; affiner(Math.max(1, finesse - 0.5)); } else avant = 0;
  }

  // --- le monde de démonstration de l'accueil ne doit pas faire attendre ---
  const simuler = pasSimulation; let tDemo = 0;
  pasSimulation = function () { // eslint-disable-line no-global-assign
    if (tDemo < 0) return simuler();
    const t = performance.now(); if (tDemo && t - tDemo > 1200) return; // plus d'une seconde de calcul : on s'arrête là
    if (!tDemo) tDemo = t;
    simuler();
  };
  const finDemo = () => { tDemo = -1; pasSimulation = simuler; }; // eslint-disable-line no-global-assign

  // --- les textes parlent de doigt, pas de souris ---
  const doigt = s => String(s)
    .replace('Approche-toi (molette)', 'Approche-toi (écarte deux doigts)')
    .replace('Compose quelqu\'un à droite, puis clique sur', 'Compose quelqu\'un, puis touche')
    .replace(/([Cc])lique sur /g, (m, c) => c === 'C' ? 'Touche ' : 'touche ')
    .replace('maintiens le bouton', 'garde le doigt posé').replace('d\'un clic', 'd\'un toucher');
  for (const p of POUVOIRS) p.desc = doigt(p.desc);
  const message0 = Interface.message; Interface.message = (t, d) => message0(doigt(t), d);
  new MutationObserver(() => {
    const m = document.createTreeWalker($('fenCorps'), NodeFilter.SHOW_TEXT); let n;
    while ((n = m.nextNode())) if (/lique sur |d'un clic/.test(n.data)) n.data = doigt(n.data);
  }).observe($('fenCorps'), { childList: true, subtree: true });
  document.querySelector('.astuce').textContent = 'Un doigt : se déplacer · Deux doigts : zoomer · Toucher quelqu\'un : lire sa vie et lui parler · Garder le doigt posé : savoir ce que c\'est';

  // --- la barre du haut : la date, la pause, la vitesse, le menu ---
  const haut = $('haut'), titre = haut.querySelector('.titre'), vites = $('vitesses'), menu = haut.querySelector('.boutons');
  const ligne2 = el('span', 'm-ligne2'); ligne2.append($('heure'), $('compteurs')); titre.append(ligne2);
  const cmd = el('div', 'bloc m-cmd', '<button id="mPause" aria-label="Pause">⏸</button><button id="mVit" aria-label="Vitesse">×1</button><button id="mMenu" aria-label="Menu">☰<b class="cache"></b></button>');
  titre.after(cmd);
  menu.querySelector('[data-fen=options]').append(el('span', '', 'Options'));
  const bCarte = el('button', '', '🗺️<span>Carte</span>'), bPlein = el('button', '', '⛶<span>Plein écran</span>');
  menu.append(bCarte); if (document.fullscreenEnabled) menu.append(bPlein);
  const ouvrirMenu = oui => { menu.classList.toggle('ouvert', oui); if (oui) vites.classList.remove('ouvert'); };
  const ouvrirVit = oui => { vites.classList.toggle('ouvert', oui); if (oui) menu.classList.remove('ouvert'); };
  $('mPause').addEventListener('click', () => { Jeu.regler(0); maj(); });
  $('mVit').addEventListener('click', () => ouvrirVit(!vites.classList.contains('ouvert')));
  $('mMenu').addEventListener('click', () => ouvrirMenu(!menu.classList.contains('ouvert')));
  menu.addEventListener('click', e => { if (e.target.closest('button')) ouvrirMenu(false); });
  vites.addEventListener('click', e => { if (e.target.closest('button')) { ouvrirVit(false); maj(); } });
  bCarte.addEventListener('click', () => { html.classList.toggle('m-sans-carte'); garder(); });
  bPlein.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else html.requestFullscreen({ navigationUI: 'hide' }).catch(() => { }); });
  titre.addEventListener('click', e => { // le détail des compteurs
    const l = [...$('compteurs').querySelectorAll('span[title]')].map(s => `${s.textContent.trim().replace(/\s+/, ' ')} <small>${s.title.toLowerCase()}</small>`);
    if (l.length) { bulleTitre(l.join('<br>'), e.clientX, 52); }
  });
  // toucher ailleurs referme les petits menus
  window.addEventListener('pointerdown', e => {
    dernierDoigt = tActif = performance.now();
    if (!e.target.closest) return;
    if (menu.classList.contains('ouvert') && !e.target.closest('.boutons,#mMenu')) ouvrirMenu(false);
    if (vites.classList.contains('ouvert') && !e.target.closest('#vitesses,#mVit')) ouvrirVit(false);
    if (!e.target.closest('[title]')) cacherBulle();
  }, true);

  // un choix d'affichage gardé d'une visite à l'autre (jamais le même nom que les options de l'ordinateur)
  const CLE = 'ici-bas.mobile.v1';
  function garder() { try { localStorage.setItem(CLE, JSON.stringify({ carte: !html.classList.contains('m-sans-carte') })); } catch (e) { } }
  try { if (JSON.parse(localStorage.getItem(CLE) || '{}').carte === false) html.classList.add('m-sans-carte'); } catch (e) { }

  // --- la barre du bas : un tiroir de pouvoirs qui s'ouvre et se referme ---
  let onglet = '';
  const tiroir = oui => { html.classList.toggle('m-tiroir', oui); if (!oui) onglet = ''; };
  $('onglets').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (onglet === b.dataset.cat) tiroir(false); else { onglet = b.dataset.cat; tiroir(true); $('pouvoirs').scrollLeft = 0; } maj(); });
  $('pouvoirs').addEventListener('click', () => { tiroir(false); $('message').classList.add('cache'); maj(); });
  $('message').addEventListener('click', () => $('message').classList.add('cache')); // sur un petit écran, un message gêne vite : on le touche, il s'en va
  const nomP = el('b', 'm-nom'), lacher = el('button', 'm-lacher', '✕'); lacher.setAttribute('aria-label', 'Relâcher le pouvoir');
  $('pinceau').prepend(nomP); $('pinceau').append(lacher);
  nomP.addEventListener('click', () => { const p = Pouvoirs.def(Pouvoirs.actif); onglet = p.cat; tiroir(!html.classList.contains('m-tiroir')); maj(); });
  lacher.addEventListener('click', () => { Interface.relacherPouvoir(); tiroir(false); maj(); });

  // --- les feuilles : la fiche et le créateur montent du bas, une poignée les agrandit ou les range ---
  function feuille(id, fermer) {
    const z = $(id), poignee = el('div', 'm-poignee', '<i></i>'); z.dataset.taille = 'moyenne';
    const poser = () => { if (z.firstChild !== poignee) z.prepend(poignee); }; poser();
    new MutationObserver(poser).observe(z, { childList: true });
    let y0 = 0, h0 = 0, t0 = 0, bouge = false, prise = false;
    poignee.addEventListener('pointerdown', e => { prise = true; bouge = false; y0 = e.clientY; h0 = z.offsetHeight; t0 = performance.now(); poignee.setPointerCapture(e.pointerId); });
    poignee.addEventListener('pointermove', e => { if (!prise) return; const d = y0 - e.clientY; if (Math.abs(d) > 6) bouge = true; if (bouge) { z.style.maxHeight = z.style.height = clamp(h0 + d, 40, innerHeight - 60) + 'px'; } });
    const fin = e => {
      if (!prise) return; prise = false; const d = y0 - e.clientY, vite = d / Math.max(30, performance.now() - t0), h = h0 + d, grand = z.dataset.taille;
      z.style.maxHeight = z.style.height = '';
      if (!bouge) z.dataset.taille = grand === 'moyenne' ? 'grande' : 'moyenne';
      else if (vite > 0.5 || h > innerHeight * 0.62) z.dataset.taille = 'grande';
      else if (vite < -0.5 || h < innerHeight * 0.26) { if (grand === 'grande' && h > innerHeight * 0.26) z.dataset.taille = 'moyenne'; else if (fermer) fermer(); else z.dataset.taille = 'petite'; }
      else z.dataset.taille = 'moyenne';
      setTimeout(maj, 0);
    };
    poignee.addEventListener('pointerup', fin); poignee.addEventListener('pointercancel', fin);
    return z;
  }
  const fiche = feuille('fiche', () => Interface.fermerFiche()), createur = feuille('createur', null);

  // la partie de la carte qu'on voit vraiment
  function zoneVue() {
    const l = innerWidth, h = innerHeight, y0 = haut.getBoundingClientRect().bottom + 6, f = [fiche, createur].find(z => !z.classList.contains('cache'));
    if (!f) return { x0: 0, x1: l, y0, y1: h - $('bas').offsetHeight };
    const r = f.getBoundingClientRect();
    return r.width < l * 0.8 ? { x0: 0, x1: r.left, y0, y1: h } : { x0: 0, x1: l, y0, y1: r.top };
  }
  function ou(f) {
    const m = { hab: G.habs, ani: G.anis, vil: G.vils, bat: G.bats }[f.type];
    let o = m && m.get(f.id); if (f.type === 'roy') { const r = G.roys.get(f.id); o = r && G.vils.get(r.capitale); }
    return o ? { x: o.x + (o.w ? o.w / 2 : 0), y: o.y + (o.h && o.w ? o.h / 2 : 0) } : null;
  }
  let trajet = null; // la caméra glisse pour que la personne choisie ne reste pas sous sa fiche
  function recentrer(f) {
    if (cam.suivre || Vie.flane.actif) return;
    const p = ou(f); if (!p) return;
    const z = cam.zc, v = zoneVue(), sx = (p.x - cam.x) * z + innerWidth / 2, sy = (p.y - cam.y) * z + innerHeight / 2;
    if (sx > v.x0 + 30 && sx < v.x1 - 30 && sy > v.y0 + 40 && sy < v.y1 - 16) return;
    trajet = { x: p.x - ((v.x0 + v.x1) / 2 - innerWidth / 2) / z, y: p.y - (v.y0 + (v.y1 - v.y0) * 0.6 - innerHeight / 2) / z, t: 0 };
  }

  // --- écrire à quelqu'un : la fiche se pose au-dessus du clavier ---
  const vv = window.visualViewport;
  function clavier() {
    const k = vv && vv.scale < 1.05 ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0;
    html.style.setProperty('--m-clavier', (html.classList.contains('m-saisie') && k > 80 ? Math.round(k) : 0) + 'px');
  }
  if (vv) { vv.addEventListener('resize', clavier); vv.addEventListener('scroll', clavier); }
  document.addEventListener('focusin', e => { if (e.target.closest('#fiche') && e.target.tagName === 'INPUT') { html.classList.add('m-saisie'); clavier(); } });
  document.addEventListener('focusout', () => { html.classList.remove('m-saisie'); clavier(); window.scrollTo(0, 0); });

  // --- les bulles d'explication : garder le doigt posé sur la carte, ou toucher un mot expliqué ---
  const bulle_ = $('infobulle'); let tBulle = 0;
  function montrerBulle(x, y, duree) {
    bulle_.classList.add('m-vue'); const w = bulle_.offsetWidth, h = bulle_.offsetHeight;
    bulle_.style.left = clamp(x - w / 2, 6, innerWidth - w - 6) + 'px'; bulle_.style.top = (y - h - 34 > 50 ? y - h - 34 : Math.min(y + 30, innerHeight - h - 6)) + 'px';
    clearTimeout(tBulle); if (duree) tBulle = setTimeout(cacherBulle, duree);
  }
  function cacherBulle() { clearTimeout(tBulle); bulle_.classList.remove('m-vue'); }
  function bulleTitre(h, x, y) { Interface.infobulle(h, x, y); montrerBulle(x, y, 4500); }
  document.addEventListener('click', e => {
    const t = e.target.closest('#fiche [title],#fenetre [title],#createur [title]'); if (!t || t.closest('button,[data-lien]') || t.contains(e.target.closest('[data-lien]'))) return;
    const r = t.getBoundingClientRect(); bulleTitre(Interface.echapper(t.title), r.left + r.width / 2, r.top + 20);
  });
  document.addEventListener('click', () => setTimeout(maj, 0));

  // --- les doigts sur la carte ---
  // Un doigt : on se déplace, ou on touche. Avec un pouvoir qu'on étale (terre, forêt, pluie…), le doigt peint.
  // Deux doigts : zoom et déplacement, toujours, sans jamais déclencher le pouvoir tenu.
  ecran.setPointerCapture = () => { }; // un doigt garde sa cible tout seul, et nos gestes traduits n'ont pas de vrai pointeur
  const doigts = new Map(); let g = null, elan = null, dernierToucher = null, dernierDoigt = 0;
  const envoyer = (type, x, y) => ecran.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, pointerType: 'mouse', cancelable: true }));
  // les pouvoirs qui ont un pinceau s'étalent sous le doigt ; les autres (foudre, météore, moutons…) partent d'un seul toucher, et glisser déplace la carte
  const etale = p => !!p && !!p.pinceau && p.id !== 'benir';
  const peint = () => etale(Pouvoirs.def(Pouvoirs.actif));

  // un doigt est moins précis qu'une souris : on cherche quelqu'un tout près du point touché
  const sous0 = Rendu.trouverSous; let large = false;
  Rendu.trouverSous = (x, y) => {
    const c = sous0(x, y); if (!large || (c && (c.type === 'hab' || c.type === 'ani'))) return c;
    for (const r of c ? [9] : [9, 18, 26]) { let ani = null; for (let k = 0; k < 8; k++) { const q = sous0(x + Math.cos(k * Math.PI / 4) * r, y + Math.sin(k * Math.PI / 4) * r); if (q && q.type === 'hab') return q; if (q && q.type === 'ani') ani = q; } if (ani) return ani; }
    return c;
  };
  const viser = f => { large = true; try { return f(); } finally { large = false; } };
  const quitter = () => { if (!g || g.mode !== 'peindre') envoyer('pointerleave', -99, -99); };

  function toucher(x, y) {
    if (peint()) { envoyer('pointerdown', x, y); setTimeout(() => { envoyer('pointerup', x, y); quitter(); }, 150); return; }
    const t = performance.now(), d = dernierToucher, obs = Pouvoirs.actif === 'inspecter';
    if (obs && d && t - d.t < 320 && Math.hypot(x - d.x, y - d.y) < 34 && !viser(() => Rendu.trouverSous(x, y))) { // deux petits coups : on s'approche
      const [wx, wy] = Rendu.versMonde(x, y); cam.ancre = cam.suivre ? null : { sx: x, sy: y, wx, wy }; cam.zc = clamp(cam.zc * 1.8, 4, 140); dernierToucher = null; return;
    }
    dernierToucher = { x, y, t };
    viser(() => { envoyer('pointerdown', x, y); envoyer('pointerup', x, y); }); quitter(); maj();
  }
  function commencer(mode) { g.mode = mode; clearTimeout(g.min); envoyer('pointerdown', g.x0, g.y0); }
  function poseLongue() {
    if (!g || g.mode !== 'attente') return;
    if (peint()) { commencer('peindre'); return; }
    if (Pouvoirs.actif === 'main' && prendre()) return;
    g.mode = 'info'; if (navigator.vibrate) navigator.vibrate(12);
    viser(() => { for (let k = 0; k < 3; k++) envoyer('pointermove', g.x0, g.y0); }); // jeu.js écrit lui-même la bulle
    if (!bulle_.classList.contains('cache')) montrerBulle(g.x0, g.y0, 0);
  }
  function prendre() { const c = viser(() => Rendu.trouverSous(g.x0, g.y0)); if (!c || (c.type !== 'hab' && c.type !== 'ani')) return false; viser(() => commencer('tenir')); return true; }
  const HAUT_DOIGT = 38; // on tient la personne un peu au-dessus du doigt, pour la voir

  function pincer() {
    const [a, b] = [...doigts.values()], x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, d = Math.max(24, Math.hypot(a.x - b.x, a.y - b.y));
    if (g.mode !== 'pincer') { const [wx, wy] = Rendu.versMonde(x, y); g = { mode: 'pincer', d, z: cam.z, x, y, wx, wy }; cam.ancre = null; return; }
    if (cam.suivre && Math.hypot(x - g.x, y - g.y) > 40) { cam.suivre = 0; const [wx, wy] = Rendu.versMonde(x, y); Object.assign(g, { wx, wy, d, z: cam.z }); }
    const zMin = Math.max(innerWidth / (M.W + 8), innerHeight / (M.H + 8)); // le même seuil que la caméra de rendu.js
    cam.z = cam.zc = clamp(g.z * d / g.d, zMin, 140);
    if (!cam.suivre) { cam.x = g.wx - (x - innerWidth / 2) / cam.z; cam.y = g.wy - (y - innerHeight / 2) / cam.z; }
  }

  function bas(e) {
    if (!Jeu.enJeu) return;
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    cacherBulle(); elan = trajet = null;
    if (Vie.flane.actif) { Interface.flaner(false); g = { mode: 'rien' }; doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); return; }
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (doigts.size === 1) { g = { mode: 'attente', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, vx: 0, vy: 0, t: performance.now() }; g.min = setTimeout(poseLongue, peint() || Pouvoirs.actif === 'main' ? 170 : 430); }
    else if (doigts.size === 2 && g && g.mode !== 'rien') { clearTimeout(g.min); if (g.mode === 'peindre' || g.mode === 'tenir') { envoyer('pointerup', g.x, g.y); g.mode = ''; quitter(); } pincer(); }
  }
  function bouge(e) {
    const p = doigts.get(e.pointerId); if (!p || !g) return; tActif = performance.now();
    p.x = e.clientX; p.y = e.clientY;
    if (g.mode === 'pincer') { if (doigts.size >= 2) pincer(); return; }
    if (doigts.size > 1) return;
    const x = e.clientX, y = e.clientY;
    if (g.mode === 'attente' && Math.hypot(x - g.x0, y - g.y0) > 9) {
      clearTimeout(g.min);
      if (peint()) commencer('peindre'); else if (!(Pouvoirs.actif === 'main' && prendre())) { g.mode = 'glisser'; g.x = x; g.y = y; cam.ancre = null; cam.suivre = 0; }
    }
    if (g.mode === 'glisser') {
      const t = performance.now(), dt = Math.max(8, t - g.t), dx = x - g.x, dy = y - g.y; cam.x -= dx / cam.z; cam.y -= dy / cam.z;
      g.vx = g.vx * 0.6 + dx / dt * 0.4; g.vy = g.vy * 0.6 + dy / dt * 0.4; g.t = t;
    } else if (g.mode === 'peindre') envoyer('pointermove', x, y);
    else if (g.mode === 'tenir') envoyer('pointermove', x, y - HAUT_DOIGT);
    g.x = x; g.y = y;
  }
  function leve(e, annule) {
    if (!doigts.delete(e.pointerId) || !g) return;
    clearTimeout(g.min);
    if (g.mode === 'pincer') { if (doigts.size === 1) { const p = [...doigts.values()][0]; g = { mode: 'glisser', x: p.x, y: p.y, vx: 0, vy: 0, t: performance.now() }; } else if (!doigts.size) g = null; return; }
    if (doigts.size) return;
    const m = g; g = null;
    if (m.mode === 'attente') { if (!annule) toucher(m.x0, m.y0); }
    else if (m.mode === 'glisser') { if (performance.now() - m.t < 90 && Math.hypot(m.vx, m.vy) > 0.15) elan = { vx: m.vx, vy: m.vy }; }
    else if (m.mode === 'peindre') { envoyer('pointerup', m.x, m.y); quitter(); }
    else if (m.mode === 'tenir') { envoyer('pointerup', m.x, m.y - HAUT_DOIGT); quitter(); }
    else if (m.mode === 'info') { quitter(); montrerBulleEncore(); }
  }
  function montrerBulleEncore() { if (bulle_.innerHTML) { bulle_.classList.remove('cache'); clearTimeout(tBulle); tBulle = setTimeout(() => { cacherBulle(); Interface.infobulle(null); }, 1800); } }
  const vraiDoigt = f => e => { if (e.pointerType === 'mouse') return; e.stopImmediatePropagation(); e.preventDefault(); if (f) f(e); };
  ecran.addEventListener('pointerdown', vraiDoigt(bas), true);
  ecran.addEventListener('pointermove', vraiDoigt(bouge), true);
  ecran.addEventListener('pointerup', vraiDoigt(e => leve(e)), true);
  ecran.addEventListener('pointercancel', vraiDoigt(e => leve(e, true)), true);
  ecran.addEventListener('pointerleave', vraiDoigt(), true);
  // pas de « clic fantôme » : sans cela, le navigateur clique aussi sur l'annonce qui vient d'apparaître sous le doigt
  for (const t of ['touchstart', 'touchend']) ecran.addEventListener(t, e => e.preventDefault(), { passive: false });
  // rien du navigateur par-dessus le jeu : ni loupe, ni menu, ni zoom de la page
  window.addEventListener('contextmenu', e => { if (e.target.tagName === 'INPUT') return; e.preventDefault(); e.stopPropagation(); }, true);
  document.addEventListener('gesturestart', e => e.preventDefault());

  // une arène est plus large qu'un téléphone tenu debout, et plus haute qu'un téléphone couché
  $('annonces').addEventListener('click', e => { if (e.target.closest('.arene-a')) cam.zc = Math.min(cam.zc, innerWidth / 5.9, innerHeight / 7.2); });

  // --- le bouton « retour » d'Android referme ce qui est ouvert au lieu de quitter le monde ---
  let garde = false, avertiQuitter = 0;
  const poserGarde = () => { if (garde || !Jeu.enJeu) return; try { history.pushState({ icibas: 1 }, ''); garde = true; } catch (e) { } };
  function fermerDessus() {
    if (menu.classList.contains('ouvert') || vites.classList.contains('ouvert')) { ouvrirMenu(false); ouvrirVit(false); return true; }
    if (Interface.fenetre) { Interface.fermerFenetre(); return true; }
    if (Interface.fiche) { Interface.fermerFiche(); return true; }
    if (Vie.flane.actif) { Interface.flaner(false); return true; }
    if (html.classList.contains('m-tiroir')) { tiroir(false); return true; }
    return Interface.relacherPouvoir();
  }
  window.addEventListener('popstate', () => {
    garde = false; if (!Jeu.enJeu) return;
    if (fermerDessus()) { maj(); return; } // la garde se repose au prochain toucher
    Interface.message('Encore une fois « retour » pour quitter. Ton monde est gardé.', 3000); avertiQuitter = performance.now();
  });
  window.addEventListener('pointerup', () => { if (performance.now() - avertiQuitter > 600) poserGarde(); }, true);

  // --- l'écran reste allumé tant qu'on regarde (cinq minutes sans toucher, et on le laisse dormir) ---
  let veille = null, demande = false;
  function majVeille() {
    const oui = Jeu.enJeu && Jeu.vitesse > 0 && !document.hidden && performance.now() - dernierDoigt < 300000;
    if (oui && !veille && !demande && navigator.wakeLock) { demande = true; navigator.wakeLock.request('screen').then(v => { veille = v; v.addEventListener('release', () => { veille = null; }); }).catch(() => { }).finally(() => { setTimeout(() => { demande = false; }, 5000); }); }
    else if (!oui && veille) { veille.release().catch(() => { }); veille = null; }
  }

  // --- entrer dans le monde ---
  const montrer0 = Interface.montrerJeu;
  Interface.montrerJeu = oui => {
    finDemo(); montrer0(oui); tiroir(false); ouvrirMenu(false); ouvrirVit(false); html.classList.toggle('m-jeu', oui); attenteMesure = 4;
    if (oui && navigator.storage && navigator.storage.persist && !/Firefox/.test(navigator.userAgent)) navigator.storage.persist().catch(() => { }); // que le navigateur ne jette pas les mondes
    setTimeout(maj, 0);
  };

  // --- tenir l'affichage à jour ---
  let cleFiche = '', creait = false, tVeille = 0, basH = 0;
  const NOM_V = { 0.5: '×½', 1: '×1', 3: '×3', 10: '×10', 30: '×30' }; let derniereV = '×1';
  const ecrire = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  function maj() {
    if (typeof Jeu === 'undefined' || !G) return;
    if (NOM_V[Jeu.vitesse]) derniereV = NOM_V[Jeu.vitesse];
    ecrire($('mPause'), Jeu.vitesse ? '⏸' : '▶'); $('mPause').classList.toggle('actif', !Jeu.vitesse); ecrire($('mVit'), derniereV);
    const n = $('nbPrieres'), pt = $('mMenu').querySelector('b'); pt.classList.toggle('cache', n.classList.contains('cache')); ecrire(pt, n.textContent);
    const f = Interface.fiche, cle = f ? f.type + ':' + f.id : '', cr = !createur.classList.contains('cache');
    if (cle !== cleFiche) { if (!cleFiche) fiche.dataset.taille = 'moyenne'; if (cle) { fiche.scrollTop = 0; tiroir(false); } cleFiche = cle; html.classList.toggle('m-fiche', !!cle); if (f) recentrer(f); }
    if (cr !== creait) { creait = cr; createur.dataset.taille = 'moyenne'; html.classList.toggle('m-creer', cr); }
    html.classList.toggle('m-fen', !!Interface.fenetre);
    const p = Pouvoirs.def(Pouvoirs.actif); html.classList.toggle('m-pouvoir', !!p && p.id !== 'inspecter'); if (p) ecrire(nomP, p.ic + ' ' + (p.id === 'personnage' ? 'Touche la terre pour le poser' : p.nom));
    const h = $('bas').offsetHeight; if (h !== basH) { basH = h; html.style.setProperty('--m-bas', h + 'px'); }
    if (performance.now() - tVeille > 2000) { tVeille = performance.now(); majVeille(); }
  }
  setInterval(maj, 150);

  // l'élan après un glisser, le petit trajet vers la personne choisie, et les bords quand on porte quelqu'un
  let t1 = performance.now();
  requestAnimationFrame(function image(t) {
    requestAnimationFrame(image);
    const dt = Math.min(0.5, (t - t1) / 1000); t1 = t; if (typeof Jeu === 'undefined') return;
    mesurer(dt);
    if (!Jeu.enJeu) return;
    if (elan || trajet) tActif = performance.now();
    if (elan) { cam.x -= elan.vx * dt * 1000 / cam.z; cam.y -= elan.vy * dt * 1000 / cam.z; const k = Math.exp(-dt * 5.5); elan.vx *= k; elan.vy *= k; if (Math.hypot(elan.vx, elan.vy) < 0.02) elan = null; }
    if (trajet) { const k = Math.min(1, dt * 9); cam.x += (trajet.x - cam.x) * k; cam.y += (trajet.y - cam.y) * k; trajet.t += dt; if (trajet.t > 0.7 || cam.suivre) trajet = null; }
    if (g && g.mode === 'tenir') {
      const v = zoneVue(), b = 46, dx = g.x < b ? g.x - b : g.x > innerWidth - b ? g.x - innerWidth + b : 0, dy = g.y < v.y0 + b ? g.y - v.y0 - b : g.y > v.y1 - b ? g.y - v.y1 + b : 0;
      if (dx || dy) { cam.x += dx * dt * 7 / cam.z; cam.y += dy * dt * 7 / cam.z; envoyer('pointermove', g.x, g.y - HAUT_DOIGT); }
    }
  });

  return { actif: true, maj, get finesse() { return finesse; }, get geste() { return g && g.mode; } };
})();
