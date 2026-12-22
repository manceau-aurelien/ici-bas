'use strict';
// ===== Ici-Bas · ce qu'on voit de leur vie : bulles de paroles et de pensées, intérieur des maisons, flânerie =====
// Uniquement de l'affichage : rien ici ne change le monde (sauf les petits signes qu'ils font au curseur).

const Vie = (() => {
  const TRAIT = '#2a1e18';
  const POLICE = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  const bulles = [];          // { id, txt, ton, t, d, l, force }
  let ctx = null, tPensee = 2, tSoliloque = 3, theatre = null, tTheatre = 1;
  const ouvertes = new Map(); // maison → ouverture (0 à 1)
  const reg = { interieurs: true, paroles: true };

  // ---------- ce que la simulation demande ----------
  function brancher(contexte) {
    ctx = contexte;
    Effets.vu = (x, y) => reg.paroles && Rendu.cam.z >= 30 && Effets._v <= 3 && !Effets._cache && Rendu.visible(x, y, -0.4);
    Effets.parler = parler;
    Effets.rayon = (x, y) => { rayons.push({ x, y, t: 0, d: 2.6 }); };
  }
  const rayons = [];
  function vitesse(v) { Effets._v = v; Effets.tempo = v >= 3 ? 1.9 : 1; }
  function parler(h, txt, ton, d) {
    txt = txt.replace(/ ([?!:;»…])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); // pas de « ? » tout seul au début d'une ligne
    // du temps réel : on doit pouvoir lire, quelle que soit la vitesse du jeu
    const duree = clamp(Math.max(d / Math.max(1, Math.min(3, Effets._v || 1)), 1.2 + txt.length * 0.045), 1.6, 6);
    const k = bulles.findIndex(b => b.id === h.id);
    if (k >= 0) bulles.splice(k, 1);
    const force = Rendu.choisi === h.id || Rendu.cam.suivre === h.id;
    if (!force && bulles.length >= 9) { // trop de monde parle : on garde ce qui est près du centre
      let loin = -1, m = dist2(h.x, h.y, Rendu.cam.x, Rendu.cam.y);
      bulles.forEach((b, i) => { const u = G.habs.get(b.id); const e = u ? dist2(u.x, u.y, Rendu.cam.x, Rendu.cam.y) : 1e9; if (!b.force && e > m) { m = e; loin = i; } });
      if (loin < 0) return;
      bulles.splice(loin, 1);
    }
    bulles.push({ id: h.id, txt, ton, t: 0, d: duree, l: null, force });
  }

  // ---------- les bulles ----------
  function couperTexte(txt, larg) {
    const mots = txt.split(' '), l = []; let c = '';
    for (const m of mots) { const e = c ? c + ' ' + m : m; if (c && ctx.measureText(e).width > larg) { l.push(c); c = m; } else c = e; }
    if (c) l.push(c);
    return l;
  }
  const places = [];
  function dessinerBulles(z, dt) {
    for (let k = bulles.length - 1; k >= 0; k--) { const b = bulles[k]; b.t += dt; if (b.t > b.d || !G.habs.has(b.id)) bulles.splice(k, 1); }
    if (z < 24) return;
    places.length = 0;
    const T = clamp(z * 0.2, 12.5, 17), a = Rendu.alpha;
    const liste = bulles.map(b => {
      const u = G.habs.get(b.id);
      let x = u.px + (u.x - u.px) * a, y = u.py + (u.y - u.py) * a, haut = 44 * RACES[u.race].taille * (estEnfant(u) ? 0.62 + 0.38 * age(u) / RACES[u.race].adulte : 1) * z / SPR.S;
      if (u.dedans) { const p = b.lieu || placesDedans.get(u.id); const m = G.bats.get(u.dedans); if (p) { x = p.x; y = p.y; haut = p.h * z; } else if (m) { x = m.x + m.w / 2; y = m.y + 0.2; haut = 0; } }
      return { b, u, x, y, haut };
    }).sort((p, q) => q.y - p.y);
    for (const e of liste) {
      const { b, u } = e;
      const [ex, ey0] = Rendu.versEcran(e.x, e.y);
      if (ex < -80 || ex > Rendu.L + 80 || ey0 < -40 || ey0 > Rendu.H + 160) continue;
      const ey = ey0 - e.haut - 4;
      const taille = b.ton === 'crie' ? T * 1.12 : b.ton === 'murmure' || b.ton === 'pense' ? T * 0.94 : T;
      ctx.font = `${b.ton === 'crie' ? 800 : 600} ${b.ton === 'pense' || b.ton === 'chante' || b.ton === 'murmure' ? 'italic ' : ''}${taille}px ${POLICE}`.replace(/^(\d+) italic /, 'italic $1 ');
      if (!b.l || b.T !== T) {
        const wT = ctx.measureText(b.txt).width;
        b.l = couperTexte(b.txt, clamp(Math.sqrt(wT * taille * 3.4), taille * 8, taille * 16)); b.T = T;
        b.w = Math.max(...b.l.map(s => ctx.measureText(s).width)) + taille * 1.3; b.h = b.l.length * taille * 1.2 + taille * 0.8;
      }
      // éviter de se recouvrir : on monte
      let x = clamp(ex - b.w / 2 + taille * 0.6, 8, Rendu.L - b.w - 8), y = ey - b.h - taille * 0.75;
      for (let k = 0; k < 9; k++) { const c = places.find(p => x < p.x + p.w + 4 && x + b.w + 4 > p.x && y < p.y + p.h + 4 && y + b.h + 4 > p.y); if (!c) break; y = c.y - b.h - 5; }
      y = Math.max(y, Jeu.enJeu ? 64 : 6);
      if (b.y === undefined || Math.abs(b.dy - (y - ey)) > 200) b.dy = y - ey; else b.dy += (y - ey - b.dy) * Math.min(1, dt * 9);
      b.y = y; y = ey + b.dy;
      places.push({ x, y, w: b.w, h: b.h });
      const pop = b.t < 0.16 ? 0.7 + 0.3 * lisse(0, 0.16, b.t) + Math.sin(b.t / 0.16 * Math.PI) * 0.06 : 1;
      const al = clamp(Math.min(b.t * 9, (b.d - b.t) * 4), 0, 1);
      dessinerUne(b, x, y, ex, ey, taille, pop, al, b.id === Rendu.choisi);
    }
    ctx.globalAlpha = 1;
  }
  const STYLES = {
    dit: ['rgba(255,252,242,0.97)', '#4a3a2c', '#2b2118'], crie: ['#fff3d8', '#b8371f', '#8a1f10'], pense: ['rgba(238,244,252,0.94)', 'rgba(90,110,140,0.75)', '#3a4a62'],
    murmure: ['rgba(246,243,250,0.9)', 'rgba(120,110,140,0.6)', '#584f68'], chante: ['#fdf0f7', '#a8487e', '#7c2c5a'], prie: ['rgba(255,247,214,0.96)', '#c89a2a', '#6a4a0c']
  };
  function dessinerUne(b, x, y, ex, ey, T, pop, al, choisi) {
    const [fond, bord, encre] = STYLES[b.ton] || STYLES.dit;
    const w = b.w, h = b.h;
    ctx.save();
    ctx.globalAlpha = al;
    ctx.translate(ex, ey); ctx.scale(pop, pop); ctx.translate(-ex, -ey);
    if (b.ton === 'prie') { ctx.shadowColor = 'rgba(255,210,90,0.9)'; ctx.shadowBlur = 16; } else { ctx.shadowColor = 'rgba(20,14,8,0.28)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 2; }
    ctx.fillStyle = fond; ctx.strokeStyle = bord; ctx.lineWidth = b.ton === 'crie' ? 2.2 : choisi ? 1.9 : 1.4; ctx.lineJoin = 'round';
    const bx = clamp(ex + T * 0.25, x + T, x + w - T);
    ctx.beginPath();
    if (b.ton === 'crie') { // éclats
      const n = Math.max(12, Math.round((w + h) / 16)), cx = x + w / 2, cy = y + h / 2;
      for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1.02 : 1.17 + ((i * 7) % 5) * 0.018; const c = Math.cos(a), s = Math.sin(a); const px = cx + Math.sign(c) * Math.pow(Math.abs(c), 0.62) * w / 2 * r, py = cy + Math.sign(s) * Math.pow(Math.abs(s), 0.62) * h / 2 * r * 1.08; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke();
    } else if (b.ton === 'pense') { // nuage
      const r = Math.min(h * 0.5, T * 1.05);
      SPR.rectArrondi(ctx, x, y, w, h, r); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke();
      for (const [f, s] of [[0.32, 0.3], [0.7, 0.19]]) { ctx.beginPath(); ctx.arc(lerp(bx, ex, f), lerp(y + h, ey, f) + T * 0.05, T * s, 0, 7); ctx.fill(); ctx.stroke(); }
    } else {
      const r = Math.min(h * 0.45, T * 0.85), yb = y + h;
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, yb - r); ctx.quadraticCurveTo(x + w, yb, x + w - r, yb);
      ctx.lineTo(Math.min(bx + T * 0.55, x + w - r), yb); ctx.lineTo(ex, Math.max(ey, yb + T * 0.3)); ctx.lineTo(Math.max(bx - T * 0.1, x + r), yb);
      ctx.lineTo(x + r, yb); ctx.quadraticCurveTo(x, yb, x, yb - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
      if (b.ton === 'murmure') ctx.setLineDash([4, 3]);
      ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.fillStyle = encre; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    b.l.forEach((s, i) => ctx.fillText(s, x + w / 2, y + T * 0.4 + (i + 0.5) * T * 1.2));
    if (b.ton === 'chante') { ctx.font = `${T * 1.1}px serif`; ctx.fillText('♪', x + w + 1, y + 2 + Math.sin(b.t * 5) * 2); ctx.fillText('♫', x - 1, y + h - 3 + Math.cos(b.t * 5) * 2); }
    ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  }

  // ---------- les pensées qui flottent, et ceux qui te sentent passer ----------
  let tSurvol = 0, dernierSurvol = 0;
  function maj(dt) {
    if (!G || !G.vie) return;
    if (Rendu.regard) Rendu.regard.t -= dt;
    const lent = (Effets._v || 0) > 0 && Effets._v <= 3;
    majTheatre(dt, lent);
    if (!lent || Rendu.cam.z < 30 || !reg.paroles) return;
    // la personne choisie ou suivie pense à voix haute
    const c = G.habs.get(Rendu.choisi) || G.habs.get(Rendu.cam.suivre);
    tPensee -= dt;
    if (c && tPensee <= 0 && !bulles.some(b => b.id === c.id) && !(c.tache && ['discussion', 'ecouteCiel'].includes(c.tache.type)) && (!c.dedans || placesDedans.has(c.id))) { tPensee = hasardR(3.2, 5.5); if (Rendu.visible(c.x, c.y, 0)) parler(c, sansPar(Recits.pensee(c)), 'pense', 3.4); }
    // et, de temps en temps, quelqu'un d'autre
    tSoliloque -= dt;
    if (tSoliloque <= 0) {
      tSoliloque = hasardR(2.2, 4.2);
      if (bulles.length < 5) {
        const l = [];
        for (const h of G.habs.values()) if (!h.dedans && !h.dansBateau && !estBebe(h) && h !== c && Rendu.visible(h.x, h.y, -1) && !bulles.some(b => b.id === h.id) && !(h.tache && ['discussion', 'noce', 'adieu', 'veillee', 'berceau'].includes(h.tache.type))) l.push(h);
        if (l.length) { const h = l[(Math.random() * l.length) | 0]; let p = Recits.pensee(h); for (let k = 0; k < 4 && p.length > 62; k++) p = Recits.pensee(h); parler(h, sansPar(p), 'pense', 3); }
      }
    }
    // tu passes au-dessus de quelqu'un : il le sent
    const s = Rendu.survole && G.habs.get(Rendu.survole);
    if (s && s.id === dernierSurvol) tSurvol += dt; else { tSurvol = 0; dernierSurvol = s ? s.id : 0; }
    if (s && tSurvol > 0.9 && !s.dedans && s.ame && !estBebe(s) && (!s._vuCiel || performance.now() - s._vuCiel > 16000) && s.anim !== 'dort' && !(s.tache && ['combattre', 'fuir', 'nager', 'discussion'].includes(s.tache.type))) {
      s._vuCiel = performance.now();
      const f = s.ame.foi, v = s.ame.voix;
      if (estEnfant(s)) { Ame.geste(s, 'coucou', 1.6, Rendu.regard && Rendu.regard.x > s.x ? 1 : -1); Ame.emouvoir(s, 'joie', 3); parler(s, choisirR(['COUCOU LÀ-HAUT !', 'Je te vois !', 'Tu joues avec moi ?', 'C\'est toi, le ciel ?']), 'crie', 2.2); }
      else if (s.ame.crainte > 45) { Ame.geste(s, 'peur', 1.6); Ame.emouvoir(s, 'peur', 3); parler(s, choisirR(['Pas moi. Pas moi.', 'Quelque chose me regarde.', 'Pitié.']), 'murmure', 2.2); }
      else if (v || f > 55) { Ame.geste(s, 'coucou', 1.4); parler(s, choisirR(['C\'est toi ?', 'Je sais que tu es là.', 'Bonjour, toi.', 'Tu me surveilles ? C\'est gentil.']), 'dit', 2.4); }
      else if (Math.random() < 0.65) { Ame.geste(s, 'ciel', 1.6); parler(s, choisirR(['J\'ai comme une ombre, au-dessus.', 'Bizarre. J\'ai la nuque qui chatouille.', 'Il y a quelqu\'un ?', '…']), 'pense', 2.2); }
    }
  }
  const sansPar = s => s.replace(/^\((rêve|cauchemar)\) /, '💤 ');
  const hasardR = (a, b) => a + Math.random() * (b - a);
  const choisirR = l => l[(Math.random() * l.length) | 0];

  // ================= les maisons ouvertes, comme une maison de poupée =================
  const placesDedans = new Map(); // qui est où, dans une maison ouverte (pour les bulles)
  const MURS = { humain: ['#e6cfa2', '#c9a874', '#7a5232'], sylvain: ['#d3dcae', '#a9b97e', '#5e6b3a'], nain: ['#b9b2a6', '#918a80', '#55504a'], orque: ['#cfa97c', '#a67e54', '#5e4028'] };
  const COUV = ['#b5483a', '#4a72a8', '#6a8f45', '#8a5aa0', '#d08a35', '#3f8c86'];
  function dessinerInterieurs(liste, z, t, dt) {
    placesDedans.clear();
    if (z < 34) { ouvertes.clear(); return; }
    const suivi = G.habs.get(Rendu.cam.suivre), choisi = G.habs.get(Rendu.choisi);
    for (const e of liste) {
      if (e.k !== 'b') continue;
      const b = e.o;
      if (b.type !== 'maison' || b.prog < 1 || !G.vils.has(b.vil)) continue;
      const gens = b.habitants.map(id => G.habs.get(id)).filter(h => h && h.dedans === b.id);
      const veut = gens.length > 0 && (Rendu.survoleBat === b.id || Rendu.batChoisi === b.id || (suivi && suivi.dedans === b.id) || (choisi && choisi.dedans === b.id) || (reg.interieurs && z > 54));
      let o = ouvertes.get(b.id) || 0;
      o = clamp(o + (veut ? dt * 2.8 : -dt * 2.8), 0, 1);
      if (o <= 0) { ouvertes.delete(b.id); continue; }
      ouvertes.set(b.id, o);
      try { interieur(b, gens, z, t, lisse(0, 1, o)); } catch (err) { ctx.globalAlpha = 1; }
    }
  }
  // le soir, on veille un peu avant d'aller au lit ; les enfants montent les premiers
  const eveille = h => { let hj = heureJour(); if (h.tache && h.tache.type === 'fuir') return true; if (h.malade > 0) return false; if (hj < 0.5 && hj > h.reveil - 0.025) return true; if (hj < 0.5) hj += 1; return hj < (estEnfant(h) ? 0.965 : 1.035) + (h.id % 5) * 0.012; };
  function interieur(b, gens, z, t, o) {
    const [clair, moyen, bois] = MURS[b.race] || MURS.humain, k = z / SPR.S;
    const X = (b.x + 0.06 - Rendu.cam.x0) * z, W = (b.w - 0.12) * z, Yb = (b.y + b.h - 0.04 - Rendu.cam.y0) * z, Hm = 1.62 * z, Yt = Yb - Hm, toit = 0.55 * z, Ym = Yb - Hm * 0.52;
    ctx.save();
    ctx.globalAlpha = o;
    // la silhouette : murs et toit en coupe
    const contour = () => { ctx.beginPath(); ctx.moveTo(X, Yb); ctx.lineTo(X, Yt); ctx.lineTo(X + W / 2, Yt - toit); ctx.lineTo(X + W, Yt); ctx.lineTo(X + W, Yb); ctx.closePath(); };
    ctx.shadowColor = 'rgba(255,190,90,0.55)'; ctx.shadowBlur = 22 * k; contour(); ctx.fillStyle = clair; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    ctx.save(); contour(); ctx.clip();
    // le papier des murs : planches, feuilles, pierres
    ctx.strokeStyle = rgba(bois, 0.22); ctx.lineWidth = Math.max(0.6, k);
    ctx.beginPath();
    if (b.race === 'nain') { for (let r = 0; r < 12; r++) { const yy = Yb - r * 11 * k; ctx.moveTo(X, yy); ctx.lineTo(X + W, yy); for (let c = 0; c < 8; c++) { const xx = X + (c * 18 + (r % 2) * 9) * k; ctx.moveTo(xx, yy); ctx.lineTo(xx, yy - 11 * k); } } }
    else for (let c = 1; c < 9; c++) { ctx.moveTo(X + c * W / 9, Yb); ctx.lineTo(X + c * W / 9, Yt - toit); }
    ctx.stroke();
    // lumière du foyer
    const nuit = Rendu.lumiereDuJour().n, vac = 0.9 + 0.1 * Math.sin(t * 9 + b.id) * Math.sin(t * 5.1);
    const fx = X + 15 * k, assombri = gens.some(eveille) ? 0.16 : 0.42;
    ctx.fillStyle = `rgba(28,20,48,${nuit * assombri})`; ctx.fillRect(X, Yt - toit, W, Hm + toit);
    const g = ctx.createRadialGradient(fx, Yb - 14 * k, 0, fx, Yb - 14 * k, W * 1.1);
    g.addColorStop(0, `rgba(255,196,96,${0.75 * vac})`); g.addColorStop(0.5, `rgba(255,160,70,${0.22 * vac})`); g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = g; ctx.fillRect(X, Yt - toit, W, Hm + toit);
    // le plancher de l'étage, l'échelle
    ctx.fillStyle = bois; ctx.fillRect(X, Ym - 2 * k, W, 4 * k); ctx.fillRect(X, Yb - 3 * k, W, 3 * k);
    ctx.strokeStyle = bois; ctx.lineWidth = 2 * k; const ex = X + W - 11 * k; ctx.beginPath(); ctx.moveTo(ex, Yb); ctx.lineTo(ex, Ym - 9 * k); ctx.moveTo(ex + 7 * k, Yb); ctx.lineTo(ex + 7 * k, Ym - 9 * k); for (let i = 1; i < 7; i++) { ctx.moveTo(ex, Yb - i * 9 * k); ctx.lineTo(ex + 7 * k, Yb - i * 9 * k); } ctx.stroke();
    // l'âtre
    ctx.fillStyle = '#6b625a'; ctx.strokeStyle = TRAIT; ctx.lineWidth = Math.max(0.8, 1.3 * k);
    SPR.rectArrondi(ctx, X + 3 * k, Yb - 28 * k, 24 * k, 26 * k, 3 * k); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6b625a'; ctx.fillRect(X + 9 * k, Yt - toit, 11 * k, Yb - 28 * k - Yt + toit);
    ctx.fillStyle = '#241811'; ctx.beginPath(); ctx.moveTo(X + 7 * k, Yb - 3 * k); ctx.lineTo(X + 7 * k, Yb - 14 * k); ctx.quadraticCurveTo(fx, Yb - 26 * k, X + 23 * k, Yb - 14 * k); ctx.lineTo(X + 23 * k, Yb - 3 * k); ctx.closePath(); ctx.fill();
    Rendu.flammes(fx, Yb - 4 * k, 9 * k * vac, t + b.id);
    // la marmite, l'étagère, la fenêtre, ce qu'ils ont ramené
    ctx.fillStyle = '#c9b48a'; ctx.fillRect(X + 34 * k, Ym + 13 * k, 26 * k, 2.4 * k);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#b5483a', '#5b8a8c', '#d8a545', '#7a9a55'][(b.id + i) % 4]; SPR.rectArrondi(ctx, X + (36 + i * 6) * k, Ym + (6 + (i % 2) * 2) * k, 4 * k, (7 - (i % 2) * 2) * k, 1.4 * k); ctx.fill(); }
    ctx.fillStyle = nuit > 0.4 ? '#24345e' : '#a9d3ea'; ctx.strokeStyle = bois; ctx.lineWidth = 2 * k; SPR.rectArrondi(ctx, X + 74 * k, Ym + 9 * k, 17 * k, 16 * k, 2 * k); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X + 82.5 * k, Ym + 9 * k); ctx.lineTo(X + 82.5 * k, Ym + 25 * k); ctx.moveTo(X + 74 * k, Ym + 17 * k); ctx.lineTo(X + 91 * k, Ym + 17 * k); ctx.stroke();
    if (nuit > 0.4) { ctx.fillStyle = '#fff'; for (const [i, j] of [[77, 12], [87, 14], [79, 22]]) ctx.fillRect(X + i * k, Ym + j * k, 1.2 * k, 1.2 * k); }
    // table
    const tx = X + W * 0.52, assis = gens.filter(h => eveille(h) && !estBebe(h)), couches = gens.filter(h => !eveille(h) && !estBebe(h)), bebe = gens.find(estBebe);
    // à l'étage : les lits (un grand pour les parents, des petits)
    const paires = []; const vus = new Set();
    for (const h of couches) { if (vus.has(h.id)) continue; vus.add(h.id); const c = couches.find(u => u.id === h.conjoint); if (c) { vus.add(c.id); paires.push([h, c]); } else paires.push([h]); }
    const n = paires.length, larg = Math.min(44 * k, (W - 8 * k) / Math.max(1, Math.min(n, 3)));
    paires.forEach((p, i) => {
      const rang = Math.floor(i / 3), lx = X + 12 * k + (i % 3) * larg, ly = Ym - 9 * k - rang * 22 * k, ech = Math.min(k, larg / 44);
      if (rang < 2) {
        ctx.fillStyle = bois; ctx.fillRect(lx - 11 * ech, ly + 5 * ech, 42 * ech, 3 * ech); ctx.fillRect(lx - 11 * ech, ly + 5 * ech, 2.4 * ech, 9 * ech); ctx.fillRect(lx + 29 * ech, ly + 5 * ech, 2.4 * ech, 9 * ech);
        p.forEach((h, j) => { const yy = ly - j * 8 * ech, xx = lx + j * 2.5 * ech; Persos.dormeur(ctx, h, xx, yy, ech, t, COUV[(b.id + i) % COUV.length]); placesDedans.set(h.id, posMonde(xx, yy, 12 * ech, z)); if (Math.sin(t * 0.9 + h.id) > 0.55) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = `italic 700 ${8 * ech + 3}px Georgia`; ctx.fillText('z', xx + 8 * ech, yy - (12 + Math.sin(t * 0.9 + h.id) * 6) * ech); } });
      }
    });
    if (!n) { for (let i = 0; i < 2; i++) { const lx = X + 12 * k + i * 44 * k; ctx.fillStyle = COUV[(b.id + i) % 6]; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2 * k; SPR.rectArrondi(ctx, lx - 9 * k, Ym - 12 * k, 40 * k, 9 * k, 3 * k); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fbf4e4'; SPR.rectArrondi(ctx, lx - 9 * k, Ym - 14 * k, 12 * k, 8 * k, 3 * k); ctx.fill(); ctx.stroke(); } }
    // le berceau
    if (bebe) {
      const cx = X + W - 26 * k, cy = Ym - 8 * k; ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 1.6) * 0.09);
      ctx.fillStyle = bois; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.moveTo(-9 * k, -5 * k); ctx.quadraticCurveTo(0, 9 * k, 9 * k, -5 * k); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = bebe.app.peau; ctx.beginPath(); ctx.arc(-3 * k, -6 * k, 3.6 * k, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f6ecd6'; ctx.beginPath(); ctx.ellipse(3 * k, -5 * k, 5 * k, 3 * k, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // en bas : ceux qui veillent, autour de la table
    const nb = Math.min(assis.length, 5), pas = Math.min(21, 84 / Math.max(1, nb));
    const coul = Rendu.couleurRoyDe(b.vil);
    assis.slice(0, nb).forEach((h, i) => {
      const x = tx + (i - (nb - 1) / 2) * pas * k, w = x < tx ? 1 : x > tx ? -1 : (h.id % 2 ? 1 : -1), kk = k * 0.8;
      const mange = heureJour() > 0.5 && heureJour() < 0.95;
      const parle = bulles.some(q => q.id === h.id && q.ton !== 'pense');
      const copie = Object.assign({}, h, { anim: parle ? 'assis' : mange && (t * 0.5 + h.id) % 3 < 1.6 ? 'mange' : 'assis', marche: false, porte: null, torche: false, dir: w, tache: null, bouquet: 0, parole: parle ? { txt: '', t: 1, d: 2, ton: 'dit' } : null, geste: h._gesteDedans && h._gesteDedans.fin > performance.now() ? { type: h._gesteDedans.type, t: 0.3, d: 1, vers: 0 } : null });
      ctx.fillStyle = bois; ctx.fillRect(x - 6 * kk, Yb - 9 * k, 12 * kk, 2.4 * k); ctx.fillRect(x - 5 * kk, Yb - 9 * k, 2 * kk, 7 * k); ctx.fillRect(x + 3 * kk, Yb - 9 * k, 2 * kk, 7 * k);
      Persos.habitant(ctx, copie, x, Yb - 2.5 * k, kk, t, { couleur: coul });
      placesDedans.set(h.id, posMonde(x, Yb - 2.5 * k, 34 * kk * (estEnfant(h) ? 0.75 : 1), z));
    });
    if (nb) { // la table devant eux
      ctx.fillStyle = eclaircir(bois, 0.18); ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2 * k; const lt = (18 + nb * 10) * k;
      SPR.rectArrondi(ctx, tx - lt / 2, Yb - 13 * k, lt, 3.6 * k, 1.5 * k); ctx.fill(); ctx.stroke(); ctx.fillRect(tx - lt / 2 + 3 * k, Yb - 9.4 * k, 2.4 * k, 7 * k); ctx.fillRect(tx + lt / 2 - 5.4 * k, Yb - 9.4 * k, 2.4 * k, 7 * k);
      for (let i = 0; i < nb; i++) { const x = tx + (i - (nb - 1) / 2) * lt / (nb + 0.4); ctx.fillStyle = '#f0e2c2'; ctx.beginPath(); ctx.ellipse(x, Yb - 14 * k, 3.6 * k, 1.8 * k, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = TRAIT; }
      ctx.fillStyle = '#fff2c0'; ctx.fillRect(tx - 1 * k, Yb - 20 * k, 2 * k, 7 * k); Rendu.flammes(tx, Yb - 20 * k, 2.6 * k, t * 1.2 + b.id);
    }
    // la bête de la maison dort près du feu
    for (const h of gens) { const a = h.ame && G.anis.get(h.ame.compagnon); if (a && a.maitre === h.id && ['lapin', 'loup', 'mouton'].includes(a.esp)) { Persos.animal(ctx, Object.assign({}, a, { anim: 'couche', marche: false, dir: -1 }), X + 38 * k, Yb - 3 * k, k * 0.7, t); break; } }
    ctx.restore();
    // le bord du toit et des murs
    contour(); ctx.strokeStyle = bois; ctx.lineWidth = 5 * k; ctx.lineJoin = 'round'; ctx.stroke(); ctx.strokeStyle = TRAIT; ctx.lineWidth = Math.max(1, 1.3 * k); ctx.beginPath(); ctx.moveTo(X - 6 * k, Yt + 3 * k); ctx.lineTo(X + W / 2, Yt - toit - 4 * k); ctx.lineTo(X + W + 6 * k, Yt + 3 * k); ctx.stroke();
    if (z > 60) { const v = gens.find(h => estAdulte(h)) || gens[0]; ctx.font = `600 ${clamp(z * 0.13, 9, 13)}px Georgia, serif`; const s = 'Chez les ' + v.nom, w = ctx.measureText(s).width + 12; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(42,28,16,0.82)'; SPR.rectArrondi(ctx, X + W / 2 - w / 2, Yb + 3 * k, w, z * 0.2, 4); ctx.fill(); ctx.fillStyle = '#ffe9c0'; ctx.textBaseline = 'middle'; ctx.fillText(s, X + W / 2, Yb + 3 * k + z * 0.1); ctx.textBaseline = 'alphabetic'; }
    ctx.restore();
  }
  const posMonde = (sx, sy, h, z) => { const p = Rendu.versMonde(sx, sy); return { x: p[0], y: p[1], h: h / z }; };

  // ce qu'on se dit à table et au lit : du théâtre, sans conséquence sur le monde
  function majTheatre(dt, lent) {
    if (!lent || Rendu.cam.z < 50) { theatre = null; return; }
    if (theatre) {
      theatre.t -= dt;
      if (theatre.t > 0) return;
      const l = theatre.l[++theatre.i];
      const u = l && G.habs.get(theatre.ids[l[0]]);
      if (!l || !u || !placesDedans.has(u.id)) { theatre = null; tTheatre = hasardR(0.6, 2); return; }
      parler(u, l[1], l[4] || 'dit', 2.4); if (l[2]) u._gesteDedans = { type: l[2], fin: performance.now() + 1300 };
      Son.voix(u, l[1], l[4] || 'dit');
      theatre.t = clamp(1.1 + l[1].length * 0.04, 1.5, 3.4);
      return;
    }
    tTheatre -= dt;
    if (tTheatre > 0 || !ouvertes.size) return;
    tTheatre = hasardR(0.8, 2);
    // une maison ouverte, la plus proche du centre, où deux personnes sont réveillées
    let best = null, m = 1e9;
    for (const id of ouvertes.keys()) { const b = G.bats.get(id); if (!b) continue; const e = b.habitants.map(i => G.habs.get(i)).filter(h => h && h.dedans === id && !estBebe(h) && placesDedans.has(h.id)); const ev = e.filter(eveille); if (e.length < 1) continue; const d = dist2(b.x + 1, b.y + 1, Rendu.cam.x, Rendu.cam.y); if (d < m && (ev.length > 1 || e.length > 1)) { m = d; best = { b, ev: ev.length > 1 ? ev : e, nuit: ev.length < 2 }; } }
    if (!best) return;
    const c = Recits.soir(best.ev, best.nuit);
    if (c) theatre = { ids: c.ids, l: c.l, i: -1, t: 0 };
  }

  // ================= les petites choses du monde =================
  function bonhomme(c, z) { // un bonhomme de neige, dessiné à son rang parmi les autres objets
    const k = z / SPR.S;
    {
      const [sx, sy] = Rendu.versEcran(c.x, c.y), f = 1 - (c.fonte || 0) * 0.85;
      ctx.save(); ctx.translate(sx, sy); ctx.scale(k, k * f);
      ctx.fillStyle = 'rgba(40,50,80,0.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 12, 4, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(90,110,150,0.8)'; ctx.lineWidth = 1.3;
      for (const [y, r] of [[-8, 9.5], [-21, 7], [-31, 5.2]]) { ctx.fillStyle = '#fbfdff'; ctx.beginPath(); ctx.arc(0, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(150,175,215,0.25)'; ctx.beginPath(); ctx.arc(-r * 0.25, y + r * 0.2, r * 0.75, 0, 7); ctx.fill(); }
      ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(6, -23); ctx.lineTo(14, -29); ctx.moveTo(-6, -23); ctx.lineTo(-14, -27); ctx.stroke();
      ctx.fillStyle = '#22180f'; for (const [x, y] of [[-1, -32.5], [2.6, -32.5], [0.5, -23], [0.5, -19]]) { ctx.beginPath(); ctx.arc(x, y, 0.9, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#e8812a'; ctx.beginPath(); ctx.moveTo(1, -31); ctx.lineTo(8, -29.8); ctx.lineTo(1, -29.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ['#c0392b', '#2f7a9e', '#7a4fa8'][(c.s || 0) % 3]; ctx.fillRect(-5, -27.6, 10.5, 2.6); ctx.fillRect(-5, -26, 2.6, 7);
      ctx.restore();
    }
  }
  function cerfsVolants(z, t) {
    const k = z / SPR.S;
    if (z > 14) for (const h of G.habs.values()) {
      const v = h.volant; if (!v || Math.abs(G.temps - v.t) > 0.3 || !Rendu.visible(h.x, h.y, 4)) continue;
      const [hx, hy] = Rendu.versEcran(h.x, h.y - 0.5), [vx, vy] = Rendu.versEcran(v.x, v.y);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = Math.max(0.7, k * 0.8); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + vx) / 2, (hy + vy) / 2 + 12 * k, vx, vy); ctx.stroke();
      ctx.save(); ctx.translate(vx, vy); ctx.rotate(Math.sin(t * 2.3 + h.id) * 0.25 + 0.3); ctx.scale(k, k);
      ctx.fillStyle = ['#e0483a', '#f0b42e', '#3f8fd0', '#7ab648'][h.id % 4]; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(9, 0); ctx.lineTo(0, 15); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, 15); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 15); for (let i = 1; i < 5; i++) ctx.lineTo(Math.sin(t * 6 + i) * 4, 15 + i * 6); ctx.stroke(); ctx.restore();
    }
  }
  function dessinerRayons(z, dt) { // après la nuit
    for (let k = rayons.length - 1; k >= 0; k--) {
      const r = rayons[k]; r.t += dt; if (r.t > r.d) { rayons.splice(k, 1); continue; }
      const a = Math.min(1, r.t * 4) * clamp((r.d - r.t) * 1.2, 0, 1), [sx, sy] = Rendu.versEcran(r.x, r.y), w = z * 0.75;
      const g = ctx.createLinearGradient(0, sy - z * 7, 0, sy); g.addColorStop(0, 'rgba(255,240,180,0)'); g.addColorStop(1, `rgba(255,226,140,${0.36 * a})`);
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx - w * 0.35, sy - z * 7); ctx.lineTo(sx + w * 0.35, sy - z * 7); ctx.lineTo(sx + w, sy); ctx.lineTo(sx - w, sy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(255,226,140,${0.26 * a})`; ctx.beginPath(); ctx.ellipse(sx, sy, w, w * 0.34, 0, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    }
  }

  // ta voix, quand tu parles à quelqu'un : des mots dorés qui descendent du ciel
  const voix = [];
  function voixDuCiel(h, txt) { voix.push({ id: h.id, x: h.x, y: h.y, txt, t: 0, d: 2.2 + txt.length * 0.03 }); }
  function dessinerVoix(z, dt) {
    for (let k = voix.length - 1; k >= 0; k--) {
      const v = voix[k]; v.t += dt; if (v.t > v.d) { voix.splice(k, 1); continue; }
      const h = G.habs.get(v.id); if (h) { v.x = h.x; v.y = h.y; }
      const [sx, sy0] = Rendu.versEcran(v.x, v.y), f = clamp(v.t / 0.9, 0, 1), al = clamp(Math.min(v.t * 3, (v.d - v.t) * 2), 0, 1), T = clamp(z * 0.3, 18, 28);
      ctx.save(); ctx.font = `italic 600 ${T}px Georgia, "Palatino Linotype", serif`;
      const l = couperTexte(v.txt, T * 17), y = sy0 - z * (1.9 + (1 - lisse(0, 1, f)) * 1.1) - (l.length - 1) * T * 1.15;
      ctx.globalAlpha = al; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(255,190,60,0.95)'; ctx.shadowBlur = 18; ctx.lineJoin = 'round';
      l.forEach((s, i) => { ctx.strokeStyle = 'rgba(60,36,4,0.75)'; ctx.lineWidth = T * 0.17; ctx.strokeText(s, sx, y + i * T * 1.2); ctx.fillStyle = '#fff1c2'; ctx.fillText(s, sx, y + i * T * 1.2); });
      ctx.restore();
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  }

  // ================= flâner : la caméra va d'elle-même voir ce qui se passe =================
  const flane = { actif: false, t: 0, phase: '', cible: null, vus: [], but: null };
  function flaner(oui) {
    flane.actif = oui; flane.t = 0; flane.cible = null; flane.but = null;
    if (!oui) { Rendu.cam.suivre = 0; legende(''); }
  }
  function legende(txt, sous) { if (typeof Interface !== 'undefined' && Interface.legende) Interface.legende(txt, sous); }
  function choisirCible() {
    let best = null, m = 0;
    for (const x of Moments) {
      const vieux = G.temps - x.t; if (vieux > 7 || vieux < -1 || flane.vus.includes(x)) continue;
      const u = x.qui.map(id => G.habs.get(id)).find(Boolean); if (x.qui.length && !u) continue;
      const s = x.force * 3 - vieux * 0.5 - dist(x.x, x.y, Rendu.cam.x, Rendu.cam.y) * 0.06 + (x.qui.some(id => G.favoris.has(id)) ? 8 : 0) + Math.random() * 2;
      if (s > m) { m = s; best = x; }
    }
    if (best) { flane.vus.push(best); if (flane.vus.length > 30) flane.vus.shift(); return { x: best.x, y: best.y, qui: best.qui.find(id => G.habs.has(id)) || 0, txt: best.txt, force: best.force }; }
    // sinon : quelqu'un, dans sa vie de tous les jours
    const l = []; for (const h of G.habs.values()) if (!estBebe(h) && !h.dansBateau && !(h.dedans && heureJour() > 0.95) && h.id !== (flane.cible && flane.cible.qui)) l.push([h, (G.favoris.has(h.id) ? 6 : 1) * (dist2(h.x, h.y, Rendu.cam.x, Rendu.cam.y) < 400 ? 3 : 1) * (h.titre || h.heros ? 2 : 1)]);
    if (!l.length) return null;
    let s = l.reduce((a, e) => a + e[1], 0) * Math.random(); let h = l[0][0]; for (const e of l) { s -= e[1]; if (s <= 0) { h = e[0]; break; } }
    return { x: h.x, y: h.y, qui: h.id, txt: '', force: 1 };
  }
  function majFlanerie(dt) {
    if (!flane.actif || !G) return;
    const cam = Rendu.cam;
    flane.t -= dt;
    const c = flane.cible, u = c && G.habs.get(c.qui);
    if (!c || flane.t <= 0 || (c.qui && !u)) {
      const n = choisirCible(); if (!n) return;
      flane.cible = n; flane.but = { x: n.x, y: n.y };
      const loin = dist(n.x, n.y, cam.x, cam.y);
      flane.voyage = clamp(loin / 14, 0.9, 3.2); flane.tv = 0; flane.dep = { x: cam.x, y: cam.y, z: cam.z }; flane.zMax = loin > 14 ? clamp(900 / loin, 26, 60) : 74;
      flane.t = flane.voyage + (n.force >= 4 ? 15 : n.txt ? 10 : 7.5); cam.suivre = 0; cam.ancre = null;
      legende('');
      return;
    }
    if (flane.tv < flane.voyage) {
      flane.tv += dt;
      const f = lisse(0, 1, clamp(flane.tv / flane.voyage, 0, 1)), bx = u ? u.x : c.x, by = (u ? u.y : c.y) - 0.7;
      cam.x = lerp(flane.dep.x, bx, f); cam.y = lerp(flane.dep.y, by, f);
      const zf = 92; cam.zc = cam.z = f < 0.5 ? lerp(flane.dep.z, Math.min(flane.zMax, flane.dep.z), f * 2) : lerp(Math.min(flane.zMax, flane.dep.z), zf, f * 2 - 1);
      if (flane.tv >= flane.voyage) { if (u) cam.suivre = u.id; montrerLegende(c, u); }
    } else if (u && !c.txt && Math.floor(flane.t * 2) % 5 === 0) montrerLegende(c, u);
  }
  function montrerLegende(c, u) {
    if (c.txt) legende(c.txt, u ? `${nomComplet(u)}, ${ans(Math.floor(age(u)))} · ${villageDe(u) ? villageDe(u).nom : 'sans village'}` : '');
    else if (u) legende(`${u.prenom} ${u.act || 'regarde autour de soi'}.`, `${nomComplet(u)}, ${ans(Math.floor(age(u)))}${u.ame ? ` · ${MANIES[u.ame.manie].il}` : ''}`);
  }

  return { contexte(c) { ctx = c; }, brancher, vitesse, maj, dessinerBulles, dessinerInterieurs, bonhomme, cerfsVolants, dessinerRayons, voixDuCiel, dessinerVoix, parle: id => bulles.some(b => b.id === id), flaner, majFlanerie, flane, reg, bulles, parler, ouvertes, placesDedans,
    vider() { bulles.length = 0; ouvertes.clear(); placesDedans.clear(); rayons.length = 0; voix.length = 0; theatre = null; Moments.length = 0; flane.vus.length = 0; } };
})();
