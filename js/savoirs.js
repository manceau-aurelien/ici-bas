'use strict';
// ===== Ici-Bas · les savoirs : ce que chaque village invente, apprend, vole ou oublie de chercher ; et l'équipement de chacun =====
// Personne ne commande la recherche : un village cherche selon ce qu'il vit (sa voie), et c'est toujours quelqu'un qui trouve.

const AGES = [
  { nom: 'Âge du bois', ic: '🪵', coul: '#a87a48' }, { nom: 'Âge de la pierre', ic: '🪨', coul: '#9a948a' }, { nom: 'Âge du fer', ic: '⚒️', coul: '#b87a5a' },
  { nom: 'Âge de l\'acier', ic: '⚔️', coul: '#8fa6c4' }, { nom: 'Âge de la poudre', ic: '💥', coul: '#d8703a' }, { nom: 'Âge des machines', ic: '⚙️', coul: '#d6b040' }
];
const VOIES = {
  bouclier: { nom: 'la Voie du bouclier', ic: '🛡️', b: 'def', txt: 'on se protège' },
  lame: { nom: 'la Voie de la lame', ic: '⚔️', b: 'att', txt: 'on se prépare à attaquer' },
  foyer: { nom: 'la Voie du foyer', ic: '🔥', b: 'vie', txt: 'on veut mieux vivre' }
};
// b : branche (def, att, vie) ; pre : ce qu'il faut savoir avant ; cle : ouvre un nouvel âge ; besoin : bâtiment nécessaire
// n : nom chez un autre peuple ; d : ce que dit l'inventeur en montrant ; r : ce que répond quelqu'un
const SAVOIRS = [
  { id: 'taille', nom: 'La pierre taillée', ic: '🪨', b: 'vie', age: 1, cle: true, pre: [], effet: 'De meilleurs outils pour tous.', d: 'Une pierre. Une autre pierre. Et là : ça coupe.', r: 'Tu saignes.' },
  { id: 'palissade', nom: 'La palissade', n: { sylvain: 'La haie d\'épines', orque: 'Le mur de pieux' }, ic: '🪵', b: 'def', age: 1, pre: ['taille'], effet: 'Une enceinte autour du village, avec des portes.', d: 'Si on plante les troncs côte à côte, le loup reste dehors.', r: 'Et nous, on est dedans ?' },
  { id: 'lances', nom: 'La lance', n: { sylvain: 'L\'arc courbé' }, ic: '🔱', b: 'att', age: 1, pre: ['taille'], effet: 'Les soldats ont une vraie arme.', d: 'Le bout pointu va vers les autres.', r: 'Note-le quelque part.' },
  { id: 'tannage', nom: 'Le cuir tanné', ic: '🧥', b: 'def', age: 1, pre: ['taille'], effet: 'Des gilets de cuir contre les coups.', d: 'Frappe-moi. Plus fort. Tu vois ?', r: 'Tu pleures.' },
  { id: 'araire', nom: 'L\'araire', ic: '🌾', b: 'vie', age: 1, pre: ['taille'], effet: 'Les récoltes sont plus belles.', d: 'Le sol s\'ouvre tout seul ! Enfin, si on pousse.', r: 'On pousse beaucoup.' },
  { id: 'four', nom: 'Le four à pain', ic: '🍞', b: 'vie', age: 1, pre: ['taille'], effet: 'On mange mieux avec autant de grain.', d: 'J\'ai oublié la pâte près du feu. Goûtez.', r: 'Oublie-la tous les jours.' },

  { id: 'fonte', nom: 'La fonte du fer', ic: '⚒️', b: 'att', age: 2, cle: true, pre: ['taille'], besoin: 'forge', effet: 'Des armes et des outils de fer.', d: 'La pierre rouge pleure du métal !', r: 'Et ça brûle ?' },
  { id: 'tours', nom: 'La tour de guet', ic: '🗼', b: 'def', age: 2, pre: ['palissade'], effet: 'On voit venir l\'ennemi et on tire de haut.', d: 'De là-haut, on voit qui arrive. Et qui ne travaille pas.', r: 'Je n\'aime pas ta tour.' },
  { id: 'cottes', nom: 'La cotte de mailles', n: { sylvain: 'La tunique d\'écorce', orque: 'La veste de plaques' }, ic: '⛓️', b: 'def', age: 2, pre: ['fonte', 'tannage'], effet: 'Les lames glissent sur les soldats.', d: 'Quatre mille anneaux. J\'ai compté. J\'ai pleuré.', r: 'Il en manque un.' },
  { id: 'roues', nom: 'La roue et la route', ic: '🛞', b: 'vie', age: 2, pre: ['taille'], effet: 'Des chemins pavés, où l\'on marche plus vite.', d: 'C\'est rond. Ça roule. Je ne sais pas quoi dire de plus.', r: 'C\'est bien, rond.' },
  { id: 'moulin', nom: 'Le moulin', ic: '🌬️', b: 'vie', age: 2, pre: ['araire'], effet: 'Un moulin à vent : plus de farine, moins de bras.', d: 'Le vent travaille pour nous. Gratuitement.', r: 'Ne lui dis pas.' },
  { id: 'belier', nom: 'Le bélier', ic: '🐏', b: 'att', age: 2, pre: ['lances', 'roues'], effet: 'De quoi enfoncer une porte.', d: 'Un tronc, des roues, et l\'envie d\'entrer.', r: 'On pourrait frapper à la porte.' },
  { id: 'tactique', nom: 'L\'ordre de bataille', n: { orque: 'Les tambours de guerre' }, ic: '🥁', b: 'att', age: 2, pre: ['lances'], effet: 'Les soldats se battent ensemble.', d: 'Quand je crie « gauche », on va à gauche.', r: 'Ta gauche ou la mienne ?' },

  { id: 'jeux', nom: 'Les jeux de l\'arène', n: { sylvain: 'Les joutes de la clairière', orque: 'La fosse de combat' }, ic: '🏟️', b: 'att', age: 2, pre: ['fonte'], effet: 'Une arène : les meilleurs s\'y affrontent, et l\'on vient de loin.', d: 'Et si on se battait… pour regarder ?', r: 'Je prends la place du milieu.' },

  { id: 'acier', nom: 'L\'acier', ic: '🗡️', b: 'att', age: 3, cle: true, pre: ['fonte'], besoin: 'forge', effet: 'Des lames qui ne plient plus.', d: 'J\'ai plié la lame cent fois. Elle est fâchée, maintenant.', r: 'Moi aussi, à sa place.' },
  { id: 'remparts', nom: 'Les remparts', n: { sylvain: 'La muraille vivante', nain: 'Les murs cyclopéens', orque: 'Le mur de crocs' }, ic: '🧱', b: 'def', age: 3, pre: ['palissade', 'taille'], effet: 'La pierre remplace le bois autour du village.', d: 'Un mur, ça ne sert à rien. Jusqu\'au jour où.', r: 'Où quoi ?' },
  { id: 'arbalete', nom: 'L\'arbalète', n: { sylvain: 'L\'arc long', orque: 'Le lance-pieux' }, ic: '🏹', b: 'att', age: 3, pre: ['fonte', 'lances'], effet: 'Des soldats qui tirent de loin.', d: 'Même Eudes peut viser juste.', r: 'Je suis là, tu sais.' },
  { id: 'plates', nom: 'L\'armure de plates', n: { sylvain: 'La cuirasse de bois-fer' }, ic: '🛡️', b: 'def', age: 3, pre: ['acier', 'cottes'], effet: 'Des soldats presque invulnérables. Et bruyants.', d: 'On ne peut plus me blesser !', r: 'Et pour se gratter ?' },
  { id: 'catapulte', nom: 'La catapulte', ic: '🪃', b: 'att', age: 3, pre: ['belier'], effet: 'Une machine qui abat les murs de loin.', d: 'On met une pierre là. Elle part là-bas.', r: 'Là-bas, c\'est chez ma sœur.' },
  { id: 'baliste', nom: 'La baliste', ic: '🎯', b: 'def', age: 3, pre: ['tours', 'fonte'], effet: 'Des tours qui percent les machines de guerre.', d: 'C\'est un arc. Pour quelqu\'un de très en colère.', r: 'Donc pour toi.' },
  { id: 'ecole', nom: 'L\'école', ic: '📚', b: 'vie', age: 3, pre: ['four', 'roues'], effet: 'Les enfants apprennent, et le village invente plus vite.', d: 'Si on leur raconte tout, ils n\'auront pas à recommencer.', r: 'Ils recommenceront. Mais mieux.' },
  { id: 'medecine', nom: 'La médecine', ic: '⚕️', b: 'vie', age: 3, pre: ['four'], effet: 'On guérit deux fois plus vite.', d: 'Il faut laver la plaie. Ne me demandez pas pourquoi.', r: 'On ne fait plus de vers de terre, alors ?' },

  { id: 'poudre', nom: 'La poudre', n: { sylvain: 'La spore de feu' }, ic: '💥', b: 'att', age: 4, cle: true, pre: ['acier'], besoin: 'forge', effet: 'Un nouveau bruit dans le monde.', d: 'Reculez. Plus loin. …Encore.', r: 'Où sont tes sourcils ?' },
  { id: 'mousquet', nom: 'Le mousquet', n: { sylvain: 'Le tube à graines', nain: 'La canne-tonnerre' }, ic: '🔫', b: 'att', age: 4, pre: ['poudre', 'arbalete'], effet: 'Une arme qui traverse les armures.', d: 'On vise, on ferme les yeux, on s\'excuse.', r: 'Dans cet ordre ?' },
  { id: 'canon', nom: 'Le canon', ic: '💣', b: 'att', age: 4, pre: ['poudre', 'catapulte'], effet: 'Aucun mur ne tient longtemps devant lui.', d: 'Bouchez-vous les oreilles. Et la cheminée. Et les poules.', r: 'Quoi ?' },
  { id: 'bastion', nom: 'Les bastions', n: { sylvain: 'La forêt-rempart', orque: 'La citadelle de fer' }, ic: '🏰', b: 'def', age: 4, pre: ['remparts', 'poudre'], effet: 'Des murs épais et des tours à canon.', d: 'Plus épais. Encore plus épais. Là, on ne m\'entend plus.', r: 'C\'est reposant.' },
  { id: 'imprimerie', nom: 'L\'imprimerie', ic: '📰', b: 'vie', age: 4, pre: ['ecole'], effet: 'Les idées voyagent d\'un village à l\'autre.', d: 'Une phrase, cent fois. Sans se tromper.', r: 'Même si elle est fausse ?' },
  { id: 'lanternes', nom: 'Les lanternes', n: { sylvain: 'Les lampes à lucioles' }, ic: '🏮', b: 'vie', age: 4, pre: ['roues', 'four'], effet: 'Les rues brillent la nuit.', d: 'La nuit n\'est plus obligatoire.', r: 'J\'aimais bien, moi.' },

  { id: 'vapeur', nom: 'La vapeur', n: { sylvain: 'La sève sous pression' }, ic: '⚙️', b: 'vie', age: 5, cle: true, pre: ['acier', 'poudre'], besoin: 'forge', effet: 'Un atelier où les machines aident les bras.', d: 'C\'est une marmite. Mais elle a des projets.', r: 'Elle siffle. C\'est normal ?' },
  { id: 'fusil', nom: 'Le fusil rayé', n: { sylvain: 'La sarbacane de tempête', nain: 'La grande canne-tonnerre' }, ic: '🎖️', b: 'att', age: 5, pre: ['mousquet', 'vapeur'], effet: 'On tire plus loin, et plus juste.', d: 'Maintenant, elle va où on la regarde.', r: 'Alors regarde ailleurs.' },
  { id: 'ballon', nom: 'Le ballon', ic: '🎈', b: 'def', age: 5, pre: ['vapeur', 'lanternes'], effet: 'Un guetteur dans le ciel : on voit venir tout le monde.', d: 'Je monte. Si je croise quelqu\'un là-haut, je lui dis quoi ?', r: 'Bonjour. On dit toujours bonjour.' }
];
const SAV = Object.fromEntries(SAVOIRS.map(s => [s.id, s]));

