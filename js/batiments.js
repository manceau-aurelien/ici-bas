'use strict';
// ===== Ici-Bas · bâtiments : définitions, pose, construction, destruction =====

const DEF_BAT = {
  centre: {
    w: 2, h: 2, cout: {}, pv: 120,
    noms: {
      humain: ['Feu de camp', 'Place du village', 'Maison commune', 'Hôtel de ville', 'Château'],
      sylvain: ['Feu de camp', 'Cercle de pierres', 'Arbre-conseil', 'Grand Arbre', 'Palais sylvestre'],
      nain: ['Feu de camp', 'Foyer du clan', 'Salle du clan', 'Grande Halle', 'Forteresse'],
      orque: ['Feu de camp', 'Totem', 'Hutte du chef', 'Grand Fort', 'Citadelle']
    }
  },
  maison: {
    w: 2, h: 2, pv: 60, cap: [4, 6, 8, 10],
    cout: [{ bois: 6 }, { bois: 14 }, { bois: 10, pierre: 14 }, { bois: 12, pierre: 20, fer: 3 }],
    noms: {
      humain: ['Hutte', 'Maison', 'Maison de pierre', 'Maison à étages'],
      sylvain: ['Cabane', 'Maison ronde', 'Maison-arbre', 'Arbre à lanternes'],
      nain: ['Abri', 'Maison de pierre', 'Demeure taillée', 'Palais de roche'],
      orque: ['Tente', 'Hutte', 'Longue hutte', 'Hutte de fer']
    }
  },
  grenier: { w: 2, h: 2, pv: 70, cout: { bois: 16 }, nom: 'Grenier' },
  ponton: { w: 1, h: 1, pv: 30, cout: { bois: 8 }, nom: 'Ponton de pêche' },
  mine: { w: 2, h: 2, pv: 90, cout: { bois: 18 }, nom: 'Mine' },
  forge: { w: 2, h: 2, pv: 80, cout: { bois: 14, pierre: 14 }, nom: 'Forge' },
  temple: { w: 2, h: 2, pv: 100, cout: { bois: 18, pierre: 26 }, noms: { humain: 'Chapelle', sylvain: 'Sanctuaire', nain: 'Temple de la Roche', orque: 'Autel des ancêtres' } },
  tour: { w: 1, h: 1, pv: 90, cout: { bois: 10, pierre: 12 }, noms: { humain: ['Tour de guet', 'Tour à baliste', 'Tour à canon'] } },
  moulin: { w: 2, h: 2, pv: 70, cout: { bois: 22, pierre: 8 }, nom: 'Moulin' },
  ecole: { w: 2, h: 2, pv: 80, cout: { bois: 20, pierre: 16 }, nom: 'École' },
  atelier: { w: 2, h: 2, pv: 120, cout: { bois: 14, pierre: 24, fer: 8 }, nom: 'Atelier à vapeur' },
  geole: { w: 2, h: 1, pv: 90, cout: { bois: 9 }, noms: { humain: 'Geôle', sylvain: 'Enclos de repos', nain: 'Cellule de pierre', orque: 'Cage' } },
  arene: { w: 5, h: 4, pv: 280, cout: { bois: 38, pierre: 12 }, noms: { humain: 'Arène', sylvain: 'Clairière des joutes', nain: 'Cercle de pierre', orque: 'Fosse de combat' } },
  caserne: { w: 2, h: 2, pv: 110, cout: { bois: 26, pierre: 18 }, nom: 'Caserne' },
  port: { w: 2, h: 2, pv: 80, cout: { bois: 34 }, nom: 'Chantier naval' }
};

function nomBatiment(b) {
  const d = DEF_BAT[b.type];
  if (d.noms) {
    const n = d.noms[b.race] || d.noms.humain;
    return Array.isArray(n) ? n[Math.min(b.niv, n.length - 1)] : n;
  }
  return d.nom;
}
function coutBatiment(type, niv = 0) { const c = DEF_BAT[type].cout; return Array.isArray(c) ? c[niv] : c; }
function capacite(b) { return b.type === 'maison' ? DEF_BAT.maison.cap[b.niv] + (b.race === 'orque' ? 1 : 0) : 0; }

