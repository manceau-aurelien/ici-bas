'use strict';
// ===== Ici-Bas · le terrain : grilles, fabrication, modifications =====

const NIV = { PROF: -0.16, MER: 0, SABLE: 0.05, COLLINE: 0.46, MONT: 0.64, NEIGE: 0.84 };
const TY = { PROF: 0, EAU: 1, SABLE: 2, HERBE: 3, COLLINE: 4, MONT: 5, NEIGE: 6 };
const COUT_TY = [Infinity, Infinity, 1.2, 1, 1.45, 2.3, Infinity];
const NOM_TY = ['Eau profonde', 'Eau', 'Sable', 'Prairie', 'Colline', 'Montagne', 'Neiges éternelles'];

function typeDe(a, h) {
  if (a < NIV.PROF) return TY.PROF;
  if (a < 0) return TY.EAU;
  if (a < NIV.SABLE) return TY.SABLE;
  if (h < 0.07 && a < 0.3) return TY.SABLE;
  if (a < NIV.COLLINE) return TY.HERBE;
  if (a < NIV.MONT) return TY.COLLINE;
  if (a < NIV.NEIGE) return TY.MONT;
  return TY.NEIGE;
}

function creerGrilles(W, H) {
  const N = W * H;
  return {
    W, H, N,
    alt: new Float32Array(N), hum: new Float32Array(N),
    usure: new Float32Array(N), brule: new Float32Array(N),
    terr: new Int32Array(N), occ: new Int32Array(N), bloc: new Uint8Array(N),
    champ: new Int32Array(N), champEtat: new Float32Array(N),
    poisson: new Float32Array(N), type: new Uint8Array(N), ile: new Int32Array(N),
    mur: new Uint8Array(N), murPv: new Float32Array(N), murVil: new Int32Array(N), // enceintes (defenses.js)
    tailleIle: [0]
  };
}

const idx = (x, y) => y * M.W + x;
const dans = (x, y) => x >= 0 && y >= 0 && x < M.W && y < M.H;
const caseX = i => i % M.W;
const caseY = i => (i / M.W) | 0;
const estEau = i => M.alt[i] < 0;
const estTerre = i => M.alt[i] >= 0;
const marchable = i => M.type[i] >= TY.SABLE && M.type[i] <= TY.MONT && !M.bloc[i];
function caseDe(x, y) { const cx = Math.floor(x), cy = Math.floor(y); return dans(cx, cy) ? idx(cx, cy) : -1; }
let caseOccupee = null; // rempli par arenes.js
function coutCase(i) {
  let c = COUT_TY[M.type[i]];
  c *= 1 - 0.5 * M.usure[i];
  if (M.champ[i]) c *= 1.25;
  if (caseOccupee && caseOccupee(i)) c += 9; // on fait le tour d'un duel
  return c;
}
function bordDeau(i) { // case de terre qui touche l'eau
  if (!estTerre(i)) return false;
  const x = caseX(i), y = caseY(i);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = x + dx, ny = y + dy;
    if (dans(nx, ny) && estEau(idx(nx, ny))) return true;
  }
  return false;
}
function eauVoisine(i) { // une case d'eau peu profonde voisine, ou -1
  const x = caseX(i), y = caseY(i);
  let best = -1, bp = -1;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = x + dx, ny = y + dy;
    if (!dans(nx, ny)) continue;
    const j = idx(nx, ny);
    if (estEau(j) && M.poisson[j] > bp) { bp = M.poisson[j]; best = j; }
  }
  return best;
}

// --- Fabrication ---
function genererMonde(W, H, graine, forme) {
  M = G.monde = creerGrilles(W, H);
  const b1 = creerBruit(graine), b2 = creerBruit(graine + 101), b3 = creerBruit(graine + 202), b4 = creerBruit(graine + 303);
  const r = creerAlea(graine + 7);
  let centres, bruitFort = 0.5;
  if (forme === 'deux') { centres = [{ x: 0.27, y: 0.46, rx: 0.3, ry: 0.32 }, { x: 0.75, y: 0.55, rx: 0.27, ry: 0.29 }]; bruitFort = 0.38; }
  else if (forme === 'archipel') {
    centres = []; bruitFort = 0.32;
    for (let essai = 0; essai < 400 && centres.length < 7; essai++) {
      const rr = 0.13 + r() * 0.07;
      const c = { x: 0.12 + r() * 0.76, y: 0.16 + r() * 0.68, rx: rr * (0.9 + r() * 0.4), ry: rr };
      if (centres.every(o => Math.hypot((o.x - c.x) * W / H, o.y - c.y) > (Math.max(o.rx, o.ry) + Math.max(c.rx, c.ry)) * 1.15)) centres.push(c);
    }
  } else centres = [{ x: 0.5, y: 0.5, rx: 0.6, ry: 0.4 }];

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let masque = -1;
    for (const c of centres) {
      const dx = (x - c.x * W) / H / c.rx, dy = (y - c.y * H) / H / c.ry;
      masque = Math.max(masque, 1 - Math.sqrt(dx * dx + dy * dy));
    }
    const u = x / H * 3.2, v = y / H * 3.2;
    const n = b1.fbm(u, v, 5, 0.5);
    const crete = 1 - Math.abs(b2.fbm(u * 0.9 + 5, v * 0.9 + 9, 4, 0.5));
    let a = masque * 0.75 + n * bruitFort - 0.12;
    if (a > 0) a = a * 0.75 + Math.pow(crete, 4) * 0.5 * lisse(0.12, 0.5, a) + Math.max(0, b4.fbm(u * 1.3, v * 1.3, 3)) * 0.18;
    // bords : toujours la mer
    const bord = Math.min(x, y, W - 1 - x, H - 1 - y);
    if (bord < 6) a = Math.min(a, lerp(-0.7, a, bord / 6));
    const i = y * W + x;
    M.alt[i] = clamp(a, -1, 1.2);
    M.hum[i] = clamp(0.55 + 0.6 * b3.fbm(u * 0.8 + 3, v * 0.8 + 1, 4, 0.55), 0, 1);
  }
  // lisser un peu
  lisserAlt(1);
  for (let i = 0; i < M.N; i++) {
    M.type[i] = typeDe(M.alt[i], M.hum[i]);
    if (M.alt[i] < 0 && M.alt[i] > -0.45) M.poisson[i] = 0.4 + 0.6 * r();
  }
  calculerIles();
  return M;
}

