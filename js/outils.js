'use strict';
// ===== Ici-Bas · outils communs : hasard, bruit, maths, couleurs =====

// --- Hasard reproductible (mulberry32) ---
function creerAlea(graine) {
  let a = graine >>> 0;
  const f = function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.etat = () => a;
  f.regler = v => { a = v >>> 0; };
  return f;
}
let alea = creerAlea((Date.now() ^ 0x5bd1e995) >>> 0);
const hasard = (a, b) => a + alea() * (b - a);
const hasardEntier = (a, b) => a + Math.floor(alea() * (b - a + 1));
const choisir = arr => arr[Math.floor(alea() * arr.length)];
const chance = p => alea() < p;
function melanger(arr) {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
  return arr;
}
function choisirPondere(entrees) { // [[valeur, poids], ...]
  let tot = 0; for (const e of entrees) tot += e[1];
  let r = alea() * tot;
  for (const e of entrees) { r -= e[1]; if (r <= 0) return e[0]; }
  return entrees[entrees.length - 1][0];
}

// --- Maths ---
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const lisse = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const dist2 = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; };
const signe = v => v < 0 ? -1 : 1;

// --- Bruit de Perlin 2D ---
function creerBruit(graine) {
  const r = creerAlea(graine);
  const p = new Uint8Array(512);
  const base = [];
  for (let i = 0; i < 256; i++) base.push(i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = base[i]; base[i] = base[j]; base[j] = t; }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  const gx = [1, -1, 1, -1, 1, -1, 0, 0], gy = [1, 1, -1, -1, 0, 0, 1, -1];
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  function bruit(x, y) {
    const X = Math.floor(x), Y = Math.floor(y);
    const xf = x - X, yf = y - Y;
    const xi = X & 255, yi = Y & 255;
    const g = (h, dx, dy) => { const k = h & 7; return gx[k] * dx + gy[k] * dy; };
    const aa = p[p[xi] + yi], ab = p[p[xi] + yi + 1], ba = p[p[xi + 1] + yi], bb = p[p[xi + 1] + yi + 1];
    const u = fade(xf), v = fade(yf);
    const x1 = lerp(g(aa, xf, yf), g(ba, xf - 1, yf), u);
    const x2 = lerp(g(ab, xf, yf - 1), g(bb, xf - 1, yf - 1), u);
    return lerp(x1, x2, v) * 1.414; // ~[-1, 1]
  }
  bruit.fbm = function (x, y, oct = 5, pers = 0.5, lac = 2) {
    let s = 0, a = 1, f = 1, n = 0;
    for (let o = 0; o < oct; o++) { s += a * bruit(x * f, y * f); n += a; a *= pers; f *= lac; }
    return s / n;
  };
  return bruit;
}

// --- Couleurs ---
const _cacheCoul = new Map();
function rgbDe(hex) {
  let c = _cacheCoul.get(hex);
  if (c) return c;
  const h = hex.replace('#', '');
  c = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  _cacheCoul.set(hex, c);
  return c;
}
const hexDe = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
function melangeCoul(a, b, t) { const A = rgbDe(a), B = rgbDe(b); return hexDe(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); }
function assombrir(c, f) { const A = rgbDe(c); return hexDe(A[0] * (1 - f), A[1] * (1 - f), A[2] * (1 - f)); }
function eclaircir(c, f) { const A = rgbDe(c); return hexDe(A[0] + (255 - A[0]) * f, A[1] + (255 - A[1]) * f, A[2] + (255 - A[2]) * f); }
function rgba(c, a) { const A = rgbDe(c); return `rgba(${A[0]},${A[1]},${A[2]},${a})`; }

// --- Divers ---
function accord(n, sing, plur) { return n + ' ' + (n > 1 ? (plur || sing + 's') : sing); }
function genre(h, m, f) { return h && h.sexe === 'f' ? f : m; }
// « de » ou « d' » devant un nom : d'Emma, de Pierre
const voyelle = s => /^([AEIOUYÉÈÊÂÎÔŒaeiouyéèêâîôœ]|H(ector|él|enri|ort|ugo|ubert|ervé|onor|ippo|yac))/.test(s || ''); // h muet : d'Hector, mais de Hautbourg
const de_ = s => (voyelle(s) ? 'd\'' : 'de ') + s;
const qu_ = s => (voyelle(s) ? 'qu\'' : 'que ') + s;
const ans = n => n + (n > 1 ? ' ans' : ' an');
function premiereMaj(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

// Effets visuels et sons : remplacés par rendu.js et son.js (vides sans écran, pour les essais)
// vu : quelqu'un regarde-t-il d'assez près pour lire ? tempo : combien de temps une phrase doit rester ; parler : afficher une bulle ; rayon : un rai de lumière
const Effets = { ajouter() {}, texte() {}, secousse() {}, vu() { return false; }, parler() {}, rayon() {}, photo() {}, ralenti() {}, tempo: 1 };
const Son = { jouer() {}, voix() {} };
