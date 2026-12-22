'use strict';
// ===== Ici-Bas · dessin des âges : enceintes, portes, routes pavées, lanternes, moulins, engins, ballons, armes et armures =====

const Ages = (() => {
  const TRAIT = '#2a1e18';
  let ctx = null;
  const S = () => SPR.S;

  // ================= les enceintes =================
  // trois matières (bois, pierre, bastion) et quatre peuples ; un segment par case, qui se raccorde à ses voisins
  const cache = new Map();
  function toile(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // forme : 'h' (le mur court de gauche à droite), 'v' (de haut en bas), 'x' (angle ou pilier) ; ph, pv : porte
  function segment(race, n, forme, vr) {
    const cle = race + n + forme + vr; let s = cache.get(cle); if (s) return s;
    const c = toile(64 + 24, 64 + 84), x = c.getContext('2d'); x.translate(12, 84); x.lineJoin = 'round'; x.lineCap = 'round';
    peindre(x, race, n, forme, vr); s = { c, ax: 12, ay: 84 }; cache.set(cle, s); return s;
  }
  const P = { humain: ['#b9b2a6', '#8e877c', '#d2cbbf'], nain: ['#958e86', '#6b655e', '#b5aea5'], orque: ['#6e6258', '#453c35', '#8d8074'], sylvain: ['#5f8f4a', '#35602f', '#86b968'] };
  function peindre(x, race, n, forme, vr) {
    const r = creerAlea(vr * 97 + n * 13 + race.length), porte = forme[0] === 'p', dir = porte ? forme[1] : forme;
    const y0 = 34; // la ligne du mur, au milieu de la case
    const ombre = () => { x.fillStyle = 'rgba(20,18,10,0.28)'; x.beginPath(); x.ellipse(32, y0 + 8, dir === 'v' ? 17 : 36, dir === 'v' ? 32 : 9, 0, 0, 7); x.fill(); };
    if (!porte) ombre();
    if (race === 'sylvain') { // haie d'épines, puis racines géantes, puis forêt-rempart
      const h = [0, 34, 50, 64][n], pts = dir === 'v' ? [[32, 4], [32, 20], [32, 36], [32, 52]] : dir === 'x' ? [[14, y0], [32, y0 - 6], [50, y0], [32, y0 + 8]] : [[4, y0], [20, y0 - 2], [38, y0 + 1], [56, y0 - 1]];
      if (porte) { arche(x, dir, y0, h, '#6b4a2a', '#4a321c', () => { }); feuillage(x, dir === 'v' ? [[32, -h * 0.9 + 10], [30, -h * 0.9 + 44]] : [[8, y0 - h], [56, y0 - h], [32, y0 - h - 8]], 15, r); return; }
      if (n > 1) { x.strokeStyle = TRAIT; x.lineWidth = 13; for (let pass = 0; pass < 2; pass++) { x.strokeStyle = pass ? '#7a5a38' : TRAIT; x.lineWidth = pass ? 9 : 12; for (let k = 0; k < 3; k++) { const a = pts[k], b = pts[k + 1] || pts[0]; x.beginPath(); x.moveTo(a[0], a[1] + 4); x.quadraticCurveTo((a[0] + b[0]) / 2 + (k % 2 ? 8 : -8), (a[1] + b[1]) / 2 - h * 0.9, b[0], b[1] + 4); x.stroke(); } } }
      feuillage(x, pts.map(p => [p[0], p[1] - h * 0.45]).concat(pts.map(p => [p[0] + 6, p[1] - h * 0.85])), n === 1 ? 12 : 14, r);
      x.strokeStyle = '#e8dcc0'; x.lineWidth = 1.4; for (let k = 0; k < 7; k++) { const p = pts[k % pts.length], ex = p[0] + (r() - 0.5) * 22, ey = p[1] - h * (0.25 + r() * 0.7); x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex + (r() - 0.5) * 9, ey - 7); x.stroke(); }
      if (n === 3) for (let k = 0; k < 3; k++) { x.fillStyle = '#fff2b0'; x.beginPath(); x.arc(10 + k * 22, y0 - h - 4 + r() * 10, 2.6, 0, 7); x.fill(); }
      return;
    }
    if (n === 1) { // pieux de bois
      const h = race === 'orque' ? 42 : 36, C = race === 'orque' ? ['#6b4c30', '#4a3320'] : ['#96704a', '#6b4d30'];
      if (porte) { arche(x, dir, y0, h + 8, C[0], C[1], null, race); return; }
      const poser = (px, py) => { const hh = h + (r() - 0.5) * 7; x.fillStyle = C[0]; x.strokeStyle = TRAIT; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px - 4.6, py + 6); x.lineTo(px - 4.6, py - hh + 7); x.lineTo(px, py - hh); x.lineTo(px + 4.6, py - hh + 7); x.lineTo(px + 4.6, py + 6); x.closePath(); x.fill(); x.stroke(); x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(px + 1, py - hh + 8, 3, hh - 3); if (race === 'orque' && r() < 0.3) { x.fillStyle = '#e6dcc0'; x.beginPath(); x.moveTo(px - 3, py - hh + 9); x.lineTo(px - 9, py - hh + 1); x.lineTo(px, py - hh + 6); x.fill(); x.stroke(); } };
      if (dir === 'v') for (let k = 0; k < 8; k++) poser(32 + (k % 2 ? 1.5 : -1.5), -2 + k * 8.2); else if (dir === 'x') { for (const [px, py] of [[24, y0 - 5], [33, y0 - 6], [41, y0 - 4], [22, y0 + 2], [31, y0 + 3], [40, y0 + 3]]) poser(px, py); } else for (let k = 0; k < 7; k++) poser(4 + k * 9.4, y0 + (k % 2 ? 1 : -1));
      x.strokeStyle = C[1]; x.lineWidth = 3; if (dir === 'h') { x.beginPath(); x.moveTo(0, y0 - 12); x.lineTo(64, y0 - 12); x.stroke(); }
      return;
    }
    // pierre (2) et bastions (3)
    const [cl, so, ha] = P[race], h = n === 3 ? 58 : 44, e = n === 3 ? 13 : 9; // e : demi-épaisseur vue de dessus
    if (porte) { arche(x, dir, y0, h + 10, cl, so, null, race, n); return; }
    const face = (fx, fy, fw, fh) => { x.fillStyle = cl; x.strokeStyle = TRAIT; x.lineWidth = 1.7; x.fillRect(fx, fy, fw, fh); x.save(); x.beginPath(); x.rect(fx, fy, fw, fh); x.clip(); x.strokeStyle = 'rgba(40,34,28,0.36)'; x.lineWidth = 1.1; const g = race === 'nain' ? 13 : 9; for (let q = 0, yy = fy + fh; yy > fy; yy -= g, q++) { x.beginPath(); x.moveTo(fx, yy); x.lineTo(fx + fw, yy); x.stroke(); for (let xx = fx + (q % 2) * g; xx < fx + fw; xx += g * 1.9) { x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx, yy - g); x.stroke(); } } x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(fx, fy + fh * 0.7, fw, fh * 0.3); x.restore(); x.strokeRect(fx, fy, fw, fh); };
    const creneau = (cx, cy) => { x.fillStyle = ha; x.strokeStyle = TRAIT; x.lineWidth = 1.4; if (race === 'orque') { x.fillStyle = '#e2d8bc'; x.beginPath(); x.moveTo(cx - 4, cy); x.lineTo(cx + (vr % 2 ? 3 : -3), cy - 15); x.lineTo(cx + 5, cy); x.closePath(); x.fill(); x.stroke(); } else { x.fillRect(cx - 4.5, cy - 8, 9, 9); x.strokeRect(cx - 4.5, cy - 8, 9, 9); } };
    if (dir === 'v') { // vu de dessus : le chemin de ronde entre deux parapets
      const l = e + 4; face(32 - l, 64 - h, l * 2, h); x.fillStyle = eclaircir(ha, 0.12); x.fillRect(32 - l, -h - 1, l * 2, 66); x.fillStyle = 'rgba(60,50,40,0.16)'; for (let k = 0; k < 4; k++) x.fillRect(32 - l + 4, -h + 5 + k * 16, l * 2 - 8, 1.6);
      x.fillStyle = so; x.fillRect(32 + l - 4, -h - 1, 4, 66); x.strokeStyle = TRAIT; x.lineWidth = 1.7; x.beginPath(); x.moveTo(32 - l, -h - 1); x.lineTo(32 - l, 65 - h); x.moveTo(32 + l, -h - 1); x.lineTo(32 + l, 65 - h); x.stroke();
      if (race === 'orque') for (let k = 0; k < 3; k++) { creneau(32 - l + 1, -h + 8 + k * 22); creneau(32 + l - 1, -h + 8 + k * 22); } else for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { x.fillStyle = ha; x.lineWidth = 1.3; x.fillRect(32 + s * (l - 1) - 4, -h - 1 + k * 21.4, 8, 10); x.strokeRect(32 + s * (l - 1) - 4, -h - 1 + k * 21.4, 8, 10); }
    }
    else if (dir === 'x') { // une tourelle d'angle
      const l = e + 6; x.fillStyle = cl; face(32 - l, y0 + 8 - h - 8, l * 2, h + 8); x.fillStyle = ha; x.beginPath(); x.ellipse(32, y0 - h, l, 6, 0, 0, 7); x.fill(); x.stroke(); for (let k = -1; k <= 1; k++) creneau(32 + k * (l - 3), y0 - h + 1); if (n === 3) { x.fillStyle = '#241c16'; x.fillRect(29, y0 - h * 0.62, 6, 9); }
    } else { x.fillStyle = ha; x.fillRect(0, y0 - h - 2, 64, e + 3); face(0, y0 + 8 - h, 64, h); for (let k = 0; k < 4; k++) creneau(8 + k * 16, y0 - h + 2); if (n === 3 && vr % 3 === 0) { x.fillStyle = '#241c16'; x.beginPath(); x.arc(32, y0 - h * 0.4, 5, 0, 7); x.fill(); x.fillStyle = '#4a4a50'; x.beginPath(); x.arc(32, y0 - h * 0.4, 3, 0, 7); x.fill(); } }
    if (race === 'nain' && n >= 2 && dir !== 'v') { x.strokeStyle = '#d6b040'; x.lineWidth = 2; x.beginPath(); x.moveTo(dir === 'x' ? 16 : 0, y0 + 13 - h); x.lineTo(dir === 'x' ? 48 : 64, y0 + 13 - h); x.stroke(); }
  }
  function feuillage(x, pts, rr, r) {
    for (const [px, py] of pts) { x.fillStyle = TRAIT; x.beginPath(); x.arc(px, py, rr + 1.6, 0, 7); x.fill(); }
    for (const [px, py] of pts) { x.fillStyle = '#4f8a46'; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); }
    for (const [px, py] of pts) { x.fillStyle = r() < 0.5 ? '#6fae5a' : '#62a052'; x.beginPath(); x.arc(px - rr * 0.25, py - rr * 0.3, rr * 0.55, 0, 7); x.fill(); }
  }
  // la porte : deux piliers, un linteau, et des battants dessinés à part (ouverts ou fermés)
  function arche(x, dir, y0, h, cl, so, _, race, n) {
    x.strokeStyle = TRAIT; x.lineWidth = 1.8;
    if (dir === 'v') { for (const py of [2, 62]) { x.fillStyle = 'rgba(20,18,10,0.25)'; x.beginPath(); x.ellipse(32, py + 5, 14, 6, 0, 0, 7); x.fill(); x.fillStyle = cl; x.fillRect(23, py - h, 18, h + 3); x.strokeRect(23, py - h, 18, h + 3); x.fillStyle = so; x.fillRect(35, py - h + 2, 5, h - 1); } x.fillStyle = cl; x.fillRect(25, 2 - h, 14, 60); x.strokeRect(25, 2 - h, 14, 60); }
    else { for (const px of [1, 49]) { x.fillStyle = 'rgba(20,18,10,0.25)'; x.beginPath(); x.ellipse(px + 7, y0 + 7, 11, 5, 0, 0, 7); x.fill(); x.fillStyle = cl; x.fillRect(px, y0 + 6 - h, 14, h); x.strokeRect(px, y0 + 6 - h, 14, h); x.fillStyle = so; x.fillRect(px + 9, y0 + 8 - h, 4, h - 3); } x.fillStyle = cl; x.fillRect(-2, y0 - h - 2, 68, 13); x.strokeRect(-2, y0 - h - 2, 68, 13); if (n) for (let k = 0; k < 5; k++) { x.fillRect(-1 + k * 14, y0 - h - 10, 9, 9); x.strokeRect(-1 + k * 14, y0 - h - 10, 9, 9); }
      if (race === 'orque') { x.fillStyle = '#e6dcc0'; x.beginPath(); x.moveTo(20, y0 - h + 2); x.lineTo(32, y0 - h - 18); x.lineTo(44, y0 - h + 2); x.closePath(); x.fill(); x.stroke(); } }
  }
  const mur = i => (M.mur[i] & 7) > 0;
  function dessinerMur(i, z, t) {
    const v = G.vils.get(M.murVil[i]), race = v ? v.race : 'humain', n = M.mur[i] & 7, porte = (M.mur[i] & 8) !== 0, x = caseX(i), y = caseY(i), k = z / S();
    const g = mur(i - 1), d = mur(i + 1), h = mur(i - M.W), b = mur(i + M.W), H = (g ? 1 : 0) + (d ? 1 : 0), V = (h ? 1 : 0) + (b ? 1 : 0);
    let dir; if (porte) dir = V > H || (H === 0 && !(mur(i - M.W - 1) || mur(i - M.W + 1) || mur(i + M.W - 1) || mur(i + M.W + 1))) ? 'v' : 'h'; else dir = H && !V ? 'h' : V && !H ? 'v' : 'x';
    if (porte && H === 0 && V === 0) { const diagG = mur(i - M.W - 1) || mur(i + M.W - 1), diagD = mur(i - M.W + 1) || mur(i + M.W + 1); dir = diagG && diagD ? 'h' : 'v'; }
    const s = segment(race, n, (porte ? 'p' : '') + dir, porte ? 0 : (x * 7 + y * 13) % 4), [sx, sy] = Rendu.versEcran(x, y);
    // en biais : un pan de mur relie les deux cases, et l'on ne pose une tourelle que de loin en loin
    const biais = (dx, dy) => { const j = i + dy * M.W + dx; return mur(j) && !mur(i + dx) && !mur(i + dy * M.W); };
    const bas = biais(1, 1) ? 1 : biais(-1, 1) ? -1 : 0, haut = biais(1, -1) || biais(-1, -1), droit = !porte && H + V === 0 && (bas || haut) && (race === 'sylvain' ? false : (x * 3 + y * 5) % 7 !== 0);
    if (bas) pan(race, n, sx + 32 * k, sy + 40 * k, bas * z, k);
    if (droit) { fissures(i, n, sx, sy, k, z); return; }
    const ouvre = porte && !assiegee(v);
    if (porte && !ouvre) battants(dir, race, n, sx, sy, k, M.murPv[i] / (MUR_PV[n] || 1));
    ctx.drawImage(s.c, sx - s.ax * k, sy - s.ay * k, s.c.width * k, s.c.height * k);
    if (porte && ouvre && dir === 'h' && z > 18) { ctx.fillStyle = 'rgba(30,20,12,0.35)'; ctx.fillRect(sx + 15 * k, sy + 38 * k - 40 * k, 5 * k, 40 * k); ctx.fillRect(sx + 44 * k, sy - 2 * k, 5 * k, 40 * k); }
    fissures(i, n, sx, sy, k, z);
  }
  function pan(race, n, ax, ay, dx, k) { // un pan de mur de (ax, ay) vers la case en diagonale, une rangée plus bas
    if (race === 'sylvain') { const s = segment(race, n, 'x', 1); ctx.drawImage(s.c, ax + dx * 0.5 - (s.ax + 32) * k, ay + 32 * k - (s.ay + 40) * k, s.c.width * k, s.c.height * k); return; }
    const h = [0, race === 'orque' ? 42 : 36, 44, 58][n] * k, by = ay + 64 * k, bx = ax + dx, [cl, so, ha] = n === 1 ? (race === 'orque' ? ['#6b4c30', '#4a3320', '#7a5a3a'] : ['#96704a', '#6b4d30', '#a8825a']) : P[race], ep = (n === 1 ? 5 : n === 3 ? 13 : 10) * k;
    ctx.fillStyle = 'rgba(20,18,10,0.25)'; ctx.beginPath(); ctx.moveTo(ax - ep, ay); ctx.lineTo(ax + ep, ay); ctx.lineTo(bx + ep * 1.6, by + 4 * k); ctx.lineTo(bx - ep * 1.6, by + 4 * k); ctx.fill();
    ctx.strokeStyle = TRAIT; ctx.lineWidth = Math.max(1, 1.6 * k); ctx.lineJoin = 'round';
    // le dessus, puis la face tournée vers nous
    ctx.fillStyle = cl; ctx.beginPath(); ctx.moveTo(ax - ep, ay - h); ctx.lineTo(ax + ep, ay - h); ctx.lineTo(bx + ep, by - h); ctx.lineTo(bx + ep, by); ctx.lineTo(bx - ep, by); ctx.lineTo(bx - ep, by - h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dx > 0 ? so : cl; ctx.beginPath(); const e = dx > 0 ? -ep : ep; ctx.moveTo(ax + e, ay - h); ctx.lineTo(bx + e, by - h); ctx.lineTo(bx + e, by); ctx.lineTo(ax + e, ay); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (n > 1) { ctx.fillStyle = eclaircir(ha, 0.1); ctx.beginPath(); ctx.moveTo(ax - ep, ay - h); ctx.lineTo(ax + ep, ay - h); ctx.lineTo(bx + ep, by - h); ctx.lineTo(bx - ep, by - h); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    const m = n === 1 ? 6 : 4; for (let q = 0; q < m; q++) { const f = (q + 0.5) / m, px = lerp(ax, bx, f) + (n === 1 ? 0 : e), py = lerp(ay, by, f) - h; if (n === 1 || race === 'orque') { ctx.fillStyle = n === 1 ? ha : '#e2d8bc'; ctx.beginPath(); ctx.moveTo(px - 4.5 * k, py + 3 * k); ctx.lineTo(px, py - (n === 1 ? 7 : 12) * k); ctx.lineTo(px + 4.5 * k, py + 3 * k); ctx.closePath(); ctx.fill(); ctx.stroke(); } else { ctx.fillStyle = ha; ctx.fillRect(px - 4 * k, py - 6 * k, 8 * k, 9 * k); ctx.strokeRect(px - 4 * k, py - 6 * k, 8 * k, 9 * k); } }
  }
  function fissures(i, n, sx, sy, k, z) {
    const pv = M.murPv[i] / (MUR_PV[n] || 1);
    if (pv < 0.8 && z > 14) { ctx.strokeStyle = 'rgba(30,22,16,0.8)'; ctx.lineWidth = Math.max(1, 1.8 * k); ctx.beginPath(); ctx.moveTo(sx + 24 * k, sy + 2 * k); ctx.lineTo(sx + 32 * k, sy + 14 * k); ctx.lineTo(sx + 26 * k, sy + 24 * k); if (pv < 0.45) { ctx.moveTo(sx + 42 * k, sy); ctx.lineTo(sx + 38 * k, sy + 16 * k); ctx.lineTo(sx + 48 * k, sy + 28 * k); } ctx.stroke(); }
  }
  function assiegee(v) { return !!(v && v._siege > G.temps); }
  function battants(dir, race, n, sx, sy, k, pv) {
    const c = n === 1 ? '#7c5a38' : '#5e4530', hh = n === 1 ? 36 : 46;
    ctx.fillStyle = c; ctx.strokeStyle = TRAIT; ctx.lineWidth = Math.max(1, 1.6 * k);
    if (dir === 'h') { ctx.fillRect(sx + 14 * k, sy + (38 - hh) * k, 36 * k, hh * k); ctx.strokeRect(sx + 14 * k, sy + (38 - hh) * k, 36 * k, hh * k); ctx.beginPath(); ctx.moveTo(sx + 32 * k, sy + (38 - hh) * k); ctx.lineTo(sx + 32 * k, sy + 38 * k); ctx.stroke(); ctx.strokeStyle = n === 1 ? '#4a3420' : '#9aa0aa'; ctx.lineWidth = 3 * k; for (const q of [0.3, 0.7]) { ctx.beginPath(); ctx.moveTo(sx + 15 * k, sy + (38 - hh * q) * k); ctx.lineTo(sx + 49 * k, sy + (38 - hh * q) * k); ctx.stroke(); } }
    else { ctx.fillRect(sx + 28 * k, sy + (8 - hh) * k, 8 * k, (hh + 46) * k); ctx.strokeRect(sx + 28 * k, sy + (8 - hh) * k, 8 * k, (hh + 46) * k); }
  }
  // tri en profondeur : chaque segment visible devient une entrée de la liste
  function collecter(entree) {
    const c = Rendu.cam, x0 = Math.max(0, Math.floor(c.x0) - 1), x1 = Math.min(M.W - 1, Math.ceil(c.x1) + 1), y0 = Math.max(0, Math.floor(c.y0) - 1), y1 = Math.min(M.H - 1, Math.ceil(c.y1) + 2);
    if (G.versionMur !== undefined || G.vils.size) for (let y = y0; y <= y1; y++) for (let x = x0, i = y * M.W + x0; x <= x1; x++, i++) if (M.mur[i]) entree('m', i, x + 0.5, y + 0.62);
    if (G.engins) for (const e of G.engins.values()) { const a = Rendu.alpha, x = e.px + (e.x - e.px) * a, y = e.py + (e.y - e.py) * a; if (Rendu.visible(x, y, 2)) entree('g', e, x, y); }
  }

  // ================= routes pavées, lanternes, moulins, ballons =================
  let pave = null;
  function dessinerSol(z) {
    if (z < 12) return;
    if (!pave) { // des pavés aux bords estompés, qui se fondent avec la case voisine
      pave = [];
      for (let v = 0; v < 3; v++) {
        const c = toile(96, 96), x = c.getContext('2d'), r = creerAlea(v + 5);
        x.shadowColor = 'rgba(148,134,112,0.9)'; x.shadowBlur = 14; x.fillStyle = 'rgba(148,134,112,0.72)'; SPR.rectArrondi(x, 14, 14, 68, 68, 16); x.fill(); x.shadowBlur = 0;
        for (let k = 0; k < 74; k++) { const px = 5 + r() * 86, py = 5 + r() * 86, bord = Math.max(Math.abs(px - 48), Math.abs(py - 48)); if (bord > 33 && r() < (bord - 33) / 11) continue; const a = 3.4 + r() * 3.2; x.fillStyle = ['#b7ae9e', '#a49b8c', '#c6bdad', '#978e80'][(r() * 4) | 0]; x.strokeStyle = 'rgba(70,58,44,0.55)'; x.lineWidth = 1.1; x.beginPath(); x.ellipse(px, py, a * 1.25, a * 0.85, r() * 3, 0, 7); x.fill(); x.stroke(); }
        pave.push(c);
      }
    }
    for (const v of G.vils.values()) {
      if (!v.savoirs || !v.savoirs.roues || !Rendu.visible(v.x, v.y, v.rayon + 2)) continue;
      const R = Math.ceil(v.rayon);
      for (let y = Math.max(0, Math.floor(v.y) - R); y <= Math.min(M.H - 1, v.y + R); y++) for (let x = Math.max(0, Math.floor(v.x) - R); x <= Math.min(M.W - 1, v.x + R); x++) {
        const i = y * M.W + x; if (M.usure[i] < 0.42 || M.terr[i] !== v.id || M.bloc[i] || M.alt[i] < 0 || !Rendu.visible(x + 0.5, y + 0.5, 1)) continue;
        const [sx, sy] = Rendu.versEcran(x, y); ctx.globalAlpha = clamp((M.usure[i] - 0.42) * 4, 0, 0.92); ctx.drawImage(pave[(x * 5 + y * 3) % 3], sx - z * 0.25, sy - z * 0.25, z * 1.5, z * 1.5);
      }
    }
    ctx.globalAlpha = 1;
  }
  // les réverbères : le long des chemins, tous les quelques pas
  const lampes = new Map();
  function lampesDe(v) {
    let l = lampes.get(v.id); if (l && G.temps - l.t < 60 && l.t <= G.temps) return l.l;
    const r = []; const R = Math.ceil(v.rayon * 0.85);
    for (let y = Math.max(1, Math.floor(v.y) - R); y <= Math.min(M.H - 2, v.y + R); y++) for (let x = Math.max(1, Math.floor(v.x) - R); x <= Math.min(M.W - 2, v.x + R); x++) { const i = y * M.W + x; if (M.usure[i] < 0.3 || M.usure[i] > 0.85 || M.bloc[i] || M.mur[i] || M.occ[i] || M.champ[i] || M.terr[i] !== v.id) continue; if (r.some(q => dist2(q.x, q.y, x + 0.12, y + 0.7) < 7)) continue; r.push({ x: x + 0.12, y: y + 0.7 }); if (r.length > 16) break; }
    lampes.set(v.id, { t: G.temps, l: r }); return r;
  }
  function collecterLampes(entree) { for (const v of G.vils.values()) if (v.savoirs && v.savoirs.lanternes && Rendu.visible(v.x, v.y, v.rayon)) for (const p of lampesDe(v)) if (Rendu.visible(p.x, p.y, 1)) entree('l', v, p.x, p.y); }
  function lampe(v, x, y, z) {
    const [sx, sy] = Rendu.versEcran(x, y), k = z / S(), n = Rendu.lumiereDuJour().n;
    ctx.strokeStyle = TRAIT; ctx.lineWidth = 4 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - 42 * k); ctx.stroke(); ctx.strokeStyle = v.race === 'sylvain' ? '#6a8a4a' : '#4a4038'; ctx.lineWidth = 2.4 * k; ctx.stroke();
    ctx.fillStyle = n > 0.2 ? '#ffe9a0' : '#e8dcc0'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.4 * k; ctx.beginPath(); if (v.race === 'sylvain') ctx.arc(sx, sy - 46 * k, 6 * k, 0, 7); else ctx.rect(sx - 5 * k, sy - 53 * k, 10 * k, 12 * k); ctx.fill(); ctx.stroke();
    if (v.race !== 'sylvain') { ctx.fillStyle = '#3a322a'; ctx.beginPath(); ctx.moveTo(sx - 7 * k, sy - 53 * k); ctx.lineTo(sx, sy - 59 * k); ctx.lineTo(sx + 7 * k, sy - 53 * k); ctx.fill(); }
  }
  function lumieres(liste, z, n, lueur) { // appelé dans la nuit, en mode « lighter »
    for (const e of liste) if (e.k === 'l') { const [sx, sy] = Rendu.versEcran(e.x, e.y), s = z * 1.25; ctx.globalAlpha = n * 0.62; ctx.drawImage(lueur, sx - s, sy - 0.7 * z - s, s * 2, s * 2); }
  }
  // les ailes du moulin, la roue de l'atelier : dessinées par-dessus le bâtiment
  function animer(b, z, t) {
    const k = z / S(), [ox, oy] = Rendu.versEcran(b.x, b.y + b.h);
    if (b.type === 'moulin') {
      const cx = ox + 64 * k, cy = oy - 104 * k, a = t * (0.5 + G.meteo.vent * 1.4) + b.id;
      for (let q = 0; q < 4; q++) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(a + q * Math.PI / 2); ctx.fillStyle = '#6b4a2c'; ctx.fillRect(-2 * k, 0, 4 * k, 62 * k); ctx.fillStyle = b.race === 'orque' ? '#a8442e' : b.race === 'sylvain' ? '#9cc27a' : '#f2e8d0'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.3 * k; ctx.beginPath(); ctx.rect(2 * k, 14 * k, 15 * k, 46 * k); ctx.fill(); ctx.stroke(); ctx.beginPath(); for (let j = 1; j < 4; j++) { ctx.moveTo(2 * k, (14 + j * 11.5) * k); ctx.lineTo(17 * k, (14 + j * 11.5) * k); } ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = '#3a2a1e'; ctx.beginPath(); ctx.arc(cx, cy, 5 * k, 0, 7); ctx.fill();
    } else if (b.type === 'atelier') {
      const cx = ox + 100 * k, cy = oy - 30 * k; ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 1.6); ctx.fillStyle = '#8a6a3a'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.5 * k; ctx.beginPath(); for (let q = 0; q < 16; q++) { const r = (q % 2 ? 15 : 19.5) * k, a = q / 16 * 6.283; q ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(r, 0); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d6b040'; ctx.beginPath(); ctx.arc(0, 0, 6 * k, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      if (Math.random() < 0.09) Effets.ajouter('fumee', b.x + 0.45, b.y - 0.1, { z: 0.3 });
    }
  }
  function ballons(z, t) { // dans le ciel, au-dessus de tout
    if (z < 9) return;
    for (const v of G.vils.values()) {
      if (!v.savoirs || !v.savoirs.ballon) continue;
      const bx = v.x + Math.cos(t * 0.09 + v.id) * v.rayon * 0.5, by = v.y - 3.6 + Math.sin(t * 0.13 + v.id) * 1.2; if (!Rendu.visible(bx, by, 3)) continue;
      const [sx, sy] = Rendu.versEcran(bx, by), k = z / S() * 1.25, r = G.roys.get(v.roy), c = r ? r.couleur : '#c84a3a', c2 = r ? r.couleur2 : '#f2e6c8';
      const [ox, oy] = Rendu.versEcran(bx + 0.5, by + 4.6); ctx.fillStyle = 'rgba(20,20,10,0.18)'; ctx.beginPath(); ctx.ellipse(ox, oy, 26 * k, 9 * k, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(sx, sy + Math.sin(t * 0.8 + v.id) * 4 * k); ctx.scale(k, k); ctx.lineWidth = 2; ctx.strokeStyle = TRAIT;
      ctx.beginPath(); ctx.moveTo(-8, 46); ctx.bezierCurveTo(-44, 14, -38, -40, 0, -42); ctx.bezierCurveTo(38, -40, 44, 14, 8, 46); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = c2; ctx.fillRect(-26, -44, 11, 92); ctx.fillRect(-5, -44, 10, 92); ctx.fillRect(16, -44, 11, 92); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(-14, -18, 10, 20, 0.4, 0, 7); ctx.fill(); ctx.restore(); ctx.stroke();
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-8, 46); ctx.lineTo(-7, 60); ctx.moveTo(8, 46); ctx.lineTo(7, 60); ctx.stroke(); ctx.fillStyle = '#8a6236'; ctx.lineWidth = 1.6; ctx.fillRect(-9, 60, 18, 12); ctx.strokeRect(-9, 60, 18, 12);
      const p = G.habs.get(v.chef); ctx.fillStyle = p ? p.app.peau : '#e8c0a0'; ctx.beginPath(); ctx.arc(0, 57, 4, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }

  // ================= machines de guerre =================
  function engin(e, x, y, z, t) {
    const [sx, sy] = Rendu.versEcran(x, y), k = z / S(); ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = 'rgba(20,18,10,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 34 * k, 9 * k, 0, 0, 7); ctx.fill();
    ctx.scale(k * e.dir, k); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = TRAIT;
    const roue = (rx, ry, r) => { ctx.save(); ctx.translate(rx, ry); ctx.rotate(e.pasAnim); ctx.fillStyle = '#6b4a2c'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#c09a64'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let q = 0; q < 3; q++) { const a = q * 1.047; ctx.moveTo(-Math.cos(a) * r * 0.8, -Math.sin(a) * r * 0.8); ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); } ctx.stroke(); ctx.restore(); };
    const f = e.tir > 0 ? Math.sin((0.5 - e.tir) / 0.5 * Math.PI) : 0;
    if (e.type === 'belier') {
      ctx.fillStyle = '#7a5a38'; ctx.lineWidth = 1.7; ctx.fillRect(-24, -46, 4, 40); ctx.fillRect(18, -46, 4, 40); ctx.strokeRect(-24, -46, 4, 40); ctx.strokeRect(18, -46, 4, 40);
      ctx.save(); ctx.translate(f * 13, 0); ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-14, -46); ctx.lineTo(-14, -24); ctx.moveTo(12, -46); ctx.lineTo(12, -24); ctx.stroke(); ctx.strokeStyle = TRAIT; ctx.fillStyle = '#94683c'; ctx.lineWidth = 1.8; SPR.rectArrondi(ctx, -30, -27, 62, 10, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8a8e96'; ctx.beginPath(); ctx.moveTo(30, -29); ctx.lineTo(42, -26); ctx.lineTo(42, -18); ctx.lineTo(30, -15); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#d8ccb0'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(36, -31, 4.5, 0.4, 4.4); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = TRAIT; ctx.fillStyle = e.race === 'orque' ? '#6a4a30' : '#a8442e'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-32, -44); ctx.lineTo(-1, -62); ctx.lineTo(30, -44); ctx.closePath(); ctx.fill(); ctx.stroke(); roue(-18, -6, 7); roue(16, -6, 7);
    } else if (e.type === 'catapulte') {
      ctx.fillStyle = '#7a5a38'; ctx.lineWidth = 1.8; ctx.fillRect(-28, -14, 54, 7); ctx.strokeRect(-28, -14, 54, 7); ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(10, -42); ctx.lineTo(16, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(8, -20); ctx.rotate(-1.15 + f * 1.5); ctx.fillStyle = '#94683c'; ctx.fillRect(-3, -40, 5, 44); ctx.strokeRect(-3, -40, 5, 44); ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.arc(-0.5, -42, 7, 0, Math.PI); ctx.fill(); ctx.stroke(); if (f === 0) { ctx.fillStyle = '#9a948a'; ctx.beginPath(); ctx.arc(-0.5, -45, 5, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore(); roue(-18, -6, 8); roue(18, -6, 8);
    } else {
      ctx.fillStyle = '#7a5a38'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-30, -6); ctx.lineTo(-4, -20); ctx.lineTo(10, -12); ctx.lineTo(4, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(-f * 7, -22); ctx.rotate(-0.12); const g = ctx.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#7a7e88'); g.addColorStop(1, '#33353c'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-16, -7); ctx.lineTo(30, -5); ctx.lineTo(30, 5); ctx.lineTo(-16, 7); ctx.quadraticCurveTo(-23, 0, -16, -7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(28, -6.5, 5, 13); ctx.strokeRect(28, -6.5, 5, 13); ctx.restore(); roue(0, -9, 10);
    }
    ctx.restore();
    if (e.pv < e.pvMax * 0.98 && z > 14) { const w = 40 * k; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(sx - w / 2, sy + 6 * k, w, 4); ctx.fillStyle = '#e8a030'; ctx.fillRect(sx - w / 2, sy + 6 * k, w * Math.max(0, e.pv / e.pvMax), 4); }
  }
  function projectile(p, z) {
    const [sx, sy] = Rendu.versEcran(p.x, p.y), k = z / S();
    if (p.balle) { const [ax, ay] = Rendu.versEcran(p.px || p.x, p.py || p.y); ctx.strokeStyle = 'rgba(255,240,190,0.9)'; ctx.lineWidth = Math.max(1, 1.6 * k); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(sx, sy); ctx.stroke(); return true; }
    if (!p.sol) return false;
    ctx.strokeStyle = TRAIT; ctx.lineWidth = Math.max(0.8, 1.2 * k);
    if (p.sol === 'pieu') { const a = Math.atan2(p.y - (p.py || p.y), p.x - (p.px || p.x)); ctx.save(); ctx.translate(sx, sy); ctx.rotate(a); ctx.fillStyle = '#7a5a38'; ctx.fillRect(-15 * k, -2 * k, 26 * k, 4 * k); ctx.fillStyle = '#c8ccd4'; ctx.beginPath(); ctx.moveTo(11 * k, -4 * k); ctx.lineTo(21 * k, 0); ctx.lineTo(11 * k, 4 * k); ctx.fill(); ctx.restore(); }
    else { ctx.fillStyle = p.sol === 'boulet' ? '#2e3036' : '#a09a90'; ctx.beginPath(); ctx.arc(sx, sy, Math.max(2, (p.sol === 'boulet' ? 5 : 7) * k), 0, 7); ctx.fill(); ctx.stroke(); }
    return true;
  }

  // ================= armes et armures, dans la main et sur le dos =================
  const LAME = ['#a89a84', '#a39a8c', '#b4b9c2', '#e6eef8', '#e6eef8', '#e6eef8'];
  // dessine l'arme tenue ; renvoie false si la forme n'est pas d'ici
  function arme(x, o) {
    const c = LAME[o.r]; x.lineCap = 'round';
    if (o.nom) { x.shadowColor = 'rgba(255,220,120,0.9)'; x.shadowBlur = 5; }
    const fin = () => { x.shadowBlur = 0; return true; };
    switch (o.t) {
      case 'lance': x.strokeStyle = '#7a5a34'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 13); x.lineTo(0, -25); x.stroke(); x.fillStyle = c; x.strokeStyle = TRAIT; x.lineWidth = 1; x.beginPath(); x.moveTo(-3, -24); x.lineTo(0, -34); x.lineTo(3, -24); x.closePath(); x.fill(); x.stroke(); return fin();
      case 'epee': x.strokeStyle = TRAIT; x.lineWidth = o.r >= 3 ? 5.4 : 4.4; x.beginPath(); x.moveTo(0, -2); x.lineTo(0, o.r >= 3 ? -21 : -17); x.stroke(); x.strokeStyle = c; x.lineWidth = o.r >= 3 ? 3.4 : 2.6; x.stroke(); x.strokeStyle = o.nom ? '#e8c040' : '#8a6a2a'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-4, -2); x.lineTo(4, -2); x.stroke(); return fin();
      case 'hacheGuerre': x.strokeStyle = '#6a4a2a'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, 3); x.lineTo(0, -16); x.stroke(); x.fillStyle = c; x.strokeStyle = TRAIT; x.lineWidth = 1; for (const s of [1, -1]) { x.beginPath(); x.moveTo(0, -16); x.lineTo(7 * s, -19); x.quadraticCurveTo(10 * s, -12, 7 * s, -6); x.lineTo(0, -10); x.closePath(); x.fill(); x.stroke(); } if (o.nom) { x.fillStyle = '#e8c040'; x.beginPath(); x.arc(0, -13, 2, 0, 7); x.fill(); } return fin();
      case 'couperet': x.strokeStyle = '#5a3a20'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, 2); x.lineTo(0, -8); x.stroke(); x.fillStyle = c; x.strokeStyle = TRAIT; x.lineWidth = 1.1; x.beginPath(); x.moveTo(-1.5, -8); x.lineTo(8, -10); x.lineTo(10, -21); if (o.r >= 3) x.lineTo(6, -17); x.lineTo(-1.5, -19); x.closePath(); x.fill(); x.stroke(); return fin();
      case 'arcLong': x.strokeStyle = '#7a4a24'; x.lineWidth = 2.4; x.beginPath(); x.arc(-4, -4, 16, -1.2, 1.2); x.stroke(); x.strokeStyle = '#e8e0d0'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(-4 + Math.cos(-1.2) * 16, -4 + Math.sin(-1.2) * 16); x.lineTo(-6, -4); x.lineTo(-4 + Math.cos(1.2) * 16, -4 + Math.sin(1.2) * 16); x.stroke(); return fin();
      case 'arbalete': x.save(); x.rotate(1.57); x.strokeStyle = TRAIT; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 6); x.lineTo(0, -15); x.stroke(); x.strokeStyle = '#7a5a34'; x.lineWidth = 3; x.stroke(); x.strokeStyle = c; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-10, -9); x.quadraticCurveTo(0, -19, 10, -9); x.stroke(); x.strokeStyle = '#e8e0d0'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(-10, -9); x.lineTo(0, -4); x.lineTo(10, -9); x.stroke(); x.restore(); return fin();
      case 'mousquet': case 'fusil': x.save(); x.rotate(1.57); x.strokeStyle = TRAIT; x.lineWidth = 5; x.beginPath(); x.moveTo(1, 9); x.lineTo(0, -24); x.stroke(); x.strokeStyle = '#7a4e2a'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(1.5, 9); x.lineTo(0, -8); x.stroke(); x.strokeStyle = o.t === 'fusil' ? '#c8d0dc' : '#8a8e98'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, -6); x.lineTo(0, -24); x.stroke(); if (o.t === 'fusil') { x.strokeStyle = '#e8eef6'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, -24); x.lineTo(0, -31); x.stroke(); } x.restore(); return fin();
    }
    x.shadowBlur = 0; return false;
  }
  // la tenue par-dessus le corps : cuir, mailles, plates
  function armure(x, r, race, larg, epaule, hanche) {
    const h = (hanche - epaule) * (r >= 2 ? 0.95 : 0.72);
    if (race === 'sylvain') { x.fillStyle = ['', '#7a5a34', '#8a7a4a', '#5a7a4a'][r]; } else x.fillStyle = ['', '#7a5230', '#8f959f', '#c3ccd8'][r];
    x.strokeStyle = TRAIT; x.lineWidth = 1.2; SPR.rectArrondi(x, -larg + 0.6, epaule - 0.5, larg * 2 - 1.2, h, 3); x.fill(); x.stroke();
    if (r === 1) { x.strokeStyle = 'rgba(30,18,8,0.6)'; x.lineWidth = 1; x.setLineDash([1.6, 1.6]); x.beginPath(); x.moveTo(0, epaule + 1); x.lineTo(0, epaule + h - 1.5); x.stroke(); x.setLineDash([]); }
    if (r === 2) { x.strokeStyle = 'rgba(40,44,54,0.55)'; x.lineWidth = 0.8; for (let y = epaule + 2.5; y < epaule + h - 1; y += 2.6) for (let xx = -larg + 2.4 + (((y * 10) | 0) % 2); xx < larg - 1.5; xx += 2.6) { x.beginPath(); x.arc(xx, y, 1.15, 0, 3.2); x.stroke(); } }
    if (r === 3) { x.strokeStyle = 'rgba(40,50,70,0.7)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0.5, epaule + 1); x.lineTo(0.5, epaule + h - 1); x.moveTo(-larg + 2, epaule + h * 0.55); x.quadraticCurveTo(0, epaule + h * 0.72, larg - 2, epaule + h * 0.55); x.stroke(); x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(larg * 0.35, epaule + 2.5); x.lineTo(larg * 0.5, epaule + h * 0.45); x.stroke(); x.fillStyle = race === 'sylvain' ? '#6f9458' : '#b0bac8'; x.strokeStyle = TRAIT; x.lineWidth = 1.2; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * (larg - 0.5), epaule + 1.6, 4, 3.4, 0, 0, 7); x.fill(); x.stroke(); } }
  }
  // le casque d'un soldat selon son armure ; renvoie true si on l'a dessiné
  function casque(x, r, race, R, ty, coul) {
    if (race === 'sylvain' || race === 'orque') return false; // ils gardent leur coiffe de guerre
    x.strokeStyle = TRAIT; x.lineWidth = 1.3;
    if (r === 0) { x.fillStyle = coul; x.beginPath(); x.arc(0, ty - 0.5, R + 0.8, Math.PI * 1.02, Math.PI * 1.98); x.closePath(); x.fill(); x.stroke(); return true; }
    if (r === 1) { x.fillStyle = '#7a5230'; x.beginPath(); x.arc(0, ty - 1, R + 1, Math.PI, 0); x.fill(); x.stroke(); x.strokeStyle = '#4a2e18'; x.beginPath(); x.moveTo(0, ty - R - 1); x.lineTo(0, ty - 1.5); x.stroke(); return true; }
    if (r === 3) { x.fillStyle = '#c3ccd8'; x.beginPath(); x.arc(0, ty - 1, R + 1.4, Math.PI * 0.86, Math.PI * 2.06); x.lineTo(R * 0.8, ty - 2.2); x.lineTo(-R * 0.2, ty - 2.2); x.closePath(); x.fill(); x.stroke(); x.fillStyle = coul; x.beginPath(); x.moveTo(-1, ty - R - 1.5); x.quadraticCurveTo(-5, ty - R - 13, -14, ty - R - 6); x.quadraticCurveTo(-8, ty - R - 5, -4, ty - R + 1); x.closePath(); x.fill(); x.stroke(); return true; }
    return false;
  }

  return { brancher(c) { ctx = c; }, collecter, collecterLampes, dessinerMur, dessinerSol, lampe, lumieres, animer, ballons, engin, projectile, arme, armure, casque, LAME, vider() { lampes.clear(); } };
})();