function creerBatiment(type, v, x, y, niv = 0, fini = false) {
  const d = DEF_BAT[type];
  const b = {
    id: nouvelId(), type, vil: v ? v.id : 0, race: v ? v.race : 'humain', x, y, w: d.w, h: d.h, niv,
    prog: fini ? 1 : 0, pv: d.pv * (1 + niv * 0.4), pvMax: d.pv * (1 + niv * 0.4), habitants: [], enFeu: 0,
    cree: G.temps, porteX: x + Math.floor(d.w / 2), porteY: y + d.h, amelio: false
  };
  const bloque = type !== 'ponton' && type !== 'arene'; // on marche sur le sable de l'arène
  for (let yy = y; yy < y + d.h; yy++) for (let xx = x; xx < x + d.w; xx++) {
    const i = idx(xx, yy);
    const o = objetSur(i);
    if (o && G.objets.has(o.id)) {
      if (o.type === 'arbre' && v && !o.brule) v.res.bois += Math.round((ESPECES_ARBRE[o.esp].bois) * o.taille);
      retirerObjet(o);
    }
    M.occ[i] = b.id;
    if (bloque) M.bloc[i] = 1;
    if (M.champ[i]) { M.champ[i] = 0; M.champEtat[i] = 0; }
  }
  G.bats.set(b.id, b);
  if (v) v.bats.push(b.id);
  return b;
}

function detruireBatiment(b, cause) {
  if (!G.bats.has(b.id)) return;
  G.bats.delete(b.id);
  for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) {
    if (!dans(xx, yy)) continue;
    const i = idx(xx, yy);
    if (M.occ[i] === b.id) M.occ[i] = 0;
    M.bloc[i] = 0;
  }
  const v = G.vils.get(b.vil);
  if (v) {
    v.bats = v.bats.filter(id => id !== b.id);
    if (b.type === 'centre' && cause) noter(`Le cœur ${de_(v.nom)} a été ${cause.replace('détruit', 'détruit')}.`, { type: 'catastrophe', x: b.x + 1, y: b.y + 1, imp: 1 });
    else if (cause && b.prog >= 1 && b.type !== 'maison' && b.type !== 'ponton') noter(`${premiereMaj(nomBatiment(b))} ${de_(v.nom)} : ${cause}.`, { type: 'catastrophe', x: b.x + 1, y: b.y + 1 });
  }
  for (const hid of b.habitants) { const h = G.habs.get(hid); if (h && h.maison === b.id) { h.maison = 0; if (h.dedans === b.id) sortir(h); } }
  for (const h of G.habs.values()) if (h.dedans === b.id) sortir(h);
  // décombres
  if (b.prog > 0.2 && b.type !== 'ponton') {
    const o = { id: nouvelId(), type: 'decombres', i: -1, x: b.x + b.w / 2, y: b.y + b.h - 0.2, w: b.w, t: AN * 1.5, v: hasardEntier(0, 2) };
    G.objets.set(o.id, o);
  }
  Effets.ajouter('poussiere', b.x + b.w / 2, b.y + b.h / 2, { n: 14, r: b.w * 0.6 });
}

// --- Choix d'un emplacement ---
function emplacementValide(type, x, y, v) {
  const d = DEF_BAT[type];
  if (x < 1 || y < 1 || x + d.w >= M.W - 1 || y + d.h >= M.H - 2) return false;
  const tMin = type === 'mine' ? TY.SABLE : TY.SABLE, tMax = type === 'mine' ? TY.MONT : TY.COLLINE;
  for (let yy = y - 1; yy <= y + d.h; yy++) for (let xx = x - 1; xx <= x + d.w; xx++) {
    const i = idx(xx, yy);
    if (M.mur[i] || M.murVil[i]) return false; // un mur, ou la place réservée à un mur
    const dedans = xx >= x && xx < x + d.w && yy >= y && yy < y + d.h;
    if (dedans) {
      const t = M.type[i];
      if (t < tMin || t > tMax) return false;
      if (M.bloc[i] || M.champ[i]) return false;
      const o = objetSur(i);
      if (o && (G.bats.has(o.id) || o.type === 'tombe' || (o.type === 'rocher' && o.q > 14))) return false;
      if (v && M.terr[i] && M.terr[i] !== v.id) return false;
      if (M.usure[i] > 0.55 && type !== 'centre') return false; // on ne bâtit pas sur les chemins
      if (G.feux.has(i)) return false;
    } else if (M.bloc[i]) return false; // une case libre autour
  }
  const porte = idx(x + Math.floor(d.w / 2), y + d.h);
  if (!marchable(porte) || M.champ[porte]) return false;
  if (v) {
    const cx = x + d.w / 2, cy = y + d.h / 2;
    if (type !== 'centre' && dist2(cx, cy, v.x, v.y) < 9) return false; // la place reste libre
    if (v.cimetiere && dist2(cx, cy, v.cimetiere.x, v.cimetiere.y) < 6) return false;
  }
  return true;
}

