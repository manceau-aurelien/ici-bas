'use strict';
// ===== Ici-Bas · état du monde, temps, identifiants, chronique =====

const TICK = 1 / 20;          // un pas de simulation (secondes de jeu)
const JOUR = 30;              // une journée dure 30 s à vitesse ×1
const AN = 4 * JOUR;          // une saison = un jour, une année = quatre jours
const SAISONS = ['Printemps', 'Été', 'Automne', 'Hiver'];

let G = null;   // tout l'état du monde
let M = null;   // raccourci vers G.monde (grilles)

function nouvelEtat(W, H, graine) {
  G = {
    version: 1,
    graine, W, H,
    temps: 0.3 * JOUR,      // on commence un matin de printemps de l'an 1
    pas: 0,
    prochainId: 1,
    monde: null,
    objets: new Map(),      // arbres, rochers, buissons, tombes
    bats: new Map(),        // bâtiments
    habs: new Map(),        // habitants vivants
    anis: new Map(),        // animaux
    vils: new Map(),        // villages
    roys: new Map(),        // royaumes
    morts: new Map(),       // fiches des défunts (pour les familles et la chronique)
    mortsVils: [],          // noms des villages disparus
    feux: new Map(),        // case -> { t, force }
    bateaux: new Map(),
    groupes: new Map(),     // tribus nomades et colons en route
    projectiles: [],
    engins: new Map(),      // béliers, catapultes, canons (jamais sauvegardés)
    chronique: [],
    stats: { naissances: 0, morts: 0, histo: [] },
    meteo: { pluie: 0, pluieVoulue: 0, prochainChangement: 40, vent: 0.3 },
    benedictions: [],       // zones bénies temporaires
    favoris: new Set(),
    camera: null,
    vie: typeof nouvelleVie === 'function' ? nouvelleVie() : null // nouvelles, prières, ce qu'on pense de toi (ame.js)
  };
  return G;
}

const nouvelId = () => G.prochainId++;

// --- Temps ---
const annee = () => Math.floor(G.temps / AN) + 1;
const indexSaison = () => Math.floor(G.temps / JOUR) % 4;
const nomSaison = () => SAISONS[indexSaison()];
const heureJour = () => (G.temps % JOUR) / JOUR; // 0 = minuit, 0.5 = midi
function estNuit() { const h = heureJour(); return h < 0.22 || h > 0.84; }
function moment() {
  const h = heureJour();
  if (h < 0.2) return 'Nuit';
  if (h < 0.3) return 'Aube';
  if (h < 0.45) return 'Matin';
  if (h < 0.58) return 'Midi';
  if (h < 0.75) return 'Après-midi';
  if (h < 0.85) return 'Soir';
  return 'Nuit';
}
const ageAns = naissance => (G.temps - naissance) / AN;

// --- Chronique ---
// type : naissance, mort, mariage, fondation, royaume, guerre, paix, catastrophe, divin, exploit, divers
function noter(texte, o = {}) {
  const e = {
    an: annee(), s: indexSaison(), texte, type: o.type || 'divers',
    x: o.x, y: o.y, qui: o.qui || [], imp: o.imp || 0, t: G.temps
  };
  G.chronique.push(e);
  if (G.chronique.length > 1500) G.chronique.splice(0, G.chronique.length - 1500);
  if (typeof Interface !== 'undefined' && Interface.annoncer) Interface.annoncer(e);
  return e;
}

// Une erreur dans un seul habitant, animal ou village ne doit pas bloquer tout le monde
const _erreursSim = new Map();
function erreurSim(ou, e) {
  const cle = ou + ' ' + (e && e.message);
  const n = (_erreursSim.get(cle) || 0) + 1;
  _erreursSim.set(cle, n);
  if (n <= 3) console.error('[Ici-Bas] ' + ou, e);
}

function ajouterBio(h, texte) {
  if (!h.bio) h.bio = [];
  h.bio.push({ an: annee(), texte });
  if (h.bio.length > 24) h.bio.splice(1, 1); // on garde la naissance
}
