'use strict';
// ===== Ici-Bas · dessin de l'arène : gradins et sable derrière les combattants, muret et porte devant =====

const DessinArene = (() => {
  const S = 64, CX = 160, CY = -105, cache = new Map();
  const PAL = {
    humain: { p: '#c6b088', c: '#e2d0aa', s: '#94805c', sable: ['#ecd7a0', '#d2b276'], bord: '#5a4a34' },
    orque: { p: '#7d5c3b', c: '#9c774e', s: '#523a23', sable: ['#dcb887', '#b88d5c'], bord: '#2f2015' },
    nain: { p: '#8b9099', c: '#b1b7c0', s: '#5f656f', sable: ['#d9ccb0', '#b3a380'], bord: '#31353c' },
    sylvain: { p: '#7b9159', c: '#9db574', s: '#546a3b', sable: ['#e4dcae', '#c3b983'], bord: '#33432a' }
  };
  const pt = (a, rx, ry, h = 0) => [CX + Math.cos(a) * rx, CY + Math.sin(a) * ry - h];
  function anneau(x, a0, a1, r0, h0, r1, h1) { // une bande entre deux arcs d'ellipse, à deux hauteurs
    x.beginPath(); for (let i = 0; i <= 36; i++) { const p = pt(a0 + (a1 - a0) * i / 36, r0[0], r0[1], h0); i ? x.lineTo(...p) : x.moveTo(...p); } for (let i = 36; i >= 0; i--) x.lineTo(...pt(a0 + (a1 - a0) * i / 36, r1[0], r1[1], h1)); x.closePath();
  }
  const FEUX_DOS = [1.14, 1.5, 1.86].map(a => { const p = pt(a * Math.PI, 176, 120, 66); return { x: p[0], y: p[1] }; }), FEUX_DEVANT = [{ x: 126, y: -56 }, { x: 194, y: -56 }];
  function toile(cle, w, h, f) { let c = cache.get(cle); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x); cache.set(cle, c); } return c; }
  const OX = 40, OY = 300; // origine du bâtiment dans la toile

  function peindreDos(x, race, coul) {
    const P = PAL[race] || PAL.humain, D0 = Math.PI * 1.0, D1 = Math.PI * 2.0; x.translate(OX, OY);
    x.fillStyle = 'rgba(20,18,10,0.25)'; x.beginPath(); x.ellipse(CX + 6, CY + 10, 186, 104, 0, 0, 7); x.fill();
    // le mur du fond et ce qui le couronne
    x.fillStyle = P.s; anneau(x, D0, D1, [174, 118], 0, [174, 118], 60); x.fill(); x.strokeStyle = P.bord; x.lineWidth = 2.4; x.stroke();
    for (let i = 0; i <= 26; i++) {
      const a = D0 + (D1 - D0) * i / 26, p = pt(a, 174, 118, 58);
      if (race === 'orque') { x.fillStyle = i % 2 ? P.p : P.c; x.beginPath(); x.moveTo(p[0] - 6, p[1] + 14); x.lineTo(p[0] - 5, p[1] - 8 - (i * 7 % 5)); x.lineTo(p[0], p[1] - 20 - (i * 7 % 6)); x.lineTo(p[0] + 5, p[1] - 8); x.lineTo(p[0] + 6, p[1] + 14); x.closePath(); x.fill(); x.stroke(); }
      else if (race === 'sylvain') { x.fillStyle = i % 3 ? '#5f8a42' : '#76a552'; x.beginPath(); x.arc(p[0], p[1] + 1, 11 + i % 3, 0, 7); x.fill(); if (i % 4 === 1) { x.fillStyle = ['#f2d24a', '#e86a9a', '#ffffff'][i % 3]; x.beginPath(); x.arc(p[0] + 3, p[1] - 5, 2.8, 0, 7); x.fill(); } }
      else if (i % 2 === 0) { x.fillStyle = P.c; x.fillRect(p[0] - 6, p[1] - 9, 12, 12); x.strokeRect(p[0] - 6, p[1] - 9, 12, 12); }
    }
    // deux rangs de gradins
    for (const [r0, r1, h] of [[[153, 93], [172, 116], 38], [[134, 71], [153, 93], 19]]) {
      x.fillStyle = P.c; anneau(x, D0, D1, r0, h, r1, h); x.fill(); x.strokeStyle = P.bord; x.lineWidth = 1.6; x.stroke();
      x.fillStyle = P.p; anneau(x, D0, D1, r0, h, r0, h - 19); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(0,0,0,0.16)'; x.lineWidth = 1.4; for (let i = 1; i < 22; i++) { const a = D0 + (D1 - D0) * i / 22, p = pt(a, r0[0], r0[1], h), q = pt(a, r0[0], r0[1], h - 19); x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); }
    }
    // le sable
    const g = x.createRadialGradient(CX, CY - 8, 10, CX, CY, 134); g.addColorStop(0, P.sable[0]); g.addColorStop(1, P.sable[1]);
    x.fillStyle = g; x.beginPath(); x.ellipse(CX, CY, 134, 71, 0, 0, 7); x.fill(); x.strokeStyle = P.bord; x.lineWidth = 2.4; x.stroke();
    x.save(); x.clip(); x.strokeStyle = 'rgba(120,85,40,0.2)'; x.lineWidth = 1.6; for (const r of [0.36, 0.62, 0.86]) { x.beginPath(); x.ellipse(CX, CY, 134 * r, 71 * r, 0, 0, 7); x.stroke(); }
    for (let i = 0; i < 60; i++) { const a = i * 2.4, r = (i * 37 % 100) / 100; x.fillStyle = i % 3 ? 'rgba(130,95,50,0.24)' : 'rgba(255,245,215,0.5)'; x.beginPath(); x.ellipse(CX + Math.cos(a) * 122 * r, CY + Math.sin(a) * 63 * r, 2.4, 1.3, a, 0, 7); x.fill(); }
    x.restore();
    // l'emblème au centre du sable
    x.globalAlpha = 0.24; x.strokeStyle = coul; x.lineWidth = 5; x.beginPath(); x.ellipse(CX, CY, 27, 14, 0, 0, 7); x.stroke(); x.globalAlpha = 1;
    // bannières aux couleurs du royaume, et la marque de chaque peuple
    for (const a of [1.25, 1.39, 1.61, 1.75]) { const p = pt(a * Math.PI, 174, 118, 52); x.fillStyle = coul; x.strokeStyle = P.bord; x.lineWidth = 1.6; x.beginPath(); x.moveTo(p[0] - 9, p[1]); x.lineTo(p[0] + 9, p[1]); x.lineTo(p[0] + 9, p[1] + 27); x.lineTo(p[0], p[1] + 20); x.lineTo(p[0] - 9, p[1] + 27); x.closePath(); x.fill(); x.stroke(); }
    { const p = pt(1.5 * Math.PI, 174, 118, 50); if (race === 'orque') crane(x, p[0], p[1] + 14, 1.5); else if (race === 'nain') { x.fillStyle = '#e0b84a'; x.strokeStyle = P.bord; x.fillRect(p[0] - 9, p[1] + 4, 18, 9); x.strokeRect(p[0] - 9, p[1] + 4, 18, 9); x.fillStyle = '#8a6a34'; x.fillRect(p[0] - 2, p[1] + 13, 4, 14); } else if (race === 'sylvain') { x.fillStyle = '#ffe9a0'; x.beginPath(); x.arc(p[0], p[1] + 14, 8, 0, 7); x.fill(); x.stroke(); } else { x.fillStyle = '#e8c45a'; x.strokeStyle = P.bord; x.beginPath(); x.moveTo(p[0] - 11, p[1] + 20); x.lineTo(p[0] - 11, p[1] + 7); x.lineTo(p[0] - 5, p[1] + 13); x.lineTo(p[0], p[1] + 4); x.lineTo(p[0] + 5, p[1] + 13); x.lineTo(p[0] + 11, p[1] + 7); x.lineTo(p[0] + 11, p[1] + 20); x.closePath(); x.fill(); x.stroke(); } }
    for (const f of FEUX_DOS) { x.strokeStyle = '#4a3220'; x.lineWidth = 4; x.beginPath(); x.moveTo(f.x, f.y + 22); x.lineTo(f.x, f.y + 2); x.stroke(); }
  }
  function crane(x, a, b, k) { x.fillStyle = '#efe6d0'; x.strokeStyle = '#2f2015'; x.lineWidth = 1.4; x.beginPath(); x.arc(a, b, 6 * k, 0, 7); x.fill(); x.stroke(); x.fillRect(a - 3 * k, b + 4 * k, 6 * k, 4 * k); x.strokeRect(a - 3 * k, b + 4 * k, 6 * k, 4 * k); x.fillStyle = '#2f2015'; x.beginPath(); x.arc(a - 2.3 * k, b, 1.6 * k, 0, 7); x.arc(a + 2.3 * k, b, 1.6 * k, 0, 7); x.fill(); }
  function peindreDevant(x, race, coul) {
    const P = PAL[race] || PAL.humain; x.translate(OX, OY);
    for (const [a0, a1] of [[0.0, 0.41], [0.59, 1.0]]) {
      const A0 = a0 * Math.PI, A1 = a1 * Math.PI; x.lineWidth = 2; x.strokeStyle = P.bord;
      x.fillStyle = P.p; anneau(x, A0, A1, [139, 75], 0, [139, 75], 19); x.fill(); x.stroke();
      x.fillStyle = P.c; anneau(x, A0, A1, [133, 70], 19, [142, 78], 19); x.fill(); x.stroke();
      const n = 11; for (let i = 0; i <= n; i++) { const a = A0 + (A1 - A0) * i / n, p = pt(a, 140, 76); if (race === 'orque') { x.fillStyle = i % 2 ? P.p : P.c; x.beginPath(); x.moveTo(p[0] - 5, p[1] + 1); x.lineTo(p[0] - 5, p[1] - 21); x.lineTo(p[0], p[1] - 31 - i % 3 * 2); x.lineTo(p[0] + 5, p[1] - 21); x.lineTo(p[0] + 5, p[1] + 1); x.closePath(); x.fill(); x.stroke(); } else if (race === 'sylvain') { x.fillStyle = i % 2 ? '#5f8a42' : '#7bab57'; x.beginPath(); x.arc(p[0], p[1] - 17, 8.5, 0, 7); x.fill(); if (i % 3 === 0) { x.fillStyle = '#f5f0d8'; x.beginPath(); x.arc(p[0] + 2, p[1] - 21, 2.4, 0, 7); x.fill(); } } else { x.strokeStyle = 'rgba(0,0,0,0.22)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0], p[1] - 18); x.stroke(); x.strokeStyle = P.bord; x.lineWidth = 2; } }
    }
    for (const s of [126, 194]) { x.fillStyle = P.p; x.fillRect(s - 7, -58, 14, 28); x.strokeRect(s - 7, -58, 14, 28); x.fillStyle = P.c; x.fillRect(s - 9, -61, 18, 6); x.strokeRect(s - 9, -61, 18, 6); if (race === 'orque') crane(x, s, -44, 0.9); else { x.fillStyle = coul; x.fillRect(s - 4, -51, 8, 14); } }
  }
  const flamme = (ctx, x, y, r, t, i) => { for (let k = 0; k < 3; k++) { const f = 1 + Math.sin(t * 13 + k * 2 + i) * 0.2; ctx.fillStyle = k === 1 ? '#ffd45a' : '#ff8d2c'; ctx.beginPath(); ctx.moveTo(x + (k - 1) * r * 0.45 - r * 0.35, y); ctx.quadraticCurveTo(x + (k - 1) * r * 0.45, y - r * 1.7 * f, x + (k - 1) * r * 0.45 + Math.sin(t * 8 + k + i) * r * 0.2, y - r * 1.9 * f); ctx.quadraticCurveTo(x + (k - 1) * r * 0.45 + r * 0.5, y - r * 0.6, x + (k - 1) * r * 0.45 + r * 0.35, y); ctx.fill(); } };
  const coin = (b, cam, z) => [(b.x - cam.x0) * z, (b.y + b.h - cam.y0) * z];
  function chantier(ctx, b, f) { if (b.prog >= 1) { f(); return; } ctx.save(); ctx.globalAlpha = 0.22 + b.prog * 0.6; f(); ctx.restore(); }
  function dos(ctx, b, cam, z, t, coul) {
    const k = z / S, [ox, oy] = coin(b, cam, z), c = toile('d' + b.race + coul, 400, 340, x => peindreDos(x, b.race, coul));
    chantier(ctx, b, () => ctx.drawImage(c, ox - OX * k, oy - OY * k, 400 * k, 340 * k));
    if (b.prog >= 1 && z > 14) FEUX_DOS.forEach((f, i) => flamme(ctx, ox + f.x * k, oy + f.y * k, 7 * k, t, i));
  }
  function devant(ctx, b, cam, z, t, coul) {
    const k = z / S, [ox, oy] = coin(b, cam, z), c = toile('v' + b.race + coul, 400, 340, x => peindreDevant(x, b.race, coul));
    chantier(ctx, b, () => ctx.drawImage(c, ox - OX * k, oy - OY * k, 400 * k, 340 * k));
    if (b.prog >= 1 && z > 14) FEUX_DEVANT.forEach((f, i) => flamme(ctx, ox + f.x * k, oy + (f.y - 5) * k, 6 * k, t, i + 4));
    if (b.pv < b.pvMax * 0.98 && z > 12) { const w = b.w * z * 0.6; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(ox + (b.w * z - w) / 2, oy - 6, w, 4); ctx.fillStyle = '#e8a030'; ctx.fillRect(ox + (b.w * z - w) / 2, oy - 6, w * Math.max(0, b.pv / b.pvMax), 4); }
  }
  function lumieres(ctx, b, cam, z, n, t, lueur) {
    if (b.prog < 1) return; const k = z / S, [ox, oy] = coin(b, cam, z), duel = Arenes.combatDe(b);
    for (const [i, f] of FEUX_DOS.concat(FEUX_DEVANT).entries()) { const av = i >= FEUX_DOS.length, s = z * (av ? 0.8 : duel ? 1.9 : 1.3) * (0.9 + 0.1 * Math.sin(t * 9 + i * 2)); ctx.globalAlpha = n * (av ? 0.45 : 0.65); ctx.drawImage(lueur, ox + f.x * k - s, oy + f.y * k - s, s * 2, s * 2); }
    if (duel) { const s = z * 3.1; ctx.globalAlpha = n * 0.36; ctx.drawImage(lueur, ox + CX * k - s, oy + CY * k - s, s * 2, s * 2); }
  }
  return { dos, devant, lumieres };
})();
