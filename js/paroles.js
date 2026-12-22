'use strict';
// ===== Ici-Bas · les paroles : ce que les habitants se disent, d'après ce qu'ils vivent vraiment =====
// Une conversation = { s: sujet, titre: pour la flânerie, ic: émoji vu de loin, l: [[qui, texte, geste, émotion, ton]…], fin() }
// Écriture abrégée d'une réplique : « [geste/émotion/ton]texte » ; « + » au début = la même personne continue.

const PEUPLES_MOTS = {
  humain: { salut: ['Bonjour', 'Salut', 'Tiens'], juron: ['Bon sang', 'Misère', 'Nom d\'une bûche'], ciel: 'Celui d\'En-Haut' },
  sylvain: { salut: ['Douce lumière', 'Que la sève t\'accompagne', 'Belle ombre'], juron: ['Par les racines', 'Feuille morte'], ciel: 'la Grande Clarté' },
  nain: { salut: ['Bonne roche', 'Salut à ta barbe', 'Hop'], juron: ['Par l\'enclume', 'Caillou de malheur'], ciel: 'le Grand Forgeron' },
  orque: { salut: ['Hé', 'Toi, là', 'Grmf'], juron: ['Par mes crocs', 'Boue et tonnerre'], ciel: 'le Gros Œil' }
};
// « le Grand Forgeron » → du / au
function articuler(nom, avec) {
  if (!avec) return nom;
  if (nom.startsWith('le ')) return (avec === 'de' ? 'du ' : 'au ') + nom.slice(3);
  return (avec === 'de' ? (nom.startsWith('la ') || nom.startsWith('l\'') ? 'de ' : de_(nom).slice(0, -nom.length)) : 'à ') + nom;
}
// le nom que les gens d'ici te donnent
function nomDuCiel(h, avec) {
  const v = villageDe(h), e = h.ame && h.ame.esprit;
  if (e && e.nom) return avec === 'de' ? de_(e.nom) : avec ? 'à ' + e.nom : e.nom; // tu lui as dit ton nom
  return articuler((v && v.nomCiel) || PEUPLES_MOTS[h.race].ciel, avec);
}