function lisserAlt(passes) {
  const { W, H } = M;
  const tmp = new Float32Array(M.N);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const w = (dx || dy) ? 1 : 2;
        s += M.alt[ny * W + nx] * w; n += w;
      }
      tmp[y * W + x] = s / n;
    }
    M.alt.set(tmp);
  }
}

function calculerIles() {
  M.ile.fill(0);
  M.tailleIle = [0];
  let id = 0;
  const pile = [];
  for (let i = 0; i < M.N; i++) {
    if (M.ile[i] || M.alt[i] < 0) continue;
    id++;
    let n = 0;
    M.ile[i] = id; pile.push(i);
    while (pile.length) {
      const c = pile.pop(); n++;
      const x = c % M.W, y = (c / M.W) | 0;
      for (let k = 0; k < 4; k++) {
        const nx = x + (k === 0 ? 1 : k === 1 ? -1 : 0), ny = y + (k === 2 ? 1 : k === 3 ? -1 : 0);
        if (!dans(nx, ny)) continue;
        const j = ny * M.W + nx;
        if (!M.ile[j] && M.alt[j] >= 0) { M.ile[j] = id; pile.push(j); }
      }
    }
    M.tailleIle.push(n);
  }
  G.ilesSales = false;
}

// --- Modifications du terrain (pouvoirs divins, météores…) ---
const ecouteursTerrain = []; // fonctions (x0, y0, x1, y1) appelées après un changement

function modifierTerrain(cx, cy, rayon, fn) {
  const x0 = Math.max(0, Math.floor(cx - rayon - 1)), x1 = Math.min(M.W - 1, Math.ceil(cx + rayon + 1));
  const y0 = Math.max(0, Math.floor(cy - rayon - 1)), y1 = Math.min(M.H - 1, Math.ceil(cy + rayon + 1));
  let change = false;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (d > rayon) continue;
    const w = 1 - lisse(0, 1, d / rayon) * 0.85;
    const i = y * M.W + x;
    const avant = M.alt[i];
    fn(i, w, d);
    const bord = Math.min(x, y, M.W - 1 - x, M.H - 1 - y);
    if (bord < 2) M.alt[i] = Math.min(M.alt[i], -0.4);
    M.alt[i] = clamp(M.alt[i], -1, 1.2);
    if (M.alt[i] !== avant) change = true;
  }
  if (change) apresModifTerrain(x0, y0, x1, y1);
  return change;
}

function apresModifTerrain(x0, y0, x1, y1) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * M.W + x;
    const avant = M.type[i];
    const t = typeDe(M.alt[i], M.hum[i]);
    M.type[i] = t;
    if (t !== avant) {
      if (t <= TY.EAU) {
        if (M.poisson[i] === 0) M.poisson[i] = 0.2;
        M.usure[i] = 0;
        if (M.champ[i]) { M.champ[i] = 0; M.champEtat[i] = 0; }
      } else M.poisson[i] = 0;
      if (typeof terrainAChangeSous === 'function') terrainAChangeSous(i, avant, t);
    }
  }
  G.ilesSales = true;
  for (const f of ecouteursTerrain) f(x0, y0, x1, y1);
}

// Cherche une case qui vérifie test(i), en spirale autour de (x, y)
function chercherCase(x, y, rayonMax, test) {
  const cx = Math.floor(x), cy = Math.floor(y);
  if (dans(cx, cy) && test(idx(cx, cy))) return idx(cx, cy);
  for (let r = 1; r <= rayonMax; r++) {
    for (let k = -r; k <= r; k++) {
      const pts = [[cx + k, cy - r], [cx + k, cy + r], [cx - r, cy + k], [cx + r, cy + k]];
      for (const p of pts) if (dans(p[0], p[1]) && test(idx(p[0], p[1]))) return idx(p[0], p[1]);
    }
  }
  return -1;
}
// Variante qui choisit au hasard parmi les cases qui conviennent (jusqu'à n essais)
function caseAuHasardAutour(x, y, rayon, test, essais = 30) {
  for (let k = 0; k < essais; k++) {
    const a = alea() * Math.PI * 2, r = Math.sqrt(alea()) * rayon;
    const nx = Math.floor(x + Math.cos(a) * r), ny = Math.floor(y + Math.sin(a) * r);
    if (dans(nx, ny) && test(idx(nx, ny))) return idx(nx, ny);
  }
  return -1;
}
