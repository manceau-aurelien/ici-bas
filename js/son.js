'use strict';
// ===== Ici-Bas · sons et musique fabriqués en direct (Web Audio) =====

(() => {
  let ac = null, maitre = null, bus = null, busMusique = null, echo = null, bruitBuf = null;
  let actif = true, musique = true;
  const dernier = new Map();
  let ambiance = null;
  let tMusique = 0, accord = 0;

  function demarrer() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    maitre = ac.createGain(); maitre.gain.value = actif ? 0.8 : 0; maitre.connect(ac.destination);
    bus = ac.createGain(); bus.gain.value = 0.7; bus.connect(maitre);
    busMusique = ac.createGain(); busMusique.gain.value = musique ? 0.22 : 0; busMusique.connect(maitre);
    // écho doux pour la musique
    echo = ac.createDelay(1.5); echo.delayTime.value = 0.42;
    const fb = ac.createGain(); fb.gain.value = 0.38;
    const filtre = ac.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = 2200;
    echo.connect(filtre); filtre.connect(fb); fb.connect(echo); filtre.connect(busMusique);
    // bruit blanc réutilisable
    bruitBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = bruitBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    lancerAmbiance();
  }

  function bruit(duree, freq, q, type = 'bandpass', vol = 0.3, attaque = 0.005, dest = bus, t0 = 0) {
    const t = ac.currentTime + t0;
    const s = ac.createBufferSource(); s.buffer = bruitBuf; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(0.0008, t + duree);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t, Math.random()); s.stop(t + duree + 0.05);
    return f;
  }
  function note(freq, duree, type = 'sine', vol = 0.2, t0 = 0, dest = bus, glisse) {
    const t = ac.currentTime + t0;
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glisse) o.frequency.exponentialRampToValueAtTime(glisse, t + duree);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + duree);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + duree + 0.05);
  }

  // volume selon la distance à ce qu'on regarde
  function volumeA(x, y) {
    if (typeof Rendu === 'undefined' || x === undefined) return 1;
    const c = Rendu.cam;
    if (x === 0 && y === 0) return 1;
    const dx = (x - c.x) * c.z / Math.max(1, Rendu.L), dy = (y - c.y) * c.z / Math.max(1, Rendu.H);
    const d = Math.hypot(dx, dy);
    const zoom = clamp(c.z / 40, 0.35, 1.2);
    return clamp(1.15 - d * 1.4, 0, 1) * zoom;
  }

  const SONS = {
    hache: (v) => { bruit(0.12, 900, 2, 'bandpass', 0.35 * v); note(140, 0.1, 'triangle', 0.15 * v); },
    chute: (v) => { bruit(0.6, 200, 0.8, 'lowpass', 0.4 * v, 0.02); bruit(0.4, 1200, 3, 'bandpass', 0.12 * v, 0.1); },
    pioche: (v) => { note(1500 + Math.random() * 300, 0.08, 'triangle', 0.1 * v); bruit(0.06, 3000, 2, 'bandpass', 0.15 * v); },
    marteau: (v) => { note(380 + Math.random() * 60, 0.06, 'square', 0.04 * v); bruit(0.05, 1500, 2, 'bandpass', 0.18 * v); },
    enclume: (v) => { note(1760, 0.35, 'sine', 0.08 * v); note(2640, 0.25, 'sine', 0.05 * v); bruit(0.04, 4000, 2, 'bandpass', 0.1 * v); },
    epee: (v) => { bruit(0.15, 3500, 6, 'bandpass', 0.22 * v); note(2200 + Math.random() * 400, 0.12, 'triangle', 0.05 * v); },
    arc: (v) => { note(420, 0.15, 'triangle', 0.1 * v, 0, bus, 180); },
    grogne: (v) => { bruit(0.5, 160, 3, 'bandpass', 0.3 * v, 0.06); },
    zombie: (v) => { const f = 74 + Math.random() * 36; note(f, 1.1, 'sawtooth', 0.05 * v, 0, bus, f * 0.7); note(f * 1.5, 0.9, 'triangle', 0.05 * v, 0.08, bus, f); bruit(0.9, 300, 2.5, 'bandpass', 0.16 * v, 0.15); },
    morsure: (v) => { bruit(0.12, 1700, 2.5, 'bandpass', 0.3 * v); note(190, 0.16, 'triangle', 0.14 * v, 0.02, bus, 90); },
    foule: (v) => { for (const [f, t] of [[520, 0], [760, 0.05], [980, 0.12]]) bruit(1.5, f, 1.1, 'bandpass', 0.15 * v, 0.22, bus, t); for (let i = 0; i < 4; i++) note(300 + Math.random() * 260, 0.5, 'triangle', 0.018 * v, Math.random() * 0.5, bus, 420 + Math.random() * 200); },
    hue: (v) => { bruit(1.3, 300, 1.6, 'bandpass', 0.2 * v, 0.2); for (let i = 0; i < 3; i++) note(190 + i * 22, 1.1, 'sawtooth', 0.012 * v, i * 0.06, bus, 140 + i * 15); },
    gong: (v) => { for (const [f, w] of [[98, 0.3], [147, 0.16], [233, 0.1], [392, 0.05]]) note(f, 2.8, 'sine', w * Math.max(0.5, v)); bruit(0.2, 900, 1, 'bandpass', 0.16 * v); },
    tambours: (v) => { [0, 0.34, 0.68, 0.85, 1.02, 1.36, 1.7, 1.87, 2.04, 2.38, 2.55, 2.72].forEach((t, i) => { note(i % 3 ? 92 : 70, 0.26, 'sine', 0.3 * v, t, bus, 46); bruit(0.05, 700, 1, 'bandpass', 0.08 * v, 0.003, bus, t); }); },
    fanfare: (v) => { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { const t = [0, 0.14, 0.28, 0.42, 0.7, 0.84, 1][i]; note(f, i === 6 ? 1.3 : 0.24, 'sawtooth', 0.035 * v, t); note(f / 2, i === 6 ? 1.3 : 0.24, 'triangle', 0.05 * v, t); }); },
    naissance: (v) => { note(880, 0.6, 'sine', 0.09 * v); note(1320, 0.7, 'sine', 0.07 * v, 0.12); },
    mariage: (v) => { [523, 659, 784, 1047].forEach((f, i) => note(f, 0.8, 'sine', 0.08 * v, i * 0.12)); },
    deuil: () => { [220, 261, 330].forEach((f, i) => note(f, 1.8, 'sine', 0.06, i * 0.05)); },
    fondation: () => { [392, 494, 587, 784].forEach((f, i) => note(f, 1.2, 'triangle', 0.06, i * 0.1)); },
    fini: (v) => { note(660, 0.25, 'triangle', 0.08 * v); note(990, 0.35, 'triangle', 0.07 * v, 0.1); },
    cor: () => { const t = ac.currentTime; const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 147; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.3); g.gain.linearRampToValueAtTime(0.14, t + 1.2); g.gain.exponentialRampToValueAtTime(0.001, t + 2); o.connect(f); f.connect(g); g.connect(bus); o.start(t); o.stop(t + 2.1); },
    paix: () => { [523, 659, 784].forEach((f, i) => note(f, 1.6, 'sine', 0.07, i * 0.2)); },
    tonnerre: (v) => { bruit(2.2, 120, 0.6, 'lowpass', 0.8 * Math.max(0.4, v), 0.01); bruit(0.3, 2500, 1, 'highpass', 0.3 * v); },
    explosion: (v) => { bruit(2.5, 90, 0.5, 'lowpass', 0.9 * Math.max(0.5, v), 0.005); note(60, 1.2, 'sine', 0.4 * Math.max(0.5, v), 0, bus, 30); },
    sifflement: () => { note(1800, 1.1, 'sine', 0.06, 0, bus, 300); bruit(1.1, 2000, 1, 'bandpass', 0.08); },
    seisme: () => { bruit(2.8, 60, 0.4, 'lowpass', 0.9, 0.3); },
    benir: () => { [784, 988, 1175, 1568].forEach((f, i) => note(f, 1.4, 'sine', 0.06, i * 0.09)); },
    apparition: () => { [523, 784, 1047].forEach((f, i) => note(f, 0.9, 'sine', 0.07, i * 0.07)); },
    pluie: () => { bruit(3, 3000, 0.5, 'highpass', 0.12, 0.8); },
    attrape: () => { note(600, 0.2, 'sine', 0.08, 0, bus, 1200); },
    flute: (v) => { const g = [523, 587, 659, 784, 880, 1047]; let t = 0, k = 2; for (let i = 0; i < 13; i++) { k = clamp(k + Math.floor(Math.random() * 5) - 2, 0, 5); const d = [0.28, 0.28, 0.56][Math.floor(Math.random() * 3)]; note(g[k], d * 1.25, 'sine', 0.085 * v, t); note(g[k] * 2, d, 'sine', 0.012 * v, t); t += d; } },
    tambour: (v) => { for (let i = 0; i < 16; i++) { const f = i % 4 === 0 ? 105 : 160; note(f, 0.16, 'sine', 0.2 * v, i * 0.24, bus, f * 0.6); bruit(0.05, 900, 1, 'bandpass', 0.07 * v, 0.003, bus, i * 0.24); if (i % 4 === 2) bruit(0.04, 1800, 2, 'bandpass', 0.06 * v, 0.003, bus, i * 0.24 + 0.12); } },
    fete: (v) => { [523, 659, 784, 659, 880, 784, 659, 523, 587, 698, 880, 698, 784].forEach((f, i) => { note(f, 0.3, 'triangle', 0.07 * v, i * 0.26); if (i % 2 === 0) note(f / 4, 0.25, 'sine', 0.1 * v, i * 0.26); }); },
    coup: (v) => { bruit(0.09, 260, 1.4, 'lowpass', 0.45 * v); note(110, 0.09, 'sine', 0.2 * v, 0, bus, 60); },
    ploc: (v) => { bruit(0.12, 1400, 1.2, 'bandpass', 0.16 * v); note(700, 0.08, 'sine', 0.07 * v, 0, bus, 260); },
    belier: (v) => { bruit(0.25, 170, 0.8, 'lowpass', 0.7 * v); note(70, 0.22, 'sine', 0.35 * v, 0, bus, 42); },
    impact: (v) => { bruit(0.5, 240, 0.7, 'lowpass', 0.6 * v); bruit(0.25, 1400, 1.5, 'bandpass', 0.2 * v, 0.004, bus, 0.04); },
    canon: (v) => { bruit(0.9, 130, 0.6, 'lowpass', 0.9 * v); bruit(0.12, 2200, 0.8, 'highpass', 0.25 * v); note(58, 0.5, 'sine', 0.4 * v, 0, bus, 30); },
    mousquet: (v) => { bruit(0.18, 900, 0.6, 'lowpass', 0.5 * v); bruit(0.06, 3500, 0.7, 'highpass', 0.22 * v); },
    voixciel: () => { [392, 588, 784].forEach((f, i) => note(f, 1.6, 'sine', 0.05, i * 0.07)); bruit(1.4, 1800, 0.7, 'bandpass', 0.05, 0.5); },
    clic: () => { note(1200, 0.04, 'sine', 0.05); }
  };
  const ATTENTE = { hache: 0.12, pioche: 0.1, marteau: 0.09, enclume: 0.2, epee: 0.08, arc: 0.1, grogne: 0.6, zombie: 0.8, foule: 0.7, hue: 0.8, impact: 0.2, naissance: 0.5, fini: 0.4, chute: 0.3 };

  function jouer(nom, x, y, vol = 1) {
    if (!ac || !actif || !SONS[nom]) return;
    if (typeof Jeu !== 'undefined' && Jeu.vitesse > 10 && ATTENTE[nom]) return; // en accéléré, on garde les grands sons
    const v = volumeA(x, y) * vol;
    if (v < 0.04) return;
    const maintenant = ac.currentTime;
    const att = ATTENTE[nom] || 0.15;
    if ((dernier.get(nom) || 0) > maintenant - att) return;
    dernier.set(nom, maintenant);
    try { SONS[nom](v); } catch (e) { }
  }

  // --- les voix : un babil inventé, propre à chacun (âge, sexe, peuple), qui suit la longueur de la phrase ---
  let voixJusque = [0, 0, 0];
  const VOYELLES = [[700, 1200], [400, 2000], [300, 2300], [500, 900], [350, 750], [450, 1500]];
  function voix(h, txt, ton = 'dit') {
    if (!ac || !actif || !h || Jeu.vitesse > 3 || ton === 'pense') return;
    const v = volumeA(h.x, h.y) * clamp((Rendu.cam.z - 26) / 34, 0, 1);
    if (v < 0.08) return;
    const t0 = ac.currentTime + 0.02, p = voixJusque.findIndex(t => t < t0);
    if (p < 0) return; // trois voix à la fois au plus
    const R = RACES[h.race], a = age(h), enfant = a < R.adulte;
    let base = enfant ? 330 - 90 * clamp(a / R.adulte, 0, 1) : h.sexe === 'f' ? 205 : 122;
    base *= { nain: 0.86, orque: 0.74, sylvain: 1.08, humain: 1 }[h.race] * (0.9 + (h.id * 37 % 21) / 100) * (a >= R.vieux ? 0.94 : 1);
    const chant = ton === 'chante', mots = txt.replace(/[^\p{L} ]/gu, '').split(' ').filter(Boolean);
    let t = t0, n = 0;
    const vol = v * (ton === 'crie' ? 0.17 : ton === 'murmure' ? 0.05 : 0.1), vite = ton === 'crie' ? 0.85 : ton === 'prie' ? 1.35 : 1;
    const gamme = [1, 1.125, 1.25, 1.5, 1.667, 2];
    for (const m of mots) {
      const syl = Math.max(1, Math.round(m.length / 3));
      for (let s = 0; s < syl && n < 17; s++, n++) {
        const d = (chant ? 0.24 : 0.075 + Math.random() * 0.035) * vite;
        const f = base * (chant ? gamme[Math.floor(Math.random() * 6)] * 1.5 : (ton === 'crie' ? 1.3 : 1) * (1 + Math.sin(n * 1.7 + h.id) * 0.1 + (/\?$/.test(txt.trim()) && n > 5 ? 0.16 : 0)));
        const o = ac.createOscillator(); o.type = chant ? 'triangle' : 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (0.95 + Math.random() * 0.1), t + d);
        const [f1, f2] = VOYELLES[(m.charCodeAt(s % m.length) + h.id) % 6], g = ac.createGain();
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.014); g.gain.setValueAtTime(vol * 0.8, t + d * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + d);
        for (const [ff, q, vf] of [[f1 * (enfant ? 1.25 : 1), 6, 1], [f2 * (enfant ? 1.2 : 1), 8, 0.6]]) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = q; const gv = ac.createGain(); gv.gain.value = vf * 2.2; o.connect(b); b.connect(gv); gv.connect(g); }
        g.connect(bus); o.start(t); o.stop(t + d + 0.02);
        t += d * 0.96;
      }
      t += (chant ? 0.03 : 0.03) * vite;
    }
    voixJusque[p] = t + 0.1;
  }

  // --- ambiance : vent, vagues, oiseaux le jour, grillons la nuit ---
  function lancerAmbiance() {
    const s = ac.createBufferSource(); s.buffer = bruitBuf; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const g = ac.createGain(); g.gain.value = 0.05;
    s.connect(f); f.connect(g); g.connect(bus); s.start();
    ambiance = { f, g };
  }
  function majAmbiance(dt) {
    if (!ac || !ambiance || !G) return;
    const t = ac.currentTime;
    const nuit = typeof Rendu !== 'undefined' ? Rendu.lumiereDuJour().n : 0;
    const pluie = G.meteo.pluie;
    const loin = clamp(1 - Rendu.cam.z / 60, 0, 1);
    ambiance.g.gain.setTargetAtTime(0.03 + loin * 0.05 + pluie * 0.12, t, 0.5);
    ambiance.f.frequency.setTargetAtTime(300 + pluie * 1600 + Math.sin(t * 0.2) * 80, t, 0.5);
    if (Jeu.vitesse > 10) return;
    // oiseaux
    if (nuit < 0.5 && pluie < 0.3 && indexSaison() !== 3 && Math.random() < dt * 0.35 * (1 - loin * 0.6)) {
      const base = 2200 + Math.random() * 1800;
      const n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) note(base * (1 + Math.random() * 0.15), 0.07, 'sine', 0.025, i * 0.09, bus, base * (1.2 + Math.random() * 0.3));
    }
    // grillons
    if (nuit > 0.6 && indexSaison() <= 1 && Math.random() < dt * 0.5) {
      for (let i = 0; i < 3; i++) note(4400, 0.03, 'sine', 0.012, i * 0.06);
    }
    // musique douce (gamme pentatonique)
    if (musique) {
      tMusique -= dt;
      if (tMusique <= 0) {
        tMusique = 0.9 + Math.random() * 1.6;
        const gammes = [[261.6, 293.7, 329.6, 392, 440], [220, 261.6, 293.7, 329.6, 392], [196, 220, 261.6, 293.7, 329.6], [174.6, 196, 220, 261.6, 293.7]];
        if (Math.random() < 0.08) accord = (accord + 1) % gammes.length;
        const gm = gammes[accord];
        const f = gm[Math.floor(Math.random() * gm.length)] * (Math.random() < 0.4 ? 2 : 1) * (nuit > 0.5 ? 0.5 : 1);
        const tt = ac.currentTime;
        const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
        const g = ac.createGain(); g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(0.11, tt + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, tt + 2.2);
        o.connect(g); g.connect(busMusique); g.connect(echo); o.start(tt); o.stop(tt + 2.3);
        if (Math.random() < 0.3) { const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = gm[0] / 2; const g2 = ac.createGain(); g2.gain.setValueAtTime(0, tt); g2.gain.linearRampToValueAtTime(0.07, tt + 0.3); g2.gain.exponentialRampToValueAtTime(0.0008, tt + 4); o2.connect(g2); g2.connect(busMusique); o2.start(tt); o2.stop(tt + 4.1); }
      }
    }
  }

  Son.jouer = jouer;
  Son.voix = (h, txt, ton) => { try { voix(h, txt, ton); } catch (e) { Son.erreur = e; } };
  Son.demarrer = demarrer;
  Son.majAmbiance = majAmbiance;
  Son.basculer = () => { actif = !actif; if (maitre) maitre.gain.value = actif ? 0.8 : 0; return actif; };
  Son.basculerMusique = () => { musique = !musique; if (busMusique) busMusique.gain.value = musique ? 0.22 : 0; return musique; };
  Object.defineProperty(Son, 'actif', { get: () => actif });
  Object.defineProperty(Son, 'musique', { get: () => musique });
})();
