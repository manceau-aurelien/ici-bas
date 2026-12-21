'use strict';
// ===== Ici-Bas · dessin du terrain : relief ombré, eau, écume, chemins, saisons =====

const Terrain = (() => {
  const RES = 24;      // pixels par case dans l'image du terrain
  const CH = 16;       // cases par morceau
  let morceaux = [], nx = 0, ny = 0;
  let grain = null, grain2 = null;
  let masques = null;  // { neige, automne, printemps } canvases basse définition (6 px / case)
  const RM = 6;
  let carte = null;    // minicarte : 2 px par case

  // lumière venant du haut à gauche
  const L = (() => { const x = -0.5, y = -0.72, z = 0.7, n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; })();

  function preparer() {
    nx = Math.ceil(M.W / CH); ny = Math.ceil(M.H / CH);
    morceaux = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = document.createElement('canvas');
      c.width = Math.min(CH, M.W - i * CH) * RES; c.height = Math.min(CH, M.H - j * CH) * RES;
      const e1 = document.createElement('canvas'); e1.width = c.width / 2; e1.height = c.height / 2;
      const e2 = document.createElement('canvas'); e2.width = c.width / 2; e2.height = c.height / 2;
      morceaux.push({ i, j, c, e1, e2, sale: true });
    }
    if (!grain) {
      grain = new Float32Array(256 * 256); grain2 = new Float32Array(256 * 256);
      const b = creerBruit(99), b2 = creerBruit(1234);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        // bruit qui se répète (tuile)
        const u = x / 256 * Math.PI * 2, v = y / 256 * Math.PI * 2;
        grain[y * 256 + x] = b.fbm(Math.cos(u) * 9 + 20, Math.sin(u) * 9 + Math.cos(v) * 9, 4, 0.55) * 0.7 + (Math.random() - 0.5) * 0.25;
        grain2[y * 256 + x] = b2.fbm(Math.cos(u) * 3 + 5, Math.sin(v) * 3 + Math.sin(u) * 3, 3, 0.5);
      }
    }
    masques = {};
    for (const k of ['neige', 'automne', 'printemps']) { const c = document.createElement('canvas'); c.width = M.W * RM; c.height = M.H * RM; masques[k] = c; }
    carte = document.createElement('canvas'); carte.width = M.W * 2; carte.height = M.H * 2;
    redessinerMasques(0, 0, M.W - 1, M.H - 1);
  }

  // sansMasques : seulement l'image du terrain (chemins, brûlures), pas les saisons ni la minicarte
  function marquer(x0, y0, x1, y1, sansMasques) {
    for (const m of morceaux) {
      const ax = m.i * CH - 2, ay = m.j * CH - 2, bx = ax + CH + 4, by = ay + CH + 4;
      if (x1 >= ax && x0 <= bx && y1 >= ay && y0 <= by) { m.sale = true; m.prep = null; }
    }
    if (!sansMasques) redessinerMasques(Math.max(0, x0 - 1), Math.max(0, y0 - 1), Math.min(M.W - 1, x1 + 1), Math.min(M.H - 1, y1 + 1));
  }

  const ech = (arr, x, y) => arr[clamp(y, 0, M.H - 1) * M.W + clamp(x, 0, M.W - 1)];
  const LW = CH + 5;

  // Un morceau se dessine par bandes de lignes, sur plusieurs images si besoin (jamais de gros à-coup)
  function preparerMorceau(m) {
    const w = m.c.width, h = m.c.height;
    const W = M.W;
    const tx0 = m.i * CH - 2, ty0 = m.j * CH - 2;
    const n = LW * LW;
    // la mémoire du morceau est gardée d'un dessin à l'autre (moins de travail pour le ramasse-miettes)
    if (!m.buf) m.buf = {
      img: new ImageData(w, h), e1: new ImageData(m.e1.width, m.e1.height), e2: new ImageData(m.e1.width, m.e1.height),
      A: new Float32Array(n), HU: new Float32Array(n), OM: new Float32Array(n), US: new Float32Array(n), BR: new Float32Array(n)
    };
    const p = Object.assign({ ligne: 0, tx0, ty0 }, m.buf);
    p.e1.data.fill(0); p.e2.data.fill(0);
    const g = (arr, x, y) => arr[clamp(y, 0, M.H - 1) * W + clamp(x, 0, W - 1)];
    const alt = M.alt;
    for (let y = 0; y < LW; y++) for (let x = 0; x < LW; x++) {
      const X = tx0 + x, Y = ty0 + y, k = y * LW + x;
      const a = g(alt, X, Y);
      p.A[k] = a; p.HU[k] = g(M.hum, X, Y); p.US[k] = g(M.usure, X, Y); p.BR[k] = g(M.brule, X, Y);
      const dx = (g(alt, X + 1, Y - 1) + 2 * g(alt, X + 1, Y) + g(alt, X + 1, Y + 1) - g(alt, X - 1, Y - 1) - 2 * g(alt, X - 1, Y) - g(alt, X - 1, Y + 1)) / 8;
      const dy = (g(alt, X - 1, Y + 1) + 2 * g(alt, X, Y + 1) + g(alt, X + 1, Y + 1) - g(alt, X - 1, Y - 1) - 2 * g(alt, X, Y - 1) - g(alt, X + 1, Y - 1)) / 8;
      const relief = a < 0 ? 3 : 8.5;
      const nx_ = -dx * relief, ny_ = -dy * relief;
      let sh = (nx_ * L[0] + ny_ * L[1] + L[2]) / Math.sqrt(nx_ * nx_ + ny_ * ny_ + 1) / L[2];
      sh = sh < 0.5 ? 0.5 : sh > 1.35 ? 1.35 : sh;
      if (a < 0) sh = 1 + (sh - 1) * 0.5;
      p.OM[k] = sh;
    }
    m.prep = p;
  }

  function avancerMorceau(m, lignes) {
    if (!m.prep) preparerMorceau(m);
    const p = m.prep;
    const w = m.c.width, h = m.c.height;
    const d = p.img.data, E1 = p.e1.data, E2 = p.e2.data;
    const ew = m.e1.width, eh = m.e1.height;
    const { A, HU, OM, US, BR, tx0, ty0 } = p;
    const ox = m.i * CH * RES, oy = m.j * CH * RES;
    const fin = Math.min(h, p.ligne + lignes);
    for (let py = p.ligne; py < fin; py++) {
      const wy = (oy + py + 0.5) / RES - 0.5 - ty0;
      const iy = Math.floor(wy), ty = wy - iy;
      const sy = ty * ty * (3 - 2 * ty);
      const gy = ((oy + py) & 255) * 256;
      for (let px = 0; px < w; px++) {
        const wx = (ox + px + 0.5) / RES - 0.5 - tx0;
        const ix = Math.floor(wx), tx = wx - ix;
        const sx = tx * tx * (3 - 2 * tx);
        const k00 = iy * LW + ix, k10 = k00 + 1, k01 = k00 + LW, k11 = k01 + 1;
        const gi = gy + ((ox + px) & 255);
        const gr = grain[gi], gr2 = grain2[gi];
        let t0 = A[k00] + (A[k10] - A[k00]) * tx, t1 = A[k01] + (A[k11] - A[k01]) * tx;
        const a = t0 + (t1 - t0) * ty + gr2 * 0.018;
        t0 = HU[k00] + (HU[k10] - HU[k00]) * sx; t1 = HU[k01] + (HU[k11] - HU[k01]) * sx;
        const hm = t0 + (t1 - t0) * sy + gr2 * 0.1;
        let r, gg, b;
        if (a < 0) {
          const prof = -a;
          const tt = Math.pow(prof < 0.5 ? prof / 0.5 : 1, 0.7);
          r = 92 - 70 * tt; gg = 196 - 118 * tt; b = 206 - 58 * tt;
          if (prof < 0.035) { const kk = (1 - prof / 0.035) * 0.55; r += (178 - r) * kk; gg += (232 - gg) * kk; b += (220 - b) * kk; }
          const v = 1 + gr * 0.05;
          r *= v; gg *= v; b *= v;
          if (prof < 0.12) {
            const ex = px >> 1, ey = py >> 1;
            if (ex < ew && ey < eh) {
              const kk = (ey * ew + ex) * 4;
              const f1 = Math.max(0, 1 - Math.abs(prof - 0.012) / 0.016) * (0.75 + gr * 0.5);
              const f2 = Math.max(0, 1 - Math.abs(prof - 0.055 - gr2 * 0.02) / 0.012) * (0.6 + gr * 0.6);
              if (f1 > 0) { E1[kk] = 255; E1[kk + 1] = 255; E1[kk + 2] = 250; const al = Math.min(255, f1 * 255); if (al > E1[kk + 3]) E1[kk + 3] = al; }
              if (f2 > 0) { E2[kk] = 235; E2[kk + 1] = 250; E2[kk + 2] = 255; const al = Math.min(255, f2 * 200); if (al > E2[kk + 3]) E2[kk + 3] = al; }
            }
          }
        } else {
          const hh = hm < 0 ? 0 : hm > 1 ? 1 : hm;
          if (hh < 0.45) { const kk = hh / 0.45; r = 186 - 58 * kk; gg = 180 + 2 * kk; b = 98 - 14 * kk; }
          else { const kk = Math.min(1, (hh - 0.45) / 0.45); r = 128 - 50 * kk; gg = 182 - 32 * kk; b = 84 - 14 * kk; }
          if (hh < 0.12 && a < 0.3) { const kk = lisse(0.12, 0.05, hh); r += (226 - r) * kk; gg += (204 - gg) * kk; b += (148 - b) * kk; }
          if (a < 0.07) {
            const kk = 1 - lisse(0.035, 0.07, a);
            const sr = a < 0.012 ? 205 : 232, sg = a < 0.012 ? 184 : 214, sb = a < 0.012 ? 132 : 160;
            r += (sr - r) * kk; gg += (sg - gg) * kk; b += (sb - b) * kk;
          }
          if (a > 0.38) { const kk = lisse(0.38, 0.54, a) * 0.6; r += (150 - r) * kk; gg += (152 - gg) * kk; b += (104 - b) * kk; }
          if (a > 0.56) {
            const kk = lisse(0.56, 0.68, a);
            const st = Math.sin(a * 70 + gr * 3) * 10;
            r += (140 + st - r) * kk; gg += (132 + st - gg) * kk; b += (122 + st - b) * kk;
          }
          if (a > 0.8) { const kk = lisse(0.8, 0.88, a + gr * 0.03); r += (240 - r) * kk; gg += (244 - gg) * kk; b += (250 - b) * kk; }
          t0 = US[k00] + (US[k10] - US[k00]) * sx; t1 = US[k01] + (US[k11] - US[k01]) * sx;
          const us = t0 + (t1 - t0) * sy;
          if (us > 0.04) { const kk = lisse(0.12, 0.62, us + gr * 0.12) * 0.88; r += (176 - r) * kk; gg += (146 - gg) * kk; b += (104 - b) * kk; }
          t0 = BR[k00] + (BR[k10] - BR[k00]) * sx; t1 = BR[k01] + (BR[k11] - BR[k01]) * sx;
          const br = t0 + (t1 - t0) * sy;
          if (br > 0.02) { const kk = Math.min(0.88, br * 0.9 + gr * 0.1); r += (58 - r) * kk; gg += (52 - gg) * kk; b += (46 - b) * kk; }
          const v = 1 + gr * 0.07;
          r *= v; gg *= v; b *= v;
        }
        t0 = OM[k00] + (OM[k10] - OM[k00]) * sx; t1 = OM[k01] + (OM[k11] - OM[k01]) * sx;
        const ombre = t0 + (t1 - t0) * sy;
        const kd = (py * w + px) * 4;
        d[kd] = r * ombre; d[kd + 1] = gg * ombre; d[kd + 2] = b * ombre; d[kd + 3] = 255; // Uint8Clamped : pas besoin de borner
      }
    }
    p.ligne = fin;
    if (fin < h) return false;
    const ctx = m.c.getContext('2d');
    ctx.putImageData(p.img, 0, 0);
    decorer(ctx, m);
    m.e1.getContext('2d').putImageData(p.e1, 0, 0);
    m.e2.getContext('2d').putImageData(p.e2, 0, 0);
    m.sale = false; m.prep = null;
    return true;
  }

  // petites touffes d'herbe, cailloux et fleurs (toujours les mêmes pour une case)
  function decorer(ctx, m) {
    const x0 = m.i * CH, y0 = m.j * CH;
    ctx.lineCap = 'round';
    for (let ty = y0; ty < Math.min(M.H, y0 + CH); ty++) for (let tx = x0; tx < Math.min(M.W, x0 + CH); tx++) {
      const i = ty * M.W + tx;
      const t = M.type[i];
      if (t !== TY.HERBE && t !== TY.COLLINE) continue;
      if (M.usure[i] > 0.3 || M.brule[i] > 0.2) continue;
      let s = (i * 2654435761) >>> 0;
      const r = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
      const n = 2 + Math.floor(r() * 3);
      const sec = M.hum[i] < 0.35;
      for (let k = 0; k < n; k++) {
        const px = (tx - x0 + r()) * RES, py = (ty - y0 + r()) * RES;
        const l = 3 + r() * 3;
        ctx.strokeStyle = r() < 0.5 ? (sec ? 'rgba(120,110,40,0.45)' : 'rgba(40,90,30,0.4)') : (sec ? 'rgba(230,220,140,0.35)' : 'rgba(170,220,110,0.38)');
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 2, py - l); ctx.moveTo(px, py); ctx.lineTo(px + 0.3, py - l - 1); ctx.moveTo(px, py); ctx.lineTo(px + 2.2, py - l + 0.5); ctx.stroke();
      }
      const f = r();
      if (t === TY.HERBE && f < 0.09 && M.hum[i] > 0.3) {
        const coul = ['#fff6e0', '#f2d24a', '#e86a9a', '#b08ae8', '#ffffff'][Math.floor(r() * 5)];
        for (let k = 0; k < 3; k++) { ctx.fillStyle = coul; ctx.beginPath(); ctx.arc((tx - x0 + 0.2 + r() * 0.6) * RES, (ty - y0 + 0.2 + r() * 0.6) * RES, 1.4, 0, 7); ctx.fill(); }
      } else if (f > 0.96) {
        ctx.fillStyle = 'rgba(150,145,135,0.8)'; ctx.beginPath(); ctx.ellipse((tx - x0 + r()) * RES, (ty - y0 + r()) * RES, 2.2, 1.5, 0, 0, 7); ctx.fill();
      }
    }
  }

  function redessinerMasques(x0, y0, x1, y1) {
    if (!masques) return;
    const w = (x1 - x0 + 1) * RM, h = (y1 - y0 + 1) * RM;
    if (w <= 0 || h <= 0) return;
    const coul = { neige: [246, 249, 255], automne: [196, 112, 38], printemps: [168, 226, 104] };
    for (const k in masques) {
      const ctx = masques[k].getContext('2d');
      const img = ctx.createImageData(w, h);
      const d = img.data;
      const c = coul[k];
      for (let py = 0; py < h; py++) {
        const wy = y0 + (py + 0.5) / RM - 0.5;
        const iy = Math.floor(wy), ty = wy - iy;
        for (let px = 0; px < w; px++) {
          const wx = x0 + (px + 0.5) / RM - 0.5;
          const ix = Math.floor(wx), tx = wx - ix;
          const a = lerp(lerp(ech(M.alt, ix, iy), ech(M.alt, ix + 1, iy), tx), lerp(ech(M.alt, ix, iy + 1), ech(M.alt, ix + 1, iy + 1), tx), ty);
          const gr = grain[((y0 * RM + py) & 255) * 256 + ((x0 * RM + px) & 255)] * 0.6 + grain2[(((y0 * RM + py) >> 1) & 255) * 256 + (((x0 * RM + px) >> 1) & 255)] * 0.6;
          let al = lisse(0.0, 0.02, a);
          if (k === 'neige') al *= clamp(0.72 + gr * 0.9, 0, 1) * (a < 0.06 ? 0.55 : 1);
          else if (k === 'automne') al *= (a > 0.6 ? 0.2 : 1) * (0.75 + gr * 0.5);
          else al *= a > 0.6 ? 0.1 : 1;
          const i = (py * w + px) * 4;
          d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = clamp(al * 255, 0, 255);
        }
      }
      ctx.putImageData(img, x0 * RM, y0 * RM);
    }
    // minicarte
    const cctx = carte.getContext('2d');
    const img = cctx.createImageData((x1 - x0 + 1) * 2, (y1 - y0 + 1) * 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = idx(x, y);
      const c = couleurCarte(i);
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
        const k = (((y - y0) * 2 + dy) * img.width + ((x - x0) * 2 + dx)) * 4;
        img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255;
      }
    }
    cctx.putImageData(img, x0 * 2, y0 * 2);
  }

  function couleurCarte(i) {
    const a = M.alt[i];
    if (a < NIV.PROF) return [30, 82, 146];
    if (a < 0) return [70, 160, 196];
    const t = M.type[i];
    if (t === TY.SABLE) return [226, 208, 150];
    if (t === TY.HERBE) { const h = M.hum[i]; return [lerp(170, 86, h), lerp(178, 160, h), lerp(96, 76, h)]; }
    if (t === TY.COLLINE) return [140, 150, 100];
    if (t === TY.MONT) return [138, 130, 120];
    return [236, 240, 246];
  }

  // Redessine quelques morceaux sales (en priorité ceux qu'on voit)
  // Redessine ce qui a changé, en commençant par ce qu'on voit, sans dépasser « budget » millisecondes par image
  function majSale(cam, budget = 4) {
    const t0 = performance.now();
    const vis = visibles(cam);
    let n = 0;
    const passer = m => {
      while (m.sale) {
        avancerMorceau(m, 48);
        n++;
        if (performance.now() - t0 > budget) return false;
      }
      return true;
    };
    for (const m of vis) if (m.sale && !passer(m)) return n;
    for (const m of morceaux) if (m.sale && !passer(m)) return n;
    return n;
  }
  function toutDessiner() { for (const m of morceaux) while (m.sale) avancerMorceau(m, 1000); }
  function visibles(cam) {
    const l = [];
    const x0 = cam.x0 / CH - 1, x1 = cam.x1 / CH, y0 = cam.y0 / CH - 1, y1 = cam.y1 / CH;
    for (const m of morceaux) if (m.i >= x0 && m.i <= x1 && m.j >= y0 && m.j <= y1) l.push(m);
    return l;
  }

  function dessiner(ctx, cam) {
    const z = cam.z;
    for (const m of visibles(cam)) {
      const sx = (m.i * CH - cam.x0) * z, sy = (m.j * CH - cam.y0) * z;
      ctx.drawImage(m.c, Math.floor(sx), Math.floor(sy), Math.ceil(m.c.width / RES * z) + 1, Math.ceil(m.c.height / RES * z) + 1);
    }
  }
  function dessinerEcume(ctx, cam, t) {
    const z = cam.z;
    const a1 = 0.45 + 0.3 * Math.sin(t * 1.25);
    const a2 = 0.32 * Math.max(0, Math.sin(t * 1.25 - 1.9));
    for (const m of visibles(cam)) {
      const sx = (m.i * CH - cam.x0) * z, sy = (m.j * CH - cam.y0) * z;
      const w = m.c.width / RES * z, h = m.c.height / RES * z;
      ctx.globalAlpha = a1; ctx.drawImage(m.e1, sx, sy, w, h);
      if (a2 > 0.01) {
        const dec = Math.sin(t * 1.25 - 1.9) * 0.08 * z;
        ctx.globalAlpha = a2; ctx.drawImage(m.e2, sx - dec * 0.3, sy - dec, w, h);
      }
    }
    ctx.globalAlpha = 1;
  }
  function dessinerSaison(ctx, cam, poids) {
    // poids : { neige, automne, printemps } entre 0 et 1
    const z = cam.z;
    for (const k of ['printemps', 'automne', 'neige']) {
      const p = poids[k];
      if (p < 0.01) continue;
      ctx.globalAlpha = p * (k === 'neige' ? 0.62 : k === 'automne' ? 0.26 : 0.1);
      ctx.drawImage(masques[k], -cam.x0 * z, -cam.y0 * z, M.W * z, M.H * z);
    }
    ctx.globalAlpha = 1;
  }

  return { preparer, marquer, majSale, toutDessiner, dessiner, dessinerEcume, dessinerSaison, get carte() { return carte; }, RES, CH };
})();