function trouverEmplacement(v, type, rayonMax) {
  const d = DEF_BAT[type];
  rayonMax = rayonMax || v.rayon + (type === 'arene' ? 6 : 1);
  if (type === 'ponton' || type === 'port') return trouverEmplacementRivage(v, type, rayonMax);
  let meilleur = null, best = -Infinity;
  const essais = type === 'arene' ? 260 : 90, ileV = M.ile[caseDe(v.x, v.y)];
  for (let k = 0; k < essais; k++) {
    const a = alea() * Math.PI * 2;
    const r = 2.2 + Math.pow(alea(), 0.8) * rayonMax;
    const x = Math.round(v.x + Math.cos(a) * r - d.w / 2), y = Math.round(v.y + Math.sin(a) * r * 0.85 - d.h / 2);
    if (!emplacementValide(type, x, y, v)) continue;
    if (type === 'arene' && M.ile[idx(x + 2, y + d.h)] !== ileV) continue;
    let s = -dist(x + d.w / 2, y + d.h / 2, v.x, v.y);
    if (type === 'mine') { // près des rochers
      let roches = 0;
      for (let yy = y - 3; yy <= y + d.h + 3; yy++) for (let xx = x - 3; xx <= x + d.w + 3; xx++)
        if (dans(xx, yy)) { const o = objetSur(idx(xx, yy)); if (o && o.type === 'rocher') roches++; if (M.type[idx(xx, yy)] >= TY.COLLINE) roches += 0.3; }
      s += roches * 2;
    }
    if (type === 'grenier' || type === 'temple' || type === 'forge') s *= 0.6;
    if (s > best) { best = s; meilleur = { x, y }; }
  }
  return meilleur;
}

function trouverEmplacementRivage(v, type, rayonMax) {
  // ponton : case d'eau peu profonde qui touche la terre, près du village
  let meilleur = null, best = -Infinity;
  const r = Math.ceil(rayonMax + 3);
  for (let yy = Math.floor(v.y - r); yy <= v.y + r; yy++) for (let xx = Math.floor(v.x - r); xx <= v.x + r; xx++) {
    if (!dans(xx, yy)) continue;
    const i = idx(xx, yy);
    if (type === 'ponton') {
      if (M.alt[i] >= 0 || M.alt[i] < NIV.PROF || M.occ[i]) continue;
      // une case de terre libre à côté (le quai)
      let quai = -1;
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
        const nx = xx + dx, ny = yy + dy;
        if (dans(nx, ny) && marchable(idx(nx, ny)) && (!M.terr[idx(nx, ny)] || M.terr[idx(nx, ny)] === v.id)) { quai = idx(nx, ny); break; }
      }
      if (quai < 0) continue;
      let eau = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dans(xx + dx, yy + dy) && estEau(idx(xx + dx, yy + dy))) eau++;
      const s = eau * 0.6 - dist(xx, yy, v.x, v.y) + M.poisson[i] * 3;
      if (s > best) { best = s; meilleur = { x: xx, y: yy, quai }; }
    } else {
      // port : 2x2 sur la terre, au bord de l'eau
      if (!emplacementValide('port', xx, yy, v)) continue;
      let eau = 0;
      for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 2; dx++) if (dans(xx + dx, yy + dy) && estEau(idx(xx + dx, yy + dy))) eau++;
      if (eau < 2) continue;
      const s = eau - dist(xx, yy, v.x, v.y) * 0.5;
      if (s > best) { best = s; meilleur = { x: xx, y: yy }; }
    }
  }
  return meilleur;
}

function poserBatiment(v, type, empl, niv = 0, fini = false) {
  const b = creerBatiment(type, v, empl.x, empl.y, niv, fini);
  if (type === 'ponton') { b.porteX = caseX(empl.quai); b.porteY = caseY(empl.quai); }
  if (type === 'port') {
    // la porte côté terre, l'eau côté mer
    let best = -1;
    for (let yy = b.y - 1; yy <= b.y + b.h; yy++) for (let xx = b.x - 1; xx <= b.x + b.w; xx++) {
      if (!dans(xx, yy)) continue;
      const i = idx(xx, yy);
      if (estEau(i) && best < 0) best = i;
    }
    b.eau = best;
  }
  return b;
}

// Coût payé à la pose
function payer(v, cout) {
  for (const k in cout) if ((v.res[k] || 0) < cout[k]) return false;
  for (const k in cout) v.res[k] -= cout[k];
  return true;
}
