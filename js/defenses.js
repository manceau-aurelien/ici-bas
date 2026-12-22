'use strict';
// ===== Ici-Bas · se défendre, attaquer : enceintes, portes, tours, béliers, catapultes et canons =====
// M.mur[i] : niveau du mur (1 bois, 2 pierre, 3 bastion), + 8 si c'est une porte ; M.murPv[i] : solidité ; M.murVil[i] : village.
// Un mur bloque tout le monde ; une porte laisse passer les gens du pays et ferme devant l'ennemi, qui doit l'enfoncer.

const MUR_PV = [0, 45, 130, 260];
const ENGINS = {
  belier: { nom: 'Bélier', un: 'un bélier', pv: 70, cout: { bois: 14 }, vit: 1.05, portee: 1.3, cd: 1.7, deg: 20 },
  catapulte: { nom: 'Catapulte', un: 'une catapulte', pv: 60, cout: { bois: 20, fer: 2 }, vit: 0.85, portee: 7, cd: 4.2, deg: 48 },
  canon: { nom: 'Canon', un: 'un canon', pv: 80, cout: { bois: 10, fer: 6 }, vit: 0.85, portee: 8.5, cd: 4.6, deg: 90 }
};

const Defenses = (() => {
  const NOM_MUR = { humain: ['', 'palissade', 'rempart', 'enceinte à bastions'], sylvain: ['', 'haie d\'épines', 'muraille vivante', 'forêt-rempart'], nain: ['', 'palissade', 'mur cyclopéen', 'enceinte à bastions'], orque: ['', 'mur de pieux', 'mur de crocs', 'citadelle de fer'] };
  const niv = i => M.mur[i] & 7, estPorte = i => (M.mur[i] & 8) !== 0;
  const nomMur = (v, n) => NOM_MUR[v.race][n];

  // ---------- le tracé : une ligne souple autour des maisons ----------
  function tracer(v) {
    const R = Math.ceil(v.rayon) + 4, x0 = Math.max(1, Math.floor(v.x) - R), y0 = Math.max(1, Math.floor(v.y) - R), x1 = Math.min(M.W - 2, Math.floor(v.x) + R), y1 = Math.min(M.H - 2, Math.floor(v.y) + R);
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    let ins = new Uint8Array(w * h);
    const marquer = (cx, cy, r) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (x > x0 && y > y0 && x < x1 && y < y1 && (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= (r + 0.3) ** 2) ins[(y - y0) * w + x - x0] = 1; };
    marquer(v.x, v.y, 3.6);
    const portesBat = new Set();
    for (const id of v.bats) {
      const b = G.bats.get(id); if (!b || b.type === 'ponton') continue;
      portesBat.add(idx(b.porteX, b.porteY));
      if (b.type === 'port' || (b.type === 'mine' && dist(b.x + 1, b.y + 1, v.x, v.y) > v.rayon * 0.75) || dist(b.x + 1, b.y + 1, v.x, v.y) > v.rayon + 1.5) continue;
      marquer(b.x + b.w / 2, b.y + b.h / 2 + 0.3, Math.max(b.w, b.h) / 2 + 1.9);
    }
    if (v.cimetiere && dist(v.cimetiere.x, v.cimetiere.y, v.x, v.y) < v.rayon) marquer(v.cimetiere.x, v.cimetiere.y + 0.6, 2.4);
    for (let k = 0; k < 3; k++) { // combler les creux
      const n = ins.slice();
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (ins[i]) continue; let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) c += ins[i + dy * w + dx]; if (c >= 4) n[i] = 1; }
      ins = n;
    }
    const terre = i => M.type[i] >= TY.SABLE && M.type[i] <= TY.MONT;
    const cases = [], ring = new Set();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const k = y * w + x; if (ins[k] || !(ins[k - 1] || ins[k + 1] || ins[k - w] || ins[k + w])) continue;
      const i = idx(x + x0, y + y0);
      if (!terre(i) || (M.bloc[i] && !M.mur[i]) || (M.terr[i] && M.terr[i] !== v.id)) continue;
      cases.push(i); ring.add(i);
    }
    if (cases.length < 14) return null;
    // les portes : une par côté, là où passent les chemins
    const portes = new Set(cases.filter(i => portesBat.has(i)));
    const libre = i => i >= 0 && terre(i) && (!M.bloc[i] || M.mur[i]) && !ring.has(i);
    const bonne = i => { const a = libre(i - 1) && libre(i + 1), b = libre(i - M.W) && libre(i + M.W); return a || b; };
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      let best = -1, m = -Infinity;
      for (const i of cases) {
        if (!bonne(i)) continue;
        const ex = caseX(i) + 0.5 - v.x, ey = caseY(i) + 0.5 - v.y, d = Math.hypot(ex, ey), al = (ex * dx + ey * dy) / d;
        if (al < 0.6) continue;
        const s = al * 2 + M.usure[i] * 7 + alea() * 0.3; if (s > m) { m = s; best = i; }
      }
      if (best >= 0 && ![...portes].some(p => dist(caseX(p), caseY(p), caseX(best), caseY(best)) < 5)) portes.add(best);
    }
    // personne ne doit se retrouver enfermé : on ouvre une porte vers chaque coin isolé
    const passe = i => terre(i) && (!M.bloc[i] || M.mur[i]) && (!ring.has(i) || portes.has(i));
    const depart = chercherCase(v.x, v.y + 1.5, 4, passe); if (depart < 0) return null;
    for (let essai = 0; essai < 9; essai++) {
      const vu = new Set([depart]), pile = [depart];
      while (pile.length) { const c = pile.pop(), x = caseX(c), y = caseY(c); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < x0 || ny < y0 || nx > x1 || ny > y1) continue; const j = idx(nx, ny); if (!vu.has(j) && passe(j)) { vu.add(j); pile.push(j); } } }
      let ouvrir = -1;
      for (const i of cases) { if (portes.has(i)) continue; const x = caseX(i), y = caseY(i); let a = false, b = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = idx(x + dx, y + dy); if (!passe(j)) continue; if (vu.has(j)) a = true; else b = true; } if (a && b) { ouvrir = i; break; } }
      if (ouvrir < 0) break;
      if (essai === 8) return null; // terrain trop morcelé
      portes.add(ouvrir);
    }
    return { cases, portes: [...portes] };
  }

  function planifier(v) {
    const p = tracer(v);
    v.enceinteT = G.temps;
    if (!p) return false;
    const neuf = new Set(p.cases);
    if (v.enceinte) for (const i of v.enceinte.cases) if (!neuf.has(i) && M.murVil[i] === v.id) { if (M.mur[i]) v.res[niv(i) === 1 ? 'bois' : 'pierre'] += 1; retirer(i); }
    const P = new Set(p.portes);
    for (const i of p.cases) if (M.mur[i] && M.murVil[i] === v.id && estPorte(i) !== P.has(i)) { M.mur[i] = niv(i) | (P.has(i) ? 8 : 0); M.bloc[i] = P.has(i) ? 0 : 1; }
    v.enceinte = { cases: p.cases, portes: p.portes, finie: 0 };
    for (const i of p.cases) M.murVil[i] = v.id; // place réservée
    return true;
  }
  function retirer(i) { M.mur[i] = 0; M.murPv[i] = 0; M.murVil[i] = 0; M.bloc[i] = 0; G.versionMur = (G.versionMur || 0) + 1; }
  function poser(v, i, n) {
    const o = objetSur(i);
    if (o && G.objets.has(o.id)) { if (o.type === 'arbre') v.res.bois += Math.round(ESPECES_ARBRE[o.esp].bois * o.taille * 0.7); retirerObjet(o); }
    if (M.champ[i]) { M.champ[i] = 0; M.champEtat[i] = 0; G.versionChamps = (G.versionChamps || 0) + 1; }
    const p = v.enceinte.portes.includes(i);
    M.mur[i] = n | (p ? 8 : 0); M.murVil[i] = v.id; M.murPv[i] = MUR_PV[n]; M.bloc[i] = p ? 0 : 1; G.versionMur = (G.versionMur || 0) + 1;
  }
  const COUT = [null, { bois: 1 }, { pierre: 2 }, { pierre: 3 }];
  // ce qu'il reste à bâtir ou à réparer, et le niveau visé pour une case
  function manque(v, i) {
    const n = M.murVil[i] === v.id ? niv(i) : 0, r = Savoirs.rang(v, 'mur');
    if (n >= r && M.murPv[i] >= MUR_PV[n] * 0.65) return 0;
    if (G.feux.has(i)) return 0;
    let c = Math.max(n, r); if (c === 3 && v.res.pierre < 3) c = 2; if (c === 2 && v.res.pierre < 2) c = 1;
    return c > n || (c === n && M.murPv[i] < MUR_PV[n] * 0.65) ? c : 0;
  }
  function aFaire(v) { if (!v.enceinte || !v.savoirs) return 0; let n = 0; for (const i of v.enceinte.cases) if (manque(v, i)) n++; return n; }
  function prochain(v, h) {
    if (!v.enceinte) return -1;
    const res = G.reserveMur || (G.reserveMur = new Map());
    let best = -1, m = Infinity;
    for (const i of v.enceinte.cases) { const q = res.get(i); if (q && q !== h.id) { const u = G.habs.get(q); if (u && u.tache && u.tache.type === 'muraille' && u.tache.case === i) continue; } const c = manque(v, i); if (!c || !Object.keys(COUT[c]).every(k => v.res[k] >= COUT[c][k])) continue; const d = dist2(caseX(i), caseY(i), h.x, h.y) - (niv(i) ? 0 : 6); if (d < m) { m = d; best = i; } }
    return best;
  }
  const complete = v => !!(v.enceinte && v.enceinte.finie);
  // une enceinte tient-elle encore debout ? (part des segments en place)
  function solidite(v) { if (!v.enceinte || !v.enceinte.cases.length) return 0; let n = 0; for (const i of v.enceinte.cases) if (M.mur[i] && M.murVil[i] === v.id) n++; return n / v.enceinte.cases.length; }

  // ---------- la porte et l'ennemi ----------
  function fermee(h, i) {
    if (!(M.mur[i] & 8) || M.murPv[i] <= 0) return false;
    const v = G.vils.get(M.murVil[i]); if (!v || v.id === h.vil) return false;
    if (h.esp === 'zombie') return true;
    const a = h.roy ? G.roys.get(h.roy) : royDe(h), b = G.roys.get(v.roy);
    return !!(a && b && a !== b && enGuerre(a, b));
  }
  function frapper(i, deg, x, y) {
    M.murPv[i] -= deg;
    Effets.ajouter(niv(i) === 1 ? 'copeaux' : 'eclats', caseX(i) + 0.5, caseY(i) + 0.4, { n: 4 });
    if (M.murPv[i] > 0) return false;
    const v = G.vils.get(M.murVil[i]), porte = estPorte(i), n = niv(i);
    retirer(i); if (v) M.murVil[i] = v.id; // la place reste au mur, qu'on rebâtira
    Effets.ajouter('poussiere', caseX(i) + 0.5, caseY(i) + 0.5, { n: 16, r: 0.7 }); Effets.ajouter('debris', caseX(i) + 0.5, caseY(i) + 0.5, { n: 10 }); Effets.secousse(porte ? 1.4 : 0.8); Son.jouer('chute', caseX(i), caseY(i));
    if (v) {
      if (v.enceinte) v.enceinte.finie = 0;
      if (!v.breche || G.temps - v.breche > JOUR * 2) { v.breche = G.temps; noter(porte ? `La porte ${de_(v.nom)} cède !` : `Une brèche s'ouvre dans ${n === 1 ? 'la palissade' : 'les murs'} ${de_(v.nom)} !`, { type: 'guerre', x: caseX(i), y: caseY(i), imp: 1 }); aVoir(caseX(i), caseY(i), [], porte ? `La porte ${de_(v.nom)} vient de céder.` : `Les murs ${de_(v.nom)} s'ouvrent.`, 6); }
    }
    return true;
  }

  // ---------- chaque seconde, pour un village ----------
  function majVillage(v, membres) {
    const r = Savoirs.rang(v, 'mur'), roy = G.roys.get(v.roy), pop = membres.length;
    if (r && pop >= 8 && (!v.enceinte || (G.temps - (v.enceinteT || 0) > AN * 1.5 && dehors(v) >= 3)) && G.temps - (v.enceinteT || -999) > JOUR * 2) {
      const avant = !!v.enceinte;
      if (planifier(v) && !avant) noter(`${v.nom} commence sa ${nomMur(v, r)}.`.replace(/sa (rempart|mur)/, 'son $1'), { type: 'savoir', x: v.x, y: v.y });
    }
    if (v.enceinte && !v.enceinte.finie && (G.pas + v.id) % 100 < 20 && solidite(v) >= 0.995) {
      v.enceinte.finie = annee();
      const n = Math.min(...v.enceinte.cases.map(niv));
      if ((v.murFete || 0) < n) { v.murFete = n; const t = `${v.nom} a fini ${/^(rempart|mur)/.test(nomMur(v, n)) ? 'son' : 'sa'} ${nomMur(v, n)} : ${v.enceinte.cases.length} pas de tour, ${accord(v.enceinte.portes.length, 'porte')}.`; noter(t, { type: 'savoir', x: v.x, y: v.y, imp: 1 }); Savoirs.friser(v, '🧱', premiereMaj(nomMur(v, n)) + ' achevé' + (/^(rempart|mur)/.test(nomMur(v, n)) ? '.' : 'e.'), 1); Effets.photo(v, premiereMaj(nomMur(v, n))); }
    }
    // des tours plus fortes, quand on sait faire
    const rt = Savoirs.sait(v, 'bastion') ? 2 : Savoirs.sait(v, 'baliste') ? 1 : 0;
    if (rt && chance(0.05)) { const b = v.bats.map(id => G.bats.get(id)).find(x => x && x.type === 'tour' && x.prog >= 1 && x.niv < rt); const c = { bois: 6, pierre: 6, fer: 1 }; if (b && payer(v, c)) { b.niv++; b.prog = 0.35; b.amelio = true; b.pvMax *= 1.35; b.pv = b.pvMax; } }
    // une machine de guerre, si l'on attaque un village muré
    if (roy && roy.guerres.length && roy.cibleGuerre && chance(0.08)) construireEngin(v, roy, membres);
  }
  function dehors(v) {
    if (!v.enceinte) return 0;
    const S = new Set(v.enceinte.cases); let n = 0;
    // en marchant tout droit depuis le bâtiment vers le centre, croise-t-on le mur ?
    for (const id of v.bats) { const b = G.bats.get(id); if (!b || ['ponton', 'port', 'mine'].includes(b.type) || b.prog < 1) continue; const bx = b.x + b.w / 2, by = b.y + b.h / 2, d = dist(bx, by, v.x, v.y); let c = false; for (let k = 0; k < d * 2; k++) { const f = k / (d * 2), i = caseDe(lerp(bx, v.x, f), lerp(by, v.y, f)); if (S.has(i) || S.has(i + 1)) { c = true; break; } } if (c) n++; }
    return n;
  }

  // ---------- les machines ----------
  function construireEngin(v, roy, membres) {
    const cible = G.vils.get(roy.cibleGuerre); if (!cible || !cible.enceinte || solidite(cible) < 0.4 || M.ile[caseDe(cible.x, cible.y)] !== M.ile[caseDe(v.x, v.y)]) return;
    if (membres.filter(h => h.metier === 'soldat').length < 2) return;
    const miens = [...G.engins.values()].filter(e => e.vil === v.id).length; if (miens >= (membres.length > 28 ? 2 : 1)) return;
    const type = ['canon', 'catapulte', 'belier'].find(t => Savoirs.sait(v, t)); if (!type || !payer(v, ENGINS[type].cout)) return;
    const b = G.bats.get(v.caserne) || G.bats.get(v.forge) || G.bats.get(v.centre);
    const i = b ? chercherCase(b.porteX, b.porteY + 1, 4, marchable) : -1; if (i < 0) return;
    const e = { id: nouvelId(), type, vil: v.id, roy: v.roy, race: v.race, cible: cible.id, x: caseX(i) + 0.5, y: caseY(i) + 0.5, px: 0, py: 0, dir: 1, pv: ENGINS[type].pv, pvMax: ENGINS[type].pv, cd: 2, pasAnim: 0, t: 0, tir: 0 };
    e.px = e.x; e.py = e.y; G.engins.set(e.id, e);
    noter(`${v.nom} sort ${ENGINS[type].un} contre ${cible.nom}.`, { type: 'guerre', x: e.x, y: e.y, imp: 1 });
    aVoir(e.x, e.y, [], `À ${v.nom}, on sort ${ENGINS[type].un}. ${cible.nom} ne le sait pas encore.`, 5);
    if (!v.premierEngin) { v.premierEngin = annee(); Savoirs.friser(v, SAV[type].ic, `${ENGINS[type].un[0].toUpperCase()}${ENGINS[type].un.slice(1)} part vers ${cible.nom}.`); }
  }
  function majEngins(dt) {
    if (!G.engins) G.engins = new Map();
    for (const e of G.engins.values()) {
      e.px = e.x; e.py = e.y; e.marche = false; e.t += dt; if (e.tir > 0) e.tir -= dt;
      const T = ENGINS[e.type], r = G.roys.get(e.roy), c = G.vils.get(e.cible), o = c && G.roys.get(c.roy);
      if (e.pv <= 0) { G.engins.delete(e.id); Effets.ajouter('debris', e.x, e.y, { n: 18 }); Effets.ajouter('poussiere', e.x, e.y, { n: 12, r: 0.6 }); Son.jouer('chute', e.x, e.y); continue; }
      if (!r || !o || r === o || !enGuerre(r, o) || e.t > AN * 2.2) { G.engins.delete(e.id); continue; }
      e.bras = 0;
      if (G.pas % 10 === e.id % 10) { e.nb = 0; Spatial.autour(e.x, e.y, 1.5, u => { if (u.race && u.tache && u.tache.type === 'pousser' && u.tache.engin === e.id) e.nb++; }); }
      if (!e.nb) { e.seul = (e.seul || 0) + dt; if (e.seul > JOUR * 1.6) G.engins.delete(e.id); continue; } // abandonnée sur le bord du chemin
      e.seul = 0;
      try { avancer(e, T, c, dt); } catch (x) { erreurSim('engin', x); e.pv = 0; }
    }
  }
  function avancer(e, T, c, dt) {
    e.cd -= dt; if (dist2(e.x, e.y, c.x, c.y) < 260) c._siege = G.temps + 12;
    let but = null, d = Infinity;
    if (e.type === 'belier') { if (c.enceinte) for (const i of c.enceinte.portes) if (M.mur[i] && M.murVil[i] === c.id) { const q = dist(caseX(i) + 0.5, caseY(i) + 0.5, e.x, e.y); if (q < d) { d = q; but = { i, x: caseX(i) + 0.5, y: caseY(i) + 0.5 }; } } if (!but) { e.pv = 0; return; } }
    else {
      if (e.but && M.mur[e.but.i] && M.murVil[e.but.i] === c.id) { but = e.but; d = dist(but.x, but.y, e.x, e.y); }
      else { if (c.enceinte) for (const i of c.enceinte.cases) if (M.mur[i] && M.murVil[i] === c.id) { const q = dist(caseX(i) + 0.5, caseY(i) + 0.5, e.x, e.y) - (estPorte(i) ? 1.5 : 0); if (q < d) { d = q; but = { i, x: caseX(i) + 0.5, y: caseY(i) + 0.4 }; } }
        for (const id of c.bats) { const b = G.bats.get(id); if (b && (b.type === 'tour' || !but)) { const q = dist(b.x + b.w / 2, b.y + b.h / 2, e.x, e.y) + (b.type === 'tour' ? -1 : 3); if (q < d) { d = q; but = { b: b.id, x: b.x + b.w / 2, y: b.y + b.h - 0.4 }; } } }
        e.but = but; }
    }
    if (!but) return;
    if (dist(but.x, but.y, e.x, e.y) <= T.portee) {
      e.ch = null; e.dir = but.x > e.x ? 1 : -1;
      if (e.cd <= 0) {
        e.cd = T.cd; e.tir = 0.5;
        if (e.type === 'belier') { frapper(but.i, T.deg, e.x, e.y); Effets.secousse(0.35); Son.jouer('belier', e.x, e.y); }
        else { G.projectiles.push({ sol: e.type === 'canon' ? 'boulet' : 'pierre', roy: e.roy, x: e.x, y: e.y - 0.6, x0: e.x, y0: e.y - 0.6, tx: but.x + hasard(-0.45, 0.45), ty: but.y + hasard(-0.4, 0.4), but, deg: T.deg, t: 0, d: Math.max(0.5, d / (e.type === 'canon' ? 13 : 5.5)) }); Son.jouer(e.type === 'canon' ? 'canon' : 'arc', e.x, e.y); if (e.type === 'canon') { Effets.ajouter('fumee', e.x + e.dir * 0.6, e.y - 0.3, { n: 7 }); Effets.ajouter('etincelles', e.x + e.dir * 0.6, e.y - 0.35, { n: 8 }); } }
      }
      return;
    }
    // rouler vers la cible
    const tx = e.type === 'belier' ? caseX(but.i) : Math.floor(c.x), ty = e.type === 'belier' ? caseY(but.i) : Math.floor(c.y);
    if (!e.ch || (e.ch.etat === 'echec') || e.ch.tx !== tx || e.ch.ty !== ty) { if (!e.attend || e.t > e.attend) { e.attend = e.t + 2; Chemins.demander(e, tx, ty, true); } return; }
    if (e.ch.etat !== 'ok') return;
    if (e.ch.i >= e.ch.pts.length) { e.ch = null; e.attend = e.t + 2; return; }
    const k = e.ch.pts[e.ch.i];
    if (!marchable(k) || fermee(e, k)) { e.ch = null; e.attend = e.t + 1.5; return; }
    const gx = caseX(k) + 0.5, gy = caseY(k) + 0.5, q = Math.hypot(gx - e.x, gy - e.y), pas = T.vit * (0.75 + Math.min(3, e.nb) * 0.13) * dt;
    if (q <= pas) { e.x = gx; e.y = gy; e.ch.i++; } else { e.x += (gx - e.x) / q * pas; e.y += (gy - e.y) / q * pas; }
    if (Math.abs(gx - e.x) > 0.05) e.dir = gx > e.x ? 1 : -1; e.pasAnim += pas * 4; e.marche = true;
  }
  // une pierre ou un boulet arrive
  function impact(p) {
    const x = p.tx, y = p.ty, boulet = p.sol === 'boulet';
    Effets.ajouter('poussiere', x, y, { n: 10, r: 0.5 }); Effets.ajouter('eclats', x, y, { n: 8, c: '#9a948a' }); Effets.secousse(boulet ? 1 : 0.6); Son.jouer('impact', x, y);
    if (p.but && p.but.i !== undefined && M.mur[p.but.i]) { if (dist2(x, y, p.but.x, p.but.y) < 0.6) frapper(p.but.i, p.deg * hasard(0.7, 1.2), x, y); }
    else { const b = p.but && G.bats.get(p.but.b) || G.bats.get(M.occ[caseDe(x, y)]); if (b) { b.pv -= p.deg * 0.6; if (b.pv <= 0) detruireBatiment(b, 'détruit pendant le siège'); } }
    if (p.engin) { const e = G.engins.get(p.engin); if (e && dist2(e.x, e.y, x, y) < 0.9) e.pv -= p.deg; return; }
    Spatial.autour(x, y, 0.8, u => { if (u.race && !u.dedans) blesser(u, 7, null); else if (u.esp === 'zombie' && !u.mort) blesserAnimal(u, 16, null); });
  }

  return { niv, estPorte, nomMur, tracer, planifier, retirer, poser, manque, aFaire, prochain, complete, solidite, fermee, frapper, majVillage, majEngins, impact, COUT, dehors,
    raser(v) { if (v.enceinte) for (const i of v.enceinte.cases) if (M.murVil[i] === v.id) retirer(i); v.enceinte = null; } };
})();
function majEngins(dt) { Defenses.majEngins(dt); }

