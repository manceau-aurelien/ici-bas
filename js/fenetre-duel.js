'use strict';
// ===== Ici-Bas · l'affichage d'un duel : portraits, barres de vie, crieur, et le pouce du ciel =====

const Duel = (() => {
  const $ = id => document.getElementById(id), ech = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  let vu = 0, tPort = 0;
  const GENRE = { champions: 'Duel de champions', prisonnier: 'Un prisonnier joue sa vie', visite: 'Défi entre villages' };
  function camp(f, c) {
    const h = f.h, g = Arenes.gloire(h), v = villageDe(h), r = royDe(h);
    return `<canvas width="120" height="146" data-p="${h.id}"></canvas><div class="du-i"><div class="du-n">${ech(h.prenom)} <span>${ech(h.nom)}</span></div><div class="du-s">${h.titre ? `« ${ech(h.titre)} » · ` : ''}${Combat.nomRang(h)} ${Math.round(Combat.niveau(h))} · 🏟️ ${Math.round(g.p)}</div><div class="du-v"><i class="lent"></i><i class="vif"></i></div><div class="du-o" style="--c:${h.captif ? h.captif.orig.coul : r ? r.couleur : '#999'}">${h.captif ? '⛓️ ' + (h.sexe === 'f' ? 'prisonnière' : 'prisonnier') : c.titre === h.id ? '👑 en titre' : v ? ech(v.nom) : ''}</div></div>`;
  }
  function maj(dt, actif) {
    const z = $('duel'); if (!z) return;
    let c = null; const cam = Rendu.cam;
    if (actif && Jeu.vitesse <= 3 && cam.z >= 26) for (const x of Arenes.actifs) { if (x.phase === 'appel') continue; const b = G.bats.get(x.arene); if (b && Math.abs(cam.x - b.x - 2.5) < 7 && Math.abs(cam.y - b.y - 2) < 5) { c = x; break; } }
    Duel.visible = !!c; document.body.classList.toggle('duel', !!c);
    if (!c) { if (vu) { vu = 0; z.classList.add('cache'); z.innerHTML = ''; } return; }
    if (vu !== c.id) {
      vu = c.id; tPort = 0; z.classList.remove('cache');
      z.innerHTML = `<div class="du-t"><div class="du-c">${camp(c.f[0], c)}</div><div class="du-m"><b>VS</b><small>${GENRE[c.genre]}</small></div><div class="du-c d">${camp(c.f[1], c)}</div></div><div class="du-com"></div><div class="du-pouce cache"><span>À toi de trancher, si tu veux :</span><button data-c="grace">👍 Grâce</button><button data-c="mort">👎 Achève</button></div>`;
      z.querySelector('.du-pouce').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || c.phase !== 'verdict' || c.ciel) return; c.ciel = b.dataset.c; const a = G.bats.get(c.arene); Effets.rayon(a.x + 2.5, a.y + 2.4); Son.jouer('voixciel'); z.querySelectorAll('.du-pouce button').forEach(x => x.classList.toggle('on', x === b)); G.vie.ciel[c.ciel === 'grace' ? 'bien' : 'mal'] += 0.5; });
    }
    c.f.forEach((f, i) => { const w = clamp(f.vie, 0, 1) * 100 + '%', e = z.querySelectorAll('.du-c')[i]; for (const b of e.querySelectorAll('.du-v i')) b.style.width = w; e.classList.toggle('rage', f.rage > 0); e.classList.toggle('ko', f.vie <= 0); e.querySelector('.vif').style.background = f.vie > 0.5 ? '#8fd06a' : f.vie > 0.25 ? '#e8c46a' : '#e56b5a'; });
    const com = z.querySelector('.du-com'); if (com.textContent !== c.com) { com.textContent = c.com; com.classList.remove('neuf'); void com.offsetWidth; com.classList.add('neuf'); }
    z.querySelector('.du-pouce').classList.toggle('cache', c.phase !== 'verdict');
    tPort -= dt; if (tPort <= 0) { tPort = 0.25; z.querySelectorAll('[data-p]').forEach((k, i) => { const h = c.f[i].h, r = royDe(h); Persos.portrait(k, h, r ? r.couleur : '#bbbbbb'); }); }
  }
  return { maj, visible: false };
})();
