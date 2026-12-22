'use strict';
// ===== Ici-Bas · les dirigeants, les guerres et les prisonniers en un coup d'œil (touche R), et la barre des guerres =====

const Dirigeants = (() => {
  let onglet = 'chefs';
  const ech = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lien = (h, t) => `<span class="lien" data-lien="hab:${h.id}">${ech(t || h.prenom + ' ' + h.nom)}</span>`;
  const lienR = r => `<span class="lien" data-lien="roy:${r.id}">${ech(r.nom)}</span>`;
  const point = c => `<i class="pt" style="background:${c}"></i>`;
  // les guerres en cours, une seule fois chacune ; a = celui qui mène
  function guerres() {
    const l = [];
    for (const r of G.roys.values()) for (const id of r.guerres) { const o = G.roys.get(id); if (!o || r.id > o.id) continue; const f = avantage(r, o); l.push(f >= 0 ? { a: r, b: o, f } : { a: o, b: r, f: -f }); }
    return l.sort((x, y) => (populationRoyaume(y.a) + populationRoyaume(y.b)) - (populationRoyaume(x.a) + populationRoyaume(x.b)));
  }
  const mene = f => f < 0.12 ? 'indécis' : f < 0.35 ? 'prend l\'avantage' : f < 0.6 ? 'domine' : 'écrase';
  const barre = (g) => `<div class="g-barre" title="${ech(g.a.nom)} ${mene(g.f)}"><i style="width:${50 + g.f * 46}%;background:${g.a.couleur}"></i><i style="flex:1;background:${g.b.couleur}"></i><b></b></div>`;
  const faits = (r, o) => { const b = (r.bilan && r.bilan[o.id]) || { tues: 0, pris: 0, vils: 0 }; return `<span title="Ennemis tués">⚔️ ${b.tues}</span><span title="Prisonniers faits">⛓️ ${b.pris}</span><span title="Villages pris">🏘️ ${b.vils}</span>`; };

  // ---------- la petite barre toujours visible quand une guerre est en cours ----------
  let html0 = '';
  function majBarre(visible) {
    const z = document.getElementById('guerres'); if (!z) return;
    const l = visible ? guerres().slice(0, 3) : [];
    const h = l.map(g => `<button type="button" data-guerres="1" title="Voir les guerres et les dirigeants (R)"><span class="ga">${point(g.a.couleur)}${ech(g.a.nom)}</span>${barre(g)}<span class="gb">${ech(g.b.nom)}${point(g.b.couleur)}</span></button>`).join('');
    if (h !== html0) { html0 = h; z.innerHTML = h; z.classList.toggle('cache', !h); document.body.style.setProperty('--guerres', l.length ? l.length * 30 + 6 + 'px' : '0px'); }
  }

  // ---------- la fenêtre ----------
  function arenes(r, vils) {
    const p = Arenes.prestigeRoy(r), l = vils.map(v => [v, Arenes.de(v)]).filter(x => x[1]); if (!l.length && p < 5) return '';
    return `<div class="d-ligne">🏟️ Prestige <b>${p}</b>${l.map(([v, b]) => { const c = b.champion && G.habs.get(b.champion.id); return ` · arène ${de_(ech(v.nom))}${c ? `, titre à ${lien(c)}${c.vil !== v.id && villageDe(c) ? ` (${ech(villageDe(c).nom)})` : ''}` : ''}`; }).join('')}</div>`;
  }
  function ongletChefs() {
    const roys = [...G.roys.values()].map(r => ({ r, f: puissanceRoy(r) })).sort((a, b) => b.f - a.f), max = Math.max(1, ...roys.map(x => x.f));
    if (!roys.length) return '<div class="vide">Aucun royaume pour l\'instant. Fais naître un peuple (onglet « Peuples ») : le premier village fera le premier souverain.</div>';
    return roys.map(({ r, f }, i) => {
      const s = G.habs.get(r.souverain), vils = villagesDe(r), cu = CULTURES[r.race], sold = soldatsDe(r).length, det = Captifs.detenus(r).length, per = Captifs.perdus(r).length, vas = vassauxDe(r), sz = r.suzerain && G.roys.get(r.suzerain);
      const conquis = vils.filter(v => v.joug), an = (r.souverains || []).length ? r.souverains[r.souverains.length - 1].debut : 1, exil = r.regence && G.habs.get(r.regence);
      const g = r.guerres.map(id => G.roys.get(id)).filter(Boolean).map(o => { const a = avantage(r, o); return `<div class="d-ligne d-guerre">⚔️ En guerre contre ${ech(leR(o))} : <b class="${a > 0.12 ? 'gagne' : a < -0.12 ? 'perd' : ''}">${a > 0.12 ? 'en train de gagner' : a < -0.12 ? 'en train de perdre' : 'rien n\'est joué'}</b></div>`; }).join('');
      const al = r.alliances.map(id => G.roys.get(id)).filter(Boolean).map(o => `<span class="rel alliance">🤝 ${ech(o.nom)}</span>`).join('');
      return `<div class="dirigeant${sz ? ' soumis' : ''}" style="--c:${r.couleur}">
        <div class="d-rang">${i + 1}</div>
        <canvas class="portrait" width="120" height="146" data-portrait="${s ? s.id : 0}" data-lien="hab:${s ? s.id : 0}"></canvas>
        <div class="d-corps">
          <div class="d-nom">${s ? lien(s) : '<i>trône vide</i>'}<canvas class="blason" width="80" height="96" data-blason="${r.id}"></canvas></div>
          <div class="sous">${s ? `${titreSouverain(r, s)} · ${Math.floor(age(s))} ans · ${Combat.nomRang(s).toLowerCase()} · règne depuis l'an ${an}` : 'Plus personne en âge de régner.'}</div>
          <div class="d-roy">${lienR(r)} <span class="sous">${accord(populationRoyaume(r), 'habitant')} · ${accord(vils.length, 'village')} · ${accord(sold, 'soldat')}</span></div>
          <div class="d-force" title="Puissance : soldats, équipement, savoir se battre et population"><i style="width:${Math.max(3, f / max * 100)}%"></i></div>
          <div class="d-traits"><span class="trait culture" title="${ech(cu.txt)}">${cu.ic} ${RACES[r.race].nom} : ${cu.nom.toLowerCase().replace(/([^x])$/, '$1s')}</span>${s ? s.traits.map(t => `<span class="trait" title="${ech(TRAITS[t].d)}">${nomTrait(s, t)}</span>`).join('') : ''}</div>
          ${sz ? `<div class="d-ligne soumis-l">⛓️ Soumis à ${lienR(sz)} depuis l'an ${r.soumisAn}, et lui paie tribut.</div>` : ''}
          ${vas.length || conquis.length ? `<div class="d-ligne">👑 Domine ${[...vas.map(o => `${lienR(o)} <small>(royaume soumis)</small>`), ...conquis.map(v => `<span class="lien" data-lien="vil:${v.id}">${ech(v.nom)}</span> <small>(pris ${v.joug.genre === 'f' ? 'à la' : 'au'} ${ech(v.joug.de)})</small>`)].join(', ')}.</div>` : ''}${det ? `<div class="d-ligne">⛓️ Détient <b>${accord(det, 'prisonnier')}</b>.</div>` : ''}
          ${arenes(r, vils)}
          ${per ? `<div class="d-ligne">🗝️ ${accord(per, 'des siens est prisonnier', 'des siens sont prisonniers').replace(/^1 des siens/, 'Un des siens')} ailleurs${exil ? `, dont ${lien(exil)}, qui portait la couronne` : ''}.</div>` : ''}
          ${g || al ? `<div>${g}${al}</div>` : ''}
          ${vils.length > 1 ? `<div class="sous d-chefs">Chefs de village : ${vils.filter(v => v.id !== r.capitale).map(v => { const c = G.habs.get(v.chef); return `${ech(v.nom)}${c ? ` (${lien(c, c.prenom)})` : ''}`; }).join(', ')}</div>` : ''}
        </div></div>`;
    }).join('');
  }
  function ongletGuerres() {
    const l = guerres(), p = (G.guerresPassees || []).slice().reverse().slice(0, 14);
    const nom = x => `${point(x.coul)}${G.roys.has(x.id) ? `<span class="lien" data-lien="roy:${x.id}">${ech(x.nom)}</span>` : ech(x.nom)}`;
    return `<h4>En ce moment</h4>${l.map(g => { const m = (g.a.motifs && g.a.motifs[g.b.id]) || (g.b.motifs && g.b.motifs[g.a.id]), an = Math.floor((g.a.debutGuerre[g.b.id] || G.temps) / AN) + 1; return `<div class="guerre"><div class="g-tete"><b>${point(g.a.couleur)}${lienR(g.a)}</b><em>${g.f < 0.12 ? 'personne ne l\'emporte' : mene(g.f)}</em><b>${lienR(g.b)}${point(g.b.couleur)}</b></div>${barre(g)}<div class="g-faits"><div>${faits(g.a, g.b)}</div><small>depuis l'an ${an}${m ? ` · ${ech(m)}` : ''}</small><div>${faits(g.b, g.a)}</div></div></div>`; }).join('') || '<div class="vide">Aucune guerre. Profites-en, ça ne dure pas.</div>'}
      <h4>Guerres passées</h4>${p.map(g => { const v = g.gagnant === g.a.id ? g.a : g.gagnant === g.b.id ? g.b : null, d = v === g.a ? g.b : g.a; return `<div class="ligne-info"><span>${g.fin === 'soumission' ? `${nom(v)} a soumis ${nom(d)}` : g.fin === 'chute' ? `${nom(v)} a fait tomber ${nom(d)}` : v ? `${nom(v)} l'a emporté sur ${nom(d)}` : `${nom(g.a)} et ${nom(g.b)} : paix sans vainqueur`}</span><span class="sous">an ${g.an0}${g.an1 > g.an0 ? ` à ${g.an1}` : ''}</span></div>`; }).join('') || '<div class="vide">Aucune, pour l\'instant.</div>'}`;
  }
  function ongletCaptifs() {
    const l = Captifs.liste(); if (!l.length) return '<div class="vide">Aucun prisonnier. Quand deux royaumes se battent, un vaincu peut se rendre au lieu de mourir.</div>';
    const par = new Map(); for (const h of l) { if (!par.has(h.captif.roy)) par.set(h.captif.roy, []); par.get(h.captif.roy).push(h); }
    return [...par].map(([id, hs]) => { const r = G.roys.get(id); if (!r) return ''; const cu = CULTURES[r.race];
      return `<h4>${point(r.couleur)}${lienR(r)} · ${accord(hs.length, 'prisonnier')}</h4><div class="sous" style="margin-bottom:4px">${{ arene: 'Chez les Orques, ils travaillent jusqu\'à gagner leur liberté dans l\'arène.', rancon: 'Chez les Humains, on attend une rançon.', dette: 'Chez les Nains, ils paient une dette, puis repartent libres.', grace: 'Chez les Sylvains, on les soigne, puis on les laisse partir.' }[cu.sort]}</div>
        ${hs.map(h => { const v = G.vils.get(h.captif.vil), c = h.captif; return `<div class="ligne-info"><span>${c.roi ? '👑 ' : ''}${lien(h)} <span class="sous">${RACES[h.race][h.sexe === 'f' ? 'singF' : 'sing'].toLowerCase()}${c.orig.nomVil ? ` de ${ech(c.orig.nomVil)}` : ''}</span></span><span class="sous">${c.etat === 'route' ? 'en route' : c.etat === 'fuite' ? 's\'évade !' : v ? 'à ' + ech(v.nom) : ''} · depuis l'an ${c.an}</span></div>`; }).join('')}`; }).join('');
  }
  function remplir(z, force) {
    const n = Captifs.liste().length, g = guerres().length;
    const html = `<div class="filtres">${[['chefs', '👑 Dirigeants'], ['guerres', `⚔️ Guerres${g ? ` (${g})` : ''}`], ['captifs', `⛓️ Prisonniers${n ? ` (${n})` : ''}`]].map(([k, t]) => `<button data-do="${k}" class="${onglet === k ? 'on' : ''}">${t}</button>`).join('')}</div><div class="d-liste">${{ chefs: ongletChefs, guerres: ongletGuerres, captifs: ongletCaptifs }[onglet]()}</div>`;
    if (!force && z._d === html) return;
    const y = z._d ? z.scrollTop : 0; z._d = html; z.innerHTML = html; z.scrollTop = y;
    z.querySelectorAll('[data-do]').forEach(b => b.addEventListener('click', () => { onglet = b.dataset.do; Son.jouer('clic'); remplir(z, true); z.scrollTop = 0; }));
    z.querySelectorAll('[data-blason]').forEach(c => { const r = G.roys.get(+c.dataset.blason); if (r) Interface.dessinerBlason(c, r); });
    z.querySelectorAll('[data-portrait]').forEach(c => { const h = G.habs.get(+c.dataset.portrait); if (h) { const r = royDe(h); Persos.portrait(c, h, r ? r.couleur : '#bbbbbb'); } });
  }
  return { remplir, majBarre, guerres, aller(k) { onglet = k; } };
})();
