'use strict';
// ===== Ici-Bas · la fenêtre « Évolution » : où en est chaque village, comment il en est arrivé là, et son album photo =====

const Evolution = (() => {
  const $ = id => document.getElementById(id), ech = s => Interface.echapper(s);
  let choisi = 0, vue = 'arbre', defile = null, photo = -1;

  const force = v => Equipement.puissance(v);
  const moyenne = (l, g) => l.length ? l.reduce((s, h) => s + Equipement.rangDe(h, g), 0) / l.length : 0;

  // --- une ligne par village : on compare d'un coup d'œil ---
  function comparer() {
    const vils = [...G.vils.values()].filter(v => v.savoirs).sort((a, b) => Savoirs.age(b) - Savoirs.age(a) || Object.keys(b.savoirs).length - Object.keys(a.savoirs).length);
    const max = Math.max(1, ...vils.map(force));
    return vils.map(v => {
      const r = G.roys.get(v.roy), a = AGES[Savoirs.age(v)], n = Object.keys(v.savoirs).length, vo = VOIES[v.voie], m = v.enceinte ? Defenses.solidite(v) : 0, nm = Savoirs.rang(v, 'mur');
      return `<button class="ev-vil ${v.id === choisi ? 'on' : ''}" data-ev="${v.id}"><i style="background:${r ? r.couleur : '#888'}"></i><span class="nom">${ech(v.nom)}<small>${RACES[v.race].nom} · ${v.membres.size} hab.</small></span>
        <span class="age" style="--c:${a.coul}" title="${a.nom}">${a.ic} ${a.nom.replace(/^Âge (de la |de l'|du |des |de )/, '')}</span>
        <span class="voie" title="${vo ? premiereMaj(vo.nom) + ' : ' + ech(v.voiePourquoi || vo.txt) : ''}">${vo ? vo.ic : '·'}</span>
        <span class="barre" title="${n} savoirs sur ${SAVOIRS.length}"><b style="width:${n / SAVOIRS.length * 100}%"></b><em>${n}</em></span>
        <span class="barre rouge" title="Force des soldats"><b style="width:${force(v) / max * 100}%"></b><em>⚔️ ${membresDe(v).filter(h => h.metier === 'soldat').length}</em></span>
        <span class="mur" title="${nm ? premiereMaj(Defenses.nomMur(v, nm)) : 'Pas d\'enceinte'}">${m > 0.3 ? ['', '🪵', '🧱', '🏰'][nm] + ' ' + Math.round(m * 100) + ' %' : '—'}</span></button>`;
    }).join('') || '<div class="vide">Aucun village pour l\'instant.</div>';
  }

  // --- l'arbre : trois branches, six âges ---
  function arbre(v) {
    const a = Savoirs.age(v), pos = new Set(Savoirs.possibles(v).map(s => s.id)), rq = v.recherche;
    const col = ag => SAVOIRS.filter(s => s.age === ag);
    let h = '<div class="ev-arbre"><div class="ev-lig tete"><span></span>' + AGES.slice(1).map((x, i) => `<span class="${i + 1 <= a ? 'su' : ''}" style="--c:${x.coul}">${x.ic} ${x.nom.replace(/^Âge (de la |de l'|du |des |de )/, '')}</span>`).join('') + '</div>';
    for (const [k, vo] of [['att', VOIES.lame], ['def', VOIES.bouclier], ['vie', VOIES.foyer]]) {
      h += `<div class="ev-lig ${VOIES[v.voie] && VOIES[v.voie].b === k ? 'voie' : ''}"><span class="br">${vo.ic}<small>${{ att: 'Attaquer', def: 'Se défendre', vie: 'Mieux vivre' }[k]}</small></span>`;
      for (let g = 1; g <= 5; g++) h += '<div>' + col(g).filter(s => s.b === k).map(s => {
        const o = v.savoirs[s.id], en = rq && rq.id === s.id, p = en ? clamp(rq.pts / Savoirs.cout(v, s), 0, 1) : 0;
        const d = o ? (o.par ? `Trouvé par ${o.par}, an ${o.an}` : o.pris ? `Pris à ${o.pris}, an ${o.an}` : o.de ? `Venu de ${o.de}, an ${o.an}` : 'Connu depuis longtemps') : en ? `En train de chercher : ${Math.round(p * 100)} %` : pos.has(s.id) ? 'À leur portée' : 'Il leur manque : ' + (s.pre.filter(q => !v.savoirs[q]).map(q => Savoirs.nomMin(q, v.race)).join(', ') || 'd\'autres savoirs de leur âge');
        return `<div class="ev-sav ${o ? 'su' : en ? 'encours' : pos.has(s.id) ? 'proche' : ''} ${o && o.premier ? 'premier' : ''}" style="--p:${Math.round(p * 100)}%" title="${ech(Savoirs.nom(s, v.race))}\n${ech(s.effet)}\n${ech(d)}${o && o.premier ? '\nPremier village au monde !' : ''}"><span>${s.ic}</span>${ech(Savoirs.nom(s, v.race).replace(/^(Les? |La |L')/, x => ''))}</div>`;
      }).join('') + '</div>';
      h += '</div>';
    }
    return h + '</div>';
  }
  function resume(v) {
    const a = Savoirs.age(v), vo = VOIES[v.voie], rq = v.recherche && SAV[v.recherche.id], sold = membresDe(v).filter(h => h.metier === 'soldat'), trav = membresDe(v).filter(h => estAdulte(h) && !estVieux(h) && h.metier !== 'soldat');
    const mots = (x, l) => l[Math.min(l.length - 1, Math.round(x))], nm = Savoirs.rang(v, 'mur'), tours = v.bats.map(id => G.bats.get(id)).filter(b => b && b.type === 'tour' && b.prog >= 1);
    const armes = {}; for (const h of sold) { const o = h.eq && h.eq.arme, n = o ? Equipement.nomObjet(h, 'arme', o).toLowerCase() : 'gourdin'; armes[n] = (armes[n] || 0) + 1; }
    const nommees = membresDe(v).filter(h => h.eq && h.eq.arme && h.eq.arme.nom);
    return `<div class="ev-resume"><div class="gros" style="--c:${AGES[a].coul}"><span>${AGES[a].ic}</span><div><b>${AGES[a].nom}</b><small>${ech(v.nom)}, ${RACES[v.race].nom.toLowerCase()}</small></div></div>
      ${vo ? `<div>${vo.ic} <b>${premiereMaj(vo.nom)}</b> : ${ech(v.voiePourquoi || vo.txt)}.</div>` : ''}
      ${rq ? `<div>💡 On cherche <b>${ech(Savoirs.nomMin(rq, v.race))}</b> <span class="mini"><i style="width:${clamp(v.recherche.pts / Savoirs.cout(v, rq), 0, 1) * 100}%"></i></span></div>` : ''}
      <div>🧱 ${v.enceinte && Defenses.solidite(v) > 0.05 ? `${premiereMaj(Defenses.nomMur(v, Math.max(1, nm)))} : ${v.enceinte.cases.length} pas de tour, ${accord(v.enceinte.portes.length, 'porte')}${v.enceinte.finie ? '' : `, ${Math.round(Defenses.solidite(v) * 100)} % debout`}` : 'Aucun mur'}${tours.length ? ` · ${accord(tours.length, 'tour')}${tours.some(b => b.niv > 1) ? ' à canon' : tours.some(b => b.niv) ? ' à baliste' : ''}` : ''}</div>
      <div>⚔️ ${sold.length ? `${accord(sold.length, 'soldat')} : ${Object.entries(armes).map(([k, n]) => (n > 1 ? n + ' × ' : '') + k).join(', ')} ; ${mots(moyenne(sold, 'armure'), ['sans armure', 'en cuir', v.race === 'sylvain' ? 'en écorce' : 'en mailles', v.race === 'sylvain' ? 'en bois-fer' : 'en plates'])}` : 'Aucun soldat'}</div>
      <div>🔨 Outils : ${mots(moyenne(trav, 'outil'), ['de bois', 'de pierre', 'de fer', 'd\'acier'])}</div>
      ${nommees.length ? `<div>🗡️ ${nommees.map(h => `« ${ech(h.eq.arme.nom)} », portée par <span class="lien" data-lien="hab:${h.id}">${ech(h.prenom)}</span>`).join(' · ')}</div>` : ''}</div>`;
  }
  function frise(v) {
    const l = (v.frise || []).slice().reverse();
    return `<div class="ev-frise">${l.map(f => `<div class="${f.imp ? 'imp' : ''}"><span>An ${f.an}</span><i>${f.ic}</i>${ech(f.txt)}</div>`).join('') || '<div class="vide">Leur histoire commence à peine.</div>'}<div><span>An ${Math.floor(v.fondation / AN) + 1}</span><i>🏕️</i>Fondation ${de_(ech(v.nom))}.</div></div>`;
  }
  function album(v) {
    const l = v.album || []; if (!l.length) return '<div class="vide">L\'album est vide : la première photo se prendra bientôt.</div>';
    if (photo < 0 || photo >= l.length) photo = l.length - 1;
    const p = l[photo];
    return `<div class="ev-album"><div class="grande"><img src="${p.img}" alt=""><div class="cap"><b>An ${p.an}</b> ${ech(p.txt)} · ${p.pop} hab.</div></div>
      <div class="rangee"><button class="btn or" data-ev-def="1">${defile ? '⏸ Arrêter' : '▶ Voir passer les âges'}</button><span class="sous">${accord(l.length, 'photo')}, toujours prise${l.length > 1 ? 's' : ''} du même endroit.</span></div>
      <div class="bande">${l.map((q, i) => `<button data-ev-ph="${i}" class="${i === photo ? 'on' : ''}"><img src="${q.img}" alt=""><span>An ${q.an}</span></button>`).join('')}</div></div>`;
  }

  function remplir(z) {
    const vils = [...G.vils.values()]; if (!G.vils.has(choisi)) choisi = (vils.sort((a, b) => b.membres.size - a.membres.size)[0] || {}).id || 0;
    const v = G.vils.get(choisi);
    const corps = v && v.savoirs ? `${resume(v)}<div class="filtres ev-ongl">${[['arbre', '💡 Savoirs'], ['album', '📷 Album'], ['frise', '📜 Son histoire']].map(([k, n]) => `<button data-ev-vue="${k}" class="${vue === k ? 'on' : ''}">${n}</button>`).join('')}<button data-lien="vil:${v.id}">📍 Aller voir</button></div>${vue === 'arbre' ? arbre(v) : vue === 'album' ? album(v) : frise(v)}` : '';
    const html = `<div class="ev"><div class="ev-liste">${comparer()}</div><div class="ev-corps">${corps}</div></div>`;
    if (z._ev === html && z.querySelector('.ev')) return;
    const h1 = z.querySelector('.ev-liste'), h2 = z.querySelector('.ev-corps'), s1 = h1 ? h1.scrollTop : 0, s2 = h2 ? h2.scrollTop : 0;
    z._ev = html; z.innerHTML = html; z.querySelector('.ev-liste').scrollTop = s1; z.querySelector('.ev-corps').scrollTop = s2;
    if (!z._evOk) { z._evOk = true; z.addEventListener('click', clic); }
  }
  function clic(e) {
    const b = e.target.closest('[data-ev],[data-ev-vue],[data-ev-ph],[data-ev-def]'); if (!b) return;
    if (b.dataset.ev) { choisi = +b.dataset.ev; photo = -1; arreter(); }
    if (b.dataset.evVue) { vue = b.dataset.evVue; arreter(); }
    if (b.dataset.evPh) { photo = +b.dataset.evPh; arreter(); }
    if (b.dataset.evDef) { if (defile) arreter(); else { photo = 0; defile = setInterval(() => { const v = G.vils.get(choisi), n = v && v.album ? v.album.length : 0; if (!n || vue !== 'album' || Interface.fenetre !== 'evolution') { arreter(); return; } if (photo >= n - 1) { arreter(); remplir($('fenCorps')); return; } photo++; remplir($('fenCorps')); }, 1100); } }
    Son.jouer('clic'); remplir($('fenCorps'));
  }
  function arreter() { if (defile) clearInterval(defile); defile = null; }
  function ouvrir(id, v) { choisi = id || choisi; if (v) vue = v; photo = -1; }

  // --- dans la fiche d'un habitant : ce qu'il porte ---
  function equipement(h) {
    const e = h.eq || {}, l = [];
    for (const [g, ic] of [['arme', '⚔️'], ['armure', '🛡️'], ['outil', '🔨']]) {
      const o = e[g]; if (!o || (g === 'outil' && h.metier === 'soldat') || !o.r) continue;
      const d = [o.par ? 'forgé' + (/^une/.test(Equipement.nomObjet(h, g, o, true)) ? 'e' : '') + ' par ' + o.par : '', o.an ? `an ${o.an}` : ''].filter(Boolean).join(', ');
      l.push(`<div class="la"><span>${ic}</span><div>${o.nom ? `<b>« ${ech(o.nom)} »</b>, ${ech(Equipement.nomObjet(h, g, o).toLowerCase())}` : ech(Equipement.nomObjet(h, g, o))}<small>${ech(d)}${o.hist && o.hist.length > 1 ? ` · portée avant par ${ech(o.hist.slice(0, -1).map(x => x.nom).join(', '))}` : ''}</small></div></div>`);
    }
    return l.join('');
  }
  return { remplir, ouvrir, arreter, equipement };
})();
