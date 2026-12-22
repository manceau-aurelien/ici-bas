'use strict';
// ===== Ici-Bas · rendu d'une image : caméra, couches, lumière, météo, particules =====

const Rendu = (() => {
  let ecran, ctx, dpr = 1, L = 0, H = 0;
  const cam = { x: 64, y: 44, z: 36, zc: 36, x0: 0, y0: 0, x1: 0, y1: 0, suivre: 0, secousse: 0 };
  let particules = [];
  let nuages = [];
  let gouttes = [];
  let lucioles = [];
  let eclairs = [];
  let flash = 0;
  let territoire = { version: -1, segments: [], fond: null };
  let usureRendue = null, bruleRendue = null, tVerifUsure = 0;
  let lueur = null, ombreDouce = null;
  let reflets = [];
  const opts = { noms: true, frontieres: true, bulles: true };
  let survol = null, selection = null, pinceau = null;
  let alphaInterp = 0;
  const photos = []; // villages à photographier pour leur album

  function init(canvas) {
    ecran = canvas;
    ctx = ecran.getContext('2d', { alpha: false });
    redimensionner();
    window.addEventListener('resize', redimensionner);
    // une lueur chaude prête à l'emploi
    lueur = document.createElement('canvas'); lueur.width = lueur.height = 128;
    let g = lueur.getContext('2d').createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,210,140,1)'); g.addColorStop(0.25, 'rgba(255,170,80,0.55)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    const lc = lueur.getContext('2d'); lc.fillStyle = g; lc.fillRect(0, 0, 128, 128);
    ombreDouce = document.createElement('canvas'); ombreDouce.width = ombreDouce.height = 64;
    g = ombreDouce.getContext('2d').createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(20,24,10,0.55)'); g.addColorStop(0.6, 'rgba(20,24,10,0.3)'); g.addColorStop(1, 'rgba(20,24,10,0)');
    const oc = ombreDouce.getContext('2d'); oc.fillStyle = g; oc.fillRect(0, 0, 64, 64);
    // effets branchés sur la simulation
    Effets.ajouter = ajouterParticules;
    Effets.secousse = (f) => { cam.secousse = Math.max(cam.secousse, f); };
    Vie.brancher(ctx); Ages.brancher(ctx);
    Effets.photo = (v, txt) => { if (photos.length < 40) photos.push({ v: v.id, txt, an: annee() }); };
    Effets.eclair = (x, y) => { eclairs.push({ x, y, t: 0.5, pts: null }); flash = Math.max(flash, 0.7); };
    ecouteursTerrain.push((x0, y0, x1, y1) => Terrain.marquer(x0, y0, x1, y1));
  }

  function nouveauMonde() {
    Terrain.preparer();
    usureRendue = new Float32Array(M.N); bruleRendue = new Float32Array(M.N);
    territoire.version = -1;
    particules = [];
    nuages = [];
    for (let i = 0; i < 14; i++) nuages.push(nouveauNuage(true));
    reflets = [];
    for (let i = 0; i < M.N; i += 2) {
      if (M.alt[i] < -0.02 && alea() < 0.35) reflets.push({ x: caseX(i) + alea(), y: caseY(i) + alea(), p: alea() * 10, v: 0.4 + alea() * 0.8, l: 0.15 + alea() * 0.25 });
    }
  }
  function nouveauNuage(partout) {
    return { x: partout ? hasard(-10, M.W + 10) : -14, y: hasard(-4, M.H + 4), r: hasard(3, 7), forme: Math.floor(hasard(0, 1000)), a: hasard(0.5, 1) };
  }

  function redimensionner() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    L = window.innerWidth; H = window.innerHeight;
    ecran.width = Math.round(L * dpr); ecran.height = Math.round(H * dpr);
    ecran.style.width = L + 'px'; ecran.style.height = H + 'px';
  }

  // --- caméra ---
  function majCamera(dt) {
    if (cam.suivre) {
      const u = G.habs.get(cam.suivre) || G.anis.get(cam.suivre);
      if (u) { cam.x += (u.x - cam.x) * Math.min(1, dt * 4); cam.y += (u.y - 0.4 - cam.y) * Math.min(1, dt * 4); }
      else cam.suivre = 0;
    }
    const zAvant = cam.z;
    cam.z += (cam.zc - cam.z) * Math.min(1, dt * 10);
    if (cam.ancre && Math.abs(cam.z - zAvant) > 0.0001) {
      // zoom vers le curseur
      const a = cam.ancre;
      cam.x = a.wx - (a.sx - L / 2) / cam.z;
      cam.y = a.wy - (a.sy - H / 2) / cam.z;
    }
    const zMin = Math.max(L / (M.W + 8), H / (M.H + 8));
    cam.zc = clamp(cam.zc, zMin, 140);
    cam.z = clamp(cam.z, zMin * 0.98, 140);
    const mx = L / 2 / cam.z, my = H / 2 / cam.z;
    cam.x = clamp(cam.x, mx - 4, M.W + 4 - mx); cam.y = clamp(cam.y, my - 4, M.H + 4 - my);
    if (M.W + 8 < L / cam.z) cam.x = M.W / 2;
    if (M.H + 8 < H / cam.z) cam.y = M.H / 2;
    let sx = 0, sy = 0;
    if (cam.secousse > 0) { sx = (Math.random() - 0.5) * cam.secousse * 0.4; sy = (Math.random() - 0.5) * cam.secousse * 0.4; cam.secousse = Math.max(0, cam.secousse - dt * 2.5); }
    cam.x0 = cam.x - L / 2 / cam.z + sx; cam.y0 = cam.y - H / 2 / cam.z + sy;
    cam.x1 = cam.x0 + L / cam.z; cam.y1 = cam.y0 + H / cam.z;
  }
  const versEcran = (x, y) => [(x - cam.x0) * cam.z, (y - cam.y0) * cam.z];
  const versMonde = (sx, sy) => [cam.x0 + sx / cam.z, cam.y0 + sy / cam.z];
  const visible = (x, y, m = 2) => x > cam.x0 - m && x < cam.x1 + m && y > cam.y0 - m && y < cam.y1 + m + 2;

  // --- temps du jour, saisons ---
  function lumiereDuJour() {
    const h = heureJour();
    // nuit : 0 (jour) → 1 (pleine nuit)
    let n;
    if (h < 0.19) n = 1;
    else if (h < 0.3) n = 1 - lisse(0.19, 0.3, h);
    else if (h < 0.74) n = 0;
    else if (h < 0.86) n = lisse(0.74, 0.86, h);
    else n = 1;
    // teinte du crépuscule et de l'aube
    const crep = Math.max(0, 1 - Math.abs(h - 0.8) / 0.07) + Math.max(0, 1 - Math.abs(h - 0.245) / 0.06) * 0.8;
    return { n, crep: clamp(crep, 0, 1) };
  }
  function poidsSaisons() {
    const p = (G.temps / JOUR) % 4; // 0 printemps … 3 hiver
    const f = 0.18;
    const poids = s => {
      let d = Math.abs(p - (s + 0.5));
      d = Math.min(d, 4 - d);
      return clamp((0.5 + f - d) / (2 * f), 0, 1);
    };
    return { printemps: poids(0), automne: poids(2), neige: poids(3) };
  }

  // --- particules ---
  function ajouterParticules(type, x, y, o = {}) {
    if (!visible(x, y, 6) || particules.length > 1600) return;
    const n = o.n || 1;
    for (let k = 0; k < n; k++) {
      const p = { type, x, y, z: 0, vx: 0, vy: 0, vz: 0, t: 0, vie: 1, c: o.c, s: 1, r: o.r || 0 };
      switch (type) {
        case 'copeaux': p.vx = hasard(-1, 1); p.vy = hasard(-0.3, 0.3); p.vz = hasard(1.5, 2.6); p.vie = 0.7; p.c = choisir(['#c8945a', '#a87a48', '#e0b47a']); break;
        case 'eclats': p.vx = hasard(-1, 1); p.vy = hasard(-0.3, 0.3); p.vz = hasard(1.4, 2.4); p.vie = 0.6; break;
        case 'terre': p.vx = hasard(-0.6, 0.6); p.vz = hasard(0.8, 1.6); p.vie = 0.5; p.c = '#7a5a3a'; break;
        case 'ble': p.vx = hasard(-0.8, 0.8); p.vz = hasard(1, 2); p.vie = 0.7; p.c = '#e8c45a'; break;
        case 'poussiere': { const a = alea() * 6.28, r = alea() * (o.r || 0.3); p.x += Math.cos(a) * r; p.y += Math.sin(a) * r * 0.6; p.vx = Math.cos(a) * 0.4; p.vy = Math.sin(a) * 0.2; p.vz = hasard(0.2, 0.6); p.vie = hasard(0.8, 1.4); p.s = hasard(0.18, 0.35); break; }
        case 'etincelles': p.vx = hasard(-1.4, 1.4); p.vy = hasard(-0.4, 0.4); p.vz = hasard(1.5, 3); p.vie = hasard(0.3, 0.6); break;
        case 'poisson': p.vx = hasard(-0.8, 0.8); p.vz = 2.6; p.vie = 0.9; break;
        case 'ronds': p.vie = 1.2; break;
        case 'eclaboussure': p.vx = hasard(-1.2, 1.2); p.vy = hasard(-0.6, 0.6); p.vz = hasard(1.5, 3); p.vie = 0.6; break;
        case 'coeurs': p.x += hasard(-0.4, 0.4); p.vz = hasard(0.5, 0.9); p.vx = hasard(-0.2, 0.2); p.vie = hasard(1.2, 2); p.z = 0.6; break;
        case 'confettis': p.x += hasard(-0.3, 0.3); p.vx = hasard(-1.6, 1.6); p.vy = hasard(-0.5, 0.5); p.vz = hasard(2, 4); p.vie = hasard(1.2, 2); p.c = choisir(['#e84a4a', '#f2c93a', '#4ab8e8', '#6ad060', '#e870c0', '#ffffff']); break;
        case 'feuilles': p.x += hasard(-0.4, 0.4); p.z = hasard(0.6, 1.4); p.vx = hasard(-0.3, 0.3); p.vie = hasard(1.5, 2.5); p.c = choisir(['#6ab04a', '#e0a030', '#c8602a']); break;
        case 'ame': p.vz = 0.45; p.vie = 2.2; p.z = 0.3; break;
        case 'choc': p.vie = 0.25; break;
        case 'sillage': p.vie = 1.6; break;
        case 'fumee': p.x += hasard(-0.05, 0.05); p.vz = hasard(0.35, 0.6); p.vx = 0.12 + G.meteo.vent * 0.25; p.vie = hasard(2, 3.2); p.s = hasard(0.08, 0.13); p.z = o.z || 0; break;
        case 'note': p.x += hasard(-0.5, 0.5); p.vz = 0.6; p.vx = hasard(-0.2, 0.2); p.vie = 1.6; p.z = 0.7; p.c = choisir(['♪', '♫', '♬']); break;
        case 'etoiles': { const a = alea() * 6.28, r = alea() * (o.r || 1); p.x += Math.cos(a) * r; p.y += Math.sin(a) * r * 0.7; p.vz = hasard(0.4, 1.2); p.vie = hasard(0.8, 1.6); break; }
        case 'explosion': p.vie = 0.8; p.s = o.r || 2; break;
        case 'debris': p.vx = hasard(-3, 3); p.vy = hasard(-2, 2); p.vz = hasard(3, 6); p.vie = hasard(0.8, 1.4); p.c = choisir(['#5a4a3a', '#8a7a6a', '#3a3a3a', '#e86a20']); break;
        case 'goutte': p.vie = 0.4; break;
        case 'boule': p.vie = 0.46; p.vx = (o.tx - x) / 0.45; p.vy = (o.ty - y) / 0.45; p.vz = 1.575; break;
        case 'mot': p.vz = 0.5; p.vie = 1.1; p.x += hasard(-0.12, 0.12); p.coul = o.coul || '#ffffff'; p.gros = o.gros || 1; if (p.gros > 1.2) p.vie = 1.7; break;
        case 'sang': p.vx = hasard(-0.7, 0.7); p.vy = hasard(-0.2, 0.2); p.vz = hasard(0.6, 1.5); p.vie = 0.5; p.c = '#a8342c'; break;
        case 'souffle': p.vx = o.vx || 0.2; p.vz = 0.12; p.vie = 1.1; p.s = 0.05; break;
      }
      p.max = p.vie;
      particules.push(p);
    }
  }

  function majParticules(dt) {
    for (let i = particules.length - 1; i >= 0; i--) {
      const p = particules[i];
      p.t += dt; p.vie -= dt;
      if (p.vie <= 0) { particules[i] = particules[particules.length - 1]; particules.pop(); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (['copeaux', 'eclats', 'sang', 'terre', 'ble', 'etincelles', 'poisson', 'eclaboussure', 'confettis', 'debris', 'boule'].includes(p.type)) {
        p.z += p.vz * dt; p.vz -= 7 * dt;
        if (p.z < 0) { p.z = 0; p.vz *= -0.3; p.vx *= 0.5; p.vy *= 0.5; if (p.type === 'poisson' && p.t > 0.3) { ajouterParticules('ronds', p.x, p.y); p.vie = 0; } }
        if (p.type === 'confettis') { p.vz = Math.max(p.vz, -1.2); p.vx *= 0.98; }
      } else if (p.type === 'feuilles') { p.z = Math.max(0, p.z - dt * 0.4); p.vx = Math.sin(p.t * 3) * 0.5; }
      else p.z += p.vz * dt;
    }
  }

  function dessinerMots(z) { dessinerParticules(z, true); }
  function dessinerParticules(z, lisible) { // les mots (« esquivé ») se dessinent après la nuit, pour rester lisibles
    for (const p of particules) {
      if (!!lisible !== (p.type === 'mot') || !visible(p.x, p.y, 3)) continue;
      const sx = (p.x - cam.x0) * z, sy = (p.y - p.z - cam.y0) * z;
      const f = p.vie / p.max;
      switch (p.type) {
        case 'mot': if (z > 26 && lisible) { const ta = clamp(z * 0.19, 10, 15) * p.gros * (p.gros > 1.2 ? 1 + Math.max(0, 0.18 - p.t) * 4 : 1); ctx.globalAlpha = Math.min(1, f * 2.2); ctx.font = `700 ${ta}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,14,10,0.75)'; ctx.strokeText(p.c, sx, sy); ctx.fillStyle = p.coul; ctx.fillText(p.c, sx, sy); ctx.globalAlpha = 1; } break;
        case 'copeaux': case 'eclats': case 'sang': case 'terre': case 'ble': case 'debris':
          ctx.fillStyle = p.c || '#999'; const s = Math.max(1.5, z * (p.type === 'debris' ? 0.08 : 0.04)); ctx.fillRect(sx - s / 2, sy - s / 2, s, s); break;
        case 'confettis': ctx.fillStyle = p.c; ctx.save(); ctx.translate(sx, sy); ctx.rotate(p.t * 8); ctx.fillRect(-z * 0.03, -z * 0.015, z * 0.06, z * 0.03); ctx.restore(); break;
        case 'poussiere': ctx.fillStyle = `rgba(220,210,190,${0.45 * f})`; ctx.beginPath(); ctx.arc(sx, sy, z * p.s * (1.6 - f * 0.6), 0, 7); ctx.fill(); break;
        case 'fumee': ctx.fillStyle = `rgba(200,200,205,${0.35 * Math.min(1, f * 1.5) * Math.min(1, p.t * 3)})`; ctx.beginPath(); ctx.arc(sx, sy, z * p.s * (2.2 - f), 0, 7); ctx.fill(); break;
        case 'boule': ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(110,130,170,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(sx, sy, Math.max(2, z * 0.065), 0, 7); ctx.fill(); ctx.stroke(); break;
        case 'souffle': ctx.fillStyle = `rgba(245,250,255,${0.5 * f})`; ctx.beginPath(); ctx.arc(sx, sy, z * p.s * (2.2 - f * 1.4), 0, 7); ctx.fill(); break;
        case 'etincelles': ctx.fillStyle = `rgba(255,${180 + Math.random() * 60},80,${f})`; ctx.fillRect(sx - 1, sy - 1, Math.max(2, z * 0.03), Math.max(2, z * 0.03)); break;
        case 'poisson': ctx.save(); ctx.translate(sx, sy); ctx.rotate(-p.vz * 0.25 * signe(p.vx)); ctx.fillStyle = '#9ab8c8'; ctx.beginPath(); ctx.ellipse(0, 0, z * 0.1, z * 0.04, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-z * 0.09, 0); ctx.lineTo(-z * 0.15, -z * 0.04); ctx.lineTo(-z * 0.15, z * 0.04); ctx.fill(); ctx.restore(); break;
        case 'ronds': case 'sillage': { const r = (1 - f) * z * (p.type === 'sillage' ? 0.5 : 0.35) + z * 0.05; ctx.strokeStyle = `rgba(255,255,255,${0.6 * f})`; ctx.lineWidth = Math.max(1, z * 0.02); ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.4, 0, 0, 7); ctx.stroke(); break; }
        case 'eclaboussure': case 'goutte': ctx.fillStyle = `rgba(140,200,255,${f})`; ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.2, z * 0.03), 0, 7); ctx.fill(); break;
        case 'coeurs': coeur(sx, sy, z * 0.12 * (0.6 + (1 - f) * 0.6), `rgba(240,70,110,${Math.min(1, f * 2)})`); break;
        case 'feuilles': ctx.fillStyle = p.c; ctx.save(); ctx.translate(sx, sy); ctx.rotate(p.t * 3); ctx.beginPath(); ctx.ellipse(0, 0, z * 0.05, z * 0.025, 0, 0, 7); ctx.fill(); ctx.restore(); break;
        case 'note': ctx.fillStyle = `rgba(255,240,180,${f})`; ctx.font = `${Math.max(10, z * 0.3)}px serif`; ctx.fillText(p.c, sx, sy); break;
        case 'choc': ctx.strokeStyle = `rgba(255,250,220,${f * 4})`; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const a = k * 1.047; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * z * 0.05, sy + Math.sin(a) * z * 0.05); ctx.lineTo(sx + Math.cos(a) * z * 0.18, sy + Math.sin(a) * z * 0.18); ctx.stroke(); } break;
        case 'explosion': { const r = (1 - f) * z * p.s + z * 0.3; const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, `rgba(255,250,200,${f})`); g.addColorStop(0.4, `rgba(255,140,40,${f * 0.8})`); g.addColorStop(1, 'rgba(120,40,10,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill(); break; }
      }
    }
  }
  function dessinerParticulesLumineuses(z, nuit) {
    ctx.globalCompositeOperation = 'lighter';
    for (const p of particules) {
      if (p.type !== 'ame' && p.type !== 'etoiles' && p.type !== 'etincelles') continue;
      if (!visible(p.x, p.y, 3)) continue;
      const sx = (p.x - cam.x0) * z, sy = (p.y - p.z - cam.y0) * z;
      const f = p.vie / p.max;
      if (p.type === 'ame') { ctx.globalAlpha = 0.6 * f; ctx.drawImage(lueur, sx - z * 0.3, sy - z * 0.3, z * 0.6, z * 0.6); }
      else if (p.type === 'etoiles') { ctx.globalAlpha = f; ctx.fillStyle = '#fff3b0'; const s = z * 0.05; ctx.fillRect(sx - s, sy - s / 3, s * 2, s * 0.66); ctx.fillRect(sx - s / 3, sy - s, s * 0.66, s * 2); }
      else if (nuit > 0.2) { ctx.globalAlpha = f * nuit * 0.6; ctx.drawImage(lueur, sx - z * 0.15, sy - z * 0.15, z * 0.3, z * 0.3); }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function coeur(x, y, s, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + s * 0.3);
    ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.4, y - s, x, y - s * 0.4);
    ctx.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.4, x, y + s * 0.3); ctx.fill();
  }

  // --- territoires : contours lissés (carrés en marche) ---
  function majTerritoire() {
    const v = (G.versionTerritoire || 0) * 1000 + G.roys.size;
    if (territoire.version === v) return;
    territoire.version = v;
    const roiDe = new Int32Array(M.N);
    const vilRoy = new Map();
    for (const vv of G.vils.values()) vilRoy.set(vv.id, vv.roy);
    for (let i = 0; i < M.N; i++) roiDe[i] = M.terr[i] ? (vilRoy.get(M.terr[i]) || 0) : 0;
    const fond = territoire.fond || document.createElement('canvas');
    fond.width = M.W; fond.height = M.H;
    const fc = fond.getContext('2d');
    const img = fc.createImageData(M.W, M.H);
    for (let i = 0; i < M.N; i++) {
      const r = roiDe[i] && G.roys.get(roiDe[i]);
      if (!r) continue;
      const c = rgbDe(r.couleur);
      img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255;
    }
    fc.putImageData(img, 0, 0);
    territoire.fond = fond;
    // contours
    const segs = [];
    const un = (rid, xx, yy) => (xx >= 0 && yy >= 0 && xx < M.W && yy < M.H && roiDe[yy * M.W + xx] === rid) ? 1 : 0;
    const val = (rid, x, y) => (un(rid, x - 1, y - 1) + un(rid, x, y - 1) + un(rid, x - 1, y) + un(rid, x, y)) / 4;
    for (const r of G.roys.values()) {
      const l = [];
      // limiter à la boîte du royaume
      let x0 = M.W, y0 = M.H, x1 = 0, y1 = 0;
      for (let i = 0; i < M.N; i++) if (roiDe[i] === r.id) { const x = i % M.W, y = (i / M.W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < x0) continue;
      const W1 = x1 - x0 + 4, H1 = y1 - y0 + 4;
      const g = new Float32Array(W1 * H1);
      for (let y = 0; y < H1; y++) for (let x = 0; x < W1; x++) g[y * W1 + x] = val(r.id, x + x0 - 1, y + y0 - 1);
      const iso = 0.5;
      const inter = (a, b) => (iso - a) / (b - a);
      for (let y = 0; y < H1 - 1; y++) for (let x = 0; x < W1 - 1; x++) {
        const a = g[y * W1 + x], b = g[y * W1 + x + 1], c = g[(y + 1) * W1 + x + 1], d = g[(y + 1) * W1 + x];
        const cas = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
        if (cas === 0 || cas === 15) continue;
        const bx = x + x0 - 1, by = y + y0 - 1;
        const H_ = [bx + inter(a, b), by], D = [bx + 1, by + inter(b, c)], B = [bx + inter(d, c), by + 1], G_ = [bx, by + inter(a, d)];
        const ajout = (p, q) => l.push(p[0], p[1], q[0], q[1]);
        switch (cas) {
          case 1: case 14: ajout(G_, B); break;
          case 2: case 13: ajout(B, D); break;
          case 3: case 12: ajout(G_, D); break;
          case 4: case 11: ajout(H_, D); break;
          case 5: ajout(G_, H_); ajout(B, D); break;
          case 6: case 9: ajout(H_, B); break;
          case 7: case 8: ajout(G_, H_); break;
          case 10: ajout(G_, B); ajout(H_, D); break;
        }
      }
      segs.push({ r, l });
    }
    territoire.segments = segs;
  }

  function dessinerTerritoires(z) {
    if (!opts.frontieres || !territoire.fond) return;
    ctx.save();
    ctx.globalAlpha = 0.13;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(territoire.fond, -cam.x0 * z, -cam.y0 * z, M.W * z, M.H * z);
    ctx.globalAlpha = 1;
    const lw = clamp(z * 0.07, 1.4, 4);
    for (const s of territoire.segments) {
      ctx.beginPath();
      const l = s.l;
      for (let i = 0; i < l.length; i += 4) {
        if (!visible(l[i], l[i + 1], 1)) continue;
        ctx.moveTo((l[i] - cam.x0) * z, (l[i + 1] - cam.y0) * z); ctx.lineTo((l[i + 2] - cam.x0) * z, (l[i + 3] - cam.y0) * z);
      }
      ctx.strokeStyle = 'rgba(20,16,10,0.35)'; ctx.lineWidth = lw + 2; ctx.stroke();
      ctx.strokeStyle = rgba(s.r.couleur, 0.85); ctx.lineWidth = lw; ctx.stroke();
      const sz = s.r.suzerain && G.roys.get(s.r.suzerain); if (sz) { ctx.strokeStyle = rgba(sz.couleur, 0.95); ctx.setLineDash([lw * 3, lw * 3]); ctx.stroke(); ctx.setLineDash([]); } // la frontière d'un royaume soumis porte aussi la couleur de son maître
    }
    ctx.restore();
  }

  // --- vérifier si les chemins ont changé (on redessine les morceaux concernés) ---
  function verifierUsure(dt) {
    tVerifUsure -= dt;
    if (tVerifUsure > 0) return;
    tVerifUsure = 3;
    const CH = Terrain.CH;
    for (let i = 0; i < M.N; i++) {
      if (Math.abs(M.usure[i] - usureRendue[i]) > 0.15 || Math.abs(M.brule[i] - bruleRendue[i]) > 0.15) {
        const x = caseX(i), y = caseY(i);
        Terrain.marquer(x, y, x, y, true);
        // tout le morceau sera redessiné : on note ses valeurs
        const cx0 = Math.floor(x / CH) * CH, cy0 = Math.floor(y / CH) * CH;
        for (let yy = Math.max(0, cy0 - 1); yy < Math.min(M.H, cy0 + CH + 1); yy++) for (let xx = Math.max(0, cx0 - 1); xx < Math.min(M.W, cx0 + CH + 1); xx++) {
          const j = yy * M.W + xx; usureRendue[j] = M.usure[j]; bruleRendue[j] = M.brule[j];
        }
      }
    }
  }

  // --- l'image ---
  // mesure facultative du temps de chaque couche : Rendu.mesures = {} dans la console
  let _t = 0;
  function _m(nom) {
    if (!Rendu.mesures) return;
    const t = performance.now(), d = t - _t; _t = t;
    const m = Rendu.mesures[nom] || (Rendu.mesures[nom] = { n: 0, tot: 0, max: 0 });
    m.n++; m.tot += d; if (d > m.max) m.max = d;
  }

  function image(dtReel, alpha) {
    _t = Rendu.mesures ? performance.now() : 0;
    alphaInterp = alpha;
    const t = G.temps;
    majCamera(dtReel); _m('majCamera');
    majParticules(dtReel); _m('majParticules');
    verifierUsure(dtReel); _m('verifierUsure');
    Terrain.majSale(cam, 4); _m('Terrain.majSale');
    majTerritoire(); _m('majTerritoire');
    const z = cam.z;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = '#1c4a86'; ctx.fillRect(0, 0, L, H);
    Terrain.dessiner(ctx, cam); _m('Terrain.dessiner');
    dessinerReflets(z, t); _m('dessinerReflets');
    Terrain.dessinerEcume(ctx, cam, performance.now() / 1000); _m('Terrain.dessinerEcume');
    Terrain.dessinerSaison(ctx, cam, poidsSaisons()); _m('Terrain.dessinerSaison');
    dessinerTerritoires(z); _m('dessinerTerritoires');
    Ages.dessinerSol(z);
    dessinerChamps(z, t); _m('dessinerChamps');
    dessinerSol(z, t); _m('dessinerSol');
    const calq = Rendu.sobre ? poserCalque(z, t) : 0; // toujours 0 sur ordinateur
    const liste = collecter(z); _m('collecter');
    if (!calq) dessinerOmbres(liste, z); _m('dessinerOmbres');
    dessinerObjets(calq === 2 ? liste.filter(e => !FIXES.has(e.k)) : liste, z, t); _m('dessinerObjets');
    Vie.cerfsVolants(z, t);
    dessinerFeux(z, t); _m('dessinerFeux');
    dessinerProjectiles(z); _m('dessinerProjectiles');
    dessinerMeteores(z, t); _m('dessinerMeteores');
    dessinerParticules(z); _m('dessinerParticules');
    Ages.ballons(z, t);
    const lj = lumiereDuJour(); _m('lumiereDuJour');
    dessinerMeteo(z, t, dtReel, lj); _m('dessinerMeteo');
    dessinerNuit(liste, z, t, lj); _m('dessinerNuit');
    Vie.dessinerInterieurs(liste, z, t, dtReel); _m('interieurs');
    dessinerParticulesLumineuses(z, lj.n); _m('dessinerParticulesLumineuses');
    Vie.dessinerRayons(z, dtReel);
    dessinerNuages(z, dtReel); _m('dessinerNuages');
    dessinerEclairs(z, dtReel); _m('dessinerEclairs');
    dessinerInterfaceMonde(liste, z, t); _m('dessinerInterfaceMonde');
    // vignette douce
    if (!Rendu._vig || Rendu._vig.w !== L || Rendu._vig.h !== H) {
      const g = ctx.createRadialGradient(L / 2, H / 2, Math.min(L, H) * 0.45, L / 2, H / 2, Math.max(L, H) * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,15,30,0.28)');
      Rendu._vig = { w: L, h: H, g };
    }
    ctx.fillStyle = Rendu._vig.g; ctx.fillRect(0, 0, L, H);
    Vie.dessinerBulles(z, dtReel); Vie.dessinerVoix(z, dtReel); _m('bulles');
  }

  function dessinerReflets(z, t) {
    if (z < 10) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = Math.max(1, z * 0.025);
    ctx.beginPath();
    for (const r of reflets) {
      if (!visible(r.x, r.y, 1)) continue;
      const s = Math.sin(t * r.v * 0.6 + r.p + performance.now() / 1000 * r.v);
      if (s < 0.75) continue;
      const sx = (r.x - cam.x0) * z, sy = (r.y - cam.y0) * z;
      const l = r.l * z * (s - 0.75) * 4;
      ctx.moveTo(sx - l, sy); ctx.lineTo(sx + l, sy);
    }
    ctx.stroke();
  }

  function dessinerChamps(z, t) {
    const k = z / SPR.S;
    const s = indexSaison();
    for (const v of G.vils.values()) {
      for (const i of v.champs) {
        if (M.champ[i] !== v.id) continue;
        const x = caseX(i), y = caseY(i);
        if (!visible(x, y, 1)) continue;
        const e = M.champEtat[i];
        const etat = e === -2 ? 'friche' : e < 0 ? 'laboure' : e < 0.35 ? 'pousse' : e < 1 ? 'vert' : 'mur';
        const sp = SPR.champ(etat, (x * 7 + y * 3) % 3);
        ctx.drawImage(sp.c, (x - cam.x0) * z - sp.ax * k, (y + 1 - cam.y0) * z - sp.ay * k, sp.c.width * k, sp.c.height * k);
        if (s === 3 && e < 0) { ctx.fillStyle = 'rgba(245,248,255,0.45)'; ctx.fillRect((x - cam.x0) * z + 2, (y - cam.y0) * z + 2, z - 4, z - 4); }
      }
    }
  }

  // décombres et tombes, au ras du sol
  function dessinerSol(z, t) {
    const k = z / SPR.S;
    for (const o of G.objets.values()) {
      if (o.type !== 'decombres') continue;
      if (!visible(o.x, o.y, 2)) continue;
      const sp = SPR.decombres(o.v);
      const ech = (o.w || 2) / 2;
      ctx.drawImage(sp.c, (o.x - cam.x0) * z - sp.ax * k * ech, (o.y - cam.y0) * z - sp.ay * k * ech, sp.c.width * k * ech, sp.c.height * k * ech);
    }
  }

  // tous les objets visibles, triés de haut en bas
  const reserve = [];
  const liste = [];
  function entree(k, o, x, y) {
    let e = reserve[liste.length];
    if (!e) { e = { k: '', o: null, x: 0, y: 0 }; reserve.push(e); }
    e.k = k; e.o = o; e.x = x; e.y = y;
    liste.push(e);
  }
  function collecter(z) {
    liste.length = 0;
    const a = alphaInterp;
    for (const o of G.objets.values()) {
      if (o.type === 'decombres') continue;
      if (!visible(o.x, o.y, 2)) continue;
      entree('o', o, o.x, o.y);
    }
    for (const b of G.bats.values()) {
      if (!visible(b.x + b.w / 2, b.y + b.h, b.w + 3)) continue;
      if (b.type === 'arene') { entree('ar', b, b.x + b.w / 2, b.y + 0.12); entree('av', b, b.x + b.w / 2, b.y + b.h - 0.42); continue; } // les gradins derrière, le muret devant
      entree('b', b, b.x + b.w / 2, b.y + b.h - (b.type === 'ponton' ? 0.9 : 0.02));
    }
    for (const h of G.habs.values()) {
      if (h.dedans || h.dansBateau || (h.porteParent && age(h) < 1.5)) continue;
      const x = h.px + (h.x - h.px) * a, y = h.py + (h.y - h.py) * a;
      if (!visible(x, y, 1)) continue;
      entree('h', h, x, y);
    }
    for (const an of G.anis.values()) {
      const x = an.px + (an.x - an.px) * a, y = an.py + (an.y - an.py) * a;
      if (!visible(x, y, 1)) continue;
      entree('a', an, x, y);
    }
    Ages.collecter(entree); Ages.collecterLampes(entree);
    // le feu d'une veillée, quand celui du village n'est pas allumé
    for (const s of Scenes.actives) if (s.type === 'veillee' && s.feu && visible(s.x, s.y, 2)) entree('f', s, s.x, s.y);
    if (G.vie) for (const c of G.vie.choses) if (c.type === 'bonhomme' && visible(c.x, c.y, 1)) entree('s', c, c.x, c.y);
    for (const b of G.bateaux.values()) {
      const x = b.px + (b.x - b.px) * a, y = b.py + (b.y - b.py) * a;
      if (!visible(x, y, 2)) continue;
      entree('n', b, x, y + 0.1);
    }
    liste.sort((p, q) => p.y - q.y);
    return liste;
  }

  function dessinerOmbres(liste, z) {
    for (const e of liste) {
      const o = e.o;
      if (e.k === 'o' && o.type === 'arbre') {
        const tl = o.chute ? Math.max(0, 1 - o.chute) : 1;
        const s = (0.35 + o.taille * 0.85) * tl;
        const sx = (o.x + 0.18 - cam.x0) * z, sy = (o.y - 0.02 - cam.y0) * z;
        ctx.drawImage(ombreDouce, sx - s * z * 0.65, sy - s * z * 0.24, s * z * 1.3, s * z * 0.48);
      } else if (e.k === 'b') {
        const sx = (o.x + o.w / 2 + 0.32 - cam.x0) * z, sy = (o.y + o.h - 0.3 - cam.y0) * z;
        if (o.type === 'ponton') continue;
        const w = (o.w + 1.1) * z, h = (o.h * 0.75 + 0.2) * z;
        ctx.globalAlpha = 0.8; ctx.drawImage(ombreDouce, sx - w / 2, sy - h / 2, w, h); ctx.globalAlpha = 1;
      }
    }
  }

  // --- téléphone seulement (Rendu.sobre, posé par mobile.js) : ce qui ne bouge pas est peint une fois sur un calque, puis recopié ---
  // De loin (z < 18), le calque porte les ombres, les arbres, les murs et les maisons ; de plus près, les ombres seulement. Renvoie 0 (pas de calque), 1 ou 2.
  const FIXES = new Set(['o', 'b', 'm', 'ar', 'av', 's']), calque = { c: null, z: 0, x0: 0, y0: 0, x1: 0, y1: 0, dpr: 0, loin: false, sig: 0, tSig: 0, zVu: 0, tZ: 0 };
  function signature() { // change quand un arbre pousse, qu'une maison avance ou qu'un mur s'ouvre
    let s = indexSaison() + 1;
    for (const o of G.objets.values()) s = (s * 31 + o.id + (o.type === 'arbre' ? Math.floor(o.taille * 12) + (o.chute ? Math.ceil(o.chute * 4) : 0) : (o.q || 0) + (o.baies || 0) * 3)) | 0;
    for (const b of G.bats.values()) s = (s * 31 + b.id + Math.floor(b.prog * 8) + b.niv * 50 + (b.pv < b.pvMax * 0.5 ? 7 : 0)) | 0;
    for (let i = 0; i < M.N; i++) if (M.mur[i]) s = (s * 31 + i + M.mur[i] * 9 + (M.murPv[i] >> 4)) | 0;
    return s;
  }
  function poserCalque(z, t) {
    if (z > 50) return 0;
    const q = calque, loin = z < 18, ms = performance.now(); let refaire = !q.c || q.loin !== loin || q.dpr !== dpr || z / q.z > 1.35 || z / q.z < 0.74 || cam.x0 < q.x0 || cam.y0 < q.y0 || cam.x1 > q.x1 || cam.y1 > q.y1;
    if (Math.abs(z - q.zVu) > 0.001 * z) { q.zVu = z; q.tZ = ms; } else if (Math.abs(z - q.z) > 0.002 * z && ms - q.tZ > 180) refaire = true; // le zoom s'est posé : on repeint net
    if (ms - q.tSig > (pinceau ? 220 : 1100)) { q.tSig = ms; const s = signature(); if (s !== q.sig) { q.sig = s; refaire = true; } }
    if (refaire) {
      const m = 0.22, W_ = Math.ceil(L * (1 + 2 * m)), H_ = Math.ceil(H * (1 + 2 * m)), garde = { ctx, x0: cam.x0, y0: cam.y0, x1: cam.x1, y1: cam.y1 };
      const c = q.c || document.createElement('canvas'), w = Math.round(W_ * dpr), h = Math.round(H_ * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      try {
        ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W_, H_); ctx.imageSmoothingEnabled = true; Vie.contexte(ctx); Ages.brancher(ctx);
        cam.x0 -= L * m / z; cam.y0 -= H * m / z; cam.x1 = cam.x0 + W_ / z; cam.y1 = cam.y0 + H_ / z;
        Object.assign(q, { c, z, loin, dpr, x0: cam.x0, y0: cam.y0, x1: cam.x1, y1: cam.y1 });
        const l = collecter(z); dessinerOmbres(l, z); if (loin) dessinerObjets(l.filter(e => FIXES.has(e.k)), z, t);
      } finally { ctx = garde.ctx; cam.x0 = garde.x0; cam.y0 = garde.y0; cam.x1 = garde.x1; cam.y1 = garde.y1; Vie.contexte(ctx); Ages.brancher(ctx); }
    }
    const net = v => Math.round(v * dpr) / dpr;
    ctx.drawImage(q.c, net((q.x0 - cam.x0) * z), net((q.y0 - cam.y0) * z), (q.x1 - q.x0) * z, (q.y1 - q.y0) * z);
    return loin ? 2 : 1;
  }

  const estrade = h => h.tache && h.tache.type === 'areneGradin' && h.tache.la ? h.tache.e : 0; // assis dans les gradins, on est plus haut
  function couleurRoyDe(vilId) { const v = G.vils.get(vilId); const r = v && G.roys.get(v.roy); return r ? r.couleur : '#bbbbbb'; }

  function dessinerObjets(liste, z, t) {
    const k = z / SPR.S;
    const dtR = 1 / 60;
    for (const e of liste) if (e.k === 'o' && e.o.secousse > 0) e.o.secousse = Math.max(0, e.o.secousse - dtR);
    const s = indexSaison();
    const vent = G.meteo.vent;
    // de près, un arbre qui cache quelqu'un devient transparent
    const caches = z > 44 ? liste.filter(e => e.k === 'h') : null;
    for (const e of liste) {
      const o = e.o;
      if (e.k === 'o') {
        if (o.type === 'arbre') {
          const stade = o.taille < 0.3 ? 0 : o.taille < 0.72 ? 1 : 2;
          const sp = SPR.arbre(o.esp, o.v, s, stade, o.brule);
          const sx = (o.x - cam.x0) * z, sy = (o.y - cam.y0) * z;
          const ech = o.brule ? 1 : (0.75 + o.taille * 0.25);
          let rot = 0;
          let voile = 0;
          if (caches && stade > 0 && !o.chute) for (const c of caches) { const dy = o.y - c.y; if (dy > 0.02 && dy < 1.05 && Math.abs(c.x - o.x) < 0.52) { voile = 1; break; } }
          o._voile = clamp((o._voile || 0) + (voile ? 0.07 : -0.07), 0, 1);
          if (o._voile > 0) ctx.globalAlpha = 1 - 0.62 * o._voile;
          if (o.chute) rot = Math.min(Math.PI / 2, o.chute * o.chute * 2.6) * (o.chuteDir || 1);
          else if (z > (Rendu.sobre ? 32 : 18)) rot = Math.sin(t * 1.3 + o.x * 0.7 + o.y * 0.3) * 0.025 * (0.5 + vent) + (o.secousse > 0 ? Math.sin(o.secousse * 60) * 0.06 : 0);
          if (rot) {
            ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot);
            if (o.chute) ctx.globalAlpha = clamp(1.4 - o.chute, 0, 1);
            ctx.drawImage(sp.c, -sp.ax * k * ech, -sp.ay * k * ech, sp.c.width * k * ech, sp.c.height * k * ech);
            ctx.restore(); ctx.globalAlpha = 1;
          } else ctx.drawImage(sp.c, sx - sp.ax * k * ech, sy - sp.ay * k * ech, sp.c.width * k * ech, sp.c.height * k * ech);
          ctx.globalAlpha = 1;
          if (o.fruits > 0 && !o.chute && z > 12) {
            ctx.fillStyle = '#d8302a';
            for (let i = 0; i < o.fruits; i++) { const fx = sx + (((i * 37 + o.v * 11) % 30) - 15) * k * 0.9, fy = sy - (34 + ((i * 23) % 14)) * k; ctx.beginPath(); ctx.arc(fx, fy, Math.max(1.2, 2.6 * k), 0, 7); ctx.fill(); }
          }
        } else if (o.type === 'rocher') {
          const taille = o.q > o.qMax * 0.66 ? 2 : o.q > o.qMax * 0.33 ? 1 : 0;
          const sp = SPR.rocher(o.nature, o.v, o.qMax < 14 ? Math.min(taille, 1) : taille);
          const dx = o.secousse > 0 ? Math.sin(o.secousse * 80) * 1.2 : 0;
          ctx.drawImage(sp.c, (o.x - cam.x0) * z - sp.ax * k + dx, (o.y - cam.y0) * z - sp.ay * k, sp.c.width * k, sp.c.height * k);
          if (o.nature === 'or' && z > 18 && Math.sin(t * 3 + o.id) > 0.92) { ctx.fillStyle = '#fffbe0'; const sx = (o.x - cam.x0) * z, sy = (o.y - 0.25 - cam.y0) * z; ctx.fillRect(sx - 3, sy - 0.5, 6, 1); ctx.fillRect(sx - 0.5, sy - 3, 1, 6); }
        } else if (o.type === 'buisson') {
          const sp = SPR.buisson(o.v, s);
          const sx = (o.x - cam.x0) * z, sy = (o.y - cam.y0) * z;
          const dx = o.secousse > 0 ? Math.sin(o.secousse * 60) * 1.2 : 0;
          ctx.drawImage(sp.c, sx - sp.ax * k + dx, sy - sp.ay * k, sp.c.width * k, sp.c.height * k);
          if (o.baies > 0 && z > 10) {
            ctx.fillStyle = o.v === 1 ? '#3a4ad0' : '#d82a3a';
            for (let i = 0; i < Math.min(o.baies * 2, sp.baies.length); i++) { const b = sp.baies[i]; ctx.beginPath(); ctx.arc(sx + b[0] * k + dx, sy + b[1] * k, Math.max(1, 2.2 * k), 0, 7); ctx.fill(); }
          }
        } else if (o.type === 'tombe') {
          const sp = SPR.tombe(o.race, o.v);
          const sx = (o.x - cam.x0) * z, sy = (o.y - cam.y0) * z;
          ctx.drawImage(sp.c, sx - sp.ax * k, sy - sp.ay * k, sp.c.width * k, sp.c.height * k);
          for (let i = 0; i < o.fleurs; i++) { ctx.fillStyle = ['#f2d24a', '#e86a9a', '#ffffff'][i]; ctx.beginPath(); ctx.arc(sx + (i - 1) * 5 * k, sy + 2 * k, Math.max(1, 2 * k), 0, 7); ctx.fill(); }
        }
      } else if (e.k === 'm') Ages.dessinerMur(o, z, t);
      else if (e.k === 'l') Ages.lampe(o, e.x, e.y, z);
      else if (e.k === 'g') Ages.engin(o, e.x, e.y, z, t);
      else if (e.k === 's') Vie.bonhomme(o, z);
      else if (e.k === 'f') {
        const sx = (e.x - cam.x0) * z, sy = (e.y - cam.y0) * z;
        ctx.fillStyle = '#7d766c'; ctx.strokeStyle = '#2a1e18'; ctx.lineWidth = Math.max(0.8, k);
        for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; ctx.beginPath(); ctx.ellipse(sx + Math.cos(a) * 14 * k, sy + Math.sin(a) * 6 * k, 4.6 * k, 3.4 * k, 0, 0, 7); ctx.fill(); ctx.stroke(); }
        flammes(sx, sy, 0.26 * z, t + o.id);
      }
      else if (e.k === 'b') dessinerBatiment(o, z, k, t);
      else if (e.k === 'ar') DessinArene.dos(ctx, o, cam, z, t, couleurRoyDe(o.vil));
      else if (e.k === 'av') DessinArene.devant(ctx, o, cam, z, t, couleurRoyDe(o.vil));
      else if (e.k === 'h') {
        const h = o;
        const sx = (e.x - cam.x0) * z, sy = (e.y - cam.y0 - estrade(h)) * z;
        const v = G.vils.get(h.vil), r = v ? G.roys.get(v.roy) : null;
        if (h.heros) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 3); ctx.drawImage(lueur, sx - z * 0.5, sy - z * 0.9, z, z); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
        if (h.touche > 0) h.touche -= 1 / 60;
        let bebe = null;
        if (h.sexe === 'f' && h.enfants.length) for (const id of h.enfants) { const b = G.habs.get(id); if (b && b.porteParent === h.id && age(b) < 1.5) { bebe = b.app.peau; break; } }
        const ligne = h.anim === 'peche' && h.tache && h.tache.ligne ? { x: (h.tache.ligne.x - cam.x0) * z, y: (h.tache.ligne.y - cam.y0) * z } : null;
        if (h.captif && h.captif.etat === 'route' && h.tache && h.tache.garde) { // la corde, tenue par le soldat
          const g = G.habs.get(h.tache.garde); if (g && g.escorte === h.id && dist2(g.x, g.y, h.x, h.y) < 6) { const gx = (g.px + (g.x - g.px) * alphaInterp - cam.x0) * z, gy = (g.py + (g.y - g.py) * alphaInterp - cam.y0) * z, y1 = sy - 0.34 * z, y2 = gy - 0.36 * z; ctx.strokeStyle = '#2a1e18'; ctx.lineWidth = Math.max(1.6, z * 0.045); ctx.beginPath(); ctx.moveTo(sx, y1); ctx.quadraticCurveTo((sx + gx) / 2, Math.max(y1, y2) + 0.14 * z, gx, y2); ctx.stroke(); ctx.strokeStyle = '#d8bd86'; ctx.lineWidth = Math.max(0.9, z * 0.024); ctx.stroke(); }
        }
        Persos.habitant(ctx, h, sx, sy, k, t, { couleur: h.captif ? h.captif.orig.coul : r ? r.couleur : '#bbbbbb', couronne: r && r.souverain === h.id, bebe, ligne, froid: s === 3, pluie: G.meteo.pluie > 0.35 && s !== 3 });
        if (s === 3 && z > 38 && Math.random() < 0.007 && h.anim !== 'nage') ajouterParticules('souffle', e.x + h.dir * 0.17, e.y - 0.5 * RACES[h.race].taille * (estEnfant(h) ? 0.72 : 1), { vx: h.dir * 0.22 });
        if (h.touche > 0) { ctx.fillStyle = 'rgba(255,40,30,0.35)'; ctx.beginPath(); ctx.arc(sx, sy - 0.3 * z, 0.25 * z, 0, 7); ctx.fill(); }
        if (h.malade > 0 && z > 16) { ctx.fillStyle = 'rgba(120,200,80,0.6)'; ctx.beginPath(); ctx.arc(sx + 0.18 * z, sy - 0.75 * z + Math.sin(t * 3) * 2, 0.05 * z, 0, 7); ctx.fill(); }
      } else if (e.k === 'a' && o.esp === 'zombie') {
        const sx = (e.x - cam.x0) * z, sy = (e.y - cam.y0) * z;
        Persos.zombie(ctx, o, sx, sy, k, t);
        if (o.touche > 0) { ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.beginPath(); ctx.arc(sx, sy - 0.3 * z, 0.25 * z, 0, 7); ctx.fill(); }
      } else if (e.k === 'a') Persos.animal(ctx, o, (e.x - cam.x0) * z, (e.y - cam.y0) * z, k, t);
      else if (e.k === 'n') Persos.bateau(ctx, o, (e.x - cam.x0) * z, (e.y - cam.y0) * z, k, t, G.roys.get(o.roy)?.couleur || '#cccccc');
    }
  }

  function dessinerBatiment(b, z, k, t) {
    const coul = couleurRoyDe(b.vil);
    const sp = SPR.batiment(b.type, b.niv, b.race, coul);
    const ox = (b.x - cam.x0) * z, oy = (b.y + b.h - cam.y0) * z;
    const dx = ox - sp.ax * k, dy = oy - sp.ay * k, dw = sp.c.width * k, dh = sp.c.height * k;
    if (b.prog < 1) {
      // chantier : on voit le bâtiment monter
      ctx.globalAlpha = 0.18; ctx.drawImage(sp.c, dx, dy, dw, dh); ctx.globalAlpha = 1;
      const hBat = (b.h + 1.6) * z;
      const visibleH = b.prog * hBat;
      ctx.save(); ctx.beginPath(); ctx.rect(dx - 5, oy - visibleH, dw + 10, visibleH + sp.ay * k); ctx.clip();
      ctx.drawImage(sp.c, dx, dy, dw, dh); ctx.restore();
      // échafaudage
      ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = Math.max(1, z * 0.04);
      const x0 = ox + z * 0.1, x1 = ox + b.w * z - z * 0.1, top = oy - Math.min(hBat, visibleH + z * 0.5);
      ctx.beginPath();
      for (let xx = x0; xx <= x1 + 1; xx += (x1 - x0) / Math.max(1, b.w * 2)) { ctx.moveTo(xx, oy); ctx.lineTo(xx, top); }
      for (let yy = oy - z * 0.45; yy > top; yy -= z * 0.45) { ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); }
      ctx.stroke();
      return;
    }
    ctx.drawImage(sp.c, dx, dy, dw, dh);
    // drapeaux aux couleurs du royaume
    if (z > 16) for (const d of sp.drapeaux) {
      const fx = ox + d.x * k, fy = oy + d.y * k;
      const L_ = 13 * k, Hd = 8 * k;
      ctx.fillStyle = coul; ctx.strokeStyle = 'rgba(30,20,10,0.6)'; ctx.lineWidth = Math.max(0.6, k);
      ctx.beginPath(); ctx.moveTo(fx, fy - Hd / 2);
      for (let i = 1; i <= 6; i++) { const u = i / 6; ctx.lineTo(fx + u * L_, fy - Hd / 2 + Math.sin(t * 6 + u * 4 + b.id) * 1.6 * k * u); }
      for (let i = 6; i >= 0; i--) { const u = i / 6; ctx.lineTo(fx + u * L_ * (i === 6 ? 0.9 : 1), fy + Hd / 2 + Math.sin(t * 6 + u * 4 + b.id) * 1.6 * k * u - (i === 6 ? Hd * 0.3 : 0)); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (b.type === 'geole') { // ceux qui sont derrière les barreaux
      let n = 0; const dedans = Captifs.liste().filter(h => h.dedans === b.id).slice(0, 5);
      if (z > 13) for (const h of dedans) { const px = ox + (18 + (n + 0.5) * (b.w * 64 - 36) / dedans.length) * k; Persos.habitant(ctx, Object.assign({}, h, { anim: heureJour() > 0.24 && heureJour() < 0.8 ? 'assis' : 'assis', marche: false, dir: n % 2 ? -1 : 1, porte: null }), px, oy - 5 * k, k * 0.86, t, { couleur: h.captif ? h.captif.orig.coul : '#999999' }); n++; }
      ctx.strokeStyle = b.race === 'sylvain' ? '#7d8f55' : b.race === 'orque' ? '#5b4430' : '#5a5e66'; ctx.lineWidth = Math.max(1, 3.2 * k); ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i <= 9; i++) { const px = ox + (10 + i * (b.w * 64 - 20) / 9) * k; ctx.moveTo(px, oy - 1 * k); ctx.lineTo(px, oy - 45 * k); } ctx.moveTo(ox + 8 * k, oy - 24 * k); ctx.lineTo(ox + (b.w * 64 - 8) * k, oy - 24 * k); ctx.stroke();
    }
    if (b.type === 'moulin' || b.type === 'atelier') Ages.animer(b, z, t);
    // feu du foyer
    for (const f of sp.feux) {
      if (f.forge) continue;
      flammes((ox + f.x * k), (oy + f.y * k), f.r * z * 0.24, t + b.id);
    }
    // fumée des cheminées (maisons habitées, forges)
    if (sp.cheminees.length && Math.random() < 0.05 * (b.type === 'forge' ? 3 : 1) && (b.type !== 'maison' || b.habitants.length)) {
      const c = sp.cheminees[Math.floor(Math.random() * sp.cheminees.length)];
      ajouterParticules('fumee', b.x + (c.x / SPR.S), b.y + b.h + c.y / SPR.S - 0.05, { z: 0 });
    }
    // barre de vie si abîmé
    if (b.pv < b.pvMax * 0.98 && z > 12) {
      const w = b.w * z * 0.7;
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(ox + (b.w * z - w) / 2, oy + 3, w, 4);
      ctx.fillStyle = b.pv / b.pvMax > 0.5 ? '#7ad04a' : '#e8a030'; ctx.fillRect(ox + (b.w * z - w) / 2, oy + 3, w * Math.max(0, b.pv / b.pvMax), 4);
    }
  }

  function flammes(sx, sy, r, t) {
    if (r < 1.5) return;
    for (let i = 0; i < 3; i++) {
      const f = 1 + Math.sin(t * 13 + i * 2.1) * 0.18;
      const ox = (i - 1) * r * 0.45;
      ctx.fillStyle = i === 1 ? '#ffcf4a' : '#ff8a2a';
      ctx.beginPath(); ctx.moveTo(sx + ox - r * 0.35, sy);
      ctx.quadraticCurveTo(sx + ox - r * 0.4, sy - r * 0.9 * f, sx + ox + Math.sin(t * 9 + i) * r * 0.15, sy - r * 1.5 * f * (i === 1 ? 1.25 : 1));
      ctx.quadraticCurveTo(sx + ox + r * 0.4, sy - r * 0.9 * f, sx + ox + r * 0.35, sy); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#fff2b0'; ctx.beginPath(); ctx.ellipse(sx, sy - r * 0.35, r * 0.18, r * 0.4, 0, 0, 7); ctx.fill();
  }

  function dessinerFeux(z, t) {
    for (const [i, f] of G.feux) {
      const x = caseX(i) + 0.5, y = caseY(i) + 0.75;
      if (!visible(x, y, 2)) continue;
      const force = Math.min(1, f.t / 3);
      const o = objetSur(i);
      const grand = o && (o.type === 'arbre' || G.bats.has(o.id)) ? 1.6 : 0.8;
      flammes((x - cam.x0) * z, (y - cam.y0) * z, z * 0.28 * grand * (0.5 + force * 0.5), t * 1.3 + i);
      if (Math.random() < 0.15) ajouterParticules('fumee', x + hasard(-0.2, 0.2), y - 0.3, { z: 0.4 });
      if (Math.random() < 0.05) ajouterParticules('etincelles', x, y - 0.4, { n: 1 });
    }
  }

  function dessinerMeteores(z) {
    if (!G.impacts) return;
    for (const m of G.impacts) {
      const f = 1 - m.t / m.d;
      const x = m.x - 7 * (1 - f), y = m.y - 16 * (1 - f) * (1 - f) - 0.5 * (1 - f);
      const [sx, sy] = versEcran(x, y);
      const [ex, ey] = versEcran(m.x - 7 * (1 - f) - 2.2, y - 4);
      const g = ctx.createLinearGradient(sx, sy, ex, ey);
      g.addColorStop(0, 'rgba(255,220,140,0.9)'); g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.strokeStyle = g; ctx.lineWidth = Math.max(4, z * 0.35); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(lueur, sx - z, sy - z, z * 2, z * 2);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.arc(sx, sy, Math.max(3, z * 0.22), 0, 7); ctx.fill();
      // l'ombre qui grandit au sol
      const [ox, oy] = versEcran(m.x, m.y);
      ctx.fillStyle = `rgba(0,0,0,${0.15 + f * 0.25})`; ctx.beginPath(); ctx.ellipse(ox, oy, z * (0.4 + f * 1.4), z * (0.15 + f * 0.6), 0, 0, 7); ctx.fill();
    }
  }

  function dessinerProjectiles(z) {
    ctx.strokeStyle = '#4a3420'; ctx.lineWidth = Math.max(1, z * 0.025);
    for (const p of G.projectiles) {
      if (Ages.projectile(p, z)) { ctx.strokeStyle = '#4a3420'; ctx.lineWidth = Math.max(1, z * 0.025); continue; }
      if (p.px === undefined) continue;
      const a = Math.atan2(p.y - p.py, p.x - p.px);
      const sx = (p.x - cam.x0) * z, sy = (p.y - cam.y0) * z, l = z * 0.18;
      ctx.beginPath(); ctx.moveTo(sx - Math.cos(a) * l, sy - Math.sin(a) * l); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.fillStyle = '#e8e0d0'; ctx.fillRect(sx - Math.cos(a) * l - 1, sy - Math.sin(a) * l - 1, 2, 2);
    }
  }

  // --- nuit et lumières ---
  function dessinerNuit(liste, z, t, lj) {
    const n = lj.n, crep = lj.crep;
    if (n < 0.02 && crep < 0.02) return;
    // teinte
    ctx.globalCompositeOperation = 'multiply';
    const pres = lisse(30, 64, z) * 46; // de près, la nuit laisse voir les visages
    const r = lerp(255, 72 + pres, n), g = lerp(255, 86 + pres, n), b = lerp(255, 150 + pres * 0.8, n);
    const cr = lerp(r, 255, crep * 0.6 * (1 - n * 0.6)), cg = lerp(g, 178, crep * 0.6 * (1 - n * 0.6)), cb = lerp(b, 150, crep * 0.6 * (1 - n * 0.6));
    ctx.fillStyle = `rgb(${cr | 0},${cg | 0},${cb | 0})`;
    ctx.fillRect(0, 0, L, H);
    ctx.globalCompositeOperation = 'source-over';
    if (n < 0.05) return;
    // lumières
    const k = z / SPR.S;
    ctx.globalCompositeOperation = 'lighter';
    const vacille = (s) => 0.85 + 0.15 * Math.sin(t * 9 + s * 3.7) * Math.sin(t * 5.3 + s);
    const fenetresAllumees = [];
    for (const e of liste) {
      if (e.k === 'b') {
        const b = e.o;
        if (b.prog < 1) continue;
        const sp = SPR.batiment(b.type, b.niv, b.race, couleurRoyDe(b.vil));
        const ox = (b.x - cam.x0) * z, oy = (b.y + b.h - cam.y0) * z;
        const occupe = b.type !== 'maison' || G.vils.has(b.vil) && (b.habitants.some(id => { const h = G.habs.get(id); return h && h.dedans === b.id; }) || (b.id % 3 === 0 && heureJour() > 0.8));
        for (const f of sp.feux) { const s = z * (f.forge ? 1.6 : 2.6) * f.r * vacille(b.id); ctx.globalAlpha = n * 0.75; ctx.drawImage(lueur, ox + f.x * k - s, oy + f.y * k - s, s * 2, s * 2); }
        for (const l of sp.lumieres) { const s = z * 1.1 * l.r; ctx.globalAlpha = n * 0.6; ctx.drawImage(lueur, ox + l.x * k - s, oy + l.y * k - s, s * 2, s * 2); }
        if (occupe && G.vils.has(b.vil)) for (const f of sp.fenetres) {
          const s = z * 0.45;
          ctx.globalAlpha = n * 0.5 * vacille(b.id + f.x);
          ctx.drawImage(lueur, ox + (f.x + f.w / 2) * k - s, oy + (f.y + f.h / 2) * k - s, s * 2, s * 2);
          fenetresAllumees.push([ox + f.x * k, oy + f.y * k, f.w * k, f.h * k, f.r]);
        }
      } else if (e.k === 'h') {
        const h = e.o;
        if (h.torche || h.metier === 'mineur' || h.heros) {
          const sx = (e.x - cam.x0) * z, sy = (e.y - cam.y0) * z;
          const s = z * (h.torche ? 1.5 : 0.7) * vacille(h.id);
          ctx.globalAlpha = n * 0.7; ctx.drawImage(lueur, sx - s, sy - z * 0.6 - s, s * 2, s * 2);
        }
      }
    }
    for (const e of liste) if (e.k === 'ar') DessinArene.lumieres(ctx, e.o, cam, z, n, t, lueur);
    Ages.lumieres(liste, z, n, lueur);
    for (const q of Scenes.actives) if (q.type === 'veillee' && q.pret) { const s = z * 3 * vacille(q.id); ctx.globalAlpha = n * 0.62; ctx.drawImage(lueur, (q.x - cam.x0) * z - s, (q.y - 0.2 - cam.y0) * z - s, s * 2, s * 2); }
    for (const [i, f] of G.feux) {
      const x = caseX(i) + 0.5, y = caseY(i) + 0.5;
      if (!visible(x, y, 3)) continue;
      const s = z * 1.8 * vacille(i);
      ctx.globalAlpha = n * 0.8; ctx.drawImage(lueur, (x - cam.x0) * z - s, (y - cam.y0) * z - s, s * 2, s * 2);
    }
    // lucioles d'été
    if (indexSaison() === 1 && z > 14) {
      if (lucioles.length < 40) lucioles.push({ x: hasard(cam.x0, cam.x1), y: hasard(cam.y0, cam.y1), p: alea() * 10, v: hasard(0.3, 0.8) });
      for (const l of lucioles) {
        l.x += Math.sin(t * l.v + l.p) * 0.01; l.y += Math.cos(t * l.v * 1.3 + l.p) * 0.008;
        if (!visible(l.x, l.y, 0)) { l.x = hasard(cam.x0, cam.x1); l.y = hasard(cam.y0, cam.y1); }
        const i = caseDe(l.x, l.y);
        if (i < 0 || M.alt[i] < 0) continue;
        const a = Math.max(0, Math.sin(t * 2 * l.v + l.p));
        ctx.globalAlpha = n * a * 0.9; const s = z * 0.12;
        ctx.drawImage(lueur, (l.x - cam.x0) * z - s, (l.y - cam.y0) * z - s, s * 2, s * 2);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    // les vitres brillent
    ctx.fillStyle = `rgba(255,214,120,${Math.min(1, n * 1.3)})`;
    for (const [x, y, w, h, r] of fenetresAllumees) { ctx.beginPath(); if (r) ctx.arc(x + w / 2, y + h / 2, w / 2 - 0.5, 0, 7); else ctx.rect(x + 0.5, y + 0.5, w - 1, h - 1); ctx.fill(); }
  }

  // --- météo ---
  function dessinerMeteo(z, t, dt, lj) {
    const p = G.meteo.pluie;
    if (p > 0.02) {
      ctx.fillStyle = `rgba(60,70,90,${p * 0.22})`; ctx.fillRect(0, 0, L, H);
      const hiver = indexSaison() === 3;
      const n = Math.floor(p * (hiver ? 220 : 380));
      while (gouttes.length < n) gouttes.push({ x: Math.random() * L, y: Math.random() * H, v: hasard(0.7, 1.3) });
      gouttes.length = Math.min(gouttes.length, n);
      const vitesse = Rendu.vitesse || 1;
      if (hiver) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        for (const g of gouttes) {
          g.y += dt * 60 * g.v; g.x += Math.sin(t * 2 + g.v * 10) * dt * 20 + G.meteo.vent * dt * 30;
          if (g.y > H) { g.y = -5; g.x = Math.random() * L; } if (g.x > L) g.x = 0;
          ctx.beginPath(); ctx.arc(g.x, g.y, 1.2 + g.v, 0, 7); ctx.fill();
        }
      } else {
        ctx.strokeStyle = 'rgba(200,215,240,0.45)'; ctx.lineWidth = 1;
        ctx.beginPath();
        for (const g of gouttes) {
          g.y += dt * 900 * g.v; g.x += dt * 160 * G.meteo.vent;
          if (g.y > H) { g.y = -20; g.x = Math.random() * L; if (Math.random() < 0.3) { const w = versMonde(g.x, Math.random() * H); ajouterParticules('ronds', w[0], w[1]); } }
          if (g.x > L) g.x = 0;
          ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - G.meteo.vent * 4, g.y - 12 * g.v);
        }
        ctx.stroke();
      }
    } else gouttes.length = 0;
  }

  function dessinerNuages(z, dt) {
    const vent = 0.25 + G.meteo.vent * 0.6;
    const aNuage = clamp((30 - z) / 20, 0, 0.85);
    const pluie = G.meteo.pluie;
    for (const c of nuages) {
      c.x += vent * dt * 0.6 * (Rendu.vitesse || 1) ** 0.3;
      if (c.x - c.r > M.W + 14) Object.assign(c, nouveauNuage(false));
      if (!visible(c.x, c.y, c.r * 2 + 4)) continue;
      // ombre portée sur le sol
      const sx = (c.x + 2.5 - cam.x0) * z, sy = (c.y + 3 - cam.y0) * z, r = c.r * z;
      ctx.globalAlpha = (0.12 + pluie * 0.12) * c.a;
      ctx.drawImage(ombreDouce, sx - r * 1.4, sy - r * 0.8, r * 2.8, r * 1.6);
    }
    if (aNuage > 0.01) {
      for (const c of nuages) {
        if (!visible(c.x, c.y, c.r * 2 + 4)) continue;
        const sx = (c.x - cam.x0) * z, sy = (c.y - cam.y0) * z, r = c.r * z;
        ctx.globalAlpha = aNuage * c.a;
        dessinerNuage(sx, sy, r, c.forme, pluie);
      }
    }
    ctx.globalAlpha = 1;
  }
  const cacheNuages = new Map();
  function dessinerNuage(sx, sy, r, forme, pluie) {
    const cle = forme % 6 + (pluie > 0.4 ? 10 : 0);
    let c = cacheNuages.get(cle);
    if (!c) {
      c = document.createElement('canvas'); c.width = 256; c.height = 140;
      const x = c.getContext('2d');
      const rr = creerAlea(forme % 6 + 3);
      for (let i = 0; i < 9; i++) {
        const px = 50 + rr() * 156, py = 60 + rr() * 30, pr = 26 + rr() * 26;
        const g = x.createRadialGradient(px, py - pr * 0.3, 2, px, py, pr);
        const base = pluie > 0.4 ? [190, 196, 210] : [255, 255, 255];
        g.addColorStop(0, `rgba(${base.join(',')},0.95)`); g.addColorStop(0.7, `rgba(${base.map(v => v - 25).join(',')},0.6)`); g.addColorStop(1, `rgba(${base.map(v => v - 40).join(',')},0)`);
        x.fillStyle = g; x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill();
      }
      cacheNuages.set(cle, c);
    }
    ctx.drawImage(c, sx - r * 1.8, sy - r, r * 3.6, r * 2);
  }

  function dessinerEclairs(z, dt) {
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,250,${flash * 0.6})`; ctx.fillRect(0, 0, L, H); flash = Math.max(0, flash - dt * 3); }
    for (let i = eclairs.length - 1; i >= 0; i--) {
      const e = eclairs[i];
      e.t -= dt;
      if (e.t <= 0) { eclairs.splice(i, 1); continue; }
      if (!e.pts) { e.pts = []; let x = e.x + hasard(-3, 3), y = e.y - 14; while (y < e.y) { e.pts.push([x, y]); y += hasard(0.6, 1.6); x += hasard(-0.7, 0.7); } e.pts.push([e.x, e.y]); }
      ctx.strokeStyle = `rgba(255,255,230,${e.t * 2})`; ctx.lineWidth = 3; ctx.shadowColor = '#bfe0ff'; ctx.shadowBlur = 12;
      ctx.beginPath(); e.pts.forEach((p, j) => { const [sx, sy] = versEcran(p[0], p[1]); j ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }); ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  // --- bulles, noms, sélection, pinceau ---
  function dessinerInterfaceMonde(liste, z, t) {
    const k = z / SPR.S;
    // noms des villages
    if (z < 70) {
      for (const v of G.vils.values()) {
        if (!visible(v.x, v.y, 4)) continue;
        const r = G.roys.get(v.roy);
        const [sx, sy] = versEcran(v.x, v.y - (v.niveau >= 2 ? 3.2 : 1.9));
        const taille = clamp(z * 0.3, 11, 15);
        ctx.font = `600 ${taille}px Georgia, serif`;
        const txt = v.nom;
        const w = ctx.measureText(txt).width + 34;
        const a = clamp((70 - z) / 20, 0, 1);
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(28,22,16,0.72)'; SPR.rectArrondi(ctx, sx - w / 2, sy - taille, w, taille * 1.7, taille * 0.85); ctx.fill();
        if (r) { ctx.fillStyle = r.couleur; ctx.beginPath(); ctx.arc(sx - w / 2 + taille * 0.85, sy - taille * 0.15, taille * 0.42, 0, 7); ctx.fill(); ctx.strokeStyle = r.couleur2; ctx.lineWidth = 1.5; ctx.stroke(); }
        ctx.fillStyle = '#f6ecd6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, sx + 8, sy - taille * 0.15);
        ctx.font = `${taille * 0.72}px system-ui, sans-serif`; ctx.fillStyle = 'rgba(246,236,214,0.8)';
        ctx.fillText(`${v.membres.size} hab.${v.nbCaptifs ? ` · ⛓️ ${v.nbCaptifs}` : ''}`, sx + 8, sy + taille * 0.62);
        const sz = r && r.suzerain && r.capitale === v.id && G.roys.get(r.suzerain), jg = v.joug && r; // à qui ce village obéit-il ?
        if (sz || jg) { const tx = sz ? `soumis ${auR(sz)}` : `conquis par ${leR(r)}`; ctx.font = `600 ${taille * 0.7}px system-ui, sans-serif`; const lw = ctx.measureText(tx).width + 14, yy = sy + taille * 1.55; ctx.fillStyle = 'rgba(60,20,16,0.82)'; SPR.rectArrondi(ctx, sx - lw / 2, yy - taille * 0.6, lw, taille * 1.2, taille * 0.5); ctx.fill(); ctx.strokeStyle = (sz || r).couleur; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = '#ffd9cc'; ctx.fillText(tx, sx, yy + 0.5); }
        ctx.globalAlpha = 1;
      }
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const etiquettes = [];
    for (let q = liste.length - 1; q >= 0; q--) { // du plus proche au plus lointain : un nom caché par un autre ne s'affiche pas
      const e = liste[q];
      if (e.k !== 'h' && e.k !== 'a') continue;
      const u = e.o;
      const sx = (e.x - cam.x0) * z, sy = (e.y - cam.y0 - (u.race ? estrade(u) : 0)) * z;
      const hauteur = (u.race ? 44 * RACES[u.race].taille * (estEnfant(u) ? 0.75 : 1) : 26) * k;
      if (selection === u.id || survol === u.id) {
        ctx.strokeStyle = selection === u.id ? '#ffe27a' : 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(sx, sy, Math.max(8, 0.32 * z), Math.max(3, 0.12 * z), 0, 0, 7); ctx.stroke();
      }
      // la santé de ceux qui se battent, pour voir qui prend le dessus
      const duel = u.race && u.tache && u.tache.type === 'areneCombat' && Arenes.combatDeHab(u);
      if (z > 24 && (u.race ? (duel && duel.phase === 'lutte') || (!duel && u.touche > 0) || (u.tache && u.tache.type === 'combattre') : u.esp === 'zombie' && u.pv < u.pvMax && u.phase !== 'corps')) {
        const w = Math.max(16, 0.42 * z), f = duel ? clamp(Arenes.vieDe(u), 0, 1) : clamp(u.pv / u.pvMax, 0, 1), y = sy + Math.max(3, 0.08 * z);
        ctx.fillStyle = 'rgba(20,16,12,0.7)'; ctx.fillRect(sx - w / 2 - 1, y - 1, w + 2, 5); ctx.fillStyle = u.race ? (f > 0.5 ? '#8fd06a' : f > 0.25 ? '#e8c46a' : '#e56b5a') : '#a9b88a'; ctx.fillRect(sx - w / 2, y, w * f, 3);
      }
      if (!u.race) continue;
      const fav = G.favoris.has(u.id);
      const parle = Vie.parle(u.id);
      const montrerNom = !(parle && survol !== u.id) && !(estrade(u) && survol !== u.id && selection !== u.id) && ((u.captif && z > 34) || selection === u.id || survol === u.id || (fav && z > 22) || (opts.noms && z > 62));
      if (montrerNom) {
        const taille = clamp(z * 0.2, 10, 13);
        ctx.font = `600 ${taille}px system-ui, sans-serif`;
        const txt = (fav ? '★ ' : '') + (u.captif ? '⛓️ ' : '') + u.prenom;
        const w = ctx.measureText(txt).width + 8;
        const y = sy - hauteur - taille * 0.4;
        const force = selection === u.id || survol === u.id || fav;
        if (force || !etiquettes.some(q => Math.abs(q[0] - sx) < (q[2] + w) / 2 + 2 && Math.abs(q[1] - y) < taille * 1.5)) {
        etiquettes.push([sx, y, w]);
        ctx.fillStyle = 'rgba(20,16,12,0.6)'; SPR.rectArrondi(ctx, sx - w / 2, y - taille, w, taille * 1.35, 4); ctx.fill();
        ctx.fillStyle = fav ? '#ffe27a' : '#ffffff'; ctx.fillText(txt, sx, y);
        const rg = u.cbt && !estEnfant(u) ? Combat.rang(u) : 0; // les galons d'un combattant aguerri
        for (let q = 0; q < rg - 1; q++) { const gx = sx + (q - (rg - 2) / 2) * taille * 0.62, gy = y - taille * 1.22; ctx.fillStyle = '#f2c93a'; ctx.strokeStyle = 'rgba(30,20,10,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy - taille * 0.3); ctx.lineTo(gx + taille * 0.24, gy); ctx.lineTo(gx, gy + taille * 0.3); ctx.lineTo(gx - taille * 0.24, gy); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
      }
      if (opts.bulles && u.bulle && z > 18 && !parle) {
        const b = u.bulle;
        const f = Math.min(1, (b.d - b.t) * 6, b.t * 4);
        const taille = clamp(z * 0.3, 12, 22);
        const y = sy - hauteur - (montrerNom ? taille * 1.6 : taille * 0.5);
        ctx.globalAlpha = clamp(f, 0, 1);
        ctx.fillStyle = 'rgba(255,253,245,0.95)'; ctx.strokeStyle = 'rgba(40,30,20,0.6)'; ctx.lineWidth = 1.2;
        const bw = taille * 1.5, bh = taille * 1.35;
        SPR.rectArrondi(ctx, sx + taille * 0.2, y - bh, bw, bh, bh * 0.45); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx + taille * 0.45, y - 1); ctx.lineTo(sx + taille * 0.15, y + taille * 0.35); ctx.lineTo(sx + taille * 0.75, y - 1); ctx.fill();
        ctx.font = `${taille * 0.95}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000'; ctx.fillText(b.ic, sx + taille * 0.2 + bw / 2, y - bh / 2 + 1);
        ctx.textBaseline = 'alphabetic';
        ctx.globalAlpha = 1;
      }
    }
    dessinerMots(z);
    if (pinceau) {
      const [sx, sy] = versEcran(pinceau.x, pinceau.y);
      ctx.strokeStyle = pinceau.coul || 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.arc(sx, sy, Math.max(6, pinceau.r * z), 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  // Ce qu'il y a sous le curseur
  function trouverSous(sx, sy) {
    const [wx, wy] = versMonde(sx, sy);
    let best = null, bd = Infinity;
    const a = alphaInterp;
    // quelqu'un dans une maison ouverte
    for (const [id, p] of Vie.placesDedans) { const h = G.habs.get(id); if (h && Math.abs(wx - p.x) < 0.17 && wy < p.y + 0.06 && wy > p.y - Math.max(0.22, p.h)) return { type: 'hab', o: h }; }
    const tester = (u, rayon, hauteur) => {
      const x = lerp(u.px, u.x, a), y = lerp(u.py, u.y, a) - hauteur / 2;
      const d = dist2(x, y, wx, wy);
      if (d < rayon * rayon && d < bd) { bd = d; best = u; }
    };
    for (const h of G.habs.values()) if (!h.dedans && !h.dansBateau && !(h.porteParent && age(h) < 1.5)) tester(h, 0.42, 0.6);
    for (const an of G.anis.values()) tester(an, 0.38, 0.3);
    if (best) return { type: best.race ? 'hab' : 'ani', o: best };
    const i = caseDe(wx, wy);
    const batOuVillage = b => b.type === 'centre' && G.vils.has(b.vil) ? { type: 'vil', o: G.vils.get(b.vil) } : { type: 'bat', o: b };
    if (i >= 0) {
      const o = objetSur(i);
      if (o && G.bats.has(o.id)) return batOuVillage(o);
    }
    // bâtiment dont le dessin couvre le point (le toit dépasse vers le haut)
    for (const b of G.bats.values()) if (wx >= b.x && wx <= b.x + b.w && wy >= b.y - 1.2 && wy <= b.y + b.h) return batOuVillage(b);
    for (const v of G.vils.values()) if (dist2(v.x, v.y, wx, wy) < 2.2) return { type: 'vil', o: v };
    return null;
  }

  // Une photo d'un village, en plein jour, toujours cadrée pareil : c'est l'album où l'on voit passer les âges
  function photographier(v, txt, an) {
    const W_ = 560, H_ = 350, c = document.createElement('canvas'); c.width = W_; c.height = H_;
    const garde = { ctx, L, H, dpr, survol, selection, pinceau, alphaInterp, cam: Object.assign({}, cam) };
    try {
      ctx = c.getContext('2d', { alpha: false }); L = W_; H = H_; dpr = 1; survol = selection = 0; alphaInterp = 1;
      Vie.contexte(ctx); Ages.brancher(ctx);
      const z = H_ / 25; cam.z = z; cam.x = clamp(v.x, W_ / 2 / z - 3, M.W + 3 - W_ / 2 / z); cam.y = clamp(v.y, H_ / 2 / z - 3, M.H + 3 - H_ / 2 / z); cam.x0 = cam.x - W_ / 2 / z; cam.y0 = cam.y - H_ / 2 / z; cam.x1 = cam.x0 + W_ / z; cam.y1 = cam.y0 + H_ / z;
      ctx.fillStyle = '#1c4a86'; ctx.fillRect(0, 0, W_, H_); ctx.imageSmoothingEnabled = true;
      const t = G.temps; Terrain.dessiner(ctx, cam); Terrain.dessinerSaison(ctx, cam, poidsSaisons()); Ages.dessinerSol(z); dessinerChamps(z, t); dessinerSol(z, t);
      const l = collecter(z); dessinerOmbres(l, z); dessinerObjets(l, z, t); Ages.ballons(z, t);
      const al = v.album || (v.album = []), der = al[al.length - 1], fiche = { an, txt, img: c.toDataURL('image/jpeg', 0.72), pop: v.membres.size };
      if (der && der.an === an) { if (!/^L'an|^Les d/.test(der.txt) && der.txt !== txt) fiche.txt = der.txt + ', ' + txt[0].toLowerCase() + txt.slice(1); al[al.length - 1] = fiche; } else al.push(fiche); // une seule photo par an
      if (v.album.length > 12) { let k = 1, m = Infinity; for (let i = 1; i < v.album.length - 1; i++) { const e = v.album[i + 1].an - v.album[i - 1].an + (/^L'an/.test(v.album[i].txt) ? 0 : 6); if (e < m) { m = e; k = i; } } v.album.splice(k, 1); }
    } finally {
      ctx = garde.ctx; L = garde.L; H = garde.H; dpr = garde.dpr; survol = garde.survol; selection = garde.selection; pinceau = garde.pinceau; alphaInterp = garde.alphaInterp; Object.assign(cam, garde.cam);
      Vie.contexte(ctx); Ages.brancher(ctx);
    }
  }
  let tPhoto = 0;
  function majPhotos(dt) { // une à la fois, pour ne jamais saccader
    tPhoto -= dt; if (tPhoto > 0) return; tPhoto = 1;
    let p = photos.shift();
    if (!p) for (const v of G.vils.values()) { const l = v.album || [], d = l.length ? annee() - l[l.length - 1].an : 99; if (v.savoirs && (d >= 7 || d < 0) && v.membres.size > 2) { p = { v: v.id, txt: l.length ? `L'an ${annee()}` : 'Les débuts', an: annee() }; break; } }
    const v = p && G.vils.get(p.v); if (v) photographier(v, p.txt, p.an);
  }

  // après une erreur de dessin : on repart d'un pinceau propre (pile de save() vidée)
  function reparer() {
    if (!ctx) return;
    if (ctx.reset) ctx.reset();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.setLineDash([]); ctx.shadowBlur = 0;
  }

  return {
    init, nouveauMonde, image, reparer, cam, opts, versMonde, versEcran, trouverSous, ajouterParticules,
    set survol(v) { survol = v; }, set selection(v) { selection = v; }, set pinceau(p) { pinceau = p; },
    get choisi() { return selection || 0; }, get survole() { return survol || 0; }, get alpha() { return alphaInterp; }, survoleBat: 0, batChoisi: 0, regard: { x: 0, y: 0, t: 0 },
    visible, flammes, couleurRoyDe, majPhotos, photographier, oublierPhotos() { photos.length = 0; },
    get L() { return L; }, get H() { return H; }, vitesse: 1, lumiereDuJour
  };
})();
