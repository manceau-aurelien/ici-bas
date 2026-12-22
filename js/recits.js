'use strict';
// ===== Ici-Bas · les récits : pensées, contes de veillée, vœux, éloges, prières, récit d'une vie =====

const Recits = (() => {
  const { varie, passe, mortDe, petitsDe } = Paroles;
  const G_ = (u, m, f) => u.sexe === 'f' ? f : m;
  const Il = u => u.sexe === 'f' ? 'Elle' : 'Il', lui = u => u.sexe === 'f' ? 'elle' : 'lui';
  const E = accordE;
  const maj = premiereMaj, min = s => s ? s[0].toLowerCase() + s.slice(1) : s;

  // ---------- ce qui lui passe par la tête, là, maintenant ----------
  function pensee(h) {
    Ame.de(h);
    const S = [], p = (w, ...l) => { for (const x of l) if (x) S.push([x, w / Math.sqrt(l.length)]); };
    const t = h.tache ? h.tache.type : '', v = villageDe(h), a = h.ame, enfant = estEnfant(h), s = indexSaison(), hj = heureJour();
    if (estBebe(h)) return choisir(['…', 'Chaud.', 'Lait ?', 'La grande chose qui sent bon est là.', 'Ça bouge. J\'aime quand ça bouge.', 'Bruit !', 'Ma main. C\'est MA main ?', 'Lumière.']);
    const conj = G.habs.get(h.conjoint), petits = petitsDe(h).filter(u => !estBebe(u)), ami = Ame.meilleurAmi(h), pire = Ame.pireEnnemi(h), mort = mortDe(h);
    // le sommeil
    if ((h.dedans && t === 'dormir' && (hj > 0.92 || hj < h.reveil)) || h.anim === 'dort') {
      const r = a.reve;
      p(5, `(rêve) ${enfant ? 'Je suis en train ' + de_(a.reveE.replace(/^ne plus jamais dormir$/, 'courir. Je ne dormirai plus jamais')) + '.' : r && !r.etat ? { sommet: 'Je monte. L\'air devient bleu. Je monte encore.', bout: 'La mer s\'ouvre comme une porte.', famille: 'Une table si longue que je ne vois pas le bout.', amour: 'Quelqu\'un me tient la main. Je ne vois pas son visage.', chef: 'Ils se taisent tous. Je n\'ai rien à dire.', ami: 'On marche à deux. On ne dit rien. C\'est bien.', maison: 'Une maison avec cent fenêtres. Et quelqu\'un à chacune.', legende: 'On crie mon nom. J\'ai oublié mon épée.', musique: 'Je joue. Les arbres battent la mesure.', animal: 'Un loup pose sa tête sur mes genoux.', ciel: 'Le ciel se penche. Il va parler. Il…', petits: 'Une toute petite main dans la mienne.', foret: 'Des arbres, partout. Ils connaissent mon nom.', etoiles: 'Mille huit cent douze. Mille huit cent treize…', paix: 'Tout le monde a posé son épée. On ne sait plus à qui elles sont.', inventer: 'Ça tourne tout seul. Je ne sais pas ce que c\'est, mais ça tourne.', venger: `${r.nom || 'Quelqu\'un'} me dit de laisser tomber.` }[r.type] : 'Je vole. Personne ne s\'étonne.'}`);
      p(2, '(rêve) Une poule immense me demande l\'heure.', '(rêve) Je suis au village, mais ce n\'est pas le village.', '(rêve) Je cours et la terre recule.');
      if (mort) p(4, `(rêve) ${mort.prenom} est là. On dirait que c'est normal.`);
      if (a.crainte > 40) p(4, '(cauchemar) Le ciel s\'ouvre et une main descend.');
      if (h.faim > 0.6) p(4, '(rêve) Du pain. Des murs en pain.');
      return choisirPondere(S);
    }
    // l'urgence
    if (t === 'fuir') return choisir(['COURIR.', 'Ne pas se retourner. Ne pas se retourner.', 'Pas moi, pas moi, pas moi.', 'Mes jambes savent où aller. Pas moi.']);
    if (t === 'combattre' || t === 'bagarre') return choisir(['Maintenant ou jamais.', 'Je n\'ai pas peur. Je n\'ai PAS peur.', 'Les bras. Regarder les bras.', 'Il tremble aussi.']);
    if (t === 'nager') return choisir(['Froid ! FROID !', 'La rive. Juste la rive.', 'Je n\'aurais jamais dû.']);
    if (t === 'eteindre') return choisir(['De l\'eau. Vite, de l\'eau.', 'Pas les maisons. Pas les maisons.']);
    if (h.tenu) return choisir(['JE VOLE !', 'Je vois ma maison d\'ici !', 'Pose-moi. Pose-moi. Doucement.', 'Personne ne me croira.']);
    if (t === 'ecouteCiel') return choisir(['C\'est à moi que ça parle ?', 'Je ne rêve pas. Je ne rêve pas.', 'Dire quelque chose d\'intelligent. Vite.']);
    if (h.captif) p(16, `${h.captif.orig.nomVil || 'Chez moi'}. Je dis le nom tout bas, pour ne pas l'oublier.`, 'Un pas. Deux pas. Le garde regarde ailleurs.', 'Ils ont mis moins de temps à m\'attacher que moi à lacer mes chaussures.', h.captif.bon > 1 ? 'Il y en a qui sont gentils, ici. C\'est plus compliqué que prévu.' : 'Personne ne m\'a demandé mon nom.', CULTURES[(G.vils.get(h.captif.vil) || h).race].sort === 'arene' ? 'Dans l\'arène, on sort par deux portes. Je connais la bonne.' : null);
    else for (const id of [h.conjoint, h.pere, h.mere, ...h.enfants]) { const u = G.habs.get(id); if (u && u.captif) { p(9, `Est-ce que ${u.prenom} mange à sa faim, là-bas ?`, `J'ai encore mis le bol ${de_(u.prenom)}.`); break; } }
    if (Peuples.PENSEES[h.race] && !enfant) p(1.8, ...Peuples.PENSEES[h.race]);
    if (v && v.joug) p(3, 'On travaille pour des gens qui ne savent pas dire le nom du village.', 'Un jour, ce drapeau aura froid, tout seul par terre.');
    if (h.faim > 0.8) p(9, 'J\'ai si faim que je mangerais mes chaussures.', 'Manger. Après, je réfléchirai.', 'Mon ventre parle plus fort que moi.');
    if (h.infecte) { const f = 1 - h.infecte.t / h.infecte.d; p(16, ...(f < 0.38 ? ['Ce n\'est qu\'une morsure. Une petite.', 'Ça ne saigne presque plus. C\'est bon signe. C\'est forcément bon signe.', 'Personne n\'a vu. Je crois.'] : f < 0.75 ? [h.infecte.etat === 'cache' ? 'Tirer sur la manche. Sourire. Ne pas trembler.' : 'Ils me regardent comme si j\'étais déjà parti' + E(h) + '.', 'J\'ai froid jusque dans les dents.', 'Et si j\'étais celui qui guérit ?'] : ['J\'ai faim. Mais pas de pain.', 'Leurs voix sont loin. Leur odeur est tout près.', 'Je m\'appelle ' + h.prenom + '. Je m\'appelle ' + h.prenom + '. Je m\'appelle…'])); }
    else if (h.malade > 0) p(9, 'Tout tourne.', 'Et si je ne guérissais pas ?', 'Il ne faut pas que les petits voient que je tremble.', 'J\'ai froid et j\'ai chaud. Il faudrait choisir.');
    // le cœur
    if (h.deuil > 0) { const m = G.morts.get(a.dernierDeuil) || mort; if (m) p(9, `${m.prenom}. ${m.prenom}. ${m.prenom}.`, `J'allais le raconter à ${m.prenom}. Et puis je me suis rappelé.`, 'Les gens parlent. Je vois leurs bouches bouger.', `Je n'ai pas dit au revoir à ${m.prenom}.`); }
    else if (mort) p(1.6, `${mort.prenom} aurait aimé ce matin.`, `Je fais ce geste comme ${mort.prenom}. Je viens de m'en rendre compte.`);
    if (h.amour && h.amour.v > 0.25) { const u = G.habs.get(h.amour.id); if (u) p(6, `${u.prenom} m'a souri. Ou alors ${ilElle(u)} avait le soleil dans les yeux.`, `Qu'est-ce que je vais dire à ${u.prenom} ? Pas « il fait beau ». Surtout pas « il fait beau ».`, `${u.prenom}. Même son nom est joli.`); }
    if (conj) p(1.6, `${conj.prenom} m'attend.`, `Je vais rapporter quelque chose à ${conj.prenom}. Une pierre ? Une fleur ? Les deux.`, conj.dedans ? null : `Où est ${conj.prenom} ?`);
    if (petits.length && !enfant) { const e = choisir(petits); p(2, `${e.prenom} grandit trop vite.`, `Pourvu ${qu_(e.prenom)} n'ait pas mon caractère.`, `J'entends rire. C'est ${e.prenom}. Je reconnaîtrais ce rire partout.`); }
    if (ami) p(1.6, `Il faut que je raconte ça à ${ami.prenom}.`, `Heureusement qu'il y a ${ami.prenom}.`);
    if (pire) { const l = a.liens[pire.id]; p(2, l && l.raison ? `${maj(l.raison)}. Non mais vraiment. ${maj(l.raison)} !` : `Si je croise ${pire.prenom}, je ne dis pas bonjour.`, `J'aurais dû répondre à ${pire.prenom}. Maintenant, j'ai la phrase parfaite.`); }
    // le rêve
    const r = a.reve;
    if (r && !r.etat) p(2.4, `Un jour, je vais ${Ame.texteReve(h, 'il')}.`, `Et si je n'arrivais jamais à ${Ame.texteReve(h, 'il')} ?`, r.her ? `Je le ferai pour ${r.her}.` : null);
    if (r && r.etat) p(1.5, 'Je l\'ai fait. Quand j\'y pense, je souris bêtement.');
    // un souvenir
    const m = a.souvenirs.length && choisir(a.souvenirs);
    if (m) p(1.8, m.d ? `Je repense à ce jour-là. ${m.txt} ${m.d}` : `Je repense à ce jour-là. ${m.txt}`);
    // toi
    const nom = nomDuCiel(h);
    if (a.voix > 0) p(2.5, `${maj(nom)} est là. Je le sens dans ma nuque.`, 'Est-ce que ça m\'entend, quand je pense ?', 'Il faudra que je lui dise. La prochaine fois.');
    else if (a.foi > 55) p(1.6, `J'espère que ${nom} me voit faire.`, `Merci ${nomDuCiel(h, 'a')}, pour aujourd'hui.`);
    if (a.crainte > 35) p(3, 'Ne pas lever les yeux.', `Qu'est-ce qu'on a fait ${nomDuCiel(h, 'a')} ?`);
    // les circonstances
    if (G.meteo.pluie > 0.4) p(2.4, s === 3 ? 'La neige ne fait pas de bruit. On dirait qu\'elle s\'excuse.' : 'Une goutte dans le cou. Toujours dans le cou.', s === 3 ? 'J\'ai de la neige dans les bottes.' : 'J\'aime l\'odeur, juste après.');
    if (v && v.fete > 0) p(5, 'Je danse mal. Tant pis.', 'Qu\'on ne me dise jamais que cette nuit n\'a pas existé.');
    if (h.metier === 'soldat' && h.eq && h.eq.arme && h.eq.arme.nom) p(2, `« ${h.eq.arme.nom} » me tire le bras. On dirait qu'elle veut y aller.`, `« ${h.eq.arme.nom} » a eu d'autres mains avant la mienne. Peut-être.`);
    if (v && v.savoirs && v.recherche && (h.traits.includes('curieux') || h.traits.includes('habile'))) p(2, `Il doit y avoir un moyen, pour ${Savoirs.nomMin(v.recherche.id, v.race)}. Il y a toujours un moyen.`, 'Et si on le mettait à l\'envers ? Non. Si ! Non.');
    if (v && v.menaceLoin) p(4, 'On les entend, la nuit. Ils ne parlent pas. Ils soufflent.', 'Compter les siens. Fermer la porte. Recompter.', Combat.rang(h) >= 3 ? 'Qu\'ils viennent. Je connais leur pas.' : Combat.rang(h) < 1 ? 'Si un mort arrive, je fais quoi ? Je cours. Voilà. Je cours.' : null);
    if (Arenes.prestige(h) >= 26) p(2.6, 'Ils connaissent mon nom. Même les petits. Surtout les petits.', 'Le sable, ça ne ment pas.', `${h.gloire.v} fois j'ai levé les bras. La fois d'après fait toujours peur.`);
    if (h.visite) p(9, h.visite.etat === 'retour' ? 'Marcher. Rentrer. Raconter.' : 'Leur meilleur contre moi. J\'ai mal dormi. C\'est bon signe.', 'Ne pas avoir l\'air fatigué en arrivant.');
    if (Combat.rang(h) >= 3) p(2, 'Le pied gauche en avant. Toujours. Même pour cueillir des pommes.', 'Je dors d\'un œil. L\'autre se souvient.');
    if (h.traits.includes('grincheux')) p(1.8, 'Trop de bruit.', 'Tout le monde est de bonne humeur. C\'est suspect.', 'C\'était mieux hier. Et hier, c\'était déjà nul.');
    if (h.traits.includes('gourmand')) p(1.4, 'Il reste de la tarte ? Il reste sûrement de la tarte.');
    if (h.traits.includes('reveur')) p(1.4, 'Ce nuage ressemble à quelqu\'un que je ne connais pas encore.', 'Et si on était le rêve d\'une poule ?');
    if (h.traits.includes('peureux')) p(1.4, 'C\'était quoi, ce bruit ?', 'Si je marche au milieu du groupe, il mangera les autres d\'abord.');
    if (h.traits.includes('ambitieux')) p(1.2, 'Un jour, ils m\'écouteront.');
    if (h.traits.includes('sage')) p(1.2, 'Il n\'y a rien à comprendre. C\'est ça qu\'il faut comprendre.');
    if (h.traits.includes('solitaire')) p(1.4, 'Enfin seul' + E(h) + '. Presque.', 'S\'il vous plaît, que personne ne vienne me parler.');
    if (h.traits.includes('paresseux')) p(1.4, 'Et si je m\'asseyais ? Juste une minute.');
    p(1.2, { poules: 'La blanche me fait la tête.', cailloux: 'Oh. Un rond.', etoiles: 'Vivement la nuit. J\'en étais à mille douze.', ombres: 'À gauche, l\'ombre. À droite, l\'ombre. Sauter.', arbres: 'Bonjour Gaston. Bonjour Huguette.', rire: 'Ne pas rire. Ne pas rire. Ne pas…', flute: 'Il y a un air qui me tourne dans la tête.', tambour: 'Tac. Tac-tac. Tac.', chante: 'La la la… Non, plus haut.', danse: 'Personne ne regarde ? Un petit pas de côté.', lune: 'Elle est encore là. Elle fait semblant de rien.', sieste: 'Mes paupières ont leur propre avis.', soupe: 'Ça manquera de sel. Je le sais déjà.', lapins: 'Il y en a un. Il me fixe.', proverbes: '« Qui pense beaucoup… » Non. « Beaucoup pense qui… » Presque.', fleur: 'Il me faut une nouvelle fleur.', exagere: 'C\'est la plus belle journée de l\'histoire du monde.', retard: 'J\'ai le temps. J\'ai tout le temps.', echarpe: 'Mon écharpe me tient chaud. Et compagnie.', betes: 'Il avait l\'air triste, ce mouton.', seul: 'Tu as fermé la porte ? Oui. Tu es sûr' + E(h) + ' ? Non.', excuse: 'Pardon, le chêne. Pardon, le petit.' }[a.manie]);
    if (enfant) p(3, 'Je m\'ennuie. Non ! J\'ai une idée.', 'Les grands ne voient jamais rien.', 'Si je cours assez vite, je décolle.', `Et si je devenais ${a.reveE.startsWith('devenir ') ? a.reveE.slice(8) : 'quelqu\'un d\'autre'} ?`, 'J\'ai trouvé un bâton. C\'est le meilleur bâton du monde.');
    if (estVieux(h)) p(2.5, 'Le temps passe plus vite depuis qu\'il m\'en reste moins.', 'Je connais chaque pierre de ce chemin.', 'Mes mains ont vieilli sans me prévenir.', 'Tiens. Un printemps de plus.');
    // le travail
    const T = {
      couper: ['Encore un. Pardon, l\'arbre.', 'Un bon feu, ce soir.'], champ: ['Pousse. Allez, pousse.', 'Le blé me chatouille les bras.'], pecher: ['Mords. Mords. Mooords.', 'La mer respire. Moi aussi.'],
      miner: ['Il fait noir. J\'aime bien.', 'Toc, toc. Qui est là ? De la pierre.'], construire: ['Celle-là, elle tiendra cent ans.', 'Droit. Presque droit.'], forger: ['Rouge. Orange. Là. Maintenant.'],
      chasser: ['Pas un bruit.', 'Il est beau. C\'est dommage.'], chercherNourriture: ['Une pour le panier, une pour moi.', 'Les plus mûres sont toujours trop hautes.'], prier: ['Je ne sais pas si on m\'écoute. Je parle quand même.'],
      garde: ['Qui va là ? Personne. Bien.', 'La nuit, le village respire.'], patrouiller: ['Rien à signaler. C\'est louche.'], danser: ['Un, deux, trois… Aïe.'], contempler: ['Le soleil ne fait pas d\'histoires. Il se couche.', 'Rien. Enfin.'],
      repos: ['Encore un instant.', 'On est bien, là.'], assaut: ['Marcher. Ne pas penser. Marcher.', 'Et si celui d\'en face avait des enfants ?'], migrer: ['Là-bas, ce sera chez nous.'], suivre: ['On arrive bientôt ?'],
      reveSommet: ['Encore un pas. Encore un. Le ciel est tout près.'], reveBout: ['Je n\'ai jamais été aussi loin de chez moi.'], etoiles: [`${1000 + (h.id * 7) % 800}… ${1001 + (h.id * 7) % 800}… Zut.`], musique: ['Le doigt là. Souffler doucement.'],
      veillee: ['J\'ai déjà entendu cette histoire. J\'espère qu\'elle finira pareil.'], noce: ['Je ne pleure pas. C\'est la fumée.'], adieu: ['Il faudrait dire quelque chose. Mais quoi ?'], pleurer: ['Tu me manques.'], explorer: ['Personne n\'est jamais venu ici. Peut-être.'],
      apprivoiser: ['Doucement. Je ne te veux pas de mal.'], muraille: ['Une pierre. Une autre pierre. Un mur, c\'est de l\'obstination.', 'Dedans. Dehors. Je suis de quel côté, moi ?', 'Il faudra que ça tienne.'],
      briser: ['Encore un coup. Encore un.', 'Derrière cette porte, quelqu\'un a peur. Comme moi.'], pousser: ['Pousse. Pousse. Ne pense pas à ce que c\'est.', 'Ça grince. Ils vont nous entendre.'], recuperer: ['Pourvu que ce soit à ma taille.'], invention: ['Je n\'ai rien compris. J\'applaudis.', 'Et si ça explose ?'], neige: ['Vise la tête !'], bonhomme: ['Il lui faut un nez.']
      , allerVoir: ['Qu\'est-ce que je vais dire, déjà ? Ah oui.', 'Ne pas oublier un mot. Pas un seul.'], veiller: ['Je ne fais rien. Je suis là. C\'est déjà quelque chose.'], soignerQui: ['Pas toi. S\'il te plaît, pas toi.'], enseigner: ['Il faudrait que mes mains sachent parler.'], voyageVers: ['Ne pas se retourner. Bon. Une fois.'], seForger: ['Encore. Encore une fois.'], voirLieu: ['Et si c\'était vrai ?'], assemblee: ['Pourvu que ça ne dure pas.', 'Tout le monde est là ? Tout le monde est là.']
    }[t];
    if (T) p(5, ...T);
    for (const [w, txt] of Esprit.pensees(h)) p(w, txt); // ses soucis, ses résolutions, ce qu'on lui a dit
    p(0.6, 'Qu\'est-ce que je voulais faire, déjà ?', hj < 0.4 ? 'Une journée toute neuve.' : 'La journée file.', 'Et si on nous regardait ?', ['Ça sent le vert.', 'Quelle chaleur.', 'Les feuilles font un bruit de papier.', 'Vivement le feu.'][s]);
    return choisirPondere(S);
  }

  // ---------- les prières ----------
  function texte_priere(h, type, o = {}) {
    const nom = maj(nomDuCiel(h)), c = o.cible, cp = c ? c.prenom : '';
    const poli = h.race === 'orque' ? 'Toi, là-haut.' : h.race === 'nain' ? 'Ô Forgeron.' : h.ame.voix ? 'C\'est encore moi.' : `${nom}…`;
    return `${poli} ` + varie('pri' + type + (type === 'guerison' && c === h), {
      guerison: c && c !== h ? [`Prends ma force, mais laisse ${cp} guérir.`, `Je ferai ce que tu veux. Sauve ${cp}.`, `${cp} n'a rien fait de mal. S'il te plaît.`] : ['J\'ai mal. Aide-moi.', 'Je ne veux pas mourir cette année.', 'Encore un printemps. Un seul.'],
      liberte: c && c !== h ? [`Rends-nous ${cp}. Il reste du pain.`, `${cp} est là-bas, les mains liées. Toi, tu peux.`, `Fais que ${cp} revoie la maison.`] : ['Mes mains sont liées. Pas les tiennes.', 'Je veux juste revoir ma porte.', 'Si tu ouvres cette cage, je ne demanderai plus rien. Enfin, presque plus.'],
      pluie: ['La terre a soif. Et nous aussi.', 'Un peu d\'eau. Juste un nuage.', 'Les blés se couchent. Fais pleuvoir.'],
      nourriture: ['Les petits ont faim.', 'Le grenier est vide. Je ne sais plus quoi leur dire.', 'Du pain. Même dur.'],
      amour: ['Je n\'en peux plus de manger seul' + E(h) + '.', 'Fais que quelqu\'un me regarde.', 'Il doit bien y avoir une personne pour moi.'],
      enfant: ['On a préparé un petit lit.', 'La maison est trop silencieuse.', 'Un enfant. Même bruyant. Surtout bruyant.'],
      paix: ['Fais qu\'ils rentrent tous.', 'Arrête cette guerre. Toi, tu peux.', 'Je ne veux plus entendre le cor.'],
      feu: ['Le feu ! Éteins le feu !', 'Pas ma maison ! De l\'eau !'],
      mort: [`Dis à ${cp} que j'ai gardé sa place.`, `Est-ce que ${cp} va bien, là-bas ?`, `Rends-moi ${cp}. Juste un soir.`],
      signe: ['Bonsoir. C\'est moi. Enfin, tu dois savoir.', 'Tu dors ?', 'Je ne veux rien. Juste savoir s\'il y a quelqu\'un.', 'Si tu existes, fais tomber une feuille. N\'importe laquelle.', 'Si tu es là, fais-moi un signe.', 'Es-tu là ?', 'Je te parle depuis des années. Réponds, une fois.', 'Même un petit signe. Un nuage. N\'importe quoi.'],
      merci: ['Le pain était bon, aujourd\'hui. Merci.', 'Merci pour les petits. Et pour le silence, quand ils dorment.', 'Merci. C\'est tout.', 'Aujourd\'hui, je ne demande rien.', 'Je voulais juste te dire que c\'était une belle journée.']
    }[type]);
  }

  // ---------- les vœux ----------
  function voeux(a, b) {
    const v = u => {
      const l = [`${b === u ? a.prenom : b.prenom}, je te promets de rester. Même quand tu râles.`, 'Je partagerai mon pain, mon toit et mes mauvais jours.', 'Je n\'ai pas grand-chose. C\'est à toi.', 'Où tu iras, je me perdrai avec toi.', 'Je te promets de rire à tes blagues. Une sur deux.'];
      if (aTrait(u, 'paresseux')) l.push('Je me lèverai pour toi. Parfois.');
      if (aTrait(u, 'gourmand')) l.push('Je te laisserai la dernière part.');
      if (aTrait(u, 'peureux')) l.push('Avec toi, j\'ai peur de moins de choses.');
      if (aTrait(u, 'bagarreur')) l.push('Celui qui te touche, je le mords.');
      if (aTrait(u, 'grincheux')) l.push('Tu es la seule personne que je supporte.');
      if (aTrait(u, 'bavard')) l.push('Pour une fois, je n\'ai pas de mots. Attends… Si.');
      if (u.race === 'orque') l.push('Ma tente. Ta tente. Pareil.');
      if (u.race === 'nain') l.push('Je le jure sur l\'enclume.');
      if (u.race === 'sylvain') l.push('Tant qu\'il y aura des feuilles.');
      if (u.veuf) l.push('Je croyais que mon cœur avait fermé boutique.');
      return choisir(l.length > 5 && chance(0.65) ? l.slice(5) : l.slice(0, 5));
    };
    return [v(a), v(b)];
  }

  // ---------- l'éloge, tiré de la vraie vie du défunt ----------
  function eloge(m, orateur) {
    const a = Math.floor((m.deces - m.naissance) / AN), t = m.ame, l = [];
    l.push(choisir([`${m.prenom} a vécu ${ans(a)}.`, `On est venus dire au revoir à ${m.prenom}.`, `Voilà ${m.prenom} ${m.nom}.`]));
    if (a < RACES[m.race].adulte) { l.push(t && t.reveE ? `${Il(m)} voulait ${t.reveE}.` : `${Il(m)} n'a pas eu le temps.`); l.push(choisir(['Là où tu vas, essaie.', 'Cours, maintenant. Personne ne te dira d\'arrêter.', 'Dors bien, petit' + E(m) + '.'])); return l; }
    if (t) l.push(`${Il(m)} ${passe(MANIES[t.manie].il)}.`);
    const faits = (m.bio || []).map(b => b.texte).filter(x => /terrassé|fondé|légende|trône|réconcilié|sommet|bout du monde|apprivoisé/.test(x));
    if (faits.length && chance(0.7)) l.push(`${Il(m)} ${min(choisir(faits)).replace(/^est devenu(e?)/, 'était devenu$1')}`);
    else if (t && t.faits && t.faits.length) l.push(`${Il(m)} voulait ${REVES[t.faits[0]].il.replace('{cible}', 'les siens')}. ${Il(m)} l'a fait.`);
    else if (t && t.reve && !t.reve.etat) l.push(`${Il(m)} ${Ame.texteReve(m, 'regret', t.reve)}.`);
    else if (m.enfants.length > 2) l.push(`${Il(m)} laisse ${m.enfants.length} enfants, et du bruit pour longtemps.`);
    const fin = { humain: ['Que la terre te soit douce.', 'On te garde une place près du feu.'], sylvain: ['Redeviens feuille.', 'Tes racines sont ici.'], nain: ['Retourne à la pierre. Elle t\'attendait.', 'L\'enclume se tait pour toi.'], orque: ['Bon combat. Repose.', 'Mords la mort pour nous.'] }[m.race];
    l.push(choisir(fin));
    return l;
  }

  // ---------- les contes de veillée ----------
  const LEGENDES = {
    humain: [
      ['Au début, il n\'y avait que la mer. Elle s\'ennuyait.', 'Alors elle a poussé une île vers le haut.', 'L\'île a éternué. C\'était nous.', 'Et depuis, chaque vague vient voir si on va bien.'],
      ['Un roi voulait compter ses jours. Il les mettait dans un sac.', 'Un matin, le sac était trop lourd pour marcher.', 'Il l\'a ouvert. Tout s\'est envolé.', 'On dit qu\'il a dansé jusqu\'au soir.'],
      ['Il y avait une meunière qui moulait les nuages.', 'La farine tombait sur les champs. On appelait ça la neige.', 'Un jour elle est partie en laissant la porte ouverte.', 'Depuis, il neige quand le vent pousse la porte.']],
    sylvain: [
      ['Le premier arbre avait peur du noir.', 'Il a demandé à la lune de rester.', 'Elle a dit : une nuit sur deux.', 'Depuis, il compte. Un cercle par an.'],
      ['Une graine est tombée dans l\'oreille d\'un géant endormi.', 'Quand il s\'est réveillé, il entendait les oiseaux.', 'Il n\'a plus jamais bougé, pour ne pas les déranger.', 'C\'est la colline, là-bas.'],
      ['Le vent est amoureux de la rivière.', 'Il court après elle depuis le premier jour.', 'Elle ne se retourne jamais.', 'Mais elle ralentit, parfois. Écoutez.']],
    nain: [
      ['Le Grand Forgeron a fait la montagne d\'un seul coup de marteau.', 'Et il s\'est tapé sur le pouce.', 'Le cri qu\'il a poussé, c\'est le tonnerre.', 'Le mot qu\'il a dit après, on ne le répète pas aux enfants.'],
      ['Tout au fond de la mine, il y a une porte.', 'Mon grand-père a frappé trois coups.', 'On lui a répondu trois coups.', 'Il est remonté. Il n\'a plus jamais eu soif de sa vie.'],
      ['Un caillou voulait voir la mer.', 'Il a roulé pendant mille ans.', 'En arrivant, il était grain de sable.', 'Et il a dit : « Ça valait le coup. »']],
    orque: [
      ['Le premier orque a mordu le soleil.', 'Trop chaud. Il l\'a recraché.', 'Un morceau est resté coincé entre ses dents.', 'C\'est pour ça qu\'on sourit.'],
      ['Un orque a défié la mer. Il l\'a frappée toute la nuit.', 'Au matin, la mer avait reculé.', 'Il a dit : « J\'ai gagné. » Et il s\'est assis.', 'La mer est revenue lui chatouiller les pieds.'],
      ['Il y avait un loup que personne ne pouvait attraper.', 'Une petite orque lui a gratté l\'oreille.', 'Le loup est resté.', 'Elle est devenue cheffe. Le loup aussi.']]
  };
  function conte(h, v) {
    const S = [];
    // la vraie histoire du monde
    const evts = G.chronique.filter(e => e.imp >= 1 && annee() - e.an >= 2 && ['guerre', 'catastrophe', 'fondation', 'divin', 'exploit', 'paix'].includes(e.type) && !/Le monde est né|apparaît/.test(e.texte)
      && (e.x === undefined || !v || dist2(e.x, e.y, v.x, v.y) < 900)).slice(-40);
    if (evts.length) {
      const e = choisir(evts), n = annee() - e.an, ageAlors = e.an - (Math.floor(h.naissance / AN) + 1);
      const temoin = ageAlors >= 2;
      S.push([{ titre: `${h.prenom} raconte l'an ${e.an}`, l: [
        n > 25 ? `C'était en l'an ${e.an}. Vos parents n'étaient pas nés.` : `C'était en l'an ${e.an}. Écoutez bien.`, e.texte,
        temoin ? (ageAlors < 14 ? `J'avais ${ans(ageAlors)}. J'ai tout vu, caché${E(h)} derrière un tonneau.` : `J'y étais. J'avais ${ans(ageAlors)} et tous mes cheveux.`) : 'C\'est mon père qui me l\'a raconté. Et il tremblait encore.',
        choisir(['Et on est là ce soir. Voilà toute l\'histoire.', 'Quand le vent souffle comme ça, j\'y repense.', 'Ne l\'oubliez pas. C\'est à vous, maintenant.'])] }, 5]);
    }
    const leg = G.vie.nouvelles.filter(n => h.ame.sait[n.id] !== undefined && annee() - n.an >= 1);
    if (leg.length) { const n = choisir(leg); S.push([{ titre: `${h.prenom} raconte une histoire qui a grandi en route`, l: ['Vous connaissez la vraie histoire ? Non, la VRAIE.', n.v[2], 'Non, attendez. Mieux que ça.', n.v[3]], nouvelle: n }, 4]); }
    const mort = [...v ? v.membres : []].length && [...G.morts.values()].slice(-60).filter(m => m.vilNom === (v && v.nom) && m.ame && m.ame.faits && (m.ame.faits.length || m.titre));
    if (mort && mort.length) { const m = choisir(mort); S.push([{ titre: `${h.prenom} fait revivre ${m.prenom}`, l: [`Vous n'avez pas connu ${m.prenom} ${m.nom}. Dommage.`, `${Il(m)} ${passe(MANIES[m.ame.manie].il)}. Tout le temps.`, m.ame.faits.length ? `On riait ${de_(lui(m))}. Et puis un jour, ${m.sexe === 'f' ? 'elle' : 'il'} a réussi : ${REVES[m.ame.faits[0]].il.replace('{cible}', 'les siens')}.` : `On l'appelait « ${m.titre} ».`, 'Tant qu\'on en parle, c\'est encore un peu là.'] }, 4]); }
    S.push([{ titre: `${h.prenom} raconte une légende des ${RACES[h.race].nom.toLowerCase()}`, l: varie('leg' + h.race, LEGENDES[h.race]) }, S.length ? 3 : 1]);
    return choisirPondere(S);
  }
  const reactions = () => varie('reac', ['[/emerveille]Ooooh…', '[/peur]Et après ?', '[rire]Tu inventes !', '[/surprise]C\'est vrai ?', '[/emerveille]Encore !', '[applaudit]Bravo !', '…', '[/peur]Je ne vais pas dormir.', '[/joie]Celle-là, je l\'adore.']);

  // ---------- parler à quelqu'un qui n'est plus là : on lui donne des nouvelles ----------
  function auMort(h, m) {
    const S = [], p = (x, w) => { if (x) S.push([x, w]); };
    const depuis = G.temps - m.deces, petit = h.enfants.map(id => G.habs.get(id)).filter(u => u && u.naissance > m.deces).pop();
    if (petit) { p(`Tu aurais aimé ${petit.prenom}. ${Il(petit)} ${petit.nomDe === m.id ? 'porte ton nom.' : 'a ton rire.'}`, 9); }
    if (h.ame.reve && h.ame.reve.etat && h.ame.reve.fin * AN > m.deces) p(`J'ai réussi, tu sais. ${maj(Ame.texteReve(h, 'il'))}. J'ai pensé à toi.`, 9);
    if (h.conjoint && m.id !== h.conjoint) { const c = G.habs.get(h.conjoint); if (c && (h.pere === m.id || h.mere === m.id)) p(`${c.prenom} s'occupe bien de moi. Tu peux dormir.`, 5); }
    if (h.veuf === m.id) { p('J\'ai encore mis deux assiettes.', 6); p('Le lit est trop grand.', 5); p('Je t\'en veux un peu, d\'être parti' + E(m) + ' avant moi.', 4); }
    if (m.pere === h.id || m.mere === h.id) { p('C\'est moi qui devais être là-dessous. Pas toi.', 7); p('Je te raconte ta journée. Celle que tu aurais eue.', 6); }
    if (m.ame && m.ame.ennemiNom && m.ame.ennemiNom.startsWith(h.prenom)) p('Tu m\'énervais. Tu me manques.', 12);
    if (depuis < JOUR * 3) { p('Je ne m\'y fais pas.', 4); p('Reviens.', 3); } else { p('Je viens moins souvent. Je pense à toi pareil.', 4); p('Ton visage s\'efface un peu. Pas ta voix.', 4); }
    p(['Les arbres sont en fleurs. Tu verrais ça.', 'Il fait chaud. Tu te serais plaint' + E(m) + '.', 'Les feuilles tombent sur toi. Je les ai enlevées.', 'Il neige. Tu n\'as pas froid ?'][indexSaison()], 5);
    p('Rien de neuf. Je voulais juste passer.', 3);
    return choisirPondere(S);
  }

  // ---------- ce qui se raconte : quatre versions, de la vérité à la légende ----------
  function rumeur(type, h, u, x) {
    const p = h ? h.prenom : '', q = u ? u.prenom : '', e = h ? E(h) : '', Dp = h ? de_(p) : '';
    const V = {
      bete: () => { const b = ESPECES_ANI[x.esp], n = b.nom.toLowerCase(); return [`${p} a apprivoisé un ${n}.`, `Le ${n} ${Dp} comprend tout ce qu'on dit.`, `Le ${n} ${Dp} parle. Peu, mais bien.`, `Le ${n} ${Dp} a été roi dans un autre pays. Il n'aime pas qu'on en parle.`]; },
      ours: () => [`${p} a terrassé un ours !`, `${p} a terrassé un ours à mains nues.`, `${p} a terrassé trois ours, dont un assis.`, `L'ours s'est excusé. ${p} lui a pardonné, et ils s'écrivent.`],
      sommet: () => [`${p} est monté${e} tout en haut de la montagne.`, `De là-haut, ${p} a vu la mer des deux côtés.`, `${p} a touché un nuage. C'est mouillé.`, `${p} a posé son chapeau sur la lune. Il y est encore.`],
      bout: () => [`${p} a marché jusqu'au bout du monde.`, 'Au bout du monde, il y a une porte.', `${p} a frappé. Quelqu'un a dit d'entrer.`, `Le bout du monde a demandé son chemin à ${p}.`],
      bagarre: () => [`${p} et ${q} se sont battus.`, `${p} y a laissé deux dents.`, `${q} a perdu une oreille. On la cherche encore.`, `Quand ${p} a frappé ${q}, un arbre est tombé, et l'arbre a demandé pardon.`],
      noces: () => [`${p} et ${q} se sont mariés.`, `Au mariage ${Dp}, on a dansé trois jours.`, `Au mariage ${Dp}, le pain était plus haut que la maison.`, `La lune est venue au mariage ${Dp}. Elle a repris de la soupe.`],
      loup: () => [`Un loup a emporté ${p}.`, 'Le loup avait les yeux rouges.', `Le loup portait le manteau ${Dp}.`, 'Le loup frappe aux portes, le soir, et demande poliment du sel.'],
      arene: () => x.tue ? [`${p} a tué ${q} dans l'arène ${de_(x.lieu)}.`, `${q} riait encore en tombant.`, `Le sable ${de_(x.lieu)} refuse de sécher à cet endroit.`, `La nuit, à ${x.lieu}, on entend ${q} demander la revanche.`] : [`${p} a battu ${q} dans l'arène ${de_(x.lieu)} !`, `${p} a battu ${q} d'une seule main.`, `${p} a battu ${q} les yeux fermés, en mangeant une pomme.`, `Quand ${p} a frappé, le soleil s'est assis dans les gradins pour regarder la fin.`],
      zombie: () => [h && G.morts.has(h.id) ? `Les morts ont pris ${p}.` : 'Des morts marchent. Je les ai vus.', 'Ils ne dorment pas. Ils attendent qu\'on dorme.', 'Ils connaissent nos prénoms. Ils les disent à l\'envers.', 'Le chef des morts est poli. Il frappe trois coups, et il demande s\'il dérange.'],
      mordu: () => [`${p} a été mordu${e}.`, `${p} a déjà les yeux qui changent.`, `La nuit, ${p} parle avec ceux d'en dessous.`, `${p} a mordu en retour. C'est le mort qui est tombé malade.`],
      idee: () => [`${p} a trouvé ${x.nom}.`, `${p} a trouvé ${x.nom} en dormant.`, `C'est une poule qui a soufflé l'idée à ${p}.`, `${p} a trouvé ${x.nom}, mais ne sait plus où ${ilElle(h)} l'a ${/^(la|les) /.test(x.nom) ? 'mise' : 'mis'}.`],
      guerre: () => [`C'est la guerre contre ${leR(x)}.`, 'Ils sont mille, en face.', 'Ils sont dix mille, et ils mangent des clous.', 'Leur chef est grand comme trois maisons. Il dort debout, dans la mer.']
    }[type]();
    return V;
  }
  function courir(type, h, u, x, poids = 2) { // la nouvelle part de là où ça s'est passé
    const o = h && h.x !== undefined ? h : x || {}; Ame.nouvelle(type, rumeur(type, h, u, x), { qui: [h, u].filter(Boolean).map(z => z.id), poids, x: o.x, y: o.y, r: 7 });
  }

  // ---------- le soir, à la maison (vu dans les maisons ouvertes) ----------
  function soir(gens, nuit) {
    const enf = gens.filter(estEnfant), ad = gens.filter(estAdulte), hj = heureJour();
    const e = enf.length ? choisir(enf) : null, p = ad.length ? choisir(ad) : null, c = p && gens.find(u => u.id === p.conjoint);
    const S = [], a = (x, y, w, l) => { if (x && y && x !== y) S.push([{ ids: [x.id, y.id], l: Paroles.repliques(l) }, w]); };
    const mam = e && p ? (e.mere === p.id ? 'Maman' : e.pere === p.id ? 'Papa' : p.prenom) : '';
    if (nuit) {
      if (e && p) a(e, p, 6, choisir([[`${mam} ?`, '[//murmure]Mmh ?', '[//murmure]Tu dors ?', '[//murmure]Oui.'], ['[//murmure]Il y a un monstre sous le lit.', '[//murmure]Il est gentil ?', '[//murmure]…Je lui demande.'], ['[//murmure]J\'ai soif.', '[//murmure]Tu as déjà eu soif.', '[//murmure]J\'ai encore soif.'], ['[//murmure]Raconte-moi quand j\'étais petit' + E(e) + '.', '[//murmure]C\'était ce matin. Dors.']]));
      if (p && c) a(p, c, 5, choisir([['[//murmure]Tu dors ?', '[//murmure]Non. Et toi ?', '[//murmure]Non plus.', '[//murmure]On ne dort pas ensemble, alors.'], ['[//murmure]Tes pieds sont gelés.', '[//murmure]C\'est pour ça que je t\'ai épousé' + (c ? E(c) : '') + '.'], ['[//murmure]Tu as fermé la porte ?', '[//murmure]Il n\'y a rien à voler.', '[//murmure]Il y a toi.'], ['[//murmure]À quoi tu penses ?', '[//murmure]À demain.', '[//murmure]Laisse-le venir tout seul.']]));
      return S.length ? choisirPondere(S) : null;
    }
    if (e && p) a(e, p, 8, choisir([
      ['C\'est quoi, dans la soupe ?', 'Des légumes.', '[/surprise]Il y en a un qui me regarde.'], ['Encore une histoire !', 'J\'en ai raconté trois.', '[/joie]Alors encore trois.'], [`${mam}, on est riches ?`, `On est ${['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept'][Math.min(7, gens.length)]} autour d'une soupe.`, '[/joie]Donc oui.'],
      ['Je veux pas dormir.', 'Personne ne t\'a demandé de vouloir.', '[/colere]Hmpf.'], ['J\'ai perdu ma chaussure.', 'Où ça ?', '[/honte]Dans le puits.'], ['Demain, je serai grand' + E(e) + ' ?', 'Un tout petit peu.', '[/fierte]Je le sens déjà.'], ['Finis ton bol.', 'Il est fini.', 'Il est sous la table, ton bol.', '[/honte]…Avec ce qu\'il y a dedans.']]));
    if (p && c) a(p, c, 6, choisir([
      ['[/amour]On est bien, là.', '[oui/amour]Ne bougeons plus jamais.'], ['Raconte ta journée.', h_metier(p), 'Tu as oublié la suite.', '[rire/joie]Non. C\'était tout.'], ['Il manque du sel.', '[/colere]Il manque un cuisinier.', '[rire/joie]Il manque surtout du sel.'], ['Tu as pensé au bois ?', '[/honte]J\'y ai pensé très fort.', 'Et il est où ?', '[/honte]Dans la forêt.'],
      ['Écoute.', 'Quoi ?', '…', '+[/joie]Rien. Aucun bruit. C\'est beau.'], ['Les voisins se sont encore disputés.', 'Pour quoi ?', '[rire]Pour savoir pourquoi ils se disputent.'], ['Tu crois qu\'on nous regarde ?', '[ciel]Qui veux-tu que ça intéresse ?', '[coucou/joie]Bonsoir quand même.']]));
    const autres = gens.filter(u => u !== p && u !== c && u !== e);
    if (p && autres.length) a(p, choisir(autres), 3, choisir([['Il reste de la soupe ?', 'Il reste la marmite.'], ['Pousse-toi, j\'ai froid.', 'C\'est ma place.', 'C\'est NOTRE feu.'], ['À quoi tu joues ?', 'À ne rien dire.', 'Tu as perdu.']]));
    if (enf.length > 1) a(enf[0], enf[1], 3, ['Donne ta part.', '[bras]Non.', 'Je le dirai à maman.', '[/colere]C\'est elle qui me l\'a donnée.']);
    return S.length ? choisirPondere(S) : null;
  }
  const h_metier = h => ({ bucheron: 'J\'ai coupé un arbre. Il est tombé.', fermier: 'J\'ai regardé le blé. Il m\'a regardé.', pecheur: 'J\'ai attendu. Le poisson aussi.', chasseur: 'J\'ai couru. Le lapin courait mieux.', mineur: 'Il faisait noir. J\'ai tapé dedans.', batisseur: 'J\'ai posé une pierre sur une autre.', forgeron: 'J\'ai tapé. C\'était chaud.', pretre: 'J\'ai parlé au ciel. Longuement.', soldat: 'J\'ai gardé quelque chose. Quoi, on ne me l\'a pas dit.', cueilleur: 'J\'ai cueilli. J\'ai goûté. J\'ai regretté.' }[h.metier] || 'Je me suis levé' + E(h) + '. Et voilà, c\'est le soir.');

  // ---------- le récit d'une vie ----------
  const ACQUIS = { sommet: 'a vu le monde depuis le plus haut sommet', bout: 'a marché jusqu\'au bout du monde', famille: 'a fondé une grande famille', amour: 'a connu le grand amour', chef: 'a mené les siens',
    ami: 'a eu un véritable ami', maison: 'a bâti une maison de ses mains', legende: 'est devenu{e} une légende', musique: 'a joué devant tout le village', animal: 'a apprivoisé une bête sauvage', ciel: 'a reçu une réponse du ciel',
    petits: 'a tenu un petit-enfant dans ses bras', foret: 'a planté une petite forêt', etoiles: 'a fini de compter les étoiles', inventer: 'a inventé une chose que personne n\'avait vue', paix: 'a vu la fin de la guerre', venger: 'a vengé les siens' };
  const acquis = (m, type) => ACQUIS[type].replace('{e}', E(m));
  function epitaphe(m) {
    const t = m.ame;
    if (!t) return '';
    if (Math.floor((m.deces - m.naissance) / AN) < RACES[m.race].adulte) return `${Il(m)} voulait ${t.reveE}.`;
    if (t.faits && t.faits.length) return `${Il(m)} ${acquis(m, t.faits[t.faits.length - 1])}.`;
    return `${Il(m)} ${passe(MANIES[t.manie].il)}.`;
  }
  function vie(m) {
    const a = Math.floor((m.deces - m.naissance) / AN), t = m.ame, l = [];
    const met = (METIERS[m.metier] || METIERS.aucun)[m.sexe === 'f' ? 1 : 0].toLowerCase();
    l.push(`${m.prenom} a vécu ${ans(a)}${m.vilNom ? ' à ' + m.vilNom : ''}${m.metier && !['aucun', 'nomade'].includes(m.metier) && a >= RACES[m.race].adulte ? ', et c\'était ' + (m.sexe === 'f' ? 'une ' : 'un ') + met : ''}.`);
    if (t) {
      l.push(`${Il(m)} ${passe(MANIES[t.manie].il)}.`);
      if (a < RACES[m.race].adulte) l.push(`Plus tard, ${ilElle(m)} voulait ${t.reveE}.`);
      else if (t.faits && t.faits.length) l.push(`${Il(m)} ${acquis(m, t.faits[0])}, comme ${ilElle(m)} en rêvait.`);
      else if (t.reve) l.push(`${Il(m)} ${Ame.texteReve(m, 'regret', t.reve)}.`);
      if (t.amiNom) l.push(`${Il(m)} ne jurait que par ${t.amiNom}.`);
      if (t.ennemiNom) l.push(`${Il(m)} est ${G_(m, 'parti', 'partie')} sans s'être réconcilié${E(m)} avec ${t.ennemiNom}.`);
      if (t.voix) l.push(`Tu lui avais parlé${t.voix > 1 ? ' ' + t.voix + ' fois' : ''}.`);
    }
    if (m.enfants.length) { const viv = m.enfants.filter(id => G.habs.has(id)).length; l.push(viv ? `${viv > 1 ? viv + ' de ses enfants vivent' : 'Un de ses enfants vit'} encore.` : 'Ses enfants l\'ont rejoint' + E(m) + '.'); }
    return l.join(' ');
  }

  return { pensee, acquis, auMort, soir, rumeur, courir, texte_priere, voeux, eloge, conte, reactions, epitaphe, vie };
})();
