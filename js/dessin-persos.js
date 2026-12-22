'use strict';
// ===== Ici-Bas · dessin des habitants et des animaux (en direct, pour les animer) =====

const Persos = (() => {
  const TRAIT = '#2a1e18';
  const CORPS = {
    humain: { larg: 7, haut: 16, jambe: 13, tete: 8.2 },
    sylvain: { larg: 6, haut: 17.5, jambe: 15, tete: 7.8 },
    nain: { larg: 9, haut: 14, jambe: 9, tete: 8.6 },
    orque: { larg: 8.5, haut: 17, jambe: 13, tete: 8.6 }
  };
  const GRIS = '#d8d6d0';

  function couleurCheveux(h, a) {
    const R = RACES[h.race];
    const v = clamp((a - R.vieux) / Math.max(1, (R.vie[0] - R.vieux)), 0, 1);
    return v > 0 ? melangeCoul(h.app.cheveux, GRIS, 0.35 + v * 0.65) : h.app.cheveux;
  }

  // Pose : angles des membres selon l'activité
  function pose(h, t) {
    const p = { jA: 0, jB: 0, bA: 0.25, bB: -0.15, y: 0, rot: 0, assis: false, couche: false, genou: false, outil: null, oA: 0, teteBas: 0, bouche: 0, deuxMains: false };
    const anim = h.anim;
    const ph = h.pasAnim;
    if (h.marche && !['danse', 'nage'].includes(anim)) {
      const s = Math.sin(ph);
      p.jA = s * 0.55; p.jB = -s * 0.55; p.bA = -s * 0.6 + 0.1; p.bB = s * 0.6; p.y = -Math.abs(Math.cos(ph)) * 1.4;
    } else p.y = Math.sin(t * 2 + h.id) * 0.35;
    const T = h.animT;
    const cycle = (per) => (T % per) / per;
    switch (anim) {
      case 'hache': case 'pioche': {
        const c = cycle(0.7);
        const a = c < 0.62 ? lerp(-0.7, -2.9, lisse(0, 1, c / 0.62)) : lerp(-2.9, -0.55, (c - 0.62) / 0.38);
        p.bA = a; p.bB = a + 0.2; p.outil = anim; p.oA = 0; p.deuxMains = true; p.rot = c < 0.62 ? -0.08 : 0.12; break;
      }
      case 'houe': { const c = cycle(0.8); const a = c < 0.55 ? lerp(-0.5, -2.4, c / 0.55) : lerp(-2.4, -0.35, (c - 0.55) / 0.45); p.bA = a; p.bB = a + 0.25; p.outil = 'houe'; p.deuxMains = true; p.rot = 0.12; break; }
      case 'faucille': { const c = cycle(0.6); p.bA = 0.4 + Math.sin(c * Math.PI * 2) * 0.7; p.bB = 0.2; p.outil = 'faucille'; p.rot = 0.25; p.genou = true; break; }
      case 'seme': { const c = cycle(0.9); p.bA = -0.6 + Math.sin(c * Math.PI * 2) * 0.9; p.bB = 0.3; p.rot = 0.05; break; }
      case 'cueille': { const c = cycle(0.8); p.bA = -1.5 + Math.sin(c * Math.PI * 2) * 0.35; p.bB = -1.1 + Math.cos(c * Math.PI * 2) * 0.3; p.rot = -0.05; break; }
      case 'marteau': { const c = cycle(0.5); p.bA = c < 0.6 ? lerp(-0.6, -2.5, c / 0.6) : lerp(-2.5, -0.5, (c - 0.6) / 0.4); p.bB = 0.6; p.outil = 'marteau'; p.rot = 0.06; break; }
      case 'peche': p.bA = -0.9; p.bB = -0.6; p.outil = 'canne'; p.deuxMains = true; p.assis = h.tache && h.tache.ponton ? false : true; break;
      case 'mange': { const c = cycle(1.1); p.bA = c < 0.5 ? -2.4 : -0.4; p.bB = 0.3; p.assis = true; p.bouche = c < 0.5 ? 1 : 0; break; }
      case 'parle': { p.bA = -0.4 + Math.sin(T * 5 + h.id) * 0.6; p.bB = 0.2 + Math.sin(T * 3.1) * 0.15; p.bouche = (Math.sin(T * 14 + h.id) > 0) ? 1 : 0; break; }
      case 'assis': p.assis = true; p.bA = 0.5; p.bB = 0.4; break;
      case 'dort': p.couche = true; break;
      case 'danse': { const c = Math.sin(T * 7 + h.id); p.y = -Math.abs(c) * 4; p.bA = -2.6 + c * 0.4; p.bB = -2.6 - c * 0.4; p.jA = c * 0.4; p.jB = -c * 0.4; break; }
      case 'joue': { const c = Math.sin(T * 6 + h.id); p.y = -Math.abs(c) * 3; p.bA = -2.4; p.bB = -2.2; break; }
      case 'prie': p.genou = true; p.bA = -1.2; p.bB = -1.1; p.teteBas = 0.25; break;
      case 'pleure': p.bA = -2.3; p.bB = 0.2; p.teteBas = 0.35; p.y = Math.sin(T * 8) * 0.4; break;
      case 'lie': p.bA = -0.85 + Math.sin(ph) * 0.04; p.bB = -0.78; p.teteBas = 0.26; p.rot = 0.04; break; // les mains liées devant soi
      case 'mort': { // un mort debout : bras tendus, tête de travers, une jambe qui traîne
        const s = Math.sin(ph * 0.8 + h.id); p.bA = -1.45 + Math.sin(T * 1.7 + h.id) * 0.13; p.bB = -1.22 + Math.cos(T * 1.3 + h.id) * 0.13; p.rot = 0.09 + Math.sin(T * 1.1 + h.id) * 0.05; p.teteBas = 0.16 + Math.sin(T * 0.8 + h.id * 2) * 0.16;
        if (h.marche) { p.jA = s * 0.42; p.jB = -0.15 - Math.max(0, s) * 0.2; p.y = -Math.abs(Math.cos(ph * 0.8)) * 0.9; } else { p.jA = 0.08; p.jB = -0.12; } break; }
      case 'mortfrappe': { const c = cycle(0.8); p.bA = c < 0.4 ? lerp(-1.4, -2.7, c / 0.4) : lerp(-2.7, -1.0, (c - 0.4) / 0.6); p.bB = c < 0.55 ? lerp(-1.2, -2.5, c / 0.55) : lerp(-2.5, -0.9, (c - 0.55) / 0.45); p.rot = c < 0.4 ? 0 : 0.2; p.teteBas = -0.1; p.bouche = 1; break; }
      case 'mortleve': p.genou = true; p.bA = -0.4 + Math.sin(T * 9) * 0.15; p.bB = 0.7; p.rot = 0.3; p.teteBas = 0.45; break;
      case 'combat': { const c = cycle(0.9); p.bA = c < 0.5 ? lerp(-0.6, -2.7, c / 0.5) : lerp(-2.7, -0.5, (c - 0.5) / 0.5); p.bB = -0.6; p.rot = c < 0.5 ? -0.06 : 0.1; break; }
      case 'arc': p.bA = -1.55; p.bB = -1.5; p.outil = 'arc'; p.oA = 0; break;
      case 'nage': p.nage = true; p.bA = -2 + Math.sin(T * 6) * 0.8; p.bB = -2 - Math.sin(T * 6) * 0.8; break;
      case 'idle': break;
      case 'tete': p.teteBas = 0.38; p.bA = -0.5; p.bB = -0.45; p.y = 0; break;
      case 'adore': { const c = Math.sin(T * 1.6 + h.id); p.genou = true; p.bA = -2.35 + c * 0.12; p.bB = -2.2 - c * 0.12; p.teteBas = -0.38; p.y = 0; break; }
      case 'ciel': p.teteBas = -0.42; p.bA = 0.3; p.bB = -0.2; break;
      case 'couche': p.couche = true; p.dos = true; p.bA = (T % 5) < 2.6 ? -1.7 + Math.sin(T * 2) * 0.12 : 0.6; p.bB = 0.5; break;
      case 'flute': p.bA = -1.95; p.bB = -1.75; p.outil = 'flute'; p.rot = Math.sin(T * 2.4) * 0.07; p.teteBas = 0.1; p.ferme = true; break;
      case 'tambour': { const c = Math.sin(T * 11); p.assis = true; p.bA = -0.95 + c * 0.4; p.bB = -0.95 - c * 0.4; p.outil = 'tambour'; break; }
      case 'pousse': p.bA = -1.4; p.bB = -1.3; p.rot = 0.2; p.jA = 0.35; p.jB = -0.4; break;
      case 'offre': p.genou = true; p.bA = -1.35 + Math.sin(T * 2) * 0.05; p.bB = 0.2; break;
    }
    if (anim === 'duel') duel(p, h, T);
    if (h.parole && h.parole.ton !== 'pense' && !p.couche) p.bouche = Math.sin(T * 17 + h.id) > (h.parole.t < 0.35 ? 2 : -0.1) ? 1 : 0;
    if (h.geste && !p.nage) gestes(p, h, T);
    return p;
  }

  // Le combat d'arène : la garde, puis chaque coup à son rythme
  function duel(p, h, T) {
    const c = h.tache && h.tache.coup, f = c ? clamp(c.t / c.d, 0, 1) : 0, s = Math.sin(f * Math.PI);
    if (!h.marche) { p.jA = 0.34; p.jB = -0.36; p.y = -Math.abs(Math.sin(T * 5 + h.id)) * 1.2; } p.bA = -1.25 + Math.sin(T * 4 + h.id) * 0.1; p.bB = -0.95; p.rot = 0.06;
    if (!c) return;
    switch (c.type) {
      case 'frappe': p.bA = f < 0.4 ? lerp(-1.25, -2.85, f / 0.4) : lerp(-2.85, -0.15, (f - 0.4) / 0.6); p.rot = f < 0.4 ? -0.1 : 0.2; p.dx = s * 5; break;
      case 'lourd': p.bA = f < 0.68 ? lerp(-1.25, -3.25, lisse(0, 1, f / 0.68)) : lerp(-3.25, 0.05, (f - 0.68) / 0.32); p.bB = p.bA + 0.25; p.rot = f < 0.68 ? -0.2 * f / 0.68 : 0.36; p.y = f < 0.68 ? -5 * f / 0.68 : 1.5; p.dx = f < 0.68 ? -3 : 7; p.bouche = 1; break;
      case 'charge': p.rot = 0.34; p.bA = -1.75; p.bB = -1.5; p.dx = 5; p.bouche = 1; break;
      case 'balayage': p.genou = true; p.y = 0; p.bA = lerp(-1.7, 0.9, lisse(0, 1, f)); p.bB = 0.5; p.rot = 0.22; break;
      case 'sable': p.bA = -1; p.bB = f < 0.5 ? lerp(0.3, -2, f * 2) : -1.7; p.rot = 0.2; break;
      case 'provoque': p.bA = -2.7 + Math.sin(T * 12) * 0.16; p.bB = -2.2; p.rot = -0.1; p.teteBas = -0.2; p.bouche = 1; break;
      case 'parade': p.bA = -2.05; p.bB = -1.75; p.rot = -0.16; p.dx = -s * 3; break;
      case 'esquive': p.rot = -0.42 * s; p.dx = -s * 9; p.y = -s * 5; break;
      case 'touche': p.rot = -0.34 * s; p.dx = -s * 6; p.teteBas = -0.24 * s; p.bA = -0.5; p.bB = 0.7; p.bouche = 1; break;
      case 'sol': p.couche = true; p.dos = true; p.bA = f > 0.7 && c.d < 9 ? -1.3 : 0.7; p.bB = 0.6; p.y = 0; break;
      case 'releve': p.genou = true; p.rot = 0.3; p.bA = -0.3; p.y = 0; break;
      case 'triomphe': p.bA = -2.95 + Math.sin(T * 8) * 0.12; p.bB = -2.7; p.y = -Math.abs(Math.sin(T * 6)) * 3.4; p.teteBas = -0.3; p.bouche = 1; break;
    }
  }

  // Un geste passager par-dessus la pose : saluer, rire, hausser les épaules, étreindre…
  function gestes(p, h, T) {
    const g = h.geste, f = clamp(Math.min(g.t * 5, (g.d - g.t) * 5), 0, 1); // on entre et on sort en douceur
    const vers = (champ, v) => { p[champ] = lerp(p[champ], v, f); };
    if (p.couche && g.type !== 'etire') return;
    switch (g.type) {
      case 'coucou': vers('bA', -2.75 + Math.sin(T * 13) * 0.38); p.outil = null; p.mainLibre = true; break;
      case 'rire': p.y -= Math.abs(Math.sin(T * 11)) * 1.8 * f; vers('rot', Math.sin(T * 11) * 0.05 - 0.1); vers('teteBas', -0.25); p.rit = true; vers('bA', 0.9); break;
      case 'oui': p.teteBas += (Math.sin(T * 11) * 0.2 + 0.1) * f; break;
      case 'non': p.tourne = Math.sin(T * 11) * 2.2 * f; break;
      case 'tete': vers('teteBas', 0.42); break;
      case 'applaudit': { const c = Math.sin(T * 17) * 0.28; vers('bA', -1.55 + c); vers('bB', -1.55 - c); p.mainLibre = true; break; }
      case 'saute': p.y -= Math.abs(Math.sin(T * 8)) * 7 * f; vers('bA', -2.7); vers('bB', -2.6); p.mainLibre = true; break;
      case 'courbette': vers('rot', 0.55); vers('teteBas', 0.3); vers('bA', 0.9); vers('bB', 0.6); break;
      case 'hausse': vers('bA', -1.15); vers('bB', 1.05); p.y -= 1.2 * f; vers('teteBas', 0.12); p.mainLibre = true; break;
      case 'pointe': vers('bA', -1.62 + Math.sin(T * 6) * 0.05); p.mainLibre = true; break;
      case 'ciel': vers('teteBas', -0.42); vers('bA', -2.5); p.mainLibre = true; break;
      case 'calin': vers('bA', -1.5); vers('bB', -1.4); vers('rot', 0.1); p.dx = 5 * f; p.mainLibre = true; p.ferme = f > 0.8; break;
      case 'baiser': vers('rot', 0.16); p.dx = 5.5 * f; vers('bA', -1.2); p.mainLibre = true; p.ferme = f > 0.8; break;
      case 'offre': vers('bA', -1.5); p.mainLibre = true; p.cadeau = true; break;
      case 'bras': vers('bA', -0.95); vers('bB', -0.85); vers('teteBas', -0.1); p.croise = f; p.mainLibre = true; break;
      case 'poing': vers('bA', -2.35 + Math.sin(T * 18) * 0.3); vers('rot', 0.08); p.mainLibre = true; break;
      case 'peur': vers('bA', -2.1); vers('bB', -2); p.dx = Math.sin(T * 34) * 0.8; p.mainLibre = true; break;
      case 'bras_haut': vers('bA', -2.85); vers('bB', -2.75); p.leve = f; p.mainLibre = true; break;
      case 'lance': vers('bA', g.t / g.d < 0.5 ? -3.2 : -0.9); p.mainLibre = true; break;
      case 'caresse': vers('rot', 0.42); vers('bA', -0.75 + Math.sin(T * 7) * 0.2); p.mainLibre = true; break;
      case 'brandit': vers('bA', -2.75 + Math.sin(T * 9) * 0.12); p.y -= Math.abs(Math.sin(T * 5)) * 2 * f; break;
      case 'etire': vers('bA', -2.95); vers('bB', -2.85); vers('rot', -0.1); p.y -= 1.5 * f; p.ferme = true; p.bouche = f > 0.7 ? 1 : 0; p.mainLibre = true; break;
    }
  }

  // Ce que dit le visage : l'émotion du moment, sinon l'humeur
  function expression(h, p) {
    if (h.zombie) return 'mort';
    if (h.anim === 'pleure') return 'tristesse';
    if (p.rit) return 'rire';
    if (h.emo) return h.emo.type;
    if (h.tache && h.tache.type === 'fuir') return 'peur';
    if (h.anim === 'combat') return 'colere';
    if (h.anim === 'duel' && !(h.tache && h.tache.coup && h.tache.coup.type === 'triomphe')) return h.tache && h.tache.coup && ['touche', 'sol'].includes(h.tache.coup.type) ? 'mal' : 'colere';
    if (h.deuil > 0) return 'tristesse';
    if (h.malade > 0) return 'mal';
    if (h.humeur < 30) return 'tristesse';
    if (h.humeur > 68) return 'joie';
    return h.humeur > 50 ? 'calme' : 'neutre';
  }
  // vers quoi les yeux se tournent : quelqu'un, ou toi (le curseur)
  function regardDe(h) {
    const r = typeof Rendu !== 'undefined' && Rendu.regard;
    let x, y;
    if (h.tache && h.tache.ami && (h.tache.type === 'discussion' || h.tache.type === 'offrir')) { const u = G.habs.get(h.tache.ami); if (u) { x = u.x; y = u.y; } }
    else if (r && r.t > 0 && dist2(r.x, r.y, h.x, h.y - 0.4) < 7) { x = r.x; y = r.y + 0.4; }
    if (x === undefined) return null;
    const dx = (x - h.x) * h.dir, dy = y - h.y, d = Math.hypot(dx, dy) || 1;
    return [clamp(dx / d, -1, 1), clamp(dy / d, -1, 1), dx < -0.3];
  }

  function outilDeMetier(h) {
    if (h.captif) return null;
    if (h.metier === 'soldat' && h.eq && h.eq.arme) return h.eq.arme.t;
    switch (h.metier) {
      case 'bucheron': return 'hache';
      case 'mineur': return 'pioche';
      case 'fermier': return 'houe';
      case 'pecheur': return 'canne';
      case 'chasseur': return 'arc';
      case 'batisseur': case 'forgeron': return 'marteau';
      case 'soldat': return h.race === 'sylvain' ? 'arc' : h.race === 'nain' ? 'hacheGuerre' : h.race === 'orque' ? 'couperet' : 'epee';
    }
    return null;
  }

  let metal = null; // couleur du fer de l'outil, selon ce que la forge a donné
  function dessinerOutil(ctx, outil, coulRoy, piece) {
    ctx.lineCap = 'round';
    if (piece && piece.t === outil && Ages.arme(ctx, piece)) return;
    switch (outil) {
      case 'hache': case 'hacheGuerre':
        ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -13); ctx.stroke();
        ctx.fillStyle = metal || '#b8bcc4'; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(6, -15); ctx.quadraticCurveTo(8, -10, 6, -6); ctx.lineTo(0, -9); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TRAIT; ctx.lineWidth = 1; ctx.stroke();
        if (outil === 'hacheGuerre') { ctx.fillStyle = '#b8bcc4'; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(-5, -15); ctx.quadraticCurveTo(-7, -10, -5, -6); ctx.lineTo(0, -9); ctx.fill(); ctx.stroke(); }
        break;
      case 'pioche':
        ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -13); ctx.stroke();
        ctx.strokeStyle = metal || '#8a8e96'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-7, -9); ctx.quadraticCurveTo(0, -16, 7, -9); ctx.stroke(); break;
      case 'houe':
        ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -18); ctx.stroke();
        ctx.strokeStyle = metal || '#8a8e96'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(5, -15); ctx.stroke(); break;
      case 'faucille':
        ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -4); ctx.stroke();
        ctx.strokeStyle = metal || '#c8ccd4'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(3, -6, 5, Math.PI, Math.PI * 2.2); ctx.stroke(); break;
      case 'marteau':
        ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -9); ctx.stroke();
        ctx.fillStyle = metal || '#7a7e86'; ctx.fillRect(-3.5, -12, 7, 4); ctx.strokeStyle = TRAIT; ctx.lineWidth = 0.8; ctx.strokeRect(-3.5, -12, 7, 4); break;
      case 'canne':
        ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(0, -26); ctx.stroke(); break;
      case 'arc':
        ctx.strokeStyle = '#7a4a24'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-2, -4, 11, -1.2, 1.2); ctx.stroke();
        ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-2 + Math.cos(-1.2) * 11, -4 + Math.sin(-1.2) * 11); ctx.lineTo(-6, -4); ctx.lineTo(-2 + Math.cos(1.2) * 11, -4 + Math.sin(1.2) * 11); ctx.stroke(); break;
      case 'epee':
        ctx.strokeStyle = '#d8dce4'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -17); ctx.stroke();
        ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3, -2); ctx.lineTo(3, -2); ctx.stroke(); break;
      case 'couperet':
        ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -8); ctx.stroke();
        ctx.fillStyle = '#9a9ea6'; ctx.beginPath(); ctx.moveTo(-1, -8); ctx.lineTo(7, -10); ctx.lineTo(8, -19); ctx.lineTo(-1, -17); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TRAIT; ctx.lineWidth = 1; ctx.stroke(); break;
      case 'flute':
        ctx.strokeStyle = TRAIT; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(10, 3); ctx.stroke();
        ctx.strokeStyle = '#d8b070'; ctx.lineWidth = 2; ctx.stroke(); break;
      case 'tambour':
        ctx.fillStyle = '#a8442e'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.3; SPR.rectArrondi(ctx, -2, 2, 13, 10, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f2e6cc'; ctx.beginPath(); ctx.ellipse(4.5, 2, 6.5, 2.4, 0, 0, 7); ctx.fill(); ctx.stroke(); break;
      case 'feuille':
        ctx.strokeStyle = '#4a7a34'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -15); ctx.stroke();
        ctx.fillStyle = '#6aa84a'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-17, -12); ctx.quadraticCurveTo(-8, -26, 6, -22); ctx.quadraticCurveTo(15, -19, 16, -11); ctx.quadraticCurveTo(2, -16, -17, -12); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-13, -13.5); ctx.quadraticCurveTo(0, -20, 13, -13); ctx.stroke(); break;
      case 'fleur': fleur(ctx, 0, -7, '#e86a9a', 1); break;
      case 'baton':
        ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 14); ctx.stroke(); break;
      case 'torche':
        ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -10); ctx.stroke();
        ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.ellipse(0, -13, 2.6, 4 + Math.sin(G.temps * 20) * 0.6, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff0a0'; ctx.beginPath(); ctx.ellipse(0, -12, 1.2, 2, 0, 0, 7); ctx.fill(); break;
    }
  }

  function fleur(ctx, x, y, coul, e = 1) {
    ctx.strokeStyle = '#4a7a34'; ctx.lineWidth = 1.2 * e; ctx.beginPath(); ctx.moveTo(x, y + 7 * e); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = coul; for (let i = 0; i < 5; i++) { const a = i * 1.2566; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 2 * e, y + Math.sin(a) * 2 * e, 1.6 * e, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#f7d84a'; ctx.beginPath(); ctx.arc(x, y, 1.3 * e, 0, 7); ctx.fill();
  }

  function bras(ctx, x, y, ang, long, coulManche, peau, epais) {
    const ex = x + Math.sin(-ang) * -long * -1, ey = y + Math.cos(ang) * long;
    // angle 0 = bras le long du corps, négatif = vers l'avant et le haut
    const dx = -Math.sin(ang) * -1, dy = Math.cos(ang);
    const hx = x + Math.sin(-ang) * long, hy = y + dy * long;
    ctx.strokeStyle = TRAIT; ctx.lineWidth = epais + 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = coulManche; ctx.lineWidth = epais; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (hx - x) * 0.7, y + (hy - y) * 0.7); ctx.stroke();
    ctx.strokeStyle = peau; ctx.beginPath(); ctx.moveTo(x + (hx - x) * 0.7, y + (hy - y) * 0.7); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = peau; ctx.beginPath(); ctx.arc(hx, hy, epais * 0.62, 0, 7); ctx.fill();
    return [hx, hy];
  }
  function jambe(ctx, x, y, ang, long, coul, chaussure, epais) {
    const fx = x + Math.sin(ang) * long, fy = y + Math.cos(ang) * long;
    ctx.strokeStyle = TRAIT; ctx.lineWidth = epais + 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.strokeStyle = coul; ctx.lineWidth = epais; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = chaussure; ctx.beginPath(); ctx.ellipse(fx + 1.4, fy, 3.2, 1.9, 0, 0, 7); ctx.fill();
  }

  // Dessine un habitant ; (sx, sy) = pieds à l'écran ; k = pixels par unité (64 unités = une case)
  function habitant(ctx, h, sx, sy, k, t, o = {}) {
    const a = age(h);
    const R = RACES[h.race];
    const C = CORPS[h.race];
    const enfant = a < R.adulte;
    const croissance = enfant ? clamp(0.5 + 0.5 * a / R.adulte, 0.5, 1) : 1;
    const ech = croissance * R.taille;
    const hauteurEcran = 42 * ech * k;
    const coulRoy = o.couleur || '#cccccc';
    if (hauteurEcran < 13) {
      // vu de loin : un petit bonhomme simple mais lisible (habit, tête, cheveux)
      const H_ = hauteurEcran, l = Math.max(2.2, H_ * 0.36), r = Math.max(1.4, H_ * 0.19);
      const bob = h.marche ? Math.abs(Math.sin(h.pasAnim)) * H_ * 0.06 : 0;
      ctx.fillStyle = 'rgba(20,20,10,0.25)'; ctx.beginPath(); ctx.ellipse(sx, sy, l * 0.9, l * 0.32, 0, 0, 7); ctx.fill();
      const yb = sy - bob;
      ctx.fillStyle = TRAIT; ctx.fillRect(sx - l / 2 - 0.7, yb - H_ * 0.66 - 0.7, l + 1.4, H_ * 0.66 + 0.7);
      ctx.fillStyle = h.app.bas; ctx.fillRect(sx - l / 2, yb - H_ * 0.2, l, H_ * 0.2);
      ctx.fillStyle = h.app.habit; ctx.fillRect(sx - l / 2, yb - H_ * 0.66, l, H_ * 0.47);
      ctx.fillStyle = coulRoy; ctx.fillRect(sx - l / 2, yb - H_ * 0.24, l, Math.max(1, H_ * 0.06));
      const ty = yb - H_ * 0.66 - r * 0.7;
      ctx.fillStyle = TRAIT; ctx.beginPath(); ctx.arc(sx, ty, r + 0.7, 0, 7); ctx.fill();
      ctx.fillStyle = h.app.peau; ctx.beginPath(); ctx.arc(sx, ty, r, 0, 7); ctx.fill();
      ctx.fillStyle = h.app.coiffure === 'chauve' ? h.app.peau : h.app.cheveux; ctx.beginPath(); ctx.arc(sx, ty, r, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      if (o.couronne) { ctx.fillStyle = '#f2c93a'; ctx.fillRect(sx - r * 0.8, ty - r * 1.6, r * 1.6, r * 0.7); }
      return;
    }
    const p = pose(h, t);
    const dir = h.geste && h.geste.vers ? (h.geste.vers > 0 ? 1 : -1) : h.dir;
    const vieux = a >= R.vieux;
    const teteEch = enfant ? 1 + (1 - croissance) * 0.75 : 1;
    ctx.save();
    ctx.translate(sx, sy);
    // ombre
    if (!p.nage) { ctx.fillStyle = 'rgba(20,20,10,0.26)'; ctx.beginPath(); ctx.ellipse(0, 0, 10 * ech * k, 3.4 * ech * k, 0, 0, 7); ctx.fill(); }
    ctx.scale(k * ech * dir, k * ech);
    if (p.dx) ctx.translate(p.dx, 0);
    if (p.couche) { ctx.rotate(-Math.PI / 2 * 0.98); ctx.translate(5, 10); }
    if (p.nage) {
      // dans l'eau : la tête et les bras
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2;
      const r = 9 + Math.sin(t * 4) * 1.5; ctx.beginPath(); ctx.ellipse(0, -2, r, r * 0.35, 0, 0, 7); ctx.stroke();
      ctx.translate(0, 22);
    }
    const larg = C.larg, haut = C.haut, lj = C.jambe;
    const hanche = -lj + (p.assis ? 6 : p.genou ? 5 : 0);
    const epaule = hanche - haut + 3;
    ctx.translate(0, p.y);
    ctx.rotate(p.rot + (vieux && !p.couche ? 0.08 : 0));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const habit = h.captif ? '#a08a66' : h.app.habit; // la tunique de toile des prisonniers
    const peau = h.app.peau;
    const cheveux = couleurCheveux(h, a);
    const habitS = assombrir(habit, 0.25);
    const chaussure = '#3a2a1e';
    const bas = h.metier === 'pretre' ? habit : h.app.bas;
    // cheveux longs derrière
    const tY = epaule - C.tete * teteEch + 1;
    if (!p.nage && (h.app.coiffure === 'long' || h.app.coiffure === 'tresses')) {
      ctx.fillStyle = cheveux; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-3, tY + 6, 6 * teteEch, 10, 0.2, 0, 7); ctx.fill(); ctx.stroke();
    }
    // queue de cheval
    if (!p.nage && h.app.coiffure === 'queue') {
      const sw = Math.sin(t * 6 + h.id) * (h.marche ? 0.4 : 0.1);
      ctx.save(); ctx.translate(-C.tete * teteEch * 0.8, tY - 2); ctx.rotate(0.5 + sw);
      ctx.fillStyle = cheveux; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 6, 2.6, 7, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // bébé dans le dos
    if (o.bebe && !p.leve) {
      ctx.fillStyle = '#efe4cc'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-larg - 2, epaule + 6, 4.5, 6, 0.2, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = o.bebe; ctx.beginPath(); ctx.arc(-larg - 2, epaule - 1, 3.4, 0, 7); ctx.fill(); ctx.stroke();
    }
    // bras arrière + jambe arrière
    const epa = p.nage ? 0 : 3.4;
    if (!p.nage) {
      if (p.assis) {
        ctx.strokeStyle = TRAIT; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(-1, hanche); ctx.lineTo(7, hanche); ctx.lineTo(7, 0); ctx.stroke();
        ctx.strokeStyle = bas; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(-1, hanche); ctx.lineTo(7, hanche); ctx.lineTo(7, 0); ctx.stroke();
      } else if (p.genou) {
        ctx.strokeStyle = TRAIT; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(-1, hanche); ctx.lineTo(-3, -1); ctx.lineTo(-10, 0); ctx.stroke();
        ctx.strokeStyle = bas; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(-1, hanche); ctx.lineTo(-3, -1); ctx.lineTo(-10, 0); ctx.stroke();
      } else jambe(ctx, -1.5, hanche, p.jB, lj, assombrir(bas, 0.15), chaussure, 4.4);
    }
    bras(ctx, -1, epaule + 1.5, p.bB, haut * 0.72, habitS, assombrir(peau, 0.1), epa);
    // bouclier au dos (soldats)
    const outilMetier = outilDeMetier(h);
    if (h.metier === 'soldat' && ['epee', 'hacheGuerre', 'lance', 'couperet'].includes(outilMetier) && !p.couche) {
      ctx.fillStyle = coulRoy; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(-larg + 1, epaule + 7, 6.5, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d8c070'; ctx.beginPath(); ctx.arc(-larg + 1, epaule + 7, 1.8, 0, 7); ctx.fill();
    }
    // corps
    if (!p.nage) {
      if (!p.assis && !p.genou) jambe(ctx, 1.5, hanche, p.jA, lj, bas, chaussure, 4.4);
      else if (p.genou) { ctx.strokeStyle = TRAIT; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(1, hanche); ctx.lineTo(6, hanche + 1); ctx.lineTo(6, 0); ctx.stroke(); ctx.strokeStyle = bas; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(1, hanche); ctx.lineTo(6, hanche + 1); ctx.lineTo(6, 0); ctx.stroke(); }
    }
    const robe = (h.sexe === 'f' && h.race !== 'nain' && h.race !== 'orque' && !p.assis && h.metier !== 'soldat') || h.metier === 'pretre';
    ctx.beginPath();
    if (robe) { ctx.moveTo(-larg + 1, epaule); ctx.lineTo(larg - 1, epaule); ctx.lineTo(larg + 2, hanche + 5); ctx.lineTo(-larg - 2, hanche + 5); ctx.closePath(); }
    else SPR.rectArrondi(ctx, -larg, epaule - 1, larg * 2, hanche - epaule + 3, 3.5);
    ctx.fillStyle = habit; ctx.fill(); ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.6; ctx.stroke();
    if (h.zombie) { // habits en lambeaux
      ctx.fillStyle = peau; ctx.beginPath(); ctx.moveTo(-larg + 2, hanche + 1); ctx.lineTo(-larg + 4.5, hanche - 5); ctx.lineTo(-larg + 6.5, hanche + 1); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(larg - 6, epaule + 2); ctx.lineTo(larg - 2, epaule + 5); ctx.lineTo(larg - 5, epaule + 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(70,45,30,0.5)'; ctx.beginPath(); ctx.ellipse(1, epaule + 6, 2.6, 3.4, 0.4, 0, 7); ctx.fill();
    }
    // ombre du côté
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(-larg + 0.5, epaule, 3, hanche - epaule + (robe ? 4 : 1));
    // ceinture aux couleurs du royaume
    ctx.fillStyle = coulRoy; ctx.fillRect(-larg + 0.6, hanche - 3, larg * 2 - 1.2, 2.6);
    const manie = h.ame ? h.ame.manie : '';
    const echarpe = (manie === 'echarpe' || (o.froid && h.id % 5 < 3)) && !p.nage;
    if (echarpe) {
      const ce = ['#c0392b', '#e0a526', '#2f7a9e', '#7a4fa8', '#4f8a4a', '#d0603a'][h.id % 6], fl = Math.sin(t * 5 + h.id) * (h.marche ? 3 : 1);
      ctx.fillStyle = ce; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-larg + 1, epaule + 1); ctx.quadraticCurveTo(-larg - 7, epaule + 4 + fl, -larg - 8, epaule + 11 + fl); ctx.lineTo(-larg - 4, epaule + 11 + fl); ctx.quadraticCurveTo(-larg - 2, epaule + 6, -larg + 4, epaule + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      SPR.rectArrondi(ctx, -larg + 0.5, epaule - 2.5, larg * 2 - 1, 5.5, 2.5); ctx.fill(); ctx.stroke();
    }
    if (h.metier === 'forgeron') { ctx.fillStyle = '#5a3a24'; ctx.fillRect(-2, epaule + 3, larg + 1, hanche - epaule); }
    const ra = Equipement.rangDe(h, 'armure');
    if (h.metier === 'soldat' && ra) Ages.armure(ctx, ra, h.race, larg, epaule, hanche);
    // porter quelque chose
    if (h.porte && !p.couche) dessinerCharge(ctx, h.porte.res, larg, epaule, hanche, t);
    // tête
    ctx.save();
    ctx.translate(0.5, epaule - 1);
    ctx.rotate(p.teteBas);
    ctx.scale(teteEch, teteEch);
    const rT = C.tete;
    const ty = -rT + 1;
    // oreilles pointues
    if (h.race === 'sylvain') { ctx.fillStyle = peau; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-3, ty - 1); ctx.lineTo(-9, ty - 9); ctx.lineTo(-1, ty - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (h.race === 'orque') { ctx.fillStyle = peau; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-4, ty); ctx.lineTo(-11, ty - 4); ctx.lineTo(-3, ty + 3); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, ty, rT, 0, Math.PI * 2);
    ctx.fillStyle = peau; ctx.fill(); ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.arc(0, ty, rT, Math.PI * 0.55, Math.PI * 1.45); ctx.fill();
    // visage : les yeux suivent quelqu'un, les sourcils et la bouche disent l'émotion
    const exp = expression(h, p);
    const pres = k * ech > 0.5;
    const reg = pres ? regardDe(h) : null;
    ctx.save();
    if (p.tourne) ctx.translate(p.tourne, 0);
    if (reg && reg[2]) ctx.translate(-2.4, 0); // on tourne un peu la tête
    const cligne = ((t * 0.9 + h.id * 0.37) % 4.3) < 0.13 || (p.couche && !p.dos) || p.ferme;
    if (h.oeil && h.oeil > G.temps) { ctx.fillStyle = 'rgba(90,50,120,0.6)'; ctx.beginPath(); ctx.ellipse(2.6, ty - 0.4, 2.9, 2.6, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = h.app.yeux;
    if (exp === 'mort') { // deux yeux pâles, sans regard
      if (p.couche) { ctx.strokeStyle = '#2a2a20'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(1.6, ty - 0.5); ctx.lineTo(3.6, ty - 0.5); ctx.moveTo(5.4, ty - 0.5); ctx.lineTo(7.2, ty - 0.5); ctx.stroke(); }
      else {
        ctx.fillStyle = 'rgba(38,42,30,0.55)'; ctx.beginPath(); ctx.ellipse(2.5, ty - 0.6, 2.5, 2.6, 0, 0, 7); ctx.ellipse(6.4, ty - 0.6, 2.1, 2.5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#f4f3c4'; ctx.beginPath(); ctx.ellipse(2.5, ty - 0.7, 1.5, 1.7, 0, 0, 7); ctx.ellipse(6.4, ty - 0.7, 1.25, 1.5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#6a7a3a'; ctx.beginPath(); ctx.arc(2.7, ty - 0.6, 0.45, 0, 7); ctx.arc(6.4, ty - 0.9, 0.42, 0, 7); ctx.fill();
      }
    } else if (exp === 'rire' || (exp === 'joie' && h.emo && !cligne && (t + h.id) % 3 < 1.6)) { // yeux qui rient
      ctx.strokeStyle = '#2a1f1a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(2.6, ty, 1.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(6.3, ty, 1.4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else if (pres && !cligne) {
      const gx = reg ? reg[0] * 0.7 : 0.25, gy = reg ? reg[1] * 0.8 : p.teteBas < -0.2 ? -0.5 : 0;
      const gr = exp === 'surprise' || exp === 'peur' || exp === 'emerveille' ? 1.28 : exp === 'colere' || exp === 'mal' ? 0.82 : 1;
      ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.ellipse(2.5, ty - 0.8, 1.75 * gr, 2.05 * gr, 0, 0, 7); ctx.ellipse(6.35, ty - 0.8, 1.55 * gr, 2 * gr, 0, 0, 7); ctx.fill();
      ctx.fillStyle = h.app.yeux; const rp = exp === 'peur' ? 0.75 : exp === 'amour' || exp === 'emerveille' ? 1.3 : 1.08;
      ctx.beginPath(); ctx.ellipse(2.6 + gx, ty - 0.7 + gy, rp, rp * 1.25, 0, 0, 7); ctx.ellipse(6.35 + gx, ty - 0.7 + gy, rp * 0.95, rp * 1.2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(2.95 + gx, ty - 1.3 + gy, 0.42, 0, 7); ctx.arc(6.65 + gx, ty - 1.3 + gy, 0.38, 0, 7); ctx.fill();
    } else if (cligne) { ctx.strokeStyle = '#2a1f1a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(1.6, ty - 0.5); ctx.lineTo(3.6, ty - 0.5); ctx.moveTo(5.4, ty - 0.5); ctx.lineTo(7.2, ty - 0.5); ctx.stroke(); }
    else { ctx.beginPath(); ctx.ellipse(2.6, ty - 0.8, 1.05, 1.45, 0, 0, 7); ctx.ellipse(6.3, ty - 0.8, 0.95, 1.4, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(2.9, ty - 1.3, 0.4, 0, 7); ctx.arc(6.5, ty - 1.3, 0.35, 0, 7); ctx.fill(); }
    if (pres) { // sourcils
      const s = { colere: [0.9, -1.1], tristesse: [-0.9, 0.7], peur: [-0.8, -0.9], surprise: [0, -1.5], emerveille: [-0.2, -1.2], honte: [-0.6, 0.3], fierte: [0.2, -0.8], mal: [-0.7, 0.5], joie: [0, -0.7], rire: [0, -0.8], amour: [-0.3, -0.5] }[exp] || [0, 0];
      ctx.strokeStyle = h.app.coiffure === 'chauve' ? '#3a2a1e' : assombrir(cheveux, 0.25); ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(0.9, ty - 3.9 + s[1] - s[0] * 0.8); ctx.lineTo(3.9, ty - 3.9 + s[1] + s[0] * 0.8); ctx.moveTo(5.3, ty - 3.9 + s[1] + s[0] * 0.8); ctx.lineTo(7.7, ty - 3.8 + s[1] - s[0] * 0.8); ctx.stroke();
    }
    if (exp === 'amour' || exp === 'honte') { ctx.fillStyle = 'rgba(240,80,90,0.45)'; ctx.beginPath(); ctx.ellipse(1.2, ty + 2.4, 2, 1.3, 0, 0, 7); ctx.ellipse(7, ty + 2.4, 1.4, 1.2, 0, 0, 7); ctx.fill(); }
    if (exp === 'mal') { ctx.fillStyle = 'rgba(120,190,90,0.28)'; ctx.beginPath(); ctx.arc(0, ty, rT - 0.8, 0, 7); ctx.fill(); }
    if (enfant || (h.sexe === 'f' && h.race !== 'orque')) { ctx.fillStyle = 'rgba(240,120,120,0.35)'; ctx.beginPath(); ctx.arc(5.8, ty + 2.6, 1.6, 0, 7); ctx.fill(); }
    // bouche
    ctx.strokeStyle = '#6a3a2a'; ctx.lineWidth = 0.9;
    const heureux = exp === 'joie' || exp === 'calme' || exp === 'amour' || exp === 'fierte';
    if (exp === 'mort') { if (!p.couche) { ctx.fillStyle = '#2e2620'; ctx.beginPath(); ctx.ellipse(5.4, ty + 4.1, p.bouche ? 2.1 : 1.7, p.bouche ? 2.2 : 1.1, 0.12, 0, 7); ctx.fill(); ctx.fillStyle = '#e8e2c8'; ctx.fillRect(4.3, ty + (p.bouche ? 2.2 : 3.2), 0.9, 1); ctx.fillRect(6, ty + (p.bouche ? 2.3 : 3.2), 0.8, 0.8); } ctx.strokeStyle = 'rgba(60,70,45,0.7)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-3.2, ty + 0.6); ctx.lineTo(-0.4, ty + 3); ctx.moveTo(-2.7, ty + 2.6); ctx.lineTo(-0.9, ty + 1); ctx.stroke(); }
    else if (exp === 'rire' || (exp === 'joie' && h.emo && !p.bouche)) { ctx.fillStyle = '#6a2018'; ctx.beginPath(); ctx.moveTo(3.2, ty + 2.6); ctx.quadraticCurveTo(5.6, ty + 7.4, 8, ty + 2.4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff8ee'; ctx.fillRect(3.9, ty + 2.6, 3.4, 0.9); }
    else if (h.parole && h.parole.ton === 'crie' && p.bouche) { ctx.fillStyle = '#5a1a12'; ctx.beginPath(); ctx.ellipse(5.6, ty + 4.2, 2.1, 2.4, 0, 0, 7); ctx.fill(); }
    else if (p.bouche) { ctx.fillStyle = '#5a2a1a'; ctx.beginPath(); ctx.ellipse(5.6, ty + 4, 1.4, 1.1, 0, 0, 7); ctx.fill(); }
    else if (exp === 'surprise' || exp === 'emerveille') { ctx.fillStyle = '#5a2a1a'; ctx.beginPath(); ctx.ellipse(5.6, ty + 4.2, 1, 1.4, 0, 0, 7); ctx.fill(); }
    else if (exp === 'peur') { ctx.beginPath(); ctx.moveTo(3.8, ty + 4.2); ctx.lineTo(4.8, ty + 3.6); ctx.lineTo(5.8, ty + 4.4); ctx.lineTo(6.8, ty + 3.7); ctx.stroke(); }
    else if (exp === 'colere') { ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(3.8, ty + 4.7); ctx.quadraticCurveTo(5.6, ty + 3.2, 7.3, ty + 4.5); ctx.stroke(); }
    else if (exp === 'tristesse' || exp === 'honte' || exp === 'mal') { ctx.beginPath(); ctx.arc(5.6, ty + 5.5, 1.6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (heureux) { ctx.beginPath(); ctx.arc(5.4, ty + 2.6, 1.8, 0.25, Math.PI - 0.6); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(4.4, ty + 4); ctx.lineTo(6.6, ty + 4); ctx.stroke(); }
    if (h.cbt && h.cbt.cic && pres) { ctx.strokeStyle = 'rgba(150,60,50,0.75)'; ctx.lineWidth = 0.95; ctx.beginPath(); if (h.cbt.cic === 1) { ctx.moveTo(1, ty - 4.6); ctx.lineTo(3.4, ty + 2.6); } else if (h.cbt.cic === 2) { ctx.moveTo(-1.2, ty + 1.4); ctx.lineTo(3, ty + 3.6); } else { ctx.moveTo(7.6, ty - 3.6); ctx.lineTo(5.2, ty + 1.8); } ctx.stroke(); }
    if (h.race === 'orque') { ctx.fillStyle = '#f4ecd8'; ctx.beginPath(); ctx.moveTo(4, ty + 4); ctx.lineTo(4.6, ty + 1.6); ctx.lineTo(5.3, ty + 4); ctx.moveTo(6.6, ty + 4); ctx.lineTo(7.2, ty + 1.8); ctx.lineTo(7.8, ty + 4); ctx.fill(); }
    if ((h.anim === 'pleure' || (h.emo && h.emo.type === 'tristesse')) && (t * 3 + h.id) % 1 < 0.5) { ctx.fillStyle = '#7ac8ff'; ctx.beginPath(); ctx.ellipse(3.2, ty + 2.5 + ((t * 3) % 1) * 3, 0.8, 1.2, 0, 0, 7); ctx.fill(); }
    // barbe
    if (h.app.barbe && a > R.adulte + 2) {
      ctx.fillStyle = cheveux; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2;
      ctx.beginPath();
      if (h.race === 'nain') { ctx.moveTo(-2, ty + 1); ctx.quadraticCurveTo(-1, ty + 14, 4, ty + 15); ctx.quadraticCurveTo(9, ty + 12, 8.4, ty + 2); ctx.quadraticCurveTo(5.5, ty + 5, 2, ty + 3); ctx.closePath(); }
      else { ctx.moveTo(0, ty + 2); ctx.quadraticCurveTo(2, ty + 8, 5, ty + 8); ctx.quadraticCurveTo(8, ty + 7, 8, ty + 2.5); ctx.quadraticCurveTo(5, ty + 4.5, 2, ty + 3); ctx.closePath(); }
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#5a2a1a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(4.6, ty + 4.6); ctx.lineTo(6.8, ty + 4.6); ctx.stroke();
    }
    ctx.restore();
    // cheveux
    dessinerCheveux(ctx, h, cheveux, rT, ty, t);
    // couvre-chef
    dessinerChapeau(ctx, h, rT, ty, coulRoy, o);
    if (manie === 'fleur' || (h.fleur && h.fleur > G.temps)) fleur(ctx, -rT * 0.55, ty - rT * 0.75, ['#e86a9a', '#f2f2f2', '#f2b03a', '#8a7ae8'][h.id % 4], 0.95);
    ctx.restore();
    // bras avant + outil
    let outil = p.outil || null;
    if (!outil && h.torche) outil = 'torche';
    if (!outil && !h.porte && (h.marche || p.assis === false) && outilMetier && !['parle', 'danse', 'joue', 'prie', 'pleure', 'mange', 'cueille', 'seme', 'dort', 'nage', 'assis'].includes(h.anim) && !enfant) outil = outilMetier;
    if (h.anim === 'combat') outil = outilMetier && ['epee', 'hacheGuerre', 'couperet', 'lance'].includes(outilMetier) ? outilMetier : (h.metier === 'chasseur' ? 'arc' : null);
    if (!outil && vieux && !p.assis && !p.couche) outil = 'baton';
    const piece = h.metier === 'soldat' && h.eq ? h.eq.arme : null, deLoin = piece && ['arbalete', 'mousquet', 'fusil', 'arcLong'].includes(piece.t);
    if (h.anim === 'arc' && deLoin) outil = piece.t;
    let bA = p.bA;
    const surSable = h.anim === 'duel' && h.tache && h.tache.arme && !p.couche;
    if (surSable) outil = h.tache.arme;
    const enAction = !!p.outil || h.anim === 'combat' || surSable;
    if (p.mainLibre && !p.outil && h.anim !== 'combat') outil = null;
    if (o.pluie && (!outil || outil === outilMetier) && h.metier !== 'soldat' && !enAction && !h.porte && !p.mainLibre && !p.assis && !p.couche && !p.genou && h.id % 5 < 2) { outil = 'feuille'; bA = -2.5; }
    if (h.bouquet && h.bouquet > G.temps) { outil = 'fleur'; bA = -1.4; }
    if (p.cadeau || (h.anim === 'offre' && !outil)) outil = p.cadeau ? 'fleur' : 'pomme';
    if (outil === 'baton') bA = -0.35;
    if (outil === 'torche') bA = -1.2;
    if (h.porte && h.porte.res === 'bois') bA = -2.6;
    const main = bras(ctx, 1, epaule + 1.5, bA, haut * 0.72, habit, peau, epa);
    if (h.captif && !p.nage) { // les fers aux poignets, et la chaîne qui les relie
      const m2 = [-1 + Math.sin(-p.bB) * haut * 0.72, epaule + 1.5 + Math.cos(p.bB) * haut * 0.72];
      ctx.strokeStyle = '#3e4148'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(main[0], main[1]); ctx.quadraticCurveTo((main[0] + m2[0]) / 2, Math.max(main[1], m2[1]) + 5, m2[0], m2[1]); ctx.stroke();
      ctx.fillStyle = '#8f949e'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 0.8; for (const q of [main, m2]) { ctx.beginPath(); ctx.arc(q[0], q[1], 2.5, 0, 7); ctx.fill(); ctx.stroke(); }
    }
    if (h.infecte && !p.nage) { const f = 0.45; ctx.fillStyle = '#efe6d2'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 0.7; ctx.save(); ctx.translate(1 + (main[0] - 1) * f, epaule + 1.5 + (main[1] - epaule - 1.5) * f); ctx.rotate(-Math.atan2(main[0] - 1, main[1] - epaule - 1.5)); ctx.fillRect(-2.6, -2, 5.2, 4); ctx.strokeRect(-2.6, -2, 5.2, 4); ctx.fillStyle = '#b03a30'; ctx.beginPath(); ctx.arc(0.3, 0, 1.2, 0, 7); ctx.fill(); ctx.restore(); }
    if (outil && !p.couche) {
      ctx.save(); ctx.translate(main[0], main[1]);
      let rot;
      if (outil === 'canne') rot = 0.98;
      else if (outil === 'lance') rot = h.anim === 'combat' ? 1.5 : 0.04;
      else if (deLoin && outil === piece.t && outil !== 'arcLong') rot = h.anim === 'arc' ? 0 : outil === 'arbalete' ? 0.5 : -1.75; // en joue, ou à l'épaule
      else if (outil === 'arc' || outil === 'arcLong' || outil === 'feuille' || outil === 'fleur' || outil === 'flute' || outil === 'tambour' || outil === 'pomme') rot = 0;
      else if (outil === 'baton') rot = 0;
      else if (outil === 'torche') rot = -0.2;
      else if (enAction) rot = bA + Math.PI;
      else rot = bA * 0.4 + 2.6; // l'outil tenu le long du corps
      ctx.rotate(rot);
      if (outil === 'pomme') { ctx.fillStyle = '#d83a2a'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(2.5, -1.5, 2.6, 0, 7); ctx.fill(); ctx.stroke(); }
      else { const ro = Equipement.rangDe(h, 'outil'); metal = h.metier === 'soldat' ? null : ro ? Ages.LAME[ro] : '#94866e'; dessinerOutil(ctx, outil, coulRoy, piece); metal = null; }
      ctx.restore();
    }
    if (p.croise > 0.5) { ctx.strokeStyle = TRAIT; ctx.lineWidth = epa + 2; ctx.beginPath(); ctx.moveTo(-3, epaule + 8); ctx.lineTo(6, epaule + 7); ctx.stroke(); ctx.strokeStyle = habit; ctx.lineWidth = epa; ctx.stroke(); }
    // le bébé qu'on montre au monde entier
    if (p.leve && o.bebe) {
      const by = epaule - 17 * p.leve - 6;
      ctx.fillStyle = '#f6ecd6'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(5, by, 5, 6.5, 0.1, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = o.bebe; ctx.beginPath(); ctx.arc(5.5, by - 7.5, 4, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2a1f1a'; ctx.beginPath(); ctx.arc(6.3, by - 7.8, 0.6, 0, 7); ctx.arc(8.4, by - 7.8, 0.6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#6a3a2a'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(7.4, by - 6.4, 0.9, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    ctx.restore();
    // le fil de pêche, en coordonnées écran
    if (o.ligne && h.anim === 'peche') {
      const bout = { x: sx + h.dir * (22 * k * ech), y: sy - 40 * k * ech };
      ctx.strokeStyle = 'rgba(240,240,230,0.8)'; ctx.lineWidth = Math.max(0.6, k * 0.6);
      ctx.beginPath(); ctx.moveTo(bout.x, bout.y); ctx.quadraticCurveTo((bout.x + o.ligne.x) / 2, Math.max(bout.y, o.ligne.y) + 4 * k, o.ligne.x, o.ligne.y); ctx.stroke();
      const b = Math.sin(t * 5 + h.id) * 1.2 * k;
      ctx.fillStyle = '#e83a2a'; ctx.beginPath(); ctx.arc(o.ligne.x, o.ligne.y + b, 2.2 * k, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(o.ligne.x, o.ligne.y + b - 1.2 * k, 1.1 * k, 0, 7); ctx.fill();
    }
  }

  function dessinerCharge(ctx, res, larg, epaule, hanche, t) {
    ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2;
    if (res === 'bois') {
      ctx.save(); ctx.translate(-2, epaule - 3); ctx.rotate(-0.25);
      ctx.fillStyle = '#8a5a34'; SPR.rectArrondi(ctx, -13, -3, 24, 6, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d8b07a'; ctx.beginPath(); ctx.ellipse(11, 0, 2, 3, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (res === 'pierre' || res === 'fer' || res === 'or') {
      ctx.fillStyle = '#b8a07a'; ctx.beginPath(); ctx.ellipse(-larg - 3, epaule + 6, 6, 7.5, -0.2, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = res === 'or' ? '#f2cf3a' : res === 'fer' ? '#b87a5a' : '#9a958d';
      ctx.beginPath(); ctx.arc(-larg - 4, epaule, 2.4, 0, 7); ctx.arc(-larg - 1, epaule + 1, 2, 0, 7); ctx.fill();
    } else if (res === 'nourriture') {
      ctx.fillStyle = '#b8884a'; ctx.beginPath(); ctx.moveTo(larg - 2, hanche - 9); ctx.lineTo(larg + 9, hanche - 9); ctx.lineTo(larg + 7, hanche - 1); ctx.lineTo(larg, hanche - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      const cs = ['#d83a2a', '#e8c45a', '#6ab04a'];
      for (let i = 0; i < 3; i++) { ctx.fillStyle = cs[i]; ctx.beginPath(); ctx.arc(larg + 1 + i * 2.6, hanche - 10, 1.8, 0, 7); ctx.fill(); }
    } else if (res === 'eau') {
      ctx.fillStyle = '#8a6a44'; ctx.fillRect(larg - 1, hanche - 8, 7, 8); ctx.strokeRect(larg - 1, hanche - 8, 7, 8);
      ctx.fillStyle = '#6ac0ff'; ctx.fillRect(larg, hanche - 8, 5, 2);
    }
  }

  function dessinerCheveux(ctx, h, coul, r, ty, t) {
    const c = h.app.coiffure;
    ctx.fillStyle = coul; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.3;
    if (c === 'chauve') { ctx.beginPath(); ctx.arc(-1, ty, r * 0.95, Math.PI * 0.75, Math.PI * 1.05); ctx.lineTo(-1, ty); ctx.fill(); return; }
    ctx.beginPath();
    if (c === 'crete') { ctx.moveTo(-6, ty - r + 2); ctx.quadraticCurveTo(-2, ty - r - 7, 4, ty - r - 3); ctx.quadraticCurveTo(1, ty - r + 1, -6, ty - r + 2); ctx.fill(); ctx.stroke(); return; }
    // calotte
    ctx.arc(0, ty, r + 0.6, Math.PI * 0.92, Math.PI * 1.98);
    ctx.quadraticCurveTo(r * 0.5, ty - r * 0.55, r * 0.1, ty - r * 0.35);
    if (c === 'mi' || c === 'long' || c === 'tresses' || c === 'chignon' || c === 'queue') ctx.lineTo(-r * 0.55, ty + r * 0.7);
    else ctx.lineTo(-r * 0.75, ty + r * 0.25);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (c === 'herisse') { for (let i = 0; i < 4; i++) { const a = Math.PI * (1.1 + i * 0.22); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, ty + Math.sin(a) * r); ctx.lineTo(Math.cos(a) * (r + 4), ty + Math.sin(a) * (r + 4)); ctx.lineTo(Math.cos(a + 0.18) * r, ty + Math.sin(a + 0.18) * r); ctx.fill(); } }
    if (c === 'chignon') { ctx.beginPath(); ctx.arc(-r * 0.65, ty - r * 0.7, 3.4, 0, 7); ctx.fill(); ctx.stroke(); }
    if (c === 'tresses') { for (const dx of [-3, 2]) { ctx.beginPath(); ctx.ellipse(dx, ty + r + 3, 2, 5, 0, 0, 7); ctx.fill(); ctx.stroke(); } }
  }

  function dessinerChapeau(ctx, h, r, ty, coulRoy, o) {
    if (h.captif) return; // un prisonnier n'a plus ni chapeau de métier ni couronne
    ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.3;
    if (o.couronne) {
      ctx.fillStyle = '#f2c93a';
      ctx.beginPath(); ctx.moveTo(-6, ty - r + 2); ctx.lineTo(-6, ty - r - 4); ctx.lineTo(-3, ty - r - 1); ctx.lineTo(0, ty - r - 6); ctx.lineTo(3, ty - r - 1); ctx.lineTo(6, ty - r - 4); ctx.lineTo(6, ty - r + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d23a3a'; ctx.beginPath(); ctx.arc(0, ty - r - 0.5, 1.2, 0, 7); ctx.fill();
      return;
    }
    if (h.heros) { ctx.strokeStyle = '#f2c93a'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, ty, r + 0.4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.strokeStyle = TRAIT; }
    const m = estEnfant(h) ? null : h.metier;
    switch (m) {
      case 'fermier':
        ctx.fillStyle = '#e2c46a'; ctx.beginPath(); ctx.ellipse(0, ty - r + 3, r + 5, 2.6, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, ty - r + 1, r * 0.7, r * 0.55, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#b5532f'; ctx.fillRect(-r * 0.7, ty - r + 0.6, r * 1.4, 1.4); break;
      case 'mineur':
        ctx.fillStyle = '#c8a040'; ctx.beginPath(); ctx.arc(0, ty - 1, r + 1, Math.PI, 0); ctx.fill(); ctx.stroke();
        ctx.fillRect(-r - 2, ty - 1.5, 2 * r + 4, 2.2);
        ctx.fillStyle = '#fff2b0'; ctx.beginPath(); ctx.arc(r - 1, ty - r * 0.6, 1.8, 0, 7); ctx.fill(); break;
      case 'bucheron':
        ctx.fillStyle = '#b83a2a'; ctx.beginPath(); ctx.moveTo(-r - 0.5, ty - 2); ctx.quadraticCurveTo(-2, ty - r - 8, r + 0.5, ty - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f4ead8'; ctx.beginPath(); ctx.arc(-4, ty - r - 3, 1.8, 0, 7); ctx.fill(); break;
      case 'pecheur':
        ctx.fillStyle = '#3a5a8a'; ctx.beginPath(); ctx.ellipse(0, ty - r + 3, r + 3, 2.2, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, ty - r + 3, r * 0.75, Math.PI, 0); ctx.fill(); ctx.stroke(); break;
      case 'chasseur':
        ctx.fillStyle = '#4a6a3a'; ctx.beginPath(); ctx.arc(0, ty, r + 1.4, Math.PI * 0.85, Math.PI * 2.05); ctx.lineTo(-r * 0.4, ty + r * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#d83a2a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-3, ty - r); ctx.quadraticCurveTo(-8, ty - r - 6, -10, ty - r - 4); ctx.stroke(); break;
      case 'batisseur':
        ctx.fillStyle = '#e08a2a'; ctx.beginPath(); ctx.arc(0, ty - 1.5, r + 0.6, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
      case 'pretre':
        ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.arc(0, ty, r + 1.6, Math.PI * 0.75, Math.PI * 2.05); ctx.lineTo(-r * 0.3, ty + r * 0.9); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
      case 'soldat': {
        const race = h.race;
        if (Ages.casque(ctx, Equipement.rangDe(h, 'armure'), race, r, ty, coulRoy)) break;
        if (race === 'sylvain') { ctx.fillStyle = '#4f8a4a'; ctx.beginPath(); ctx.moveTo(-r - 1, ty); ctx.quadraticCurveTo(-2, ty - r - 9, r + 1, ty - 1); ctx.quadraticCurveTo(0, ty - r * 0.5, -r - 1, ty); ctx.fill(); ctx.stroke(); }
        else if (race === 'orque') { ctx.fillStyle = '#4a4a52'; ctx.beginPath(); ctx.arc(0, ty - 1, r + 1, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d8ccb0'; ctx.beginPath(); ctx.moveTo(-2, ty - r - 1); ctx.lineTo(0, ty - r - 7); ctx.lineTo(2, ty - r - 1); ctx.fill(); }
        else { ctx.fillStyle = '#a8aeb8'; ctx.beginPath(); ctx.arc(0, ty - 1, r + 1, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.fillRect(-r - 3, ty - 2, 2 * r + 6, 2.4); ctx.strokeRect(-r - 3, ty - 2, 2 * r + 6, 2.4);
          ctx.fillStyle = coulRoy; ctx.beginPath(); ctx.moveTo(-1, ty - r - 1); ctx.quadraticCurveTo(-7, ty - r - 7, -9, ty - r - 2); ctx.lineTo(-1, ty - r + 1); ctx.fill(); }
        break;
      }
    }
  }

  // Une tête seule qui dort sur l'oreiller (intérieur des maisons)
  function dormeur(ctx, h, x, y, k, t, coul) {
    const a = age(h), R = RACES[h.race], e = clamp(0.55 + 0.45 * a / R.adulte, 0.55, 1) * 0.92, r = CORPS[h.race].tete * e;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#fbf4e4'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.2; SPR.rectArrondi(ctx, -r - 3, -r * 0.5, r * 2 + 4, r * 1.3, 4); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(0, -r * 0.2); ctx.scale(e, e); ctx.rotate(-0.35);
    const rT = CORPS[h.race].tete, ch = couleurCheveux(h, a);
    ctx.fillStyle = h.app.peau; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, rT, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#2a1f1a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(2.6, -0.6, 1.4, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.beginPath(); ctx.arc(6.3, -0.6, 1.2, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(5.4, 2.6, 1.3, 0.3, Math.PI - 0.5); ctx.stroke();
    dessinerCheveux(ctx, h, ch, rT, 0, t);
    ctx.restore();
    // la couverture, qui respire
    const l = 24 * e + 8, s = Math.sin(t * 1.7 + h.id) * 0.8;
    ctx.fillStyle = coul; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(r * 0.5, r * 0.75); ctx.quadraticCurveTo(r + l * 0.4, -r * 0.75 - s, r + l * 0.85, -r * 0.1); ctx.lineTo(r + l, r * 0.85); ctx.lineTo(r * 0.5, r * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // --- Animaux ---
  const COUL_ANI = { mouton: ['#f2efe6', '#2a2420'], cerf: ['#9a6a42', '#7a5234'], lapin: ['#a89078', '#8a7460'], loup: ['#8a8a90', '#6a6a6e'], ours: ['#6a4a30', '#4a3220'], poule: ['#f6f2ea', '#d83a2a'] };
  function animal(ctx, a, sx, sy, k, t) {
    const E = ESPECES_ANI[a.esp];
    const jeune = ageAns(a.naissance) < 1.2;
    const ech = jeune ? 0.6 : 1;
    const taille = { mouton: 1, cerf: 1.2, lapin: 0.5, loup: 1.1, ours: 1.5, poule: 0.45 }[a.esp] * ech;
    if (24 * k * taille < 9) {
      // vu de loin : une silhouette simple
      const c = COUL_ANI[a.esp], l = 11 * k * taille, h = 6 * k * taille;
      ctx.fillStyle = 'rgba(20,20,10,0.22)'; ctx.beginPath(); ctx.ellipse(sx, sy, l, h * 0.45, 0, 0, 7); ctx.fill();
      ctx.fillStyle = TRAIT; ctx.beginPath(); ctx.ellipse(sx, sy - h * 1.2, l + 0.7, h + 0.7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c[0]; ctx.beginPath(); ctx.ellipse(sx, sy - h * 1.2, l, h, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(sx + a.dir * l * 0.95, sy - h * 1.6, Math.max(1, h * 0.6), 0, 7); ctx.fill();
      return;
    }
    ctx.save();
    ctx.translate(sx, sy);
    const kk = k * ech;
    ctx.fillStyle = 'rgba(20,20,10,0.24)'; ctx.beginPath(); ctx.ellipse(0, 0, (a.esp === 'ours' ? 15 : a.esp === 'poule' || a.esp === 'lapin' ? 5 : 11) * kk, 3 * kk, 0, 0, 7); ctx.fill();
    ctx.scale(kk * a.dir, kk);
    if (a.nage) ctx.translate(0, 8);
    if (a.anim === 'couche') ctx.translate(0, { cerf: 9, loup: 8, mouton: 4, lapin: 0.5 }[a.esp] || 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.4;
    const ph = a.pasAnim;
    const pas = a.marche ? Math.sin(ph) : 0;
    const broute = a.anim === 'broute' || a.anim === 'picore' || a.anim === 'mange';
    const pattes = (xs, y0, l, coul, ep) => {
      ctx.strokeStyle = TRAIT; ctx.lineWidth = ep + 1.6;
      xs.forEach((x, i) => { const s = (i % 2 ? pas : -pas) * 0.5; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + Math.sin(s) * l, y0 + Math.cos(s) * l); ctx.stroke(); });
      ctx.strokeStyle = coul; ctx.lineWidth = ep;
      xs.forEach((x, i) => { const s = (i % 2 ? pas : -pas) * 0.5; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + Math.sin(s) * l, y0 + Math.cos(s) * l); ctx.stroke(); });
      ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.4;
    };
    if (a.touche > 0) ctx.globalAlpha = 0.6;
    switch (a.esp) {
      case 'mouton': {
        pattes([-6, -2, 3, 7], -6, 6, '#2a2420', 2.2);
        ctx.fillStyle = '#f4f2ea';
        const bl = [[-6, -10, 6], [0, -12, 7], [6, -10, 6], [-2, -7, 6], [4, -7, 6]];
        for (const [x, y, r] of bl) { ctx.beginPath(); ctx.arc(x, y, r + 1.4, 0, 7); ctx.fillStyle = TRAIT; ctx.fill(); }
        ctx.fillStyle = '#ece8dc';
        for (const [x, y, r] of bl) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#ffffff';
        for (const [x, y, r] of bl) { ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.5, 0, 7); ctx.fill(); }
        const hy = broute ? -5 : -12;
        ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.ellipse(11, hy, 4, 3.2, 0.3, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(8.5, hy - 2.5, 2.2, 1.2, -0.6, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(12, hy - 1, 0.7, 0, 7); ctx.fill();
        break;
      }
      case 'cerf': {
        pattes([-8, -5, 5, 8], -13, 13, '#7a5234', 2);
        ctx.fillStyle = '#9a6a42'; ctx.beginPath(); ctx.ellipse(0, -16, 11, 6, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f2ead8'; ctx.beginPath(); ctx.ellipse(-10, -17, 2, 2.4, 0, 0, 7); ctx.fill();
        if (jeune) { ctx.fillStyle = '#f2ead8'; for (const [x, y] of [[-4, -18], [0, -19], [4, -17], [-2, -15]]) { ctx.beginPath(); ctx.arc(x, y, 1, 0, 7); ctx.fill(); } }
        const hy = broute ? -10 : -26, hx = broute ? 13 : 10;
        ctx.fillStyle = '#9a6a42'; ctx.beginPath(); ctx.moveTo(6, -19); ctx.lineTo(hx - 1, hy + 2); ctx.lineTo(hx + 3, hy + 3); ctx.lineTo(9, -15); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(hx + 2, hy, 4.5, 3, 0.3, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.arc(hx + 3, hy - 0.8, 0.8, 0, 7); ctx.arc(hx + 6.2, hy + 1, 0.9, 0, 7); ctx.fill();
        if (a.sexe === 'h' && !jeune) { ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(hx, hy - 2); ctx.lineTo(hx - 3, hy - 9); ctx.lineTo(hx - 6, hy - 11); ctx.moveTo(hx - 3, hy - 9); ctx.lineTo(hx - 1, hy - 13); ctx.moveTo(hx + 2, hy - 2); ctx.lineTo(hx + 4, hy - 9); ctx.lineTo(hx + 2, hy - 12); ctx.stroke(); }
        break;
      }
      case 'lapin': {
        const saut = a.marche ? -Math.abs(Math.sin(ph * 0.8)) * 4 : 0;
        ctx.translate(0, saut);
        ctx.fillStyle = '#a89078'; ctx.beginPath(); ctx.ellipse(0, -4, 5.5, 4, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(5, -7, 3, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(4, -12, 1.2, 3.6, -0.2, 0, 7); ctx.ellipse(6, -12, 1.2, 3.6, 0.2, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-5.5, -4, 1.8, 0, 7); ctx.fill();
        ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.arc(6.3, -7.5, 0.7, 0, 7); ctx.fill();
        break;
      }
      case 'loup': {
        pattes([-8, -5, 5, 8], -11, 11, '#6a6a6e', 2.2);
        ctx.fillStyle = '#8a8a90'; ctx.beginPath(); ctx.moveTo(-10, -14); ctx.quadraticCurveTo(-18, -16, -19, -8); ctx.quadraticCurveTo(-14, -12, -10, -11); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -14, 11, 5.4, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c8c8cc'; ctx.beginPath(); ctx.ellipse(1, -11.5, 7, 2.2, 0, 0, 7); ctx.fill();
        const att = a.anim === 'attaque' ? Math.sin(t * 20) * 2 : 0;
        const hy = (broute ? -8 : -17) + att;
        ctx.fillStyle = '#8a8a90'; ctx.beginPath(); ctx.ellipse(11, hy, 5, 4, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(14, hy - 1); ctx.lineTo(19, hy + 1); ctx.lineTo(14, hy + 3); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8, hy - 3); ctx.lineTo(9, hy - 9); ctx.lineTo(12, hy - 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = a.etat === 'chasse' ? '#e8c020' : '#2a2420'; ctx.beginPath(); ctx.arc(13, hy - 1, 0.9, 0, 7); ctx.fill();
        break;
      }
      case 'ours': {
        pattes([-10, -6, 6, 10], -10, 9, '#4a3220', 4);
        ctx.fillStyle = '#6a4a30'; ctx.beginPath(); ctx.ellipse(0, -16, 15, 9, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.ellipse(-3, -20, 9, 3.5, 0, 0, 7); ctx.fill();
        const hy = broute ? -10 : -19;
        ctx.fillStyle = '#6a4a30'; ctx.beginPath(); ctx.arc(14, hy, 6, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(11, hy - 5, 2.4, 0, 7); ctx.arc(16, hy - 5.5, 2.4, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c8a07a'; ctx.beginPath(); ctx.ellipse(18, hy + 1.5, 3, 2.2, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#1a1410'; ctx.beginPath(); ctx.arc(15.5, hy - 1, 0.9, 0, 7); ctx.arc(20, hy + 1, 1, 0, 7); ctx.fill();
        break;
      }
      case 'poule': {
        pattes([-1, 2], -4, 4, '#e0a030', 1.2);
        ctx.fillStyle = '#f6f2ea'; ctx.beginPath(); ctx.ellipse(0, -7, 5.5, 4.5, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(-8, -12); ctx.lineTo(-4, -10); ctx.fill(); ctx.stroke();
        const pic = a.anim === 'picore' ? 4 : 0;
        ctx.beginPath(); ctx.arc(5, -11 + pic, 2.8, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d83a2a'; ctx.beginPath(); ctx.arc(5, -14 + pic, 1.4, 0, 7); ctx.fill();
        ctx.fillStyle = '#e8a030'; ctx.beginPath(); ctx.moveTo(7.5, -11.5 + pic); ctx.lineTo(10, -10.5 + pic); ctx.lineTo(7.5, -9.5 + pic); ctx.fill();
        ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.arc(5.8, -11.6 + pic, 0.6, 0, 7); ctx.fill();
        break;
      }
    }
    if (a.maitre) { // un petit foulard : cette bête est à quelqu'un
      const c = { mouton: [8, -9], cerf: broute ? [10, -12] : [8.5, -21], lapin: [3.4, -5], loup: [7.5, broute ? -9 : -14.5], ours: [9, -15] }[a.esp];
      if (c) { ctx.fillStyle = ['#d8402e', '#2f7ac0', '#e0a526', '#8a4fc9'][a.id % 4]; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(c[0] - 3.4, c[1] - 1.6); ctx.lineTo(c[0] + 3, c[1] - 1); ctx.lineTo(c[0] - 0.4, c[1] + 4.4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    }
    ctx.restore();
  }

  function bateau(ctx, b, sx, sy, k, t, coul) {
    ctx.save(); ctx.translate(sx, sy); ctx.scale(k * b.dir, k);
    const roulis = Math.sin(t * 2 + b.id) * 0.04; ctx.rotate(roulis);
    ctx.lineJoin = 'round'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.6;
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(0, 2, 30, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a5232'; ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(26, -8); ctx.quadraticCurveTo(22, 4, 14, 5); ctx.lineTo(-18, 5); ctx.quadraticCurveTo(-26, 2, -26, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-24, -3); ctx.lineTo(22, -3); ctx.stroke();
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -50); ctx.stroke();
    const gonfle = 4 + Math.sin(t * 1.5) * 1.5;
    ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = TRAIT; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(1, -48); ctx.quadraticCurveTo(18 + gonfle, -32, 2, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(1, -40); ctx.quadraticCurveTo(12 + gonfle * 0.8, -32, 2, -24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(-9 + Math.sin(t * 6) * 1.5, -47); ctx.lineTo(0, -44); ctx.fill();
    // têtes des passagers
    const n = Math.min(4, b.passagers ? b.passagers.length : 0);
    for (let i = 0; i < n; i++) { const h = G.habs.get(b.passagers[i]); ctx.fillStyle = h ? h.app.peau : '#e0b090'; ctx.beginPath(); ctx.arc(-16 + i * 7, -11, 3.2, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }

  function mortVivant(a) { // l'habitant qu'il était, vu par le dessin
    const q = a.qui, h = a._h || (a._h = Object.assign({ zombie: true, id: a.id, humeur: 50, deuil: 0, malade: 0, enfants: [], porte: null, tache: null, ame: null, traits: [] }, q, { id: a.id }));
    h.naissance = G.temps - Math.min(G.temps - q.naissance, RACES[q.race].vieux * 0.95 * AN); // il ne vieillit plus
    h.dir = a.dir; h.marche = a.marche; h.pasAnim = a.pasAnim; h.animT = a.animT || 0;
    h.anim = a.phase === 'corps' ? 'dort' : a.phase === 'leve' ? (a.t < 0.6 ? 'dort' : 'mortleve') : a.anim === 'frappe' ? 'mortfrappe' : 'mort';
    return h;
  }
  function zombie(ctx, a, sx, sy, k, t) {
    const h = mortVivant(a);
    if (a.phase === 'sort') { // il sort de terre, peu à peu
      const f = clamp(a.t / a.attente, 0, 1), H_ = 46 * k * RACES[h.race].taille;
      ctx.fillStyle = '#6b4c33'; ctx.beginPath(); ctx.ellipse(sx, sy + 1.5 * k, 13 * k, 5 * k, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#3c2a1c'; ctx.beginPath(); ctx.ellipse(sx, sy + 1 * k, 9 * k, 3.2 * k, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.rect(sx - H_, sy - H_ * 2, H_ * 2, H_ * 2 + 1.5 * k); ctx.clip(); habitant(ctx, h, sx, sy + H_ * (1 - f), k, t, { couleur: '#6d6a5c' }); ctx.restore();
      ctx.fillStyle = '#7d5a3c'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(sx + (i - 2) * 5 * k, sy + (2.6 + (i % 2)) * k, 3 * k, 1.8 * k, 0, 0, 7); ctx.fill(); }
      return;
    }
    habitant(ctx, h, sx, sy, k, t, { couleur: '#6d6a5c' });
  }

  // Petit portrait pour la fiche (grand dessin du personnage)
  function portrait(canvas, h, coul) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const g = ctx.createRadialGradient(canvas.width / 2, canvas.height * 0.55, 10, canvas.width / 2, canvas.height * 0.55, canvas.width * 0.7);
    g.addColorStop(0, '#f3ead6'); g.addColorStop(1, '#cbbd9c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const copie = Object.assign({}, h, { anim: h.zombie ? 'mort' : ['dort', 'nage', 'couche', 'adore', 'assis', 'cueille', 'prie', 'faucille'].includes(h.anim) || h.dedans ? '' : h.anim, marche: false, dir: 1, tache: null });
    if (copie.geste && copie.geste.vers < 0) copie.geste = Object.assign({}, copie.geste, { vers: 1 });
    const v = villageDe(h), r = v ? G.roys.get(v.roy) : null;
    const R = RACES[h.race];
    const a = age(h);
    const ech = (a < R.adulte ? clamp(0.5 + 0.5 * a / R.adulte, 0.5, 1) : 1) * R.taille;
    const k = canvas.height / (40 * ech);
    habitant(ctx, copie, canvas.width / 2 - 3 * k * ech, canvas.height + 13 * k * ech, k, G.temps, { couleur: coul, couronne: r && r.souverain === h.id });
  }

  return { zombie, mortVivant, habitant, animal, bateau, portrait, outilDeMetier, dormeur, fleur };
})();