const Savoirs = (() => {
  const E = accordE;
  const nom = (s, race) => (typeof s === 'string' ? SAV[s] : s).n && (typeof s === 'string' ? SAV[s] : s).n[race] || (typeof s === 'string' ? SAV[s] : s).nom;
  // « La lance » → « la lance », « L'acier » → « l'acier » : pour l'écrire au milieu d'une phrase
  const nomMin = (s, race) => { const n = nom(s, race); return n[0].toLowerCase() + n.slice(1); };
  const deNom = (s, race) => { const n = nomMin(s, race); return n.startsWith('le ') ? 'du ' + n.slice(3) : n.startsWith('les ') ? 'des ' + n.slice(4) : 'de ' + n; };
  const aNom = (s, race) => { const n = nomMin(s, race); return n.startsWith('le ') ? 'au ' + n.slice(3) : n.startsWith('les ') ? 'aux ' + n.slice(4) : 'à ' + n; };
  const sait = (v, id) => !!(v && v.savoirs && v.savoirs[id]);
  const age = v => { let a = 0; if (v && v.savoirs) for (const s of SAVOIRS) if (s.cle && v.savoirs[s.id]) a = Math.max(a, s.age); return a; };
  const RANGS = { arme: ['lances', 'fonte', 'acier', 'mousquet', 'fusil'], armure: ['tannage', 'cottes', 'plates'], outil: ['taille', 'fonte', 'acier'], mur: ['palissade', 'remparts', 'bastion'] };
  function rang(v, genre) { const l = RANGS[genre]; for (let k = l.length - 1; k >= 0; k--) if (sait(v, l[k])) return k + 1; return 0; }

  // un village tout neuf ne sait rien ; un village d'avant cette version sait ce que son âge laisse supposer ; des colons emportent ce qu'ils savent
  function initier(v, mere) {
    if (v.savoirs) return;
    v.savoirs = {}; v.recherche = null; v.voie = ''; v.frise = v.frise || []; v.album = v.album || []; v.attaques = v.attaques || 0;
    if (mere && mere.savoirs) { for (const id in mere.savoirs) v.savoirs[id] = { an: annee(), de: mere.nom }; }
    else {
      const vecu = (G.temps - v.fondation) / AN;
      let n = Math.min(16, Math.floor(vecu / 2.6));
      for (let k = 0; k < 40 && n > 0; k++) { const c = possibles(v).filter(s => !s.besoin || G.bats.has(v[s.besoin])); if (!c.length) break; const s = c.find(x => x.cle) && chance(0.4) ? c.find(x => x.cle) : choisir(c); v.savoirs[s.id] = { an: 0 }; n--; }
    }
  }
  function possibles(v) {
    const a = age(v), n = SAVOIRS.filter(s => s.age === a && v.savoirs[s.id]).length;
    return SAVOIRS.filter(s => !v.savoirs[s.id] && s.age <= a + 1 && (s.age <= a || s.cle) && (!s.cle || a === 0 || n >= 3) && s.pre.every(p => v.savoirs[p]));
  }

  // --- la voie d'un village : son histoire décide de ce qu'il cherche ---
  function choisirVoie(v, membres) {
    const r = G.roys.get(v.roy), chef = G.habs.get(v.chef), T = t => chef && aTrait(chef, t);
    const S = { bouclier: [1, ''], lame: [1, ''], foyer: [1.6, ''] };
    const plus = (k, n, pourquoi) => { S[k][0] += n; if (!S[k][2] || n > S[k][2]) { S[k][2] = n; S[k][1] = pourquoi; } };
    if (v.attaques > 0.2) { // le souvenir d'une attaque : on se cache derrière un mur, ou on veut rendre les coups
      if (T('bagarreur') || T('courageux') || (v.race === 'orque' && !T('peureux'))) plus('lame', Math.min(3, v.attaques * 1.5), 'on veut rendre les coups');
      else plus('bouclier', Math.min(3.2, v.attaques * 1.5), 'on se souvient du jour où l\'ennemi est venu');
      v.attaques *= 0.955;
    }
    if (r) {
      for (const id in r.relations) { const o = G.roys.get(+id); if (o && r.relations[id] < -35) plus('bouclier', 0.8, `on se méfie ${duR(o)}`); }
      if (r.guerres.length) { plus('lame', 1.2, 'la guerre est là'); plus('bouclier', 1.2, 'la guerre est là'); }
      if (r.souverain === v.chef && T('ambitieux')) plus('lame', 1.4, `${chef.prenom} rêve de conquêtes`);
    }
    if (v.race === 'orque') plus('lame', 1.7, 'chez les orques, on aiguise d\'abord');
    if (v.race === 'nain') plus('bouclier', 1.3, 'chez les nains, on aime les murs épais');
    if (v.race === 'sylvain') plus('foyer', 0.9, 'chez les sylvains, on préfère la paix');
    if (T('bagarreur') || T('courageux')) plus('lame', 1.3, `${chef.prenom} a du sang chaud`);
    if (T('peureux') || T('sage')) plus('bouclier', 1.2, `${chef.prenom} préfère prévoir`);
    if (T('pacifique') || T('genereux') || T('gourmand')) plus('foyer', 1.5, `${chef.prenom} veut que chacun mange à sa faim`);
    if (v.res.nourriture < membres.length) plus('foyer', 1.8, 'les greniers sont vides');
    if (v.victoires) plus('lame', Math.min(2.5, v.victoires), 'on a pris goût à la victoire');
    if (v.pousse && v.pousse.t > G.temps) plus(v.pousse.voie, 3.5, `${maj(v.pousse.de || 'le ciel')} l'a demandé`);
    if (v.voie) S[v.voie][0] += 0.9; // on ne change pas d'avis tous les matins
    const k = Object.keys(S).sort((a, b) => S[b][0] - S[a][0])[0];
    if (k !== v.voie) {
      const avant = v.voie; v.voie = k; v.voiePourquoi = S[k][1] || VOIES[k].txt; v.voieAn = annee();
      if (membres.length >= 6) { noter(`${v.nom} ${avant ? 'change et prend' : 'choisit'} ${VOIES[k].nom} : ${v.voiePourquoi}.`, { type: 'savoir', x: v.x, y: v.y }); friser(v, VOIES[k].ic, `${maj(VOIES[k].nom)} : ${v.voiePourquoi}.`); }
    } else if (S[k][1]) v.voiePourquoi = S[k][1];
  }
  const maj = premiereMaj;
  function friser(v, ic, txt, imp) { v.frise = v.frise || []; v.frise.push({ an: annee(), ic, txt, imp: imp || 0 }); if (v.frise.length > 60) v.frise.splice(v.frise.findIndex(f => !f.imp), 1); }

  // --- chercher, une fois par seconde et par village ---
  function majVillage(v, membres, adultes) {
    if (!v.savoirs) initier(v);
    if (!v.voie || (G.pas + v.id * 7) % 600 < 20) choisirVoie(v, membres);
    if (!v.recherche || v.savoirs[v.recherche.id]) {
      const c = possibles(v); if (!c.length) return;
      const w = c.map(s => [s, (s.b === VOIES[v.voie].b ? 5 : 1) * (s.cle ? 2.6 : 1) * urgence(v, s) * (s.besoin && !(G.bats.has(v[s.besoin]) && G.bats.get(v[s.besoin]).prog >= 1) ? 0.02 : 1) * (s.age < age(v) ? 0.8 : 1)]);
      v.recherche = { id: choisirPondere(w).id, pts: 0 };
    }
    const s = SAV[v.recherche.id];
    if (s.besoin && !(G.bats.has(v[s.besoin]) && G.bats.get(v[s.besoin]).prog >= 1)) { if (chance(0.02)) v.recherche = null; return; }
    let p = 0.1;
    for (const h of adultes) p += aTrait(h, 'habile') || aTrait(h, 'curieux') ? 0.045 : aTrait(h, 'sage') ? 0.03 : 0.011;
    p += membres.some(h => h.metier === 'forgeron') ? 0.12 : 0;
    if (G.bats.has(v.temple)) p += 0.05;
    if (v.res.nourriture < membres.length * 0.6) p *= 0.5;
    if (sait(v, 'ecole') && G.bats.has(v.ecole)) p *= 1.45;
    if (sait(v, 'imprimerie')) p *= 1.15;
    p *= { humain: 1.08, sylvain: s.b === 'vie' ? 1.1 : 0.85, nain: ['fonte', 'acier', 'poudre', 'vapeur', 'remparts', 'canon', 'plates'].includes(s.id) ? 1.35 : 0.95, orque: s.b === 'att' ? 1.2 : 0.85 }[v.race];
    v.recherche.pts += p;
    if (v.recherche.pts >= cout(v, s)) trouver(v, s, membres);
  }
  // la nécessité : un mur en face, une attaque passée ou un grenier vide changent les priorités
  function urgence(v, s) {
    const r = G.roys.get(v.roy), c = r && r.guerres.length && G.vils.get(r.cibleGuerre);
    if (['belier', 'catapulte', 'canon'].includes(s.id)) return c && c.enceinte ? 6 : v.voie === 'lame' ? 1.6 : 0.6;
    if (['palissade', 'remparts', 'tours', 'baliste', 'bastion'].includes(s.id)) return v.menaceLoin ? 3.5 : v.attaques > 0.4 ? 2 : 1;
    if (s.id === 'medecine' && v.menaceLoin) return 3;
    if (s.id === 'jeux') return { orque: 6, humain: 5, nain: 4.5, sylvain: 2 }[v.race];
    if (['araire', 'four', 'moulin'].includes(s.id)) return v.res.nourriture < v.membres.size ? 3 : 1;
    return 1;
  }
  const COUTS = [0, 48, 100, 175, 255, 340];
  function cout(v, s) { // une idée qui existe déjà à côté se comprend plus vite
    let f = 1;
    for (const w of G.vils.values()) {
      if (w === v || !sait(w, s.id)) continue;
      if (w.roy === v.roy) { f = Math.min(f, 0.35); continue; }
      const a = G.roys.get(v.roy), b = G.roys.get(w.roy), d = dist2(v.x, v.y, w.x, w.y);
      if (d < 55 * 55) f = Math.min(f, a && b && enGuerre(a, b) ? 0.85 : a && b && a.alliances.includes(b.id) ? 0.5 : sait(w, 'imprimerie') ? 0.55 : 0.72);
    }
    return COUTS[s.age] * f * (s.cle ? 1.25 : 1);
  }

  // --- trouvé ! ---
  function trouver(v, s, membres) {
    v.recherche = null;
    // appris d'un village des siens, ou inventé ici ?
    const source = [...G.vils.values()].find(w => w !== v && w.roy === v.roy && sait(w, s.id));
    const ageAvant = age(v);
    const n = nomMin(s, v.race);
    if (source && !(v.genie && G.habs.has(v.genie))) {
      v.savoirs[s.id] = { an: annee(), de: source.nom };
      friser(v, s.ic, `${nom(s, v.race)}, une idée venue de ${source.nom}.`);
    } else {
      const h = inventeur(v, s, membres);
      const premier = ![...G.vils.values()].some(w => w !== v && sait(w, s.id));
      v.savoirs[s.id] = { an: annee(), par: h ? nomComplet(h) : '', id: h ? h.id : 0, premier };
      v.genie = 0;
      friser(v, s.ic, `${nom(s, v.race)}${h ? `, l'idée ${de_(nomComplet(h))}` : ''}.`, s.cle ? 1 : 0);
      if (h && (premier || s.cle || G.favoris.has(h.id))) noter(`${nomComplet(h)}, à ${v.nom}, ${premier ? 'invente' : 'trouve à son tour'} ${n}${premier ? ' : personne au monde n\'y avait pensé' : ''}.`, { type: 'savoir', x: v.x, y: v.y, qui: [h.id], imp: premier || s.cle ? 1 : 0 });
      if (h) celebrer(v, s, h, premier);
    }
    const a = age(v);
    if (a > ageAvant) {
      const t = `${v.nom} entre dans ${nomAge(a)}${source ? ` grâce à ${source.nom}` : ''}.`;
      friser(v, AGES[a].ic, t, 1);
      noter(t, { type: 'savoir', x: v.x, y: v.y, imp: 1 });
      Effets.photo(v, AGES[a].nom);
    }
  }
  const nomAge = a => 'l\'' + AGES[a].nom[0].toLowerCase() + AGES[a].nom.slice(1);
  function inventeur(v, s, membres) {
    const g = G.habs.get(v.genie); if (g && g.vil === v.id) return g;
    const l = membres.filter(h => estAdulte(h)).map(h => [h, 1 + (aTrait(h, 'habile') ? 6 : 0) + (aTrait(h, 'curieux') ? 5 : 0) + (aTrait(h, 'reveur') ? 2 : 0) + (aTrait(h, 'sage') ? 2 : 0)
      + (h.metier === 'forgeron' && s.b === 'att' ? 8 : 0) + (h.metier === 'batisseur' && s.b === 'def' ? 7 : 0) + (h.metier === 'fermier' && s.b === 'vie' ? 3 : 0) + (h.ame && h.ame.reve && h.ame.reve.type === 'inventer' && !h.ame.reve.etat ? 14 : 0)]);
    return l.length ? choisirPondere(l) : null;
  }
  function celebrer(v, s, h, premier) {
    const n = nomMin(s, v.race);
    ajouterBio(h, `${premier ? 'A inventé' : 'A trouvé'} ${n}.`);
    Ame.souvenir(h, 'idee', `J'ai trouvé ${n}. Pendant une seconde, j'étais la seule personne au monde à le savoir.`, 9);
    Ame.accomplir(h, 'inventer', { je: `J'ai trouvé ${n}. Ça existe, maintenant. À cause de moi.` });
    if (premier && !h.titre && s.age >= 2) h.titre = genre(h, 'l\'Ingénieux', 'l\'Ingénieuse');
    Recits.courir('idee', h, null, { nom: n, x: v.x, y: v.y }, premier ? 3 : 1.6);
    v.dernierSavoir = { id: s.id, t: G.temps, par: h.id };
    Scenes.prevoir('idees', { v: v.id, id: h.id, s: s.id });
  }
  // ce qu'un vainqueur prend au vaincu, et l'inverse
  function butin(vaincu, vainqueurRoy) {
    if (!vaincu.savoirs) return;
    const siens = [...G.vils.values()].filter(w => w.roy === vainqueurRoy.id && w !== vaincu && w.savoirs);
    let vole = null;
    for (const w of siens) for (const s of possibles(w)) if (sait(vaincu, s.id) && (!vole || s.age > vole.age)) vole = s;
    if (vole) { for (const w of siens) if (possibles(w).includes(vole)) { w.savoirs[vole.id] = { an: annee(), pris: vaincu.nom }; friser(w, vole.ic, `${nom(vole, w.race)}, un secret pris à ${vaincu.nom}.`); } noter(`Les vainqueurs emportent le secret ${deNom(vole, vaincu.race)} ${de_(vaincu.nom)}.`, { type: 'savoir', x: vaincu.x, y: vaincu.y }); }
    for (const w of siens) for (const id in w.savoirs) if (!vaincu.savoirs[id] && SAV[id].age <= age(vaincu) + 1 && SAV[id].pre.every(p => vaincu.savoirs[p])) vaincu.savoirs[id] = { an: annee(), de: w.nom };
  }
  // une idée soufflée par toi ; renvoie ce qui s'est passé
  function inspirer(h, id) {
    const v = villageDe(h); if (!v) return null;
    if (!v.savoirs) initier(v);
    const c = possibles(v);
    const s = id ? SAV[id] : v.recherche && c.find(x => x.id === v.recherche.id) || c[0];
    if (!s) return null;
    if (v.savoirs[s.id]) return { deja: s };
    if (!c.includes(s)) return { trop: s, manque: s.pre.find(p => !v.savoirs[p]) || SAVOIRS.find(x => x.cle && x.age === age(v) + 1 && x.id !== s.id)?.id };
    if (!v.recherche || v.recherche.id !== s.id) v.recherche = { id: s.id, pts: 0 };
    v.recherche.pts += cout(v, s) * 0.55; v.genie = h.id;
    return { ok: s, reste: Math.max(0, 1 - v.recherche.pts / cout(v, s)) };
  }

  return { nom, nomMin, deNom, aNom, nomAge, sait, age, rang, initier, possibles, majVillage, cout, trouver, butin, inspirer, friser, choisirVoie };
})();

// ================= l'équipement : à chacun le sien =================
// h.eq = { arme, armure, outil } ; un objet : { r: rang, t: forme, par: forgeron, an, nom?: nom propre, hist?: [porteurs] }
const NOMS_ARMES = ['Croque-Nuit', 'La Patiente', 'Tante Berthe', 'Dernier-Mot', 'Pique-Lune', 'La Polie', 'Merci-Bien', 'Vent-Debout', 'La Rancune', 'Belle-Humeur', 'Casse-Noix', 'Sans-Façon', 'La Tisane', 'Quatre-Heures', 'Bonsoir', 'L\'Argument', 'La Cadette', 'Brise-Silence', 'Pardon', 'La Muette'];
const Equipement = (() => {
  const MATIERES = [null, { arme: { bois: 1, pierre: 1 }, armure: { nourriture: 2 }, outil: { bois: 1, pierre: 1 } }, { arme: { fer: 1, bois: 1 }, armure: { fer: 2 }, outil: { fer: 1, bois: 1 } },
    { arme: { fer: 2, bois: 1 }, armure: { fer: 3 }, outil: { fer: 1, bois: 1 } }, { arme: { fer: 2, bois: 2 } }, { arme: { fer: 3, bois: 2 } }];
  const FORMES = { humain: 'epee', sylvain: 'arc', nain: 'hacheGuerre', orque: 'couperet' };
  const eq = h => h.eq || (h.eq = {});
  const rangDe = (h, g) => h.eq && h.eq[g] ? h.eq[g].r : 0;
  function forme(h, r, v) {
    if (r >= 5) return 'fusil';
    if (r === 4) return 'mousquet';
    if (h.race === 'sylvain') return r >= 3 && Savoirs.sait(v, 'arbalete') ? 'arcLong' : 'arc';
    if (r === 3 && Savoirs.sait(v, 'arbalete') && h.id % 3 === 0) return 'arbalete';
    return r === 1 ? 'lance' : FORMES[h.race];
  }
  const MOTS = { lance: ['une lance', 'Lance'], epee: ['une épée', 'Épée'], hacheGuerre: ['une hache de guerre', 'Hache de guerre'], couperet: ['un couperet', 'Couperet'], arc: ['un arc', 'Arc'], arcLong: ['un arc long', 'Arc long'], arbalete: ['une arbalète', 'Arbalète'], mousquet: ['un mousquet', 'Mousquet'], fusil: ['un fusil', 'Fusil rayé'] };
  const MATIERE = ['', 'de pierre', 'de fer', 'd\'acier', '', ''];
  function nomObjet(h, g, o, article) {
    if (g === 'arme') { const m = MOTS[o.t] || MOTS.epee, mat = ['arc', 'arcLong', 'mousquet', 'fusil', 'arbalete'].includes(o.t) ? '' : ' ' + MATIERE[o.r]; return (article ? m[0] : m[1]) + mat; }
    if (g === 'armure') { const n = h.race === 'sylvain' ? ['', 'gilet de cuir', 'tunique d\'écorce', 'cuirasse de bois-fer'][o.r] : h.race === 'orque' && o.r === 2 ? 'veste de plaques' : ['', 'gilet de cuir', 'cotte de mailles', 'armure de plates'][o.r]; return article ? (/^(gilet)/.test(n) ? 'un ' : 'une ') + n : premiereMaj(n); }
    const t = { bucheron: 'hache', mineur: 'pioche', fermier: 'houe', batisseur: 'marteau', forgeron: 'marteau', pecheur: 'hameçon', chasseur: 'couteau', cueilleur: 'serpe' }[h.metier] || 'outil';
    return (article ? (['hache', 'pioche', 'houe', 'serpe'].includes(t) ? 'une ' : 'un ') + t : premiereMaj(t)) + ' ' + MATIERE[o.r];
  }
  const peutPayer = (v, c) => Object.keys(c).every(k => (v.res[k] || 0) >= c[k] + (k === 'nourriture' ? v.membres.size * 1.5 : 0));

  // qui a le plus besoin de quoi ? (le forgeron travaille pour quelqu'un, pas pour un stock)
  function commande(v, sansForge) {
    const ra = Savoirs.rang(v, 'arme'), rm = Savoirs.rang(v, 'armure'), ro = Savoirs.rang(v, 'outil');
    const roy = G.roys.get(v.roy), guerre = roy && roy.guerres.length > 0;
    let best = null, m = 0;
    const attendus = new Set((v.pret || []).map(p => p.hab + p.genre));
    for (const id of v.membres) {
      const h = G.habs.get(id); if (!h || estEnfant(h) || estVieux(h)) continue;
      const voir = (genre, max, w) => {
        let r = max; const a = rangDe(h, genre); if (sansForge) r = Math.min(r, 1);
        while (r > a && !(MATIERES[r] && MATIERES[r][genre] && peutPayer(v, MATIERES[r][genre]))) r--;
        if (r <= a || attendus.has(h.id + genre)) return;
        const s = w * (r - a) + alea() * 0.4; if (s > m) { m = s; best = { h, genre, r }; }
      };
      if (h.metier === 'soldat') { voir('arme', ra, (v.voie === 'lame' ? 3 : 2) + (guerre ? 3 : 0)); voir('armure', rm, (v.voie === 'bouclier' ? 3 : 1.8) + (guerre ? 2.6 : 0)); }
      else { if (h.metier !== 'pretre' && h.metier !== 'aucun') voir('outil', ro, v.voie === 'foyer' ? 1.6 : 1); if (v.voie === 'bouclier' && guerre) voir('arme', Math.min(ra, 2), 0.7); }
    }
    return best;
  }
  function fabriquer(v, c, forgeron) {
    const cout = MATIERES[c.r][c.genre]; if (!peutPayer(v, cout)) return null;
    for (const k in cout) v.res[k] -= cout[k];
    const o = { r: c.r, an: annee(), par: forgeron ? nomComplet(forgeron) : '' };
    if (c.genre === 'arme') {
      o.t = forme(c.h, c.r, v);
      if (forgeron && c.r >= 2 && chance(aTrait(forgeron, 'habile') ? 0.16 : 0.06)) baptiser(o);
    }
    return o;
  }
  function baptiser(o) { const pris = new Set(); for (const h of G.habs.values()) if (h.eq && h.eq.arme && h.eq.arme.nom) pris.add(h.eq.arme.nom); const l = NOMS_ARMES.filter(n => !pris.has(n)); if (l.length) o.nom = choisir(l); }
  function donner(h, genre, o, silencieux) {
    eq(h)[genre] = o;
    if (o.nom) { (o.hist = o.hist || []).push({ nom: h.prenom, an: annee() }); if (!silencieux) { ajouterBio(h, `A reçu « ${o.nom} », ${nomObjet(h, genre, o, true)}${o.par ? ` forgé${/^une/.test(nomObjet(h, genre, o, true)) ? 'e' : ''} par ${o.par}` : ''}.`); } }
  }
  // sans forge, on se débrouille : lances de pierre et gilets de cuir
  function majVillage(v) {
    if (v.pret && v.pret.length) for (let k = v.pret.length - 1; k >= 0; k--) { const p = v.pret[k], h = G.habs.get(p.hab); if (!h || h.vil !== v.id) v.pret.splice(k, 1); else if (G.temps - p.t > JOUR * 2) { donner(h, p.genre, p.o); v.pret.splice(k, 1); } }
    if (!chance(0.12)) return;
    const c = commande(v, true); if (!c) return;
    const o = fabriquer(v, c, null); if (o) donner(c.h, c.genre, o);
  }
  // à la mort : l'arme passe à un proche, ou à celui qui l'a prise
  function heriter(h, tueur) {
    if (!h.eq) return;
    const a = h.eq.arme;
    if (a) {
      if (tueur && tueur.race && a.r > rangDe(tueur, 'arme')) { donner(tueur, 'arme', a, true); if (a.nom) { ajouterBio(tueur, `A pris « ${a.nom} » des mains ${de_(nomComplet(h))}.`); noter(`« ${a.nom} », l'arme ${de_(nomComplet(h))}, change de camp : ${nomComplet(tueur)} l'a prise.`, { type: 'exploit', x: h.x, y: h.y, qui: [tueur.id] }); } }
      else {
        const l = [...h.enfants.map(id => G.habs.get(id)), G.habs.get(h.conjoint)].filter(u => u && estAdulte(u) && !estVieux(u));
        const u = l.find(x => x.metier === 'soldat') || (a.nom ? l[0] : null);
        if (u && (a.nom || a.r > rangDe(u, 'arme'))) { donner(u, 'arme', a, true); const lien = u.pere === h.id ? 'son père' : u.mere === h.id ? 'sa mère' : u.sexe === 'f' ? 'son mari' : 'sa femme'; ajouterBio(u, `A hérité de ${a.nom ? `« ${a.nom} », l'arme` : 'l\'arme'} de ${lien}, ${h.prenom}.`); if (u.ame) Ame.souvenir(u, 'heritage', `Je porte ${a.nom ? `« ${a.nom} »` : 'l\'arme'} ${de_(h.prenom)}. Elle est plus lourde que prévu.`, 6, { qui: h.id }); }
        else { const v = villageDe(h); if (v) { const s = membresDe(v).find(x => x.metier === 'soldat' && x !== h && rangDe(x, 'arme') < a.r); if (s) donner(s, 'arme', a, true); } }
      }
    }
    const m = h.eq.armure, v = villageDe(h);
    if (m && v && !(tueur && tueur.race)) { const s = membresDe(v).find(x => x.metier === 'soldat' && x !== h && rangDe(x, 'armure') < m.r); if (s) donner(s, 'armure', m, true); }
  }
  const aDistance = h => { const a = h.eq && h.eq.arme; return a && ['arbalete', 'mousquet', 'fusil', 'arcLong'].includes(a.t) ? a.t : ''; };
  const force = h => { const a = h.eq && h.eq.arme; return a ? 1 + [0, 0.1, 0.28, 0.48, 0.75, 1][a.r] + (a.nom ? 0.08 : 0) : 1; };
  const protection = (h, auteur) => { const p = [0, 0.1, 0.22, 0.36][rangDe(h, 'armure')] || 0; return auteur && auteur.race && ['mousquet', 'fusil'].includes(aDistance(auteur)) ? p * 0.35 : p; };
  // la force d'un village ou d'un royaume, pour décider si l'on ose attaquer
  function puissance(v) { let n = 0; for (const id of v.membres) { const h = G.habs.get(id); if (h && h.metier === 'soldat') n += force(h) * (1 + (rangDe(h, 'armure') || 0) * 0.25) * Combat.puissance(h); } return n; }
  return { rangDe, nomObjet, commande, fabriquer, donner, majVillage, heriter, aDistance, force, protection, puissance, baptiser, forme };
})();
