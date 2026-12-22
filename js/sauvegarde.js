'use strict';
// ===== Ici-Bas · sauvegardes (IndexedDB du navigateur, et fichiers .icibas) =====

const Sauvegarde = (() => {
  const BASE = 'ici-bas', MAG = 'mondes';
  let db = null;

  function ouvrir() {
    if (db) return Promise.resolve(db);
    return new Promise((ok, ko) => {
      const r = indexedDB.open(BASE, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(MAG);
      r.onsuccess = () => { db = r.result; ok(db); };
      r.onerror = () => ko(r.error);
    });
  }
  function tx(mode, fn) {
    return ouvrir().then(d => new Promise((ok, ko) => {
      const t = d.transaction(MAG, mode);
      const s = t.objectStore(MAG);
      const res = fn(s);
      t.oncomplete = () => ok(res instanceof IDBRequest ? res.result : res);
      t.onerror = () => ko(t.error);
    }));
  }

  const GRILLES = ['alt', 'hum', 'usure', 'brule', 'terr', 'occ', 'bloc', 'champ', 'champEtat', 'poisson', 'type', 'ile', 'mur', 'murPv', 'murVil'];
  function versB64(ta) {
    const u = new Uint8Array(ta.buffer, ta.byteOffset, ta.byteLength);
    let s = '';
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function depuisB64(b, Type) {
    const s = atob(b);
    const u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return new Type(u.buffer);
  }

  // brut : objet gardé tel quel dans l'IndexedDB (plus rapide) ; sinon texte JSON pour un fichier
  function serialiser(brut) {
    const m = { W: M.W, H: M.H, N: M.N, tailleIle: M.tailleIle };
    for (const k of GRILLES) m[k] = brut ? M[k].slice() : versB64(M[k]);
    const habs = [...G.habs.values()].map(h => Object.assign({}, h, { tache: null, ch: null, cibleFine: null, dedans: 0, dansBateau: 0, tenu: false, _enFile: false, parole: null, geste: null, emo: null, volant: null, _gesteDedans: null }));
    const etat = {
      version: 1, graine: G.graine, W: G.W, H: G.H, temps: G.temps, pas: G.pas, prochainId: G.prochainId, alea: alea.etat ? alea.etat() : 0,
      monde: m,
      objets: [...G.objets.values()].filter(o => !o.chute),
      bats: [...G.bats.values()],
      habs,
      anis: [...G.anis.values()].map(a => Object.assign({}, a, { tenu: false, ch: null, _enFile: false, _h: null })),
      vils: [...G.vils.values()].map(v => Object.assign({}, v, { membres: [...v.membres] })),
      roys: [...G.roys.values()],
      morts: [...G.morts.values()],
      mortsVils: G.mortsVils,
      feux: [...G.feux.entries()],
      bateaux: [], groupes: [...G.groupes.values()].filter(g => !g.bateau),
      chronique: G.chronique, stats: G.stats, meteo: G.meteo, benedictions: G.benedictions, regles: G.regles, guerresPassees: G.guerresPassees || [],
      vie: G.vie, favoris: [...G.favoris], versionTerritoire: G.versionTerritoire || 0,
      camera: { x: Rendu.cam.x, y: Rendu.cam.y, z: Rendu.cam.zc }
    };
    // les passagers d'un bateau reviennent à terre
    for (const h of habs) if (h.groupe && !etat.groupes.some(g => g.id === h.groupe)) h.groupe = 0;
    return brut ? etat : JSON.stringify(etat);
  }

  function restaurer(texte) {
    const e = typeof texte === 'string' ? JSON.parse(texte) : texte;
    nouvelEtat(e.W, e.H, e.graine);
    Object.assign(G, { temps: e.temps, pas: e.pas, prochainId: e.prochainId });
    alea = creerAlea((e.alea || e.graine) >>> 0);
    const m = e.monde;
    M = G.monde = { W: m.W, H: m.H, N: m.N, tailleIle: m.tailleIle };
    const types = { alt: Float32Array, hum: Float32Array, usure: Float32Array, brule: Float32Array, terr: Int32Array, occ: Int32Array, bloc: Uint8Array, champ: Int32Array, champEtat: Float32Array, poisson: Float32Array, type: Uint8Array, ile: Int32Array, mur: Uint8Array, murPv: Float32Array, murVil: Int32Array };
    for (const k of GRILLES) M[k] = !m[k] ? new types[k](m.N) : typeof m[k] === 'string' ? depuisB64(m[k], types[k]) : new types[k](m[k]);
    for (const o of e.objets) G.objets.set(o.id, o);
    for (const b of e.bats) G.bats.set(b.id, b);
    for (const h of e.habs) G.habs.set(h.id, h);
    for (const a of e.anis) G.anis.set(a.id, a);
    for (const v of e.vils) { v.membres = new Set(v.membres); G.vils.set(v.id, v); }
    for (const r of e.roys) G.roys.set(r.id, r);
    for (const d of e.morts) G.morts.set(d.id, d);
    G.mortsVils = e.mortsVils || [];
    for (const [i, f] of e.feux) G.feux.set(i, f);
    for (const g of e.groupes || []) G.groupes.set(g.id, g);
    G.chronique = e.chronique || []; G.stats = e.stats || G.stats; G.meteo = e.meteo || G.meteo; G.benedictions = e.benedictions || [];
    G.regles = e.regles || { voyageurs: true }; G.guerresPassees = e.guerresPassees || [];
    G.favoris = new Set(e.favoris || []);
    G.versionTerritoire = (e.versionTerritoire || 0) + 1;
    G.camera = e.camera;
    G.vie = Object.assign(nouvelleVie(), e.vie || {}); // un monde d'avant cette version n'a pas encore d'âmes : on les lui donne
    Ame.completer();
    Combat.completer(); // un monde d'avant les qualités de combat : on les devine d'après la vie de chacun
    for (const v of G.vils.values()) if (!v.savoirs) Savoirs.initier(v); // un village d'avant les savoirs sait ce que son âge laisse supposer
    // on reloge ceux qui logeaient dans un bâtiment disparu
    for (const h of G.habs.values()) { if (h.maison && !G.bats.has(h.maison)) h.maison = 0; h.px = h.x; h.py = h.y; h._enFile = false; h.ch = null; }
    for (const a of G.anis.values()) { a.px = a.x; a.py = a.y; a._enFile = false; a.ch = null; }
    Chemins.preparer();
    return G;
  }

  function resume() {
    let pop = G.habs.size;
    return { an: annee(), pop, vils: G.vils.size, roys: G.roys.size, date: Date.now(), graine: G.graine };
  }

  async function enregistrer(nom = 'auto') {
    const etat = serialiser(true);
    await tx('readwrite', s => { s.put(etat, 'monde:' + nom); s.put(resume(), 'resume:' + nom); });
    return true;
  }
  async function charger(nom = 'auto') {
    const texte = await tx('readonly', s => s.get('monde:' + nom));
    if (!texte) return false;
    restaurer(texte);
    return true;
  }
  async function liste() {
    const cles = await tx('readonly', s => s.getAllKeys());
    const res = [];
    for (const k of cles) if (String(k).startsWith('resume:')) { const r = await tx('readonly', s => s.get(k)); res.push(Object.assign({ nom: String(k).slice(7) }, r)); }
    return res.sort((a, b) => b.date - a.date);
  }
  async function existe(nom = 'auto') { try { const r = await tx('readonly', s => s.get('resume:' + nom)); return r || null; } catch (e) { return null; } }
  async function supprimer(nom) { await tx('readwrite', s => { s.delete('monde:' + nom); s.delete('resume:' + nom); }); }

  function exporter() {
    const blob = new Blob([serialiser()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ici-bas-an${annee()}.icibas`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  return { enregistrer, charger, liste, existe, supprimer, exporter, restaurer, serialiser };
})();
