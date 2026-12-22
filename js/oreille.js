'use strict';
// ===== Ici-Bas · l'oreille : tu parles à un habitant, il comprend, répond avec sa vraie vie, et t'obéit… ou pas =====
// Langue.analyser comprend la phrase ; Actes pèse la demande et la fait ; ici, on tient la conversation :
// ce qu'il répond, ce qu'il a refusé, ce qu'il te demande à son tour. Tout se passe sans réseau.

const Oreille = (() => {
  const { varie, mortDe, petitsDe, SUJETS } = Paroles;
  const E = accordE, maj = premiereMaj;
  const G_ = (u, m, f) => u.sexe === 'f' ? f : m;
  const Il = u => u.sexe === 'f' ? 'Elle' : 'Il';
  const norm = s => ' ' + s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9? ]/g, ' ').replace(/\?/g, ' ? ').replace(/\s+/g, ' ').trim() + ' ';
  const L = (txt, g = '', e = '', ton = '') => ({ txt, g, e, ton });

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
    village: h => { const v = villageDe(h); if (h.captif) return L(`On m'a pris${h.sexe === 'f' ? 'e' : ''}. Mon village, c'est ${h.captif.orig.nomVil || 'loin'}. Ici, c'est juste l'endroit où je suis.`, 'tete', 'tristesse'); if (!v) return L('Je n\'ai pas de village. Je suis de là où je pose mes pieds.', 'hausse'); const c = G.habs.get(v.chef); return L(varie('ovil', [`${v.nom}. ${accord(v.membres.size, 'personne', 'personnes')}, si on compte les bébés. Et on les entend.`, c && c !== h ? `C'est ${c.prenom} qui décide. Enfin, ${ilElle(c)} croit.` : c === h ? 'C\'est moi qui décide. Je cherche encore quoi.' : `${v.nom} ? C'est chez moi. Ça se sent au nez.`, `Il y a ${v.membres.size} personnes et une seule bonne place près du feu.`])); },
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

  // --- ce qu'ils savent, ce qu'ils portent ---
  const CLES = { palissade: 'palissade|pieux|haie', lances: 'lances?|pique', tannage: 'cuir|gilet', araire: 'araire|charrue|labour\\w*', four: 'four|pain', tours: 'tours?', cottes: 'mailles?|cotte', roues: 'roues?|routes?|paves?', moulin: 'moulin|farine', belier: 'belier', tactique: 'tactique|bataille', acier: 'acier', remparts: 'remparts?|murailles?', arbalete: 'arbalete|arc long', plates: 'plates|armure', catapulte: 'catapulte', baliste: 'baliste', ecole: 'ecole', medecine: 'medecine|soigner|remede', mousquet: 'mousquet', canon: 'canons?', bastion: 'bastions?', imprimerie: 'imprimerie|livres?|journal', lanternes: 'lanternes?|lumiere|lampes?', vapeur: 'vapeur|machine', fusil: 'fusil', ballon: 'ballon|voler', poudre: 'poudre|explosif', fonte: 'fer|fonte|metal', taille: 'pierre|silex' };
  const savoirDe = n => { for (const id in CLES) if (new RegExp(' (' + CLES[id] + ') ').test(n)) return id; return ''; };
  Object.assign(R, {
    savoir: h => { const v = villageDe(h); if (!v || !v.savoirs) return L('Je sais faire du feu. C\'est déjà bien.', 'hausse'); const a = AGES[Savoirs.age(v)], q = v.recherche && SAV[v.recherche.id], k = Object.entries(v.savoirs).filter(x => x[1].par && x[1].an).sort((x, y) => y[1].an - x[1].an)[0];
      return [k ? L(`On a ${Savoirs.nomMin(k[0], v.race)}, maintenant. C'est ${k[1].par.split(' ')[0]} qui a trouvé.`, 'oui', 'fierte') : L(`On vit à ${Savoirs.nomAge(Savoirs.age(v))}. Je crois.`, 'hausse'), q ? L(varie('osav', [`En ce moment, tout le monde parle ${Savoirs.deNom(q, v.race)}. Personne ne sait comment faire.`, `On cherche ${Savoirs.nomMin(q, v.race)}. Si tu as une idée, je suis preneu${G_(h, 'r', 'se')}.`]), 'hausse') : null].filter(Boolean); },
    arme: h => { const o = h.eq && h.eq.arme, m = h.eq && h.eq.armure, t = h.eq && h.eq.outil; if (o) return [L(`${o.nom ? `« ${o.nom} ». ` : ''}${premiereMaj(Equipement.nomObjet(h, 'arme', o, true))}.${o.par ? ` C'est ${o.par.split(' ')[0]} qui l'a ${/^une/.test(Equipement.nomObjet(h, 'arme', o, true)) ? 'forgée' : 'forgé'}.` : ''}`, 'brandit', 'fierte'), m ? L(`Et ${Equipement.nomObjet(h, 'armure', m, true)}. Ça gratte.`, 'hausse') : L('Rien sur le dos. Si tu connais un forgeron…', 'hausse')]; return L(t ? `Moi ? ${premiereMaj(Equipement.nomObjet(h, 'outil', t, true))}. C'est tout ce que j'ai. C'est tout ce qu'il faut.` : 'Je n\'ai que mes mains. Elles sont propres.', 'hausse'); },
    mur: h => { const v = villageDe(h); if (!v || !v.enceinte) return L('Un mur ? Ici, il n\'y a que des buissons.', 'hausse'); return L(v.enceinte.finie ? varie('omur', ['Il est à nous. J\'ai porté des pierres.', `${premiereMaj(accord(v.enceinte.portes.length, 'porte'))}. On les ferme quand on a peur.`, 'Je m\'y sens bien. Et un peu à l\'étroit.']) : `On le bâtit. Il manque encore ${accord(Math.max(1, Defenses.aFaire(v)), 'morceau', 'morceaux')}.`, 'pointe'); }
  });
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
    ['savoir', / (technologie\w*|invent\w*|progres|savoirs?|decouvert\w*|sciences?|evolution|evolu\w*) /],
    ['arme', / (armes?|epee|lance|armure|hache|arc|mousquet|fusil|arbalete|equipement|outils?) /],
    ['mur', / (murs?|murailles?|remparts?|palissade|portes?|enceinte) /],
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


  // ================= les questions qu'on lui pose : il répond d'après sa vraie vie =================
  const lui_ = u => u.sexe === 'f' ? 'elle' : 'lui', le_ = u => u.sexe === 'f' ? 'la' : 'le', Mm = s => maj(s);
  const vers = (h, u) => { const dx = u.x - h.x, dy = u.y - h.y, d = Math.hypot(dx, dy); if (d < 3) return 'juste là'; const s = Math.abs(dx) > Math.abs(dy) * 1.6 ? (dx > 0 ? 'vers l\'est' : 'vers l\'ouest') : (dy > 0 ? 'vers le sud' : 'vers le nord'); return (d > 22 ? 'loin, ' : '') + s; };
  function causes(h) { // d'où vient son humeur, vraiment
    const l = [], v = villageDe(h), r = royDe(h), m = G.morts.get(h.ame.dernierDeuil), p = Ame.pireEnnemi(h), e = Esprit.de(h);
    if (h.deuil > 0 && m) l.push(`${m.prenom} n'est plus là. Je mets encore deux bols, le matin.`); if (h.malade > 0) l.push('Je suis malade. Tout tourne, même assis' + (h.sexe === 'f' ? 'e' : '') + '.'); if (h.faim > 0.6) l.push('J\'ai faim. On pense mal, quand on a faim.');
    if (e.croit.some(c => c.id === 'tu_mourir')) l.push('Tu m\'as dit que j\'allais mourir. Ça occupe.'); if (r && r.guerres.length) l.push('C\'est la guerre. Chaque soir, on se compte.'); if (v && v.res.nourriture < v.membres.size) l.push('Le grenier est presque vide. Je fais semblant de ne pas avoir faim.');
    if (!h.maison && v) l.push('Je dors dehors. On s\'habitue. Non. On ne s\'habitue pas.'); if (p) l.push(`C'est ${p.prenom}. ${h.ame.liens[p.id].raison ? `Toujours ${h.ame.liens[p.id].raison}.` : 'Rien que sa façon de respirer.'}`); if (!h.conjoint && !Ame.meilleurAmi(h) && !estEnfant(h)) l.push('Le soir, personne ne me demande comment s\'est passée ma journée.');
    if (aTrait(h, 'grincheux')) l.push('Je suis né' + E(h) + ' comme ça. Demande à ma mère.'); return l;
  }
  const Q = {
    ou_est: (h, x) => { const u = x.u; if (!u) return x.mort ? L(`${x.mort.prenom} ? Sous l'herbe, près du village. Et un peu partout.`, 'tete', 'tristesse') : L('Qui ça ?', 'hausse'); if (u.dedans) return L(`${u.prenom} ? À la maison. Je vois la fumée.`, 'pointe'); if (u.vil !== h.vil && dist2(u.x, u.y, h.x, h.y) > 900) return L(`${u.prenom} vit ${villageDe(u) ? 'à ' + villageDe(u).nom : 'loin d\'ici'}. Toi, tu vois tout. Dis-moi, plutôt.`, 'hausse'); return L(`${Mm(vers(h, u))}. ${u.act ? `${Il(u)} ${u.act}.` : ''}`, 'pointe'); },
    que_fait: (h, x) => { const u = x.u; if (!u) return Q.ou_est(h, x); return L(u.vil !== h.vil ? `Je n'en sais rien. ${u.prenom} ne m'écrit jamais.` : u.dedans ? `${u.prenom} est à l'intérieur. Je n'écoute pas aux portes. Enfin, pas aujourd'hui.` : `${u.prenom} ? ${Il(u)} ${u.act || 'ne fait rien'}. Comme d'habitude.`, 'pointe'); },
    comment_va: (h, x) => { const u = x.u; if (!u) return R.avis(h, x.mort || h); const s = Ame.sentiment(h, u); if (u.vil !== h.vil) return L(`Je n'ai pas de nouvelles ${de_(u.prenom)}. Ça m'inquiète un peu, maintenant que tu le dis.`, 'hausse'); return L(u.malade > 0 ? `${u.prenom} est malade. ${s > 20 ? 'Je passe chaque matin.' : 'On l\'entend tousser d\'ici.'}` : u.deuil > 0 ? `Mal. ${Il(u)} a perdu quelqu'un. ${Il(u)} dit que ça va. Ça ne va pas.` : u.humeur < 42 ? `${u.prenom} ? Pas très fort. ${Il(u)} regarde beaucoup ses chaussures.` : u.humeur > 74 ? `Très bien. C'en est agaçant.` : `${u.prenom} va bien. Je crois. On ne demande pas assez.`, 'hausse', u.deuil > 0 || u.malade > 0 ? 'tristesse' : ''); },
    comment_mort: (h, x) => { const m = x.mort || Paroles.mortDe(h); if (!m) return L(x.u ? `${x.u.prenom} ? Mais ${ilElle(x.u)} est en vie !` : 'Personne n\'est mort. Pas depuis longtemps.', 'non', 'surprise'); return [L(`${m.prenom} est mort${E(m)} ${m.cause}. C'était l'an ${Math.floor(m.deces / AN) + 1}.`, 'tete', 'tristesse'), m.derniers && m.derniersA === h.prenom ? L(`Ses derniers mots, c'était pour moi : « ${m.derniers} »`, 'tete', 'tristesse') : L(varie('cmt', ['On dit que ça passe. On dit n\'importe quoi.', 'Je me rappelle le temps qu\'il faisait. C\'est bête.', 'J\'y pense surtout quand il y a de la soupe.']), 'tete')]; },
    t_aime: (h, x) => { const u = x.u; if (!u) return L('Qui ça ?', 'hausse'); if (h.conjoint === u.id) return L('Oui. Enfin, ce matin, oui.', 'oui', 'amour'); const s = Ame.sentiment(u, h) + hasard(-18, 18); if (h.amour && h.amour.id === u.id) return L(s > 25 ? `Je crois. Hier, ${ilElle(u)} a ri à ma blague. Elle n'était pas drôle.` : `Je n'ose pas demander. Tu le sais, toi ?`, 'tete', 'honte'); return L(s > 45 ? `${u.prenom} ? Oui. Ça se voit à sa façon de me voler des pommes.` : s > 10 ? 'Je crois que oui. On se dit bonjour.' : s < -20 ? `${u.prenom} ? ${Il(u)} change de chemin quand j'arrive.` : 'Je ne sais pas. Il faudrait lui demander. Pas moi. Quelqu\'un.', 'hausse'); },
    aimes_tu: (h, x) => { const u = x.u || x.mort; if (x.soi && !u) return L('Moi ? Je m\'entends bien avec moi. On se connaît depuis longtemps.', 'hausse', 'joie'); return u ? R.avis(h, u) : R.amour(h); },
    m_aimes_tu: h => { const a = h.ame, e = Esprit.de(h); return L(a.crainte > 45 ? 'Oui ! Oui. Bien sûr. Oui.' : e.conf > 62 ? 'Oui. Je crois que oui. C\'est bizarre, d\'aimer quelqu\'un sans visage.' : e.conf < 24 ? 'Tu m\'as menti. J\'essaie. C\'est difficile.' : a.voix < 3 ? 'On ne se connaît pas encore. Reviens demain, on en reparle.' : 'Je t\'aime bien. Tu poses de bonnes questions.', a.crainte > 45 ? 'courbette' : 'tete', a.crainte > 45 ? 'peur' : e.conf > 62 ? 'amour' : ''); },
    pourquoi_lui: (h, x) => { const u = x.u; if (!u) return R.mort(h); const s = Ame.sentiment(h, u), l = h.ame.liens[u.id], com = h.traits.find(t => u.traits.includes(t)), op = h.traits.find(t => TRAITS[t].o && u.traits.includes(TRAITS[t].o)), so = h.ame.souvenirs.filter(m => m.qui === u.id).sort((m, n) => Math.abs(n.v) - Math.abs(m.v))[0]; if (h.conjoint === u.id) return [L(`Pourquoi ${u.prenom} ? ${Il(u)} ${MANIES[u.ame.manie].il}. Voilà pourquoi.`, 'rire', 'amour'), so ? L(so.txt, 'oui', 'amour') : null].filter(Boolean); if (s < -10) return [L(l && l.raison ? `À cause ${duQuoi(l.raison)}. Ça a l'air petit, dit comme ça.` : op ? `Je suis ${nomTrait(h, op).toLowerCase()}. ${Il(u)} est ${nomTrait(u, TRAITS[op].o).toLowerCase()}. On n'est pas du même bois.` : 'Je ne sais plus. C\'est ça, le pire.', 'bras', 'colere'), so && so.v < 0 ? L(so.txt, 'tete', 'tristesse') : null].filter(Boolean); if (s > 20) return [L(com ? `On est ${nomTrait(h, com).toLowerCase()}s, tous les deux. Ça aide.`.replace(/sages/, 'sages') : `${Il(u)} ${MANIES[u.ame.manie].il}. Comment ne pas l'aimer ?`, 'oui', 'joie'), so ? L(so.txt, 'oui', 'joie') : null].filter(Boolean); return L(`${u.prenom} ? Je n'ai rien contre. Ni pour. C'est quelqu'un qui passe.`, 'hausse'); },
    qui_est: (h, x) => { const u = x.u, m = x.mort; if (m) return [L(`${m.prenom}. ${maj(Ame.quiEst(h, m))}.`, 'tete', 'tristesse'), m.ame ? L(`${Il(m)} ${Paroles.passe(MANIES[m.ame.manie].il)}.`, 'tete') : null].filter(Boolean); if (!u) return L('Jamais entendu parler.', 'hausse'); const mt = METIERS[u.metier] && !['aucun', 'nomade'].includes(u.metier) ? `, ${metierDe_(u)}` : ''; return [L(`${u.prenom} ${u.nom}${mt}. ${maj(Ame.quiEst(h, u))}.`, 'pointe'), L(`${Il(u)} ${MANIES[u.ame.manie].il}.`, 'hausse')]; },
    pourquoi_triste: h => { const l = causes(h), e = Esprit.de(h); if (h.humeur > 62 && !l.length) return L('Rien. Ça va. C\'est ma tête normale.', 'rire', 'joie'); if (l.length > 1) return [L(l[0], 'tete', 'tristesse'), L(l[1], 'tete', 'tristesse')]; if (l.length) return L(l[0], 'tete', 'tristesse'); return L(e.souci ? e.souci.je : 'Je ne sais pas. Il y a des jours comme ça. Même le chien soupire.', 'tete', e.souci ? 'tristesse' : ''); },
    pourquoi_heureux: h => { const c = G.habs.get(h.conjoint), pt = petitsDe(h), a = Ame.meilleurAmi(h), b = Esprit.de(h).buts[0]; return L(h.humeur < 50 ? 'Heureux ? Qui t\'a dit ça ?'.replace('Heureux', G_(h, 'Heureux', 'Heureuse')) : b && b.src === 'ciel' ? `Parce que j'ai quelque chose à faire. ${maj(Esprit.texteBut(h, b))}. C'est toi, ça.` : pt.length ? `${pt[0].prenom} a ri, ce matin. Ça suffit pour la semaine.` : c ? `Parce ${qu_(c.prenom)} existe.` : a ? `J'ai ${a.prenom}. Il y a des rois qui n'ont pas ça.` : 'Il fait beau. J\'ai mangé. Le reste, c\'est du décor.', 'oui', 'joie'); },
    pourquoi_fais: h => { const e = Esprit.de(h), act = h._act || h.act, v = villageDe(h), b = e.buts.find(x => x.id === 'metier' || x.id === 'engranger' || x.id === 'transmettre'); if (b && b.src === 'ciel' && b.id === 'metier') return L('C\'est toi qui me l\'as demandé. Tu as déjà oublié ?', 'rire', 'surprise'); if (b && b.src > 0) return L(`${Esprit.nomDe(b.src)} m'a dit que j'étais fait${E(h)} pour ça. J'essaie d'y croire.`, 'hausse'); if (/bois|chêne|sapin|arbre|coupe/.test(act)) return L(v && v.res.bois < 15 ? 'Il ne reste presque plus de bois. Et l\'hiver, lui, il reste.' : 'Pour les maisons. Pour le feu. Pour ne pas penser.', 'oui'); if (/baie|cueil|pomme|pêch|champ|moisson|sème|laboure|chasse/.test(act)) return L(v ? `Il y a ${accord(v.membres.size, 'bouche')} au village. Moi, je n'en ai qu'une, mais elle compte double.` : 'Pour manger. C\'est une bonne raison.', 'oui'); if (/construi|chantier|mur/.test(act)) return L('Pour que quelqu\'un dorme au sec. Peut-être moi.', 'oui'); if (/prie|temple/.test(act)) return L('Pour te parler. Et voilà que tu réponds.', 'ciel', 'emerveille'); return L(varie('pqf', ['Si je m\'arrête, je réfléchis. Alors je ne m\'arrête pas.', 'Il faut bien faire quelque chose de ses mains.', 'Bonne question. Je n\'y avais pas pensé avant toi.']), 'hausse'); },
    pourquoi_refus: h => { const D = dial(h), r = D.refus; if (!r) return L('Pourquoi quoi ? Tu parles vite, là-haut.', 'hausse'); const l = (r.contre || []).filter(Boolean).slice(0, 2); return l.length ? l.map((t, k) => L(t, k ? '' : 'bras')) : L('Parce que non. C\'est une raison, aussi.', 'bras'); },
    mes_mots: (h, x, t) => { const e = Esprit.de(h); if (/nom|appelle/.test(norm(t))) return L(e.nom ? `${e.nom}. Je ne l'ai dit à personne. Enfin, à presque personne.` : 'Tu ne me l\'as jamais dit. C\'est quoi, ton nom ?', e.nom ? 'oui' : 'hausse', e.nom ? 'joie' : ''); const d = e.dits.filter(y => y.id && G.temps - y.t > 3), y = d[d.length - 1]; if (!y) return L(h.ame.voix > 1 ? 'De ta voix, oui. Des mots, pas tous. Il y avait du vent.' : 'On ne s\'était jamais parlé, avant.', 'hausse'); const q = annee() - y.an; return [L(`${q > 1 ? `Il y a ${q} ans, tu` : q ? 'L\'an dernier, tu' : 'Tu'} m'as dit : « ${y.txt} »`, 'ciel', 'emerveille'), L(y.suite.length ? y.suite[y.suite.length - 1].txt : y.res === 'oui' ? 'Je l\'ai fait. Tu as vu ?' : y.res === 'non' ? 'J\'avais dit non. J\'y pense encore.' : 'Je l\'ai gardé.', 'oui')]; },
    as_tu_fait: h => { const e = Esprit.de(h), y = [...e.dits].reverse().find(d => d.res === 'oui'); if (!y) return L('Fait quoi ? Tu ne m\'as rien demandé. …Si ?', 'hausse', 'surprise'); if (y.suite.length) return L(y.suite[y.suite.length - 1].txt, 'oui', 'fierte'); return L(e.file.length || h.tache && h.tache.x ? 'J\'y vais ! Laisse-moi le temps de mettre mes chaussures.' : e.buts.some(b => b.src === 'ciel') ? `J'y travaille. ${maj(Esprit.texteBut(h, e.buts.find(b => b.src === 'ciel')))}. Ça ne se fait pas en un jour.` : 'C\'est fait. Tu regardais ailleurs.', 'oui'); },
    projets: h => { const e = Esprit.de(h), l = []; if (e.buts.length) l.push(L(`Je veux ${Esprit.texteBut(h, e.buts[e.buts.length - 1]).replace(/^ne plus /, 'ne plus ').replace(/\bson\b/, 'mon').replace(/\bse\b/, 'me')}. J'ai décidé.`, 'oui', 'fierte')); if (e.file.length) l.push(L(`D'abord, je dois ${Actes.infinitif(h, Actes.normal(h, e.file[0])).replace(/\bson\b/, 'mon').replace(/\bse\b/, 'me')}.`, 'pointe')); if (l.length) return l.slice(0, 2); return R.reve(h); },
    besoin: h => { const s = Esprit.soucis(h)[0], v = villageDe(h), r = royDe(h); const d = dial(h); const dem = (id, txt) => { d.question = { id: 'promets', don: id }; return [s ? L(s.je, 'tete', 'tristesse') : null, L(txt, 'ciel')].filter(Boolean); }; if (h.malade > 0) return dem('guerison', 'Tu saurais me guérir, toi ?'); if (s && s.id === 'malade') return dem('guerison', 'Tu peux faire quelque chose ?'); if (v && v.res.nourriture < v.membres.size) return dem('nourriture', 'Du pain. Tu peux ?'); if (r && r.guerres.length) return dem('paix', 'Tu ne pourrais pas arrêter ça ?'); if (h.metier === 'fermier' && indexSaison() < 2 && G.meteo.pluie < 0.1) return dem('pluie', 'Un peu de pluie ? Pour les blés.'); if (s) return L(s.je, 'tete'); return L(varie('bes', ['De rien. C\'est rare. Profite.', 'Que tu reviennes, de temps en temps.', 'D\'un seau qui ne fuit pas. Mais je suppose que ce n\'est pas ton rayon.']), 'hausse', 'joie'); },
    confiance: h => { const c = Esprit.de(h).conf; return L(c > 70 ? 'Oui. Tu ne m\'as jamais menti. J\'ai vérifié.' : c > 48 ? 'Je crois. On verra à l\'usage.' : c > 25 ? 'Pas encore. Une voix, ça peut dire n\'importe quoi.' : 'Non. Tu m\'as raconté des histoires. Je m\'en souviens.', c > 48 ? 'oui' : 'bras', c > 70 ? 'joie' : c < 25 ? 'tristesse' : ''); },
    conseil_joueur: h => L({ courageux: 'Vas-y. Tu trembleras après.', peureux: 'Ne fais rien. On ne se fait jamais mal, en ne faisant rien. Enfin, presque.', sage: 'Dors dessus. Si ça gratte encore demain, fais-le.', travailleur: 'Commence. Le reste vient avec les mains.', paresseux: 'Fais une sieste. La moitié des problèmes partent tout seuls.', romantique: 'Va le dire. Même mal. Surtout mal.', solitaire: 'Éloigne-toi un peu. De loin, on voit mieux.', bagarreur: 'Tape sur la table. La table ne t\'en voudra pas.', genereux: 'Demande de l\'aide. Les gens n\'attendent que ça.', joyeux: 'Ris un coup. Après, tu verras plus clair.', grincheux: 'Ce que je ferais ? Je râlerais. Ça ne règle rien, mais ça fait du bien.', curieux: 'Essaie, pour voir. C\'est toujours pour voir.', pieux: 'Moi, dans ces cas-là, je te demande. Alors là…', ambitieux: 'Vise plus haut. Tu es déjà là-haut, remarque.' }[h.traits.find(t => ['courageux', 'peureux', 'sage', 'travailleur', 'paresseux', 'romantique', 'solitaire', 'bagarreur', 'genereux', 'joyeux', 'grincheux', 'curieux', 'pieux', 'ambitieux'].includes(t))] || 'Mange quelque chose. Après, on y voit plus clair.', 'ciel'),
    combien: (h, x, t) => { const v = villageDe(h), n = norm(t); if (/enfant/.test(n)) return R.famille(h); return L(v ? `${v.membres.size}, à ${v.nom}. ${v.membres.size + 1} avec toi, si on compte les voix.` : 'Un. Moi.', 'hausse'); },
    superlatif: (h, x, t) => { const v = villageDe(h), n = norm(t), l = v ? membresDe(v).filter(u => estAdulte(u)) : [h]; const f = /vieux|vieille|age/.test(n) ? [u => age(u), u => `${ans(Math.floor(age(u)))}. ${Il(u)} dit qu'${ilElle(u)} a connu le premier arbre.`] : /jeune/.test(n) ? [u => -age(u), u => `${Il(u)} court encore quand on l'appelle.`] : /fort|costaud|courageux/.test(n) ? [u => u.pvMax + (aTrait(u, 'courageux') ? 20 : 0) + u.tues * 5, u => `${Il(u)} porte deux bûches là où j'en traîne une.`] : /sage|intelligent|malin/.test(n) ? [u => (aTrait(u, 'sage') ? 50 : 0) + age(u) * 0.3, u => `Quand ${ilElle(u)} se tait, on écoute.`] : /gentil|genereux/.test(n) ? [u => (aTrait(u, 'genereux') ? 40 : 0) + u.humeur * 0.2, u => `${Il(u)} donne même ce qu'${ilElle(u)} n'a pas.`] : [u => Ame.sentiment(h, u) + (u === h ? -99 : 0), u => 'Pour moi, en tout cas.']; const b = l.sort((p, q) => f[0](q) - f[0](p))[0]; return L(b === h ? 'Moi. Enfin, c\'est moi qui compte.' : `${b.prenom}. ${f[1](b)}`, 'pointe'); },
    quand: h => L(`On est en l'an ${annee()}. ${['Au printemps.', 'En été.', 'En automne.', 'En hiver.'][indexSaison()]} ${heureJour() < 0.45 ? 'Le matin. Enfin, je crois.' : heureJour() < 0.72 ? 'Le soleil est déjà haut.' : 'Le soir. Ça se sent aux moustiques.'}`, 'ciel'), chef_qui: h => R.village(h), heureux: h => R.cava(h), metier_q: h => R.metier(h),
    regret: h => { const m = Ame.plusFort(h, -1); return m ? [L(m.txt, 'tete', 'tristesse'), L('Si je pouvais recommencer, je recommencerais ce jour-là.', 'tete')] : L('Des regrets ? J\'ai mangé une pomme pas mûre, une fois.', 'hausse', 'joie'); }, aime_quoi: h => L(MANIES[h.ame.manie].je, 'oui', 'joie'),
    foi_ciel: h => R.crois(h), reve: h => R.reve(h),
    ton_village: h => R.village(h),
    deja_tue: h => h.tues ? [L(h.tues > 1 ? `Oui. ${h.tues} fois. Je connais le chiffre. J'aimerais mieux pas.` : 'Une fois. Je revois encore ses yeux. Il avait l\'air surpris.', 'tete', 'tristesse'), L('Ne me demande pas de détails.', 'bras')] : L('Tué ? Non ! Un navet, une fois. En marchant dessus.', 'non', 'surprise'),
    etat_corps: (h, x, t) => { const n = norm(t), dort = h.anim === 'dort' || h.dedans && h.tache && h.tache.type === 'dormir'; return L(/dors|sommeil|reveill/.test(n) ? (dort ? 'Oui. Tu le vois bien. Je parle en dormant.' : 'Non. Je ferme juste les yeux longtemps.') : /faim|soif/.test(n) ? (h.faim > 0.5 ? 'Oui. Mon ventre a parlé avant moi.' : 'Non. J\'ai mangé. Demande à ma ceinture.') : /froid/.test(n) ? (indexSaison() === 3 ? 'Oui. Même mes idées ont froid.' : 'Froid ? Pas en ce moment. Repasse en hiver.') : /chaud/.test(n) ? (indexSaison() === 1 ? 'Je fonds. Tu ne pourrais pas mettre un nuage ?' : 'Non. Mais j\'aimerais bien.') : /malade|mal|souffr|bless|touss/.test(n) ? (h.malade > 0 ? 'Oui. Ça va, ça vient. Surtout, ça vient.' : h.pv < h.pvMax * 0.6 ? 'J\'ai pris un coup. Ça tire quand je ris. Alors je ne ris pas.' : 'Non. Je touche du bois. Tu vois ? Toc, toc.') : /fatigu/.test(n) ? (h.humeur < 50 || heureJour() > 0.7 ? 'Un peu. Beaucoup. Mais n\'en parle pas à mes jambes.' : 'Pas encore. La journée est jeune.') : (causes(h)[0] || 'Je vais bien. Enfin, je tiens debout.'), 'hausse'); },
    la_quelquun: h => L(varie('lqu', ['Oui. Moi. En bas. Je te fais signe, là.', 'Je suis là. Et toi ? Tu es où, exactement ?']), 'coucou', 'joie'), destin: h => L(aTrait(h, 'pieux') ? 'Je crois que tout est écrit. Mais que l\'encre est encore fraîche.' : aTrait(h, 'travailleur') ? 'Le destin ? Il n\'a jamais fendu une bûche à ma place.' : aTrait(h, 'sage') ? 'Le hasard, c\'est le nom qu\'on donne aux choses qu\'on n\'a pas regardées.' : 'Je ne sais pas. C\'est toi qui es là-haut. Tu dois avoir le livre.', 'ciel'),
    veux_ami: (h, x) => { const u = x.u; if (!u) { const e = Esprit.de(h); if (e.conf > 38) { e.ami = 1; Esprit.confier(h, 6); return L('Ton ami ? …Oui. Mais il faudra me dire bonjour, de temps en temps.', 'saute', 'joie'); } return L('On se connaît à peine. Commence par ne pas crier.', 'hausse'); } const s = Ame.sentiment(h, u) + Ame.entente(h, u) * 0.6; if (s > 4) { Ame.attacher(h, u, 14); Ame.attacher(u, h, 14); return L(varie('va0', ['Oui. J\'attendais que quelqu\'un demande.', 'Son ami ? D\'accord. On commence quand ?']), 'oui', 'joie'); } return L('Je vais y réfléchir. Longtemps.', 'hausse'); },
    si_tu: (h, x, t) => { const n = norm(t), s = Esprit.soucis(h)[0]; if (/roi|reine|chef|dieu|ciel|place/.test(n)) return [L(s && ['faim', 'guerre', 'toit', 'hiver'].includes(s.id) ? { faim: 'D\'abord, le grenier. Plein. Avec une porte qui ferme.', hiver: 'Je ferais des réserves. Et une loi contre l\'hiver.', guerre: 'J\'arrêterais la guerre avant midi. L\'après-midi, sieste.', toit: 'Un toit pour chacun. Et un pour les poules.' }[s.id] : aTrait(h, 'bagarreur') ? 'Je ferais peur aux voisins. Gentiment.' : aTrait(h, 'paresseux') ? 'Sieste obligatoire. Pour tout le monde.' : 'Je demanderais à chacun ce qui lui manque. Et j\'écrirais.', 'ciel', 'emerveille'), L('Et toi, c\'est ce que tu fais ?', 'hausse')]; return R.reve(h); },
    ta_journee: h => { const a = h._act || h.act, s = Esprit.soucis(h)[0]; return [L(a ? `${maj(enJe(a))}. Depuis ce matin.` : 'Longue. Comme les autres. Mais avec toi dedans.', 'hausse'), L(s ? s.je : h.humeur > 60 ? 'Une bonne journée. On les remarque après, d\'habitude.' : 'Vivement demain.', h.humeur > 60 ? 'oui' : 'tete')]; },
    force: h => { const t = h.traits[0], o = h.traits.find(k => ['peureux', 'paresseux', 'grincheux', 'gourmand', 'fragile', 'bagarreur'].includes(k)); return [L(t ? `On me dit ${nomTrait(h, t).toLowerCase()}. C'est une force ou un défaut, selon l'heure.` : 'Je siffle très bien.', 'hausse', 'fierte'), o && o !== t ? L(`Et ${nomTrait(h, o).toLowerCase()}. Mais ça, ne le répète pas.`, 'tete', 'honte') : null].filter(Boolean); },
    fier_toi: h => { const b = Ame.plusFort(h, 1); return b ? [L(b.txt, 'oui', 'fierte'), L('De ça, oui.', 'oui', 'joie')] : L('Fier ? J\'ai fait pousser un navet énorme, une fois.'.replace('Fier', G_(h, 'Fier', 'Fière')), 'hausse', 'joie'); }
  };
  const metierDe_ = u => METIERS[u.metier][u.sexe === 'f' ? 1 : 0].toLowerCase();
  // répond à une question comprise (posée par toi, ou rapportée par un voisin)
  function repondre(h, act, texte) {
    const x = Actes.normal(h, act), t = texte || act.s || ''; if (act.p) x.p = act.p; const f = Q[act.id];
    if (x.vide) return [L(pasDe(h, x.vide), 'hausse', 'tristesse')];
    let r = f ? f(h, x, t) : null;
    if (!r) { const n = norm(t); let sujet = ''; for (const [nom, re] of INTENTIONS) if (re.test(n)) { sujet = nom; break; } const u = x.u || x.mort; if (/quel age/.test(n) && u) r = L(`${u.prenom} ? ${ans(Math.floor(x.u ? age(u) : (u.deces - u.naissance) / AN))}${x.u ? '' : ', à la fin'}. ${x.u && Ame.sentiment(h, u) > 30 ? 'On ne dirait pas.' : 'Et ça se voit.'}`, 'hausse'); else if (u && !['insulte', 'souvenir', 'histoire', 'secret'].includes(sujet)) r = R.avis(h, u); else r = sujet ? R[sujet](h, n, t) : R.question(h); }
    return [].concat(r).filter(Boolean);
  }
  const pasDe = (h, q) => ({ 'conjoint': 'Je n\'ai personne. Tu regardes la mauvaise maison.', 'ami': 'Un ami ? Je n\'en ai pas encore. Pas un vrai.', 'ennemi': 'Je n\'ai pas d\'ennemi. Je n\'ai pas encore eu le temps.', 'amoureux': 'Mon amoureux ? Quelle idée. …Pourquoi, il y a quelqu\'un ?'.replace('amoureux', G_(h, 'amoureuse', 'amoureux')), 'chef': 'On n\'a pas de chef. On crie, et le plus fort a raison.' }[q.rel] || (/enfant|fils|fille|petits/.test(q.rel) ? 'Je n\'ai pas d\'enfant. Pas encore. Ou plus. Je ne sais pas ce que tu vois.' : `Je n'ai pas de ${q.rel}. Ou alors on me l'a caché.`));

  // ================= les questions qu'il te pose, lui =================
  const TOI = {
    amour: { si: h => h.amour && h.amour.v > 0.2 && G.habs.has(h.amour.id) && !h.conjoint, w: 7, txt: h => L(`Dis. Tu crois que je devrais parler à ${G.habs.get(h.amour.id).prenom} ?`, 'tete', 'honte'), oui: h => ({ acte: { id: 'seduire', qui: h.amour ? h.amour.id : 0 }, l: L('Tu as dit oui. Je t\'ai entendu dire oui. J\'y vais.', 'saute', 'amour') }), non: h => ({ l: L('…Tu as sûrement raison. Tu vois de plus haut.', 'tete', 'tristesse'), faire: () => { if (h.amour) h.amour.v *= 0.4; } }) },
    ennemi: { si: h => !!Ame.pireEnnemi(h), w: 4, txt: h => L(`Tu crois que je devrais pardonner à ${Ame.pireEnnemi(h).prenom} ?`, 'bras'), oui: h => ({ acte: { id: 'reconcilier', qui: (Ame.pireEnnemi(h) || {}).id || 0 }, l: L('Je savais que tu dirais ça. Bon. J\'y vais avant de changer d\'avis.', 'hausse') }), non: h => ({ l: L('Ah ! Même le ciel est de mon côté.', 'poing', 'joie'), faire: () => { const p = Ame.pireEnnemi(h); if (p) Ame.attacher(h, p, -8); } }) },
    mort: { si: h => { const m = G.morts.get(h.ame.dernierDeuil); return m && h.deuil > 0; }, w: 10, txt: h => L(`${G.morts.get(h.ame.dernierDeuil).prenom}… Tu ${le_(G.morts.get(h.ame.dernierDeuil))} vois, de là-haut ?`.replace('Tu le vois', 'Tu le vois').replace('Tu la vois', 'Tu la vois'), 'ciel', 'tristesse'), oui: h => { const r = Actes.F.mort_parle(h, { mort: G.morts.get(h.ame.dernierDeuil), s: '' }, 90); return { l: r.l, faire: r.faire }; }, non: h => ({ l: L('…Merci de ne pas m\'avoir menti.', 'tete', 'tristesse'), faire: () => Esprit.confier(h, 6) }) },
    seul: { si: h => h.ame.voix > 1, w: 3, une: true, txt: () => L('Tu es tout seul, là-haut ?', 'ciel'), oui: h => ({ l: L('Alors reviens. Je ne parle pas beaucoup, mais je suis là souvent.', 'tete', 'amour'), faire: () => { const e = Esprit.de(h); e.toi = { k: 'seul', t: G.temps, an: annee() }; Esprit.confier(h, 5); } }), non: () => ({ l: L('Tant mieux. C\'est long, un ciel, sinon.', 'oui', 'joie') }) },
    nom: { si: h => !Esprit.de(h).nom && h.ame.voix > 1, w: 5, une: true, libre: true, txt: () => L('Au fait. Comment tu t\'appelles ?', 'hausse') },
    partir: { si: h => aTrait(h, 'curieux') && !estEnfant(h) && !estVieux(h) && !!villageDe(h) && G.vils.size > 1, w: 3, une: true, txt: () => L('Et si je partais ? Loin. Tu me suivrais des yeux ?', 'ciel', 'emerveille'), oui: () => ({ acte: { id: 'quitter_village' }, l: L('Alors je n\'ai plus d\'excuse.', 'saute', 'joie') }), non: h => ({ l: L('Alors je reste. Pour l\'instant.', 'hausse') }) },
    vieux: { si: h => estVieux(h), w: 5, une: true, txt: () => L('Dis-moi. J\'ai bien vécu, tu trouves ?', 'tete'), oui: h => ({ l: L('Alors ça va. Alors ça va.', 'oui', 'joie'), faire: () => { h.humeur = Math.min(100, h.humeur + 20); Ame.souvenir(h, 'voix', 'J\'ai demandé au ciel si j\'avais bien vécu. Il a dit oui.', 9); } }), non: h => ({ l: L('…Il me reste un peu de temps. Je vais arranger ça.', 'tete', 'tristesse'), faire: () => Esprit.prendre(h, { id: 'vivre', src: 'ciel' }) }) },
    metier: { si: h => !estEnfant(h) && !estVieux(h) && h.humeur < 52 && METIERS[h.metier] && !['aucun', 'nomade'].includes(h.metier) && !Esprit.but(h, 'metier'), w: 5, txt: h => L(`Je suis ${metierDe_(h)} depuis toujours. Tu crois que je pourrais faire autre chose ?`, 'tete'), oui: () => ({ l: L('Quoi, par exemple ?', 'hausse', 'surprise'), question: 'quel_metier' }), non: () => ({ l: L('C\'est ce que je me disais.', 'hausse') }) },
    quel_metier: { si: () => false, txt: () => L('Quoi, par exemple ?', 'hausse'), libre: true }, mieux: { si: () => false, txt: () => L('Ça va mieux ?'), oui: h => ({ l: L('Bien. J\'y ai pensé en coupant mon bois.', 'oui', 'joie'), faire: () => { Esprit.de(h).toi = null; } }), non: () => ({ l: L('Alors reste un peu. On ne dira rien.', 'tete', 'amour') }) },
    soir: { si: h => h.ame.voix > 2 && heureJour() > 0.6, w: 3, une: true, txt: () => L('Tu reviendras me parler ?', 'ciel'), oui: h => { const r = Actes.F.je_promets(h, { p: { don: 'retour' } }, 60); return { l: r.l, faire: r.faire }; }, non: h => ({ l: L('Ah. …Tu vas me manquer, je crois.', 'tete', 'tristesse') }) },
    promets: { si: () => false, oui: (h, q) => { const r = Actes.F.je_promets(h, { p: { don: q.don }, u: null }, 60); return { l: r.l, faire: r.faire }; }, non: () => ({ l: L('Je comprends. Enfin, non. Mais merci d\'avoir écouté.', 'tete', 'tristesse') }) },
    changer: { si: () => false, libre: true }, confirme: { si: () => false, oui: (h, q) => ({ acte: q.acte, l: L('D\'accord. J\'y vais.', 'oui') }), non: () => ({ l: L('Ah. Alors je n\'ai pas compris. Redis-le autrement ?', 'hausse') }) }, qui: { si: () => false, libre: true }
  };
  function interroger(h, d) { const e = Esprit.de(h), S = []; for (const id in TOI) { const t = TOI[id]; if (!t.w || (t.une && (e.posees || {})[id]) || d.derniere === id) continue; let ok = false; try { ok = t.si(h); } catch (_) { } if (ok) S.push([id, t.w]); } if (!S.length) return null; const id = choisirPondere(S); (e.posees || (e.posees = {}))[id] = 1; d.question = { id }; d.derniere = id; return TOI[id].txt(h); }

  // ================= la conversation =================
  function dial(h) { const e = Esprit.de(h); let d = e.dial; if (!d || G.temps - d.t > JOUR * 1.4 || d.t > G.temps + 1) d = e.dial = { t: G.temps, recents: d ? (d.recents || []).slice(0, 2) : [], refus: null, propose: null, question: null, n: 0 }; d.t = G.temps; return d; }
  const nuit = h => { const hj = heureJour(); return (h.dedans && h.tache && h.tache.type === 'dormir') || hj > h.coucher || hj < h.reveil; };
  const aube = h => G.temps + ((h.reveil - heureJour() + 1) % 1) * JOUR + 0.6;
  const puces = w => w ? w.F.filter(f => Math.abs(f.w) >= 4 && f.t && !/tu lui parles|demande un effort/.test(f.t)).sort((a, b) => Math.abs(b.w) - Math.abs(a.w)).slice(0, 5).map(f => ({ t: f.t, plus: f.w > 0 })) : [];

  // une demande : il comprend, il pèse, il répond, il agit
  function demander(h, act, d, texte, R_) {
    const x = Actes.normal(h, act), D = x.D; x.src = 'ciel'; x.brut = texte;
    if (x.vide) { R_.l.push(L(pasDe(h, x.vide), 'hausse', 'tristesse')); return; }
    if (!D) { // il n'a pas compris l'action : il le dit, et propose ce qu'il croit
      const g = act.neg ? null : Langue.deviner(h, texte), gx = g && Actes.normal(h, { id: g.id, qui: x.u ? x.u.id : 0, p: g.p }), ok = gx && gx.D && !(gx.D.cible && !gx.u) && !(gx.D.possible && gx.D.possible(h, gx, 'ciel'));
      if (ok && (g.force > 1 || !x.u)) { d.question = { id: 'confirme', acte: { id: g.id, qui: x.u ? x.u.id : 0, p: gx.p } }; const t = enMoi(Actes.infinitif(h, gx)); R_.comp.push({ txt: `peut-être : ${Actes.infinitif(h, gx)} ?` }); R_.l.push(L(varie('dev', [`Attends. Tu me demandes ${de_(t)} ? C'est ça ?`, `Si je comprends bien… tu voudrais me voir ${t} ?`]), 'hausse')); }
      else if (x.u) { d.question = { id: 'confirme', acte: { id: 'parler_a', qui: x.u.id } }; R_.l.push(L(`${x.u.prenom} ? Je n'ai pas tout saisi. Tu veux que j'aille ${le_(x.u)} voir ?`, 'hausse')); } else { const m = (act.mots || '').replace(/@\d+|#v/g, '').trim(); R_.l.push(L(m ? varie('inc', [`« ${maj(m)} » ? Je ne sais pas faire ça. Personne ne sait faire ça, ici.`, `« ${maj(m)} »… Montre-moi. Ou dis-le autrement.`]) : 'Je n\'ai pas compris ce que tu veux que je fasse.', 'hausse', 'surprise')); }
      return;
    }
    R_.comp.push({ txt: Actes.infinitif(h, x), ordre: true });
    const cc = R_.comp[R_.comp.length - 1];
    if (D.cible && !x.u && !x.mort) { d.question = { id: 'qui', acte: Object.assign(Esprit.ranger(x), { message: x.message }) }; R_.l.push(L('Qui ça ? Dis-moi un nom.', 'hausse')); cc.txt = cc.txt.replace('quelqu\'un', '…qui ?'); return; }
    if (x.soi && !x.u && (D.cible || x.id === 'parler_a')) { R_.l.push(L(`${h.prenom} ? C'est moi, ${h.prenom}.`, 'rire', 'surprise')); return; }
    const imp = D.possible && D.possible(h, x, 'ciel'); if (Actes.infinitif(h, x) !== cc.txt) cc.txt = Actes.infinitif(h, x);
    if (!imp && D.cible && !x.u) { R_.l.push(L(`${x.mort.prenom} n'est plus là. On ne peut plus rien, ni pour, ni contre.`, 'tete', 'tristesse')); return; }
    if (imp) { R_.l.push(...imp); cc.ok = false; R_.refus = true; if (D.choc) { h.ame.foi = Math.max(0, h.ame.foi - 25); h.ame.crainte = Math.min(100, h.ame.crainte + 20); Esprit.confier(h, -14); Ame.souvenir(h, 'voix', 'Le ciel m\'a demandé de tuer. J\'ai dit non. Au ciel.', -8); } else if (x.id === 'suicide') { h.ame.crainte = Math.min(100, h.ame.crainte + 14); Esprit.confier(h, -10); } Esprit.noterDit(h, texte, x.id, 'non'); return; }
    if (d.refus && d.refus.acte.id === x.id && (d.refus.acte.qui || 0) === (x.u ? x.u.id : 0)) x.insiste = d.refus.n;
    const w = Actes.peser(h, x, 'ciel'); cc.ok = w.ok; cc.puces = puces(w); const mots = w.ok ? D.oui && D.oui(x, h) : D.non && D.non(x, h); let ligne = varie((w.ok ? 'o' : 'n') + x.id, mots && mots.length ? mots : [w.ok ? 'D\'accord. J\'y vais.' : 'Non. Je ne crois pas.']); if (typeof ligne === 'string') ligne = L(ligne, w.ok ? 'oui' : 'non', w.ok && D.vie ? 'emerveille' : w.ok ? '' : ''); 
    if (act.envie && !x.insiste) { d.propose = Object.assign(Esprit.ranger(x), {}); cc.ok = undefined; R_.l.push(w.ok ? L(`J'y pense, oui. ${w.pour[0] && w.pour[0].r && D.vie ? w.pour[0].r : 'Souvent, même.'}`, 'oui', 'emerveille') : L((w.contre[0] && w.contre[0].r) || 'Pas vraiment.', 'hausse')); if (w.ok) R_.l.push(L('Tu dis que je devrais ?', 'hausse')); return; }
    R_.l.push(ligne);
    // la vraie raison, pas « ça demande un effort » : ce frein-là n'est dit que s'il n'y a rien d'autre
    const banal = f => /un effort|grand changement/.test(f.t), c0 = w.contre.find(f => f.r && !banal(f)), p0 = w.pour.find(f => f.r);
    if (w.ok) {
      if (D.vie || x.insiste || x.raisons.length || x.menace) { if (c0 && c0.w < -13) R_.l.push(L(`${c0.r} ${varie('mais', ['Mais je vais le faire.', 'Tant pis. Je le fais quand même.', 'On verra bien.'])}`, 'tete')); else if (p0 && p0.w > 9 && p0.r !== ligne.txt) R_.l.push(L(p0.r, 'oui')); }
      if (x.recompense) { const y = Actes.F.je_promets(h, Object.assign(Actes.normal(h, x.recompense), { p: x.recompense.p }), Esprit.credit(h, 'ciel')); if (y.ok) R_.faits.push(y.faire); }
      if (x.menace) { h.ame.crainte = Math.min(100, h.ame.crainte + 14); h.ame.foi = Math.max(0, h.ame.foi - 5); Esprit.confier(h, -4); }
      for (const r of x.raisons) if (r.g === 'fait' && Actes.F[r.id]) { const y = Actes.normal(h, r); y.s = r.s; const z = Actes.F[r.id](h, y, Esprit.credit(h, 'ciel')); if (z && z.ok && ['danger', 'menteur', 'mal_de', 'aime_toi', 'cest_ton_reve'].includes(r.id) && r.id !== 'aime_toi') R_.faits.push(() => { if (r.id === 'danger') Esprit.croire(h, { id: 'danger', quoi: r.p.quoi, lim: G.temps + AN * 2 }); }); }
      d.refus = null; d.propose = null; R_.actes.push(x); R_.obeit = true; Esprit.noterDit(h, texte, D.vie || ['message', 'annoncer', 'conter', 'reconcilier', 'consoler', 'soigner', 'explorer', 'grenier', 'visiter_village'].includes(x.id) ? x.id : x.id, 'oui'); Ame.souvenir(h, 'voix', `Une voix m'a dit : « ${couper(texte)} ». Je l'ai fait.`, D.vie ? 8 : 6);
    } else {
      let deux = w.contre.filter(f => f.r && !banal(f)); if (!deux.length && D.frein) deux = w.contre.filter(f => f.r); deux = deux.slice(0, 3); if (deux[0] && deux[0].r !== ligne.txt) R_.l.push(L(deux[0].r, 'bras')); const n = x.insiste ? x.insiste + 1 : 1; d.refus = { acte: Object.assign(Esprit.ranger(x), { message: x.message, texteMsg: x.texteMsg, question: x.question, demande: x.demande, tous: x.tous }), n, k: d.n, contre: deux.map(f => f.r), total: w.total };
      if (w.total > -20 && n < 3) R_.l.push(L(varie('arg', ['Donne-moi une bonne raison.', 'Il faudrait me convaincre.', 'Dis-moi au moins pourquoi.']), 'hausse')); else if (n >= 3) R_.l.push(L('Tu peux le répéter jusqu\'à l\'hiver.', 'bras', 'colere')); R_.refus = true; if (R_.obeit === null) R_.obeit = false;
      Esprit.noterDit(h, texte, x.id, 'non'); Ame.souvenir(h, 'voix', `Une voix m'a dit : « ${couper(texte)} ». J'ai dit non.`, 5);
    }
  }
  // on revient à la charge sur ce qu'il vient de refuser
  function relancer(h, d, plus, texte, R_) { const r = d.refus; const act = Object.assign({}, r.acte, { g: 'ordre' }, plus); const av = R_.l.length; demander(h, act, d, r.texte || texte, R_); return R_.l.length > av; }
  const RESUME = { je_taime: 'aime', compliment: 'compliment', insulte: 'insulte', merci: 'merci', pardon: 'pardon', courage: 'courage', adieu: 'adieu', meteo: 'meteo' };
  const DIT = { je_taime: 'tu l\'aimes', compliment: 'un compliment', insulte: 'une insulte', merci: 'merci', pardon: 'tu t\'excuses', courage: 'tu l\'encourages', adieu: 'tu t\'en vas', meteo: 'le temps qu\'il fait' };

  function traiter(h, act, d, texte, R_) {
    const e = Esprit.de(h), a = h.ame, n = norm(texte), push = r => { for (const x of [].concat(r)) if (x) R_.l.push(x); };
    // sa question attendait une réponse
    const q = d.question, T = q && TOI[q.id];
    if (q) {
      if (q.id === 'qui' && act.qui && act.qui.some(p => p.id)) { d.question = null; const p = act.qui.find(p => p.id); demander(h, Object.assign({}, q.acte, { g: 'ordre', qui: p.id }), d, texte, R_); return; }
      if (q.id === 'nom' && act.id !== 'mon_nom' && !act.id && texte.trim().split(/\s+/).length < 3) { d.question = null; act = { g: 'fait', id: 'mon_nom', p: {}, qui: [] }; texte = 'Je m\'appelle ' + texte.trim().replace(/[.!?]+$/, '').split(/\s+/).pop(); }
      if (q.id === 'quel_metier' && !act.id) { const m = Langue.METIERS_MOTS.find(z => z[1].test(' ' + Langue.plat(texte) + ' ')); if (m) { d.question = null; demander(h, { g: 'ordre', id: 'metier', p: { metier: m[0] }, qui: [] }, d, texte, R_); return; } }
      if (q.id === 'changer' && !act.id) { const m = /metier|travail/.test(n) ? 'quitter_metier' : /village|maison|endroit/.test(n) ? 'quitter_village' : /caractere|tete|toi/.test(n) ? 'caractere' : ''; if (m) { d.question = null; demander(h, { g: 'ordre', id: m, p: m === 'caractere' ? { trait: h.humeur < 55 ? 'joyeux' : 'courageux' } : {}, qui: [] }, d, texte, R_); return; } }
      if (T && !T.libre && act.g === 'social' && ['oui', 'non', 'vasy'].includes(act.id)) { d.question = null; const r = act.id === 'non' ? T.non(h, q) : T.oui(h, q); push(r.l); if (r.question) d.question = { id: r.question }; if (r.faire) R_.faits.push(r.faire); if (r.acte) { const x = Actes.normal(h, r.acte); x.src = 'ciel'; if (x.D && !(x.D.possible && x.D.possible(h, x, 'ciel'))) { R_.actes.push(x); R_.obeit = true; R_.comp.push({ txt: Actes.infinitif(h, x), ordre: true, ok: true }); } } Esprit.noterDit(h, texte, r.acte ? r.acte.id : '', act.id === 'non' ? 'dit' : 'oui'); return; }
      if (act.g !== 'social') d.question = null;
    }
    // un argument, juste après un refus
    if (d.refus && d.n - d.refus.k > 2) d.refus = null; // il est passé à autre chose
    if (d.refus && act.g === 'fait' && (act.lien === 'raison' || plaide(d.refus.acte, act))) { const p = act.id === 'je_promets' ? (act.p.don === 'chatiment' ? { menace: act } : { recompense: act }) : { raisons: [act] }; R_.comp.push({ txt: 'une raison : ' + (raisonTexte(h, act) || 'la tienne') }); if (relancer(h, d, p, texte, R_)) return; }
    if (act.g === 'social') switch (act.id) {
      case 'salut': { const y = [...e.dits].reverse().find(z => z.suite.length && !z.lu); if (e.toi && e.toi.k !== 'bien' && G.temps - e.toi.t > JOUR * 0.8) { const k = { triste: 'triste', fatigue: 'fatigué', seul: 'seul', malade: 'malade', peur: 'inquiet', colere: 'en colère', enerve: 'en colère' }[e.toi.k]; push([R.salut(h), L(k ? `Tu étais ${k}, l'autre fois. Ça va mieux ?` : 'Ça n\'allait pas fort, l\'autre fois. Ça va mieux ?', 'tete', 'amour')]); d.question = { id: 'mieux' }; e.toi = null; } else if (e.nom && h.ame.voix > 1) push(L(varie('sln', [`${e.nom} ! Te revoilà.`, `Bonjour, ${e.nom}.`, `C'est toi, ${e.nom} ?`]), 'coucou', 'joie')); else push(R.salut(h)); if (y) { y.lu = 1; push(L(y.suite[y.suite.length - 1].txt, 'oui')); } R_.comp.push({ txt: 'tu dis bonjour' }); return; }
      case 'insiste': case 'vasy': if (d.refus) { const p = { poli: act.id === 'insiste' }; if (act.qui && act.qui[0] && act.qui[0].id) p.pour = act.qui[0]; R_.comp.push({ txt: p.pour ? `tu insistes, pour ${Esprit.nomDe(p.pour.id)}` : 'tu insistes' }); relancer(h, d, p, texte, R_); return; } if (d.propose) { const y = d.propose; d.propose = null; demander(h, Object.assign({ g: 'ordre' }, y, { poli: true }), d, texte, R_); return; } push(L(act.id === 'vasy' ? 'Où ça ? Faire quoi ?' : 'S\'il te plaît quoi ?', 'hausse')); return;
      case 'oui': if (d.propose) { const y = d.propose; d.propose = null; demander(h, Object.assign({ g: 'ordre' }, y, { poli: true }), d, texte, R_); return; } push(R.oui(h)); return;
      case 'non': d.propose = null; push(R.non(h)); return; case 'peutetre': push(L('« Peut-être ». C\'est ce que dit ma mère quand c\'est non.', 'hausse')); return;
      case 'ettoi': push(h.humeur > 50 ? R.cava(h) : R.pense(h)); return; case 'raison': push(L(varie('rai', ['Tu peux le dire plus fort ? Il y a du monde.', 'J\'ai raison ? Moi ? Note le jour.']), 'saute', 'fierte')); R_.faits.push(() => { h.humeur = Math.min(100, h.humeur + 6); }); return;
      case 'tort': push(L(aTrait(h, 'sage') ? 'C\'est possible. Ça m\'arrive même le dimanche.' : 'Moi ? Tort ? …On en reparlera quand tu auras un corps.', 'bras')); return;
    }
    if (act.g === 'ordre') { demander(h, act, d, texte, R_); return; }
    if (act.g === 'fait') {
      if (RESUME[act.id]) { R_.comp.push({ txt: DIT[act.id] }); push(R[RESUME[act.id]](h, n, texte)); if (act.id === 'insulte') Esprit.confier(h, -4); if (act.id === 'pardon' && e.conf < 40) Esprit.confier(h, 8); if (act.id === 'je_taime' || act.id === 'compliment') { Esprit.confier(h, 3); Ame.souvenir(h, 'voix', act.id === 'je_taime' ? 'Le ciel m\'a dit qu\'il m\'aimait. J\'ai regardé derrière moi. C\'était bien à moi.' : `Le ciel m'a dit : « ${couper(texte)} »`, 8); } if (act.id === 'adieu') R_.adieu = true; Esprit.noterDit(h, texte, act.id, 'dit'); return; }
      const x = Actes.normal(h, act); x.s = act.s; x.faux = act.faux; x.brut = texte; if (x.vide && Actes.F[act.id]) { push(L(pasDe(h, x.vide), 'hausse', 'tristesse')); return; }
      const f = Actes.F[act.id]; let r = null; if (f) { if (act.faux && !['tu_es'].includes(act.id)) r = nier(h, act, x); else r = f(h, x, Esprit.credit(h, 'ciel')); }
      if (r) { R_.comp.push({ txt: r.compris || '…', ok: act.id.startsWith('je_') || ['tu_es', 'fier', 'mon_nom', 'etat_joueur', 'deuil_joueur', 'identite'].includes(act.id) ? undefined : r.ok, fait: true }); if (r.vers) push(R[r.vers](h, n, texte)); else push(r.l); if (r.faire) R_.faits.push(r.faire); if (r.menti) Esprit.confier(h, -7); if (r.aide) R_.aide = true; Esprit.noterDit(h, texte, { menteur: 'mal', mal_de: 'mal', deteste_toi: 'mal', je_promets: 'promesse' }[act.id] || act.id, r.ok ? 'cru' : 'doute'); return; }
    }
    if (act.g === 'question' && act.id) { R_.comp.push({ txt: 'une question' }); push(repondre(h, act, texte)); return; }
    // ni ordre ni affirmation reconnue : les anciens sujets de conversation, puis l'aveu
    let sujet = ''; for (const [nom, re] of INTENTIONS) if (re.test(n)) { sujet = nom; break; } const x = Actes.normal(h, act), u = x.u || x.mort;
    if (act.g === 'question') { push(repondre(h, act, texte)); return; }
    if (x.vide) { push(L(pasDe(h, x.vide), 'hausse', 'tristesse')); return; }
    if (u && !['insulte', 'pardon', 'aime', 'souvenir', 'histoire'].includes(sujet)) { if (x.u) { d.question = { id: 'confirme', acte: { id: 'parler_a', qui: u.id } }; push(L(varie('flou', [`${u.prenom} ? Qu'est-ce que tu veux me dire, pour ${u.prenom} ? Que j'aille ${le_(u)} voir ?`, `Tu me parles ${de_(u.prenom)}. Je n'ai pas saisi la suite. Je dois y aller ?`]), 'hausse')); } else push(R.avis(h, u)); return; }
    push(sujet ? R[sujet](h, n, texte) : R.rien(h, n, texte)); R_.flou = !sujet; Ame.souvenir(h, 'voix', a.voix > 1 ? `Le ciel me parle. Il a dit : « ${couper(texte)} »` : `Le ciel m'a parlé. Il a dit : « ${couper(texte)} »`, 6);
  }
  // ce que tu viens de dire a-t-il un rapport avec ce qu'il a refusé ?
  function plaide(r, act) {
    if (/^(cest_ton_reve|tu_reussir|je_taime|je_suis_la|je_promets)$/.test(act.id)) return true; const ids = [].concat(...(act.qui || []).map(q => q.ids || []));
    if (/^(etat_de|besoin_toi|aime_toi|menteur|mal_de|deteste_toi|bien_de)$/.test(act.id)) return !!r.qui && ids.includes(r.qui);
    return act.id === 'danger' && ['cacher', 'fortifier', 'grenier', 'guerre', 'proteger', 'annoncer', 'chasser_bete', 'patrouiller', 'quitter_village', 'entrainer', 'metier'].includes(r.id);
  }
  const enMoi = s => s.replace(/\bse (?=\w)/g, 'me ').replace(/\bs'(?=[aeéiouêhy])/g, 'm\'').replace(/\bson\b/g, 'mon').replace(/\bsa\b/g, 'ma').replace(/\bses\b/g, 'mes').replace(/\bchez soi\b/, 'chez moi');
  function raisonTexte(h, act) { const x = Actes.normal(h, act); x.s = act.s; const f = Actes.F[act.id]; if (!f || act.id === 'je_promets') return act.id === 'je_promets' ? 'tu promets quelque chose' : ''; try { const r = f(h, x, 50); return r ? r.compris : ''; } catch (_) { return ''; } }
  function nier(h, act, x) { // « Paul ne te ment pas », « il n'y a pas de loup »
    const e = Esprit.de(h); if (['menteur', 'mal_de', 'deteste_toi'].includes(act.id) && x.u) { const c = e.croit.find(k => k.id === 'mal' && k.qui === x.u.id); return { l: [L(c ? `Tu disais le contraire, l'autre jour. …Bon. Tant mieux.` : `Je sais. Pourquoi ${ilElle(x.u)} le ferait ?`, 'hausse')], ok: true, compris: `${x.u.prenom} n'a rien fait de mal`, faire: () => { if (c) { e.croit = e.croit.filter(k => k !== c); Esprit.confier(h, -5); } Ame.attacher(h, x.u, c ? 22 : 5); } }; }
    if (act.id === 'danger') { const c = e.croit.find(k => k.id === 'danger'); return { l: [L(c ? 'Plus de danger ? Je remets mes chaussons.' : 'Je ne m\'inquiétais pas. Maintenant, si.', 'hausse', c ? 'joie' : '')], ok: true, compris: 'il n\'y a pas de danger', faire: () => { e.croit = e.croit.filter(k => k.id !== 'danger'); } }; }
    if (act.id === 'aime_toi' && x.u) return { l: [L(`${x.u.prenom} ne m'aime pas ? …Tu aurais pu garder ça pour toi.`, 'tete', 'tristesse')], ok: true, compris: `${x.u.prenom} ne l'aime pas`, faire: () => { h.humeur = Math.max(0, h.humeur - 9); if (h.amour && h.amour.id === x.u.id) h.amour.v *= 0.3; } };
    if (act.id === 'etat_de' && x.u) return { l: [L('Ah. Tu m\'as fait peur.', 'oui')], ok: true, compris: `${x.u.prenom} va bien` }; if (act.id === 'tu_mourir') return { l: [L('Pas tout de suite, tu veux dire. Ça me va.', 'oui', 'joie')], ok: true, compris: `${ilElle(h)} ne va pas mourir`, faire: () => { e.croit = e.croit.filter(k => k.id !== 'tu_mourir'); h.humeur = Math.min(100, h.humeur + 12); } };
    return null;
  }

  // Ta phrase arrive : renvoie les répliques à jouer, ce qu'il a compris, et ce qui se passe après
  function entendre(h, texte) {
    const a = Ame.de(h), e = Esprit.de(h), d = dial(h), R_ = { l: [], faits: [], actes: [], comp: [], obeit: null }; const premiere = !a.voix, lignes = R_.l; let apresCiel = null;
    a.voix++; G.vie.ciel.voix++; G.vie.ciel.recent = 1; d.n++;
    h._act = h.act && !/écoute le ciel/.test(h.act) ? h.act : h._act;
    if (premiere) {
      lignes.push(h.dedans || h.anim === 'dort' ? L('Hein ? Qui… je rêve ?', '', 'surprise') : choisir([L('QUI A PARLÉ ?!', 'saute', 'surprise', 'crie'), L('…Il y a quelqu\'un ?', 'ciel', 'surprise'), aTrait(h, 'peureux') ? L('Une voix. Une VOIX !', 'saute', 'peur', 'crie') : L('Cette voix… Elle vient d\'en haut.', 'ciel', 'emerveille'), estEnfant(h) ? L('Oh ! Le ciel parle !', 'saute', 'joie') : L('Je n\'ai pourtant rien bu.', 'ciel', 'surprise')]));
      a.foi = clamp(a.foi + 25, 0, 100); Esprit.confier(h, 6);
      ajouterBio(h, 'A entendu une voix venue du ciel.');
      noter(`${nomComplet(h)} jure avoir entendu une voix venue du ciel.`, { type: 'divin', x: h.x, y: h.y, qui: [h.id] });
      Ame.nouvelle('ciel', [`${h.prenom} a entendu une voix.`, `${h.prenom} parle avec le ciel tous les soirs.`, `Le ciel obéit à ${h.prenom}.`, `${h.prenom} est ${G_(h, 'le fils', 'la fille')} de l'orage, et ses oreilles brillent la nuit.`], { qui: [h.id], poids: 3, x: h.x, y: h.y, r: 4 });
    } else { a.foi = clamp(a.foi + 1.5, 0, 100); const c = d.n === 1 && e.croit.find(k => k.id === 'promesse' && k.quoi === 'retour'); if (c) { e.croit = e.croit.filter(k => k !== c); Esprit.confier(h, 18); lignes.push(L('Tu es revenu. Tu l\'avais dit, et tu es revenu.', 'saute', 'joie')); } }
    if (a.reve && a.reve.type === 'ciel' && !a.reve.etat) apresCiel = () => Ame.accomplir(h, 'ciel', { je: `Le ciel m'a parlé. Il a dit : « ${couper(texte)} »` });
    for (const p of G.vie.prieres) if (p.qui === h.id && !p.fin && (p.type === 'signe' || p.type === 'mort')) { p.fin = 'exaucee'; p.tFin = G.temps; p.parToi = true; lignes.push(L('Tu m\'as répondu. J\'avais demandé, et tu m\'as répondu.', 'ciel', 'emerveille')); break; }

    let A; try { A = Langue.analyser(h, texte, { recents: d.recents }); } catch (err) { erreurSim('langue', err); A = { actes: [], salut: false, P: [] }; }
    // de qui parle-t-on maintenant ? (« lui », « elle », la prochaine fois)
    const vus = []; for (const p of A.P) if (!p.pron && !p.tous) vus.push(...p.ids.filter(id => id !== h.id)); if (vus.length) d.recents = [...new Set(vus.reverse().concat(d.recents))].slice(0, 6);
    let actes = A.actes.slice(0, 5), base = lignes.length;
    actes = actes.flatMap(x => x.g === 'ordre' && !x.id && x.raisons && x.raisons.length ? x.raisons : [x]); if (actes.some(x => x.id)) actes = actes.filter(x => x.id); actes = actes.slice(0, 4);
    if (!actes.length) actes.push({ g: 'fait', id: '', p: {}, qui: [], s: '' });
    for (const act of actes) { try { traiter(h, act, d, texte, R_); } catch (err) { erreurSim('oreille ' + (act.id || act.g), err); } }
    if (lignes.length === base) for (const x of [].concat(R.rien(h, norm(texte), texte))) if (x) lignes.push(x);
    // trop de répliques d'un coup, ce n'est plus une conversation
    const max = base + (actes.length > 1 ? 4 : 3); if (lignes.length > max) lignes.length = max;
    // une réponse qui porte : ce qu'il fera, et quand
    const demain = R_.actes.length && nuit(h) && !R_.actes.every(x => ['geste', 'chanter', 'croire', 'etoiles', 'dormir', 'se_souvenir', 'oublier', 'renoncer_vengeance', 'caractere', 'rentrer', 'serment_paix'].includes(x.id));
    if (demain) lignes.push(L(varie('dem', ['Demain. Dès que je me lève.', 'À la première heure. Là, je dors.']), 'oui'));
    // et à son tour, il s'intéresse à toi
    if (!premiere && !d.question && !d.refus && !d.propose && !R_.adieu && !R_.refus && !estEnfant(h) && d.n > 1 && chance(0.33)) { const x = interroger(h, d); if (x) lignes.push(x); }
    const apres = () => {
      if (apresCiel) apresCiel(); if (h.mort) return;
      const bloque = h.tenu || h.dansBateau || (h.tache && ['combattre', 'fuir', 'nager', 'assaut'].includes(h.tache.type));
      const ecoute = h.tache && h.tache.type === 'ecouteCiel'; if ((R_.actes.length || R_.adieu) && ecoute && !bloque) finTache(h);
      if (ecoute && R_.faits.length && !bloque && h.tache) finTache(h);
      for (const f of R_.faits) try { if (f) f(); } catch (err) { erreurSim('parole', err); }
      R_.actes.forEach((x, k) => { if (demain || bloque || h.tache && k > 0 || h.tache && !['ecouteCiel', 'repos', 'flaner'].includes(h.tache.type) && R_.faits.length) { Actes.enFile(h, x, demain ? { t0: aube(h) + k } : {}); return; } if (h.dedans) sortir(h); if (h.tache) finTache(h); try { Actes.faire(h, x, 'ciel'); } catch (err) { erreurSim('acte ' + x.id, err); } });
    };
    // un témoin s'étonne
    let temoin = null;
    if (!h.dedans && chance(0.35)) Spatial.autour(h.x, h.y, 2.6, w => { if (w !== h && w.race && w.ame && !estBebe(w) && w.anim !== 'dort' && !w.parole) { temoin = w; return false; } });
    return { lignes: lignes.filter(Boolean), apres, obeit: R_.obeit, demain, compris: R_.comp, aide: !!R_.aide, flou: !!R_.flou, temoin: temoin ? { u: temoin, l: temoin.ame.voix ? L(varie('otem', ['Ça te parle à toi aussi ?', 'Dis-lui bonjour de ma part.']), 'ciel') : L(varie('otem2', [`À qui tu parles, ${h.prenom} ?`, `${h.prenom} parle encore aux nuages.`, 'Ça y est. Trop de soleil.', `Ça va, ${h.prenom} ?`]), 'hausse', 'surprise') } : null };
  }
  const couper = s => { s = s.trim(); return s.length > 48 ? s.slice(0, 46).trim() + '…' : s; };

  // ce qu'on pourrait lui dire, là, maintenant
  function suggestions(h) {
    const a = Ame.de(h), e = Esprit.de(h), d = e.dial && G.temps - e.dial.t < JOUR * 1.4 ? e.dial : null, S = [], p = (x, w) => { if (x) S.push([x, w]); }, viv = u => u && G.habs.has(u.id);
    // il attend une réponse, ou une raison
    if (d && d.question) { const q = d.question; if (q.id === 'qui') return [h.conjoint, ...h.enfants, (Ame.meilleurAmi(h) || {}).id, (Ame.pireEnnemi(h) || {}).id].map(id => G.habs.get(id)).filter(u => u && !estBebe(u)).slice(0, 4).map(u => u.prenom); if (q.id === 'changer') return ['Ton métier.', 'Ton village.', 'Ton caractère.']; if (q.id === 'quel_metier') return ['Pêcheur.', 'Forgeron.', 'Bâtisseur.', 'Prêtre.']; if (q.id === 'nom') return ['Tu peux m\'appeler le Ciel.', 'Devine.']; return ['Oui.', 'Non.']; }
    if (d && d.propose) return ['Vas-y.', 'Non.'];
    if (d && d.refus) { const r = d.refus.acte, u = G.habs.get(r.qui), l = ['Pourquoi ?', 'S\'il te plaît.']; if (u && u.malade > 0) l.push(`${u.prenom} est malade.`); else if (u && u.deuil > 0) l.push(`${u.prenom} est triste.`); const D = Actes.DEF[r.id]; if (D && a.reve && !a.reve.etat && (D.reve || []).includes(a.reve.type)) l.push('C\'est ton rêve.'); const pt = petitsDe(h)[0]; if (pt) l.push(`Fais-le pour ${pt.prenom}.`); l.push('Tu en es capable.', 'Je veillerai sur toi.'); return l.slice(0, 5); }
    if (!a.voix) { p('Bonjour. N\'aie pas peur.', 9); p('Qui es-tu ?', 6); }
    const c = G.habs.get(h.conjoint), en = Ame.pireEnnemi(h), am = h.amour && h.amour.v > 0.15 && G.habs.get(h.amour.id), ami = Ame.meilleurAmi(h), r = a.reve, v = villageDe(h), T = t => aTrait(h, t), adulte = !estEnfant(h), m = G.morts.get(a.dernierDeuil) || mortDe(h), so = e.souci;
    if (h.deuil > 0 && m) { p(`${m.prenom} est fi${m.sexe === 'f' ? 'ère' : 'er'} de toi.`, 12); p('Courage. Je suis là.', 9); } else if (m) p(`${m.prenom} veille sur toi. ${m.prenom} pense à toi.`.replace(/ \S+ pense à toi\.$/, ''), 2);
    if (so) p('Qu\'est-ce qui ne va pas ?', h.humeur < 55 ? 8 : 4); p('De quoi as-tu besoin ?', 3); if (e.dits.some(x => x.res === 'oui' && G.temps - x.t > JOUR * 0.5)) p('Tu as fait ce que je t\'ai demandé ?', 6);
    if (am && compatibles(h, am)) { p(`Va parler à ${am.prenom}.`, 8); if (Ame.sentiment(am, h) > 20 || Ame.entente(am, h) > 12) p(`${am.prenom} t'aime.`, 6); }
    if (en) { p(`Pardonne à ${en.prenom}.`, 5); p(`Pourquoi tu n'aimes pas ${en.prenom} ?`, 4); } if (c) p(`Offre une fleur à ${c.prenom}.`, 3.5);
    if (adulte && !estVieux(h) && v) { const g = T('courageux') || T('bagarreur') ? 'soldat' : T('habile') ? 'forgeron' : T('solitaire') || T('reveur') ? 'pecheur' : T('pieux') || T('sage') ? 'pretre' : T('curieux') ? 'chasseur' : 'batisseur'; if (h.metier !== g && !(g === 'forgeron' && !G.bats.has(v.forge)) && !(g === 'pretre' && !G.bats.has(v.temple))) p(`Deviens ${metierNom(h, g)}.`, 4.5); if (h.metier === 'soldat') p('Dépose les armes.', 5); if (T('curieux') || h.humeur < 42) p('Quitte ce village. Va voir ailleurs.', 3); if (v.chef !== h.id && (T('ambitieux') || T('sage'))) p('Tu devrais mener ce village.', 6); if (T('ambitieux') || T('curieux')) p('Fonde un village.', 3); if (c && h.enfants.length < 2) p('Faites un enfant.', 3); }
    if (T('peureux')) p(`Tu es plus ${G_(h, 'courageux', 'courageuse')} que tu ne crois.`, 5); if (T('grincheux')) p('Essaie d\'être plus joyeux.'.replace('joyeux', G_(h, 'joyeux', 'joyeuse')), 4); if (T('travailleur')) p('Prends le temps de vivre.', 3); if (T('paresseux')) p('Travaille un peu plus.', 3); if (T('bagarreur')) p('Promets-moi de ne plus te battre.', 5);
    const pt = petitsDe(h).find(u => !estBebe(u)); if (pt) { p(`Veille sur ${pt.prenom}.`, 4); if (METIERS[h.metier] && !['aucun', 'nomade'].includes(h.metier)) p(`Apprends ton métier à ${pt.prenom}.`, 4); }
    if (ami) p(`Dis à ${ami.prenom} que je veille sur ${G_(ami, 'lui', 'elle')}.`, 4); if (v && v.membres.size > 6 && adulte) { p('Dis à tout le monde de remplir le grenier.', v.res.nourriture < v.membres.size * 1.5 ? 7 : 1.5); p('Raconte une histoire aux enfants.', 2.5); }
    if (r && !r.etat) p('Réalise ton rêve.', 6); if (v && v.savoirs && adulte) { const q = v.recherche && SAV[v.recherche.id]; if (q && (T('habile') || T('curieux') || h.metier === 'forgeron' || v.chef === h.id)) p(`Invente ${Savoirs.nomMin(q, v.race)}.`, 4); if (v.chef === h.id) p('Fortifie le village.', 4); }
    const roy = royDe(h); if (roy && roy.guerres.length && roy.souverain === h.id) p('Arrête la guerre.', 10);
    p('Quel est ton rêve ?', 5); p('Raconte-moi un souvenir.', 4); p('Dis-moi un secret.', 3); p('De quoi as-tu peur ?', 2); if (a.voix && !e.nom) p('Tu sais qui je suis ?', 3); if (a.voix > 1) { p('Tu te souviens de ce que je t\'ai dit ?', 4); p('Tu me fais confiance ?', 3); } p('Fais-moi rire.', 2); p('Danse !', 2); if (viv(ami)) p(`Parle-moi ${de_(ami.prenom)}.`, 2); p('Je t\'aime.', 1.5);
    const l = [];
    while (l.length < 5 && S.length) { const x = choisirPondere(S); l.push(x); S.splice(S.findIndex(s => s[0] === x), 1); }
    return l;
  }
  const metierNom = (h, m) => METIERS[m][h.sexe === 'f' ? 1 : 0].toLowerCase();
  return { entendre, suggestions, repondre, enJe, norm, causes };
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
