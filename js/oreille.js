'use strict';
// ===== Ici-Bas · l'oreille : tu parles à un habitant, il comprend, répond avec sa vraie vie, et t'obéit… ou pas =====
// Tout se passe ici, sans réseau : on reconnaît l'intention d'une phrase française, puis on répond d'après l'état du monde.

const Oreille = (() => {
  const { varie, mortDe, petitsDe, SUJETS } = Paroles;
  const E = accordE, maj = premiereMaj;
  const G_ = (u, m, f) => u.sexe === 'f' ? f : m;
  const Il = u => u.sexe === 'f' ? 'Elle' : 'Il';
  const norm = s => ' ' + s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9? ]/g, ' ').replace(/\?/g, ' ? ').replace(/\s+/g, ' ').trim() + ' ';
  const L = (txt, g = '', e = '', ton = '') => ({ txt, g, e, ton });

  // de qui parle-t-on ? d'abord les proches, puis le village, puis le reste du monde et les morts de la famille
  function trouverPersonne(h, n) {
    const cand = [];
    const voir = (u, w) => { const p = norm(u.prenom).trim(); if (p.length > 1 && n.includes(' ' + p + ' ')) cand.push([u, w + (n.includes(' ' + norm(u.nom).trim() + ' ') ? 50 : 0)]); };
    for (const u of G.habs.values()) if (u !== h && u.ame) voir(u, Ame.parente(h, u) ? 30 : u.vil === h.vil ? 20 : h.ame.liens[u.id] ? 15 : 1);
    for (const id of [h.pere, h.mere, h.veuf, ...h.enfants, h.ame.dernierDeuil]) { const m = G.morts.get(id); if (m) voir(m, 12); }
    const rel = [[/ (ta|votre) mere | (ta|votre) maman /, h.mere], [/ (ton|votre) pere | (ton|votre) papa /, h.pere], [/ (ta|votre) femme | (ton|votre) mari | (ton|ta|votre) epou\w+ /, h.conjoint || h.veuf]];
    for (const [r, id] of rel) if (r.test(n)) { const u = G.habs.get(id) || G.morts.get(id); if (u) cand.push([u, 40]); }
    if (/ (ton|ta|votre) (meilleur\w* )?amie? /.test(n)) { const u = Ame.meilleurAmi(h); if (u) cand.push([u, 40]); }
    if (/ (le|la|ton|ta|votre) (chef|cheffe) /.test(n)) { const v = villageDe(h), u = v && G.habs.get(v.chef); if (u && u !== h) cand.push([u, 25]); }
    if (/ (ton|ta|votre|le|la) (fils|fille|enfant|petit|petite|bebe) /.test(n)) { const l = petitsDe(h); if (l.length) cand.push([l.find(u => (/fille/.test(n) ? u.sexe === 'f' : /fils/.test(n) ? u.sexe === 'h' : true)) || l[0], 22]); }
    cand.sort((a, b) => b[1] - a[1]);
    return cand.length ? cand[0][0] : null;
  }

  // --- réponses par sujet ---
  const R = {
    salut: h => varie('osal', [L('Bonjour… toi.', 'coucou'), L('Salut, là-haut.', 'coucou', 'joie'), h.ame.voix > 2 ? L('Ah, te revoilà !', 'coucou', 'joie') : null, aTrait(h, 'grincheux') ? L('Moins fort. J\'ai une tête, moi.', 'bras') : null, heureJour() > 0.7 ? L('Bonsoir. Tu ne dors jamais ?', 'coucou') : L('Bonjour. Tu as bien dormi ? Tu dors ?', 'coucou')]),
    qui: h => {
      const v = villageDe(h);
      return [L(`${h.prenom} ${h.nom}${h.titre ? `, dit${E(h)} « ${h.titre} »` : ''}. ${ans(Math.floor(age(h)))}.${v ? ` De ${v.nom}.` : ''}`, 'courbette'), L(varie('oqui', [MANIES[h.ame.manie].je, h.traits.length ? `On me dit ${nomTrait(h, h.traits[0]).toLowerCase()}. On exagère.` : null]))];
    },
    age: h => L(`${ans(Math.floor(age(h)))}. ${estEnfant(h) ? 'Et demi !' : estVieux(h) ? 'Mes genoux disent plus.' : 'Enfin, je crois. On compte mal, l\'hiver.'}`),
    cava: h => {
      if (h.malade > 0) return L(varie('ocv1', ['Je tiens debout. C\'est déjà ça.', 'Tout tourne. Tu peux arrêter le monde une minute ?']), 'tete', 'tristesse');
      if (h.deuil > 0) { const m = G.morts.get(h.ame.dernierDeuil) || mortDe(h); return L(m ? `${m.prenom} n'est plus là. Alors non. Pas vraiment.` : 'Pas vraiment.', 'tete', 'tristesse'); }
      if (h.faim > 0.7) return L('J\'ai faim. Tu n\'aurais pas du pain, là-haut ?', '', 'tristesse');
      const pire = Ame.pireEnnemi(h);
      if (pire && chance(0.35)) return L(`Ça irait mieux sans ${pire.prenom}.`, 'bras', 'colere');
      if (h.humeur > 72) return L(varie('ocv2', ['Oui. Vraiment. Je ne sais même pas pourquoi.', 'Très bien. Ne le dis à personne, ça porte malheur.', `${h.conjoint && G.habs.get(h.conjoint) ? `${G.habs.get(h.conjoint).prenom} m'a souri ce matin. Alors oui.` : 'Le soleil est là. Moi aussi.'}`]), 'oui', 'joie');
      if (h.humeur < 42) return L(varie('ocv3', ['J\'ai connu mieux.', 'Demande-moi demain.', !h.maison && villageDe(h) ? 'Je dors dehors. Devine.' : 'C\'est une journée grise. Dedans, surtout.']), 'hausse', 'tristesse');
      return L(varie('ocv4', ['Ça va. Et toi ? On te le demande, parfois ?', 'Comme un mardi.', 'Doucement. C\'est une bonne vitesse.']), 'hausse');
    },
    fais: h => {
      const act = h._act || h.act;
      return L(varie('ofai', [act ? `Moi ? ${premiereMaj(enJe(act))}.` : 'Rien. Je suis très occupé' + E(h) + ' à ne rien faire.', act ? `Tu ne vois pas ? ${premiereMaj(enJe(act))}.` : null, act ? `${premiereMaj(enJe(act))}. Enfin, jusqu'à ce que tu parles.` : null]));
    },
    pense: h => L(Recits.pensee(h).replace(/^\((rêve|cauchemar)\) /, '')),
    reve: h => {
      if (estEnfant(h)) return L(`Je veux ${h.ame.reveE} !`, 'saute', 'joie');
      const r = h.ame.reve;
      if (!r) return L('Je n\'y ai jamais pensé. C\'est grave ?', 'hausse');
      if (r.etat) return [L(`${maj(Ame.texteReve(h, 'il'))}. Et je l'ai fait.`, 'oui', 'fierte'), L('Maintenant, il m\'en faut un autre.', 'hausse')];
      return [L(`Je voudrais ${Ame.texteReve(h, 'je')}.`, 'ciel', 'emerveille'), L(varie('orev', [r.her ? `C'était le rêve ${de_(r.her)}. C'est le mien, maintenant.` : null, 'Tu crois que c\'est possible ? Toi, tu vois loin.', 'Ne le répète pas. À qui tu parles, toi ?', { sommet: 'Tu ne pourrais pas rapprocher la montagne ?', amour: 'Tu connais quelqu\'un ?', animal: 'Il me faudrait juste une bête qui n\'ait pas peur.', ciel: 'Remarque… c\'est peut-être en train d\'arriver.', chef: 'Mais il faudrait qu\'on m\'écoute.' }[r.type]]))];
    },
    peur: h => {
      const l = [];
      if (h.ame.manie === 'lapins') l.push(L('Les lapins. Ne ris pas.', 'non', 'peur'));
      if (h.ame.manie === 'lune') l.push(L('La lune. Tu la connais ? Dis-lui d\'arrêter.', 'ciel', 'peur'));
      if (h.ame.crainte > 35) l.push(L('De toi. Un peu.', 'tete', 'peur'));
      const p = petitsDe(h); if (p.length) l.push(L(`Qu'il arrive quelque chose à ${p[0].prenom}. Le reste, je m'en arrange.`, 'tete'));
      const c = G.habs.get(h.conjoint); if (c) l.push(L(`De me réveiller un matin, et ${qu_(c.prenom)} ne soit plus là.`, 'tete', 'tristesse'));
      if (aTrait(h, 'courageux')) l.push(L('De rien. …Bon, des orties.', 'bras', 'fierte'));
      if (aTrait(h, 'peureux')) l.push(L('Tu as combien de temps ?', '', 'peur'));
      if (estVieux(h)) l.push(L('Avant, de mourir. Maintenant, qu\'on m\'oublie.', 'tete'));
      if (estEnfant(h)) l.push(L('De rien ! …Sauf du bruit derrière la porte.', 'non', 'peur'));
      l.push(L('Du noir, au fond du puits. On dirait qu\'il respire.', '', 'peur'), L('De l\'hiver. Il compte les bûches, lui aussi.'));
      return choisir(l);
    },
    amour: h => {
      const c = G.habs.get(h.conjoint);
      if (estEnfant(h)) return L('Beurk.', 'non');
      if (c) return L(varie('oam', [`${c.prenom}. Depuis le premier jour. Enfin, le troisième.`, `${c.prenom}. ${Il(c)} ${MANIES[c.ame.manie].il}. Qui résisterait ?`, `J'aime ${c.prenom}. Même quand ${ilElle(c)} parle en dormant.`]), 'oui', 'amour');
      if (h.amour && h.amour.v > 0.1) { const u = G.habs.get(h.amour.id); if (u) return [L(`${u.prenom}. Mais ${ilElle(u)} ne le sait pas.`, 'tete', 'honte'), L('Ne lui dis RIEN.', 'non', 'peur')]; }
      const m = G.morts.get(h.veuf); if (m) return L(`${m.prenom}. Toujours ${m.prenom}. Ça ne s'arrête pas, tu sais.`, 'tete', 'tristesse');
      return L(aTrait(h, 'solitaire') ? 'Personne. Et c\'est très bien. …Pourquoi, tu connais quelqu\'un ?' : 'Personne ne m\'a encore regardé' + E(h) + ' assez longtemps.', 'hausse');
    },
    famille: h => {
      const c = G.habs.get(h.conjoint), vivants = h.enfants.map(id => G.habs.get(id)).filter(Boolean), m = G.habs.get(h.mere), p = G.habs.get(h.pere);
      if (estEnfant(h)) return L(m || p ? `${m ? 'Maman s\'appelle ' + m.prenom : ''}${m && p ? '. ' : ''}${p ? 'Papa, c\'est ' + p.prenom : ''}. ${m ? 'Elle' : 'Il'} sent le pain.` : 'Je n\'ai plus mes parents. Mais on s\'occupe de moi.', '', m || p ? 'joie' : 'tristesse');
      const l = [];
      if (vivants.length) l.push(L(`${vivants.length > 1 ? vivants.length + ' enfants' : 'Un enfant'} : ${Ame.prenomsDe(vivants.map(u => u.id))}. ${choisir(['Ils me feront vieillir.', 'Du bruit et des miettes. Je ne changerais rien.', 'Je compte, le soir. Pour être sûr' + E(h) + '.'])}`, 'oui', 'joie'));
      if (c) l.push(L(`Et ${c.prenom}. Sans ${c.sexe === 'f' ? 'elle' : 'lui'}, je mettrais mes bottes à l'envers.`, '', 'amour'));
      const d = mortDe(h); if (d) l.push(L(`Et ${d.prenom}. Je ${d.sexe === 'f' ? 'la' : 'le'} compte encore.`, 'tete', 'tristesse'));
      return l.length ? l.slice(0, 2) : L('Juste moi. On ne se dispute pas trop.', 'hausse');
    },
    ami: h => { const u = Ame.meilleurAmi(h); return u ? L(`${u.prenom}. ${varie('oami', [`${Il(u)} ${MANIES[u.ame.manie].il}. On ne choisit pas.`, 'On ne se dit pas grand-chose. C\'est pour ça que ça marche.', 'Si tu en as un seul comme ça, garde-le.'])}`, 'oui', 'joie') : L('Un vrai ami ? Pas encore. Tu es libre, toi ?', 'hausse', 'tristesse'); },
    ennemi: h => { const u = Ame.pireEnnemi(h); if (!u) return L('Personne. Même les moustiques, je leur parle.', 'non'); const l = h.ame.liens[u.id]; return L(`${u.prenom}. ${l && l.raison ? `À cause ${duQuoi(l.raison)}.` : 'Sa tête. Sa façon de respirer.'}`, 'poing', 'colere'); },
    avis: (h, u) => {
      if (!u.ame || !G.habs.has(u.id)) return L(`${u.prenom} est mort${E(u)}. ${choisir(['J\'y pense tous les jours.', 'Tu ne l\'as pas croisé' + E(u) + ', par hasard, là-haut ?'])}`, 'tete', 'tristesse');
      const s = Ame.sentiment(h, u), p = Ame.parente(h, u), l = h.ame.liens[u.id];
      if (p === 'conjoint') return L(varie('oav1', [`${u.prenom} ? Mon toit, avec des cheveux.`, `${u.prenom}, c'est la meilleure bêtise de ma vie.`]), 'oui', 'amour');
      if (p === 'enfant') return L(varie('oav2', [`${u.prenom} ? Mon trésor. Mon mal de tête. Les deux.`, `${u.prenom} aura une plus belle vie que moi. Tu y veilleras ?`]), '', 'joie');
      if (p === 'parent') return L(`${u.prenom} ? ${Il(u)} m'a tout appris. Même les gros mots.`, 'oui', 'joie');
      if (h.amour && h.amour.id === u.id && h.amour.v > 0.1) return L(`${u.prenom} ? Hein ? Quoi ? Non. Pourquoi ? Personne.`, 'non', 'honte');
      if (s >= 55) return L(`${u.prenom} ? Je lui confierais mes poules.`, 'oui', 'joie');
      if (s > 15) return L(`${u.prenom}, je l'aime bien. ${Il(u)} ${MANIES[u.ame.manie].il}.`, 'oui');
      if (s <= -45) return L(`${u.prenom} ?! ${l && l.raison ? `Tu as entendu parler ${duQuoi(l.raison)} ?` : 'Ne prononce pas ce nom.'}`, 'poing', 'colere');
      if (s < -12) return L(`${u.prenom}… On ne va pas dire que je ${u.sexe === 'f' ? 'la' : 'le'} cherche.`, 'bras');
      return L(l ? `${u.prenom} ? ${Il(u)} ${MANIES[u.ame.manie].il}. Je n'en sais pas plus.` : `${u.prenom} ? On ne s'est jamais vraiment parlé.`, 'hausse');
    },
    souvenir: (h, n) => {
      const v = / (pire|triste|dur|mauvais) /.test(n) ? -1 : / (meilleur|beau|belle|heureux|heureuse|bon) /.test(n) ? 1 : 0;
      const l = h.ame.souvenirs.filter(m => !v || m.v * v > 0), m = l.length && (v ? l.slice().sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0] : choisir(l));
      if (!m) return L(estEnfant(h) ? 'Hier ! C\'était bien, hier.' : v < 0 ? 'Rien de vraiment terrible. Je touche du bois.' : 'Ma vie est courte à raconter. Pour l\'instant.', 'hausse');
      const d = m.an === null ? '' : annee() - m.an;
      return [L(`${d === '' ? 'Il y a longtemps' : d === 0 ? 'Cette année' : d === 1 ? 'L\'an dernier' : `Il y a ${d} ans`}. ${m.txt}`, m.v > 0 ? 'oui' : 'tete', m.v > 0 ? 'joie' : 'tristesse'), m.d ? L(`${m.d} C'est drôle, ce qu'on garde.`) : null].filter(Boolean);
    },
    secret: h => {
      const S = [], u = h.amour && h.amour.v > 0.1 && G.habs.get(h.amour.id); if (u) S.push(L(`J'aime ${u.prenom}. Voilà. C'est dit.`, 'tete', 'honte'));
      const e = Ame.pireEnnemi(h); if (e) S.push(L(`C'est moi qui ai ${choisir(['caché le chapeau', 'salé la soupe', 'lâché les poules'])} ${de_(e.prenom)}.`, 'rire', 'joie'));
      S.push(L('Je fais semblant de savoir compter au-delà de cent.', 'tete', 'honte'), L('Parfois, je te parle quand tu n\'es pas là.', 'ciel'), L('Je mange avant le repas. Et après.', '', 'honte'), L('J\'ai gardé un caillou de quand j\'étais petit' + E(h) + '. Il est dans ma poche.', '', 'joie'));
      return [L('Approche. Enfin… tu es déjà partout.', '', '', 'murmure'), Object.assign(choisir(S), { ton: 'murmure' })];
    },
    manie: h => L(MANIES[h.ame.manie].je, 'hausse'),
    metier: h => {
      if (estEnfant(h)) return L('Je joue. C\'est du travail, tu sais.', 'oui', 'fierte');
      const m = METIERS[h.metier]; if (!m || h.metier === 'aucun') return L(estVieux(h) ? 'J\'ai travaillé toute ma vie. Maintenant, je regarde les autres le faire mal.' : 'Un peu de tout. Surtout du tout.', 'hausse');
      const c = SUJETS.metier(h, h); return L(`${m[h.sexe === 'f' ? 1 : 0]}. ${c ? c.l[0][1] : 'Il en faut.'}`, 'oui');
    },
    village: h => { const v = villageDe(h); if (!v) return L('Je n\'ai pas de village. Je suis de là où je pose mes pieds.', 'hausse'); const c = G.habs.get(v.chef); return L(varie('ovil', [`${v.nom}. ${accord(v.membres.size, 'personne', 'personnes')}, si on compte les bébés. Et on les entend.`, c && c !== h ? `C'est ${c.prenom} qui décide. Enfin, ${ilElle(c)} croit.` : c === h ? 'C\'est moi qui décide. Je cherche encore quoi.' : `${v.nom} ? C'est chez moi. Ça se sent au nez.`, `Il y a ${v.membres.size} personnes et une seule bonne place près du feu.`])); },
    guerre: h => { const r = royDe(h), o = r && r.guerres.length && G.roys.get(r.guerres[0]); return o ? L(varie('ogue', [`On se bat contre ${leR(o)}. Tu ne pourrais pas… arrêter ça ?`, `Contre ${leR(o)}. Demande-moi pourquoi. Je ne sais pas.`]), 'tete', 'tristesse') : L('On est en paix. On n\'y pense pas assez.', 'oui', 'joie'); },
    mort: h => { const m = G.morts.get(h.ame.dernierDeuil) || mortDe(h); if (estEnfant(h)) return L('Mourir ? C\'est quand on dort très fort ?', 'hausse'); return m ? [L(`J'ai perdu ${m.prenom}. ${m.ame ? `${Il(m)} ${Paroles.passe(MANIES[m.ame.manie].il)}.` : ''}`, 'tete', 'tristesse'), L(`Dis-moi. ${Il(m)} est avec toi ?`, 'ciel', 'tristesse')] : L(estVieux(h) ? 'J\'ai l\'âge d\'y penser et la flemme de m\'y mettre.' : 'On verra bien. Toi, tu dois savoir.', 'hausse'); },
    quiSuisJe: h => {
      const c = G.vie.ciel, nom = nomDuCiel(h);
      if (h.ame.crainte > 40) return L(`${maj(nom)}. Celui qui fait tomber des choses. Ne te fâche pas.`, 'courbette', 'peur');
      return L(varie('oqsj', [`${maj(nom)}. C'est comme ça qu'on t'appelle, ici.`, 'Je ne sais pas. Mais tu as une drôle de façon d\'écouter.', c.main ? 'La Main. J\'ai toujours su qu\'il y avait quelqu\'un au bout.' : 'Quelqu\'un qui regarde. C\'est déjà beaucoup.', aTrait(h, 'grincheux') ? 'Quelqu\'un qui n\'a pas de travail, visiblement.' : null, h.ame.foi < 20 ? 'Une voix dans ma tête. J\'ai dû manger un mauvais champignon.' : null]), 'ciel', 'emerveille');
    },
    crois: h => h.ame.foi > 60 ? L('Bien sûr que je crois en toi. Et toi, tu crois en moi ?', 'ciel', 'emerveille') : h.ame.foi > 25 ? L('Je commence. Tu parles, c\'est un bon début.', 'hausse') : L('Je crois à ce que je touche. Et toi, je ne peux pas te toucher.', 'bras'),
    reel: h => varie('oree', [L('Si je suis réel' + G_(h, '', 'le') + ' ? J\'ai mal au dos. Ça compte ?', 'hausse'), L('« Un jeu » ? Alors joue bien. J\'ai des gens à table, ce soir.', '', 'surprise'), L('Je ne sais pas. Et toi ? Quelqu\'un te regarde, là-haut ?', 'ciel'), L('Pince-toi. Moi, je ne peux pas t\'atteindre.', 'rire', 'joie')]),
    blague: h => { const c = SUJETS.blague(h, h); const l = c.l.slice(0, -1); return l.length > 2 ? [L(l[0][1], '', 'joie'), L(l[l.length - 1][1], 'rire', 'joie')] : [L(l[0][1]), L(l[l.length - 1][1], 'rire', 'joie')]; },
    proverbe: h => L(SUJETS.proverbe(h, h).l[0][1], 'ciel'),
    histoire: h => Recits.conte(h, villageDe(h)).l.slice(0, 4).map((t, k) => L(t, k === 0 ? 'pointe' : k === 3 ? 'ciel' : '')),
    chante: h => [L(varie('ocha', ['La lune a mis ses souliers, la la la…', 'J\'ai planté un caillou, il a poussé un chou…', 'Hé ho, la mer est loin, hé ho, j\'ai froid aux mains…', 'Dors, petite pluie, dors sur le toit…']), '', 'joie', 'chante'), L(aTrait(h, 'grincheux') ? 'Voilà. Content ?' : 'Il y a quarante couplets. Tu as le temps ?', 'hausse')],
    aime: h => { h.humeur = Math.min(100, h.humeur + 15); h.ame.foi = Math.min(100, h.ame.foi + 8); h.ame.crainte *= 0.7; return varie('oaim', [L('…On ne me l\'avait jamais dit de si haut.', 'tete', 'amour'), L('Moi ? Tu es sûr ? Il y a beaucoup de monde, tu sais.', 'pointe', 'surprise'), L('Je vais marcher tout droit toute la journée. Merci.', 'saute', 'joie'), aTrait(h, 'grincheux') ? L('Hm. …Répète ?', 'bras', 'honte') : null]); },
    compliment: h => { h.humeur = Math.min(100, h.humeur + 10); h.ame.foi = Math.min(100, h.ame.foi + 4); return varie('ocom', [L('Oh. Arrête. …Non, continue.', 'tete', 'honte'), L('C\'est vrai ? Attends, je le dis à tout le monde.', 'saute', 'joie'), L('Je fais ce que je peux. Mais merci de regarder.', 'courbette', 'joie')]); },
    merci: h => L(varie('omer', ['De rien. J\'ai fait quoi ?', 'C\'est toi qui me remercies ? Le monde à l\'envers.']), 'hausse', 'surprise'),
    insulte: h => {
      h.humeur = Math.max(0, h.humeur - 12); h.ame.foi = Math.max(0, h.ame.foi - 8);
      Ame.souvenir(h, 'voix', 'Le ciel m\'a insulté' + E(h) + '. Il a même articulé.', -6);
      return aTrait(h, 'bagarreur') || h.race === 'orque' ? L('DESCENDS, SI TU ES CAPABLE !', 'poing', 'colere', 'crie') : aTrait(h, 'peureux') || h.ame.crainte > 40 ? L('Pardon ! Pardon. Je ne sais pas ce que j\'ai fait.', 'courbette', 'peur') : varie('oins', [L('C\'est petit, pour quelqu\'un d\'aussi grand.', 'bras', 'tristesse'), L('…On m\'avait dit que tu étais gentil.', 'tete', 'tristesse'), L('J\'ai connu des chèvres plus polies.', 'bras', 'colere')]);
    },
    pardon: h => { h.ame.crainte *= 0.5; h.ame.foi = Math.min(100, h.ame.foi + 5); h.humeur = Math.min(100, h.humeur + 6); return varie('opar', [L('Le ciel s\'excuse. J\'aurai tout vu.', 'oui', 'surprise'), G.vie.ciel.mal > 2 ? L('Ça ne ramène personne. Mais merci de l\'avoir dit.', 'tete', 'tristesse') : L('Ce n\'est rien. Tu es tout seul, là-haut ?', 'oui')]); },
    courage: h => { h.humeur = Math.min(100, h.humeur + 12); if (h.deuil > 0) h.deuil *= 0.7; return varie('ocou', [L('…Merci. Ça va aller. Si tu le dis.', 'oui', 'joie'), L('Reste encore un peu. Sans parler, si tu veux.', 'tete', 'amour')]); },
    adieu: h => varie('oadi', [L('Déjà ? Reviens. Je serai sûrement là.', 'coucou'), L('Au revoir. Laisse la lumière allumée.', 'coucou'), L('Bonne nuit. Si la nuit existe, chez toi.', 'coucou')]),
    faim: h => { const v = villageDe(h); return L(v && v.res.nourriture < v.membres.size ? 'Le grenier sonne creux. Si tu pouvais y faire quelque chose…' : h.faim > 0.5 ? 'Un petit creux. Un grand petit creux.' : 'J\'ai le ventre plein. C\'est une belle journée.', '', h.faim > 0.5 ? 'tristesse' : 'joie'); },
    meteo: h => L(G.meteo.pluie > 0.3 ? 'Il pleut. C\'est toi ?' : ['Tout pousse. Même mes cheveux.', 'Il fait chaud. Tu ne pourrais pas souffler un peu ?', 'Les feuilles tombent. Tu les comptes, toi ?', 'J\'ai froid. Mais c\'est beau.'][indexSaison()], 'ciel'),
    bete: h => { const a = G.anis.get(h.ame.compagnon); return a ? L(`${a.nom} ? ${varie('obet', ['C\'est quelqu\'un de bien.', 'On se comprend. Surtout quand on ne dit rien.', `${a.nom} mange mes chaussettes. Je l'aime.`])}`, 'oui', 'amour') : L('Je n\'ai pas de bête. J\'ai des voisins.', 'hausse'); },
    oui: h => L(varie('ooui', ['Oui ? Oui. Bien.', 'Ah. Tant mieux.', 'D\'accord, alors.']), 'oui'),
    non: h => L(varie('onon', ['Non ? Bon.', 'Ah. Je me disais aussi.', 'Tu es sûr ? Tu vois tout, je suppose.']), 'hausse'),
    question: h => varie('oque', [L('Je ne sais pas. Personne ne m\'avait jamais posé la question.', 'hausse'), L('Bonne question. Toi, tu le sais ?', 'ciel'), aTrait(h, 'sage') ? L('La réponse est plus petite que la question.', 'oui') : null, estEnfant(h) ? L('Demande à maman.', 'hausse') : null, L('Attends, je réfléchis. …Non. Rien.', 'hausse')]),
    rien: (h, n, txt) => {
      const mots = txt.split(/[^\p{L}-]+/u).filter(m => m.length > 4);
      const m = mots.length ? choisir(mots).toLowerCase() : '';
      return varie('orie', [m ? L(`« ${maj(m)} » ? C'est un mot du ciel ?`, 'hausse', 'surprise') : L('Hein ?', 'hausse'), L('Je n\'ai pas tout compris. Mais ta voix est agréable.', 'hausse', 'joie'), m ? L(`${maj(m)}… Je vais y penser. Toute la nuit, sûrement.`, 'tete') : null, L('D\'accord. Je ne sais pas à quoi je dis d\'accord, mais d\'accord.', 'oui'), L('Tu parles comme ma grand-mère quand elle dormait.', 'rire', 'joie')]);
    }
  };
  // « coupe un chêne » → « je coupe un chêne »
  function enJe(act) {
    const IR = { va: 'je vais', a: 'j\'ai', est: 'je suis', fait: 'je fais', dort: 'je dors', suit: 'je suis', descend: 'je descends', part: 'je pars', écoute: 'j\'écoute', court: 'je cours', prend: 'je prends', dit: 'je dis', remplit: 'je remplis', construit: 'je construis', vient: 'je viens', fuit: 'je fuis', rejoint: 'je rejoins', revient: 'je reviens', erre: 'j\'erre', explore: 'j\'explore', observe: 'j\'observe', occupe: 'j\'occupe', assiste: 'j\'assiste', approche: 'j\'approche', emmène: 'j\'emmène', attend: 'j\'attends', aide: 'j\'aide', apporte: 'j\'apporte' };
    let a = act.replace(/ sa mère/, ' ma mère').replace(/ son père/, ' mon père').replace(/dans sa maison/, 'dans ma maison').replace(/est chez soi/, 'est chez moi').replace(/ s'asseoir/, ' m\'asseoir').replace(/ se coucher/, ' me coucher');
    let m = /^(se |s')(\S+)(.*)$/.exec(a);
    if (m) { const v = m[2]; const vv = { bat: 'bats', rend: 'rends', assoit: 'assieds' }[v] || v; return (/^[aeiouéèêh]/.test(vv) ? 'je m\'' : 'je me ') + vv + m[3]; }
    m = /^(\S+)(.*)$/.exec(a);
    const v = m[1];
    return (IR[v] || (voyelle(v) ? 'j\'' : 'je ') + v) + m[2];
  }
  const duQuoi = r => r.startsWith('le ') ? 'du ' + r.slice(3) : r.startsWith('les ') ? 'des ' + r.slice(4) : 'de ' + r;

  // --- les ordres ---
  // difficulté : ce que ça coûte ; il obéit selon sa foi, sa peur et son caractère
  function ordre(h, n, u) {
    const v = villageDe(h), T = t => aTrait(h, t);
    const occupe = () => { if (h.tache && ['combattre', 'fuir', 'nager', 'assaut'].includes(h.tache.type)) return true; if (h.dedans && h.tache && h.tache.type === 'dormir') { sortir(h); } finTache(h); return false; };
    const O = (dif, oui, non, fn) => ({ dif, oui, non, fn });
    const viv = u && G.habs.has(u.id) ? u : null;
    if (/ (tue|tuer|assassine|massacre|egorge) /.test(n)) return { refus: L('Non. Et ne me redemande jamais ça.', 'non', 'peur'), choc: true };
    if (/ (epouse|marie toi|marier|demande \w+ en mariage|fais la cour|seduis|declare|drague) /.test(n) && viv) {
      const ok = compatibles(h, viv);
      if (h.conjoint) return { refus: L(h.conjoint === viv.id ? 'C\'est déjà fait. Je recommencerais.' : 'J\'ai déjà quelqu\'un. Et ça me va très bien.', 'non', 'amour') };
      if (!ok) return { refus: L(viv.conjoint ? `${viv.prenom} a déjà quelqu'un. On ne casse pas ça.` : 'Non. Ça ne marche pas comme ça.', 'non') };
      return O(T('solitaire') ? 55 : 25 - Ame.sentiment(h, viv) * 0.3, L('On ne commande pas un cœur. Mais… je vais aller lui parler.', 'tete', 'honte'), L(`${viv.prenom} ? Non. Non, non. Trop beau pour moi.`.replace('beau', viv.sexe === 'f' ? 'belle' : 'beau'), 'non', 'honte'), () => { h.amour = { id: viv.id, v: Math.max(h.amour && h.amour.id === viv.id ? h.amour.v : 0, 0.55) }; if (Ame.entente(h, viv) > -14) viv.amour = viv.amour && viv.amour.id === h.id ? viv.amour : { id: h.id, v: 0.3 }; allerParler(h, viv, { cour: true }); });
    }
    if (/ (pardonne|reconcili\w+|fais la paix|faites la paix|excuse toi) /.test(n) && viv) { const s = Ame.sentiment(h, viv); return O(s < -18 ? 45 + (T('grincheux') ? 15 : 0) - (T('genereux') || T('sage') || T('pacifique') ? 25 : 0) : 5, L(s < -18 ? `…Bon. D'accord. Mais c'est pour toi que je le fais.` : `On n'est pas fâchés. Mais j'y vais.`, 'tete'), L(`Pardonner à ${viv.prenom} ? Tu n'étais pas là. ${h.ame.liens[viv.id] && h.ame.liens[viv.id].raison ? `Pour ${h.ame.liens[viv.id].raison}, jamais.` : 'Jamais.'}`, 'bras', 'colere'), () => { allerParler(h, viv, { sujet: 'pardon' }); }); }
    if (/ (frappe|tape|bats|attaque|cogne) /.test(n) && viv) { return O(T('bagarreur') ? 10 : T('pacifique') ? 130 : 75 + Ame.sentiment(h, viv) * 0.5, L(`Ha ! Avec plaisir.`, 'poing', 'joie'), L('Non. Je ne frappe pas les gens parce que le ciel s\'ennuie.', 'bras', 'colere'), () => { allerParler(h, viv, { sujet: 'dispute', poings: true }); }); }
    if (/ (console|reconforte) /.test(n) && viv) return O(0, L(`J'y vais. ${viv.prenom} ne devrait pas être seul${E(viv)}.`, 'oui'), null, () => allerParler(h, viv, { sujet: viv.deuil > 0 ? 'deuil' : '' }));
    if (/ (embrasse|enlace|fais un calin|prends \w+ dans) /.test(n) && viv) return O(Ame.sentiment(h, viv) > 25 ? 0 : 60, L('Ça, je sais faire.', 'oui', 'amour'), L('On n\'en est pas là.', 'non', 'honte'), () => rejoindre(h, viv, () => { const w = viv.x > h.x ? 1 : -1, g = h.conjoint === viv.id ? 'baiser' : 'calin'; Ame.geste(h, g, 2.4, w); Ame.geste(viv, g, 2.4, -w); Ame.attacher(viv, h, 8); Ame.emouvoir(viv, 'joie', 5); Effets.ajouter('coeurs', h.x, h.y - 0.7, { n: 4 }); }));
    if (/ (fleur|cadeau|bouquet) /.test(n) && (viv || h.conjoint) && / (offre|apporte|donne|cueille|fais) /.test(n)) { const c = viv || G.habs.get(h.conjoint); if (c) return O(Ame.sentiment(h, c) < -20 ? 70 : 5, L(`Une fleur pour ${c.prenom}. Bonne idée. Je dirai que c'est la mienne.`, 'oui', 'joie'), L(`Une fleur ? À ${c.prenom} ? Avec les racines, alors. Et la terre.`, 'bras', 'colere'), () => { h.tache = { type: 'offrir', t: 0, ami: c.id }; }); }
    if (/ (va voir|parle a|parle avec|va parler|rejoins|retrouve|dis a|demande a|va chez|vas voir) /.test(n) && viv) return O(Ame.sentiment(h, viv) < -30 ? 50 : 5, L(`${viv.prenom} ? J'y vais.`, 'oui'), L(`${viv.prenom} ? Plutôt manger des orties.`, 'bras', 'colere'), () => allerParler(h, viv));
    if (/ (va|monte|grimpe|marche|pars)\b.* (montagne|sommet|haut|colline) /.test(n)) return O(T('paresseux') ? 60 : T('curieux') || (h.ame.reve && h.ame.reve.type === 'sommet') ? 0 : 35, L('Tout là-haut ? …Chiche.', 'pointe', 'joie'), L('Trop haut. Trop loin. Trop pentu. Trop.', 'non'), () => { h.tache = { type: 'reveSommet', t: 0 }; });
    if (/ (va|marche|pars|explore|voyage)\b.* (mer|plage|bout|monde|loin|ocean) /.test(n) || / (explore|voyage|pars) /.test(n)) return O(T('paresseux') || T('peureux') ? 55 : T('curieux') ? 0 : 30, L('Voir la mer ? J\'ai attendu qu\'on me le demande.', 'saute', 'joie'), L('Et si je me perds ? Tu me ramènes ?', 'non', 'peur'), () => { h.tache = { type: 'reveBout', t: 0 }; });
    if (/ (plante|planter) /.test(n)) return O(8, L('Un arbre ? Il me survivra. J\'aime bien.', 'oui'), L('Plus tard. La terre ne va pas s\'envoler.', 'hausse'), () => { h.tache = { type: 'planter', t: 0 }; });
    if (/ (danse|danser|valse) /.test(n)) return O(T('grincheux') ? 60 : h.ame.manie === 'danse' ? 0 : 20, L('Là ? Devant tout le monde ? …Bon.', 'saute', 'joie'), L('Je ne danse pas. Je n\'ai jamais dansé. Demande à mes pieds.', 'bras'), () => { h.tache = { type: 'danserAutour', t: 0, x: h.x + 0.5, y: h.y, px: h.x, py: h.y }; Effets.ajouter('note', h.x, h.y - 0.8, {}); });
    if (/ (joue|musique|flute|tambour) /.test(n) && !estEnfant(h)) return O(10, L('J\'ai trois airs. Tu auras le meilleur.', 'oui', 'joie'), L('Pas maintenant. Mes doigts dorment.', 'hausse'), () => { h.tache = { type: 'musique', t: 0 }; });
    if (/ (saute|sauter) /.test(n)) return O(5, L('Comme ça ?', 'saute', 'joie'), L('Je ne suis pas une grenouille.', 'bras'), () => { Ame.geste(h, 'saute', 2); });
    if (/ (mange|manger) /.test(n) && v) return O(0, L(h.faim > 0.2 ? 'On ne me le dit pas deux fois.' : 'Encore ? Bon. Si c\'est toi qui le dis.', 'oui', 'joie'), null, () => { h.tache = { type: 'manger', t: 0, phase: 'aller' }; });
    if (/ (repose|assieds|assis|dors|sieste|pause|allonge) /.test(n)) return O(T('travailleur') ? 45 : 0, L('Enfin quelqu\'un qui me comprend.', 'oui', 'joie'), L('Me reposer ? Et qui fera le reste ? Toi ?', 'bras'), () => { h.tache = { type: 'repos', t: 0, duree: 10, sieste: / (dors|sieste|allonge) /.test(n) }; });
    if (/ (prie|priere|agenouille|a genoux|venere|adore moi) /.test(n)) return O(60 - h.ame.foi, L('Je suis là. Je t\'écoute.', 'courbette', 'emerveille'), L('À genoux ? J\'ai mal aux genoux. Et un peu à la fierté.', 'bras'), () => { h.tache = { type: 'emerveille', t: 0, duree: 6, genou: true }; });
    if (/ (apprivoise|adopte) | (un|une) (animal|bete|mouton|lapin|cerf|loup) /.test(n) && / (apprivoise|adopte|trouve|prends|caresse) /.test(n)) return O(15, L('Une bête ? À moi ? …J\'y vais doucement.', 'saute', 'joie'), L('Elles ont peur de moi. C\'est réciproque.', 'non'), () => { h.tache = { type: 'apprivoiser', t: 0 }; });
    if (/ (etoiles?|compte) /.test(n) && / (regarde|compte|va voir) /.test(n)) return O(5, L('Avec plaisir. J\'en étais à mille et quelques.', 'ciel', 'joie'), null, () => { h.tache = { type: 'etoiles', t: 0 }; });
    if (/ (bonhomme) /.test(n)) return indexSaison() === 3 ? O(0, L('OUI !', 'saute', 'joie'), null, () => { h.tache = { type: 'bonhomme', t: 0 }; }) : { refus: L('Avec quoi ? Il n\'y a pas de neige.', 'hausse') };
    if (/ (travaille|travailler|au travail|bosse|bosser) /.test(n)) return O(T('paresseux') ? 65 : 5, L('J\'y allais. J\'y allais !', 'oui'), L('Tu ne fais pas grand-chose non plus, là-haut, si ?', 'bras'), () => { });
    if (/ (reveille|leve toi|debout) /.test(n)) return O(20, L('Mmmh… Il est quelle heure ?', 'etire'), L('Encore cinq minutes. Ou cinq ans.', 'non'), () => { });
    if (/ (tais toi|chut|silence) /.test(n)) return { refus: L('…', 'tete') };
    return null;
  }
  function allerParler(h, u, o = {}) {
    if (u.dedans || !Scenes.libre(u)) { h.tache = { type: 'flaner', t: 0 }; Ame.dire(h, `${u.prenom} n'est pas libre. J'attendrai.`); return; }
    u._derange = -99; Scenes.engager(h, u, Object.assign({}, o));
  }
  function rejoindre(h, u, fn) { h.tache = { type: 'rejoindre', t: 0, ami: u.id, fn }; }

  // --- comprendre ---
  const INTENTIONS = [
    ['insulte', / (idiot\w*|stupide|imbecile|moche|nul|nulle|debile|cretin\w*|con|conne|connard|connasse|ta gueule|deteste|hais|merde|pourri\w*|andouille|abruti\w*|laid\w*|pue|pues|gros tas) /],
    ['pardon', / (pardon|desole\w*|excuse moi|je m excuse|regrette) /],
    ['aime', / (je t aime|je vous aime|t adore|vous adore|tu me plais) /],
    ['courage', / (courage|ne pleure|t inquiete|tout ira|ca ira|ca va aller|je suis la|je suis avec toi|n aie pas peur|tiens bon|condoleances) /],
    ['quiSuisJe', / (qui suis je|qui je suis|je suis (dieu|un dieu|le ciel|ton dieu)|tu me connais|que penses tu de moi|tu penses quoi de moi|m entends|tu me vois) /],
    ['crois', / (crois en moi|crois en dieu|crois tu|tu crois en|as la foi) /],
    ['reel', / (reel|reelle|un jeu|jeu video|simulation|programme|conscient\w*|vivant\w*|robot|existes) /],
    ['qui', / (qui es tu|t es qui|tu es qui|c est qui|t appelles?|ton nom|ton prenom|presente toi|parle moi de toi|raconte toi) /],
    ['age', / (quel age|ton age|as quel age) /],
    ['blague', / (blague|fais moi rire|quelque chose de drole) /],
    ['proverbe', / (proverbe|sagesse|conseil) /],
    ['histoire', / (raconte.* (histoire|legende|conte)|une histoire|une legende|un conte) /],
    ['chante', / (chante|chanson|chanter) /],
    ['secret', / (secret|avoue|confie) /],
    ['peur', / (peur|crains|effraie|angoisse) /],
    ['reve', / (reve\w*|souhait\w*|envie|voudrais tu|tu voudrais|veux tu|que veux|tu veux quoi|desir\w*|espoir|but dans la vie) /],
    ['ennemi', / (ennemi\w*|n aimes pas|detestes?|pire voisin|rival\w*|fache\w*) /],
    ['ami', / (ami|amie|amis|copain|copine|copains) /],
    ['amour', / (amour|amoureux|amoureuse|tu aimes quelqu|marie|mariee|celibataire|ton coeur|qui aimes tu|tu aimes qui) /],
    ['famille', / (famille|enfants?|parents|mere|pere|maman|papa|frere\w*|soeur\w*|fils|fille) /],
    ['souvenir', / (souvenir\w*|souviens|rappelles|passe|meilleur jour|plus beau jour|pire jour|pire moment|meilleur moment|raconte) /],
    ['mort', / (mort|mourir|perdu|deuil|tombe|manque) /],
    ['guerre', / (guerre|bataille|combat|paix) /],
    ['faim', / (faim|mange|repas|grenier|soupe) /],
    ['bete', / (animal|bete|mouton|lapin|loup|cerf|compagnon) /],
    ['meteo', / (temps qu il fait|meteo|pluie|pleut|neige|soleil|froid|chaud|hiver|ete|printemps|automne) /],
    ['metier', / (metier|travail|travailles|boulot|dans la vie|bosses) /],
    ['village', / (village|ici|chef|cheffe|roi|reine|royaume|voisins|ville) /],
    ['manie', / (manie|habitude|bizarre|particulier|poules|caillou\w*|lune|flute|tambour|pourquoi tu) /],
    ['pense', / (penses? tu|tu penses|penses a quoi|dans ta tete|quoi tu penses|a quoi penses) /],
    ['fais', / (que fais tu|tu fais quoi|fais tu|occupe\w*|tu faisais|qu est ce que tu fais|ou vas tu|tu vas ou) /],
    ['cava', / (ca va|comment vas|comment tu vas|tu vas bien|vas bien|heureux|heureuse|content|contente|triste|te sens|forme|la vie est) /],
    ['adieu', / (au revoir|adieu|bonne nuit|a bientot|a demain|bye|ciao|a plus) /],
    ['merci', / (merci) /],
    ['compliment', / (bravo|beau|belle|gentil\w*|genial\w*|fier|fiere|mignon\w*|joli\w*|super|formidable|courageux|courageuse|intelligent\w*|drole|magnifique|merveilleu\w*|bien joue) /],
    ['salut', / (bonjour|salut|coucou|bonsoir|hello|hey|he ho|ohe|yo) /],
    ['oui', /^ (oui|ouais|d accord|ok|exact|bien sur)/],
    ['non', /^ (non|jamais|pas du tout)/]
  ];

  // Ta phrase arrive : renvoie les répliques à jouer, et ce qui se passe après
  function entendre(h, texte) {
    const a = Ame.de(h), n = norm(texte);
    const u = trouverPersonne(h, n);
    const lignes = [];
    let apres = null, obeit = null;
    const premiere = !a.voix;
    a.voix++; G.vie.ciel.voix++; G.vie.ciel.recent = 1;
    h._act = h.act && !/écoute le ciel/.test(h.act) ? h.act : h._act;
    if (premiere) {
      lignes.push(h.dedans || h.anim === 'dort' ? L('Hein ? Qui… je rêve ?', '', 'surprise') : choisir([L('QUI A PARLÉ ?!', 'saute', 'surprise', 'crie'), L('…Il y a quelqu\'un ?', 'ciel', 'surprise'), aTrait(h, 'peureux') ? L('Une voix. Une VOIX !', 'saute', 'peur', 'crie') : L('Cette voix… Elle vient d\'en haut.', 'ciel', 'emerveille'), estEnfant(h) ? L('Oh ! Le ciel parle !', 'saute', 'joie') : L('Je n\'ai pourtant rien bu.', 'ciel', 'surprise')]));
      a.foi = clamp(a.foi + 25, 0, 100);
      ajouterBio(h, 'A entendu une voix venue du ciel.');
      noter(`${nomComplet(h)} jure avoir entendu une voix venue du ciel.`, { type: 'divin', x: h.x, y: h.y, qui: [h.id] });
      Ame.nouvelle('ciel', [`${h.prenom} a entendu une voix.`, `${h.prenom} parle avec le ciel tous les soirs.`, `Le ciel obéit à ${h.prenom}.`, `${h.prenom} est ${G_(h, 'le fils', 'la fille')} de l'orage, et ses oreilles brillent la nuit.`], { qui: [h.id], poids: 3, x: h.x, y: h.y, r: 4 });
    } else a.foi = clamp(a.foi + 2, 0, 100);
    if (a.reve && a.reve.type === 'ciel' && !a.reve.etat) apres = () => Ame.accomplir(h, 'ciel', { je: `Le ciel m'a parlé. Il a dit : « ${texte.slice(0, 60)} »` });
    // une prière qui attendait un signe
    for (const p of G.vie.prieres) if (p.qui === h.id && !p.fin && (p.type === 'signe' || p.type === 'mort')) { p.fin = 'exaucee'; p.tFin = G.temps; p.parToi = true; lignes.push(L('Tu m\'as répondu. J\'avais demandé, et tu m\'as répondu.', 'ciel', 'emerveille')); break; }

    // 1. un ordre ?
    const o = / (que penses|tu penses quoi|penses tu|tu aimes|aimes tu|c est quoi|pourquoi|est ce que|qui est) /.test(n) && !/ (va voir|epouse|pardonne) /.test(n) ? null : ordre(h, n, u);
    if (o) {
      if (o.refus) { lignes.push(o.refus); obeit = false; if (o.choc) { a.foi = Math.max(0, a.foi - 25); a.crainte = Math.min(100, a.crainte + 20); Ame.souvenir(h, 'voix', 'Le ciel m\'a demandé de tuer. J\'ai dit non. Au ciel.', -8); } }
      else {
        const volonte = 18 + a.foi * 0.62 + a.crainte * 0.45 + (aTrait(h, 'pieux') ? 20 : 0) - (aTrait(h, 'grincheux') ? 12 : 0) - (aTrait(h, 'ambitieux') ? 6 : 0) + hasard(-8, 14);
        obeit = !o.non || volonte >= o.dif;
        lignes.push(obeit ? o.oui : o.non);
        if (obeit) { const av = apres; apres = () => { if (av) av(); if (h.mort || h.tenu || h.dansBateau) return; if (h.tache && ['combattre', 'fuir', 'nager', 'assaut'].includes(h.tache.type)) return; if (h.dedans) sortir(h); finTache(h); o.fn(); }; Ame.souvenir(h, 'voix', `Une voix m'a dit : « ${couper(texte)} ». Je l'ai fait.`, 6); }
        else Ame.souvenir(h, 'voix', `Une voix m'a dit : « ${couper(texte)} ». J'ai dit non.`, 5);
      }
    } else {
      // 2. l'avis sur quelqu'un, 3. un sujet
      let sujet = '';
      for (const [nom, re] of INTENTIONS) if (re.test(n)) { sujet = nom; break; }
      if (sujet === 'courage' && / (bonjour|bonsoir|salut|coucou) /.test(n)) sujet = 'salut'; // « Bonjour, n'aie pas peur »
      if (u && !['insulte', 'pardon', 'aime', 'courage', 'quiSuisJe', 'histoire', 'souvenir'].includes(sujet)) sujet = 'avis';
      if (!sujet) sujet = n.includes('?') || /^ (est ce|qui|que|quoi|pourquoi|comment|ou|quand|combien|as tu|es tu) /.test(n) ? 'question' : 'rien';
      const r = sujet === 'avis' ? R.avis(h, u) : R[sujet](h, n, texte);
      for (const x of [].concat(r)) if (x) lignes.push(x);
      if (sujet !== 'insulte') Ame.souvenir(h, 'voix', a.voix > 1 ? `Le ciel me parle. Il a dit : « ${couper(texte)} »` : `Le ciel m'a parlé. Il a dit : « ${couper(texte)} »`, 7);
      if (sujet === 'adieu') apres = apres || (() => { if (h.tache && h.tache.type === 'ecouteCiel') finTache(h); });
    }
    // un témoin s'étonne
    let temoin = null;
    if (!h.dedans && chance(0.4)) Spatial.autour(h.x, h.y, 2.6, w => { if (w !== h && w.race && w.ame && !estBebe(w) && w.anim !== 'dort' && !w.parole) { temoin = w; return false; } });
    return { lignes: lignes.filter(Boolean), apres, obeit, temoin: temoin ? { u: temoin, l: temoin.ame.voix ? L(varie('otem', ['Ça te parle à toi aussi ?', 'Dis-lui bonjour de ma part.']), 'ciel') : L(varie('otem2', [`À qui tu parles, ${h.prenom} ?`, `${h.prenom} parle encore aux nuages.`, 'Ça y est. Trop de soleil.', `Ça va, ${h.prenom} ?`]), 'hausse', 'surprise') } : null };
  }
  const couper = s => { s = s.trim(); return s.length > 48 ? s.slice(0, 46).trim() + '…' : s; };

  // ce qu'on pourrait lui dire, là, maintenant
  function suggestions(h) {
    const a = Ame.de(h), S = [], p = (x, w) => { if (x) S.push([x, w]); };
    if (!a.voix) { p('Bonjour. N\'aie pas peur.', 9); p('Qui es-tu ?', 6); }
    if (h.deuil > 0) p('Courage. Je suis là.', 9);
    const c = G.habs.get(h.conjoint), e = Ame.pireEnnemi(h), am = h.amour && h.amour.v > 0.15 && G.habs.get(h.amour.id), ami = Ame.meilleurAmi(h), r = a.reve;
    if (am && compatibles(h, am)) p(`Va parler à ${am.prenom}.`, 9);
    if (e) { p(`Que penses-tu ${de_(e.prenom)} ?`, 4); p(`Pardonne à ${e.prenom}.`, 5); }
    if (c) { p(`Offre une fleur à ${c.prenom}.`, 5); }
    if (r && !r.etat && r.type === 'sommet') p('Monte au sommet !', 8);
    if (r && !r.etat && r.type === 'bout') p('Va voir la mer.', 8);
    if (r && !r.etat && r.type === 'animal') p('Apprivoise une bête.', 8);
    if (r && !r.etat && r.type === 'foret') p('Plante un arbre.', 8);
    p('Quel est ton rêve ?', 6); p('Raconte-moi un souvenir.', 5); p('Dis-moi un secret.', 4); p('De quoi as-tu peur ?', 3); p('Sais-tu qui je suis ?', a.voix ? 5 : 2); p('Raconte une histoire.', 2.5); p('Fais-moi rire.', 3); p('Danse !', 3); p('Tu es heureux ?'.replace('heureux', G_(h, 'heureux', 'heureuse')), 3); p('Chante quelque chose.', 2); p('Je t\'aime.', 2);
    if (ami) p(`Parle-moi ${de_(ami.prenom)}.`, 3);
    const l = [];
    while (l.length < 4 && S.length) { const x = choisirPondere(S); l.push(x); S.splice(S.findIndex(s => s[0] === x), 1); }
    return l;
  }
  return { entendre, suggestions, enJe, norm };
})();

// aller vers quelqu'un puis faire un geste
TACHES.rejoindre = function (h, t) {
  const c = G.habs.get(t.ami);
  if (!c || c.dedans) return true;
  h.act = 'va vers ' + c.prenom; t.vitesse = 1.15;
  if (dist(h.x, h.y, c.x, c.y) > 0.8) { if (!t.r || t.t > t.r) { t.r = t.t + 1; h.ch = null; } aller(h, Math.floor(c.x), Math.floor(c.y), true, c.x + (h.x < c.x ? -0.55 : 0.55), c.y + 0.02); return t.t > 25; }
  if (!t.fait) { t.fait = t.t; h.ch = null; h.cibleFine = null; h.dir = c.x > h.x ? 1 : -1; if (t.fn) t.fn(); }
  return t.t - t.fait > 2.2;
};
