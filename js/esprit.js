'use strict';
// ===== Ici-Bas · l'esprit : ce qu'un habitant croit, ce qu'il décide, ce qui le préoccupe =====
// h.ame.esprit = { conf: confiance en ta parole (0 à 100), buts: résolutions durables, croit: ce qu'on lui a dit et qu'il attend de voir,
//   soi: image de lui-même, dits: tes paroles et leurs suites, exp: métiers appris, file: ce qu'il lui reste à faire, dial: où en est la conversation }
// Tout est fait d'objets simples (sauvegardables). Rien ici ne touche à l'écran.

const Esprit = (() => {
  const E = accordE, maj = premiereMaj;
  const G_ = (u, m, f) => u.sexe === 'f' ? f : m;
  const L = (txt, g = '', e = '', ton = '') => ({ txt, g, e, ton });

  function de(h) {
    const a = Ame.de(h);
    return a.esprit || (a.esprit = { conf: clamp(30 + a.foi * 0.25 + (a.voix ? 8 : 0), 15, 70), buts: [], croit: [], soi: {}, dits: [], exp: {}, file: [], dial: null, nom: '', souci: null });
  }
  const lire = h => h && h.ame && h.ame.esprit;
  function confier(h, d) { const e = de(h); e.conf = clamp(e.conf + (d > 0 ? d * (1 - e.conf / 160) : d), 0, 100); }

  // ================= les résolutions =================
  const metierDe = (h, m) => METIERS[m][h.sexe === 'f' ? 1 : 0].toLowerCase();
  const nomDe = id => { const u = G.habs.get(id) || G.morts.get(id); return u ? u.prenom : 'quelqu\'un'; };
  const traitDe = (h, t) => nomTrait(h, t).toLowerCase();
  const TEXTES = { // à l'infinitif : « veiller sur Emma »
    proteger: (h, b) => 'veiller sur ' + nomDe(b.qui), metier: (h, b) => 'être ' + metierDe(h, b.m), paix: () => 'ne plus jamais se battre', ami: (h, b) => `gagner l'amitié ${de_(nomDe(b.qui))}`, eviter: (h, b) => 'éviter ' + nomDe(b.qui),
    aimer: (h, b) => 'gagner le cœur ' + de_(nomDe(b.qui)), reconcilier: (h, b) => 'faire la paix avec ' + nomDe(b.qui), chef: h => 'mener ' + (villageDe(h) ? villageDe(h).nom : 'les siens'), fonder: () => 'fonder un village', enfant: () => 'agrandir la famille', pas_enfant: () => 'ne plus avoir d\'enfant',
    caractere: (h, b) => 'devenir ' + traitDe(h, b.tr), reve: () => 'aller au bout de son rêve', prier: () => 'prier chaque jour', travailler: () => 'travailler davantage', reposer: () => 'prendre le temps de vivre', engranger: () => 'remplir le grenier', rester: h => 'ne jamais quitter ' + (villageDe(h) ? villageDe(h).nom : 'les siens'),
    seul: h => 'vivre seul' + E(h), transmettre: (h, b) => `apprendre son métier à ${nomDe(b.qui)}`, vivre: () => 'vivre chaque jour comme si c\'était le dernier', manie: (h, b) => 'arrêter une vieille manie', nourrir: (h, b) => `partager son pain avec ${nomDe(b.qui)}`
  };
  const texteBut = (h, b) => (TEXTES[b.id] || (() => b.id))(h, b);
  function but(h, id, qui) {
    const e = lire(h); if (!e || !e.buts.length) return null;
    for (const b of e.buts) if (b.id === id && (!qui || b.qui === qui)) return b;
    return null;
  }
  const OPPOSES = { proteger: 'eviter', eviter: 'proteger ami reconcilier aimer', ami: 'eviter', aimer: 'eviter seul', reconcilier: 'eviter', enfant: 'pas_enfant', pas_enfant: 'enfant', travailler: 'reposer', reposer: 'travailler', rester: 'fonder', fonder: 'rester', seul: 'aimer' };
  function prendre(h, b) { // une résolution chasse celle qui dit le contraire
    const e = de(h);
    e.buts = e.buts.filter(x => !(x.id === b.id && (x.qui || 0) === (b.qui || 0)) && !(b.id === 'metier' && x.id === 'metier') && !(b.id === 'caractere' && x.id === 'caractere') && !((OPPOSES[b.id] || '').split(' ').includes(x.id) && (!x.qui || !b.qui || x.qui === b.qui))
      && !(b.id === 'metier' && b.m === 'soldat' && x.id === 'paix') && !(b.id === 'paix' && x.id === 'metier' && x.m === 'soldat'));
    const n = Object.assign({ qui: 0, an: annee(), t: G.temps, src: 'soi', n: 0, dur: '' }, b);
    e.buts.push(n);
    while (e.buts.length > 5) { let k = e.buts.findIndex(x => x.src === 'soi' && x !== n); if (k < 0) k = e.buts.findIndex(x => !x.serment && x !== n); e.buts.splice(Math.max(0, k), 1); }
    return n;
  }
  function lacher(h, b) { const e = lire(h); if (e) e.buts = e.buts.filter(x => x !== b); }
  // une résolution tenue jusqu'au bout
  function tenu(h, b, txt, o = {}) {
    lacher(h, b); h.humeur = Math.min(100, h.humeur + 10); Ame.emouvoir(h, 'fierte', 6);
    if (o.souvenir) Ame.souvenir(h, 'but', o.souvenir, 7, { qui: b.qui });
    if (b.src === 'ciel') { h.ame.foi = Math.min(100, h.ame.foi + 5); suite(h, b.acte || b.id, txt, o); }
  }

  // ================= tes paroles et leurs suites =================
  function noterDit(h, txt, id, res) { const e = de(h); e.dits.push({ an: annee(), t: G.temps, txt: txt.length > 90 ? txt.slice(0, 88).trim() + '…' : txt, id: id || '', res: res || '', suite: [] }); if (e.dits.length > 12) { const k = e.dits.findIndex(d => !d.suite.length); e.dits.splice(k >= 0 ? k : 0, 1); } return e.dits[e.dits.length - 1]; }
  // quelque chose est arrivé à cause de ce que tu as dit : il te le raconte
  function suite(h, id, txt, o = {}) {
    const e = de(h), d = [...e.dits].reverse().find(x => x.id === id) || e.dits[e.dits.length - 1];
    if (d && txt) { d.suite.push({ an: annee(), txt }); if (d.suite.length > 3) d.suite.shift(); }
    if (o.dit !== false && !h.dedans && !h.parole) Ame.dire(h, txt, { ton: 'dit' });
    if (typeof Interface !== 'undefined' && Interface.retour) Interface.retour(h, txt, o);
  }

  // ================= ce qu'il croit =================
  // à quel point une parole pèse, selon qui parle
  function credit(h, src) {
    if (src === 'soi') return 70;
    if (src === 'ciel') { const e = de(h), a = h.ame; return clamp(e.conf * 0.72 + a.foi * 0.28 + a.crainte * 0.08 - (aTrait(h, 'sage') ? 4 : 0) - (aTrait(h, 'grincheux') ? 7 : 0) + (estEnfant(h) ? 14 : 0), 0, 100); }
    const u = G.habs.get(src); return u ? clamp(46 + Ame.sentiment(h, u) * 0.45 + (aTrait(u, 'sage') ? 8 : 0) - (u.ame.manie === 'exagere' ? 14 : 0), 0, 100) : 40;
  }
  function croire(h, c) {
    const e = de(h); e.croit = e.croit.filter(x => !(x.id === c.id && (x.qui || 0) === (c.qui || 0) && (x.quoi || '') === (c.quoi || '')));
    const n = Object.assign({ qui: 0, quoi: '', src: 'ciel', an: annee(), t: G.temps, lim: G.temps + AN * 2, v0: 0, etat: '' }, c);
    e.croit.push(n); if (e.croit.length > 6) e.croit.shift(); return n;
  }
  const croit = (h, id, quoi) => { const e = lire(h); return e && e.croit.find(c => c.id === id && (!quoi || c.quoi === quoi) && !c.etat) || null; };
  const TX_CROIT = {
    danger: c => ({ zombie: 'les morts se lèvent', loup: 'un loup rôde', ours: 'un ours rôde', feu: 'le feu menace', famine: 'la faim approche', maladie: 'la maladie approche', ciel: 'le ciel va se fâcher', pluie: 'la pluie arrive', guerre: 'la guerre approche', danger: 'un danger approche' })[c.quoi] || 'un danger approche',
    tu_mourir: () => 'sa fin est proche', tu_guerir: () => 'il va guérir', tu_enfant: () => 'un enfant va venir', tu_amour: () => 'quelqu\'un l\'attend quelque part', tu_chef: () => 'son heure viendra', aime_toi: c => `${nomDe(c.qui)} l'aime`, mal: c => `${nomDe(c.qui)} lui ment`, tresor: c => `il y a ${{ or: 'de l\'or', fer: 'du fer', poisson: 'du poisson', baies: 'des baies', gibier: 'du gibier', pierre: 'de la pierre', terre: 'une bonne terre' }[c.quoi]} quelque part`,
    promesse: c => ({ pluie: 'tu feras pleuvoir', guerison: 'tu apporteras une guérison', nourriture: 'tu donneras du pain', paix: 'tu arrêteras la guerre', amour: 'tu lui trouveras quelqu\'un', enfant: 'tu lui donneras un enfant', protection: 'tu veilles sur lui', retour: 'tu reviendras lui parler', signe: 'tu lui feras un signe' })[c.quoi] || 'tu tiendras parole'
  };
  const texteCroyance = (h, c) => { let t = (TX_CROIT[c.id] || (() => ''))(c); if (h.sexe === 'f') t = t.replace(/^il va/, 'elle va').replace('sur lui', 'sur elle'); return t; };
  // est-ce arrivé ? true, false, ou null tant qu'on ne sait pas
  function verdict(h, c) {
    const v = villageDe(h), r = royDe(h), fini = G.temps > c.lim;
    const pres = re => { for (const a of G.anis.values()) if (re.test(a.esp) && !a.mort && dist2(a.x, a.y, v ? v.x : h.x, v ? v.y : h.y) < ((v ? v.rayon : 5) + 3) ** 2) return true; return false; };
    let ok = false;
    if (c.id === 'danger') switch (c.quoi) {
      case 'loup': ok = pres(/loup/) || G.chronique.slice(-30).some(e => e.t > c.t && /un loup/.test(e.texte)); break; case 'zombie': ok = !!(v && v.menace) || pres(/zombie/); break; case 'ours': ok = pres(/ours/); break;
      case 'feu': ok = !!v && v.feux > 0; break; case 'famine': ok = !!v && v.res.nourriture < v.membres.size * 0.5; break; case 'maladie': ok = !!v && membresDe(v).some(u => u.malade > 0); break;
      case 'ciel': ok = G.vie.ciel.mal > c.v0 + 0.5; break; case 'pluie': ok = G.meteo.pluie > 0.3; break; case 'guerre': ok = !!r && r.guerres.length > c.v0; break;
      default: ok = (!!v && (v.feux > 0 || v.res.nourriture < v.membres.size * 0.4)) || (!!r && r.guerres.length > c.v0) || pres(/loup|ours|zombie/);
    } else switch (c.id) {
      case 'tu_guerir': ok = !h.malade && h.pv > h.pvMax * 0.7; break; case 'tu_enfant': ok = h.enfants.length > c.v0; break; case 'tu_amour': ok = !!h.conjoint; break; case 'tu_chef': ok = !!v && v.chef === h.id; break;
      case 'promesse': switch (c.quoi) {
        case 'pluie': ok = G.meteo.pluie > 0.25; break; case 'guerison': { const u = G.habs.get(c.qui) || h; ok = !u.malade && u.pv > u.pvMax * 0.7; break; } case 'nourriture': ok = !!v && v.res.nourriture > c.v0 + 15; break;
        case 'paix': ok = !r || !r.guerres.length; break; case 'amour': ok = !!h.conjoint; break; case 'enfant': ok = h.enfants.length > c.v0; break; case 'signe': ok = G.vie.ciel.bien > c.v0 + 0.4; break;
        case 'protection': return G.vie.ciel.mal > c.v0 + 1 ? false : fini ? true : null; case 'retour': return h.ame.voix > c.v0 ? true : fini ? false : null;
      } break;
      default: return fini ? undefined : null; // on ne saura jamais : on oublie
    }
    return ok ? true : fini ? false : null;
  }
  const AVAIT = { danger: c => 'Tu avais prévenu : ' + TX_CROIT.danger(c) + '.', tu_guerir: () => 'Tu avais dit que je guérirais.', tu_enfant: () => 'Tu l\'avais dit : un enfant.', tu_amour: () => 'Tu avais dit que quelqu\'un viendrait.', tu_chef: () => 'Tu l\'avais dit. Moi, je n\'y croyais pas.' };
  function trancher(h, c, ok) {
    c.etat = ok ? 'vrai' : 'faux'; c.fin = annee(); const e = de(h); e.croit = e.croit.filter(x => x !== c);
    if (c.src !== 'ciel') { const u = G.habs.get(c.src); if (u) Ame.attacher(h, u, ok ? 8 : -8); return; }
    const p = c.id === 'promesse';
    confier(h, ok ? (p ? 18 : 15) : (p ? -20 : -13)); h.ame.foi = clamp(h.ame.foi + (ok ? 9 : -6), 0, 100);
    if (c.id === 'danger' && !ok && c.quoi !== 'guerre' && c.quoi !== 'famine') return; // un danger qui n'est pas venu : on n'en fait pas une histoire
    let t;
    if (p) t = ok ? { pluie: 'Il pleut. Tu l\'avais promis, et il pleut.', guerison: `${c.qui && c.qui !== h.id ? nomDe(c.qui) + ' va mieux' : 'Je vais mieux'}. Tu as tenu parole.`, nourriture: 'Il y a du pain. Tu avais dit qu\'il y en aurait.', paix: 'La guerre est finie. Tu l\'avais promis.', amour: 'Tu m\'avais promis quelqu\'un. C\'était donc vrai.', enfant: 'Tu m\'avais promis un enfant. Merci.', protection: 'Il ne m\'est rien arrivé. C\'était toi, hein ?', retour: 'Tu es revenu. Tu l\'avais dit.', signe: 'Le signe. Je l\'ai vu.' }[c.quoi]
      : { pluie: 'Il n\'a jamais plu. Tu avais promis.', guerison: `J'ai attendu la guérison${c.qui && c.qui !== h.id ? ' ' + de_(nomDe(c.qui)) : ''}. J'attends encore.`, nourriture: 'J\'ai regardé le grenier tous les matins. Tu avais promis du pain.', paix: 'On se bat toujours. Tu avais promis.', amour: 'Je mange toujours seul' + E(h) + '. Tu avais promis.', enfant: 'Le petit lit est toujours vide. Tu avais promis.', protection: 'Tu avais dit que tu me protégerais. Et c\'est tombé du ciel.', retour: 'Tu avais dit que tu reviendrais. J\'ai attendu.', signe: 'J\'ai guetté ton signe. Rien.' }[c.quoi];
    else t = ok ? (AVAIT[c.id] || (() => 'Tu avais raison.'))(c) : { danger: 'Tu avais annoncé un malheur. Rien n\'est venu. Je ne dors plus, moi.', tu_enfant: 'Tu avais parlé d\'un enfant. J\'ai arrêté de compter.', tu_amour: 'Tu avais dit que quelqu\'un viendrait. Personne n\'est venu.', tu_mourir: `Tu avais dit que j'allais mourir. Je suis encore là. Et j'ai donné toutes mes affaires !`, tu_chef: 'Chef, moi ? Tu t\'es trompé.', tu_guerir: 'Tu avais dit que je guérirais.' }[c.id] || 'Tu t\'étais trompé.';
    Ame.souvenir(h, ok ? 'parole' : 'mensonge', ok ? t : t, ok ? 7 : -6); Ame.emouvoir(h, ok ? 'emerveille' : 'tristesse', 6);
    if (ok && (p || c.id !== 'danger') || ok && ['guerre', 'famine', 'ciel'].includes(c.quoi)) ajouterBio(h, p ? `Le ciel lui avait fait une promesse, et l'a tenue.` : 'Le ciel l\'avait prévenu' + E(h) + '. C\'est arrivé.');
    suite(h, c.acte || c.id, t, { mal: !ok });
  }

  // ================= son caractère change =================
  function changerTrait(h, tr, par) {
    if (h.traits.includes(tr)) return false;
    const op = TRAITS[tr].o; const avant = op && h.traits.includes(op) ? op : '';
    if (avant) h.traits = h.traits.map(t => t === avant ? tr : t); else { h.traits = h.traits.concat([tr]); if (h.traits.length > 4) h.traits.shift(); }
    if (tr === 'robuste') h.pvMax *= 1.3;
    ajouterBio(h, avant ? `N'est plus ${traitDe(h, avant)} : ${G_(h, 'il', 'elle')} est devenu${E(h)} ${traitDe(h, tr)}${par === 'ciel' ? ', à force de t\'entendre' : ''}.` : `Est devenu${E(h)} ${traitDe(h, tr)}${par === 'ciel' ? ', à force de t\'entendre' : ''}.`);
    noter(`${nomComplet(h)} n'est plus ${G_(h, 'le même', 'la même')} : ${G_(h, 'le', 'la')} voilà ${traitDe(h, tr)}${avant ? `, ${G_(h, 'lui', 'elle')} qui était ${traitDe(h, avant)}` : ''}.`, { type: 'exploit', x: h.x, y: h.y, qui: [h.id] });
    aVoir(h.x, h.y, [h.id], `${h.prenom} est devenu${E(h)} ${traitDe(h, tr)}.`, 3);
    return true;
  }
  // ce qu'on lui répète finit par être vrai
  function image(h, tr, w, src) {
    const e = de(h), op = TRAITS[tr].o; e.soi[tr] = clamp((e.soi[tr] || 0) + w, 0, 100); if (op && e.soi[op]) e.soi[op] = Math.max(0, e.soi[op] - w);
    if (e.soi[tr] >= 60 && !h.traits.includes(tr)) { e.soi[tr] = 20; if (changerTrait(h, tr, src)) { suite(h, 'tu_es', `On me l'a tellement dit que c'est arrivé. Je suis ${traitDe(h, tr)}.`); return true; } }
    return false;
  }

  // ================= les soucis : ce qu'il voit de sa propre vie, et ce qu'il en conclut =================
  function soucis(h) {
    const S = [], v = villageDe(h), r = royDe(h), T = t => aTrait(h, t), p = (id, w, je, txt, acte) => { if (w > 0) S.push({ id, w, je, txt, acte: acte || null }); };
    const conj = G.habs.get(h.conjoint), enfants = h.enfants.map(id => G.habs.get(id)).filter(Boolean), petits = enfants.filter(estEnfant), a = h.ame;
    if (v) {
      const parts = v.res.nourriture / Math.max(1, v.membres.size);
      if (parts < 1.1) p('faim', 44 * (1.1 - parts) + (petits.length ? 6 : 0), `Il reste ${accord(Math.max(0, Math.floor(v.res.nourriture)), 'pain')} pour ${accord(v.membres.size, 'bouche')}. J'ai compté deux fois.`, 'le grenier se vide', { id: 'grenier' });
      else if (indexSaison() === 2 && parts < 2.4) p('hiver', 12, 'L\'hiver arrive, et le grenier n\'est pas plein.', 'l\'hiver qui vient', { id: 'grenier' });
      if (!h.maison) p('toit', 15, 'Je dors dehors. Il faudrait que quelqu\'un bâtisse. Pourquoi pas moi ?', 'dort sans toit', { id: 'metier', p: { metier: 'batisseur', tache: true } });
      const chef = G.habs.get(v.chef);
      if (T('ambitieux') && chef && chef !== h && age(h) > 20 && v.niveau > 0) p('chef', 8 + (parts < 1 ? 12 : 0) + (Ame.sentiment(h, chef) < -10 ? 8 : 0), parts < 1 ? `Le grenier est vide, et ${chef.prenom} fait des discours. Je ferais mieux.` : `${chef.prenom} décide de tout. Je ferais aussi bien.`, 'pense pouvoir mener le village', { id: 'chef' });
    }
    for (const u of [conj, ...enfants]) if (u && u.malade > 0) p('malade', 46, `${u.prenom} est malade. Je n'arrive à penser à rien d'autre.`, `la maladie ${de_(u.prenom)}`, { id: 'soigner', qui: u.id });
    for (const k in a.liens) { const u = G.habs.get(+k); if (u && a.liens[k].a > 40 && u.deuil > 0 && !u.dedans && u.vil === h.vil) { p('ami_triste', 24, `${u.prenom} ne parle plus depuis l'enterrement. Je devrais passer.`, `le chagrin ${de_(u.prenom)}`, { id: 'consoler', qui: u.id }); break; } }
    if (r && r.guerres.length) {
      const o = G.roys.get(r.guerres[0]);
      if (petits.length) p('guerre', 22, `Si ${o ? leR(o) : 'l\'ennemi'} vient jusqu'ici, je cache ${petits[0].prenom} où ?`, 'la guerre, et les petits', { id: 'proteger', qui: petits[0].id });
      else if (h.metier !== 'soldat' && (T('courageux') || T('bagarreur')) && !estVieux(h)) p('guerre', 17, 'Les autres se battent. Et moi, je coupe du bois.', 'voudrait se battre avec les autres', { id: 'metier', p: { metier: 'soldat' } });
      else if (h.metier === 'soldat' && (T('pacifique') || T('sage') || h.tues > 1)) p('guerre', 18, h.tues ? 'Je revois son visage. Celui d\'en face. Je ne veux plus.' : 'Je ne sais même plus pourquoi on se bat.', 'ne veut plus se battre', { id: 'serment_paix' });
    }
    const pire = Ame.pireEnnemi(h);
    if (pire && a.liens[pire.id].a < -40 && (T('sage') || T('genereux') || T('pacifique') || estVieux(h))) p('rancune', 13, `${pire.prenom} et moi, on est ridicules. Quelqu'un doit commencer.`, `sa brouille avec ${pire.prenom}`, { id: 'reconcilier', qui: pire.id });
    if (!conj && !Ame.meilleurAmi(h) && !T('solitaire') && !estEnfant(h)) { const u = meilleurProche(h); p('solitude', 13, u ? `Je mange seul${E(h)}. ${u.prenom} aussi. C'est bête.` : `Je mange seul${E(h)}. Encore.`, 'se sent seul' + E(h), u ? { id: 'ami', qui: u.id } : null); }
    const rv = a.reve;
    if (rv && !rv.etat && age(h) > RACES[h.race].vieux * 0.7 && rv.type !== 'venger') p('reve', 14, `Il me reste moins de temps que de rêve. Je voudrais ${Ame.texteReve(h, 'je')}. Avant la fin.`, 'n\'a pas encore réalisé son rêve', { id: 'reve' });
    if (estVieux(h) && METIERS[a.dernierMetier] && enfants.some(u => !estBebe(u) && u.vil === h.vil)) { const u = enfants.find(u => !estBebe(u) && u.vil === h.vil); p('transmettre', 13, `Mes mains savent des choses ${qu_(u.prenom)} ne sait pas encore.`, 'veut transmettre ce que ses mains savent', { id: 'transmettre_metier', qui: u.id, p: { metier: a.dernierMetier } }); }
    if (conj && !h.enfants.length && h.maison && !estVieux(h) && !T('solitaire')) p('berceau', 10, 'La maison est trop silencieuse.', 'aimerait un enfant', { id: 'enfant' });
    const m = G.morts.get(a.dernierDeuil);
    if (h.captif) p('captif', 70, `Je suis ${G_(h, 'prisonnier', 'prisonnière')}. ${h.captif.orig.nomVil ? `À ${h.captif.orig.nomVil}, on doit me croire ${G_(h, 'mort', 'morte')}.` : 'Personne ne sait où je suis.'}`, 'sa captivité');
    for (const u of [conj, ...enfants, G.habs.get(h.pere), G.habs.get(h.mere)]) if (u && u.captif) { p('absent', 34, `${u.prenom} est ${G_(u, 'prisonnier', 'prisonnière')} chez eux. Et moi, je suis là, à regarder la route.`, `${u.prenom}, ${G_(u, 'prisonnier', 'prisonnière')}`, h.metier !== 'soldat' && !estVieux(h) && !estEnfant(h) && !T('peureux') && !petits.length ? { id: 'metier', p: { metier: 'soldat' } } : null); break; }
    if (h.race === 'orque' && r && !r.guerres.length && G.temps - r.fondation > AN * 5 && populationRoyaume(r) >= 9 && !estEnfant(h) && !T('pacifique') && !r.suzerain) { let w = null; for (const x of G.vils.values()) if (x.race !== 'orque' && x.roy !== r.id && G.roys.get(x.roy) && !lies(G.roys.get(x.roy), r) && M.ile[caseDe(x.x, x.y)] === M.ile[caseDe(h.x, h.y)] && G.temps > (r.repit || 0) && dist2(x.x, x.y, h.x, h.y) < 4200) { w = x; break; } if (w) p('envieGuerre', 11 + (T('bagarreur') ? 6 : 0) + (r.souverain === h.id ? 8 : 0), `On s'endort, ici. ${w.nom} n'est pas si loin.`, `${w.nom}, et l'envie d'en découdre`, { id: 'guerre', p: { vil: w.id } }); }
    if (v && Arenes.de(v) && !estEnfant(h) && !estVieux(h) && !h.captif && !h.visite && !T('peureux') && !T('pacifique') && !(r && r.guerres.length) && (T('courageux') || T('bagarreur') || T('ambitieux') || Combat.rang(h) >= 2) && G.temps - ((h.gloire || {}).t || -999) > AN) { const c = Arenes.de(v).champion, u = c && G.habs.get(c.id); p('arene', 11 + (T('bagarreur') ? 4 : 0) + (a.reve && a.reve.type === 'legende' && !a.reve.etat ? 8 : 0), u && u !== h ? `${u.prenom} a le titre. ${u.sexe === 'f' ? 'Elle' : 'Il'} l'a depuis trop longtemps.` : 'J\'entends la foule, la nuit. Il n\'y a pas de foule.', 'l\'envie de monter sur le sable', { id: 'arene', qui: u && u !== h ? u.id : 0 }); }
    if (h.infecte && h.malade > 0) p('morsure', 60, h.infecte.etat === 'cache' ? 'Personne ne doit voir mon bras. Ça va passer. Ça va passer.' : 'Il me reste peu de temps. Je le sens au bout des doigts.', 'sa morsure');
    if (m && /mort-vivant|d'entre les morts|morsure/.test(m.cause || '') && annee() - Math.floor(m.deces / AN) < 6) { if ((T('courageux') || Combat.val(h, 'sangfroid') > 30) && h.metier !== 'soldat' && !estVieux(h)) p('morts', 20, `Les morts ont pris ${m.prenom}. Je veux apprendre à me battre.`, `ce qui est arrivé à ${m.prenom}`, { id: 'metier', p: { metier: 'soldat' } }); else if (petits.length) p('morts', 18, `Les morts ont pris ${m.prenom}. Je ne quitte plus ${petits[0].prenom} des yeux.`, `ce qui est arrivé à ${m.prenom}`, { id: 'proteger', qui: petits[0].id }); }
    else if (m && /dévor/.test(m.cause || '') && annee() - Math.floor(m.deces / AN) < 6) { if (T('courageux') || h.race === 'orque') p('loup', 19, `Le loup qui a pris ${m.prenom} court encore.`, `ce qui est arrivé à ${m.prenom}`, { id: 'metier', p: { metier: 'chasseur' } }); else if (petits.length) p('loup', 17, `Un loup a pris ${m.prenom}. Je ne quitte plus ${petits[0].prenom} des yeux.`, `ce qui est arrivé à ${m.prenom}`, { id: 'proteger', qui: petits[0].id }); }
    // --- ce qu'il remarque chez les autres ---
    if (conj && !conj.malade && conj.humeur < 47 && !conj.dedans) p('couple', 17, `${conj.prenom} ne rit plus. Ça fait des jours que je fais semblant de ne pas voir.`, `l'humeur ${de_(conj.prenom)}`, { id: T('romantique') ? 'offrir' : 'embrasser', qui: conj.id });
    const te = petits.find(u => u.humeur < 46 && !estBebe(u)); if (te) p('petit_triste', 18, `${te.prenom} joue tout${E(te)} seul${E(te)}, dans son coin. Il s'est passé quelque chose.`, `la tristesse ${de_(te.prenom)}`, { id: 'parler_a', qui: te.id });
    for (const id of [h.mere, h.pere]) { const u = G.habs.get(id); if (u && estVieux(u) && u.vil === h.vil && !u.dedans && !estEnfant(h) && G.temps - (a.vuParent || -999) > AN * 0.8) { p('parent', 11, `${u.prenom} marche moins vite. Je n'y passe pas assez.`, `${G_(u, 'son père', 'sa mère')} qui vieillit`, { id: 'parler_a', qui: u.id }); break; } }
    const dette = a.souvenirs.find(m => m.type === 'console' && m.qui && annee() - m.an < 4 && !m.rendu && G.habs.has(m.qui) && G.habs.get(m.qui).vil === h.vil);
    if (dette) { const u = G.habs.get(dette.qui); p('dette', 12, `${u.prenom} était là quand ça n'allait pas. Je n'ai jamais dit merci.`, `ce que ${u.prenom} a fait pour ${G_(h, 'lui', 'elle')}`, { id: T('travailleur') ? 'aider' : T('gourmand') || T('genereux') ? 'nourrir' : 'offrir', qui: u.id }); }
    if (h.amour && h.amour.v > 0.3 && !conj && G.habs.has(h.amour.id)) { const u = G.habs.get(h.amour.id); p('coeur', 15, `Et si je le disais à ${u.prenom} ? Et ${G_(u, 's\'il', 'si elle')} riait ?`, `${u.prenom}`, { id: 'seduire', qui: u.id }); }
    if (v && (T('genereux') || h.metier === 'pretre') && !petits.length) for (const id of v.membres) { const u = G.habs.get(id); if (u && u !== h && u.faim > 0.7 && !u.dedans && !estBebe(u) && v.res.nourriture > 4) { p('faim_autre', 16, `${u.prenom} a les joues creuses. Et personne ne dit rien.`, `la faim ${de_(u.prenom)}`, { id: 'nourrir', qui: u.id }); break; } }
    if (v && T('sage') && !a._accord) { const l = membresDe(v); for (let k = 0; k < 4 && l.length > 5; k++) { const u = choisir(l), en = u !== h && u.ame && Ame.pireEnnemi(u); if (en && en !== h && en.vil === v.id && u.ame.liens[en.id].a < -45) { p('discorde', 13, `${u.prenom} et ${en.prenom} ne se parlent plus. Tout le village marche sur des œufs.`, `la brouille entre ${u.prenom} et ${en.prenom}`, { id: 'accorder', qui: u.id, us: [u.id, en.id] }); break; } } }
    // --- ce qu'il remarque autour de lui ---
    if (v && v.menaceLoin && !v.menace && h.metier !== 'soldat' && !estVieux(h) && !estEnfant(h) && Combat.rang(h) < 1 && !T('pacifique')) p('entrainer', T('peureux') ? 7 : 12, 'Si les morts reviennent, je ne saurai même pas tenir une fourche.', 'voudrait savoir se battre', { id: 'entrainer' });
    if (v) {
      if (v.res.bois < 7 && !['bucheron', 'soldat'].includes(h.metier)) p('bois', 10, 'Il n\'y a presque plus de bois. Et les nuits, elles, continuent.', 'le bois qui manque', { id: 'metier', p: { metier: 'bucheron', tache: true } });
      if (G.pas % 3 === h.id % 3) { let b = null; for (const an of G.anis.values()) if (/loup|ours/.test(an.esp) && !an.mort && !an.maitre && dist2(an.x, an.y, v.x, v.y) < (v.rayon + 5) ** 2) { b = an; break; } if (b) p('traces', petits.length ? 20 : 13, `J'ai vu des traces, derrière les champs. Des grosses.`, `${b.esp === 'ours' ? 'l\'ours' : 'le loup'} qui rôde`, T('courageux') || h.metier === 'chasseur' ? { id: 'chasser_bete', p: { bete: b.esp } } : petits.length && !estBebe(petits[0]) ? { id: 'proteger', qui: petits[0].id } : { id: 'avertir', p: { quoi: /ours/.test(b.esp) ? 'ours' : 'loup' } }); }
      if (h.metier !== 'pretre' && T('pieux') && G.bats.get(v.temple)?.prog >= 1 && !estVieux(h)) p('appel', 11, 'Le temple est vide, le matin. Quelqu\'un devrait y être.', 'se sent appelé' + E(h), { id: 'metier', p: { metier: 'pretre' } });
      if (T('habile') && !['forgeron', 'batisseur'].includes(h.metier) && !estVieux(h) && age(h) > 18) p('talent', 9, `Mes mains valent mieux que ça. Je le sais. Elles aussi.`, 'pense valoir mieux que son travail', { id: 'metier', p: { metier: G.bats.get(v.forge)?.prog >= 1 && !membresDe(v).some(u => u.metier === 'forgeron') ? 'forgeron' : 'batisseur' } });
      if (T('solitaire') && !['pecheur', 'mineur', 'chasseur', 'bucheron'].includes(h.metier) && !estVieux(h)) p('calme', 8, 'Trop de voix, trop de coudes. L\'eau, elle, ne pose pas de questions.', 'cherche le calme', { id: 'metier', p: { metier: 'pecheur' } });
    }
    // --- ce qu'il n'aime pas chez lui ---
    if (T('peureux') && a.souvenirs.some(m => m.type === 'deuil' || m.type === 'miracle' && m.v < 0) && age(h) < RACES[h.race].vieux) p('lachete', 9, 'J\'ai couru. Les autres sont restés. Je m\'en souviens chaque soir.', 'a honte d\'avoir peur', { id: 'caractere', p: { trait: 'courageux' } });
    if (T('grincheux') && !conj && !Ame.meilleurAmi(h) && age(h) > 25) p('ronchon', 9, 'Et si c\'était moi, le problème ?', 'se demande si c\'est ' + G_(h, 'lui', 'elle') + ', le problème', { id: 'caractere', p: { trait: 'joyeux' } });
    if (T('bagarreur') && (h.tues || Object.values(a.liens).filter(l => l.a < -40).length > 1)) p('poings', 9, 'Je tape d\'abord. Je réfléchis après. Ça commence à me coûter des amis.', 'regrette ses colères', { id: 'caractere', p: { trait: 'pacifique' } });
    if (m && h.deuil <= 0 && G.temps - (a.vuTombe || -999) > AN * 2) p('memoire', 8, `${m.prenom}. Ça fait longtemps que je n'y suis pas allé${E(h)}.`, `le souvenir ${de_(m.prenom)}`, { id: 'tombe', qui: m.id });
    if (T('curieux') && !petits.length && age(h) < RACES[h.race].vieux) p('horizon', 7, 'Qu\'est-ce qu\'il y a, derrière la colline ? Une autre colline, sûrement. Mais laquelle ?', 'l\'horizon', { id: G.vils.size > 1 && chance(0.4) ? 'visiter_village' : 'explorer' });
    if (T('bavard') && v && v.membres.size > 7 && estVieux(h)) p('histoires', 9, 'Les petits ne connaissent pas l\'histoire du géant. Il faut réparer ça.', 'a des histoires à raconter', { id: 'conter' });
    const c = lire(h) && lire(h).croit.find(x => x.id === 'danger' && !x.etat); if (c) p('presage', 26, `On m'a dit ${qu_(TX_CROIT.danger(c))}. Et si c'était vrai ?`, 'un mauvais présage', c.quoi === 'famine' ? { id: 'grenier' } : null);
    if (h.humeur < 40 && T('curieux') && G.vils.size > 1 && !estVieux(h)) p('ailleurs', 9, 'Et si la vie était mieux de l\'autre côté de la colline ?', 'rêve de partir ailleurs', { id: 'quitter_village' });
    S.sort((x, y) => y.w - x.w);
    return S;
  }
  function meilleurProche(h) { let b = null, m = -5; const v = villageDe(h); if (v) for (const id of v.membres) { const u = G.habs.get(id); if (!u || u === h || !u.ame || estEnfant(u) || Ame.parente(h, u)) continue; const s = Ame.entente(h, u) + Ame.sentiment(h, u) * 0.3; if (s > m) { m = s; b = u; } } return b; }

  // ================= une fois par jour : il réfléchit =================
  function jour(h) {
    const e = de(h), v = villageDe(h);
    if (h.metier && METIERS[h.metier] && !['aucun', 'nomade', 'enfant'].includes(h.metier)) { e.exp[h.metier] = Math.min(200, (e.exp[h.metier] || 0) + 4); h.ame.dernierMetier = h.metier; }
    for (const c of e.croit.slice()) { const x = verdict(h, c); if (x === null) continue; if (x === undefined) e.croit = e.croit.filter(y => y !== c); else trancher(h, c, x); }
    for (const b of e.buts.slice()) avancer(h, b, e);
    for (const k in e.soi) { e.soi[k] *= 0.97; if (e.soi[k] < 2) delete e.soi[k]; }
    if (estEnfant(h)) return;
    const S = soucis(h); e.souci = S.length ? { id: S[0].id, je: S[0].je, txt: S[0].txt } : null;
    if (!S.length || !v || h.ordre || h.deuil > 0) return;
    // décide-t-il quelque chose, tout seul ?
    if (e.file.length) return;
    const propre = e.buts.filter(b => b.src === 'soi').length, choix = S.slice(0, 4).filter(x => x.acte); if (!choix.length) return;
    const s = choisirPondere(choix.map(x => [x, x.w])), D = Actes.DEF[s.acte.id], vital = ['faim', 'malade', 'hiver', 'faim_autre', 'toit', 'bois'].includes(s.id);
    const grave = D && D.vie && !(s.acte.p && s.acte.p.tache);
    if (!D || (grave && propre > 1) || (!vital && v.res.nourriture < v.membres.size * 0.9)) return; // ventre vide, on remet à plus tard
    if (chance(clamp(s.w * (grave ? 0.0045 : 0.0095), 0.02, 0.3) * (aTrait(h, 'travailleur') || aTrait(h, 'ambitieux') || aTrait(h, 'curieux') ? 1.25 : aTrait(h, 'paresseux') ? 0.6 : 1))) decider(h, s);
  }
  function decider(h, s) {
    const a = Actes.normal(h, s.acte), D = Actes.DEF[a.id]; if (!D) return false;
    if (D.possible && D.possible(h, a, 'soi')) return false;
    if (!Actes.peser(h, a, 'soi').ok) return false;
    const e = de(h); a.src = 'soi';
    if (s.id === 'parent') h.ame.vuParent = G.temps; else if (s.id === 'memoire') h.ame.vuTombe = G.temps; else if (s.id === 'dette') { const x = h.ame.souvenirs.find(k => k.type === 'console' && k.qui === s.acte.qui); if (x) x.rendu = 1; }
    if (!Actes.grave(a)) { if (a.u) aVoir(h.x, h.y, [h.id, a.u.id], { dette: `${h.prenom} n'a pas oublié ce que ${a.u.prenom} a fait.`, parent: `${h.prenom} va voir ${a.u.prenom}, qui vieillit.`, couple: `${h.prenom} a vu que ${a.u.prenom} n'allait pas.`, petit_triste: `${h.prenom} a remarqué que ${a.u.prenom} était triste.`, faim_autre: `${h.prenom} a vu que ${a.u.prenom} avait faim.`, ami_triste: `${h.prenom} s'inquiète pour ${a.u.prenom}.`, discorde: `${h.prenom} veut mettre fin à une vieille brouille.`, malade: `${h.prenom} va au chevet ${de_(a.u.prenom)}.` }[s.id] || `${h.prenom} pense à ${a.u.prenom}.`, 2.3); }
    if (Actes.grave(a)) { const t = Actes.infinitif(h, a); if (!Actes.RACONTE.has(a.id)) ajouterBio(h, `A pris une décision : ${t}.`); Ame.souvenir(h, 'but', `J'ai décidé. ${s.je}`, 5, { qui: a.u ? a.u.id : 0 }); aVoir(h.x, h.y, [h.id], `${h.prenom} a pris une décision : ${t}.`, 2.6); if (G.favoris.has(h.id)) noter(`${nomComplet(h)} a pris une décision : ${t}.`, { type: 'divers', x: h.x, y: h.y, qui: [h.id] }); }
    if (e.file.length < 6) Actes.enFile(h, a); return true;
  }
  const ranger = a => ({ id: a.id, qui: a.u ? a.u.id : 0, us: a.us && a.us.length > 1 ? a.us.map(u => u.id) : undefined, p: a.p || {}, duree: a.duree || '', src: a.src || 'soi', n: a.n || 0 });

  // chaque résolution avance un peu, ou se termine
  function avancer(h, b, e) {
    b.n++;
    const u = b.qui && G.habs.get(b.qui);
    if (b.qui && !u) { lacher(h, b); if (b.id === 'proteger') Ame.souvenir(h, 'deuil', `J'avais promis de veiller sur ${b.nom || nomDe(b.qui)}. Je n'ai pas suffi.`, -8, { qui: b.qui }); return; }
    const ans_ = (G.temps - b.t) / AN;
    switch (b.id) {
      case 'metier': if (!b.dit && ans_ > 1 && h.metier === b.m) { b.dit = 1; h.humeur = Math.min(100, h.humeur + 8); if (b.src === 'ciel') suite(h, 'metier', choisir([`Ça fait un an que je suis ${metierDe(h, b.m)}. C'est toi qui m'y as fait penser.`, `Un an déjà. ${maj(metierDe(h, b.m))}. Je ne reviendrais pas en arrière.`])); } break;
      case 'ami': if (Ame.sentiment(h, u) >= 55) tenu(h, b, `${u.prenom} et moi, on ne se quitte plus. Tu avais raison d'insister.`); else if (ans_ > 6) lacher(h, b); break;
      case 'aimer': if (h.conjoint === b.qui) tenu(h, b, `${u.prenom} a dit oui. ${maj(u.prenom)} a dit OUI !`); else if (h.conjoint || u.conjoint) { lacher(h, b); if (b.src === 'ciel') suite(h, b.acte || 'epouser', u.conjoint ? `${u.prenom} s'est marié${E(u)}. Pas avec moi.` : 'La vie a choisi autrement. Je ne regrette rien.', { mal: true }); } else if (h.amour === null || h.amour.id !== b.qui) h.amour = { id: b.qui, v: 0.5 }; break;
      case 'reconcilier': if (Ame.sentiment(h, u) > -10) tenu(h, b, `${u.prenom} et moi, c'est réglé.`); else if (b.n % 3 === 0) e.file.push({ id: 'reconcilier', qui: b.qui, p: {}, src: b.src, n: 1 }); break;
      case 'proteger': if (b.dur !== 'toujours' && ans_ > 5 && b.src === 'soi') lacher(h, b); break;
      case 'chef': { const v = villageDe(h); if (v && v.chef === h.id) tenu(h, b, 'Ils m\'ont choisi' + E(h) + '. J\'ai les jambes qui tremblent.'); else if (b.n % 4 === 0) { if (!Actes.briguer(h, b)) { if (ans_ > 8) { lacher(h, b); if (b.src === 'ciel') suite(h, 'chef', 'J\'ai essayé d\'être chef. Ils ne veulent pas. Je crois que je suis soulagé' + E(h) + '.', { mal: true }); } } } break; }
      case 'fonder': if (b.n % 4 === 2) Actes.partirFonder(h, b); if (ans_ > 10) lacher(h, b); break;
      case 'enfant': if (h.enfants.length > (b.v0 || 0)) { const x = G.habs.get(h.enfants[h.enfants.length - 1]); if (b.src === 'ciel') tenu(h, b, x ? `${x.prenom} est ${x.sexe === 'f' ? 'née' : 'né'}. Tu veux ${x.sexe === 'f' ? 'la' : 'le'} voir ? Regarde.` : 'L\'enfant est là.'); else lacher(h, b); } else if (ans_ > 8 || !h.conjoint) lacher(h, b); break;
      case 'caractere': { // on ne change pas d'un coup : un peu chaque jour
        const f = aTrait(h, TRAITS[b.tr].o || '') ? 0.75 : 1; b.p = (b.p || 0) + f * hasard(0.6, 1.4) * (b.src === 'ciel' ? 0.7 + credit(h, 'ciel') / 160 : 0.8);
        if (b.p >= 6) { changerTrait(h, b.tr, b.src); tenu(h, b, choisir([`J'ai changé. Je le sens. Je suis ${traitDe(h, b.tr)}, maintenant.`, `${maj(traitDe(h, b.tr))}. Moi. Qui l'aurait cru ?`]), { souvenir: `J'ai changé. Il a fallu du temps.` }); } else if (ans_ > 6) lacher(h, b); break;
      }
      case 'reve': { const r = h.ame.reve; if (!r || r.etat) tenu(h, b, 'Je l\'ai fait. Mon rêve. Je l\'ai fait.'); else if (ans_ > 6) lacher(h, b); break; }
      case 'engranger': if (ans_ > 1) { const v = villageDe(h); lacher(h, b); if (b.src === 'ciel') suite(h, 'grenier', v && v.res.nourriture > v.membres.size * 1.5 ? 'Le grenier est plein. On passera l\'hiver.' : 'J\'ai ramassé tout ce que j\'ai pu.'); } break;
      case 'transmettre': if (b.n > 24) tenu(h, b, `${u.prenom} en sait autant que moi, maintenant. Presque.`); break;
      case 'prier': h.ame.foi = Math.min(100, h.ame.foi + 0.5); break;
      case 'manie': if (ans_ > 1) { lacher(h, b); if (chance(0.55)) { const av = h.ame.manie; h.ame.manie = choisir(Object.keys(MANIES).filter(k => k !== av)); suite(h, 'manie', `J'ai arrêté. Et maintenant… ${MANIES[h.ame.manie].je}`); } else suite(h, 'manie', 'J\'ai essayé d\'arrêter. J\'ai tenu quatre jours. C\'est plus fort que moi.', { mal: true }); } break;
      case 'vivre': h.humeur = Math.min(100, h.humeur + 2); if (ans_ > 4) lacher(h, b); break;
      case 'nourrir': if (ans_ > 3) lacher(h, b); break;
      case 'travailler': case 'reposer': if (ans_ > 7 && b.dur !== 'toujours') lacher(h, b); break;
    }
  }

  // ================= ce qu'il fait de tout ça (appelé quand il choisit sa prochaine activité) =================
  function tache(h, v, hj) {
    const e = lire(h); if (!e) return null;
    const ia = e.file.length && !h.ordre && h.faim < 0.75 ? e.file.findIndex(a => !a.t0 || G.temps >= a.t0 || a.t0 > G.temps + JOUR * 2) : -1;
    if (ia >= 0) {
      const a = e.file.splice(ia, 1)[0], x = Actes.normal(h, a); x.src = a.src; x.n = a.n; const avant = h.tache; h.tache = null;
      if (x.D && !(x.D.cible && !x.u)) { try { Actes.faire(h, x, a.src); } catch (err) { erreurSim('acte ' + a.id, err); } }
      const t = h.tache; if (t) return t; h.tache = avant;
    }
    if (!e.buts.length || !v || h.faim > 0.55) return null;
    const ok = v.res.nourriture > v.membres.size * 0.8;
    for (const b of e.buts) {
      const u = b.qui && G.habs.get(b.qui), k = b.src === 'ciel' ? 1.5 : 1;
      switch (b.id) {
        case 'proteger': if (u && u.vil === h.vil && u.malade > 0 && chance(0.4)) return { type: 'soignerQui', t: 0, ami: u.id }; if (u && !u.dedans && dist2(u.x, u.y, h.x, h.y) < 700 && chance(0.05 * k)) return { type: 'veiller', t: 0, ami: u.id }; break;
        case 'ami': if (u && ok && !u.dedans && dist2(u.x, u.y, h.x, h.y) < 500 && chance(0.12 * k) && Scenes.engager(h, u)) return h.tache; break;
        case 'aimer': if (u && ok && !u.dedans && dist2(u.x, u.y, h.x, h.y) < 700) { if (chance(0.03 * k)) return { type: 'offrir', t: 0, ami: u.id }; if (chance(0.12 * k) && Scenes.engager(h, u, { cour: true })) return h.tache; } break;
        case 'chef': if (ok && chance(0.08 * k)) return { type: 'bavarder', t: 0 }; break;
        case 'engranger': if (chance(0.45)) return { type: 'chercherNourriture', t: 0, phase: 'chercher' }; break;
        case 'nourrir': if (u && u.faim > 0.45 && ok && !u.dedans && chance(0.3)) return { type: 'nourrirQui', t: 0, ami: u.id }; break;
        case 'transmettre': if (u && !u.dedans && u.vil === h.vil && chance(0.16)) return { type: 'enseigner', t: 0, ami: u.id, m: b.m }; break;
        case 'reve': { const r = h.ame.reve, tp = r && !r.etat && ok && hj < 0.6 && h.faim < 0.4 && { sommet: 'reveSommet', bout: 'reveBout', foret: 'planter', animal: 'apprivoiser', musique: 'musique', etoiles: '', ami: 'bavarder', amour: 'bavarder' }[r.type]; if (tp && chance(0.3)) return { type: tp, t: 0 }; if (r && !r.etat && r.type === 'maison' && ok && chance(0.35)) return { type: 'construire', t: 0, phase: 'chercher' }; break; }
        case 'prier': if (chance(0.03) && !G.vie.prieres.some(p => p.qui === h.id && !p.fin)) return { type: 'prierCiel', t: 0 }; break;
        case 'reposer': if (ok && chance(0.09)) return { type: chance(0.5) ? 'repos' : 'contempler', t: 0, duree: 6, phase: 'aller' }; break;
        case 'caractere': if (ok && chance(0.05)) return b.tr === 'courageux' || b.tr === 'robuste' ? { type: 'seForger', t: 0, tr: b.tr } : b.tr === 'pieux' ? { type: 'prierCiel', t: 0 } : ['bavard', 'genereux', 'joyeux'].includes(b.tr) ? { type: 'bavarder', t: 0 } : ['sage', 'reveur', 'solitaire'].includes(b.tr) ? { type: 'contempler', t: 0, phase: 'aller' } : null; break;
        case 'vivre': if (ok && chance(0.14)) { const l = [h.conjoint, ...h.enfants].map(id => G.habs.get(id)).filter(x => x && !x.dedans && !estBebe(x) && dist2(x.x, x.y, h.x, h.y) < 500); if (l.length && chance(0.6)) return { type: 'veiller', t: 0, ami: choisir(l).id }; return { type: choisir(['contempler', 'bavarder', 'musique']), t: 0, phase: 'aller' }; } break;
      }
    }
    return null;
  }

  // ================= ce que ça change ailleurs dans la simulation =================
  const savoirFaire = h => { const e = lire(h); let f = e ? 0.95 + 0.1 * Math.min(1, (e.exp[h.metier] || 0) / 60) : 0.97; if (e && e.buts.length) { if (but(h, 'travailler')) f *= 1.12; if (but(h, 'reposer')) f *= 0.92; } return f; };
  function humeur(h) { // ce qu'on a dans la tête pèse sur le cœur
    const e = lire(h); if (!e) return 0; let d = 0;
    for (const b of e.buts) d += b.id === 'reposer' ? 7 : b.id === 'travailler' ? -4 : b.id === 'vivre' ? 8 : 2.5;
    for (const c of e.croit) d += c.id === 'danger' ? -4 : c.id === 'tu_mourir' ? (but(h, 'vivre') ? 2 : -12) : c.id === 'mal' ? -3 : 3;
    return clamp(d, -14, 14);
  }
  function vocation(h, v) { const b = but(h, 'metier'); if (!b) return ''; if (b.m === 'forgeron' && !(G.bats.get(v.forge)?.prog >= 1) || b.m === 'pretre' && !(G.bats.get(v.temple)?.prog >= 1)) return ''; return b.m; }
  const jurePaix = h => !!but(h, 'paix');
  const desirEnfant = (a, b) => { let f = 1; for (const u of [a, b]) { if (but(u, 'enfant')) f *= 1.7; if (but(u, 'pas_enfant')) f *= 0.12; } return f; };
  // quelqu'un qu'on protège est en danger : on accourt, même si on a peur
  function alerter(victime, menace) {
    Spatial.autour(victime.x, victime.y, 11, u => {
      if (!u.race || u === victime || u.mort || u.dedans || estEnfant(u) || !but(u, 'proteger', victime.id) || (u.tache && ['combattre', 'nager'].includes(u.tache.type)) || u.pv < u.pvMax * 0.35) return;
      finTache(u); u.tache = { type: 'combattre', t: 0, cible: menace.id, pour: victime.id }; Ame.dire(u, choisir([`TOUCHE PAS À ${victime.prenom.toUpperCase()} !`, `${victime.prenom} ! Derrière moi !`]), { ton: 'crie' });
      const b = but(u, 'proteger', victime.id);
      if (!b.fait || G.temps - b.fait > AN) { b.fait = G.temps; aVoir(u.x, u.y, [u.id, victime.id], `${u.prenom} défend ${victime.prenom}.`, 5); ajouterBio(u, `A défendu ${nomComplet(victime)} au péril de sa vie.`); Ame.souvenir(victime, 'ami', `${u.prenom} s'est mis${E(u)} devant moi quand j'étais en danger.`, 9, { qui: u.id }); Ame.attacher(victime, u, 30); if (b.src === 'ciel') suite(u, 'proteger', `J'étais là. ${victime.prenom} n'a rien. J'étais là.`, { dit: false }); }
    });
  }
  // à la mort : le ciel l'avait-il annoncé ?
  function mort(h, m) {
    const e = lire(h); if (!e) return; const c = e.croit.find(x => x.id === 'tu_mourir');
    if (c) { m.annonce = Math.max(0, annee() - c.an); ajouterBio(m, 'Le ciel l\'avait prévenu' + E(h) + '.'); Ame.nouvelle('ciel', [`Le ciel avait dit à ${h.prenom} : « Tu vas mourir ». C'est arrivé.`, `Le ciel a donné le jour et l'heure à ${h.prenom}.`, `${h.prenom} a serré la main du ciel, et ils sont partis ensemble.`, `Depuis, personne n'ose plus lever la tête le soir.`], { qui: [], poids: 3, x: h.x, y: h.y, r: 7 }); }
    if (e.dits.length) m.parole = e.dits.filter(d => d.suite.length).slice(-2).map(d => ({ an: d.an, txt: d.txt, suite: d.suite[d.suite.length - 1].txt }));
  }
  // ce qu'il se dit à lui-même
  function pensees(h) {
    const e = lire(h), l = []; if (!e) return l;
    if (e.souci) l.push([3.4, e.souci.je]);
    for (const b of e.buts) { const n = b.qui ? nomDe(b.qui) : ''; const t = { proteger: () => `Où est ${n} ? Ah. Là. Bien.`, metier: () => h.metier === b.m ? `${maj(metierDe(h, b.m))}. Le mot me va bien.` : `Un jour, je serai ${metierDe(h, b.m)}.`, paix: () => 'J\'ai posé mes poings. Ils sont plus légers.', eviter: () => `Si je passe par derrière, je ne croiserai pas ${n}.`, ami: () => `Qu'est-ce qu'on dit à quelqu'un pour devenir son ami ? ${n} aime peut-être les navets.`, aimer: () => `Aujourd'hui, je parle à ${n}. Ou demain.`, chef: () => `Si j'étais ${G_(h, 'chef', 'cheffe')}… D'abord, le grenier.`, caractere: () => `${maj(traitDe(h, b.tr))}. Je dois être ${traitDe(h, b.tr)}. Allez.`, engranger: () => 'Encore un panier. L\'hiver ne prévient pas.', transmettre: () => `${n} tient déjà mieux l'outil que moi à son âge.`, vivre: () => 'Ce caillou est beau. Pourquoi je ne l\'avais jamais regardé ?', reposer: () => 'Rien ne presse. Personne ne me l\'avait jamais dit.', travailler: () => 'Encore une heure. Après, je m\'assois. Non. Encore une.', fonder: () => 'Là-bas, on mettrait le feu ici, les maisons autour.', prier: () => 'Ne pas oublier de lui parler, ce soir.' }[b.id]; if (t) l.push([b.src === 'ciel' ? 2.6 : 1.8, t()]); }
    for (const c of e.croit) { const t = { danger: `Et si ${TX_CROIT.danger(c)} pour de bon ?`, tu_mourir: 'Il paraît que je vais mourir. L\'herbe sent plus fort, depuis.', aime_toi: `${nomDe(c.qui)} m'aimerait. Moi. Il faut que je vérifie.`, tu_amour: 'Quelqu\'un m\'attend quelque part. J\'ai mis ma belle chemise.', tu_enfant: 'Un enfant. Il faudrait un petit lit.', promesse: { retour: 'La voix a dit qu\'elle reviendrait.', pluie: 'Un nuage ? Non. Pas encore.', nourriture: 'Je suis encore allé voir le grenier. Au cas où.' }[c.quoi] || 'On m\'a fait une promesse, là-haut. J\'attends.' }[c.id]; if (t) l.push([2.4, h.sexe === 'f' ? t.replace('allé voir', 'allée voir') : t]); }
    if (e.conf < 20 && h.ame.voix > 1) l.push([1.6, 'La voix ment. Je le sais, et j\'écoute quand même.']); if (e.conf > 78) l.push([1.4, 'La voix ne m\'a jamais menti.']);
    if (e.nom) l.push([1.6, `${e.nom}. C'est un drôle de nom, pour un ciel.`]);
    return l;
  }

  return { de, lire, confier, but, prendre, lacher, tenu, texteBut, noterDit, suite, credit, croire, croit, texteCroyance, trancher, verdict, changerTrait, image, soucis, jour, decider, ranger, tache, savoirFaire, humeur, vocation, jurePaix, desirEnfant, alerter, mort, pensees, metierDe, nomDe, traitDe, meilleurProche, L, TX_CROIT };
})();
