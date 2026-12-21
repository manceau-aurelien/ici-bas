'use strict';
// ===== Ici-Bas · recherche de chemin (A* sur la grille, 8 directions) =====

const Chemins = (() => {
  let N = 0, g, parent, tampon, ouvert, fCle, taille = 0, marque = 1, derniersVus = 0;
  const file = [];   // demandes en attente : { u, tx, ty, proche }
  const SQ2 = Math.SQRT2;

  function preparer() {
    N = M.N;
    g = new Float32Array(N); parent = new Int32Array(N);
    tampon = new Uint32Array(N); ouvert = new Int32Array(N + 8); fCle = new Float32Array(N);
    marque = 1; file.length = 0; tete = 0;
  }
  // tas binaire sur fCle
  function pousser(n) {
    let i = taille++; ouvert[i] = n;
    while (i > 0) { const p = (i - 1) >> 1; if (fCle[ouvert[p]] <= fCle[n]) break; ouvert[i] = ouvert[p]; ouvert[p] = n; i = p; }
  }
  function sortir() {
    const top = ouvert[0]; const last = ouvert[--taille];
    if (taille > 0) {
      let i = 0; ouvert[0] = last;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < taille && fCle[ouvert[l]] < fCle[ouvert[m]]) m = l;
        if (r < taille && fCle[ouvert[r]] < fCle[ouvert[m]]) m = r;
        if (m === i) break;
        const t = ouvert[i]; ouvert[i] = ouvert[m]; ouvert[m] = t; i = m;
      }
    }
    return top;
  }

  // Renvoie la liste des cases (sans le départ) ou null
  function trouver(sx, sy, tx, ty, proche, maxNoeuds = 7000, marcheEau = false) {
    if (N !== M.N) preparer();
    sx = clamp(sx | 0, 0, M.W - 1); sy = clamp(sy | 0, 0, M.H - 1);
    tx = clamp(tx | 0, 0, M.W - 1); ty = clamp(ty | 0, 0, M.H - 1);
    const W = M.W;
    const depart = sy * W + sx, but = ty * W + tx;
    const ok = marcheEau ? (i => M.alt[i] < 0) : marchable;
    if (!proche && !ok(but)) return null;
    derniersVus = 0;
    if (!marcheEau && M.ile[depart] && M.ile[but] && M.ile[depart] !== M.ile[but] && !proche) return null;
    if (!marcheEau && proche && M.ile[depart]) {
      // une case marchable de la même île autour de la cible ?
      let possible = false;
      for (let dy = -1; dy <= 1 && !possible; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = tx + dx, y = ty + dy;
        if (x < 0 || y < 0 || x >= M.W || y >= M.H) continue;
        const j = y * M.W + x;
        if (M.ile[j] === M.ile[depart] && ok(j)) { possible = true; break; }
      }
      if (!possible) return null;
    }
    const estBut = proche
      ? (i => { const x = i % W, y = (i / W) | 0; return Math.abs(x - tx) <= 1 && Math.abs(y - ty) <= 1; })
      : (i => i === but);
    if (estBut(depart)) return [];
    marque++;
    if (marque > 4e9) { tampon.fill(0); marque = 1; }
    taille = 0;
    g[depart] = 0; parent[depart] = -1; tampon[depart] = marque * 2; // *2 : ouvert, *2+1 : fermé
    const h = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return (dx + dy + (SQ2 - 2) * Math.min(dx, dy)) * 0.55; };
    fCle[depart] = h(sx, sy);
    pousser(depart);
    let vus = 0, meilleur = -1, meilleurH = Infinity;
    while (taille > 0) {
      const c = sortir();
      if (tampon[c] === marque * 2 + 1) continue;
      tampon[c] = marque * 2 + 1;
      if (estBut(c)) { derniersVus = vus; return reconstruire(c); }
      if (++vus > maxNoeuds) break;
      const cx = c % W, cy = (c / W) | 0;
      const hc = h(cx, cy);
      if (hc < meilleurH) { meilleurH = hc; meilleur = c; }
      for (let k = 0; k < 8; k++) {
        const dx = k < 3 ? -1 : k < 5 ? 0 : 1;
        const dy = k === 0 || k === 3 || k === 5 ? -1 : k === 1 || k === 6 ? 0 : 1;
        if (!dx && !dy) continue;
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= M.H) continue;
        const n = ny * W + nx;
        if (!ok(n)) continue;
        if (dx && dy && (!ok(cy * W + nx) || !ok(ny * W + cx))) continue;
        if (tampon[n] === marque * 2 + 1) continue;
        const pas = marcheEau ? 1 : coutCase(n);
        const ng = g[c] + pas * (dx && dy ? SQ2 : 1);
        if (tampon[n] === marque * 2 && ng >= g[n]) continue;
        g[n] = ng; parent[n] = c; tampon[n] = marque * 2;
        fCle[n] = ng + h(nx, ny);
        pousser(n);
      }
    }
    derniersVus = vus;
    return null;
  }
  function reconstruire(c) {
    const res = [];
    while (parent[c] !== -1) { res.push(c); c = parent[c]; }
    res.reverse();
    return res;
  }

  // File d'attente : les unités demandent, on traite quelques demandes par pas
  function demander(u, tx, ty, proche, eau) {
    u.ch = { etat: 'attente', pts: null, i: 0, tx, ty, proche: !!proche, eau: !!eau };
    if (!u._enFile) { u._enFile = true; file.push(u); }
  }
  // file sans doublons : une unité n'y est qu'une fois ; budget en recherches et en cases visitées par pas
  let tete = 0;
  function traiter(budget) {
    let n = 0, noeuds = 0;
    while (tete < file.length && n < budget && noeuds < 26000) {
      const u = file[tete++];
      u._enFile = false;
      if (!u.ch || u.ch.etat !== 'attente' || u.mort) continue;
      const ch = u.ch;
      const pts = trouver(Math.floor(u.x), Math.floor(u.y), ch.tx, ch.ty, ch.proche, 6000, ch.eau);
      noeuds += derniersVus;
      if (pts) { ch.pts = pts; ch.i = 0; ch.etat = 'ok'; } else ch.etat = 'echec';
      n++;
    }
    if (tete > 500 || tete >= file.length) { file.splice(0, tete); tete = 0; }
  }
  return { preparer, trouver, demander, traiter, file };
})();