const Paroles = (() => {
  // --- tirer une variante sans resservir les dernières ---
  const recents = [];
  function varie(cle, liste) {
    const dispo = liste.map((v, i) => [v, cle + i]).filter(e => e[0]);
    if (!dispo.length) return null;
    const frais = dispo.filter(e => !recents.includes(e[1]));
    const e = frais.length ? choisir(frais) : choisir(dispo);
    recents.push(e[1]);
    if (recents.length > 90) recents.shift();
    return e[0];
  }
  const si = (c, v) => c ? v : null;
  const E = accordE;
  const Il = u => u.sexe === 'f' ? 'Elle' : 'Il', il = ilElle, le = u => u.sexe === 'f' ? 'la' : 'le', lui = u => u.sexe === 'f' ? 'elle' : 'lui';
  const G_ = (u, m, f) => u.sexe === 'f' ? f : m;
  const mot = (h, k) => choisir(PEUPLES_MOTS[h.race][k]);
  const maj = premiereMaj;

  function repliques(lignes) {
    const l = [];
    let qui = 1;
    for (let s of lignes) {
      if (!s) continue;
      if (s[0] === '+') s = s.slice(1); else qui = 1 - qui;
      const m = /^\[(\w*)(?:\/(\w*))?(?:\/(\w*))?\]/.exec(s);
      l.push([qui, m ? s.slice(m[0].length) : s, m && m[1] || '', m && m[2] || '', m && m[3] || '']);
    }
    // on commence toujours par la première personne
    if (l.length && l[0][0] === 1) for (const r of l) r[0] = 1 - r[0];
    return l;
  }
  const conv = (s, ic, titre, lignes, fin) => lignes ? { s, ic, titre, l: repliques(lignes), fin } : null;

  // --- les gens dont on peut parler ---
  function tiers(h, a) {
    const v = villageDe(h);
    if (!v) return null;
    const cand = [];
    for (const k in h.ame.liens) { const u = G.habs.get(+k); if (u && u !== a && u.ame && !estBebe(u) && u.vil === h.vil) cand.push([u, 2 + Math.abs(h.ame.liens[k].a) * 0.08]); }
    if (!cand.length || chance(0.25)) for (const id of v.membres) { if (cand.length > 12) break; const u = G.habs.get(id); if (u && u !== h && u !== a && u.ame && !estEnfant(u)) cand.push([u, 1]); }
    return cand.length ? choisirPondere(cand) : null;
  }
  const mortDe = (h) => { const l = [h.veuf, h.pere, h.mere, ...h.enfants].map(id => G.morts.get(id)).filter(Boolean); return l.length ? l[l.length - 1] : null; };
  const petitsDe = h => h.enfants.map(id => G.habs.get(id)).filter(u => u && estEnfant(u));

  const BETISES = ['a mis un bonnet à une poule', 'a donné un nom à une pierre', 'a essayé de monter sur un mouton', 'a mangé de la terre', 'a demandé si la lune avait faim',
    'a planté une cuillère pour voir', 'a caché mes chaussures dans le puits', 'a appris un gros mot', 'a fait une cabane dans mon lit', 'a rapporté un hérisson', 'a dit au chef qu\'il sentait la chèvre'];
  // les sujets de dispute qu'on se rappellera longtemps
  const QUERELLES = [
    { r: 'la soupe', a: 'Fade, ma soupe ? Répète un peu ?', b: 'Fade. Et froide.' },
    { r: 'les trois bûches', a: 'Tu me dois trois bûches.', b: 'Deux. Et elles étaient pourries.' },
    { r: 'la poule', a: 'Ta poule a mangé mes semis !', b: 'Elle a du goût, ma poule.' },
    { r: 'le ronflement', a: 'Tu ronfles si fort que je t\'entends d\'ici.', b: 'C\'est le vent. Ou ta conscience.' },
    { r: 'le raccourci', a: 'Arrête de couper par chez moi.', b: 'C\'est un chemin. Depuis que je passe.' },
    { r: 'la pelle', a: 'Où est ma pelle ?', b: 'Quelle pelle ?' },
    { r: 'le regard de travers', a: 'Pourquoi tu me regardes comme ça ?', b: 'J\'ai qu\'un visage.' },
    { r: 'la blague de trop', a: 'Tu ris de moi, c\'est ça ?', b: 'Avec toi. Enfin… sans toi.' },
    { r: 'le seau percé', a: 'Tu m\'as rendu un seau percé !', b: 'Il était neuf. Avant toi.' },
    { r: 'la place près du feu', a: 'C\'est MA place, près du feu.', b: 'Elle était froide. Comme toi.' }
  ];

  // ================= les sujets =================
  const SUJETS = {
    // deux personnes qui ne se connaissent pas
    rencontre(h, a) {
      return conv('rencontre', '👋', 'font connaissance', varie('renc', [
        [`[coucou]${mot(h, 'salut')}. On ne s'est jamais parlé, je crois.`, `[/surprise]${a.prenom}. ${MANIES[a.ame.manie].je}`, '[rire/joie]Ah. D\'accord.'],
        [`C'est toi, la personne qui ${MANIES[a.ame.manie].il} ?`, `[hausse]${MANIES[a.ame.manie].je}`, `Moi, c'est ${h.prenom}. Je crois qu'on va s'entendre.`],
        [`[coucou]Tu es ${a.prenom}, non ?`, 'Ça dépend. Qui demande ?', `[rire]${h.prenom}. Je passais.`],
        ['Je te vois tous les jours et je ne connais pas ton nom.', `[/surprise]${a.prenom}. Toi, c'est ${h.prenom}. Je sais tout.`],
        si(a.naissance > h.naissance, [`Alors c'est toi, ${G_(a, 'le jeune', 'la jeune')} ${a.prenom} ?`, `Et toi, tu es ${G_(h, 'le vieux', 'la vieille')} ${h.prenom} ?`, '[rire]On va dire ça.'])
      ]));
    },

    banalites(h, a) {
      const s = indexSaison(), pluie = G.meteo.pluie > 0.35, v = villageDe(h);
      if (pluie && s !== 3) return conv('temps', '🌧️', 'parlent de la pluie', varie('pluie', [
        ['Il pleut.', '[hausse]J\'avais remarqué. Par la tête.'],
        ['J\'aime bien la pluie. Ça fait taire tout le monde.', '…', '[rire]Tu vois ?'],
        ['Les champs vont être contents.', 'Mes chaussures, moins.'],
        [`Tu crois que ${nomDuCiel(h)} pleure ?`, 'Non. Je crois qu\'on nous arrose.'],
        ['On devrait rentrer.', 'On devrait. Mais regarde comme ça brille.']
      ]));
      const S = [
        [['Ça sent la terre. Ça y est, l\'hiver est fini.', 'J\'ai survécu à la soupe de ma famille. Je peux tout.'],
          ['Tu as vu ? Ça bourgeonne.', '[/emerveille]Chaque année, je crois que ça ne reviendra pas.', 'Et chaque année ça revient.'],
          ['Il fait bon.', 'Ne le dis pas trop fort.'],
          ['J\'ai entendu le premier oiseau ce matin.', 'Il chantait quoi ?', '[rire]« Lève-toi, paresseux. »']],
        [['Quelle chaleur !', 'Même mon ombre cherche de l\'ombre.'],
          ['On devrait aller à la rivière.', 'On devrait travailler.', 'On devrait aller à la rivière, alors.'],
          ['Les blés sont hauts, cette année.', '[/fierte]Plus hauts que ton aîné.'],
          ['Les soirées sont longues. J\'aime ça.', 'Moi aussi. On a le temps de ne rien dire.']],
        [['Les feuilles tombent.', 'Elles savent quelque chose.'],
          ['Il faut rentrer du bois.', 'Tu dis ça tous les ans.', 'Et tous les ans, il fait froid.'],
          ['Ça sent la pomme jusque chez moi.', '[rire]C\'est moi. J\'en ai mangé neuf.'],
          ['J\'aime l\'automne. Tout le monde ralentit.', 'Moi, il me donne envie d\'écrire à quelqu\'un. Mais je ne sais pas écrire.']],
        [['J\'ai froid aux oreilles.', '[rire]Tu en as beaucoup.'],
          ['Tout est blanc.', 'On dirait que le monde attend qu\'on dessine dessus.'],
          ['Il reste combien de bois ?', 'Assez. Si on se serre.', '[/joie]Alors serrons-nous.'],
          ['Tu as vu mes pas dans la neige ?', 'Ils tournent en rond.', '[hausse]Oui. Moi aussi.']]
      ][s];
      const hj = heureJour();
      if (hj < 0.36) S.push(['Bien dormi ?', 'J\'ai rêvé que je travaillais.', '[rire]Tu devrais te faire payer.'], ['Déjà debout ?', '[hausse]Mon coq n\'a aucune pitié.'], ['[coucou]Belle matinée.', 'On verra. Elle n\'a pas fini.']);
      if (hj > 0.66) S.push(['Encore une journée de faite.', 'Elle était bien ?', '[oui]Elle était là.'], ['Regarde le ciel.', '[/emerveille]Quelqu\'un a renversé quelque chose.'], ['Tu rentres ?', 'Le feu m\'attend.', 'Bonne nuit, alors.']);
      S.push(['Ça va ?', 'Ça va. Et toi ?', 'Ça va.', '+[rire]On est bavards, aujourd\'hui.'], ['Tu faisais quoi ?', 'Rien.', 'Je peux t\'aider ?'], ['J\'ai oublié ce que je venais te dire.', 'C\'était important ?', '[hausse]Sûrement.']);
      if (v && v.niveau >= 2 && chance(0.25)) S.push([`${v.nom} a bien grandi. Je ne reconnais plus personne.`, 'Moi, je te reconnais.', '[/joie]C\'est déjà ça.']);
      return conv('temps', ['🌸', '☀️', '🍂', '❄️'][s], 'parlent du temps qu\'il fait', varie('temps' + s, S));
    },

    metier(h, a) {
      const c = {
        bucheron: [['J\'ai abattu un chêne, ce matin.', 'Il t\'avait fait quoi ?', '[/tristesse]Rien. C\'est bien ce qui me gêne.'], ['Un arbre, ça met cent ans à pousser.', 'Et ça tombe en une matinée.', 'Oui. J\'y pense à chaque coup de hache.'], ['Tu entends ? Ça craque avant de tomber.', 'Il se plaint ?', 'Il prévient.']],
        fermier: [['Le blé, il faut lui parler.', 'Et il répond ?', '[/fierte]Il pousse. C\'est sa façon.'], ['J\'ai mal au dos.', 'La terre est basse.', 'Elle pourrait faire un effort.'], ['Un grain donne trente grains.', 'Et une journée ?', '[rire]Un mal de reins.']],
        pecheur: [[`Il était grand comme ÇA !`, '[/surprise]Et il est où ?', '[hausse]Il avait un rendez-vous.'], ['Le poisson, c\'est de la patience avec des arêtes.', 'Et quand ça ne mord pas ?', 'C\'est de la patience tout court.'], ['J\'ai parlé à la mer toute la journée.', 'Elle a dit quoi ?', '« Ploc. »']],
        chasseur: [['Le cerf m\'a regardé. Je n\'ai pas tiré.', 'Et alors ?', '[/tristesse]Et alors on mangera des baies.'], ['Dans la forêt, si tu n\'entends rien, c\'est qu\'on t\'écoute.', '[/peur]Tu n\'étais pas obligé de me le dire.'], ['J\'ai suivi des traces tout le matin.', 'Et ?', '[rire]C\'étaient les miennes.']],
        mineur: [['En bas, il n\'y a ni jour ni nuit.', 'Il y a quoi, alors ?', 'Des cailloux. Et le temps.'], ['J\'ai trouvé une pierre qui brille.', 'De l\'or ?', '[hausse]Non. Mais elle est contente quand même.'], ['La montagne grince, la nuit.', '[/peur]Elle va tomber ?', 'Non. Elle se retourne dans son lit.']],
        batisseur: [['Une maison, ça commence par un trou.', 'Et ça finit ?', 'Ça ne finit pas. Demande à la mienne.'], ['Regarde ce mur. Droit comme un i.', '[/surprise]Il penche.', '[hausse]C\'est un i en marche.']],
        forgeron: [['Le fer, il faut le frapper quand il est chaud.', 'Et quand il est froid ?', 'Aussi. Mais il s\'en souvient.'], ['Je n\'entends plus rien de l\'oreille gauche.', 'QUOI ?', '[rire]Ah, toi aussi ?']],
        pretre: [[`J'ai parlé ${nomDuCiel(h, 'a')} ce matin.`, 'Et ?', 'Beaucoup de vent. Très encourageant.'], ['Tu pries, toi ?', 'Quand j\'ai peur.', 'C\'est déjà une prière.']],
        soldat: [['J\'ai monté la garde toute la nuit.', 'Et il s\'est passé quoi ?', '[/fierte]Rien. C\'est grâce à moi.'], ['Mon épée s\'ennuie.', 'Laisse-la s\'ennuyer.', 'Oui. C\'est mieux.']],
        cueilleur: [['Celles-là sont bonnes. Celles-là, on voit des couleurs.', 'Lesquelles tu as mangées ?', '[/emerveille]Tu es très violet, aujourd\'hui.'], ['Les meilleures baies sont toujours au milieu des ronces.', 'Toujours ?', 'Toujours. C\'est le règlement.']]
      }[h.metier];
      return c ? conv('metier', '🔧', 'parlent du travail', varie('met' + h.metier, c)) : null;
    },

    manie(h, a) {
      const m = h.ame.manie;
      return conv('manie', '😄', `parlent d'une drôle d'habitude ${de_(h.prenom)}`, varie('manie', [
        [`${MANIES[m].je}`, varie('manr', ['[hausse]Chacun son truc.', '[rire/joie]Ne change jamais.', '[/surprise]…Je te crois.', 'Tu en as parlé à quelqu\'un ?', '[oui]Moi, ça me paraît raisonnable.'])],
        ['On m\'a dit que tu disais des choses sur moi.', `Que tu es la personne qui ${MANIES[m].il}.`, '[hausse]Ah. Ça, c\'est vrai.'],
        [`Tu trouves ça bizarre, toi ?`, 'Quoi donc ?', `+Le fait que tu… Enfin, on sait tous ce que tu fais.`, `[rire/joie]${MANIES[m].je}`],
        si(m === a.ame.manie, [`${MANIES[m].je}`, '[saute/joie]TOI AUSSI ?', '[calin/joie]Je savais que je n\'étais pas tout seul au monde.'])
      ]), () => { if (m === a.ame.manie) { Ame.attacher(h, a, 14); Ame.attacher(a, h, 14); } });
    },

    reve(h, a) {
      const r = h.ame.reve;
      if (!r) return null;
      const je = Ame.texteReve(h, 'je'), il_ = Ame.texteReve(h, 'il');
      if (r.etat) return conv('reve', '⭐', 'parlent d\'un rêve devenu vrai', varie('revf', [
        [`Tu te souviens ? Je voulais ${il_}.`, 'Et alors ?', `[/fierte]C'est fait.`, `[applaudit/joie]Je n'en ai jamais douté. Enfin, un peu.`],
        ['Qu\'est-ce qu\'on fait, quand on a eu ce qu\'on voulait ?', '[hausse]On dort bien. Et on trouve autre chose.']
      ]));
      const doux = Ame.sentiment(a, h) > -15 && !aTrait(a, 'grincheux');
      return conv('reve', '💭', `${h.prenom} confie son rêve à ${a.prenom}`, doux ? varie('revd', [
        ['Tu veux savoir un secret ?', '[oui]Toujours.', `Je voudrais ${je}.`, '[/emerveille]Alors fais-le. Je dirai que je te connais.'],
        [`Avant de mourir, je voudrais ${je}.`, 'Tu as le temps.', 'Tout le monde dit ça.'],
        ['Tu rêves de quoi, toi ?', 'De dormir. Et toi ?', `De ${il_}.`.replace('De a', 'D\'a').replace('De é', 'D\'é'), '[/surprise]Ah oui. Quand même.'],
        [`Un jour, tu verras.`, 'Je verrai quoi ?', `J'aurai enfin réussi à ${il_}.`, '[/joie]Garde-moi une place.']
      ]) : varie('revg', [
        [`Je voudrais ${je}.`, '[rire]Toi ?', '[/tristesse]Oui. Moi.'],
        [`Un jour, je vais ${il_}.`, 'Et la vaisselle ?', '[hausse/colere]Tu tues tout.']
      ]), () => { a.ame.sait['r' + h.id] = 1; Ame.attacher(h, a, doux ? 7 : -6); Ame.attacher(a, h, doux ? 4 : 0); if (!doux) h.humeur -= 4; });
    },

    souvenir(h, a) {
      const m = choisir(h.ame.souvenirs.filter(s => Math.abs(s.v) >= 4 && s.qui !== a.id && s.type !== 'reve').slice(-6));
      if (!m) return null;
      const n = annee() - (m.an || annee());
      const quand = m.an === null ? 'Il y a longtemps' : n <= 0 ? 'Cette année' : n === 1 ? 'L\'an dernier' : n > 14 ? 'Quand j\'étais jeune' : `Il y a ${n} ans`;
      const phrase = /^(J'|Je |Ma |Mon |Mes |On |La |Le |Les |Un |Une )/.test(m.txt) ? `${quand}, ${m.txt[0].toLowerCase()}${m.txt.slice(1)}` : `${quand}. ${m.txt}`;
      return conv('souvenir', '💭', `${h.prenom} raconte un souvenir`, m.v < 0 ? varie('souvt', [
        [`[/tristesse]${phrase}`, m.d ? 'Tu y penses encore ?' : 'Je ne savais pas.', m.d ? `Oui. ${m.d}` : 'Je ne le dis pas souvent.', '[calin]Viens là.'],
        [`[/tristesse]${phrase}`, 'Ça passe ?', 'Non. Mais on s\'habitue au poids.'],
        [`[/tristesse]Je repense à une chose. ${phrase}`, 'On fait quelques pas ?', '[oui]D\'accord.']
      ]) : varie('souvj', [
        [`[/joie]${phrase}`, m.d ? 'Tu t\'en souviens bien !' : '[/joie]Raconte encore.', m.d ? `Comme si j'y étais. ${m.d}` : '[rire]Une autre fois.'],
        [`[/joie]${phrase}`, '[oui]Tu me l\'as déjà raconté.', '[hausse]Et ? C\'était bien.'],
        [`Le meilleur jour de ma vie ? ${phrase}`, '[/joie]Tu as les yeux qui brillent.']
      ]), () => { Ame.attacher(h, a, 5); Ame.attacher(a, h, 5); });
    },

    // une nouvelle passe de bouche à oreille, et grandit
    nouvelle(h, a) {
      const n = Ame.aRaconter(h, a);
      if (!n) return null;
      const niv0 = h.ame.sait[n.id] || 0;
      const niv = Ame.transmettre(h, a, n);
      const txt = n.v[Math.min(niv, 3)];
      const croit = !aTrait(a, 'sage') || niv < 2;
      return conv('nouvelle', '❗', `${h.prenom} apprend une nouvelle à ${a.prenom}`, varie('nouv', [
        ['Tu connais la nouvelle ?', 'Non ?', txt, croit ? '[/surprise]Non !' : '[/surprise]Tu exagères.', croit ? '[oui]Si.' : '[hausse]À peine.'],
        [`[pointe]${txt}`, niv > niv0 ? '[/surprise]Tu y étais ?' : '[/surprise]Je n\'en reviens pas.', niv > niv0 ? 'Presque.' : null],
        ['Ne le répète pas.', '[oui]Promis.', txt, '[/surprise]Je vais le dire à tout le monde.'],
        [`On m'a dit que… Enfin : ${/^(L[ae]s? |Une? |On |Ceux|À |De |Des |Quand |Au |Ils? |Elles? |L'|Leur |C'|D')/.test(txt) ? txt[0].toLowerCase() + txt.slice(1) : txt}`, croit ? '[/peur]Je ne vais pas dormir.' : 'La semaine dernière, c\'était moins gros.']
      ]), () => { Ame.attacher(a, h, 2); });
    },

    // on parle de quelqu'un qui n'est pas là
    ragot(h, a) {
      const c = tiers(h, a);
      if (!c) return null;
      const s = Ame.sentiment(h, c), sa = Ame.sentiment(a, c);
      const p = c.prenom, r = c.ame.reve;
      const bon = [
        [`${p} a le cœur sur la main.`, sa < -20 ? '[non/colere]Et l\'autre main dans ma poche.' : '[oui]On n\'en fait plus, des comme ça.'],
        [`Tu savais ${qu_(p)} ${MANIES[c.ame.manie].il} ?`, '[/surprise]Non ?', '[/joie]Je trouve ça très bien.'],
        si(r && !r.etat, [`${p} m'a confié un rêve. ${Il(c)} voudrait ${Ame.texteReve(c, 'il')}.`, '[/emerveille]Je l\'en crois capable.', 'Moi aussi. Ne lui dis pas.']),
        si(c.deuil > 0, [`[/tristesse]${p} ne va pas bien.`, 'Je sais. J\'ai déposé du pain devant sa porte.', '[/joie]C\'était toi ?'])
      ];
      const mauvais = [
        [`[/colere]Ne me parle pas ${de_(p)}.`, 'Je n\'ai rien dit.', '[/colere]Tu as pensé à ' + lui(c) + '.'],
        [`Tu as vu comment ${p} me regarde ?`, sa > 20 ? `${Il(c)} regarde tout le monde comme ça. ${Il(c)} est myope.` : '[oui]J\'ai vu. C\'est louche.'],
        [`${p} ${MANIES[c.ame.manie].il}. Tu trouves ça normal, toi ?`, sa > 15 ? '[/joie]Moi, ça me plaît.' : '[non]Pas vraiment.'],
        si(h.ame.liens[c.id] && h.ame.liens[c.id].raison, [`Je n'ai pas oublié ${h.ame.liens[c.id] && h.ame.liens[c.id].raison}.`, `Avec ${p} ? C'était il y a longtemps.`, '[bras/colere]Pas dans ma tête.'])
      ];
      const neutre = [
        [`${p} ${MANIES[c.ame.manie].il}. Tu étais au courant ?`, '[/surprise]Ça explique beaucoup de choses.'],
        [`Qu'est-ce que tu penses ${de_(p)} ?`, sa > 20 ? `[/joie]Du bien.` : sa < -20 ? '[/colere]Rien de bon.' : `[hausse]${Il(c)} existe.`],
        [`${p} a encore ${choisir(['perdu son chapeau', 'parlé à son ombre', 'mis ses chaussures à l\'envers', 'dormi dans le foin', 'mangé debout'])}.`, `[rire]Du ${p} tout craché.`],
        si(c.oeil && c.oeil > G.temps, [`Tu as vu l'œil ${de_(p)} ?`, '[/surprise]Une porte ?', '[rire]Une porte avec des poings.']),
        si(c.conjoint && G.habs.get(c.conjoint), [`${p} et ${G.habs.get(c.conjoint) ? G.habs.get(c.conjoint).prenom : ''}, tu y croyais, toi ?`, '[hausse]Non. Et regarde-les.', '[/joie]On dirait deux chaussettes.']),
        si(c.ame.compagnon && G.anis.has(c.ame.compagnon), [`${p} parle à sa bête.`, 'Et alors ?', '[/surprise]La bête répond.']),
        si(c.conjoint === 0 && !estEnfant(c) && !estVieux(c), [`${p} n'a toujours personne ?`, `[hausse]${Il(c)} dit que ça ne presse pas.`, '[rire]Ça fait des années que ça ne presse pas.'])
      ];
      const ton = s > 22 ? 'bon' : s < -18 ? 'mauvais' : 'neutre';
      return conv('ragot', '🤫', `parlent ${de_(p)}, qui n'est pas là`, varie('rag' + ton, ton === 'bon' ? bon : ton === 'mauvais' ? mauvais : neutre), () => {
        // on prend un peu de l'avis de ceux qu'on aime
        const d = clamp((s - sa) * 0.12, -9, 9) * (Ame.sentiment(a, h) > 0 ? 1 : 0.3);
        if (Math.abs(d) > 1) Ame.attacher(a, c, d);
        if (Math.sign(s) === Math.sign(sa) && Math.abs(sa) > 15) { Ame.attacher(h, a, 5); Ame.attacher(a, h, 5); }
      });
    },

    blague(h, a) {
      const b = varie('blag', [
        ['Tu sais pourquoi les poules traversent ?', 'Non ?', 'Moi non plus. Je leur ai demandé, elles sont parties.'],
        ['C\'est un ours qui entre dans une taverne.', 'Et ?', 'Et rien. Tout le monde est sorti.'],
        ['Tu connais l\'histoire du sourd ?', 'Non.', 'Lui non plus.'],
        ['Quel est le comble du bûcheron ?', 'Dis ?', 'Dormir comme une souche.'],
        ['Qu\'est-ce qui est petit, rond et très en colère ?', '…Un hérisson ?', `${choisir(['Mon père', 'Le chef', 'Ma belle-mère'])}. Assis.`],
        ['J\'ai perdu mon chapeau.', 'Il est sur ta tête.', '[rire]Je sais. C\'était pour voir si tu me regardais.'],
        ['Combien il faut de nains pour changer une torche ?', 'Combien ?', 'Un. Et neuf pour lui tenir la bière.']
      ]);
      const rit = !aTrait(a, 'grincheux') || chance(0.2);
      return conv('blague', '😂', `${h.prenom} raconte une blague`, [...b, rit ? varie('ria', ['[rire/joie]Oh non.', '[rire/joie]Ha ! Je la garde.', '[rire/joie]C\'est nul. Encore une.']) : '[bras]…'], () => {
        Ame.attacher(a, h, rit ? 6 : -2); Ame.attacher(h, a, rit ? 6 : -3); if (rit) a.humeur = Math.min(100, a.humeur + 6);
      });
    },

    proverbe(h, a) {
      const p = varie('prov', ['Qui marche regarde ses pieds. Qui regarde le ciel tombe.', 'Pierre qui roule fait peur aux poules.', 'Mieux vaut un voisin sourd qu\'un voisin savant.',
        'Le vent ne demande pas son chemin.', 'La soupe la plus lente nourrit le plus longtemps.', 'Deux idiots d\'accord font un village.', 'On ne pousse pas l\'arbre pour qu\'il grandisse.',
        'La nuit, tous les feux sont des maisons.', 'Celui qui compte ses poules réveille le renard.', 'Le silence aussi, il faut le dire à quelqu\'un.']);
      return conv('proverbe', '🦉', `${h.prenom} dit un proverbe`, [`[ciel]${p}`, varie('provr', ['…', '[oui]C\'est profond.', 'Ça veut dire quoi ?', '[rire]Tu viens de l\'inventer.', 'Ma grand-mère disait le contraire.']), varie('provs', ['[hausse]Je ne sais pas. Mais ça sonne bien.', null, '[/fierte]Réfléchis-y.', null])]);
    },

    // au sujet de toi
    ciel(h, a) {
      const c = G.vie.ciel, nom = nomDuCiel(h);
      const l = [];
      if (h.ame.voix) l.push([`[/emerveille]${maj(nom)} m'a parlé.`, h.ame.foi > 60 && a.ame.foi > 40 ? '[/emerveille]Et ça disait quoi ?' : '[/surprise]Tu as pris le soleil ?', a.ame.foi > 40 ? '[ciel]Des choses simples. Comme un ami.' : '[/tristesse]Je sais ce que j\'ai entendu.'],
        ['Parfois, il y a une voix.', 'Dans ta tête ?', '[ciel]Non. Au-dessus.']);
      if (c.main) l.push(['On dit qu\'une main énorme descend du ciel.', 'Et qu\'est-ce qu\'elle fait ?', '[hausse]Elle déplace les gens.', '[/peur]Mais pourquoi ?'], ['Tu crois que ça chatouille, la main ?', '[/peur]Je ne veux pas savoir.']);
      if (c.mal > c.bien + 1) l.push([`[/peur]Qu'est-ce qu'on a fait ${nomDuCiel(h, 'a')} ?`, 'Peut-être rien.', 'C\'est pire.'], ['[/colere]Moi, le ciel, je ne lui parle plus.', '[/peur]Chut ! Il entend.'], ['Et si on nous regardait juste… pour s\'amuser ?', '[/tristesse]Alors j\'espère qu\'on est drôles.']);
      if (c.bien > c.mal) l.push([`[/joie]Il y a quelqu'un de bon, là-haut.`, 'Comment tu le sais ?', 'On est encore là.'], ['Merci pour la lumière.', 'À qui tu parles ?', `[ciel/emerveille]${maj(nomDuCiel(h, 'a'))}. Au cas où.`]);
      l.push(['Tu n\'as jamais l\'impression qu\'on nous regarde ?', '[ciel]…Si. Souvent.', '[coucou]Bonjour, alors.'],
        ['Tu crois qu\'il y a quelqu\'un, là-haut ?', aTrait(a, 'pieux') ? '[/emerveille]J\'en suis sûr' + E(a) + '.' : '[hausse]S\'il y a quelqu\'un, il a une drôle de vue.'],
        ['Et si le ciel n\'était qu\'un couvercle ?', '[/peur]Et qui aurait la main dessus ?']);
      return conv('ciel', '✨', 'se demandent si quelqu\'un les regarde', varie('ciel', l), () => { const m = (h.ame.foi - a.ame.foi) * 0.12; a.ame.foi = clamp(a.ame.foi + m, 0, 100); h.ame.foi = clamp(h.ame.foi - m * 0.5, 0, 100); });
    },

    guerre(h, a) {
      const r = royDe(h); if (!r || !r.guerres.length) return null;
      const o = G.roys.get(r.guerres[0]); if (!o) return null;
      return conv('guerre', '⚔️', 'parlent de la guerre', varie('guer', [
        [`Tu sais pourquoi on se bat contre ${leR(o)} ?`, 'Non. Et toi ?', '[/tristesse]Je pensais que toi, tu savais.'],
        ['[/peur]Tu entends ? On dirait un cor.', 'C\'est le vent.', 'Il a peur aussi, alors.'],
        aTrait(h, 'bagarreur') || h.race === 'orque' ? ['[poing/colere]On va les écraser !', '[/tristesse]Et après ?', '…', 'Après, on rentrera manger.'] : ['Leurs enfants jouent aux mêmes jeux que les nôtres.', 'Comment tu le sais ?', '[/tristesse]Je les ai vus. De loin.'],
        [`Si on ne se revoit pas…`, 'On se reverra.', '[calin]D\'accord. Mais si on ne se revoit pas.']
      ]));
    },

    faim(h, a) {
      const v = villageDe(h); if (!v || v.res.nourriture > v.membres.size * 0.6) return null;
      return conv('faim', '🍞', 'parlent du grenier vide', varie('faim', [
        ['[/tristesse]Le grenier est vide.', 'J\'ai donné ma part aux petits.', 'Moi aussi.', '[/tristesse]Alors on a faim ensemble.'],
        ['J\'ai rêvé d\'un pain.', 'Chaud ?', '[/emerveille]Fumant.', 'Arrête.'],
        ['Mon ventre fait un bruit d\'ours.', '[rire]Je croyais que c\'était un ours.']
      ]));
    },

    // gros chagrin : on console
    deuil(h, a) {
      // h console a
      const m = G.morts.get(a.ame.dernierDeuil) || mortDe(a); if (!m) return null;
      const p = m.prenom;
      return conv('deuil', '😢', `${h.prenom} console ${a.prenom}`, varie('deu', [
        ['[calin]Je suis là.', `[/tristesse]${p} aurait ri de me voir comme ça.`, `Alors ris un peu. Pour ${lui(m)}.`],
        ['Tu veux en parler ?', '[non/tristesse]Non.', '[calin]Alors on se tait ensemble.'],
        [`J'ai pensé à ${p}, ce matin.`, '[/tristesse]Moi, je n\'arrête pas.', `Raconte-moi quelque chose ${de_(lui(m))}.`, m.ame && m.ame.manie ? `[/joie]${Il(m)} ${passe(MANIES[m.ame.manie].il)}. Tu te rends compte ?` : '[/joie]Son rire. On l\'entendait d\'ici.'],
        ['Tu as mangé ?', `[/tristesse]J'ai mis l'assiette ${de_(p)}, hier soir. Par habitude.`, '[calin]Laisse-la encore un peu.']
      ]), () => { a.deuil *= 0.6; a.humeur = Math.min(100, a.humeur + 12); Ame.attacher(a, h, 16); Ame.attacher(h, a, 6); if (chance(0.4)) Ame.souvenir(a, 'console', `${h.prenom} est ${G_(h, 'resté', 'restée')} près de moi quand ça n'allait pas.`, 6, { qui: h.id }); });
    },

    malade(h, a) {
      return conv('malade', '🤒', `${h.prenom} s'inquiète pour ${a.prenom}`, varie('mal', [
        [`Tu es ${G_(a, 'tout', 'toute')} pâle.`, '[/tristesse]C\'est la lumière.', 'La lumière est très bien. C\'est toi qui es pâle.'],
        ['Tu devrais te coucher.', 'Si je me couche, j\'ai peur de ne pas me relever.', '[calin]Je te relèverai.'],
        ['Tu as pris ta tisane ?', '[non]Elle a le goût de chaussette.', 'C\'est comme ça qu\'on sait qu\'elle marche.']
      ]), () => { Ame.attacher(a, h, 8); });
    },

    bebe(h, a) {
      const b = a.enfants.map(id => G.habs.get(id)).find(u => u && age(u) < 1.5) || (h.enfants.map(id => G.habs.get(id)).find(u => u && age(u) < 1.5));
      if (!b) return null;
      const parent = b.mere === a.id || b.pere === a.id ? 1 : 0;
      const l = varie('beb', [
        [`Alors, ${b.prenom} ?`, `${Il(b)} crie. ${Il(b)} mange. ${Il(b)} crie.`, '[rire/joie]Tout va bien, donc.'],
        [`[/emerveille]${Il(b)} a tes yeux.`, 'Et ma façon de ne pas dormir.'],
        [`Je peux ${le(b)} porter ?`, `[/peur]Attention à la tête.`, `[/emerveille]${Il(b)} m'a attrapé le doigt.`]
      ]);
      const c = conv('bebe', '👶', `s'émerveillent devant ${b.prenom}`, l);
      if (!parent && c) for (const r of c.l) r[0] = 1 - r[0];
      return c;
    },

    vieux(h, a) {
      const v = villageDe(h); const m = mortDe(h);
      return conv('vieux', '👴', `${h.prenom} parle du temps passé`, varie('vieu', [
        ['De mon temps, on avait froid pour de vrai.', '[rire]Tu dis ça tous les hivers.', '[hausse]Et tous les hivers, c\'est vrai.'],
        si(v && annee() - Math.floor(v.fondation / AN) > 8, [`Quand je suis arrivé${E(h)}, il n'y avait rien, ici. Un feu.`, '[/emerveille]Un seul ?', 'Un seul. On se connaissait tous.']),
        si(m, [`[/tristesse]Je parle encore à ${m ? m.prenom : ''}, parfois.`, 'Et ça répond ?', 'Moins qu\'avant.']),
        ['Un jour, je ne serai plus là.', 'Ne dis pas ça.', `[rire]Et qui va ${choisir(['râler', 'saler la soupe', 'raconter les histoires'])} ?`],
        ['Tu sais ce que j\'ai appris, en toutes ces années ?', 'Quoi ?', '…', '+J\'ai oublié.'],
        ['Mes genoux annoncent la pluie.', 'Et ils se trompent ?', '[/fierte]Moins que le prêtre.']
      ]));
    },

    // entre époux
    couple(h, a) {
      const petits = petitsDe(h), e = petits.length ? choisir(petits) : null, n = h.enfants.length;
      const maison = G.bats.get(h.maison);
      return conv('couple', '❤️', `${h.prenom} et ${a.prenom} se retrouvent`, varie('coup', [
        ['Tu ronfles.', '[/surprise]C\'est toi qui rêves que je ronfle.', '[rire]Alors je rêve très fort.'],
        si(e && !estBebe(e), [`${e ? e.prenom : ''} ${choisir(BETISES)}.`, '[rire]Ça vient de ta famille.', 'De la tienne. J\'ai vérifié.']),
        si(e && !estBebe(e) && e.ame, [`Tu sais ce que veut ${e ? e.prenom : ''} ? ${maj(e && e.ame ? e.ame.reveE : '')}.`, '[rire/joie]Qui on est pour l\'empêcher ?']),
        ['Si c\'était à refaire ?', '[/amour]Je mettrais d\'autres chaussures. Le reste, pareil.'],
        [`[/amour]Tu te souviens de notre premier jour ?`, 'Tu avais de la farine sur le nez.', 'Tu ne me l\'as jamais dit !', '[rire/amour]Je te le dis.'],
        [`[calin/amour]Reste encore un peu.`, 'Le travail attend.', 'Il attend très bien.'],
        ['Tu m\'écoutes ?', 'Bien sûr.', 'J\'ai dit quoi ?', '[/honte]…Quelque chose de très juste.'],
        ['J\'ai réparé la porte.', 'Elle ne ferme plus.', '[/fierte]Elle ne grince plus.'],
        ['On mange quoi ?', 'Ce que tu as fait.', 'Je n\'ai rien fait.', '[rire]Alors c\'est prêt.'],
        ['[/amour]Tu as une feuille dans les cheveux.', 'Enlève-la.', '[/amour]Non. Elle te va bien.'],
        ['Ta mère est passée.', '[/peur]Elle a dit quoi ?', '[tete]Que la maison est « charmante ».', '[/peur]Oh non.'],
        ['[/amour]Raconte-moi ta journée.', 'Il ne s\'est rien passé.', '[calin/amour]Raconte-moi quand même.'],
        si(estVieux(h), ['[/amour]Tes mains sont toutes froissées.', '[/amour]Les tiennes aussi. Elles vont ensemble.', '[calin/amour]Depuis le temps.']),
        si(h.deuil > 0 && a.deuil > 0, ['[/tristesse]Tu pleures.', '[/tristesse]Toi aussi.', '[calin]Alors on fait ça à deux.']),
        si(!maison, ['On aura un toit, un jour ?', 'On a déjà quelqu\'un à qui le raconter.', '[/amour]C\'est vrai.']),
        si(!n, ['Tu crois qu\'on aura des enfants ?', '[/amour]J\'ai déjà choisi leurs bêtises.']),
        si(n >= 3, ['C\'était silencieux, avant.', '[rire]Tu regrettes ?', '[non/amour]Pas une minute. Peut-être une.']),
        si(h.humeur < 45, ['Tu as l\'air ailleurs.', '[/tristesse]Je suis fatigué' + E(a) + '.', '[calin]Pose ça sur moi. Je suis solide.'])
      ]), () => { Ame.attacher(h, a, 4); Ame.attacher(a, h, 4); h.humeur = Math.min(100, h.humeur + 4); a.humeur = Math.min(100, a.humeur + 4); });
    },

    // l'amour qui vient : 0 = premiers mots, 1 = ça se précise
    cour(h, a, t) {
      const n = h.amour && h.amour.id === a.id ? h.amour.v : 0;
      const v = villageDe(h);
      if (n < 0.45) return conv('cour', '😊', `${h.prenom} cherche ses mots devant ${a.prenom}`, varie('cou0', [
        si(G.meteo.pluie > 0.3, ['Il fait beau.', '[rire/joie]Il pleut.', '[/honte]Oui. Il fait beau, sous la pluie.']),
        si(G.meteo.pluie <= 0.3, ['Il fait beau.', '[/joie]Tu l\'as déjà dit hier.', '[/honte]Il faisait beau aussi, hier.']),
        [`[/honte]Je… Tu… Belle pierre.`, 'Quelle pierre ?', '[/honte]Aucune. Il n\'y a pas de pierre.'],
        [`J'ai fait un détour pour passer par ici.`, 'Un grand ?', '[/amour]J\'habite en face.'],
        [`[offre/honte]Tiens. Elle était toute seule.`, '[/amour]La fleur ?', 'Oui. Aussi.'],
        ['[coucou/honte]Je t\'ai fait un gâteau. Il est tombé. J\'ai mangé le sol.', '[rire/joie]Il était bon ?', '[/honte]Le sol, oui.'],
        ['[/honte]J\'avais préparé une phrase.', '[/joie]Et ?', '[/honte]Elle est partie quand tu es arrivé' + E(a) + '.'],
        ['Tu marches toujours si vite ?', '[/honte]Seulement quand on me suit.', '[/honte]Ah. Pardon. C\'était moi.', '[/joie]Je sais.'],
        [`[/honte]${a.prenom}… C'est joli, ${a.prenom}.`, '[/joie]C\'est mon nom.', '[/honte]Oui. Bravo.'],
        ['Tu sens la forêt.', '[/honte]C\'est un reproche ?', '[/amour]Non. J\'aime la forêt.'],
        [`Tu ${conjTu(MANIES[a.ame.manie].il)}, il paraît ?`, `[/honte]${MANIES[a.ame.manie].je}`, '[/amour]Je trouve ça très beau.']
      ]));
      return conv('cour', '❤️', `${h.prenom} fait la cour à ${a.prenom}`, varie('cou1', [
        ['[/amour]Quand tu arrives, on dirait qu\'on ajoute une bûche.', '[/honte]Une bûche ?', '[/honte]Dans le feu. C\'est un compliment.'],
        [`J'ai donné ton nom à un arbre.`, '[/amour]Il est beau ?', '[/amour]Il penche un peu. Vers chez moi.'],
        ['Si je tombais dans la rivière, tu sauterais ?', '[/amour]Je ne sais pas nager.', 'Et alors ?', '[/amour]Et alors je sauterais.'],
        ['[/amour]J\'ai rêvé de toi.', '[/surprise]Je faisais quoi ?', '[rire/amour]Tu me volais mes chaussures. C\'était merveilleux.'],
        ['Les gens parlent de nous.', '[/honte]Ils disent quoi ?', '[/amour]Qu\'on est lents.'],
        ['[/amour]Donne-moi ta main.', '[/amour]Elle est froide.', '[/amour]C\'est pour ça.'],
        ['[/amour]Je me suis lavé' + E(h) + '. Exprès.', '[/surprise]Mais… il fait froid !', '[/fierte]Très.'],
        ['Tu penses à quoi ?', '[/amour]À rien. À toi. C\'est pareil, en plus grand.'],
        [`[offre/amour]J'ai marché jusqu'à la mer pour ça.`, '[/amour]Un coquillage ?', 'Écoute dedans. J\'ai dit quelque chose.'],
        aTrait(h, 'solitaire') ? ['[/amour]D\'habitude, je préfère être seul' + E(h) + '.', 'Et là ?', '[/amour]Là, je préfère être seul' + E(h) + ' avec toi.'] : ['[/amour]Tu danses, à la fête ?', 'Si on me le demande.', '[courbette]Alors je m\'entraîne depuis hier.'],
        si(v, [`On pourrait… avoir une maison. Près ${choisir(['de l\'eau', 'des arbres', 'du feu'])}.`, '[/amour]Avec une fenêtre ?', '[/amour]Deux. Une chacun.'])
      ]));
    },
    demande(h, a) {
      return conv('demande', '💍', `${h.prenom} demande ${a.prenom} en mariage`, varie('dem', [
        [`[/amour]${a.prenom}, je n'ai pas de bague. J'ai trouvé une ficelle.`, '[/surprise]C\'est une demande ?', '[courbette/amour]C\'est une ficelle. Et une demande.', '[saute/amour]Oui !'],
        [`[courbette/amour]Je ronfle, je râle et je brûle la soupe. Épouse-moi.`, '[rire/amour]Tu as oublié tes défauts.', '…', '+[calin/amour]Oui. Bien sûr que oui.'],
        [`[/amour]J'ai compté. Sans toi, les jours durent plus longtemps.`, '[/amour]Et avec moi ?', '[courbette/amour]Ils n\'y suffisent pas. Marions-nous.', '[oui/amour]D\'accord. Mais c\'est moi qui sale.'],
        [`[/amour]Et si on vieillissait au même endroit ?`, '[/surprise]Quand ?', '[courbette/amour]À partir de maintenant.', '[calin/amour]J\'ai cru que tu ne le dirais jamais.'],
        h.race === 'orque' ? ['[/amour]Toi. Moi. Même tente.', '[/surprise]Pour toujours ?', '[poing/amour]Et après.', '[rire/amour]Bon. D\'accord.'] : null,
        h.race === 'nain' ? ['[/amour]J\'ai taillé une pierre. Il y a nos deux noms.', '[/surprise]Le mien est mal écrit.', '[/honte]Je peux recommencer ?', '[calin/amour]Non. Je la garde. Et toi aussi.'] : null,
        h.race === 'sylvain' ? ['[/amour]J\'ai planté deux arbres. Dans cent ans, ils se toucheront.', '[/amour]C\'est long.', '[courbette/amour]Alors commençons tout de suite.', '[oui/amour]Oui.'] : null
      ]));
    },

    // ça chauffe
    dispute(h, a, t) {
      let q = null;
      const l = h.ame.liens[a.id];
      if (l && l.raison) { q = QUERELLES.find(x => x.r === l.raison); }
      const encore = !!q;
      if (!q) q = varie('quer', QUERELLES);
      const c = G.habs.get(h.conjoint);
      const jaloux = !encore && c && a.sexe !== h.sexe ? false : !encore && c && c !== a && chance(0.15);
      const r = jaloux ? { r: `la façon de regarder ${c.prenom}` } : q;
      const lignes = jaloux ? [`[bras/colere]Tu regardes un peu trop ${c.prenom}.`, `[/surprise]${Il(c)} avait une feuille dans les cheveux !`, '[/colere]Laisse les feuilles où elles sont.']
        : encore ? varie('disp2', [[`[/colere]${maj(q.r)}. Je n'ai pas oublié.`, '[/colere]ENCORE ?', '[/colere]Encore. Et demain aussi.'], [`[/colere]Tu te crois où ?`, `[/colere]Tu m'en veux toujours pour ${q.r} ?`, `[poing/colere]OUI !`]])
          : [`[/colere]${q.a}`, `[bras]${q.b}`, varie('disp3', ['[poing/colere]Tu vas voir !', `[/colere]${mot(h, 'juron')} !`, '[/colere]Je ne te parle plus.', '[/colere/crie]RETIRE ÇA !']), varie('disp4', ['[hausse]Enfin.', '[/colere]Quand tu veux.', '[bras/colere]Fais donc.'])];
      return conv('dispute', '💢', `se disputent (${r.r})`, lignes, () => {
        for (const [x, y] of [[h, a], [a, h]]) { Ame.attacher(x, y, aTrait(x, 'pacifique') || aTrait(x, 'sage') ? -13 : -24); const li = x.ame.liens[y.id]; if (li) li.raison = r.r; x.humeur = Math.max(0, x.humeur - 8); Ame.emouvoir(x, 'colere', 7); }
        const s = Math.min(Ame.sentiment(h, a), Ame.sentiment(a, h));
        if (chance(0.5)) { ajouterBio(h, `S'est disputé${E(h)} avec ${nomComplet(a)} (${r.r}).`); Ame.souvenir(h, 'dispute', `Je me suis disputé${E(h)} avec ${a.prenom} pour ${r.r}.`, -4, { qui: a.id }); }
        if (t && t.poings) return 'bagarre';
        return s < -20 && chance(aTrait(h, 'bagarreur') || aTrait(a, 'bagarreur') || h.race === 'orque' ? 0.7 : 0.28) && !aTrait(h, 'pacifique') ? 'bagarre' : '';
      });
    },

    pardon(h, a) {
      const l = h.ame.liens[a.id]; if (!l || l.a > -18) return null;
      const r = l.raison;
      return conv('pardon', '🕊️', `${h.prenom} fait la paix avec ${a.prenom}`, varie('pard', [
        [r ? `C'était pour ${r}. Tu te rends compte ?` : 'Je ne sais même plus pourquoi on est fâchés.', r ? '[/honte]On est bêtes.' : 'Moi non plus.', '[offre]Très. Tiens, j\'ai apporté du pain.', '[calin/joie]Il est meilleur que toi.'],
        ['[/honte]J\'ai été dur' + E(h) + '.', '[bras]Oui.', '[/tristesse]Je te demande pardon.', '[hausse/joie]…Bon. Viens manger.'],
        [`Ça fait longtemps qu'on ne se parle plus.`, 'C\'était reposant.', '[rire]Avoue que je t\'ai manqué.', '[/honte]Un peu. Le mardi.']
      ]), () => {
        for (const [x, y] of [[h, a], [a, h]]) { Ame.attacher(x, y, 45); const li = x.ame.liens[y.id]; if (li) { li.a = Math.max(li.a, 12); li.raison = ''; li.ennemi = 0; } Ame.emouvoir(x, 'joie', 6); }
        ajouterBio(h, `S'est réconcilié${E(h)} avec ${nomComplet(a)}.`); ajouterBio(a, `S'est réconcilié${E(a)} avec ${nomComplet(h)}.`);
        Ame.souvenir(h, 'pardon', `J'ai fait la paix avec ${a.prenom}. Je dors mieux.`, 6, { qui: a.id });
        aVoir(h.x, h.y, [h.id, a.id], `${h.prenom} et ${a.prenom} se pardonnent enfin.`, 3);
      });
    },

    // vieux amis
    amis(h, a) {
      const com = h.ame.souvenirs.filter(m => m.qui === a.id && m.v > 0);
      const m = com.length ? choisir(com) : null, ennemi = Ame.pireEnnemi(h);
      return conv('amis', '😄', `${h.prenom} et ${a.prenom}, vieux amis, se racontent tout`, varie('ami', [
        ['[coucou/joie]Ah, te voilà !', 'Tu m\'attendais ?', '[hausse/joie]Non. Mais je suis content' + E(h) + ' que tu arrives.'],
        si(m, [`Tu te souviens ? ${m ? m.txt : ''}`, '[/joie]J\'y étais, je te rappelle.', '[rire/joie]C\'est pour ça que je te le dis.']),
        ['Si je disparaissais, tu ferais quoi ?', 'Je te chercherais.', 'Longtemps ?', '[/joie]Jusqu\'à ce que tu en aies marre.'],
        ['Tu sais garder un secret ?', '[oui]Oui.', '[rire]Moi non plus.'],
        si(ennemi, [`${ennemi ? ennemi.prenom : ''} m'énerve.`, 'Tu veux que je lui parle ?', '[/peur]Surtout pas.', '[rire]Je lui ai déjà parlé.']),
        ['On était bêtes, avant.', '[rire]Avant quoi ?', '[rire/joie]Bonne question.'],
        ['Tu mens très mal.', '[/surprise]Je n\'ai rien dit !', '[rire]Tes oreilles, si.'],
        ['J\'ai un service à te demander.', '[oui]C\'est oui.', 'Tu ne sais pas ce que c\'est.', '[hausse/joie]C\'est toi qui demandes.'],
        ['Pourquoi on est amis, au fond ?', 'Personne d\'autre ne voulait de toi.', '[rire/joie]Ni de toi.'],
        ['[/tristesse]J\'ai eu une sale journée.', '[calin]Assieds-toi. Je ne dis rien.', '…', '+[/joie]Merci. Ça va mieux.'],
        si(a.ame.reve && !a.ame.reve.etat && a.ame.sait['r' + a.id] === undefined, [`Alors, ton idée ${de_(Ame.texteReve(a, 'il'))} ?`, '[/honte]Tu t\'en souviens ?', '[/joie]J\'y pense plus que toi.']),
        [`Aujourd'hui, je ne fais rien.`, 'Je peux venir ?', '[/joie]On sera deux fois plus à ne rien faire.'],
        ['Tu as mangé ?', 'Oui. Et toi ?', 'Oui.', '[rire/joie]On remange ?']
      ]), () => { Ame.attacher(h, a, 5); Ame.attacher(a, h, 5); h.humeur = Math.min(100, h.humeur + 5); a.humeur = Math.min(100, a.humeur + 5); });
    },

    // ce qu'on vient d'inventer, et ce qu'on en pense
    invention(h, a) {
      const v = villageDe(h), d = v && v.dernierSavoir; if (!d || G.temps - d.t > AN * 2.5 || !SAV[d.id]) return null;
      const s = SAV[d.id], n = Savoirs.nomMin(s, v.race), u = G.habs.get(d.par), p = u ? u.prenom : 'quelqu\'un', le_ = /^les /.test(n) ? 'les' : /^la /.test(n) ? 'la' : 'le';
      if (u === h) return conv('invention', '💡', `${h.prenom} explique son invention à ${a.prenom}`, varie('inv1', [[`Tu veux que je te réexplique ${n} ?`, '[non]Non merci.', '[pointe/joie]Alors, d\'abord…'], ['[/fierte]C\'est moi qui ai eu l\'idée, tu sais.', 'Tu me l\'as dit hier.', '[/honte]Et avant-hier. Oui.'], ['Et si je m\'étais trompé' + E(h) + ' ?', 'Ça marche, non ?', '[/peur]Justement.']]));
      if (u === a) return conv('invention', '💡', `${h.prenom} interroge ${a.prenom} sur son invention`, varie('inv2', [[`Comment ça t'est venu, ${n} ?`, '[hausse]Je cherchais ma chaussure.', '[/emerveille]Cherche plus souvent.'], ['[/emerveille]Et maintenant, tu vas inventer quoi ?', '[rire]Une sieste.'], [`Avant toi, on faisait comment ?`, 'Mal. Mais on ne le savait pas.']]));
      return conv('invention', '💡', `parlent ${Savoirs.deNom(s, v.race)}`, varie('inv3', [[`Tu as vu ${n} ?`, 'Vu, oui. Compris, non.'], [`${maj(p)} a encore trouvé quelque chose.`, '[/peur]C\'est dangereux ?', `C'est ${n}.`, estVieux(a) ? '[bras]De mon temps, on s\'en passait.' : '[/joie]Il faut que je voie ça.'], ['Tout change si vite.', '[oui]Hier encore, on tapait sur des cailloux.', '[rire]Tu tapes encore sur des cailloux.'], [`${maj(n)}, tu crois que ça durera ?`, '[hausse]On a dit pareil du feu.'], aTrait(a, 'grincheux') ? [`Avec ${n}, on va gagner du temps.`, '[bras]Pour faire quoi ?', '…'] : null]));
    },
    arene(h, a) {
      const v = villageDe(h), b = v && Arenes.de(v); if (!b) return null; const ch = b.champion && G.habs.get(b.champion.id), der = (b.palmares || [])[(b.palmares || []).length - 1], moi = ch === h, toi = ch === a;
      return conv('arene', '🏟️', 'parlent de l\'arène', varie('are', [
        si(moi, [`Alors, ${G_(h, 'champion', 'championne')}, ça fait quoi ?`.replace(/^Alors/, '…Alors'), '[/fierte]Ça fait mal partout. Mais dans le bon sens.']), si(toi, [`Tu me signes ma cuillère ?`, '[rire]Encore ?', '[/honte]C\'est pour ma mère.']),
        si(ch && !moi && !toi, [`Personne ne battra ${ch ? ch.prenom : ''}.`, '[/fierte]Moi, je pourrais.', '[rire]Toi, tu as perdu contre une chaise.']), si(der && !der.mort, [`Tu as vu ${der ? der.g.split(' ')[0] : ''} et ${der ? der.p.split(' ')[0] : ''} ?`, '[/emerveille]J\'ai crié si fort que j\'ai perdu une dent.', 'Laquelle ?', '[rire]Celle ' + 'd\'à côté.']), si(der && der.mort, [`[/tristesse]Je n'irai plus à l'arène.`, `À cause de ${der ? der.p.split(' ')[0] : ''} ?`, '[tete]Oui. Il regardait les gradins. Il me regardait, moi.'.replace(/Il /g, der && G.morts.get(der.pi) && G.morts.get(der.pi).sexe === 'f' ? 'Elle ' : 'Il ')]),
        ['Je parie deux pains.', 'Sur qui ?', '[/joie]Sur celui qui gagne.'], ['Pousse-toi, au prochain combat. Je ne voyais que ta nuque.', '[/fierte]Elle est belle, ma nuque.', '[bras]Deux heures de nuque.']
      ]));
    },
    peuple(h, a) { // ce qui ne se dit que chez eux
      if (h.race !== a.race) return null; const o = Peuples.DITS[h.race]; return o ? conv('peuple', CULTURES[h.race].ic, `${h.prenom} et ${a.prenom} parlent comme des ${RACES[h.race].nom}`, varie('peu' + h.race, o)) : null;
    },
    captifs(h, a) {
      const v = villageDe(h); if (!v || !v.nbCaptifs) return null; const c = choisir(Captifs.de(v)), p = c.prenom;
      return conv('captifs', '⛓️', `parlent ${G_(c, 'du prisonnier', 'de la prisonnière')}`, varie('cap', [
        h.race === 'orque' ? [`${p} casse plus de pierres que toi.`, '[/colere]Répète.', '[rire]J\'ai compté.'] : [`Tu as vu comment ${p} nous regarde ?`, '[/tristesse]Comme moi, si j\'étais là-bas.'],
        [`${p} chante, le soir.`, 'Quoi ?', '[tete]Je ne comprends pas les mots. Mais j\'ai arrêté de faire du bruit pour écouter.'],
        aTrait(h, 'genereux') || aTrait(h, 'pacifique') ? [`On devrait laisser partir ${p}.`, '[/peur]Et s\'il revient avec une lance ?'.replace("s'il", G_(c, 's\'il', 'si elle')), 'Et s\'il revient avec du pain ?'.replace("s'il", G_(c, 's\'il', 'si elle'))] : [`Il mange notre pain, ${p}.`.replace(/^Il/, G_(c, 'Il', 'Elle')), 'Il porte notre bois.'.replace(/^Il/, G_(c, 'Il', 'Elle')), '[hausse]…Ça fait un partout.']
      ]));
    },
    absent(h, a) { // quelqu'un des nôtres est prisonnier
      const u = [h.conjoint, h.pere, h.mere, ...h.enfants].map(id => G.habs.get(id)).find(x => x && x.captif); if (!u) return null;
      return conv('absent', '🗝️', `${h.prenom} attend ${u.prenom}`, varie('abs', [[`Tu as des nouvelles ${de_(u.prenom)} ?`, '[/tristesse]Non. Je laisse la porte ouverte, la nuit.'], [`${u.prenom} sait nager, courir et mentir.`, 'Alors ça ira.', '[/peur]Mentir mal.'], [`[/colere]J'irai chercher ${u.prenom} moi-même.`, 'Avec quoi ?', '[/tristesse]…Je ne sais pas. Avec moi.']]));
    },
    joug(h, a) {
      const v = villageDe(h); if (!v || !v.joug) return null;
      return conv('joug', '⛓️', 'parlent de leurs nouveaux maîtres', varie('jou', [['Ils ont encore pris un sac de grain.', '[/colere]Un sur huit.', '[hausse]J\'en avais caché deux.'], [`${v.nom} avait un autre drapeau, avant.`, '[//murmure]Il est sous mon lit.'], ['On dit qu\'ils partiront un jour.', 'Qui dit ça ?', '[/fierte]Moi. Tous les soirs.']]));
    },
    morts(h, a) {
      const v = villageDe(h); if (!v || !v.menaceLoin) return null; const rh = Combat.rang(h), ra = Combat.rang(a), m = mortDe(h), pris = m && /mort-vivant|d'entre les morts|morsure/.test(m.cause || '') ? m : null;
      return conv('morts', '🧟', `${h.prenom} et ${a.prenom} parlent des morts`, varie('mrt', [
        ['[/peur]Tu les as entendus, cette nuit ?', 'J\'ai mis la table contre la porte.', '[/peur]Moi, j\'ai mis la table, le lit et ma belle-mère.'],
        ['Il paraît qu\'il faut viser la tête.', 'La tête de qui ?', '[/surprise]…La leur.'],
        si(pris, [`[/tristesse]Si je croise ${pris ? pris.prenom : ''}, là-bas… je fais quoi ?`, '[tete]Tu lui dis au revoir. Et tu ne trembles pas.']),
        si(rh >= 2 && ra < 2, ['Ne recule jamais tout droit. Tourne autour d\'eux.', '[/peur]Et s\'ils sont deux ?', '[/fierte]Alors tu tournes plus vite.']),
        si(rh < 1 && ra >= 2, ['[/peur]Comment tu fais, pour ne pas t\'enfuir ?', 'Je m\'enfuis après. Quand c\'est fini.']),
        si(rh < 1 && ra < 1, ['[/peur]On sait se battre, nous ?', '[hausse]On sait courir.', '[/joie]C\'est la moitié du métier.']),
        si(v.enceinte && v.enceinte.finie, ['Le mur tient bon.', '[/peur]Le mur, oui. C\'est la porte qui m\'inquiète.']),
        si(!v.enceinte, ['Il nous faudrait un mur.', 'Un haut.', '[/peur]Un haut tout de suite.'])
      ]));
    },
    lecon(h, a) { // un ancien des batailles montre à un novice : ça s'apprend un peu en écoutant
      if (Combat.rang(h) < 3 || Combat.rang(a) > 1 || estEnfant(a)) return null;
      return conv('lecon', '🛡️', `${h.prenom} apprend à ${a.prenom} à se battre`, varie('lec', [
        ['Montre-moi comment tu tiens ça.', '[/fierte]Comme ça.', '[/surprise]Par l\'autre bout.'],
        ['Frappe-moi.', '[/peur]Pour de vrai ?', '[poing]Pour de vrai.', '+…Bon. On va commencer par les pieds.'],
        ['Combien de fois tu as eu peur ?', `[tete]À chaque fois. ${h.cbt.n > 1 ? h.cbt.n + ' fois.' : ''}`, 'Et ça passe ?', '[/joie]Non. Mais on apprend à la mettre dans sa poche.']
      ]), () => { for (const k of ['melee', 'garde', 'sangfroid']) Combat.apprendre(a, k, 1.6, 30); Ame.attacher(a, h, 6); });
    },
    armes(h, a) {
      const o = h.eq && h.eq.arme; if (!o || h.metier !== 'soldat') return null; const n = Equipement.nomObjet(h, 'arme', o, true), v = villageDe(h);
      return conv('armes', '⚔️', `${h.prenom} parle de son arme`, varie('arm', [
        si(o.nom, [`[/fierte]Je te présente « ${o.nom} ».`, 'Tu as donné un nom à ' + n + ' ?', '[hausse]Tu as bien donné un nom à ta chèvre.']),
        si(o.hist && o.hist.length > 1, [`Avant moi, ${o.hist && o.hist[0] ? o.hist[0].nom : ''} portait cette arme.`, 'Et tu y penses ?', '[tete]À chaque fois que je la prends.']),
        si(o.par, [`C'est ${(o.par || '').split(' ')[0]} qui me l'a forgée.`, 'Elle est belle.', '[/tristesse]Oui. C\'est dommage, une belle chose qui sert à ça.']),
        ['[tete]Des fois, je la regarde et je me demande.', 'Quoi ?', h.tues ? '[/tristesse]Comment il s\'appelait.' : '[/peur]Si j\'en serai capable.'],
        si(h.eq.armure && h.eq.armure.r >= 2, ['[/fierte]Avec ça sur le dos, rien ne m\'arrive.', 'Tu ne peux plus te gratter.', '[/tristesse]Je sais. Aide-moi.']),
        si(v && v.voie === 'lame', ['[poing/fierte]On est prêts.', 'Prêts à quoi ?', '[hausse]Je ne sais pas. Mais prêts.'])
      ]));
    },
    murs(h, a) {
      const v = villageDe(h); if (!v || !v.enceinte) return null; const n = Defenses.nomMur(v, Math.max(1, Savoirs.rang(v, 'mur'))), f = v.enceinte.finie, vert = v.race === 'sylvain';
      return conv('murs', '🧱', 'parlent des murs', varie('mur', [
        si(f, ['On dort mieux, derrière un mur.', 'On voit moins loin, aussi.', '…', '+On ne peut pas tout avoir.']), si(f, ['Le mur nous protège.', 'De quoi ?', '[hausse]De ce qu\'il y a derrière.', 'Et derrière, ils disent pareil ?']),
        si(!f, [vert ? 'La haie pousse bien.' : 'Le mur avance bien.', vert ? 'Je lui ai parlé.' : 'J\'ai porté douze pierres.', '[rire]Et moi, j\'ai compté.']), si(v.attaques > 0.5, ['[/peur]La porte tiendra, cette fois ?', 'On a doublé les planches.', '[/peur]Et eux, ils ont doublé quoi ?']),
        si(!f, ['Encore combien ?', `Il en reste ${Defenses.aFaire(v)}.`, '[/surprise]Tu as compté ?', '[tete]Je les rêve.'])
      ]));
    },

    chef(h, a) {
      const v = villageDe(h); if (!v || v.chef !== a.id) return null;
      const sans = !h.maison;
      return conv('chef', '👑', `${h.prenom} s'adresse à ${G_(a, 'son chef', 'sa cheffe')}`, varie('chef', [
        si(sans, [`${G_(a, 'Chef', 'Cheffe')}, je dors dehors.`, 'Je sais. On construit.', '[hausse]Les étoiles sont jolies. Mais froides.']),
        si(v.res.nourriture < v.membres.size, [`Il n'y a presque plus rien à manger.`, '[/tristesse]Je n\'ai rien mangé non plus.', '[/surprise]Je ne savais pas.']),
        ['C\'est dur, de commander ?', 'Non. Ce qui est dur, c\'est d\'être écouté' + E(a) + '.'],
        ['[courbette]Tout va bien, au village.', '[/surprise]Vraiment ?', '[rire]Non. Mais ça fait plaisir à dire.'],
        [`Tu devrais te reposer, ${G_(a, 'chef', 'cheffe')}.`, 'Qui veillera ?', '[/joie]Moi. Je ne dors jamais. J\'ai un voisin qui ronfle.']
      ]));
    },

    // un enfant interroge un grand
    question(h, a) {
      const mam = h.mere === a.id ? 'Maman' : h.pere === a.id ? 'Papa' : a.prenom;
      const gm = [a.pere, a.mere].map(id => G.morts.get(id)).find(Boolean);
      const parent = h.mere === a.id || h.pere === a.id;
      return conv('question', '❓', `${h.prenom} pose des questions à ${a.prenom}`, varie('ques', [
        [`${mam}, pourquoi la mer ne déborde pas ?`, 'Parce qu\'elle fait attention.', '[/emerveille]Ah.'],
        ['Elle va où, la lune, le jour ?', 'Elle dort.', '[//murmure]Chuuut, alors.'],
        [`C'était comment, quand tu étais petit${E(a)} ?`, `Pareil. Mais j'étais plus petit${E(a)}.`],
        ['Pourquoi les vieux sont vieux ?', 'Parce qu\'ils ont gagné.', '[/surprise]Gagné quoi ?', '[rire]Du temps.'],
        ['Est-ce que je vais mourir ?', 'Oui.', '[/peur]Quand ?', '[calin]Pas avant le dîner. Ni mille autres.'],
        ['Qui habite dans le ciel ?', 'Quelqu\'un qui nous regarde.', 'Et il s\'ennuie pas ?', '[rire/joie]Pas avec toi.'],
        ['Pourquoi il pleut ?', 'Pour que tu prennes un bain.', '[/colere]C\'est pas juste.'],
        si(villageDe(h) && villageDe(h).enceinte, ['Pourquoi il y a un mur ?', 'Pour que le loup reste dehors.', 'Et si c\'est un loup gentil ?', '[rire]On lui ouvrira la porte.']),
        si(a.metier === 'soldat' && a.eq && a.eq.arme, ['Je peux toucher ton arme ?', '[non]Non.', 'Je peux la regarder très fort ?', '[oui/joie]Ça, oui.']),
        ['Les poissons, ils savent qu\'ils sont mouillés ?', '…', '+[hausse]Demande-leur doucement.'],
        ['C\'est quoi, demain ?', 'C\'est aujourd\'hui, mais plus tard.', '[/surprise]Encore ?!'],
        ['Pourquoi tu as des lignes sur le front ?', 'Une par bêtise.', '[/fierte]Combien c\'est moi ?', '[rire/joie]Toutes.'],
        ['Est-ce que le feu dort ?', 'Quand on ne le regarde plus.', '[/peur]Alors je le regarde.'],
        ['Où elles vont, les feuilles ?', 'Dans la terre.', 'Et après ?', '[/joie]Après, elles reviennent. En vert.'],
        ['Si je mange un pépin, je deviens un arbre ?', '[oui]Un petit.', '[/emerveille]J\'en ai mangé SEPT.'],
        [`Pourquoi ${mam === 'Papa' ? 'maman' : 'papa'} ronfle ?`, 'Pour faire peur aux loups.', '[/fierte]Ça marche.'],
        ['Il y a quoi, de l\'autre côté de la mer ?', 'Un enfant qui demande la même chose.', '[coucou]COUCOU !'],
        ['Tu as été petit' + E(a) + ', toi ?', '[/fierte]Très. Je tenais dans une botte.', '[/surprise]Laquelle ?!'],
        ['Pourquoi on dort ?', 'Pour laisser la place aux autres.', 'Quels autres ?', '…Bonne nuit.'],
        ['C\'est vrai que tu as peur ' + (aTrait(a, 'peureux') ? 'de tout' : 'des araignées') + ' ?', '[/honte]Qui t\'a dit ça ?', '[pointe]Tout le monde.'],
        ['Je peux garder le hérisson ?', 'Quel hérisson ?', '…', '+[/honte]Aucun hérisson.'],
        ['Est-ce que les nuages savent où ils vont ?', 'Pas plus que nous.', '[/joie]Alors on est des nuages.'],
        si(a.metier && a.metier !== 'aucun' && !estVieux(a), ['C\'est dur, ton travail ?', 'Certains jours.', '[/emerveille]Je peux essayer ?', '[/joie]Quand tu seras plus grand que l\'outil.']),
        si(a.ame.manie, [`Pourquoi tu ${conjTu(MANIES[a.ame.manie].il)} ?`, `${MANIES[a.ame.manie].je}`, '[/emerveille]Je peux le faire aussi ?']),
        si(parent && h.nomDe, [`C'était qui, l'autre ${h.prenom} ?`, `[/tristesse]${maj(h.nomLien || 'quelqu\'un')}. Tu ris pareil.`, '[/fierte]Alors je vais rire plus fort.']),
        si(a.ame.reve && !a.ame.reve.etat, ['C\'est quoi, ton rêve à toi ?', `[/surprise]…${maj(Ame.texteReve(a, 'il'))}.`, 'Pourquoi tu le fais pas ?', '[/honte]Mange ta pomme.']),
        si(gm && parent, [`Il est où, ${gm && gm.sexe === 'f' ? 'grand-mère' : 'grand-père'} ${gm ? gm.prenom : ''} ?`.replace(/^Il/, gm && gm.sexe === 'f' ? 'Elle' : 'Il'), '[/tristesse]Sous une pierre. Et un peu dans ton nez.', '[/surprise]Dans mon NEZ ?', `[calin/joie]Tu as exactement le sien.`]),
        si(parent, ['Tu m\'aimes plus que le pain ?', 'Ça dépend du pain.', '[/colere]' + mam + ' !', '[calin/amour]Plus que tout le blé du monde.']),
        ['Est-ce que les arbres ont mal ?', '…Je ne sais pas.', '[courbette]Je vais leur demander.'],
        [`Quand je serai grand${E(h)}, je vais ${h.ame.reveE}.`, '[/joie]Très bien. Mais finis ta soupe.'],
        ['Pourquoi tu travailles tout le temps ?', 'Pour que tu puisses jouer.', '[/joie]Alors je vais jouer très fort.']
      ]), () => {
        Ame.attacher(h, a, 6); Ame.attacher(a, h, 6); a.humeur = Math.min(100, a.humeur + 6);
        if (parent && chance(0.3)) Ame.souvenir(h, 'parent', `${mam} répondait à toutes mes questions.`, 6, { qui: a.id });
      });
    },
    gamins(h, a) {
      const s = indexSaison(), v = villageDe(h);
      return conv('gamins', '😆', `${h.prenom} et ${a.prenom} refont le monde`, varie('gam', [
        [`Quand je serai grand${E(h)}, je vais ${h.ame.reveE}.`, `[/surprise]Moi, je vais ${a.ame.reveE}.`, '[saute/joie]On se fait un pacte ?'],
        ['Mon père, il est plus fort que le tien.', '[/colere]Le mien, il a tué un ours.', '[/surprise]Un vrai ?', '[/honte]…Un petit.'],
        ['Chiche que tu manges ça.', '[/peur]C\'est quoi ?', '[rire]On sait pas. C\'est ça qui est bien.'],
        ['T\'as peur du noir ?', '[non]Non. C\'est le noir qui a peur de moi.', '[/emerveille]Whoa.'],
        ['On dit que t\'es un loup et que moi je suis le feu.', '[/colere]J\'étais déjà le loup hier !'],
        ['J\'ai une dent qui bouge.', '[/emerveille]FAIS VOIR.', '[/fierte]C\'est deux pommes pour regarder.'],
        si(s === 3, ['Tire la langue !', '[/joie]Bleuh… Ça a goût de rien.', '[rire/joie]C\'est de la neige !']),
        si(v && v.nomCiel, ['Tu crois qu\'il nous voit, là-haut ?', '[coucou/joie]COUCOU !', '[/emerveille]Un nuage a bougé !']),
        si(v && Savoirs.sait(v, 'ecole') && G.bats.has(v.ecole), ['Tu as appris quoi, à l\'école ?', 'Que deux et deux font quatre.', '[/surprise]Toujours ?', '[hausse]Pour l\'instant.']),
        si(v && Savoirs.sait(v, 'ballon'), ['Un jour, je monterai dans le ballon.', 'Et tu feras quoi, là-haut ?', '[/joie]Je ferai coucou à tout le monde. Même aux ennemis.']),
        ['On fait un club ?', 'Un club de quoi ?', '[/fierte]De nous deux.', '[/joie]Je veux être chef.'],
        ['J\'ai vu un fantôme.', '[/peur]Où ?', '[pointe]Là. Ah non, c\'est mon oncle.'],
        ['Je sais siffler avec mon coude.', '[/surprise]Montre !', '…', '+[/honte]Ça marche mieux le matin.'],
        ['Si on creuse, on arrive où ?', 'Chez les nains.', '[/emerveille]On creuse ?', '[saute/joie]ON CREUSE !'],
        ['J\'ai échangé ma sœur contre une grenouille.', '[/surprise]Et ta mère est d\'accord ?', '[hausse]Elle a pas encore compté.'],
        ['Toi, tu serais la princesse.', '[bras]Non. Moi, je suis le dragon.', '[/emerveille]C\'est mieux, en fait.'],
        ['Tu crois que les pierres grandissent ?', 'La mienne, oui. Je l\'arrose.'],
        ['Je me marierai jamais.', '[/joie]Moi non plus. On se marie pas ensemble ?', '[oui]D\'accord.'],
        ['Mon grand-père a cent ans.', 'Le mien a mille ans.', 'Le mien est MORT.', '[/tristesse]…T\'as gagné.'],
        ['Regarde, je sais faire l\'arbre.', 'Tu bouges.', '[/colere]Il y a du VENT.'],
        ['Les grands, ils savent tout ?', 'Non. Ils font semblant.', '[/peur]Alors qui sait ?', '[hausse]Les poules.']
      ]), () => { Ame.attacher(h, a, 9); Ame.attacher(a, h, 9); });
    },

    etranger(h, a) {
      return conv('etranger', '🌍', `${RACES[h.race].sing} et ${RACES[a.race].sing.toLowerCase()} se rencontrent`, varie('etr', [
        [`Tu es ${G_(a, 'un', 'une')} ${G_(a, RACES[a.race].sing, RACES[a.race].singF).toLowerCase()} ? Je t'imaginais autrement.`, 'Comment ?', { humain: 'Moins bavard' + E(a) + '.', sylvain: 'Avec plus de feuilles.', nain: 'Plus haut' + E(a) + '.', orque: 'Moins poli' + E(a) + '.' }[a.race]],
        ['On m\'a dit que les tiens mangeaient les enfants.', '[/surprise]On m\'a dit la même chose de vous !', '[rire/joie]Qui raconte ça ?'],
        ['C\'est comment, chez toi ?', 'Pareil. Mais c\'est chez moi.', '[oui]Je comprends.']
      ]), () => { Ame.attacher(h, a, 8); Ame.attacher(a, h, 8); });
    }
  };

  // « parle aux poules » → imparfait (pour les morts) et deuxième personne (pour lui en parler)
  const IRREG = { a: ['avait', 'as'], rit: ['riait', 'ris'], 's\'endort': ['s\'endormait', 't\'endors'], quitte: ['quittait', 'quittes'] };
  // (déclarations remontées : utilisées aussi dans les sujets)
  function conjuguer(il, k) { // k : 0 imparfait, 1 deuxième personne
    let deb = '', m;
    if (il.startsWith('ne ')) { deb = 'ne '; il = il.slice(3); }
    if (il.startsWith('se ')) { deb = k ? 'te ' : 'se '; il = il.slice(3); }
    m = /^(\S+)(.*)$/.exec(il);
    let vb = m[1], reste = m[2];
    if (IRREG[vb]) vb = IRREG[vb][k];
    else { if (vb.startsWith('s\'')) { deb = k ? 't\'' : 's\''; vb = vb.slice(2); } vb = k ? vb + 's' : vb.replace(/è(re)$/, 'é$1').replace(/e$/, vb.endsWith('ge') ? 'eait' : 'ait'); }
    if (k) reste = reste.replace('son écharpe', 'ton écharpe'); else reste = reste.replace('personne ne regarde', 'personne ne regardait');
    return deb + vb + reste;
  }
  const passe = il => conjuguer(il, 0), conjTu = il => conjuguer(il, 1);

  // --- choisir un sujet ---
  function converser(h, a, t) {
    const ef = estEnfant(h), ea = estEnfant(a);
    Ame.de(h); Ame.de(a);
    const lien = h.ame.liens[a.id];
    const s = Ame.sentiment(h, a), sa = Ame.sentiment(a, h);
    const S = [];
    const p = (nom, w) => { if (w > 0) S.push([nom, w]); };
    if (t && t.demande) return SUJETS.demande(h, a);
    if (t && t.sujet && SUJETS[t.sujet]) { const c = SUJETS[t.sujet](h, a, t); if (c) return c; }
    if (ef && ea) { p('gamins', 6); p('manie', 0.6); p('nouvelle', 1); }
    else if (ef) p('question', 10);
    else if (ea) { // un grand parle à un enfant : c'est l'enfant qui questionne
      const c = SUJETS.question(a, h); if (c) for (const r of c.l) r[0] = 1 - r[0]; return c;
    } else {
      if (h.race !== a.race && (!lien || lien.n < 2)) p('etranger', 12);
      if (!lien && !Ame.parente(h, a)) p('rencontre', 9);
      if (a.deuil > 0 && s > -20) p('deuil', 30);
      if (a.malade > 0 && s > -20) p('malade', 9);
      if (h.conjoint === a.id) p('couple', 26);
      else if (t && (t.cour || (h.amour && h.amour.id === a.id && h.amour.v > 0.2))) p('cour', 60);
      if (s < -18) { p('dispute', 14 + (aTrait(h, 'bagarreur') ? 16 : 0) + (h.race === 'orque' ? 5 : 0)); p('pardon', (aTrait(h, 'sage') || aTrait(h, 'pacifique') || aTrait(h, 'genereux') ? 16 : 5)); }
      else if (Ame.entente(h, a) < -5 && h.conjoint !== a.id) p('dispute', 5 + (aTrait(h, 'bagarreur') || aTrait(h, 'grincheux') ? 8 : 0) + (h.race === 'orque' ? 4 : 0));
      if (s > 38 && h.conjoint !== a.id) p('amis', 9);
      if (s > -18) {
        p('banalites', 3); p('metier', 2.4); p('manie', 1.6); p('blague', aTrait(h, 'joyeux') ? 5 : 1.6); p('proverbe', h.ame.manie === 'proverbes' ? 14 : aTrait(h, 'sage') ? 3 : 0.6);
        p('reve', s > 10 ? 3.6 : 0.8); p('souvenir', s > 5 ? 3 : 0.8); p('nouvelle', aTrait(h, 'bavard') ? 9 : 5); p('ragot', aTrait(h, 'bavard') ? 6 : 3.2);
        const vv = villageDe(h);
        if (vv && vv.dernierSavoir && G.temps - vv.dernierSavoir.t < AN * 2.5) p('invention', 5); if (h.metier === 'soldat') p('armes', 3.5); if (vv && vv.menaceLoin) p('morts', vv.menace ? 14 : 6); if (Combat.rang(h) >= 3 && Combat.rang(a) < 2) p('lecon', vv && vv.menaceLoin ? 9 : 3); if (vv && vv.enceinte) p('murs', vv.enceinte.finie ? 1.2 : 3);
        if (h.ame.esprit && h.ame.esprit.souci && s > 4) p('conseil', aTrait(a, 'sage') || estVieux(a) ? 24 : 15);
        p('peuple', 2.6); p('absent', 14); if (vv && Arenes.de(vv)) p('arene', 4); if (vv && vv.nbCaptifs) p('captifs', 4); if (vv && vv.joug) p('joug', 5);
        p('ciel', 0.9 + h.ame.foi * 0.02 + (h.ame.voix ? 3 : 0) + G.vie.ciel.recent * 3); p('guerre', 5); p('faim', 7); p('bebe', 4); p('chef', 6);
        if (estVieux(h)) p('vieux', 7);
      }
    }
    for (let k = 0; k < 8 && S.length; k++) {
      const nom = choisirPondere(S);
      const c = SUJETS[nom](h, a, t);
      if (c && c.l.length) return c;
      S.splice(S.findIndex(e => e[0] === nom), 1);
    }
    return SUJETS.banalites(h, a);
  }

  // --- en passant : juste un mot ---
  function salutation(h, a) {
    const s = Ame.sentiment(h, a), hj = heureJour(), p = a.prenom;
    if (h.mere === a.id) return choisir(['Maman !', 'Maman, regarde !']);
    if (h.pere === a.id) return choisir(['Papa !', 'Papa, regarde !']);
    if (a.mere === h.id || a.pere === h.id) return choisir([`Ne cours pas trop loin, ${p} !`, `${p} ! Ton manteau !`, 'Mon trésor.', `Doucement, ${p}.`]);
    if (h.conjoint === a.id) return choisir(['À ce soir.', 'Mon cœur.', 'Fais attention à toi.', 'Tu me manquais.', `Hé, ${G_(a, 'beau brun', 'ma belle')}.`]);
    if (s <= -45) return choisir(['Hmpf.', 'Tsss.', 'Tiens. Toi.', 'Passe ton chemin.']);
    if (s >= 50) return choisir([`Hé, ${p} !`, `${p} ! Tu tombes bien !`, 'Mon ami' + E(a) + ' !', 'On se voit ce soir ?', `Ça va, ${p} ?`]);
    if (h.race === 'orque') return choisir(['Grmf.', `Hé, ${p}.`, 'Toi.']);
    return choisir([hj > 0.68 ? `Bonsoir, ${p}.` : `Bonjour, ${p}.`, `Tiens, ${p}.`, `Ça va, ${p} ?`, mot(h, 'salut') + '.', 'Belle journée, hein ?']);
  }

  return { converser, salutation, varie, repliques, passe, conjTu, SUJETS, mortDe, petitsDe, BETISES, mot };
})();