// ================= les tâches =================
Object.assign(TACHES, {
  muraille(h, t, dt) {
    const v = villageDe(h); if (!v || !v.enceinte) return true;
    if (t.phase === 'chercher') {
      const i = Defenses.prochain(v, h); if (i < 0) return true;
      G.reserveMur.set(i, h.id); t.case = i; t.phase = 'aller';
    }
    const i = t.case, x = caseX(i) + 0.5, y = caseY(i) + 0.5, n = Defenses.manque(v, i);
    if (!n) { G.reserveMur.delete(i); t.phase = 'chercher'; return ++t.n > 9; }
    if (t.phase === 'aller') {
      h.act = `va bâtir ${v.race === 'sylvain' ? 'la haie' : 'le mur'}`;
      const r = aller(h, caseX(i), caseY(i), true);
      if (r === 'echec') { // hors d'atteinte : après quelques essais, on s'en passe
        G.reserveMur.delete(i); const e = v.enceinte, k = e.rate || (e.rate = {}); k[i] = (k[i] || 0) + 1;
        if (k[i] > 3) { e.cases = e.cases.filter(j => j !== i); e.portes = e.portes.filter(j => j !== i); if (!M.mur[i]) M.murVil[i] = 0; }
        return true;
      }
      if (r === 'ok') { t.phase = 'batir'; t.t0 = t.t; h.dir = x > h.x ? 1 : -1; }
      return false;
    }
    h.anim = v.race === 'sylvain' ? 'cueille' : 'marteau'; h.act = v.race === 'sylvain' ? 'fait pousser la muraille' : 'bâtit le mur du village';
    if ((h.animT % 0.5) < dt) { Effets.ajouter(n === 1 ? 'copeaux' : 'poussiere', x, y - 0.2, { n: 1, r: 0.15 }); Son.jouer('marteau', x, y); }
    if (t.t - t.t0 > (1 + n * 0.45) / rendement(h)) {
      G.reserveMur.delete(i);
      if (!payer(v, Defenses.COUT[n])) return true;
      Defenses.poser(v, i, n); t.n = (t.n || 0) + 1; t.phase = 'chercher'; return t.n > 9;
    }
    return false;
  },
  // enfoncer une porte
  briser(h, t, dt) {
    const i = t.case; if (!M.mur[i] || !Defenses.fermee(h, i)) return true;
    { const c = G.vils.get(M.murVil[i]); if (c) c._siege = G.temps + 12; } // l'alerte est donnée : les portes se ferment
   
    const x = caseX(i) + 0.5, y = caseY(i) + 0.5; h.ch = null; h.act = 'enfonce la porte'; h.dir = x > h.x ? 1 : -1;
    if (dist(h.x, h.y, x, y) > 1.25) { h.cibleFine = { x: x + (h.x < x ? -0.75 : 0.75), y: h.y < y ? y - 0.5 : y + 0.5 }; h.anim = ''; return t.t > 6; }
    h.cibleFine = null; h.anim = 'hache';
    if (h.cdAttaque <= 0) { h.cdAttaque = 0.95; Defenses.frapper(i, forceAttaque(h) * [0, 0.42, 0.17, 0.08][Defenses.niv(i)], h.x, h.y); // à la hache, une porte de bois cède ; la pierre attend le bélier
      Son.jouer('hache', x, y); }
    return t.t > 30;
  },
  pousser(h, t, dt) {
    const e = G.engins.get(t.engin); if (!e) return true;
    ration(h, villageDe(h));
    h.act = { belier: 'pousse le bélier', catapulte: 'sert la catapulte', canon: 'sert le canon' }[e.type];
    const s = t.cote || (t.cote = h.id % 2 ? 1 : -1), bx = e.x - e.dir * (e.type === 'belier' ? 0.25 : 0.55), by = e.y + s * 0.34;
    const d = dist(h.x, h.y, bx, by);
    if (d > 2) { if (!t.r || t.t > t.r) { t.r = t.t + 1.2; h.ch = null; } aller(h, Math.floor(e.x), Math.floor(e.y), true); t.vitesse = 1.2; }
    else { h.ch = null; t.vitesse = 1; h.cibleFine = d > 0.08 ? { x: bx, y: by } : null; h.dir = e.dir; h.anim = e.marche ? '' : e.tir > 0 ? 'pointe' : 'pousse'; }
    return false;
  },
  // aller chercher à la forge ce qu'on a préparé pour soi
  recuperer(h, t) {
    const v = villageDe(h), b = v && G.bats.get(v.forge), p = v && v.pret && v.pret.find(q => q.hab === h.id);
    if (!p) return true;
    if (!b) { Equipement.donner(h, p.genre, p.o); v.pret.splice(v.pret.indexOf(p), 1); return true; }
    h.act = 'va chercher ' + Equipement.nomObjet(h, p.genre, p.o, true) + ' à la forge';
    const r = aller(h, b.porteX, b.porteY, true); if (r === 'echec') return true;
    if (r !== 'ok') return false;
    Equipement.donner(h, p.genre, p.o); v.pret.splice(v.pret.indexOf(p), 1);
    Ame.geste(h, p.genre === 'arme' ? 'brandit' : 'etire', 1.8); Ame.emouvoir(h, 'fierte', 6); Effets.ajouter('etincelles', h.x, h.y - 0.7, { n: 6 });
    Ame.dire(h, p.o.nom ? choisir([`« ${p.o.nom} ». Ça lui va bien.`, `Bonjour, ${p.o.nom}.`]) : choisir(p.genre === 'arme' ? ['Elle est lourde. C\'est rassurant.', 'Je ne sais pas si je veux m\'en servir.', 'Qui commence ?', 'Elle brille. Ça fait peur à qui, déjà ?'] : p.genre === 'armure' ? ['Ça gratte. Mais ça gratte vivant.', 'Frappe-moi, pour voir. Doucement.', 'Je ne peux plus lacer mes chaussures.'] : ['Un vrai outil ! Mon dos te remercie.', 'Regarde-moi ce tranchant.', 'Avec ça, je finis avant midi.']));
    return true;
  }
});
