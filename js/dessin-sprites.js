'use strict';
// ===== Ici-Bas · sprites dessinés une fois puis gardés : arbres, rochers, buissons, bâtiments, champs, tombes =====

const SPR = (() => {
  const S = 64; // pixels par case dans les sprites
  const cache = new Map();
  function toile(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function obtenir(cle, fab) { let s = cache.get(cle); if (!s) { s = fab(); cache.set(cle, s); } return s; }
  const rnd = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // --- petites aides de dessin ---
  function boule(ctx, x, y, r, coul, clair, sombre) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, clair); g.addColorStop(0.55, coul); g.addColorStop(1, sombre);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function contour(ctx, coul, l) { ctx.strokeStyle = coul; ctx.lineWidth = l; ctx.stroke(); }
  function rectArrondi(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  // ================= ARBRES =================
  const FEUILLAGE = {
    chene: [['#86c95e', '#5ea845', '#3f7d33'], ['#5aa04a', '#3f8a3a', '#2a5f2a'], null, null],
    bouleau: [['#b4dc6e', '#8cc356', '#5f9a3e'], ['#94c95a', '#74ad48', '#4e8236'], null, null],
    pommier: [['#9ad46a', '#6db150', '#477f37'], ['#6db150', '#4f9440', '#34682d'], null, null]
  };
  const AUTOMNE = [['#f0b13c', '#d98a2b', '#a65a1d'], ['#e8743a', '#c9522b', '#8e331c'], ['#f2d25a', '#d9ad36', '#9c7a22']];

  function arbre(esp, v, saison, stade, brule) {
    return obtenir(`a|${esp}|${v}|${saison}|${stade}|${brule ? 1 : 0}`, () => peindreArbre(esp, v, saison, stade, brule));
  }
  function peindreArbre(esp, v, saison, stade, brule) {
    const k = [0.42, 0.72, 1][stade];
    const W = 96, H = 120;
    const c = toile(W, H), ctx = c.getContext('2d');
    const ax = W / 2, ay = H - 8;
    ctx.translate(ax, ay);
    ctx.scale(k, k);
    const r = rnd(v * 977 + esp.length * 31 + stade);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (brule) {
      ctx.fillStyle = '#2a2420';
      ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-3, -34); ctx.lineTo(1, -40); ctx.lineTo(3, -30); ctx.lineTo(5, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-2, -22); ctx.lineTo(-13, -33); ctx.moveTo(2, -27); ctx.lineTo(12, -38); ctx.moveTo(0, -34); ctx.lineTo(-4, -46); ctx.stroke();
      ctx.fillStyle = 'rgba(255,120,40,0.25)'; ctx.beginPath(); ctx.arc(-1, -12, 2, 0, 7); ctx.fill();
      return { c, ax, ay, k: 1 };
    }
    if (esp === 'sapin') peindreSapin(ctx, v, saison, r);
    else if (esp === 'palmier') peindrePalmier(ctx, v, saison, r);
    else peindreFeuillu(ctx, esp, v, saison, r, stade);
    return { c, ax, ay, k: 1 };
  }

  function tronc(ctx, h, l, coul, sombre) {
    ctx.beginPath(); ctx.moveTo(-l, 0); ctx.quadraticCurveTo(-l * 0.6, -h * 0.5, -l * 0.45, -h); ctx.lineTo(l * 0.45, -h); ctx.quadraticCurveTo(l * 0.6, -h * 0.5, l, 0);
    ctx.closePath(); ctx.fillStyle = coul; ctx.fill(); contour(ctx, sombre, 1.6);
    ctx.fillStyle = sombre; ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.moveTo(l * 0.1, 0); ctx.quadraticCurveTo(l * 0.2, -h * 0.5, l * 0.1, -h); ctx.lineTo(l * 0.45, -h); ctx.quadraticCurveTo(l * 0.6, -h * 0.5, l, 0); ctx.fill();
    ctx.globalAlpha = 1;
  }

  function peindreFeuillu(ctx, esp, v, saison, r, stade) {
    const bouleau = esp === 'bouleau', pommier = esp === 'pommier';
    const hT = bouleau ? 34 : pommier ? 22 : 26;
    const lT = bouleau ? 4.5 : pommier ? 5 : 6.5;
    if (bouleau) {
      tronc(ctx, hT, lT, '#eeeae0', '#7a746a');
      ctx.strokeStyle = '#3a3632'; ctx.lineWidth = 1.5;
      for (let y = -6; y > -hT + 4; y -= 6 + r() * 4) { ctx.beginPath(); ctx.moveTo(-lT * 0.6, y); ctx.lineTo(-lT * 0.6 + 3 + r() * 3, y - 1); ctx.stroke(); }
    } else tronc(ctx, hT, lT, '#7a5534', '#4a3220');
    // branches visibles (surtout en hiver)
    const cy = -hT - (bouleau ? 12 : 14);
    const rayon = bouleau ? 17 : pommier ? 19 : 23;
    if (saison === 3) {
      ctx.strokeStyle = bouleau ? '#5a544c' : '#5a3d26'; ctx.lineWidth = 2.6;
      const br = [[-1, -0.9], [0.9, -0.8], [-0.3, -1.2], [0.4, -1.15], [-1.1, -0.4], [1.1, -0.35]];
      for (const [bx, by] of br) {
        ctx.beginPath(); ctx.moveTo(0, -hT + 4); ctx.quadraticCurveTo(bx * rayon * 0.4, cy + 6, bx * rayon * 0.9, cy + by * rayon * 0.6); ctx.stroke();
      }
      ctx.lineWidth = 1.4;
      for (const [bx, by] of br) { ctx.beginPath(); ctx.moveTo(bx * rayon * 0.6, cy + by * rayon * 0.3); ctx.lineTo(bx * rayon * 1.05, cy + by * rayon * 0.9); ctx.stroke(); }
      // neige sur les branches
      ctx.fillStyle = '#f6f9ff';
      for (const [bx, by] of br) { ctx.beginPath(); ctx.ellipse(bx * rayon * 0.8, cy + by * rayon * 0.55 - 1.5, 4, 1.8, 0, 0, 7); ctx.fill(); }
      return;
    }
    // amas de feuillage
    const n = bouleau ? 9 : 8;
    const blobs = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.6;
      const d = i === 0 ? 0 : rayon * (0.45 + r() * 0.35);
      blobs.push({ x: Math.cos(a) * d * 1.05, y: cy + Math.sin(a) * d * 0.8 - (i === 0 ? 4 : 0), r: rayon * (0.42 + r() * 0.22) * (bouleau ? 0.85 : 1) });
    }
    blobs.sort((a, b) => a.y - b.y);
    let pal;
    if (saison === 2) pal = AUTOMNE[(v + (bouleau ? 2 : 0)) % 3];
    else pal = FEUILLAGE[esp][saison === 0 ? 0 : 1];
    if (saison === 2 && bouleau) pal = AUTOMNE[2];
    // ombre intérieure
    for (const b of blobs) { ctx.fillStyle = pal[2]; ctx.beginPath(); ctx.arc(b.x + 2, b.y + 3, b.r, 0, 7); ctx.fill(); }
    ctx.lineWidth = 2;
    for (const b of blobs) {
      const autre = saison === 2 && r() < 0.35 ? AUTOMNE[(v + 1) % 3] : pal;
      boule(ctx, b.x, b.y, b.r, autre[1], autre[0], autre[2]);
    }
    // liseré sombre autour
    ctx.globalCompositeOperation = 'destination-over';
    for (const b of blobs) { ctx.fillStyle = 'rgba(30,50,25,0.85)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 1.6, 0, 7); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
    // reflets
    ctx.fillStyle = 'rgba(255,255,230,0.22)';
    for (const b of blobs.slice(0, 4)) { ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.32, 0, 7); ctx.fill(); }
    // fleurs du printemps
    if (saison === 0 && (pommier || v === 1)) {
      ctx.fillStyle = pommier ? '#ffd6e4' : '#fff6d0';
      for (let i = 0; i < 14; i++) { const b = blobs[i % blobs.length]; ctx.beginPath(); ctx.arc(b.x + (r() - 0.5) * b.r * 1.4, b.y + (r() - 0.5) * b.r * 1.2, 1.6, 0, 7); ctx.fill(); }
    }
  }

  function peindreSapin(ctx, v, saison, r) {
    tronc(ctx, 12, 4.5, '#6a4a30', '#3f2b1c');
    const etages = 4;
    const base = v === 2 ? 30 : 26;
    const sombre = '#24553a', moyen = saison === 0 ? '#3f8a55' : '#356f4a', clair = saison === 0 ? '#5fb070' : '#4f8f5e';
    for (let e = 0; e < etages; e++) {
      const w = base * (1 - e * 0.2), y = -10 - e * 12, h = 22;
      ctx.beginPath(); ctx.moveTo(-w, y); ctx.quadraticCurveTo(0, y + 4, w, y); ctx.lineTo(0, y - h); ctx.closePath();
      ctx.fillStyle = moyen; ctx.fill(); contour(ctx, '#173a26', 1.8);
      ctx.beginPath(); ctx.moveTo(-w, y); ctx.quadraticCurveTo(-w * 0.4, y + 2.5, 0, y + 2); ctx.lineTo(0, y - h); ctx.closePath();
      ctx.fillStyle = clair; ctx.fill();
      ctx.beginPath(); ctx.moveTo(w, y); ctx.quadraticCurveTo(w * 0.5, y + 2.5, 0, y + 2); ctx.lineTo(0, y - h); ctx.closePath();
      ctx.fillStyle = sombre; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1;
      if (saison === 3) {
        ctx.fillStyle = '#f6f9ff';
        ctx.beginPath(); ctx.moveTo(-w * 0.55, y - h * 0.45); ctx.lineTo(0, y - h); ctx.lineTo(w * 0.55, y - h * 0.45); ctx.quadraticCurveTo(0, y - h * 0.3, -w * 0.55, y - h * 0.45); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-w * 0.5, y + 0.5, w * 0.35, 2.2, 0, 0, 7); ctx.fill();
      }
    }
  }

  function peindrePalmier(ctx, v, saison, r) {
    const courbe = v === 0 ? 8 : v === 1 ? -6 : 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(courbe * 1.6, -24, courbe, -48); ctx.stroke();
    ctx.strokeStyle = '#9a7448'; ctx.lineWidth = 5.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(courbe * 1.6, -24, courbe, -48); ctx.stroke();
    ctx.strokeStyle = '#6e5030'; ctx.lineWidth = 1.4;
    for (let t = 0.1; t < 0.95; t += 0.12) {
      const x = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * courbe * 1.6 + t * t * courbe, y = 2 * (1 - t) * t * -24 + t * t * -48;
      ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y + 1); ctx.stroke();
    }
    const tx = courbe, ty = -48;
    const feuilles = 7;
    for (let i = 0; i < feuilles; i++) {
      const a = -Math.PI / 2 + (i - (feuilles - 1) / 2) * 0.5 + (r() - 0.5) * 0.2;
      const L = 30 + r() * 8;
      const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.6 + L * 0.35;
      const mx = tx + Math.cos(a) * L * 0.5, my = ty + Math.sin(a) * L * 0.5 - 8;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(mx - 5, my, ex, ey); ctx.quadraticCurveTo(mx + 5, my + 6, tx, ty);
      ctx.fillStyle = i % 2 ? '#4f9e3a' : '#62b347'; ctx.fill(); contour(ctx, '#2a5a22', 1.4);
    }
    ctx.fillStyle = '#6a4a28';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(tx - 3 + i * 3, ty + 3 + (i % 2) * 2, 3, 0, 7); ctx.fill(); }
  }

  // ================= ROCHERS, BUISSONS =================
  function rocher(nature, v, taille) {
    return obtenir(`r|${nature}|${v}|${taille}`, () => {
      const c = toile(80, 64), ctx = c.getContext('2d');
      const ax = 40, ay = 56;
      ctx.translate(ax, ay);
      const k = [0.55, 0.78, 1][taille];
      ctx.scale(k, k);
      const r = rnd(v * 131 + nature.length);
      const base = nature === 'pierre' ? ['#b9b4aa', '#99948a', '#6f6a62'] : nature === 'fer' ? ['#a89a8e', '#857668', '#5e5248'] : ['#b8ad94', '#968a72', '#6a604e'];
      const pts = [];
      const n = 8;
      for (let i = 0; i < n; i++) {
        const a = Math.PI + (i / (n - 1)) * Math.PI;
        const rr = 20 + r() * 8;
        pts.push([Math.cos(a) * rr * 1.15, Math.sin(a) * rr * (0.85 + r() * 0.3)]);
      }
      ctx.beginPath(); ctx.moveTo(-24, 0);
      for (const p of pts) ctx.lineTo(p[0], p[1]);
      ctx.lineTo(24, 0); ctx.closePath();
      ctx.fillStyle = base[1]; ctx.fill(); contour(ctx, '#3e3a36', 2);
      // face éclairée
      ctx.beginPath(); ctx.moveTo(-22, -2);
      for (let i = 0; i < n / 2 + 1; i++) ctx.lineTo(pts[i][0] * 0.95, pts[i][1] * 0.95);
      ctx.lineTo(0, -6); ctx.closePath(); ctx.fillStyle = base[0]; ctx.fill();
      ctx.beginPath(); ctx.moveTo(4, -4); ctx.lineTo(pts[n - 2][0] * 0.9, pts[n - 2][1] * 0.8); ctx.lineTo(22, -1); ctx.closePath(); ctx.fillStyle = base[2]; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1;
      // fissures
      ctx.strokeStyle = 'rgba(40,36,32,0.6)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-6, -18); ctx.lineTo(-2, -10); ctx.lineTo(-5, -4); ctx.stroke();
      if (nature !== 'pierre') {
        const col = nature === 'fer' ? ['#c4703a', '#e08a4a'] : ['#f2cf3a', '#fff2a0'];
        for (let i = 0; i < 6; i++) {
          const x = (r() - 0.5) * 30, y = -4 - r() * 18;
          ctx.fillStyle = col[0]; ctx.beginPath(); ctx.arc(x, y, 2.4 + r() * 1.5, 0, 7); ctx.fill();
          ctx.fillStyle = col[1]; ctx.beginPath(); ctx.arc(x - 0.7, y - 0.7, 0.9, 0, 7); ctx.fill();
        }
      }
      return { c, ax, ay };
    });
  }

  function buisson(v, saison) {
    return obtenir(`b|${v}|${saison}`, () => {
      const c = toile(56, 44), ctx = c.getContext('2d');
      const ax = 28, ay = 38;
      ctx.translate(ax, ay);
      const r = rnd(v * 71 + 3);
      const pal = saison === 2 ? ['#c9a040', '#a87e2e', '#6e5220'] : saison === 3 ? ['#8a9a7a', '#6a7a5e', '#46523e'] : ['#7cbf5a', '#57983f', '#386a2a'];
      const blobs = [];
      for (let i = 0; i < 6; i++) blobs.push({ x: (r() - 0.5) * 26, y: -8 - r() * 10, r: 7 + r() * 4 });
      blobs.sort((a, b) => a.y - b.y);
      ctx.globalCompositeOperation = 'destination-over';
      ctx.globalCompositeOperation = 'source-over';
      for (const b of blobs) { ctx.fillStyle = '#24401c'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 1.5, 0, 7); ctx.fill(); }
      for (const b of blobs) boule(ctx, b.x, b.y, b.r, pal[1], pal[0], pal[2]);
      if (saison === 3) { ctx.fillStyle = '#f4f8ff'; for (const b of blobs.slice(0, 3)) { ctx.beginPath(); ctx.ellipse(b.x, b.y - b.r * 0.6, b.r * 0.7, b.r * 0.3, 0, 0, 7); ctx.fill(); } }
      return { c, ax, ay, baies: blobs.map(b => [b.x + (r() - 0.5) * 6, b.y + (r() - 0.3) * 6]) };
    });
  }

  // ================= CHAMPS, TOMBES, DÉCOMBRES =================
  function champ(etat, v) {
    // etat : 'friche', 'laboure', 'pousse', 'vert', 'mur'
    return obtenir(`c|${etat}|${v}`, () => {
      const c = toile(S + 2, S + 18), ctx = c.getContext('2d');
      const ax = 1, ay = S + 1;
      ctx.translate(1, 17);
      const r = rnd(v * 13 + etat.length);
      if (etat === 'friche') {
        ctx.fillStyle = 'rgba(122,96,60,0.45)'; rectArrondi(ctx, 3, 3, S - 6, S - 6, 6); ctx.fill();
        ctx.strokeStyle = 'rgba(80,60,36,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); rectArrondi(ctx, 3, 3, S - 6, S - 6, 6); ctx.stroke(); ctx.setLineDash([]);
        return { c, ax, ay };
      }
      ctx.fillStyle = '#8a6a44'; rectArrondi(ctx, 2, 2, S - 4, S - 4, 5); ctx.fill();
      ctx.strokeStyle = '#6a4e30'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = '#6f5334'; ctx.lineWidth = 3;
      for (let y = 9; y < S - 4; y += 9) { ctx.beginPath(); ctx.moveTo(6, y); ctx.lineTo(S - 6, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(176,140,96,0.6)'; ctx.lineWidth = 1.2;
      for (let y = 6; y < S - 4; y += 9) { ctx.beginPath(); ctx.moveTo(6, y); ctx.lineTo(S - 6, y); ctx.stroke(); }
      if (etat === 'laboure') return { c, ax, ay };
      for (let y = 9; y < S - 4; y += 9) for (let x = 8; x < S - 6; x += 7) {
        const jx = x + (r() - 0.5) * 2;
        if (etat === 'pousse') { ctx.fillStyle = '#7ec95a'; ctx.beginPath(); ctx.ellipse(jx, y - 2, 2.2, 1.4, -0.5, 0, 7); ctx.ellipse(jx + 2, y - 2.5, 2, 1.2, 0.5, 0, 7); ctx.fill(); }
        else {
          const mur = etat === 'mur';
          const h = mur ? 15 : 10;
          ctx.strokeStyle = mur ? '#c9a23e' : '#5fa83f'; ctx.lineWidth = 1.6;
          for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(jx + k, y); ctx.lineTo(jx + k * 2.5, y - h + Math.abs(k) * 2); ctx.stroke(); }
          if (mur) { ctx.fillStyle = '#e8c45a'; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.ellipse(jx + k * 2.5, y - h + Math.abs(k) * 2 - 2, 1.6, 3.4, k * 0.3, 0, 7); ctx.fill(); } }
        }
      }
      return { c, ax, ay };
    });
  }

  function tombe(race, v) {
    return obtenir(`t|${race}|${v}`, () => {
      const c = toile(30, 34), ctx = c.getContext('2d');
      const ax = 15, ay = 30;
      ctx.translate(ax, ay);
      ctx.fillStyle = 'rgba(70,90,50,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 3.5, 0, 0, 7); ctx.fill();
      if (race === 'orque') {
        // pieu de bois orné d'un tissu rouge et d'une plume
        ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.moveTo(-2.5, 0); ctx.lineTo(-2.5, -18); ctx.lineTo(0, -22); ctx.lineTo(2.5, -18); ctx.lineTo(2.5, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = '#b8402e'; ctx.fillRect(-3, -14, 6, 3); ctx.beginPath(); ctx.moveTo(2, -13); ctx.lineTo(6, -6); ctx.lineTo(3, -7); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.ellipse(-4, -9, 1.4, 4, 0.4, 0, 7); ctx.fill();
      } else {
        const coul = race === 'nain' ? '#8f8a84' : race === 'sylvain' ? '#d8d4c8' : '#aaa59c';
        ctx.beginPath();
        if (race === 'nain') { ctx.moveTo(-7, 0); ctx.lineTo(-7, -14); ctx.lineTo(0, -19); ctx.lineTo(7, -14); ctx.lineTo(7, 0); }
        else { ctx.moveTo(-6, 0); ctx.lineTo(-6, -12); ctx.arc(0, -12, 6, Math.PI, 0); ctx.lineTo(6, 0); }
        ctx.closePath(); ctx.fillStyle = coul; ctx.fill(); contour(ctx, '#4a4640', 1.4);
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-5, -13, 3, 12);
        ctx.strokeStyle = 'rgba(60,56,50,0.7)'; ctx.lineWidth = 1;
        if (race === 'sylvain') { ctx.beginPath(); ctx.ellipse(0, -9, 2, 4, 0.4, 0, 7); ctx.stroke(); }
        else if (race === 'humain') { ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, -6); ctx.moveTo(-3, -12); ctx.lineTo(3, -12); ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(-3, -11); ctx.lineTo(0, -5); ctx.lineTo(3, -11); ctx.stroke(); }
      }
      return { c, ax, ay };
    });
  }

  function decombres(v) {
    return obtenir(`d|${v}`, () => {
      const c = toile(110, 50), ctx = c.getContext('2d');
      const ax = 55, ay = 44;
      ctx.translate(ax, ay);
      const r = rnd(v * 7 + 1);
      ctx.fillStyle = 'rgba(60,50,40,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 10, 0, 0, 7); ctx.fill();
      for (let i = 0; i < 16; i++) {
        const x = (r() - 0.5) * 70, y = -2 - r() * 12;
        if (r() < 0.5) { ctx.fillStyle = r() < 0.5 ? '#9a948a' : '#7d776e'; ctx.beginPath(); ctx.arc(x, y, 3 + r() * 4, 0, 7); ctx.fill(); contour(ctx, '#4a463f', 1); }
        else { ctx.save(); ctx.translate(x, y); ctx.rotate((r() - 0.5) * 2); ctx.fillStyle = r() < 0.5 ? '#6e4e30' : '#3a2e24'; ctx.fillRect(-10, -2, 20, 4); ctx.restore(); }
      }
      return { c, ax, ay };
    });
  }

  // ================= BÂTIMENTS =================
  // Chaque sprite : { c, ax, ay, fenetres:[{x,y,w,h}], cheminees:[{x,y}], drapeaux:[{x,y,t}], feux:[{x,y,r}] } (en pixels du sprite, origine = ancre)
  const MAT = {
    humain: { bois: '#8a6240', boisS: '#5a3e26', mur: ['#c9a27a', '#efe2c2', '#b3aea4'], toit: ['#d8b45c', '#b5532f', '#56627a'], toitS: ['#a5853a', '#7d3520', '#38425a'] },
    sylvain: { bois: '#b48a56', boisS: '#7a5a34', mur: ['#7aa858', '#d9c08a', '#c9b080'], toit: ['#5f9a48', '#5f9e58', '#3e8a6e'], toitS: ['#3f6e30', '#3f7040', '#265e4a'] },
    nain: { bois: '#7a5a3a', boisS: '#4a3420', mur: ['#9a948c', '#958e86', '#a09a92'], toit: ['#6a625a', '#5a5148', '#4a4f5a'], toitS: ['#45403a', '#3a342e', '#2e323c'] },
    orque: { bois: '#6a4a30', boisS: '#3e2a1a', mur: ['#8a6a4a', '#6e5236', '#5e4a36'], toit: ['#7a6a4a', '#6a5a3a', '#5a3a2a'], toitS: ['#4e4430', '#463a26', '#3a261c'] }
  };

  function batiment(type, niv, race, couleur) {
    return obtenir(`B|${type}|${niv}|${race}|${couleur}`, () => peindreBatiment(type, niv, race, couleur));
  }

  function peindreBatiment(type, niv, race, couleur) {
    const d = DEF_BAT[type];
    const w = d.w, h = d.h;
    const marge = 40;
    const hauteurSup = type === 'tour' ? 3.4 : type === 'moulin' || type === 'atelier' ? 2.7 : type === 'maison' && niv === 3 ? 2.6 : type === 'centre' ? (niv >= 4 ? 3.2 : niv >= 2 ? 2.4 : 1.2) : type === 'temple' ? 2.6 : 1.9;
    const c = toile(w * S + marge * 2, (h + hauteurSup) * S + marge);
    const ctx = c.getContext('2d');
    const ax = marge, ay = c.height - marge * 0.5;
    ctx.translate(ax, ay);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const info = { c, ax, ay, fenetres: [], cheminees: [], drapeaux: [], feux: [], lumieres: [] };
    const W = w * S;
    const m = MAT[race] || MAT.humain;
    const f = {
      maison: peindreMaison, centre: peindreCentre, grenier: peindreGrenier, ponton: peindrePonton, mine: peindreMine,
      forge: peindreForge, temple: peindreTemple, tour: peindreTour, caserne: peindreCaserne, geole: peindreGeole, port: peindrePort, moulin: peindreMoulin, ecole: peindreEcole, atelier: peindreAtelier
    }[type];
    f(ctx, info, W, h * S, niv, race, m, couleur);
    return info;
  }

  // Une façade avec un toit : la brique de base de la plupart des bâtiments
  function facade(ctx, info, x, larg, hMur, hToit, o) {
    const m = o.m;
    // mur
    ctx.beginPath(); ctx.rect(x, -hMur, larg, hMur);
    ctx.fillStyle = o.mur; ctx.fill(); contour(ctx, '#3a2c20', 2);
    if (o.pierre) {
      ctx.strokeStyle = 'rgba(60,56,50,0.45)'; ctx.lineWidth = 1.2;
      for (let y = -6; y > -hMur; y -= 8) {
        ctx.beginPath(); ctx.moveTo(x + 1, y); ctx.lineTo(x + larg - 1, y); ctx.stroke();
        const dec = ((y / 8) | 0) % 2 ? 0 : 7;
        for (let xx = x + 4 + dec; xx < x + larg - 2; xx += 14) { ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx, y - 8); ctx.stroke(); }
      }
    }
    if (o.colombage) {
      ctx.strokeStyle = m.boisS; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, -hMur * 0.5); ctx.lineTo(x + larg, -hMur * 0.5); ctx.stroke();
      for (let xx = x + larg / 4; xx < x + larg; xx += larg / 4) { ctx.beginPath(); ctx.moveTo(xx, 0); ctx.lineTo(xx, -hMur); ctx.stroke(); }
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, -hMur * 0.5); ctx.lineTo(x + larg / 4, -hMur); ctx.moveTo(x + larg, -hMur * 0.5); ctx.lineTo(x + larg * 0.75, -hMur); ctx.stroke();
    }
    if (o.rondins) {
      ctx.strokeStyle = 'rgba(40,26,14,0.55)'; ctx.lineWidth = 1.6;
      for (let y = -5; y > -hMur; y -= 6) { ctx.beginPath(); ctx.moveTo(x + 1, y); ctx.lineTo(x + larg - 1, y); ctx.stroke(); }
    }
    // ombre portée du toit sur le mur
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x, -hMur, larg, 7);
    // toit
    const deb = o.debord || 7;
    const xa = x - deb, xb = x + larg + deb;
    const ya = -hMur + 3, yb = -hMur - hToit;
    ctx.beginPath();
    if (o.toitForme === 'cone') { ctx.moveTo(xa, ya); ctx.quadraticCurveTo((xa + xb) / 2, ya + 5, xb, ya); ctx.lineTo((xa + xb) / 2, yb - hToit * 0.25); ctx.closePath(); }
    else if (o.toitForme === 'dome') { ctx.moveTo(xa, ya); ctx.bezierCurveTo(xa, yb + 4, xb, yb + 4, xb, ya); ctx.quadraticCurveTo((xa + xb) / 2, ya + 6, xa, ya); }
    else if (o.toitForme === 'plat') { ctx.moveTo(xa, ya); ctx.lineTo(xb, ya); ctx.lineTo(xb - 4, yb); ctx.lineTo(xa + 4, yb); ctx.closePath(); }
    else { ctx.moveTo(xa, ya); ctx.lineTo(xb, ya); ctx.lineTo(xb - hToit * 0.42, yb); ctx.lineTo(xa + hToit * 0.42, yb); ctx.closePath(); }
    const g = ctx.createLinearGradient(0, yb, 0, ya);
    g.addColorStop(0, eclaircir(o.toit, 0.18)); g.addColorStop(1, o.toit);
    ctx.fillStyle = g; ctx.fill(); contour(ctx, o.toitS, 2.2);
    // motif du toit
    ctx.save(); ctx.clip();
    ctx.strokeStyle = rgba(o.toitS, 0.55); ctx.lineWidth = 1.4;
    if (o.motif === 'chaume') {
      for (let i = 0; i < 40; i++) { const xx = xa + (i / 40) * (xb - xa); ctx.beginPath(); ctx.moveTo(xx, ya); ctx.lineTo(xx + (xx - (xa + xb) / 2) * -0.25, yb); ctx.stroke(); }
    } else if (o.motif === 'tuiles') {
      for (let y = ya - 6; y > yb; y -= 7) for (let xx = xa + ((((ya - y) / 7) | 0) % 2) * 5; xx < xb; xx += 10) { ctx.beginPath(); ctx.arc(xx, y, 5, 0, Math.PI); ctx.stroke(); }
    } else if (o.motif === 'ardoise') {
      for (let y = ya - 5; y > yb; y -= 6) { ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke(); }
    } else if (o.motif === 'feuilles') {
      for (let i = 0; i < 26; i++) { const xx = xa + Math.random() * (xb - xa), yy = yb + Math.random() * (ya - yb); ctx.beginPath(); ctx.ellipse(xx, yy, 4, 2, Math.random() * 3, 0, 7); ctx.stroke(); }
    } else if (o.motif === 'peaux') {
      ctx.setLineDash([3, 3]);
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(xa + (xb - xa) * i / 4, ya); ctx.lineTo((xa + xb) / 2, yb - 10); ctx.stroke(); }
      ctx.setLineDash([]);
    }
    ctx.restore();
    // reflet sur le faîte
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
    if (!o.toitForme) { ctx.beginPath(); ctx.moveTo(xa + hToit * 0.42 + 2, yb + 2); ctx.lineTo(xb - hToit * 0.42 - 2, yb + 2); ctx.stroke(); }
    return { xa, xb, ya, yb };
  }

  function porte(ctx, x, l, h, coul, ronde) {
    ctx.beginPath();
    if (ronde) { ctx.moveTo(x, 0); ctx.lineTo(x, -h + l / 2); ctx.arc(x + l / 2, -h + l / 2, l / 2, Math.PI, 0); ctx.lineTo(x + l, 0); }
    else ctx.rect(x, -h, l, h);
    ctx.fillStyle = coul; ctx.fill(); contour(ctx, '#2a1c12', 1.8);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + l * 0.55, -h + 3, l * 0.4, h - 3);
    ctx.fillStyle = '#e0c060'; ctx.beginPath(); ctx.arc(x + l * 0.78, -h * 0.45, 1.5, 0, 7); ctx.fill();
  }
  function fenetre(ctx, info, x, y, l, h, ronde, volets) {
    ctx.beginPath();
    if (ronde) ctx.arc(x + l / 2, y + h / 2, l / 2, 0, 7); else ctx.rect(x, y, l, h);
    ctx.fillStyle = '#3a4250'; ctx.fill(); contour(ctx, '#2a1c12', 1.6);
    ctx.strokeStyle = '#6a5038'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x + l / 2, y); ctx.lineTo(x + l / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + l, y + h / 2); ctx.stroke();
    if (volets) { ctx.fillStyle = volets; ctx.fillRect(x - 4, y, 4, h); ctx.fillRect(x + l, y, 4, h); ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 1; ctx.strokeRect(x - 4, y, 4, h); ctx.strokeRect(x + l, y, 4, h); }
    info.fenetres.push({ x, y, w: l, h, r: ronde });
  }
  function cheminee(ctx, info, x, y, l, h, coul) {
    ctx.fillStyle = coul; ctx.fillRect(x, y - h, l, h); ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 1.6; ctx.strokeRect(x, y - h, l, h);
    ctx.fillStyle = '#2a2420'; ctx.fillRect(x - 1, y - h - 3, l + 2, 4);
    info.cheminees.push({ x: x + l / 2, y: y - h - 3 });
  }
  function mat(ctx, info, x, y, h) {
    ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
    ctx.fillStyle = '#d8b860'; ctx.beginPath(); ctx.arc(x, y - h, 2.4, 0, 7); ctx.fill();
    info.drapeaux.push({ x: x + 1, y: y - h + 3, t: 1 });
  }

  // le dernier cri : deux étages, des vitres partout, et la marque de chaque peuple
  function peindreGrandeMaison(ctx, info, W, H, race, m) {
    const x = 8, larg = W - 16;
    if (race === 'sylvain') { // un arbre à lanternes, plus haut que les autres
      peindreMaison(ctx, info, W, H, 2, race, m);
      ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - 46, -92); ctx.quadraticCurveTo(W / 2, -78, W / 2 + 46, -92); ctx.stroke();
      ctx.fillStyle = '#b48a56'; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(W / 2 + s * 40, -104, 14, 0, 7); ctx.fill(); ctx.stroke(); fenetre(ctx, info, W / 2 + s * 40 - 5, -110, 10, 11, true); }
      for (let i = 0; i < 6; i++) { const lx = W / 2 - 44 + i * 17.6, ly = -76 + Math.sin(i * 2) * 5; ctx.strokeStyle = '#5a4a2a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx, ly - 9); ctx.lineTo(lx, ly); ctx.stroke(); ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(lx, ly + 3, 3.6, 0, 7); ctx.fill(); contour(ctx, '#8a6a2a', 1); info.lumieres.push({ x: lx, y: ly + 3, r: 0.6 }); }
      return;
    }
    const pierre = race !== 'orque', mur = race === 'humain' ? '#d9c7a4' : race === 'nain' ? '#aaa39a' : '#5b5550', toit = race === 'humain' ? '#3f5f7c' : race === 'nain' ? '#3e4656' : '#43404a';
    const hm = 96, ht = race === 'nain' ? 30 : 48;
    facade(ctx, info, x, larg, hm, ht, { m, mur, pierre, rondins: false, toit, toitS: assombrir(toit, 0.35), toitForme: race === 'nain' ? 'plat' : undefined, motif: 'ardoise', debord: 8 });
    ctx.fillStyle = race === 'nain' ? '#d6b040' : race === 'orque' ? '#8a3028' : '#7a5a3a'; ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 1.4; ctx.fillRect(x - 2, -52, larg + 4, 5); ctx.strokeRect(x - 2, -52, larg + 4, 5);
    porte(ctx, W / 2 - 11, 22, 36, race === 'orque' ? '#3a3036' : '#5a3a22', race !== 'orque');
    for (const fx of [x + 9, x + larg - 24]) fenetre(ctx, info, fx, -40, 15, 18, false, race === 'humain' ? '#3f6a7a' : null);
    for (const fx of [x + 9, W / 2 - 7, x + larg - 24]) fenetre(ctx, info, fx, -84, 15, 20, false, race === 'humain' ? '#3f6a7a' : null);
    if (race === 'orque') { ctx.fillStyle = '#c8ccd4'; ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 1; for (let i = 0; i < 7; i++) for (const yy of [-10, -62]) { ctx.beginPath(); ctx.arc(x + 6 + i * (larg - 12) / 6, yy, 1.8, 0, 7); ctx.fill(); } ctx.fillStyle = '#d8ccb0'; for (const s of [0.18, 0.5, 0.82]) { const px = x + larg * s; ctx.beginPath(); ctx.moveTo(px - 4, -hm - ht + 5); ctx.lineTo(px, -hm - ht - 14); ctx.lineTo(px + 4, -hm - ht + 5); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    else { ctx.fillStyle = '#7a5a3a'; for (const fx of [x + 7, x + larg - 26]) { ctx.fillRect(fx, -63, 20, 4); ctx.fillStyle = '#e86a8a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(fx + 3 + i * 4.6, -65, 2.1, 0, 7); ctx.fill(); } ctx.fillStyle = '#7a5a3a'; } }
    cheminee(ctx, info, x + 12, -hm - ht + 26, 12, 34, '#8a7468'); cheminee(ctx, info, x + larg - 24, -hm - ht + 26, 12, 34, '#8a7468');
    mat(ctx, info, W / 2, -hm - ht, 16);
    ctx.strokeStyle = '#3a322a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 + 15, -42); ctx.lineTo(W / 2 + 21, -42); ctx.stroke(); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(W / 2 + 18, -41, 6, 8); info.lumieres.push({ x: W / 2 + 21, y: -37, r: 0.8 });
  }

  function peindreMoulin(ctx, info, W, H, niv, race, m) {
    const cl = race === 'humain' ? '#e6d8b8' : race === 'nain' ? '#a09a92' : race === 'orque' ? '#7a5c40' : '#c9b080', toit = race === 'sylvain' ? '#5f9a48' : race === 'orque' ? '#5a3a2a' : '#8a3f2a';
    ctx.beginPath(); ctx.moveTo(W / 2 - 36, 0); ctx.lineTo(W / 2 - 24, -96); ctx.lineTo(W / 2 + 24, -96); ctx.lineTo(W / 2 + 36, 0); ctx.closePath(); ctx.fillStyle = cl; ctx.fill(); contour(ctx, '#3a2c20', 2.2);
    ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.beginPath(); ctx.moveTo(W / 2 + 6, 0); ctx.lineTo(W / 2 + 6, -96); ctx.lineTo(W / 2 + 24, -96); ctx.lineTo(W / 2 + 36, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,44,30,0.4)'; ctx.lineWidth = 1.3; for (let y = -14; y > -92; y -= 14) { const e = 36 + y * 0.125; ctx.beginPath(); ctx.moveTo(W / 2 - e + 1, y); ctx.lineTo(W / 2 + e - 1, y); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(W / 2 - 31, -94); ctx.quadraticCurveTo(W / 2 - 22, -136, W / 2, -140); ctx.quadraticCurveTo(W / 2 + 22, -136, W / 2 + 31, -94); ctx.closePath(); ctx.fillStyle = toit; ctx.fill(); contour(ctx, assombrir(toit, 0.4), 2.2);
    porte(ctx, W / 2 - 10, 20, 32, '#5a3e26', true); fenetre(ctx, info, W / 2 - 6, -66, 12, 13, false);
    for (const [sx, sy] of [[W / 2 + 40, -6], [W / 2 + 50, -4], [W / 2 - 46, -5]]) { ctx.fillStyle = '#e2d2a8'; ctx.beginPath(); ctx.ellipse(sx, sy, 7, 9, 0, 0, 7); ctx.fill(); contour(ctx, '#7a6a4a', 1.4); }
  }
  function peindreEcole(ctx, info, W, H, niv, race, m) {
    const x = 6, larg = W - 12, mur = race === 'orque' ? '#7a5a3e' : race === 'sylvain' ? '#d9c79a' : race === 'nain' ? '#a29a90' : '#efe0bc', toit = race === 'sylvain' ? '#4f8f5e' : race === 'orque' ? '#6a4030' : '#3f7a72';
    facade(ctx, info, x, larg, 54, 44, { m, mur, pierre: race === 'nain', rondins: race === 'orque', toit, toitS: assombrir(toit, 0.35), motif: race === 'sylvain' ? 'feuilles' : 'tuiles' });
    for (const fx of [x + 8, x + 27, x + larg - 41, x + larg - 22]) fenetre(ctx, info, fx, -44, 13, 20, false);
    porte(ctx, W / 2 - 10, 20, 32, '#7a3a2a', true);
    const bx = W / 2 - 9, by = -98; ctx.fillStyle = mur; ctx.fillRect(bx, by - 20, 18, 24); ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 1.7; ctx.strokeRect(bx, by - 20, 18, 24); ctx.fillStyle = '#d8b040'; ctx.beginPath(); ctx.arc(W / 2, by - 8, 5, Math.PI, 0); ctx.lineTo(W / 2 + 6, by - 4); ctx.lineTo(W / 2 - 6, by - 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = toit; ctx.beginPath(); ctx.moveTo(bx - 4, by - 19); ctx.lineTo(W / 2, by - 36); ctx.lineTo(bx + 22, by - 19); ctx.closePath(); ctx.fill(); contour(ctx, '#2a1c12', 1.6);
    ctx.fillStyle = '#2f4a3c'; ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2.4; ctx.fillRect(x + larg - 26, -17, 22, 14); ctx.strokeRect(x + larg - 26, -17, 22, 14); ctx.strokeStyle = '#f2f2ea'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x + larg - 22, -12); ctx.lineTo(x + larg - 13, -12); ctx.moveTo(x + larg - 22, -8); ctx.lineTo(x + larg - 9, -8); ctx.stroke();
    mat(ctx, info, x + 10, -92, 12);
  }
  function peindreAtelier(ctx, info, W, H, niv, race, m) {
    const x = 4, larg = W - 8, mur = race === 'sylvain' ? '#8a7450' : race === 'orque' ? '#5a4a42' : '#9a5644';
    facade(ctx, info, x + 30, larg - 30, 58, 34, { m, mur, pierre: true, toit: '#4a4f5a', toitS: '#2e323c', motif: 'ardoise' });
    ctx.fillStyle = mur; ctx.beginPath(); ctx.moveTo(x + 4, 0); ctx.lineTo(x + 9, -138); ctx.lineTo(x + 29, -138); ctx.lineTo(x + 34, 0); ctx.closePath(); ctx.fill(); contour(ctx, '#2a1c14', 2); ctx.strokeStyle = 'rgba(40,20,14,0.45)'; ctx.lineWidth = 1.2; for (let y = -10; y > -132; y -= 9) { ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 32, y); ctx.stroke(); }
    ctx.fillStyle = '#3a3434'; ctx.fillRect(x + 6, -146, 26, 9); ctx.strokeStyle = '#1e1814'; ctx.strokeRect(x + 6, -146, 26, 9); info.cheminees.push({ x: x + 19, y: -148 });
    ctx.fillStyle = '#241814'; ctx.fillRect(x + 42, -34, 28, 34); const g = ctx.createRadialGradient(x + 56, -10, 2, x + 56, -10, 20); g.addColorStop(0, '#ffd060'); g.addColorStop(0.5, '#e86a20'); g.addColorStop(1, 'rgba(120,30,10,0)'); ctx.fillStyle = g; ctx.fillRect(x + 42, -34, 28, 34); info.feux.push({ x: x + 56, y: -10, r: 0.5, forge: true });
    ctx.strokeStyle = '#2a1c14'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + 32, -74); ctx.lineTo(x + 76, -74); ctx.lineTo(x + 76, -58); ctx.stroke(); ctx.strokeStyle = '#b87a3a'; ctx.lineWidth = 5; ctx.stroke();
    fenetre(ctx, info, x + larg - 24, -52, 14, 14, false); mat(ctx, info, x + larg - 10, -88, 14);
  }

  function peindreMaison(ctx, info, W, H, niv, race, m) {
    if (niv >= 3) return peindreGrandeMaison(ctx, info, W, H, race, m);
    const x = 10, larg = W - 20;
    if (race === 'humain') {
      if (niv === 0) {
        const p = facade(ctx, info, x + 8, larg - 16, 40, 52, { m, mur: '#a88458', rondins: true, toit: m.toit[0], toitS: m.toitS[0], toitForme: 'cone', motif: 'chaume', debord: 12 });
        porte(ctx, W / 2 - 9, 18, 28, '#5a3e26', true);
        fenetre(ctx, info, x + 18, -30, 11, 11, true);
        mat(ctx, info, (p.xa + p.xb) / 2, p.yb - 12, 10);
      } else if (niv === 1) {
        facade(ctx, info, x, larg, 54, 58, { m, mur: m.mur[1], colombage: true, toit: m.toit[1], toitS: m.toitS[1], motif: 'tuiles' });
        porte(ctx, W / 2 - 10, 20, 32, '#6e4a2c');
        fenetre(ctx, info, x + 12, -44, 14, 14, false, '#4a7a5a');
        fenetre(ctx, info, x + larg - 26, -44, 14, 14, false, '#4a7a5a');
        cheminee(ctx, info, x + larg - 30, -84, 10, 26, '#9a5a3a');
        mat(ctx, info, x + 26, -100, 14);
      } else {
        facade(ctx, info, x - 2, larg + 4, 62, 62, { m, mur: m.mur[2], pierre: true, toit: m.toit[2], toitS: m.toitS[2], motif: 'ardoise' });
        porte(ctx, W / 2 - 11, 22, 36, '#5a3a22', true);
        fenetre(ctx, info, x + 10, -52, 15, 18, false, '#7a3a3a'); fenetre(ctx, info, x + larg - 25, -52, 15, 18, false, '#7a3a3a');
        ctx.fillStyle = '#7a5a3a'; ctx.fillRect(x + 8, -33, 20, 5); ctx.fillStyle = '#e86a8a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + 10 + i * 4, -35, 2.2, 0, 7); ctx.fill(); }
        cheminee(ctx, info, x + 16, -96, 11, 30, '#8a8278'); cheminee(ctx, info, x + larg - 26, -96, 11, 30, '#8a8278');
        mat(ctx, info, W / 2, -122, 14);
      }
    } else if (race === 'sylvain') {
      if (niv === 0) {
        facade(ctx, info, x + 10, larg - 20, 30, 44, { m, mur: m.mur[0], toit: m.toit[0], toitS: m.toitS[0], toitForme: 'dome', motif: 'feuilles', debord: 14 });
        porte(ctx, W / 2 - 8, 16, 24, '#6a4a2a', true);
      } else if (niv === 1) {
        facade(ctx, info, x + 2, larg - 4, 46, 60, { m, mur: m.mur[1], rondins: true, toit: m.toit[1], toitS: m.toitS[1], toitForme: 'dome', motif: 'feuilles', debord: 12 });
        porte(ctx, W / 2 - 9, 18, 30, '#7a5a34', true);
        fenetre(ctx, info, x + 12, -36, 13, 13, true); fenetre(ctx, info, x + larg - 26, -36, 13, 13, true);
        ctx.fillStyle = '#f0e0a0'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + 10 + i * 16, -66 - (i % 2) * 6, 2.2, 0, 7); ctx.fill(); }
        info.lumieres.push({ x: x + larg + 2, y: -30, r: 1 });
        ctx.strokeStyle = '#5a4a2a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + larg + 2, -46); ctx.lineTo(x + larg + 2, -36); ctx.stroke();
        ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(x + larg + 2, -32, 3.5, 0, 7); ctx.fill();
      } else {
        // maison bâtie dans un grand arbre
        ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.moveTo(W / 2 - 30, 0); ctx.quadraticCurveTo(W / 2 - 18, -60, W / 2 - 14, -120); ctx.lineTo(W / 2 + 14, -120); ctx.quadraticCurveTo(W / 2 + 18, -60, W / 2 + 30, 0); ctx.closePath(); ctx.fill(); contour(ctx, '#3a2a1a', 2);
        ctx.strokeStyle = 'rgba(40,26,14,0.5)'; ctx.lineWidth = 1.5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(W / 2 - 10 + i * 5, -10); ctx.quadraticCurveTo(W / 2 - 12 + i * 6, -60, W / 2 - 8 + i * 4, -110); ctx.stroke(); }
        porte(ctx, W / 2 - 9, 18, 30, '#a07a44', true);
        fenetre(ctx, info, W / 2 - 7, -62, 14, 14, true);
        // couronne
        for (const [bx, by, br] of [[-36, -128, 26], [30, -132, 26], [0, -150, 30], [-20, -160, 20], [22, -162, 20], [0, -120, 24]]) boule(ctx, W / 2 + bx, by, br, '#3e8a5e', '#5fb07a', '#24583a');
        ctx.fillStyle = '#ffe9a0'; for (const [lx, ly] of [[-30, -112], [32, -116], [6, -138]]) { ctx.beginPath(); ctx.arc(W / 2 + lx, ly, 3, 0, 7); ctx.fill(); info.lumieres.push({ x: W / 2 + lx, y: ly, r: 0.7 }); }
        ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 + 26, 0); ctx.lineTo(W / 2 + 40, -40); ctx.stroke();
      }
    } else if (race === 'nain') {
      if (niv === 0) {
        facade(ctx, info, x + 10, larg - 20, 32, 30, { m, mur: m.mur[0], pierre: true, toit: m.toit[0], toitS: m.toitS[0], toitForme: 'plat', debord: 6 });
        porte(ctx, W / 2 - 8, 16, 24, '#5a4a3a', true);
      } else {
        const g = niv === 2;
        facade(ctx, info, x - (g ? 4 : 0), larg + (g ? 8 : 0), g ? 52 : 46, g ? 40 : 34, { m, mur: m.mur[niv], pierre: true, toit: m.toit[niv], toitS: m.toitS[niv], toitForme: 'plat', debord: 8 });
        porte(ctx, W / 2 - 11, 22, g ? 32 : 30, '#4a3a2a', true);
        ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 11, -10); ctx.lineTo(W / 2 + 11, -10); ctx.moveTo(W / 2 - 11, -20); ctx.lineTo(W / 2 + 11, -20); ctx.stroke();
        fenetre(ctx, info, x + 10, -34, 12, 10); fenetre(ctx, info, x + larg - 22, -34, 12, 10);
        cheminee(ctx, info, x + larg - 22, g ? -90 : -78, 12, 22, '#7a746c');
        if (g) { cheminee(ctx, info, x + 8, -90, 12, 22, '#7a746c'); ctx.strokeStyle = '#d6b040'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 6, -54); ctx.lineTo(x + larg + 6, -54); ctx.stroke(); }
        mat(ctx, info, W / 2, g ? -96 : -84, 12);
      }
    } else {
      if (niv === 0) {
        // tente de peaux
        ctx.beginPath(); ctx.moveTo(x + 8, 0); ctx.lineTo(W / 2, -70); ctx.lineTo(x + larg - 8, 0); ctx.closePath();
        ctx.fillStyle = '#8a6a4a'; ctx.fill(); contour(ctx, '#3a2a1a', 2.2);
        ctx.fillStyle = '#6e5236'; ctx.beginPath(); ctx.moveTo(W / 2, -70); ctx.lineTo(x + larg - 8, 0); ctx.lineTo(W / 2 + 6, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#d8ccb0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W / 2 - 10, -82); ctx.lineTo(W / 2 + 6, -60); ctx.moveTo(W / 2 + 10, -82); ctx.lineTo(W / 2 - 6, -60); ctx.stroke();
        ctx.fillStyle = '#2a1e14'; ctx.beginPath(); ctx.moveTo(W / 2 - 9, 0); ctx.lineTo(W / 2, -26); ctx.lineTo(W / 2 + 9, 0); ctx.fill();
        ctx.strokeStyle = 'rgba(30,20,10,0.6)'; ctx.setLineDash([2, 3]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(W / 2 - 20, -36); ctx.lineTo(W / 2 - 6, -36); ctx.stroke(); ctx.setLineDash([]);
        mat(ctx, info, W / 2 + 2, -78, 8);
      } else {
        const g = niv === 2;
        facade(ctx, info, x - (g ? 6 : 0), larg + (g ? 12 : 0), g ? 50 : 44, g ? 58 : 50, { m, mur: m.mur[1], rondins: true, toit: m.toit[g ? 2 : 1], toitS: m.toitS[g ? 2 : 1], motif: 'peaux', debord: 9 });
        porte(ctx, W / 2 - 10, 20, 30, '#3e2a1a');
        // pointes
        ctx.fillStyle = '#d8ccb0'; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.2;
        for (let i = 0; i < (g ? 6 : 4); i++) { const px = x + 10 + i * ((larg - 20) / ((g ? 6 : 4) - 1)); ctx.beginPath(); ctx.moveTo(px - 3, -(g ? 50 : 44) - (g ? 58 : 50) + 4); ctx.lineTo(px, -(g ? 50 : 44) - (g ? 58 : 50) - 10); ctx.lineTo(px + 3, -(g ? 50 : 44) - (g ? 58 : 50) + 4); ctx.fill(); ctx.stroke(); }
        fenetre(ctx, info, x + 10, -34, 11, 10); fenetre(ctx, info, x + larg - 21, -34, 11, 10);
        if (g) { ctx.fillStyle = '#8a2a2a'; ctx.fillRect(x - 2, -48, 8, 22); ctx.fillRect(x + larg - 6, -48, 8, 22); }
        mat(ctx, info, W / 2, -118, 12);
      }
    }
  }

  function feuDeCamp(ctx, info, cx, cy, r) {
    ctx.fillStyle = 'rgba(40,30,20,0.35)'; ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.3, r * 0.6, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      ctx.fillStyle = i % 2 ? '#9a948a' : '#827c72';
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.5, 5, 3.6, 0, 0, 7); ctx.fill(); contour(ctx, '#3e3a34', 1);
    }
    ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - r * 0.6, cy + 2); ctx.lineTo(cx + r * 0.5, cy - 5); ctx.moveTo(cx + r * 0.6, cy + 2); ctx.lineTo(cx - r * 0.5, cy - 5); ctx.stroke();
    info.feux.push({ x: cx, y: cy - 4, r: r / 20 });
  }

  function peindreCentre(ctx, info, W, H, niv, race, m, couleur) {
    if (niv === 0) { feuDeCamp(ctx, info, W / 2, -H / 2 + 6, 18); return; }
    if (niv === 1) {
      feuDeCamp(ctx, info, W / 2, -H / 2 + 14, 16);
      if (race === 'humain') {
        // puits
        const px = W / 2 + 30, py = -H / 2 - 4;
        ctx.fillStyle = '#9a948a'; ctx.beginPath(); ctx.ellipse(px, py, 12, 5, 0, 0, 7); ctx.fill(); ctx.fillRect(px - 12, py - 12, 24, 12); ctx.beginPath(); ctx.ellipse(px, py - 12, 12, 5, 0, 0, 7); ctx.fillStyle = '#2a3440'; ctx.fill();
        ctx.strokeStyle = '#3a342e'; ctx.lineWidth = 1.5; ctx.strokeRect(px - 12, py - 12, 24, 12);
        ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - 10, py - 12); ctx.lineTo(px - 10, py - 34); ctx.moveTo(px + 10, py - 12); ctx.lineTo(px + 10, py - 34); ctx.stroke();
        ctx.fillStyle = '#b5532f'; ctx.beginPath(); ctx.moveTo(px - 16, py - 32); ctx.lineTo(px, py - 44); ctx.lineTo(px + 16, py - 32); ctx.closePath(); ctx.fill(); contour(ctx, '#5a2a18', 1.5);
      } else if (race === 'sylvain') {
        for (const [dx, dy] of [[-36, -14], [36, -14], [-22, -40], [22, -40]]) { ctx.fillStyle = '#d8d4c8'; rectArrondi(ctx, W / 2 + dx - 5, -H / 2 + dy - 24, 10, 26, 4); ctx.fill(); contour(ctx, '#6a665e', 1.4); ctx.fillStyle = '#8fd0c0'; ctx.beginPath(); ctx.arc(W / 2 + dx, -H / 2 + dy - 16, 2, 0, 7); ctx.fill(); info.lumieres.push({ x: W / 2 + dx, y: -H / 2 + dy - 16, r: 0.5 }); }
      } else if (race === 'nain') {
        const px = W / 2 + 30, py = -H / 2;
        ctx.fillStyle = '#8f8780'; ctx.fillRect(px - 14, py - 30, 28, 30); ctx.strokeStyle = '#3a342e'; ctx.lineWidth = 1.6; ctx.strokeRect(px - 14, py - 30, 28, 30);
        ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.arc(px, py - 10, 8, Math.PI, 0); ctx.fillRect(px - 8, py - 10, 16, 10); ctx.fill();
        info.feux.push({ x: px, y: py - 6, r: 0.5 });
      } else {
        const px = W / 2 + 30, py = -H / 2;
        ctx.fillStyle = '#6a4a30'; ctx.fillRect(px - 5, py - 56, 10, 56); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.6; ctx.strokeRect(px - 5, py - 56, 10, 56);
        ctx.fillStyle = '#c23b3b'; ctx.fillRect(px - 7, py - 46, 14, 8); ctx.fillStyle = '#e0d0a0'; ctx.fillRect(px - 7, py - 30, 14, 6);
        ctx.fillStyle = '#d8ccb0'; ctx.beginPath(); ctx.moveTo(px - 5, py - 56); ctx.lineTo(px - 16, py - 66); ctx.lineTo(px - 3, py - 58); ctx.moveTo(px + 5, py - 56); ctx.lineTo(px + 16, py - 66); ctx.lineTo(px + 3, py - 58); ctx.fill();
      }
      mat(ctx, info, W / 2 - 34, -H / 2 + 6, 46);
      return;
    }
    // niveaux 2 à 4 : un grand bâtiment
    const g = niv - 2;
    if (race === 'sylvain') {
      const k = 1 + g * 0.25;
      ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.moveTo(W / 2 - 34 * k, 0); ctx.quadraticCurveTo(W / 2 - 18 * k, -60, W / 2 - 16 * k, -110 * k); ctx.lineTo(W / 2 + 16 * k, -110 * k); ctx.quadraticCurveTo(W / 2 + 18 * k, -60, W / 2 + 34 * k, 0); ctx.closePath(); ctx.fill(); contour(ctx, '#3a2a1a', 2);
      porte(ctx, W / 2 - 11, 22, 36, '#b08a54', true);
      fenetre(ctx, info, W / 2 - 22, -66, 12, 12, true); fenetre(ctx, info, W / 2 + 10, -70, 12, 12, true);
      const couronne = [[-46, -120, 30], [44, -124, 30], [0, -150, 36], [-26, -170, 24], [26, -172, 24], [0, -116, 28], [-62, -100, 18], [62, -104, 18]];
      for (const [bx, by, br] of couronne) boule(ctx, W / 2 + bx * k, by * k, br * k, '#3e8a5e', '#62b37e', '#245a3a');
      for (const [lx, ly] of [[-40, -110], [40, -114], [0, -140], [-20, -158], [24, -160]]) { ctx.fillStyle = '#fff2b0'; ctx.beginPath(); ctx.arc(W / 2 + lx * k, ly * k, 3, 0, 7); ctx.fill(); info.lumieres.push({ x: W / 2 + lx * k, y: ly * k, r: 0.6 }); }
      mat(ctx, info, W / 2, -190 * k, 22);
      return;
    }
    const pierre = race !== 'orque';
    const mur = race === 'humain' ? (g ? '#b8b2a8' : '#e8dcbc') : race === 'nain' ? '#8f8780' : '#6e5236';
    const toit = race === 'humain' ? (g ? '#56627a' : '#b5532f') : race === 'nain' ? '#4a4f5a' : '#5a3a2a';
    const toitS = assombrir(toit, 0.35);
    const hMur = 62 + g * 10;
    if (g === 2) {
      // château / forteresse / citadelle : tours aux coins
      for (const tx of [4, W - 28]) {
        ctx.fillStyle = pierre ? '#a8a298' : '#6a4a30'; ctx.fillRect(tx, -118, 24, 118); ctx.strokeStyle = '#2a241e'; ctx.lineWidth = 2; ctx.strokeRect(tx, -118, 24, 118);
        for (let k = 0; k < 4; k++) { ctx.fillStyle = pierre ? '#a8a298' : '#6a4a30'; ctx.fillRect(tx - 2 + k * 7, -126, 5, 8); ctx.strokeRect(tx - 2 + k * 7, -126, 5, 8); }
        fenetre(ctx, info, tx + 8, -96, 8, 12);
        mat(ctx, info, tx + 12, -126, 24);
      }
    }
    facade(ctx, info, 18, W - 36, hMur, 56 + g * 8, { m, mur, pierre, rondins: !pierre, colombage: race === 'humain' && g === 0, toit, toitS, motif: race === 'orque' ? 'peaux' : race === 'humain' && g === 0 ? 'tuiles' : 'ardoise' });
    porte(ctx, W / 2 - 13, 26, 40, race === 'nain' ? '#4a3a2a' : '#5a3a22', true);
    for (const fx of [28, W - 46]) fenetre(ctx, info, fx, -hMur + 16, 16, 18, false);
    if (g >= 1 && g < 2) {
      // beffroi
      const bx = W / 2 - 13, by = -hMur - 56;
      ctx.fillStyle = mur; ctx.fillRect(bx, by - 46, 26, 50); ctx.strokeStyle = '#2a241e'; ctx.lineWidth = 2; ctx.strokeRect(bx, by - 46, 26, 50);
      ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.arc(bx + 13, by - 26, 7, Math.PI, 0); ctx.fillRect(bx + 6, by - 26, 14, 12); ctx.fill();
      ctx.fillStyle = '#d8b040'; ctx.beginPath(); ctx.arc(bx + 13, by - 22, 4, 0, 7); ctx.fill();
      ctx.fillStyle = toit; ctx.beginPath(); ctx.moveTo(bx - 4, by - 44); ctx.lineTo(bx + 13, by - 72); ctx.lineTo(bx + 30, by - 44); ctx.closePath(); ctx.fill(); contour(ctx, toitS, 2);
      mat(ctx, info, bx + 13, by - 72, 20);
    } else if (g === 0) mat(ctx, info, W / 2, -hMur - 62, 22);
    if (race === 'orque') { ctx.fillStyle = '#d8ccb0'; for (const sx of [22, W - 22]) { ctx.beginPath(); ctx.moveTo(sx - 4, -hMur); ctx.lineTo(sx, -hMur - 22); ctx.lineTo(sx + 4, -hMur); ctx.fill(); } }
    feuDeCamp(ctx, info, W / 2 + 40, 14, 10);
  }

  function peindreGrenier(ctx, info, W, H, niv, race, m) {
    const x = 8, larg = W - 16;
    facade(ctx, info, x, larg, 50, 56, { m, mur: race === 'nain' ? '#958e86' : '#9a6a3e', pierre: race === 'nain', rondins: race !== 'nain', toit: race === 'sylvain' ? m.toit[1] : m.toit[0], toitS: race === 'sylvain' ? m.toitS[1] : m.toitS[0], motif: race === 'sylvain' ? 'feuilles' : 'chaume', debord: 8 });
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(W / 2 - 16, -40, 32, 40); contour(ctx, '#2a1a10', 2);
    ctx.strokeStyle = '#8a6240'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(W / 2 - 16, -40); ctx.lineTo(W / 2 + 16, 0); ctx.moveTo(W / 2 + 16, -40); ctx.lineTo(W / 2 - 16, 0); ctx.stroke();
    ctx.fillStyle = '#e8c45a'; ctx.beginPath(); ctx.ellipse(W / 2, -48, 10, 5, 0, 0, 7); ctx.fill();
    for (const [sx, sy] of [[x + 6, -6], [x + 16, -4], [larg - 6, -5]]) { ctx.fillStyle = '#d8c090'; ctx.beginPath(); ctx.ellipse(sx, sy, 7, 8, 0, 0, 7); ctx.fill(); contour(ctx, '#7a6a4a', 1.4); }
    mat(ctx, info, x + larg - 10, -100, 12);
  }

  function peindrePonton(ctx, info, W, H, niv, race, m) {
    // planches au-dessus de l'eau
    ctx.fillStyle = 'rgba(0,30,60,0.25)'; ctx.fillRect(4, -H + 14, W - 4, H - 8);
    for (const px of [6, W - 8]) for (const py of [-H + 18, -6]) { ctx.fillStyle = '#4a3420'; ctx.fillRect(px - 3, py - 2, 6, 14); }
    for (let i = 0; i < 8; i++) {
      const y = -H + 10 + i * 7;
      ctx.fillStyle = i % 2 ? '#a07a4e' : '#8f6a42'; ctx.fillRect(2, y, W - 4, 6); ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 1; ctx.strokeRect(2, y, W - 4, 6);
    }
    ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W - 14, -H + 22, 5, 0, 7); ctx.stroke();
  }

  function peindreMine(ctx, info, W, H, niv, race, m) {
    ctx.fillStyle = '#8a8278'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -80, W / 2, -90); ctx.quadraticCurveTo(W - 6, -80, W, 0); ctx.closePath(); ctx.fill(); contour(ctx, '#3a342e', 2);
    ctx.fillStyle = '#a49c90'; ctx.beginPath(); ctx.moveTo(8, -10); ctx.quadraticCurveTo(14, -70, W / 2, -82); ctx.quadraticCurveTo(W / 2 - 20, -40, 20, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a1612'; ctx.beginPath(); ctx.moveTo(W / 2 - 20, 0); ctx.lineTo(W / 2 - 20, -36); ctx.quadraticCurveTo(W / 2, -50, W / 2 + 20, -36); ctx.lineTo(W / 2 + 20, 0); ctx.fill();
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(W / 2 - 22, 0); ctx.lineTo(W / 2 - 22, -40); ctx.lineTo(W / 2 + 22, -40); ctx.lineTo(W / 2 + 22, 0); ctx.stroke();
    // wagonnet
    ctx.fillStyle = '#5a4a3a'; ctx.fillRect(W / 2 + 26, -14, 20, 11); ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 1.5; ctx.strokeRect(W / 2 + 26, -14, 20, 11);
    ctx.fillStyle = '#9a948a'; ctx.beginPath(); ctx.ellipse(W / 2 + 36, -15, 9, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.arc(W / 2 + 30, -2, 3, 0, 7); ctx.arc(W / 2 + 42, -2, 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd880'; ctx.beginPath(); ctx.arc(W / 2 - 26, -34, 3, 0, 7); ctx.fill(); info.lumieres.push({ x: W / 2 - 26, y: -34, r: 0.6 });
    mat(ctx, info, W / 2, -90, 14);
  }

  function peindreForge(ctx, info, W, H, niv, race, m) {
    const x = 8, larg = W - 16;
    facade(ctx, info, x, larg, 48, 42, { m, mur: '#8f8780', pierre: true, toit: m.toit[2] || '#56627a', toitS: m.toitS[2] || '#38425a', motif: 'ardoise' });
    ctx.fillStyle = '#2a1a12'; ctx.fillRect(x + 10, -36, 36, 36);
    const g = ctx.createRadialGradient(x + 28, -12, 2, x + 28, -12, 22); g.addColorStop(0, '#ffd060'); g.addColorStop(0.5, '#e86a20'); g.addColorStop(1, 'rgba(120,30,10,0)');
    ctx.fillStyle = g; ctx.fillRect(x + 10, -36, 36, 36);
    info.feux.push({ x: x + 28, y: -10, r: 0.5, forge: true });
    // enclume
    ctx.fillStyle = '#3a3a40'; ctx.fillRect(x + larg - 34, -14, 20, 6); ctx.fillRect(x + larg - 28, -8, 8, 8); ctx.beginPath(); ctx.moveTo(x + larg - 34, -14); ctx.lineTo(x + larg - 40, -12); ctx.lineTo(x + larg - 34, -10); ctx.fill();
    cheminee(ctx, info, x + 14, -84, 14, 34, '#7a746c');
    mat(ctx, info, x + larg - 14, -92, 12);
  }

  function peindreTemple(ctx, info, W, H, niv, race, m) {
    if (race === 'sylvain') {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i / 6) * Math.PI;
        const px = W / 2 + Math.cos(a) * 44, py = -30 + Math.sin(a) * 24;
        ctx.fillStyle = '#e8e4d8'; rectArrondi(ctx, px - 5, py - 30, 10, 32, 4); ctx.fill(); contour(ctx, '#7a766e', 1.4);
      }
      ctx.fillStyle = '#5a8a4a'; ctx.beginPath(); ctx.ellipse(W / 2, -24, 30, 12, 0, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(W / 2, -60, 2, W / 2, -60, 22); g.addColorStop(0, '#e8fff8'); g.addColorStop(0.4, '#8fe0d0'); g.addColorStop(1, 'rgba(80,200,180,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, -60, 22, 0, 7); ctx.fill();
      ctx.fillStyle = '#c8fff0'; ctx.beginPath(); ctx.moveTo(W / 2, -78); ctx.lineTo(W / 2 + 7, -60); ctx.lineTo(W / 2, -42); ctx.lineTo(W / 2 - 7, -60); ctx.closePath(); ctx.fill(); contour(ctx, '#3a8a7a', 1.4);
      info.lumieres.push({ x: W / 2, y: -60, r: 1.4, coul: 'cyan' });
      return;
    }
    if (race === 'orque') {
      ctx.fillStyle = '#5a4a3a'; ctx.fillRect(W / 2 - 30, -16, 60, 16); contour(ctx, '#2a1e14', 2);
      ctx.fillStyle = '#6a4a30'; ctx.fillRect(W / 2 - 7, -92, 14, 78); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 7, -92, 14, 78);
      for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#c23b3b', '#e0d0a0', '#3a3a3a'][i]; ctx.fillRect(W / 2 - 9, -84 + i * 22, 18, 8); }
      ctx.fillStyle = '#d8ccb0'; ctx.beginPath(); ctx.moveTo(W / 2 - 7, -92); ctx.lineTo(W / 2 - 22, -108); ctx.lineTo(W / 2 - 3, -96); ctx.moveTo(W / 2 + 7, -92); ctx.lineTo(W / 2 + 22, -108); ctx.lineTo(W / 2 + 3, -96); ctx.fill();
      for (const fx of [W / 2 - 34, W / 2 + 34]) { ctx.fillStyle = '#3a342e'; ctx.fillRect(fx - 6, -26, 12, 10); info.feux.push({ x: fx, y: -28, r: 0.45 }); }
      return;
    }
    const nain = race === 'nain';
    facade(ctx, info, 10, W - 20, 58, nain ? 30 : 46, { m, mur: nain ? '#9a948c' : '#d8d0c0', pierre: true, toit: nain ? '#4a4f5a' : '#56627a', toitS: nain ? '#2e323c' : '#38425a', toitForme: nain ? 'plat' : undefined, motif: 'ardoise' });
    porte(ctx, W / 2 - 11, 22, 38, '#5a3a22', true);
    fenetre(ctx, info, W / 2 - 30, -46, 10, 22, false); fenetre(ctx, info, W / 2 + 20, -46, 10, 22, false);
    if (nain) {
      ctx.strokeStyle = '#d6b040'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, -60); ctx.lineTo(W - 14, -60); ctx.stroke();
      ctx.fillStyle = '#d6b040'; ctx.beginPath(); ctx.moveTo(W / 2 - 12, -90); ctx.lineTo(W / 2, -112); ctx.lineTo(W / 2 + 12, -90); ctx.closePath(); ctx.fill(); contour(ctx, '#7a6020', 1.6);
    } else {
      // clocher
      const bx = W / 2 - 12;
      ctx.fillStyle = '#d8d0c0'; ctx.fillRect(bx, -150, 24, 50); ctx.strokeStyle = '#3a342e'; ctx.lineWidth = 2; ctx.strokeRect(bx, -150, 24, 50);
      ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.arc(bx + 12, -130, 6, Math.PI, 0); ctx.fillRect(bx + 6, -130, 12, 10); ctx.fill();
      ctx.fillStyle = '#56627a'; ctx.beginPath(); ctx.moveTo(bx - 4, -148); ctx.lineTo(bx + 12, -186); ctx.lineTo(bx + 28, -148); ctx.closePath(); ctx.fill(); contour(ctx, '#38425a', 2);
      ctx.strokeStyle = '#d8b040'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(bx + 12, -186); ctx.lineTo(bx + 12, -198); ctx.moveTo(bx + 7, -193); ctx.lineTo(bx + 17, -193); ctx.stroke();
    }
  }

  function peindreTour(ctx, info, W, H, niv, race, m) {
    const pierre = race === 'nain' || race === 'humain';
    const x = 6, l = W - 12;
    ctx.fillStyle = pierre ? '#a8a298' : '#6a4a30';
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 4, -150); ctx.lineTo(x + l - 4, -150); ctx.lineTo(x + l, 0); ctx.closePath(); ctx.fill(); contour(ctx, '#2a241e', 2);
    ctx.strokeStyle = 'rgba(40,36,30,0.45)'; ctx.lineWidth = 1.2;
    for (let y = -8; y > -150; y -= 9) { ctx.beginPath(); ctx.moveTo(x + 2, y); ctx.lineTo(x + l - 2, y); ctx.stroke(); }
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(W / 2 - 4, -110, 8, 14);
    // plateforme
    ctx.fillStyle = pierre ? '#968e84' : '#5a3e26'; ctx.fillRect(x - 6, -162, l + 12, 14); ctx.strokeStyle = '#2a241e'; ctx.lineWidth = 2; ctx.strokeRect(x - 6, -162, l + 12, 14);
    for (let k = 0; k < 4; k++) { ctx.fillRect(x - 6 + k * ((l + 6) / 3), -172, 7, 10); ctx.strokeRect(x - 6 + k * ((l + 6) / 3), -172, 7, 10); }
    porte(ctx, W / 2 - 7, 14, 22, '#4a3420', true);
    mat(ctx, info, W / 2, -172, 26);
    if (niv === 1) { // une baliste sur la plateforme
      ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(W / 2 - 20, -178); ctx.quadraticCurveTo(W / 2, -194, W / 2 + 20, -178); ctx.stroke(); ctx.strokeStyle = '#94683c'; ctx.lineWidth = 3.6; ctx.stroke(); ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(W / 2 - 20, -178); ctx.lineTo(W / 2, -172); ctx.lineTo(W / 2 + 20, -178); ctx.stroke();
    } else if (niv >= 2) { // un canon qui dépasse
      ctx.fillStyle = '#3a3c44'; ctx.strokeStyle = '#1a1612'; ctx.lineWidth = 1.8; for (const s of [-1, 1]) { ctx.save(); ctx.translate(W / 2 + s * 14, -168); ctx.scale(s, 1); ctx.beginPath(); ctx.moveTo(-8, -5); ctx.lineTo(17, -4); ctx.lineTo(17, 4); ctx.lineTo(-8, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.strokeStyle = '#6a7080'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 2, -60); ctx.lineTo(x + l - 2, -60); ctx.moveTo(x + 3, -122); ctx.lineTo(x + l - 3, -122); ctx.stroke();
    }
    info.lumieres.push({ x: W / 2, y: -150, r: 0.8 });
  }

  // la geôle : un toit, un sol, et des barreaux dessinés par-dessus les prisonniers (rendu.js)
  function peindreGeole(ctx, info, W, H, niv, race, m) {
    const x = 5, l = W - 10, h = 46, pierre = race === 'nain' || race === 'humain', bois = race === 'sylvain' ? '#6f7f4a' : '#6e5236';
    ctx.fillStyle = '#4a4036'; ctx.fillRect(x, -h, l, h); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x, -h, l, 16);
    ctx.fillStyle = '#8a7a58'; ctx.beginPath(); ctx.ellipse(W / 2, -3, l / 2 - 6, 6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#b8a472'; ctx.lineWidth = 1.2; for (let i = 0; i < 14; i++) { const px = x + 10 + (i * 37 % (l - 20)); ctx.beginPath(); ctx.moveTo(px, -2 - i % 4); ctx.lineTo(px + 6, -5 - i % 3); ctx.stroke(); }
    ctx.fillStyle = pierre ? '#8f8a82' : bois; for (const px of [x - 2, x + l - 8]) { ctx.fillRect(px, -h - 2, 10, h + 2); ctx.strokeStyle = '#2a1e18'; ctx.lineWidth = 2; ctx.strokeRect(px, -h - 2, 10, h + 2); }
    ctx.fillStyle = m.toit[1]; ctx.beginPath(); ctx.moveTo(x - 9, -h); ctx.lineTo(x + 8, -h - 22); ctx.lineTo(x + l - 8, -h - 22); ctx.lineTo(x + l + 9, -h); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a1e18'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1.6; for (let i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x + l * i / 7, -h - 21); ctx.lineTo(x + l * i / 7, -h - 1); ctx.stroke(); }
    mat(ctx, info, x + l - 6, -h - 20, 14);
  }
  function peindreCaserne(ctx, info, W, H, niv, race, m) {
    const x = 6, larg = W - 12;
    facade(ctx, info, x, larg, 52, 48, { m, mur: race === 'orque' ? '#6e5236' : '#a8a298', pierre: race !== 'orque', rondins: race === 'orque', toit: m.toit[1], toitS: m.toitS[1], motif: race === 'orque' ? 'peaux' : 'tuiles' });
    porte(ctx, W / 2 - 12, 24, 34, '#5a3a22');
    fenetre(ctx, info, x + 10, -40, 12, 12); fenetre(ctx, info, x + larg - 22, -40, 12, 12);
    // râtelier d'armes
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + larg + 2, 0); ctx.lineTo(x + larg + 2, -26); ctx.stroke();
    ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 1.6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + larg + 6 + i * 4, 0); ctx.lineTo(x + larg + 4 + i * 4, -30); ctx.stroke(); }
    mat(ctx, info, x + 12, -96, 22); mat(ctx, info, x + larg - 12, -96, 22);
  }

  function peindrePort(ctx, info, W, H, niv, race, m) {
    ctx.fillStyle = '#8f6a42'; ctx.fillRect(0, -H * 0.55, W, H * 0.55); ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 1.5;
    for (let y = -H * 0.55; y < 0; y += 7) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // coque en construction
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(14, -34); ctx.quadraticCurveTo(W / 2, -4, W - 14, -34); ctx.stroke();
    for (let i = 0; i < 6; i++) { const px = 20 + i * ((W - 40) / 5); ctx.beginPath(); ctx.moveTo(px, -30 + Math.abs(i - 2.5) * 3); ctx.quadraticCurveTo(px, -52, px + 2, -60); ctx.stroke(); }
    // grue
    ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W - 12, 0); ctx.lineTo(W - 12, -96); ctx.lineTo(W - 52, -86); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(W - 48, -86); ctx.lineTo(W - 48, -60); ctx.stroke();
    mat(ctx, info, 12, -70, 16);
  }

  return { S, arbre, rocher, buisson, champ, tombe, decombres, batiment, boule, rectArrondi };
})();
