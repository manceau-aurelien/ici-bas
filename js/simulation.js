'use strict';
// ===== Ici-Bas · un pas de simulation et la création d'un monde =====

function creerMonde(o) {
  const W = o.W || 128, H = o.H || 88;
  const graine = o.graine || Math.floor(Math.random() * 1e9);
  nouvelEtat(W, H, graine);
  alea = creerAlea(graine ^ 0x9e3779b9);
  genererMonde(W, H, graine, o.forme || 'ile');
  peuplerNature(graine);
  if (o.animaux !== false) peuplerAnimaux();
  G.regles = { voyageurs: o.voyageurs !== false }; // dans un monde vide, personne n'arrive sans toi
  Chemins.preparer();
  if (o.peuples) {
    const races = o.peuples === true ? ['humain', 'sylvain', 'nain', 'orque'] : o.peuples;
    const pris = [];
    for (const race of races) {
      const site = meilleurDepart(race, pris);
      if (!site) continue;
      pris.push(site);
      creerTribu(race, site.x + 0.5, site.y + 0.5, 5);
    }
  }
  return G;
}

// Un bon endroit de départ pour chaque peuple, loin des autres
function meilleurDepart(race, pris) {
  let best = null, bs = -Infinity;
  for (let k = 0; k < 220; k++) {
    const x = hasardEntier(8, M.W - 9), y = hasardEntier(8, M.H - 9);
    const i = idx(x, y);
    if (M.type[i] !== TY.HERBE && !(race === 'nain' && M.type[i] === TY.COLLINE)) continue;
    if (M.tailleIle[M.ile[i]] < 250) continue;
    let s = scoreSite(x, y, race);
    for (const p of pris) { const d = dist(p.x, p.y, x, y); if (d < 26) s -= (26 - d) * 6; }
    if (s > bs) { bs = s; best = { x, y }; }
  }
  return best;
}

function pasSimulation() {
  G.pas++;
  G.temps += TICK;
  if (G.ilesSales && G.pas % 10 === 0) calculerIles();
  majNature(TICK);
  majHabitants(TICK);
  Arenes.maj(TICK);
  majAmes(TICK);
  majAnimaux(TICK);
  majEngins(TICK);
  majProjectiles(TICK);
  majVillages(TICK);
  majRoyaumes(TICK);
  majBatiments(TICK);
  majBateaux(TICK);
  Chemins.traiter(14);
  if (G.pas % Math.round(AN / TICK / 4) === 0) {
    const h = G.stats.histo;
    const parRoy = {};
    for (const r of G.roys.values()) parRoy[r.id] = populationRoyaume(r);
    const z = Zombies.nombre();
    h.push({ t: G.temps, pop: G.habs.size, ani: G.anis.size - z, z, roys: parRoy });
    if (h.length > 800) h.splice(0, h.length - 800);
  }
}
