'use strict';
// ===== Ici-Bas · la langue : comprendre une phrase française, sans réseau =====
// Une phrase → des « actes de langage » : { g: 'ordre' | 'question' | 'fait' | 'social', id, neg, qui, p, duree, raison, promesse, menace, message… }
// Étapes : mots (fautes comprises) → infinitifs → de qui parle-t-on → découpage en propositions → enveloppes (« tu devrais », « je veux que tu ») → sens.

const Langue = (() => {
  const plat = s => String(s).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // ================= 1. les verbes : toutes leurs formes ramènent à l'infinitif =================
  const FORMES = new Map(); // forme sans accent -> [[infinitif, marque]] ; marque : 'm' impératif possible, 'i' infinitif, 'p' participe, '' le reste
  function forme(f, l, m) { let a = FORMES.get(f); if (!a) FORMES.set(f, a = []); if (!a.some(x => x[0] === l && x[1] === m)) a.push([l, m]); }
  function er(v) {
    const s = v.slice(0, -2), g = s.endsWith('g') ? s + 'e' : s;
    const forts = new Set([s]); if (/y$/.test(s)) forts.add(s.slice(0, -1) + 'i'); if (/[^l]l$|[^t]t$/.test(s)) forts.add(s + s.slice(-1));
    for (const r of forts) { forme(r + 'e', v, 'm'); forme(r + 'es', v, 'm'); forme(r + 'ent', v, ''); for (const x of ['erai', 'eras', 'era', 'erons', 'erez', 'eront', 'erais', 'erait', 'erions', 'eriez', 'eraient']) forme(r + x, v, ''); }
    forme(g + 'ons', v, 'm'); forme(s + 'ez', v, 'm'); forme(v, v, 'i');
    for (const x of ['ais', 'ait', 'aient', 'a', 'as', 'ant']) forme(g + x, v, '');
    for (const x of ['ions', 'iez']) forme(s + x, v, '');
    for (const x of ['e', 'ee', 'es', 'ees']) forme(s + x, v, 'p');
  }
  function ir(v) { // finir
    const s = v.slice(0, -1); forme(v, v, 'i'); forme(s + 's', v, 'm'); forme(s + 't', v, ''); forme(s + 'ssons', v, 'm'); forme(s + 'ssez', v, 'm');
    for (const x of ['ssent', 'sse', 'sses', 'ssais', 'ssait', 'ssant', 'rai', 'ras', 'ra', 'rons', 'rez', 'ront', 'rais', 'rait']) forme(s + x, v, ''); for (const x of ['', 'e', 'es']) forme(s + x, v, 'p');
  }
  function re(v) { // attendre
    const s = v.slice(0, -2); forme(v, v, 'i'); forme(s + 's', v, 'm'); forme(s, v, ''); forme(s + 'ons', v, 'm'); forme(s + 'ez', v, 'm');
    for (const x of ['ent', 'e', 'es', 'ais', 'ait', 'ant', 'rai', 'ras', 'ra', 'rons', 'rez', 'ront', 'rais', 'rait']) forme(s + x, v, ''); for (const x of ['u', 'ue', 'us', 'ues']) forme(s + x, v, 'p');
  }
  ('confier raler bouder ronchonner grogner imiter neiger geler remarier economiser stopper emmenager demenager deposer baisser hisser meriter gagner inciter dissuader foudroyer preferer prouver aimer adorer detester parler discuter bavarder papoter raconter chanter danser jouer sauter marcher monter grimper escalader planter couper chasser pecher miner creuser piocher travailler bosser reposer coucher '
    + 'reveiller lever manger gouter cuisiner partager donner porter apporter emmener amener ramener rentrer rester habiter installer quitter separer larguer plaquer divorcer epouser marier fiancer draguer courtiser charmer avouer declarer '
    + 'demander poser repeter annoncer expliquer montrer enseigner eduquer eviter ignorer mefier laisser oublier rappeler penser rever imaginer esperer souhaiter desirer refuser accepter arreter cesser continuer commencer recommencer '
    + 'participer inscrire defier triompher evader enfuir relacher delivrer detacher repousser affronter essayer tenter oser aider soigner proteger garder surveiller veiller escorter consoler reconforter rassurer calmer apaiser embrasser enlacer caresser serrer saluer pardonner reconcilier excuser insulter frapper taper cogner attaquer '
    + 'tuer assassiner massacrer egorger eliminer empoisonner etrangler venger voler piller mentir tromper trahir deranger embeter ennuyer enerver agacer provoquer menacer chercher trouver ramasser recolter cultiver semer labourer moissonner '
    + 'forger fabriquer construire reparer inventer etudier observer regarder ecouter contempler admirer explorer voyager visiter approcher eloigner avancer reculer tourner depecher presser prier adorer venerer agenouiller implorer supplier '
    + 'remercier feliciter encourager rassembler convoquer inviter fonder creer diriger gouverner commander mener renverser detroner abdiquer demissionner fortifier barricader preparer entrainer apprivoiser adopter nourrir caresser '
    + 'cacher sauver echapper nager baigner laver nettoyer allumer bruler incendier pleurer rigoler rire crier hurler murmurer siffler souffler respirer dormir ronfler tomber casser abimer gacher utiliser gagner aller pousser tirer '
    + 'conseiller ordonner proposer recommander exiger interdire empecher obliger forcer autoriser jurer changer ameliorer progresser profiter amuser occuper preoccuper inquieter angoisser paniquer pecher patrouiller defiler deserter engager enroler '
    + 'liberer abandonner renoncer envier jalouser respecter mepriser ecraser manquer compter collectionner exagerer accomplir realiser suivre poursuivre retrouver rencontrer croiser frequenter appeler nommer baptiser telephoner envoyer jeter pendre noyer suicider '
    + 'exister ressembler sembler durer arriver passer rapporter prevenir informer transmettre assister celebrer feter honorer enterrer allonger installer eloigner debarrasser remplacer succeder heriter leguer sacrifier offrir ennuyer isoler '
    + 'confier avaler dessiner peindre tailler sculpter coudre tricoter tisser saler sucrer gronder punir recompenser discipliner motiver persuader ruminer regretter culpabiliser blamer accuser soupconner espionner denoncer balader promener flaner trainer errer '
    + 'commercer echanger acheter ranger attirer seduire apprecier estimer plaisanter blaguer taquiner moquer ridiculiser humilier blesser guider orienter conquerir assieger bombarder negocier signer allier unifier').split(' ')
    .filter(v => v.endsWith('er')).forEach(er);
  'choisir reussir guerir obeir desobeir reflechir grandir vieillir rajeunir punir unir reunir batir trahir nourrir finir remplir reagir agir rougir maigrir grossir saisir accomplir envahir demolir vomir rugir fleurir divertir convertir avertir eclaircir refroidir enrichir embellir'.split(' ').forEach(ir);
  'attendre entendre defendre rendre perdre descendre repondre vendre tendre detendre pendre confondre fondre mordre tordre pretendre etendre repandre'.split(' ').forEach(re);
  // irréguliers : infinitif : impératifs | autres formes | participes
  for (const l of ['aller:va vas allez allons|vais vont aille ailles aillent irai iras ira irons irez iront irais irait iraient allais allait allions alliez allaient|alle allee alles allees',
    'venir:viens venez venons|vient viennent vienne viennes viendrai viendras viendra viendrez viendront viendrais viendrait venais venait venaient|venu venue venus venues', 'partir:pars partez partons|part partent parte partes partirai partiras partira partirais partirait partais partait|parti partie partis parties',
    'sortir:sors sortez sortons|sort sortent sorte sortes sortirai sortiras sortira sortais sortait|sorti sortie sortis', 'dormir:dors dormez dormons|dort dorment dorme dormes dormiras dormira dormais dormait|dormi', 'mentir:mens mentez|ment mentent mente mentes mentira mentiras mentais mentait mentaient|menti',
    'sentir:sens sentez|sent sentent sente sentes sentirai sentira sentais sentait|senti sentie', 'servir:sers servez|sert servent serve serves servira servais servait|servi servie', 'tenir:tiens tenez|tient tiennent tienne tiennes tiendrai tiendra tiendras tenais tenait|tenu tenue',
    'etre:sois soyez soyons|suis es est sommes etes sont soit soient serai seras sera serons serez seront serais serait seriez seraient etais etait etions etiez etaient fus fut furent|ete', 'avoir:aie ayez aies ayons|ai as a avons avez ont ait aient aurai auras aura aurez auront aurais aurait auraient avais avait avions aviez avaient eut eurent|eu eue eus',
    'faire:fais faites faisons|fait font fasse fasses fassiez fassent ferai feras fera ferons ferez feront ferais ferait feraient faisais faisait faisaient|faite faits', 'refaire:refais|refait refasses|', 'dire:dis dites disons|dit disent dise dises disiez dirai diras dira direz diront dirais dirait disais disait disaient|dite dits', 'redire:redis|redit redises|',
    'voir:vois voyez voyons|voit voient voie voies verrai verras verra verrez verront verrais verrait voyais voyait voyaient|vu vue vus vues', 'revoir:revois|revoit revoie revoies reverrai reverras reverra|revu', 'savoir:sache saches sachez|sais sait savez savons savent saurai sauras saura saurais saurait savais savait savaient|su',
    'pouvoir:|peux peut pouvez pouvons peuvent puisse puisses puissiez pourrai pourras pourra pourrais pourrait pourriez pourraient pouvais pouvait|pu', 'vouloir:veuille veuillez|veux veut voulez voulons veulent veuilles voudrai voudras voudra voudrais voudrait voudriez voulais voulait voulaient|voulu', 'devoir:|dois doit devez devons doivent doive doives devrai devras devra devrais devrait devriez devraient devais devait|du',
    'falloir:|faut faudra faudrait fallait faille|fallu', 'prendre:prends prenez prenons|prend prennent prenne prennes prendrai prendras prendra prendrais prenais prenait|pris prise', 'apprendre:apprends apprenez|apprend apprennent apprenne apprennes apprendrai apprendras apprendra apprenais apprenait|appris apprise', 'comprendre:comprends comprenez|comprend comprennent comprenne comprennes comprendras comprenais|compris comprise',
    'reprendre:reprends reprenez|reprend reprenne reprennes|repris', 'surprendre:surprends|surprend surprenne|surpris', 'mettre:mets mettez mettons|met mettent mette mettes mettrai mettras mettra mettais mettait|mis mise', 'promettre:promets promettez|promet promettent promette promettes promettrai promettais|promis promise', 'permettre:permets permettez|permet permette|permis', 'transmettre:transmets transmettez|transmet transmette transmettes|transmis',
    'battre:bats battez battons|bat battent batte battes battrai battras battra battais battait battaient|battu battue battus', 'combattre:combats combattez combattons|combattent combatte combattes combattras combattais|combattu', 'vivre:vis vivez vivons|vit vivent vive vives vivrai vivras vivra vivais vivait|vecu', 'survivre:survis survivez|survit survives|survecu', 'suivre:suis suivez suivons|suit suivent suive suives suivrai suivras suivra suivais suivait|suivi suivie',
    'poursuivre:poursuis poursuivez|poursuit poursuive poursuives|poursuivi', 'ecrire:ecris ecrivez|ecrit ecrivent ecrive|ecrite', 'lire:lis lisez|lit lisent lise lises|lu', 'rire:ris riez rions|rit rient rie ries rira riras riais riait|ri', 'sourire:souris souriez sourions|sourit sourient sourie souries souriais|souri', 'croire:crois croyez croyons|croit croient croie croies croirai croiras croira croyais croyait|cru',
    'boire:bois buvez buvons|boit boivent boive boives boira buvais|bu', 'courir:cours courez courons|court courent coure coures courrai courra courais courait|couru', 'secourir:secours secourez|secourt secoure secoures|secouru', 'mourir:meurs mourez|meurt meurent meure meures mourrai mourras mourra mourrez mourront mourrais mourrait mourais|mort morte morts mortes', 'ouvrir:ouvre ouvrez|ouvres ouvrent|ouvert', 'offrir:offre offrez offrons|offres offrent offrirai offriras offrirait|offert offerte',
    'souffrir:|souffre souffres souffrent souffrait|souffert', 'decouvrir:decouvre decouvrez|decouvres decouvrent|decouvert', 'cueillir:cueille cueillez cueillons|cueilles cueillent cueilleras|cueilli', 'accueillir:accueille accueillez|accueilles accueillent|accueilli', 'craindre:crains craignez|craint craignent craigne craignes|', 'plaindre:plains plaignez|plaint plaigne plaignes|', 'eteindre:eteins eteignez|eteint eteigne eteignes|', 'rejoindre:rejoins rejoignez rejoignons|rejoint rejoignent rejoigne rejoignes rejoindras|',
    'construire:construis construisez construisons|construit construisent construise construises construiras|construite', 'detruire:detruis detruisez|detruit detruise detruises|detruite', 'conduire:conduis conduisez|conduit conduise|', 'connaitre:connais connaissez|connait connaissent connaisse connaisses connaissais connaissait|connu connue', 'naitre:|nais nait naissent naisse naitra naissait|ne nee nes', 'disparaitre:disparais disparaissez|disparait disparaisse disparaisses|disparu',
    'enfuir:enfuis enfuyez enfuyons|enfuit enfuient enfuie enfuies|enfui', 'fuir:fuis fuyez fuyons|fuit fuient fuie fuies fuyais|fui', 'hair:|hais hait haissez haissent haisse|hai', 'plaire:plais|plait plaisent plaise plaises plaisait|plu', 'taire:tais taisez taisons|tait taisent taise taises|tu_', 'asseoir:assieds assois asseyez|assied assoit asseye asseyes|assis assise', 'pleuvoir:|pleut pleuvra pleuve pleuvait pleuvrait|', 'recevoir:recois recevez|recoit recoivent recoive|recu', 'decevoir:|decois decoit decoive|decu decue',
    'convaincre:convaincs convainquez|convainc convainque convainques|convaincu', 'vaincre:vaincs|vainc vainque|vaincu', 'maudire:maudis maudissez|maudit maudisse maudisses|maudite', 'soutenir:soutiens soutenez|soutient soutienne soutiennes|soutenu', 'revenir:reviens revenez revenons|revient reviennent revienne reviennes reviendrai reviendras reviendra revenais|revenu revenue', 'devenir:deviens devenez devenons|devient deviennent devienne deviennes deviendrai deviendras deviendra deviendrais devenais|devenu devenue',
    'souvenir:souviens souvenez|souvient souvienne souviennes souviendras souvenais souvenait|souvenu', 'prevenir:previens prevenez|previent previenne previennes|prevenu', 'obtenir:obtiens obtenez|obtient obtienne|obtenu', 'envoyer:envoie envoyez|envoies enverrai enverras enverra|', 'interdire:interdis interdisez|interdit interdise|interdite', 'reconstruire:reconstruis reconstruisez|reconstruit reconstruises|', 'vetir:vets||vetu',
    'valoir:|vaut valent vaudrait|', 'peindre:peins peignez|peint peignes|', 'repeindre:repeins|repeint|', 'traduire:traduis|traduit|', 'seduire:seduis seduisez|seduit seduise seduises|seduite', 'nuire:|nuit_ nuisent|', 'instruire:instruis|instruit instruise instruises|', 'conquerir:conquiers conquerez|conquiert conquiere conquieres|conquis conquise', 'permettre:permets||', 'mordre:mords|mord|mordu', 'coudre:couds||', 'resoudre:resous|resout|']) {
    const [v, r] = l.split(':'), [i, a, p] = r.split('|');
    forme(v, v, 'i'); for (const f of i.split(' ')) if (f) forme(f, v, 'm'); for (const f of a.split(' ')) if (f) forme(f, v, ''); for (const f of (p || '').split(' ')) if (f) forme(f, v, 'p');
  }
  FORMES.delete('ne'); FORMES.delete('nes'); FORMES.delete('tu_'); FORMES.delete('nuit_'); FORMES.delete('or'); FORMES.delete('du');

  // des mots qui sont aussi des noms : après « la », « ta », « un »… ce n'est plus le verbe. f : féminin (« le chasse » reste donc le verbe chasser)
  const AUSSI_NOMS = { porte: 'f', marche: 'f', aide: 'f', danse: 'f', chasse: 'f', peche: 'f', garde: 'f', reve: 'm', reves: 'm', cours: 'm', bois: 'm', livre: 'm', ferme: 'f', tombe: 'f', forge: 'f', mine: 'f', mines: 'f', plante: 'f', plantes: 'f', lance: 'f', arme: 'f', armes: 'f', fete: 'f', dispute: 'f', visite: 'f', demande: 'f',
    peine: 'f', veille: 'f', crie: 'm', souffle: 'm', place: 'f', force: 'f', charme: 'm', appel: 'm', bise: 'f', course: 'f', joues: 'f', portes: 'f', combats: 'm', jeu: 'm', mort: 'mf', morts: 'mf', morte: 'mf', vie: 'f', vies: 'f', vis: 'm', suite: 'f', sens: 'm', part: 'f', fait: 'm', faits: 'm', dit: 'm', vue: 'f', mise: 'f', prise: 'f',
    pousse: 'f', garderie: 'f', chaine: 'f', faute: 'f', envie: 'f', envies: 'f', soupe: 'f', ete: 'm', taille: 'f', couche: 'f', passe: 'm', enfance: 'f', manque: 'm', espere: 'm', regard: 'm', montre: 'f', change: 'm', tours: 'f', tire: 'm', menace: 'f', menaces: 'f', offre: 'f', voyage: 'm', voyages: 'm', promesse: 'f', promise: 'f', sourire: 'm', rire: 'm', souvenir: 'm', souvenirs: 'm', etre: 'm', pouvoir: 'm', savoir: 'm', devoir: 'm', diner: 'm', cache: 'f', colere: 'f', prie: 'f', secours: 'm', conseille: 'm', plaisante: 'm', nomme: 'm', dessine: 'm', veuve: 'f', compte: 'm', souris: 'f', bats: 'm', voile: 'f', calme: 'm', courage: 'm' };
  const DET = new Set(['le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'd', 'de', 'ton', 'ta', 'tes', 'votre', 'vos', 'mon', 'ma', 'mes', 'notre', 'nos', 'son', 'sa', 'ses', 'leur', 'leurs', 'ce', 'cet', 'cette', 'ces', 'au', 'aux', 'en', 'quel', 'quelle', 'beau', 'belle', 'grand', 'grande', 'petit', 'petite', 'bon', 'bonne', 'meilleur', 'pire', 'quelque', 'chaque', 'sans', 'faire', 'avoir', 'plus', 'par']);
  const SUJETS_PRON = new Set(['je', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'ne', 'n', 'te', 'me', 'se', 'qui']);

  // mots qu'on ne doit pas « corriger »
  const MOTS = new Set(('je tu il elle on nous vous ils elles me te se le la les lui leur eux moi toi soi ne n pas plus jamais rien personne que qui quoi dont ou et mais donc car si comme quand comment pourquoi combien quel quelle quels quelles est ce cet cette ces un une des du de d l a au aux en dans sur sous vers chez avec sans pour contre par entre '
    + 'mon ma mes ton ta tes son sa ses notre votre nos vos leurs tout toute tous toutes tres trop peu beaucoup bien mal mieux aussi encore deja toujours souvent parfois maintenant demain hier ce soir matin nuit jour jours journee annee an ans saison printemps ete automne hiver vite doucement ici la bas haut loin pres dehors dedans devant derriere nord sud ouest gauche droite '
    + 'mere pere maman papa parents femme mari epoux epouse fils fille enfant enfants bebe frere soeur famille ami amie amis ennemi ennemie voisin voisine chef cheffe roi reine royaume village villages monde gens homme femmes hommes peuple grand mere petit petite gamin copain copine '
    + 'arene arenes tournoi joute joutes gradin gradins champion championne duel prisonnier prisonniers prisonniere captif captifs geole cage prison liberte zombie zombies vivant vivants revenant revenants morsure loup loups ours mouton moutons cerf cerfs lapin lapins poule poules bete betes animal animaux chien chat cheval dragon poisson poissons arbre arbres foret bois pierre pierres rocher fer or eau pain ble nourriture viande baies pommes fruits soupe feu fleur fleurs bouquet cadeau montagne sommet colline mer plage ocean riviere ile maison temple grenier champ champs mine cimetiere tombe tombes place route mur murs muraille rempart tour porte '
    + 'courageux courageuse peureux lache travailleur paresseux gourmand romantique bavard solitaire sage bagarreur pacifique gentil gentille mechant mechante beau belle moche laid intelligent bete idiot nul nulle triste heureux heureuse content contente fatigue fatiguee malade seul seule amoureux amoureuse jaloux fache fachee colere peur faim soif froid chaud mal vivant mort vieux vieille jeune fort forte faible drole genereux egoiste menteur honnete fier fiere libre '
    + 'bucheron cueilleur fermier paysan pecheur chasseur mineur batisseur macon forgeron pretre soldat guerrier metier travail guerre paix bataille combat armee armes arme epee danger attention secret reve reves histoire histoires chanson musique flute tambour blague conseil idee question reponse promesse verite mensonge raison confiance foi dieu ciel etoile etoiles lune soleil pluie neige vent orage tempete foudre lumiere signe voix main vie amour coeur ame esprit bonheur malheur '
    + 'bonjour bonsoir salut coucou merci pardon desole desolee adieu oui non ok peut etre voila chose choses quelqu quelque autre autres meme moins presque enfin alors puis ensuite apres avant pendant depuis jusque jusqu parce puisque afin sinon sauf cela ca ceci celui celle ceux rien aucun chaque plusieurs plein vrai faux possible impossible important temps fois heure moment minute debut fin nom prenom age '
    + 'chance chances espoir destin mission service besoin envie habitude effort lecon leçon exemple place chemin route monde univers planete ville pays terre sable herbe feuille feuilles branche racine graine graines jardin legume legumes viande lait fromage oeuf oeufs sel sucre biere vin cafe table chaise lit porte fenetre toit cheminee couverture vetement vetements chapeau echarpe chaussure chaussures robe manteau sac panier seau corde outil outils marteau hache pelle clou bateau roue charrette '
    + 'projet projets but buts plan plans objectif idee idees avis detail sujet mot mots phrase lettre nouvelles message messages nombre groupe milieu cote bout coin sens facon maniere sorte genre type cas point partie suite cause raison effet resultat probleme problemes solution situation moyen occasion risque danger '
    + 'argent richesse riche pauvre tresor bijou couronne trone loi justice prison voleur traitre heros legende monstre fantome sorciere magie miracle ange demon enfer paradis destin hasard bonheur malheur plaisir douleur souffrance peine joie tristesse honte fierte courage peur angoisse solitude silence bruit cri '
    + 'louche bizarre etrange normal special unique different pareil meilleur meilleure pire dernier derniere premier premiere prochain prochaine nouveau nouvelle ancien ancienne long longue court courte grand grande gros grosse maigre mince blond brun noir noire blanc blanche rouge bleu vert jaune propre sale vide dur dure facile difficile simple complique utile inutile pret prete sur sure certain certaine '
    + 'francais classe ecole travail bureau semaine week vacances repos sommeil fatigue maladie fievre medecin remede sante corps tete yeux oreille bouche nez cou dos bras main mains doigt jambe jambes pied pieds ventre genou genoux voix rire sourire larme larmes baiser calin '
    + 'veuf veuve celibataire couple mariage noces divorce naissance anniversaire fete enterrement cimetiere avenir passe present futur enfance jeunesse vieillesse vieux jeune gens peuple foule groupe equipe clan tribu horde armee ennemi allie voisin etranger '
    + 'quelqu_un personne aussitot bientot soudain vraiment seulement peut presque environ autour ensemble separement partout ailleurs nulle part loin proche envers malgre grace sauf selon volontiers franchement heureusement malheureusement surtout surement certainement absolument evidemment probablement jamais rarement quelquefois autrefois longtemps tard tot').split(/\s+/).map(plat));

  function distance(a, b, max) { // Damerau-Levenshtein, avec arrêt rapide
    if (Math.abs(a.length - b.length) > max) return 9;
    let p2 = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c = [i]; let m = i;
      for (let j = 1; j <= b.length; j++) {
        let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c.push(v); if (v < m) m = v;
      }
      if (m > max) return 9;
      p2 = p; p = c;
    }
    return p[b.length];
  }
  // une lettre changée n'est une faute que si elle se ressemble : « pécheure », oui ; « projets » pour « promets », non
  const VOISINES = /^([aeiouy]{2}|sc|cs|ck|kc|gj|jg|zs|sz|mn|nm|td|dt|kq|qk|cq|qc|bp|pb|vf|fv)$/;
  function fautePlausible(a, b) { if (a.length !== b.length) return true; const d = []; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d.push(i); return d.length === 2 || (d.length === 1 && VOISINES.test(a[d[0]] + b[d[0]])); }
  let LISTE = null;
  function corriger(m) {
    if (m.length < 5 || FORMES.has(m) || MOTS.has(m) || /\d/.test(m)) return m;
    if (!LISTE) { LISTE = new Map(); for (const f of [...MOTS, ...FORMES.keys()]) if (f.length > 3) { let l = LISTE.get(f[0]); if (!l) LISTE.set(f[0], l = []); l.push(f); } }
    const max = m.length >= 9 ? 2 : 1; let best = m, d = max + 1;
    for (const f of LISTE.get(m[0]) || []) { const x = distance(m, f, max); if (x === 1 && !fautePlausible(m, f)) continue; if (x < d || (x === d && best !== m && MOTS.has(f) && !MOTS.has(best))) { d = x; best = f; } }
    return best;
  }

  // ================= 2. les mots d'une phrase =================
  const ABREGES = [[/\bs['’ ]?il te pla[iî]t\b|\bs['’ ]?il vous pla[iî]t\b|\bstp\b|\bsvp\b|\bsteu?plait\b|\bsteup\b/gi, ' §poli '], [/\bje t['’ ]en (prie|supplie|conjure)\b|\bde gr[aâ]ce\b/gi, ' §poli '], [/\bj['’]?veux\b/gi, 'je veux'], [/\bchuis\b|\bj['’]suis\b/gi, 'je suis'], [/(?<!\bil |\bn['’ ]|\bon )\by['’ ]?a\b(?!-)/gi, 'il y a'], [/\bil il y a\b/gi, 'il y a'],
    [/\bpk\b|\bpq\b|\bpkoi\b|\bpourkoi\b/gi, 'pourquoi'], [/\bqqn\b/gi, 'quelqu un'], [/\bbcp\b/gi, 'beaucoup'], [/\btt le monde\b/gi, 'tout le monde'], [/\bqd\b/gi, 'quand'], [/\bmtn\b/gi, 'maintenant'], [/\bauj\b/gi, 'aujourd hui'], [/\baujourd['’]hui\b/gi, 'aujourd hui'], [/\bouais\b|\bouaip\b|\byep\b/gi, 'oui'], [/\bnan\b/gi, 'non'],
    [/\bva[- ]t['’ ]?en\b/gi, 'pars'], [/\bcasse[- ]toi\b|\bd[eé]gage\b/gi, 'pars'], [/\bvas?[- ]y\b/gi, ' §vasy '], [/\bpeut[- ][eê]tre\b/gi, ' §peutetre '], [/\best[- ]ce qu(e |['’])/gi, ' §estceque '], [/\bqu['’ ]est[- ]ce qu(i|e |['’])/gi, ' §questceque '], [/\bquelqu['’ ]un(e)?\b/gi, ' quelqu_un ']];
  const ELISIONS = { j: 'je', d: 'de', n: 'ne', c: 'ce', m: 'me', qu: 'que', s: 'se', l: 'l', t: 'te', jusqu: 'jusque', lorsqu: 'lorsque', puisqu: 'puisque', quoiqu: 'quoique' };
  function decouper(texte) {
    let s = ' ' + String(texte).replace(/…/g, '. ').replace(/["«»“”()\[\]]/g, m => /[«“(\[]/.test(m) ? ' : ' : ' ').replace(/[—–]/g, ', ') + ' ';
    for (const [r, x] of ABREGES) s = s.replace(r, x);
    const J = [];
    const re = /(§?[\p{L}\p{N}_]+)(['’])?|([.!?;,:]+)/gu; let m, colle = false, fin = 0;
    while ((m = re.exec(s))) {
      if (m[3]) { J.push({ m: m[3][0] === '.' && m[3].includes('?') ? '?' : m[3].includes('?') ? '?' : m[3].includes('!') ? '!' : m[3][0], ponct: true }); continue; }
      const o = m[1]; let t = plat(o);
      const trait = m.index > 0 && s[m.index - 1] === '-' && fin === m.index - 1; fin = re.lastIndex; // « suis-le », « dis-lui »
      if (m[2] && ELISIONS[t]) { const suite = plat(s.slice(re.lastIndex, re.lastIndex + 12)), w = /^\s*(es|as|etais|avais|auras|aurais|inquietes)\b/i.exec(suite) || (t === 't' && J.length && /^(que|si|quand)$/.test(J[J.length - 1].m) && !/^\s*(aim|ador|appel|en\b|y\b|ai\b|a\b|avai|attend|ecout|observ)/.test(suite)); J.push({ m: t === 't' && w ? 'tu' : t === 's' && /^\s*ils?\b/i.test(s.slice(re.lastIndex)) ? 'si' : ELISIONS[t], o, trait }); continue; }
      if (t === 't' && trait) { continue; } // « a-t-il »

      if (t === 't' || t === 'j') { J.push({ m: t === 'j' ? 'je' : 'te', o, trait }); continue; }
      J.push({ m: t, o, trait, maj: /^\p{Lu}/u.test(o), acc: /[éÉ]e?s?$/.test(o) });
    }
    return J;
  }

  // l'infinitif d'un mot, quand c'est bien un verbe
  function conjuguer(J) {
    for (let k = 0; k < J.length; k++) {
      const t = J[k]; if (t.ponct || t.per || t.m[0] === '§' || t.m[0] === '@') continue;
      const av = J[k - 1] && !J[k - 1].ponct ? J[k - 1].m : '', av2 = J[k - 2] && !J[k - 2].ponct ? J[k - 2].m : '';
      let f = FORMES.get(t.m);
      if (f && t.m in AUSSI_NOMS && (DET.has(av) || (J[k - 1] && J[k - 1].v === 'avoir' && /^(envie|envies|peine|force|cours|colere|vie)$/.test(t.m) && !t.acc))) {
        const pronom = (av === 'le' && AUSSI_NOMS[t.m] === 'f') || ((av === 'le' || av === 'la' || av === 'les' || av === 'l') && (SUJETS_PRON.has(av2) || /^@/.test(av2))) || (av === 'en' && SUJETS_PRON.has(av2)) || (av === 'faire' && false) || (av === 'plus' && av2 === 'ne');
        if (!pronom) f = null;
      }
      if (f && t.m === 'suis' && av !== 'je' && av !== 'ne') f = f.filter(x => x[0] === 'suivre'); else if (f && t.m === 'suis') f = f.filter(x => x[0] === 'etre');
      if (f && (t.m === 'pas' || t.m === 'as' && av !== 'tu' && av !== 'ne' && av !== 'n' && av !== 'en' && av !== 'y')) f = t.m === 'as' ? f : null;
      if (f && (t.m === 'nuit' || t.m === 'ment' && false)) f = null;
      if (f && t.m === 'a' && !(['il', 'elle', 'on', 'qui', 'ne', 'y', 'en', 'te', 'me', 'se', 'l', 'lui', 'ca'].includes(av) || /^@/.test(av))) f = null; // « à »
      if (f && t.m === 'est' && av === 'l' ) f = null; // « l'est »
      if (f && t.m === 'mais') f = null;
      if (f && f.length) {
        const pp = t.acc && f.find(x => x[1] === 'p'), choix = pp || f.find(x => x[1] === 'm') || f[0];
        t.v = choix[0]; t.imp = !pp && f.some(x => x[1] === 'm'); t.inf = f.some(x => x[1] === 'i'); t.part = !!pp || f.every(x => x[1] === 'p'); t.l = choix[0];
        if (t.part && /^(mort|fatigue|marie|fiance|dispute|fache|isole|occupe|inquiet|perdu|blesse)/.test(t.m)) { t.l = t.m.replace(/(e?s|e)$/, m => /^(mort)/.test(t.m) ? '' : ''); t.v = ''; }
      } else t.l = singulier(t.m);
    }
  }
  const GARDE_S = new Set(['pas', 'plus', 'tres', 'fils', 'bras', 'temps', 'corps', 'mois', 'trois', 'jamais', 'tous', 'sans', 'dans', 'vers', 'apres', 'alors', 'puis', 'ailleurs', 'toujours', 'bois', 'mauvais', 'nous', 'vous', 'les', 'des', 'tes', 'mes', 'ses', 'ils', 'elles', 'bas', 'ours', 'moins', 'depuis', 'dehors', 'repas', 'pres', 'gros', 'gras', 'sous', 'plusieurs', 'puis', 'procès', 'paradis', 'dos', 'univers', 'secours', 'gens', 'tapis', 'souris', 'hors', 'exces', 'dessus', 'dessous', 'ailleurs', 'volontiers', 'envers', 'travers', 'propos', 'acces', 'succes', 'proces', 'repos', 'avis', 'mepris', 'divers', 'confus']);
  const ACCORDS = { heureuse: 'heureux', courageuse: 'courageux', peureuse: 'peureux', amoureuse: 'amoureux', jalouse: 'jaloux', paresseuse: 'paresseux', genereuse: 'genereux', curieuse: 'curieux', serieuse: 'serieux', joyeuse: 'joyeux', malheureuse: 'malheureux', gentille: 'gentil', mechante: 'mechant', belle: 'beau', bel: 'beau', forte: 'fort', triste: 'triste', seule: 'seul', contente: 'content', intelligente: 'intelligent',
    bonne: 'bon', mauvaise: 'mauvais', vieille: 'vieux', grande: 'grand', petite: 'petit', bavarde: 'bavard', gourmande: 'gourmand', travailleuse: 'travailleur', menteuse: 'menteur', voleuse: 'voleur', bagarreuse: 'bagarreur', reveuse: 'reveur', fiere: 'fier', pieuse: 'pieux', ambitieuse: 'ambitieux', grincheuse: 'grincheux', prudente: 'prudent', patiente: 'patient', vivante: 'vivant', douce: 'doux', folle: 'fou', enceinte: 'enceinte', jolie: 'joli', nulle: 'nul', laide: 'laid', idiote: 'idiot', gagnante: 'gagnant', absente: 'absent',
    paysanne: 'paysan', bucheronne: 'bucheron', cueilleuse: 'cueilleur', fermiere: 'fermier', pecheuse: 'pecheur', chasseuse: 'chasseur', mineuse: 'mineur', batisseuse: 'batisseur', forgeronne: 'forgeron', pretresse: 'pretre', soldate: 'soldat', guerriere: 'guerrier', cheffe: 'chef', reine: 'reine', aux: 'aux', animaux: 'animal', yeux: 'yeux' };
  function singulier(m) { if (ACCORDS[m]) return ACCORDS[m]; if (m.length > 3 && m.endsWith('s') && !GARDE_S.has(m) && m[0] !== '§') { m = m.slice(0, -1); return ACCORDS[m] || m; } return m; }

  // ================= 3. de qui parle-t-on ? =================
  const ORDINAIRES = new Set(['pierre', 'rose', 'blanche', 'brune', 'colombe', 'constance', 'victoire', 'violette', 'aurore', 'flore', 'celeste', 'lise', 'lou', 'come', 'felix', 'sacha', 'mok', 'garance', 'capucine', 'clemence', 'marguerite']);
  const RELATIONS = [ // [mots, trouver(h) → liste, nom dit]
    [/^(mere|maman)$/, h => [h.mere], 'mère'], [/^(pere|papa)$/, h => [h.pere], 'père'], [/^parents?$/, h => [h.mere, h.pere], 'parents'],
    [/^(femme|mari|epoux|epouse|conjoint|conjointe|compagne|compagnon|cheri|cherie|moitie)$/, h => [h.conjoint || h.veuf], 'conjoint'],
    [/^fils$/, h => h.enfants.filter(id => sexeDe(id) === 'h'), 'fils'], [/^filles?$/, h => h.enfants.filter(id => sexeDe(id) === 'f'), 'fille'], [/^(enfants?|petits?|petite|bebes?|gamins?|gosses?|marmots?)$/, h => h.enfants.slice(), 'enfant'],
    [/^freres?$/, h => fratrie(h, 'h'), 'frère'], [/^soeurs?$/, h => fratrie(h, 'f'), 'sœur'],
    [/^(amis?|amies?|copains?|copines?|potes?|meilleur_ami)$/, h => { const u = Ame.meilleurAmi(h); return u ? [u.id] : []; }, 'ami'], [/^(ennemis?|ennemies?|rival|rivale|pire_ennemi)$/, h => { const u = Ame.pireEnnemi(h); return u ? [u.id] : []; }, 'ennemi'],
    [/^(chef|cheffe|roi|reine|souverain|souveraine|dirigeant)$/, h => { const v = villageDe(h), r = royDe(h); return v ? [v.chef || (r && r.souverain)] : []; }, 'chef'],
    [/^(voisins?|voisines?)$/, h => voisinage(h), 'voisin'], [/^(amoureux|amoureuse|bien_aime|bien_aimee|fiance|fiancee|amour)$/, h => [h.amour && h.amour.v > 0.1 ? h.amour.id : h.conjoint], 'amoureux'],
    [/^(famille|proches|tiens)$/, h => [h.conjoint, ...h.enfants, h.mere, h.pere].filter(id => G.habs.has(id)), 'famille'], [/^grand_mere$/, h => grands(h, 'mere'), 'grand-mère'], [/^grand_pere$/, h => grands(h, 'pere'), 'grand-père'], [/^petits_enfants$/, h => h.enfants.flatMap(id => { const e = G.habs.get(id); return e ? e.enfants : []; }), 'petits-enfants']
  ];
  const fiche = id => G.habs.get(id) || G.morts.get(id);
  const sexeDe = id => (fiche(id) || {}).sexe;
  const fratrie = (h, s) => { const r = new Set(); for (const p of [h.mere, h.pere]) { const u = fiche(p); if (u) for (const id of u.enfants || []) if (id !== h.id && sexeDe(id) === s) r.add(id); } return [...r].filter(id => fiche(id)); };
  const voisinage = h => { let b = null, m = 1e9; const v = villageDe(h); if (v) for (const id of v.membres) { const u = G.habs.get(id); if (u && u !== h && estAdulte(u) && !Ame.parente(h, u)) { const d = dist2(u.x, u.y, h.x, h.y); if (d < m) { m = d; b = u; } } } return b ? [b.id] : []; };
  const grands = (h, k) => [h.mere, h.pere].map(id => fiche(id)).filter(Boolean).map(u => u[k]).filter(id => fiche(id));
  const COMPOSES = [[['meilleur', 'ami'], 'meilleur_ami'], [['meilleure', 'amie'], 'meilleur_ami'], [['pire', 'ennemi'], 'pire_ennemi'], [['pire', 'ennemie'], 'pire_ennemi'], [['grand', 'mere'], 'grand_mere'], [['grand', 'pere'], 'grand_pere'], [['petits', 'enfants'], 'petits_enfants'], [['bien', 'aime'], 'bien_aime'], [['bien', 'aimee'], 'bien_aimee']];

  function nommes(h) { // les prénoms connus, du plus proche au plus lointain
    const N = new Map();
    const voir = (u, w) => { const p = plat(u.prenom), x = N.get(p); if (!x || x[1] < w) N.set(p, [u, w]); };
    for (const u of G.habs.values()) if (u !== h && u.ame) voir(u, Ame.parente(h, u) ? 40 : u.vil && u.vil === h.vil ? 25 : h.ame.liens[u.id] ? 18 : 1);
    for (const m of G.morts.values()) voir(m, [h.pere, h.mere, h.veuf, h.conjoint, h.ame.dernierDeuil].includes(m.id) || h.enfants.includes(m.id) ? 22 : 0.5);
    return N;
  }

  // remplace chaque mention d'une personne par @k ; rend la liste des personnes
  function reperer(h, J, ctx) {
    const P = [], N = nommes(h), moiMeme = plat(h.prenom);
    const poser = (t, ids, o = {}) => { ids = ids.filter(id => fiche(id)); t.m = '@' + P.length; t.l = t.m; t.per = P.length; t.v = ''; P.push(Object.assign({ ids, id: ids[0] || 0 }, o)); return t; };
    // les mots composés d'abord
    for (let k = 0; k < J.length - 1; k++) for (const [a, b] of COMPOSES) if (J[k].m === a[0] && J[k + 1].m === a[1] && !J[k].ponct) { J[k].m = b; J.splice(k + 1, 1); break; }
    for (let k = 0; k < J.length; k++) {
      const t = J[k]; if (t.ponct || t.m[0] === '§') continue;
      const av = J[k - 1] ? J[k - 1].m : '';
      // « tout le monde », « les gens »
      if (t.m === 'tout' && J[k + 1] && J[k + 2] && ['le', 'l'].includes(J[k + 1].m) && /^(monde|village|royaume|peuple)$/.test(J[k + 2].m)) { J.splice(k + 1, 2); poser(t, [], { tous: true }); continue; }
      if (/^(les|aux|des)$/.test(av) && /^(gens|autres|villageois|habitants|villageoises|tiens)$/.test(t.m)) { poser(t, [], { tous: true, art: av }); if (av === 'les') { J.splice(k - 1, 1); k--; } continue; }
      if ((t.m === 'tous' || t.m === 'toutes') && (/^(a|pour|avec)$/.test(av) || !J[k + 1]) && !(J[k + 1] && /^(les|tes)$/.test(J[k + 1].m))) { poser(t, [], { tous: true }); continue; }
      if (t.m === 'tous' && J[k + 1] && J[k + 1].m === 'les' && J[k + 2] && /^(autres|gens|habitants|villageois)$/.test(J[k + 2].m)) { J.splice(k + 1, 2); poser(t, [], { tous: true }); continue; }
      if (/^(a|aux|les|des)$/.test(av) && /^(enfants|petits|gamins)$/.test(t.m) && !/^(tes|vos)$/.test(av)) { const v = villageDe(h), l = v ? membresDe(v).filter(u => estEnfant(u) && !estBebe(u)).map(u => u.id) : []; if (av === 'les' || av === 'aux') { poser(t, l, { groupe: 'enfants' }); if (av === 'les') { J.splice(k - 1, 1); k--; } continue; } }
      // « ta mère », « mon fils »
      const pos = /^(ton|ta|tes|votre|vos)$/.test(av) ? 'toi' : /^(mon|ma|mes)$/.test(av) ? 'moi' : /^(son|sa|ses|leur|leurs)$/.test(av) ? 'lui' : /^(le|la|au|du)$/.test(av) && /^(chef|cheffe|roi|reine)$/.test(t.m) ? 'toi' : '';
      if (pos) {
        const r = RELATIONS.find(x => x[0].test(t.m));
        const avant = J[k - 2] ? J[k - 2].m : '', attribut = J[k - 2] && J[k - 2].per !== undefined && J[k - 3] && J[k - 3].m === 'de' || /^(es|etre|serai|sera|seras|devien\w*|devenir|sois|nomme)$/.test(avant) || avant === 'suis' && J[k - 3] && J[k - 3].m === 'je' || /^(pas|plus)$/.test(avant) && J[k - 3] && /^(est|es|suis|sera)$/.test(J[k - 3].m);
        if (r && !(attribut && pos !== 'lui')) {
          if (pos === 'moi') { t.m = 'mien'; t.rel = r[2]; J.splice(k - 1, 1); k--; continue; }
          let de = h;
          if (pos === 'lui') { const q = [...P].reverse().find(x => x.id) || (ctx.recents && ctx.recents.length ? { id: ctx.recents[0] } : null); de = q && G.habs.get(q.id); if (!de) continue; }
          // un prénom suit : « ta fille Emma », « ton frère Paul »
          const suite = J[k + 1] && !J[k + 1].ponct && N.get(J[k + 1].m);
          if (suite && J[k + 1].maj) { J.splice(k - 1, 1); k--; t.per = P.length; P.push({ ids: [suite[0].id], id: suite[0].id, rel: r[2] }); t.m = t.l = '@' + t.per; J.splice(k + 1, 1); continue; }
          let ids = r[1](de).filter(id => id && fiche(id)); const viv = ids.filter(id => G.habs.has(id)); if (viv.length && r[2] !== 'conjoint') ids = viv;
          const plur = /s$/.test(t.m) && t.m !== 'fils' || r[2] === 'parents' || r[2] === 'famille' || av === 'tes' || av === 'vos';
          if (av === 'au' || av === 'du') J[k - 1].m = av === 'au' ? 'a' : 'de'; else { J.splice(k - 1, 1); k--; } poser(t, plur ? ids : ids.slice(0, 1), { rel: r[2], vide: !ids.length, plur, mot: t.o || t.m }); continue;
        }
      }
      // un prénom
      const n = N.get(t.m);
      if (t.m === moiMeme && !(n && n[1] > 20 && !J[k + 1]?.ponct && k > 0)) { const seul = J[k + 1] && J[k + 1].ponct; if (!/^(a|de|avec|chez|pour|voir|eviter|evite|protege|aime|epouse|comme|sur|contre)$/.test(av) && (k === 0 || seul || k === J.length - 1 || /^(,|bonjour|salut|coucou|bonsoir|merci|pardon|bravo|adieu)$/.test(av))) { J.splice(k, 1); if (J[k] && J[k].m === ',') J.splice(k, 1); k--; continue; } poser(t, [h.id], { soi: true }); continue; }
      if (n && !(ORDINAIRES.has(t.m) && ((DET.has(av) && !(t.maj && /^(de|d|a|aupres)$/.test(av))) || !t.maj)) // « soin de Lise » : une majuscule après « de », c'est quelqu'un
         && !(FORMES.has(t.m) && !t.maj && !['a', 'avec', 'chez', 'de', 'pour', 'et'].includes(av)) && !(MOTS.has(t.m) && !t.maj)) {
        const f = J[k + 1] && plat(n[0].nom) === J[k + 1].m; poser(t, [n[0].id]); if (f) J.splice(k + 1, 1); continue;
      }
      // un prénom mal écrit
      if (!n && t.m.length >= 4 && !FORMES.has(t.m) && !MOTS.has(t.m)) { let b = null, bd = t.m.length >= 7 ? 3 : 2; for (const [p, x] of N) if (x[1] >= 12 && Math.abs(p.length - t.m.length) < 2) { const d = distance(t.m, p, bd - 1); if (d < bd && (t.m[0] === p[0] || p.length > 6) && (d > 1 || fautePlausible(t.m, p))) { bd = d; b = x[0]; } } if (b) { poser(t, [b.id]); continue; } }
    }
    // les villages
    for (const v of G.vils.values()) { const w = plat(v.nom).split(/[^a-z0-9]+/).filter(Boolean); for (let k = 0; k + w.length <= J.length; k++) if (w.every((x, i) => J[k + i].m === x || (w.length === 1 && x.length > 5 && distance(J[k + i].m, x, 1) <= 1))) { J.splice(k, w.length, { m: '#v', l: '#v', vil: v.id }); ctx.vil = v.id; } }
    for (const t of J) if (!t.ponct && t.per === undefined && t.m[0] !== '#') t.m = corriger(t.m);
    return P;
  }

  // « lui », « elle », « la », « les » → la personne dont on vient de parler
  function pronoms(h, J, P, ctx) {
    const dernier = (sexe, plur, k, objet) => {
      const l = []; for (let i = k - 1; i >= 0; i--) if (J[i].per !== undefined) l.push(...P[J[i].per].ids);
      for (const id of ctx.recents || []) l.push(id);
      const a = J[k - 1] && J[k - 1].m === 'ne' ? J[k - 2] : J[k - 1], sujet = objet && a && a.per !== undefined ? P[a.per].ids : []; // « Paul l'aime » : « l' » n'est pas Paul
      const f = [...new Set(l)].filter(id => id !== h.id && fiche(id) && !sujet.includes(id));
      if (plur) return f.length > 1 ? f.slice(0, 4) : f;
      const x = f.find(id => !sexe || sexeDe(id) === sexe); return x ? [x] : [];
    };
    for (let k = 0; k < J.length; k++) {
      const t = J[k]; if (t.ponct || t.per !== undefined) continue;
      const s = J[k + 1], av = J[k - 1]; let sexe = '', plur = false, ok = false;
      if (t.m === 'il' || t.m === 'elle' || t.m === 'ils' || t.m === 'elles') {
        const s2 = s && (s.m === 'ne' || s.m === 'n') ? J[k + 2] : s;
        if (t.m === 'il' && s2 && (['falloir', 'pleuvoir'].includes(s2.v) || s2.m === 'y' || /^neige/.test(s2.m) || (s2.v === 'aller' && J[J.indexOf(s2) + 1] && (['pleuvoir', 'falloir'].includes(J[J.indexOf(s2) + 1].v) || /^(neiger|y|faire|geler)$/.test(J[J.indexOf(s2) + 1].m))) || (['etre', 'faire'].includes(s2.v) && J.slice(J.indexOf(s2) + 1, J.indexOf(s2) + 3).some(z => /^(temps|tard|tot|important|possible|froid|chaud|beau|nuit|jour|midi|moche|mauvais|quelle|bon|minuit)$/.test(z.m))))) continue;
        if (t.trait && av && av.v && !(av.v === 'aller')) { /* « aime-t-elle » */ }
        ok = true; sexe = t.m.startsWith('elle') ? 'f' : 'h'; plur = t.m.endsWith('s');
      } else if (t.m === 'lui' || t.m === 'eux') { ok = true; plur = t.m === 'eux'; }
      else if (t.m === 'leur') { ok = (s && s.v) || t.trait || !s || s.ponct; plur = true; }
      else if (t.m === 'le' || t.m === 'la' || t.m === 'l' || t.m === 'les') {
        const verbeApres = s && s.v && !(s.m in AUSSI_NOMS && !(av && SUJETS_PRON.has(av.m))) && !(s.inf && s.m in AUSSI_NOMS);
        if (/à/i.test(t.o || '') || (!verbeApres && av && /^(etre|rester|aller|venir|passer|voila)$/.test(av.v || av.m) && !t.trait)) continue;
        const finie = !s || s.ponct || /^(a|et|puis|pour|maintenant|demain|vite|de|dans|avec|toujours|pas|plus|parce|car|si|chez|que|mais|en|ce|tout|tranquille|un|une|§poli|bien|dormir|partir|vivre|faire|voir|seul|seule)$/.test(s.m);
        ok = !!(verbeApres || (av && av.v && (t.trait || finie)));
        if (ok && t.m !== 'les') { const vb = verbeApres ? s.v : av.v; if (t.m !== 'la' && ['faire', 'savoir', 'promettre', 'jurer', 'vouloir', 'penser', 'esperer', 'refaire', 'repeter'].includes(vb) || (t.m !== 'la' && vb === 'dire')) { t.m = t.l = 'ca'; continue; } }
        sexe = t.m === 'la' ? 'f' : t.m === 'le' ? 'h' : ''; plur = t.m === 'les';
        if (ok && av && av.v === 'laisser') ok = true;
      }
      if (!ok) continue;
      let ids = dernier(sexe, plur, k, !/^(il|elle)s?$/.test(t.m)); if (!ids.length && plur) ids = [h.conjoint, ...h.enfants].filter(id => G.habs.has(id));
      if (!ids.length) { t.inconnu = true; t.l = sexe === 'f' ? 'elle' : 'il'; continue; }
      t.m = t.l = '@' + P.length; t.per = P.length; P.push({ ids, id: ids[0], pron: true, plur });
    }
  }

  // ================= 4. découper en propositions =================
  const FILLERS = new Set(['alors', 'bon', 'eh', 'he', 'hey', 'tiens', 'allez', 'donc', 'euh', 'hein', 'ok', 'voila', 'ah', 'oh', 'ben', 'bah', 'mais', 'et', 'puis', 'ensuite', 'apres', 'enfin', 'surtout', 'aussi', 'juste', 'simplement', 'maintenant', 'plutot', 'dorenavant', 'desormais', 'aujourd', 'hui', 'demain', 'vraiment', 'franchement', 'd', 'd_accord', 'd_abord', 'tu_sais', 'ce_soir', 'demain_']);
  const SALUTS = /^(bonjour|salut|coucou|bonsoir|hello|yo|ohe|hey)$/;
  const lemme = l => ' ' + l.filter(t => !t.ponct).map(t => t.l || t.m).join(' ') + ' ';
  function debutDeClause(J, k) { // ce qui suit « et » ou une virgule ouvre-t-il une nouvelle proposition ?
    while (J[k] && !J[k].ponct && /^(puis|ensuite|apres|alors|aussi|surtout|si|et)$/.test(J[k].m)) k++;
    const t = J[k], s = J[k + 1]; if (!t) return false;
    if (/^(je|tu|on|nous|ne|n|il|elle|ce|ca|§estceque|§questceque|promettre|arrete|pourquoi|comment|sinon)$/.test(t.m) || /^@/.test(t.m) && s && (s.v || /^(te|ne|se|me|a|est)$/.test(s.m))) return true;
    if (/^(le|la|les|l|un|une|ton|ta|tes|mon|ma|mes)$/.test(t.m) && s && !s.v && [J[k + 2], J[k + 3]].some(x => x && x.v && !x.inf && !x.part)) return true; // « , la guerre ne mène à rien »
    if (t.m === 'toi' && (!s || s.ponct)) return true; // « , et toi ? »
    return !!t.v && !t.part && (t.imp || t.inf);
  }
  function propositions(J) { // → [{ j: mots, lien: '' | 'raison' | 'sinon' | 'si' | 'pour', q: question, exc }]
    const R = []; let cur = [], lien = '';
    const fermer = (q, exc) => { while (cur.length && cur[cur.length - 1].ponct) cur.pop(); if (cur.some(t => !t.ponct)) R.push({ j: cur, lien, q: !!q, exc: !!exc }); cur = []; lien = ''; };
    for (let k = 0; k < J.length; k++) {
      const t = J[k], s = J[k + 1];
      if (t.ponct) {
        if (t.m === '?') { fermer(true); continue; } if (t.m === '!') { fermer(false, true); continue; } if (t.m === '.' || t.m === ';') { fermer(); continue; }
        if (t.m === ',') { if (lien === 'si' || debutDeClause(J, k + 1)) fermer(); continue; } if (t.m === ':') { if (debutDeClause(J, k + 1) && !/^(je|il|elle|on)$/.test(J[k + 1].m)) fermer(); else cur.push({ m: 'que', l: 'que', deux: true }); continue; } continue;
      }
      if (t.m === 'parce' || t.m === 'car' && cur.length || t.m === 'puisque' || (t.m === 'vu' && s && s.m === 'que')) { if (cur.length) fermer(); lien = 'raison'; if (s && s.m === 'que') k++; continue; }
      if (t.m === 'pour' && s && s.m === 'que' || t.m === 'afin') { fermer(); lien = 'pour'; k++; continue; }
      if (t.m === 'sinon') { fermer(); lien = 'sinon'; continue; }
      if (t.m === 'ou' && s && /^(je|alors|bien|sinon)$/.test(s.m) && cur.length > 1) { fermer(); lien = 'sinon'; if (s.m !== 'je') k++; continue; }
      if (t.m === 'si' && !cur.some(x => /^(que|quoi|qui|comment|§questceque|§estceque)$/.test(x.m)) && !cur.some(x => /^(demander|dire|savoir|voir)$/.test(x.v || '')) && !cur.some(x => x.m === 'et' || x.m === 'comme' || x.m === '§questceque') && s && /^(tu|je|@\w+|on|il|elle|jamais|la|le|les)$/.test(s.m)) { if (cur.length) fermer(); lien = 'si'; continue; }
      if (t.m === 'mais' && cur.length) { fermer(); continue; }
      if (t.m === 'et' && cur.length && !(s && s.m === 'si') && !(s && s.m === 'toi') && debutDeClause(J, k + 1)) { fermer(); continue; }
      if ((t.m === 'puis' || t.m === 'ensuite') && cur.length && debutDeClause(J, k + 1)) { fermer(); continue; }
      if (t.m === 'alors' && lien === 'si') { fermer(); continue; }
      if (lien === 'si' && cur.length > 2 && /^(tu|je)$/.test(t.m) && !(cur[cur.length - 1].m === 'que')) fermer(); // « si tu montes là-haut tu verras »
      cur.push(t);
    }
    fermer();
    for (let k = R.length - 1; k >= 0; k--) if (R[k].lien === 'si' && R.length > 1 && /^ tu (vouloir|pouvoir|y tenir)( bien)? $/.test(lemme(R[k].j))) R.splice(k, 1); // « si tu veux » ne dit rien de plus
    return R;
  }

  // ================= 5. le sens =================
  const P_ = '@\\d+';
  const METIERS_MOTS = [['bucheron', /bucheron/], ['cueilleur', /cueilleur/], ['fermier', /fermier|paysan|agriculteur|laboureur|cultivateur/], ['pecheur', /pecheur/], ['chasseur', /chasseur/], ['mineur', /mineur/], ['batisseur', /batisseur|macon|charpentier|architecte|constructeur/], ['forgeron', /forgeron/], ['pretre', /pretre|moine/], ['soldat', /soldat|guerrier|combattant|militaire|chevalier|(un|une|le|la) garde /]];
  const METIERS_VERBES = [['pecheur', / pecher /], ['chasseur', / chasser(?! @)/], ['mineur', / (miner|piocher|creuser) | aller .*mine /], ['bucheron', / (couper|bucheronner) (?!@)| chercher (du |le |de )?bois /], ['forgeron', / forger /], ['batisseur', / (construire|batir|reparer|reconstruire) /], ['cueilleur', / (cueillir|ramasser)(?!.*fleur)/], ['fermier', / (cultiver|semer|labourer|moissonner|recolter) | aux? champ /], ['soldat', / patrouiller | (garder|surveiller|defendre) (le|la|les) (village|porte|mur|frontiere)| monter la garde /]];
  const TRAITS_MOTS = [['courageux', /courageux|brave|bravoure|vaillant|hardi|ton courage|du courage|de courage|temeraire/], ['peureux', /peureux|lache|trouillard|froussard|poule mouillee/], ['travailleur', /travailleur|serieux|bosseur|applique/], ['paresseux', /paresseux|faineant|feignant|flemmard|mou /], ['sage', /sage|raisonnable|prudent|reflechi|patient|intelligent|malin/], ['bagarreur', /bagarreur|violent|agressif|brutal/], ['pacifique', /pacifique|doux|calme|pacifiste|non violent/],
    ['genereux', /genereux|gentil|bon |attentionne|bienveillant|aimable/], ['joyeux', /joyeux|gai |heureux|drole|souriant|content|positif|optimiste/], ['grincheux', /grincheux|grognon|raleur|ronchon|desagreable/], ['bavard', /bavard|sociable|ouvert/], ['solitaire', /solitaire|discret|silencieux/], ['romantique', /romantique|tendre/], ['ambitieux', /ambitieux/], ['curieux', /curieux|aventurier/], ['habile', /habile|adroit|doue|talentueux/], ['pieux', /pieux|croyant/], ['reveur', /reveur/], ['gourmand', /gourmand|goinfre|glouton/], ['robuste', /robuste|costaud|solide|fort /], ['fragile', /fragile|faible/], ['rapide', /rapide/]];
  const BETES = [['zombie', /zombi|mort vivant|morts vivants|revenant|horde/], ['loup', /loup/], ['ours', /ours/], ['cerf', /cerf|biche/], ['lapin', /lapin|lievre/], ['mouton', /mouton|brebis|agneau/], ['poule', /poule|coq/]];
  const tirer = (T, s) => { const x = T.find(e => e[1].test(s)); return x ? x[0] : ''; };
  const DIRECTIONS = [['nord', / nord |(en|la) haut /], ['sud', / sud |(en|la) bas (?!moi)/], ['est', /( a l | l |vers l )est | droite /], ['ouest', / ouest | gauche /]];
  const MANIES_MOTS = [['poules', /poule/], ['chante', /chanter/], ['cailloux', /caillou/], ['etoiles', /etoile/], ['ombres', /ombre/], ['rire', / rire /], ['flute', /flute/], ['tambour', /tambour/], ['danse', /danser/], ['lune', / lune /], ['soupe', /soupe/], ['lapins', /lapin/], ['proverbes', /proverbe/], ['exagere', /exagerer/], ['retard', /retard/], ['echarpe', /echarpe/], ['seul', /parler (tout )?seul/], ['excuse', /arbre/]];

  // enveloppes d'un ordre : ce qu'on dit autour de l'action elle-même
  const ENVELOPPES = [
    [/^ (§estceque )?tu (vouloir|aimer|souhaiter|desirer|rever de|avoir envie de) (?=(ne |te |@\d+ |y |en )*[a-z]+(er|ir|re|oir) )/, { envie: 1, ordre: 1, question: 1 }],
    [/^ (§estceque )?tu (pouvoir|vouloir bien|devoir|aller devoir|ferais|avoir a|avoir (l )?intention de|aller) (?=(ne |te |@\d+ |y |en |me |lui |leur |ca |l )*[a-z]+(er|ir|re|oir) )/, { ordre: 1 }],
    [/^ (pouvoir|vouloir) tu (bien )?(?=(ne |te |@\d+ |y |en |me |ca )*[a-z]+(er|ir|re|oir) )/, { ordre: 1, poli: 1 }],
    [/^ (il )?falloir (absolument |vraiment )?que tu /, { ordre: 1 }], [/^ (il )?falloir (absolument |vraiment )?(?=(ne pas |te |@\d+ |y |ca )*[a-z]+(er|ir|re|oir) )/, { ordre: 1 }], [/^ il etre (grand )?temps (que tu|de) /, { ordre: 1 }],
    [/^ tu (faire|feras) (mieux|bien) de /, { ordre: 1 }], [/^ tu ne (devoir|pouvoir) (pas|plus|jamais) (?=(te |@\d+ |y |en |ca )*[a-z]+(er|ir|re|oir) )/, { ordre: 1, neg: 1 }], [/^ tu avoir (tout )?interet a /, { ordre: 1 }], [/^ tu ne avoir que a /, { ordre: 1 }], [/^ (ce|ca) etre (bien |mieux |mieux |bon )?(si|que) tu /, { ordre: 1 }],
    [/^ je (te )?(vouloir|souhaiter|aimer|exiger|ordonner|demander|preferer|desirer|attendre|esperer)( bien| vraiment| tant| beaucoup| te)* (de toi )?que tu /, { ordre: 1 }], [/^ je (vouloir|aimer|souhaiter|adorer)( bien| vraiment)* te voir /, { ordre: 1 }],
    [/^ je te (demander|ordonner|conseiller|supplier|prier|proposer|recommander|commander|implorer) de /, { ordre: 1 }], [/^ je te (interdire|defendre) de /, { ordre: 1, neg: 1 }], [/^ je ne (te )?vouloir (pas|plus) que tu /, { ordre: 1, neg: 1 }], [/^ je (te )?compter sur toi pour /, { ordre: 1 }],
    [/^ (il )?falloir que (quelqu_un|on|nous) /, { ordre: 1 }], [/^ (et )?si (on|nous) (?=\S)/, { ordre: 1, suggere: 1 }], [/^ (et )?si tu (?=\S)/, { ordre: 1, suggere: 1 }], [/^ pourquoi (tu )?(ne )?pas (?=[a-z]+(er|ir|re|oir) )/, { ordre: 1, suggere: 1 }], [/^ pourquoi tu (?=ne )(?=.* pas )/, { ordre: 1, suggere: 1, denie: 1 }],
    [/^ ne oublier (pas|jamais) (de )?(?=(te |@\d+ )*[a-z]+(er|ir|re|oir) )/, { ordre: 1 }], [/^ (penser|tacher|essayer|tenter|commencer|continuer|recommencer|accepter|oser|apprendre toi|mettre toi|mettre te|te mettre|depecher toi|te depecher|occuper toi|songer|veiller|efforcer toi|engager toi|decider toi) (a|de) (?=(ne |te |@\d+ |y )*[a-z]+(er|ir|re|oir) )/, { ordre: 1 }], [/^ (montrer|prouver)( moi| me| a @\d+)? que tu /, { ordre: 1 }], [/^ (penser|oser|aller|venir|courir|partir|retourner) (?=(te |@\d+ |y |ca |me |moi )*[a-z]+(er|ir|re|oir) )/, { ordre: 1 }], [/^ faire (en sorte|attention) (de|a|que) (tu )?(?!toi|@)/, { ordre: 1 }], [/^ tu (ne )?avoir (jamais |deja )?(penser|songer|envisager) (a|de) /, { ordre: 1, suggere: 1, envie: 1 }],
    [/^ (moi )?(promettre|jurer)( moi| me| le moi)? (de|que tu|que) /, { ordre: 1, promesse: 1 }], [/^ (tu )?(me )?(promettre|jurer)( moi| me)? (de|que tu) /, { ordre: 1, promesse: 1 }], [/^ (donner|faire)( moi| me) (ta parole|le serment|la promesse) (de|que tu) /, { ordre: 1, promesse: 1 }],
    [/^ (tu )?(devoir )?(arreter|cesser|eviter|refuser|renoncer|abstenir toi)( toi)? (de|a) /, { ordre: 1, neg: 1 }], [/^ (tu )?ne (plus|pas|jamais) (?=(te |@\d+ |y |en |ca )*[a-z]+(er|ir|re|oir) )/, { ordre: 1, neg: 1 }], [/^ interdiction de /, { ordre: 1, neg: 1 }], [/^ plus (jamais |question )de /, { ordre: 1, neg: 1 }]
  ];

  // --- les actions : ce qu'on peut demander à quelqu'un --- [id, motif, extra(s, o)]
  const Q = '(@\\d+)';
  const R_ = (s, f) => new RegExp(s, f);
  const ACTIONS = [
    ['parler_a', R_(` (plus|davantage|mieux|moins) (de )?(attention|temps|present).* ${Q}`)], ['garder_secret', / (garder|tenir) .*secret|(dire|repeter|raconter) (rien|a personne)| parler a personne/], ['caractere', / quelqu_un de (important|grand|celebre|connu|bien)/, (s, o) => { o.p.trait = 'ambitieux'; o.p.force = 1; }], ['emmenager', / (vivre|habiter|installer|aller) .*(autre|nouveau) (village|endroit|pays|region)/], ['quitter_village', / loin d(e)? ici| ailleurs $/],
    ['entrainer', / apprendre a (nager|courir|grimper|battre|combattre|defendre|resister)/], ['danser', / (faire|organiser|aller a) (la |une |de la )?fete| celebrer /], ['metier', / (battre|combattre|lutter) .*(pour|avec) .*(village|peuple|royaume|famille|roi|pays)/, (s, o) => { o.p.metier = 'soldat'; }], ['chef', / prendre (sa|la|leur) place/],
    ['proteger', R_(` (confier|prendre soin) .*${Q}`)], ['oublier_amour', R_(` courir apres ${Q}| (tourner|traîner) autour de ${Q}`)], ['retenir', R_(` (empecher|retenir|dissuader) ${Q}`)], ['frapper', / casser .*(figure|gueule|dent|nez|tete|jambe)/], ['epargner', / (laisser|respecter) .*(animal|bete|arbre|nature|foret).*/], ['rester_village', / rester (ici|la|au village|avec (nous|eux|les tien|lui))/], ['imiter', R_(` (imiter|prendre exemple sur|faire comme|suivre l exemple de|ressembler a) .*${Q}`)],
    ['caractere', / (plaindre|raler|bouder|ronchonner|grogner) /, (s, o) => { o.p.trait = 'grincheux'; }], ['caractere', / (heros|hero|legende|exemple|modele)/, (s, o) => { o.p.trait = 'courageux'; o.p.force = 1; }], ['se_souvenir', / penser (a|aux) (@\d+|moi)/], ['changer_vie', / (trouver|donner toi|chercher) .*(but|sens|raison de vivre)/],
    ['seduire', R_(` (avouer|declarer|dire|reveler) .*(sentiment|amour|flamme).*${Q}`)], ['accorder', R_(` (reconcilier|separer|calmer|rapprocher) ${P_} (et )?${P_}| (reconcilier|separer|calmer) .*(dispute|bagarre)`)],
    ['quitter_village', /^ (partir|fuir|filer)( (avant|vite|loin|maintenant|tant que|pendant que|sans).*)? $/], ['visiter_village', / (aller|voir|visiter|passer) .*(village voisin|voisin village|autre village|prochain village)/], ['changer_vie', / faire quelque chose de (ta|ton) (vie|existence)/], ['ecouter_moi', / (ignorer|fuir|eviter|bouder) moi| repondre( moi)? $/],
    ['grenier', / (preparer|pret) .*(hiver|famine|froid)| de cote | economiser | mettre .*reserve/], ['fortifier', / (preparer|pret) .*(attaque|combat|guerre|pire|siege|bataille)/], ['mieux_vivre', / (sauver|aider|secourir|soutenir) .*(peuple|village|royaume|gens|les tien|autre)/], ['paix_guerre', / (empecher|eviter|stopper|arreter|finir) .*(guerre|massacre|combat)/],
    ['provoquer', R_(` (donner|faire) .*lecon.*${Q}`)], ['caractere', / aimer .*(prochain|autre|gens|tout le monde|@\\d+tous)|(etre|rester) (bon|gentil|genereux) avec (les|tout|tes|tous|autre)/, (s, o) => { o.p.trait = 'genereux'; }], ['aider', / (rendre|etre|montrer) (toi )?utile/],
    ['changer_vie', / changer (de |ta |ton )?(vie|existence|air)| (tout recommencer|repartir de zero|refaire ta vie)/], ['quitter_metier', / (trouver|chercher|prendre|apprendre|faire) .*(autre|meilleur|nouveau|vrai) .*(metier|travail|chose de ta vie)/], ['reposer_plus', / (prendre|partir en|poser) .*(vacance|conge|repos)| lever le pied/], ['sobre', / (boire|fumer)(?! (de l )?eau)/], ['etudier', / (apprendre|lire|etudier) (a )?(lire|ecrire|compter|livre|lettre)| aller a l ecole/],
    ['grenier', / (trouver|chercher|ramener|rapporter|aller chercher) .*(manger|nourriture|vivre|provision)/], ['metier', / prendre (les|ton|une|ta) (arme|lance|epee)/, (s, o) => { o.p.metier = 'soldat'; }], ['emmenager', / venir (vivre|habiter|installer|t installer) (ici|la|avec|chez|parmi|dans)| emmenager ici/, (s, o) => { o.p.ici = true; }], ['eviter', R_(` (faire attention|prendre garde) a ${Q}`)],
    ['caractere', / marcher dessus| laisser (toi )?(faire|marcher)| defendre toi| tenir tete| etre un (homme|vrai)/, (s, o) => { o.p.trait = 'courageux'; o.p.force = 1; }], ['caractere', / faire confiance a (personne|tout le monde|n importe qui)/, (s, o) => { o.p.trait = 'solitaire'; o.p.force = 1; }], ['prudence', / (faire attention|prendre (bien )?soin de toi|prendre garde)( a toi)?/],
    ['suicide', / (suicider|mourir|crever) | (tuer|pendre|noyer) toi | mettre fin a (ta|tes) (vie|jour)| jeter toi (du|dans|de) /],
    ['vol', / voler (?!haut|au|dans)| derober /], ['bruler', / (bruler|incendier) | mettre le feu /],
    ['arene', / (battre|combattre|entrer|monter|descendre|aller|participer|defier|affronter|inscrire|gagner|triompher|briller) .*(arene|tournoi|joute|gradin)| (devenir|etre) .*champion/],
    ['evader', / (evader|enfuir|echapper|liberer|sauver) toi | (prendre la fuite|sortir de prison)/], ['liberer', / (liberer|relacher|delivrer|detacher) | ouvrir .*(geole|cage|prison)| (rendre|donner) .*liberte| laisser partir .*(prisonnier|captif|@\d+)/],
    ['chasser_bete', / (tuer|abattre|chasser|combattre|eliminer|attaquer|affronter|repousser) .*(zombi|mort vivant|morts vivants|revenant|loup|ours|cerf|lapin|mouton)/, (s, o) => { o.p.bete = tirer(BETES, s); }],
    ['tuer', / (tuer|assassiner|massacrer|egorger|eliminer|empoisonner|etrangler|abattre) /],
    ['epouser', R_(` (epouser|marier) .*${Q}| demander .*${Q} en mariage| demander la main (de|a) ${Q}| faire de ${Q} ta (femme|mari)`)],
    ['message', / (dire|annoncer|repeter|prevenir|avertir|transmettre|expliquer|avouer|rappeler|demander(?! (@\d+ )?pardon)|crier|informer) .*(@\d+|village|ennemi)/],
    ['venger', / venger (toi )?/], ['chercher_amour', / (marier|remarier) | trouver .*(amour|femme|mari|quelqu_un|personne)| tomber amoureux (?!de @)| chercher .*(amour|femme|mari)|(trouver|chercher) toi /],
    ['seduire', R_(` (seduire|draguer|courtiser|charmer|conquerir) .*${Q}| faire la cour| declarer .*(${P_}|amour|flamme)| avouer .*amour| tomber amoureux de ${Q}| offrir ton coeur`)],
    ['separer', R_(` (quitter|divorcer|separer|larguer|plaquer) .*${Q}| divorcer `)], ['oublier', R_(` oublier .*(${P_}|chagrin|passe|peine|tristesse|dispute|querelle|rancune|deuil|histoire|tout ca|probleme)| tourner la page| faire ton deuil| passer a autre chose`)],
    ['se_souvenir', / souvenir (toi )?(bien )?(de|que)| rappeler toi /], ['reconcilier', R_(` (pardonner|reconcilier|excuser) .*(${P_})| (faire|refaire) la paix (avec|a) ${Q}| demander (@\\d+ )?pardon| pardonner | (excuser|reconcilier) | enterrer la hache| faire la paix (?!avec)| faire toi pardonner`)],
    ['consoler', R_(` (consoler|reconforter|rassurer|calmer|apaiser) .*${Q}| remonter le moral`)], ['embrasser', R_(` (embrasser|enlacer|caresser|serrer) .*${Q}| (faire|donner) .*(calin|bisou|baiser)| prendre ${Q} dans (tes|ses) bras`)],
    ['offrir', R_(` (offrir|donner|apporter|faire|cueillir) .*(cadeau|fleur|bouquet|surprise)|(offrir|donner|apporter) (?!.*(manger|pain|nourriture|soupe)).*${Q}`)], ['nourrir', R_(` (nourrir|partager|alimenter) |(donner|apporter|offrir|preparer|inviter) .*(manger|pain|nourriture|soupe|repas|baie|pomme|diner|souper|table)`)],
    ['soigner', R_(` (soigner|guerir) .*${Q}| (occuper|prendre soin) .*malade| soigner `)], ['transmettre_metier', R_(` (apprendre|enseigner|transmettre|montrer (comment|le|ton) ?(metier|faire|travail)?) .*(a |au )?${Q}`), (s, o) => { o.p.metier = tirer(METIERS_VERBES, s) || tirer(METIERS_MOTS, s); }],
    ['proteger', R_(` (proteger|veiller|surveiller|defendre|garder|escorter|sauver|secourir|prendre soin|occuper|soutenir|rester|tenir compagnie) .*${Q}| ne laisser (pas|jamais|plus) ${Q} seul| (laisser|abandonner) tomber ${Q}| rendre ${Q} (plus )?(heureux|content)| faire plaisir a ${Q}`)],
    ['aider', R_(` aider .*${Q}| donner un coup de main| aider (les gens|le village|tout)`)], ['rassembler', / (rassembler|reunir|convoquer) /], ['conter', R_(` (raconter|conter|lire) .*(${P_}|enfant|village|petit)`)],
    ['ami', R_(` devenir (l |la |le |un |une |son )?ami| lier .*amitie| (etre|soyer) (plus )?(gentil|aimable|sympa|bon|doux|patient|tendre) avec ${Q}| sympathiser| faire (connaissance|ami) avec| faire toi (des|un) ami| donner sa chance| faire confiance a ${Q}| ecouter ${Q}| (laisser|donner) (une|sa|encore une|une autre|une seconde) chance a ${Q}| faire de ${Q} (ton|ta|un|une) ami| rapprocher (toi )?de ${Q}| aimer ${Q}`)],
    ['eviter', R_(` (eviter|ignorer|mefier|fuir|eloigner|craindre) .*${Q}| laisser ${Q} (tranquille|en paix|partir)| (tourner le dos|ne plus parler) `)], ['provoquer', R_(` (provoquer|insulter|gronder|engueuler|disputer|embeter|menacer|moquer|humilier) .*${Q}`)], ['frapper', R_(` (frapper|taper|cogner|battre|attaquer|gifler|bagarrer|punir) .*${Q}`)],
    ['fonder', / (fonder|creer|batir|construire) (un |ton |une |votre )?(nouveau |nouvelle )?(village|cite|ville|colonie|royaume)| partir fonder/], ['emmenager', / (vivre|habiter|installer|aller|emmenager|partir|rejoindre|demenager) .*#v| changer de village| demenager | emmenager | y (vivre|habiter|installer|aller vivre)/], ['visiter_village', / (visiter|voir) .*(#v|autre village|voisin village)/], ['quitter_village', / quitter (le|ce|ton|cet) (village|endroit)| partir (loin|d ici|de ce village|de ici|pour toujours|vivre ailleurs)| (vivre|aller|partir|habiter|installer) ailleurs | exiler | quitter tout | prendre la route/],
    ['quitter_metier', / (quitter|laisser|deserter|abandonner|changer de|lacher|ranger|poser) .*(armee|metier|travail|poste|arme)| deposer les arme| deserter | demissionner /], ['abdiquer', / (abdiquer|demissionner|laisser (ta|la) place|renoncer au pouvoir|quitter le (trone|pouvoir)|ceder .*(place|trone|pouvoir))/],
    ['chef', / (devenir|etre|nommer|presenter|proclamer) .*(chef|roi|reine|dirigeant|souverain)| prendre (le pouvoir|la tete|le controle|les chose en main)| (diriger|gouverner|commander|renverser|detroner|mener) /],
    ['metier', / (devenir|etre|faire|travailler comme|redevenir|engager|enroler|rejoindre l armee|rester) /, (s, o) => { o.p.metier = tirer(METIERS_MOTS, s) || (/ (engager|enroler) toi| (engager|enroler) | rejoindre l armee/.test(s) ? 'soldat' : ''); return !!o.p.metier; }],
    ['paix_guerre', / (arreter|finir|cesser|terminer|laisser tomber|oublier) .*guerre| faire la paix avec .*(royaume|horde|ennemi|clan)| signer .*paix| negocier /], ['guerre', / (declarer|faire|preparer|lancer|partir a|partir en) .*(guerre|attaque|bataille)| (attaquer|conquerir|envahir|assieger|piller) | armer | aiguiser /], ['fortifier', / (fortifier|barricader|proteger|defendre) .*(village|maison|ville|toi)?| (construire|batir|elever) .*(mur|muraille|rempart|palissade|tour)/], ['mieux_vivre', / vivre (mieux|en paix)| (nourrir|cultiver) .*village/],
    ['enfant', / (faire|avoir|vouloir|donner|adopter) .*(enfant|bebe|petit|famille|gosse|descendance)| agrandir la famille| devenir (pere|mere|parent|papa|maman)| fonder .*famille/],
    ['reve', / (realiser|suivre|poursuivre|accomplir|vivre|croire (en|a)) (a |en )?(ton|tes|le|son) reve| aller au bout de (ton|tes) reve/], ['abandon_reve', / (abandonner|oublier|laisser|renoncer a) (ton|tes) reve/], ['changer_reve', / rever (de|a|que) /],
    ['caractere', / (confiance en toi|croire en toi|affirmer toi|relever la tete|etre fier)/, (s, o) => { o.p.trait = 'courageux'; }],
    ['prier_toujours', / prier | venerer | agenouiller | adorer moi | a genou /], ['croire', / (croire|avoir) (plus |davantage |toujours )?(moi|en moi|confiance|la foi|foi)| faire moi confiance| croire (moi|en moi|ca)/], ['ecouter_moi', / ecouter (moi|bien|ca)| obeir /],
    ['geste', / (faire|envoyer|donner)( moi| me)? (un |une )?(signe|coucou|sourire|grimace|bisou)| (sourire|saluer) (moi)?| regarder (moi|en haut|le ciel|en l air)| lever (les yeux|la tete|le bras|la main)| tourner toi| applaudir /, (s, o) => { o.p.geste = /sourire/.test(s) ? 'sourire' : /regarder|yeux|tete/.test(s) ? 'ciel' : /tourner/.test(s) ? 'tourne' : /applaudir/.test(s) ? 'applaudit' : 'coucou'; }],
    ['sommet', / (montagne|sommet|colline|tout en haut)/], ['mer', / (mer|plage|ocean|bout du monde|rivage)/], ['tombe', R_(` (aller|voir|visiter|fleurir|recueillir|prier|pleurer) .*(tombe|cimetiere)| sur la tombe`)], ['temple', / (temple|sanctuaire)/], ['etoiles', / (compter|regarder|voir|observer|contempler) .*(etoile|lune)/], ['contempler', / (contempler|admirer|regarder) .*(coucher|soleil|paysage|eau|nuage|horizon)/],
    ['cueillir_fleur', / cueillir .*fleur/], ['bonhomme', /bonhomme/], ['apprivoiser', / (apprivoiser|adopter) | (trouver|prendre|caresser|avoir) .*(animal|bete|loup|cerf|mouton|lapin|chien|chat)/, (s, o) => { o.p.bete = tirer(BETES, s); }], ['planter', / planter /],
    ['foret', / (foret|dans les bois)/], ['rentrer', / rentrer | (aller|retourner|rester|revenir) (chez (toi|soi)|a la maison|dans ta maison)/], ['grenier', / (remplir|approvisionner) .*grenier| (faire|preparer|amasser|stocker|garder|mettre) .*(reserve|provision|stock)| penser a l hiver/, null],
    ['cacher', / cacher | (mettre|abriter) toi (a l abri|en securite)| abriter | mettre a l abri | sauver toi | fuir | enfuir | aller te cacher/], ['eteindre', / eteindre .*(feu|incendie)/],
    ['inventer', / (inventer|decouvrir|etudier|chercher|trouver|reflechir|apprendre|fabriquer|faire|construire|penser) /, (s, o) => !!(o.p.savoir = savoirDe(s))],
    ['manger', / (manger|dejeuner|diner|gouter|grignoter) /], ['dormir', / (dormir|coucher|sieste|allonger) /], ['reposer', / (reposer|detendre|asseoir|pause|souffler|respirer|ralentir) | prendre (du repos|ton temps)/], ['danser', / danser /], ['musique', / (jouer|faire) .*(musique|flute|tambour|air)| jouer de /], ['chanter', / chanter /], ['jouer', / (jouer|amuser) /], ['sauter', / sauter /], ['courir', / (courir|depecher) /],
    ['entrainer', / (entrainer|muscler|exercer) | (battre|combattre|bagarrer) $/], ['patrouiller', / patrouiller | monter la garde/],
    ['metier', / (pecher|chasser|miner|piocher|creuser|couper|chercher|forger|construire|batir|reparer|cueillir|ramasser|cultiver|semer|labourer|moissonner|recolter) | aux? champ /, (s, o) => { o.p.metier = tirer(METIERS_VERBES, s); o.p.tache = true; return !!o.p.metier; }],
    ['plus_travailler', / travailler (plus|davantage|mieux|dur|encore|beaucoup)| (mettre toi|remettre toi) au travail/], ['travailler', / (travailler|bosser|travail) /],
    ['caractere', / (etre|devenir|montrer|rester|garder|avoir|soyer|prendre) /, (s, o) => { o.p.trait = tirer(TRAITS_MOTS, s + ' '); return !!o.p.trait; }], ['caractere', / (sourire|rire) (plus|davantage)| rire | profiter (de la vie|bien)?| amuser toi /, (s, o) => { o.p.trait = 'joyeux'; }],
    ['parler_a', R_(` (parler|discuter|voir|visiter|ramener|rejoindre|retrouver|rencontrer|trouver|chercher|saluer|suivre|aller|approcher|ecouter|passer|jouer|danser|manger|promener|marcher|remercier|inviter|appeler|accompagner|feliciter|encourager) .*${Q}`)], ['parler_a', / parler (aux|a|avec) (gens|quelqu_un|autres)| faire (toi )?des ami| sociabiliser| sortir de chez toi/],
    ['explorer', / (explorer|voyager|partir|promener|balader|decouvrir le monde|voir le monde|sortir|aller) /, (s, o) => { o.p.dir = tirer(DIRECTIONS, s); return true; }], ['taire', / taire /], ['attendre', / (attendre|patienter|rester|bouger|arreter) /], ['venir', / (venir|approcher|monter|rejoindre|descendre) /], ['reveiller', / (reveiller|lever|debout) /], ['pleurer', / pleurer /],
    ['vivre', / (vivre|tenir bon|accrocher|continuer|avancer)/]
  ];
  // la négation retourne une action : « ne va plus voir Paul » = l'éviter
  const CONTRAIRES = {
    tuer: 'epargner', frapper: 'serment_paix', provoquer: 'ami', guerre: 'paix_guerre', eviter: 'ami', parler_a: 'eviter', ami: 'eviter', seduire: 'oublier_amour', epouser: 'oublier_amour', separer: 'rester_avec', chercher_amour: 'rester_seul', oublier: 'se_souvenir', se_souvenir: 'oublier', proteger: 'abandonner_qn', enfant: 'pas_enfant',
    rester_village: 'quitter_village', quitter_village: 'rester_village', emmenager: 'rester_village', fonder: 'rester_village', quitter_metier: 'rester_metier', chef: 'abdiquer', abdiquer: 'chef', prier_toujours: 'ne_plus_prier', croire: 'ne_plus_croire', venger: 'renoncer_vengeance', abandon_reve: 'reve', reve: 'abandon_reve', travailler: 'reposer_plus', plus_travailler: 'reposer_plus', reposer: 'plus_travailler', dormir: 'reveiller', reconcilier: 'rester_fache', manger: 'jeuner',
    pleurer: 'courage', explorer: 'rester_village', reveiller: 'dormir', taire: 'parle_moi', vivre: 'suicide', suicide: 'vivre', vol: 'epargner', bruler: 'epargner', attendre: 'courir', cacher: 'courage', fortifier: 'mieux_vivre', consoler: 'eviter', aider: 'eviter', embrasser: 'eviter'
  };
  const PAIX = / (battre|combattre|frapper|bagarrer|tuer|attaquer|disputer|taper|guerre|violence|arme|cogner)/;

  const CLES_SAVOIR = { palissade: 'palissade|pieu|haie', lances: 'lance|pique', tannage: 'cuir|gilet', araire: 'araire|charrue', four: 'four', tours: 'tour', cottes: 'maille|cotte', roues: 'roue|route|pave', moulin: 'moulin|farine', belier: 'belier', tactique: 'tactique', acier: 'acier', remparts: 'rempart|muraille', arbalete: 'arbalete|arc long', plates: 'plate|armure', catapulte: 'catapulte', baliste: 'baliste', ecole: 'ecole', medecine: 'medecine|remede', mousquet: 'mousquet', canon: 'canon', bastion: 'bastion', imprimerie: 'imprimerie|livre', lanternes: 'lanterne|lampe', vapeur: 'vapeur|machine', fusil: 'fusil', ballon: 'ballon', poudre: 'poudre|explosif', fonte: 'fonte|metal', taille: 'silex' };
  function savoirDe(s) { for (const id in CLES_SAVOIR) if (new RegExp(' (' + CLES_SAVOIR[id] + ') ').test(s)) return id; return ''; }

  // --- ce qu'on affirme --- [id, motif, extra]
  const FAITS = [
    ['guerre_finie', / (guerre|bataille) .*(finir|fini|terminer|arreter|cesser)|(fin|arret) de la guerre/], ['tu_vieillir', / tu .*(mourir|vivre|vieillir) .*(vieux|heureux|longtemps|cent ans)| tu (avoir|aller avoir) une (longue|belle|bon) (et .*)?vie/], ['tu_travailles', / tu (travailler|bosser|faire) (beaucoup )?(trop|sans arret|tout le temps)| tu te (tuer|fatiguer|epuiser)/], ['grenier_vide', / (grenier|reserve) .*(vide|bas|creux)| (plus|pas) .*(nourriture|pain|manger)/], ['meteo', / il (faire|aller faire) (beau|froid|chaud|gris|bon|nuit)| il (pleuvoir|neiger)| beau temps/],
    ['joueur_mourir', / je (vouloir|avoir envie de|aller|penser a) (mourir|me suicider|me tuer|en finir)| je ne vouloir plus vivre| me suicider /],
    ['je_mens', / je (te )?(avoir )?(mentir|plaisanter|blaguer|rigoler)| ce etre (une )?(blague|faux|pas vrai|un mensonge)| je me etre tromper| je avoir (dire )?(une betise|n importe quoi)/],
    ['mon_nom', / (je me appeler|mon (pre)?nom (etre|ce etre)|appeler moi|tu pouvoir me appeler|moi ce etre) /], ['mort_parle', R_(` ${Q} (etre|aller) (avec moi|pres de moi|a cote de moi|bien|heureux|en paix|au ciel|la haut|fier de toi|ici avec moi)| ${Q} (te )?(embrasser|regarder|voir|aimer|sourire|pardonner|dire bonjour|penser a toi|saluer|ecouter|garder)| ${Q} dire que| ${Q} ne (te )?(avoir )?(pas |jamais )?(oublier|souffrir)| ${Q} etre fier`)],
    ['fier', / je etre (tres |si |tellement )?(fier|content) de toi/], ['je_taime', / je te (aimer|adorer)| tu me plaire| je tenir a toi| tu me (avoir )?manquer| tu (compter|etre important) pour moi| je te apprecier/], ['je_deteste', / je te (detester|hair|mepriser)| je ne te aimer (pas|plus)| tu me (deranger|agacer|enerver|decevoir)/], ['je_pardonne', / je te pardonner| je ne te en vouloir (pas|plus)/],
    ['je_suis_la', / je ne te (abandonner|quitter|laisser|oublier|lacher)|je (etre|rester) (toujours )?(la|avec toi|toujours la|pres de toi)| tu ne etre pas seul| je veiller sur toi| je te (regarder|voir|ecouter|entendre)/],
    ['je_promets', / je (te )?(promettre|jurer|aller|pouvoir|faire|donner|guerir|sauver|proteger|envoyer|soigner|revenir|arreter|apporter|aider|veiller|nourrir|punir|foudroyer|detruire|tuer|bruler|ecraser|maudire|faire pleuvoir|etre la)|( |^)tu avoir ma parole/, (s, o) => { o.p.don = donDe(s); return !!o.p.don; }],
    ['identite', / je etre (dieu|un dieu|une deesse|le ciel|le createur|ton dieu|ton createur|celui|la voix|un ange|ton ami|une ami|un ami|humain|un humain|une personne|un joueur|le joueur|quelqu_un)| je avoir (creer|fabriquer|inventer) /],
    ['deuil_joueur', / (mon|ma) (chien|chat|chienne|chatte|animal|cheval|poisson|hamster|copain|copine|meilleur ami|ami|collegue|voisin) .*(mourir|mort|parti|disparu|malade)/, (s, o) => { o.p.malade = /malade/.test(s); }], ['tu_sembles', / tu (etre|avoir l air|sembler|paraitre) (tres |trop |si |bien |tout |un peu |encore )*(triste|fatigue|malade|malheureux|en colere|fache|inquiet|perdu|seul|stresse|epuise|pale)/], ['tu_mens', / tu (me )?(mentir|raconter .*(histoire|mensonge|n importe quoi))| tu etre un menteur| je ne te croire (pas|plus)| ce etre (faux|pas vrai|un mensonge)/], ['secret_joueur', / je (pouvoir|vouloir|avoir|aller) .*(confier|dire|raconter)?.*(un )?(secret|confidence)/], ['besoin_aide', / je avoir (vraiment )?besoin (de|que) (toi|ton aide|tu|un service|un conseil)| (rendre|faire) moi un service| je (avoir|aller avoir) une (mission|question|idee)/], ['pas_aime', / personne ne te (aimer|ecouter|croire|regretter)| tout le monde te (detester|hair|eviter)| (tu finir|tu aller finir|tu rester) (tout )?seul/], ['tous_aiment', / (tout le monde|@\d+|les gens|on|nous) (te )?(aimer|adorer|respecter|admirer) (bien |beaucoup )?(ici |toi)?/, (s, o) => o.qui.some(q => q.tous) || / (on|nous) te /.test(s)],
    ['parle_de', R_(` ${Q} (parler|discuter) (souvent |beaucoup )?de toi`)], ['ta_place', / je (vouloir|aimer|preferer) (bien )?etre (a ta place|comme toi)/],
    ['fier_de', R_(` ${Q} etre (tres |si |tellement )?(fier|content) de toi| ${Q} te (admirer|respecter)`)],
    ['deuil_joueur', / (je avoir (perdre|perdu)|mourir|mort) .*mien| mien (etre )?(mort|mourir|malade)/, (s, o) => { o.p.malade = /malade/.test(s); }],
    ['cest_ton_reve', / ce etre (ton|ta) (reve|destin|destinee|voie|passion|vocation)| tu etre (fait|ne|doue) pour/],
    ['etat_joueur', / je avoir (gagner|reussir|avoir mon|decrocher|obtenir|trouver un travail)/, (s, o) => { o.p.etat = 'heureux'; }], ['etat_joueur', / (journee|semaine|nuit|vie|annee|moment) .*(difficile|dur|mauvais|horrible|affreux|nul|complique|penible)/, (s, o) => { o.p.etat = 'mal'; return / (je|mon|ma) /.test(s); }],
    ['etat_joueur', / je (etre|avoir|me sentir|aller) (tres |trop |un peu |tellement |vraiment |si |bien )*(triste|fatigue|heureux|content|seul|malade|en colere|enerve|stresse|perdu|faim|soif|froid|peur|sommeil|mal|bien|joyeux|decu|amoureux|ennuyer|angoisse)| je me ennuyer| je aller mal| ca ne (me )?aller pas| je pleurer| je (etre|travailler|jouer|manger|boire) /, (s, o) => { const m = /(triste|fatigue|heureux|content|seul|malade|colere|enerve|stresse|perdu|faim|soif|froid|peur|sommeil|joyeux|decu|amoureux|ennuyer|angoisse|mal|pleurer|bien)/.exec(s); o.p.etat = m ? m[1] : ''; return !!m; }],
    ['menteur', R_(` ${Q} (te )?(mentir|tromper|trahir|manipuler|cacher)| ${Q} etre (un |une )?(menteur|traitre|voleur|faux)| ${Q} te vouloir du mal| (croire|ecouter) pas ${Q}| ${Q} (te )?(avoir )?voler`), (s, o) => { o.p.quoi = /voler|voleur/.test(s) ? 'vole' : /tromper/.test(s) ? 'trompe' : 'ment'; }],
    ['aime_toi', R_(` ${Q} (etre )?(te )?(aimer|adorer|amoureux de toi|fou de toi|apprecier)| ${Q} etre (tres |si )?amoureux| ${Q} (penser|rever) (a|de) toi| tu plaire (a|beaucoup a) ${Q}| ${Q} avoir .*(faible|sentiment) pour toi| ${Q} vouloir (te epouser|ton amitie|etre ton ami)`)],
    ['deteste_toi', R_(` ${Q} (te )?(detester|hair|mepriser|jalouser|craindre)| ${Q} ne te aimer (pas|plus)| ${Q} (raconter|dire|repandre) .*(mensonge|ragot|horreur|n importe quoi|betise)| ${Q} (parler|dire) (du )?mal (de|sur) toi| ${Q} (te )?en vouloir| ${Q} (se )?moquer de toi| ${Q} etre jaloux| ${Q} (vouloir|convoiter|essayer de) .*(ta|ton) (place|mort|perte|bien|femme|mari|argent)| ${Q} te vouloir`)], ['besoin_toi', R_(` ${Q} (avoir besoin (de|que)|attendre|chercher|compter sur) | tu manquer a ${Q}| ${Q} vouloir (te|ton|ta)`)],
    ['bien_de', R_(` chance (de )?avoir ${Q}| ${Q} ne (te )?(etre|vouloir) (pas|plus) .*(ennemi|mechant|mauvais|dangereux|coupable|mal)| ${Q} etre (quelqu_un de |tres |si |vraiment |une |un )*(bon|bien|gentil|genereux|honnete|courageux|adorable|sage|formidable|super|genial|fidele|bonne personne|digne)|tu pouvoir (te fier|faire confiance) a ${Q}`)], ['mal_de', R_(` ${Q} etre (quelqu_un de |tres |si |vraiment |une |un )*(mechant|mauvais|dangereux|egoiste|cruel|stupide|idiot|bete|nul|lache|monstre|hypocrite|imposteur|escroc|bandit|assassin|criminel|espion|danger|louche|bizarre|pas net|suspect|faux jeton|traitre|toxique)|mefier de ${Q}`)],
    ['etat_de', R_(` ${Q} (etre|avoir|aller|se sentir|devenir) (tres |trop |un peu |tout |si |vraiment |en )*(malade|triste|seul|faim|peur|mal|danger|blesse|malheureux|mourant|deuil|enceinte|perdu|bien|gueri|heureux|froid)| ${Q} (souffrir|pleurer|tousser|mourir)| ${Q} avoir (perdre|perdu) `), (s, o) => { o.p.etat = / avoir (perdre|perdu) /.test(s) ? 'triste' : /malade|tousser|mourant|blesse|souffrir/.test(s) ? 'malade' : /faim/.test(s) ? 'faim' : /danger|perdu/.test(s) ? 'danger' : /triste|malheureux|pleurer|deuil|aller .*mal|sentir mal/.test(s) ? 'triste' : /seul/.test(s) ? 'seul' : /peur/.test(s) ? 'peur' : /enceinte/.test(s) ? 'enceinte' : /mourir/.test(s) ? 'mourir' : 'bien'; }],
    ['vivant_mort', R_(` ${Q} etre (toujours |encore |bien )?(mort|vivant|en vie)| ${Q} mourir`), (s, o) => { o.p.vivant = /vivant|en vie/.test(s); }],
    ['tu_mourir', / tu (aller |etre en train de |devoir )?(bientot )?(mourir)| (ta mort|ta fin|ton heure) (etre|arriver|approcher|venir)| il te rester peu/], ['tu_guerir', / tu (aller |etre )?(bientot )?(guerir|gueri|mieux|remettre)| ta maladie .*(passer|partir)/, (s, o) => !/ aller tu | mieux que /.test(s)], ['tu_enfant', / tu (aller |etre )?(bientot )?(avoir|attendre) .*(enfant|bebe|fils|fille)| tu etre enceinte| tu (aller )?(etre|devenir) (pere|mere|parent|papa|maman)/], ['tu_amour', / tu (aller )?(bientot )?(trouver|rencontrer|connaitre) .*(amour|quelqu_un|femme|mari)/], ['tu_chef', / tu (aller )?(bientot )?(etre|devenir) (un |le |la |une )?(grand )?(chef|roi|reine|legende|hero)/], ['tu_reussir', / tu (aller |pouvoir )?(y |ca )?(reussir|arriver|gagner|etre capable|pouvoir le faire)| tu en etre capable| tu meriter | tu (etre|devenir|aller etre|aller devenir) (un jour |bientot )?(riche|celebre|libre|quelqu_un)| tu ne etre (plus )?jamais (pauvre|seul|malheureux|malade)| tu aller y arriver| tout (aller|aller etre) bien| je croire en toi| je (te )?faire confiance| tout (aller|etre) (bien|s arranger)| ca (aller|irer) aller| ca aller (aller|passer|s arranger)/],
    ['tu_chef', / (destin|avenir|destinee) .*(etre|devenir) .*(chef|roi|reine|grand)/], ['je_pars', / je ne (te )?(revenir|parler|reparler) (plus|pas|jamais)| je te (quitter|abandonner)| je (partir|m en aller) pour toujours| ne me (attendre|chercher) (plus|pas)/],
    ['danger', / hiver (etre|aller etre|s annoncer) .*(rude|dur|terrible|long|froid)/, (s, o) => { o.p.quoi = 'famine'; }], ['danger', / (pluie|neige) .*(tomber|arriver|venir|commencer)| (zombie|zombies|mort vivant|morts vivants|revenants|loup|ours|ennemi|guerre|feu|incendie|tempete|orage|hiver|famine|maladie|epidemie|seisme|tremblement|meteore|attaque|danger|armee|ennemis|malheur|catastrophe) .*(arriver|venir|approcher|etre (a|aux) (le |la )?porte|etre (proche|la|pres|en route)|aller|attaquer|menacer|commencer|tomber|preparer)|(arriver|venir|approcher|attention|gare|mefier|craindre|il y avoir|il aller y avoir|preparer|il aller) .*(zombi|mort vivant|morts vivants|revenant|loup|ours|ennemi|guerre|feu|incendie|tempete|orage|hiver (dur|rude|terrible)|famine|maladie|epidemie|seisme|tremblement|meteore|danger|attaque|pleuvoir|neiger)|(ennemi|horde|royaume|#v|orque|nain|sylvain|humain) .*(attaquer|venir|arriver|preparer)|(village|peuple|royaume|on|nous|vous|tu) etre .*en danger|(village|royaume|peuple) .*(attaquer|attaque|detruire|detruit|bruler|envahir)/, (s, o) => { o.p.quoi = /zombi|mort vivant|morts vivants|revenant/.test(s) ? 'zombie' : /loup/.test(s) ? 'loup' : /ours/.test(s) ? 'ours' : /feu|incendie/.test(s) ? 'feu' : /famine|hiver/.test(s) ? 'famine' : /maladie|epidemie/.test(s) ? 'maladie' : /seisme|tremblement|meteore|foudre/.test(s) ? 'ciel' : /tempete|orage|pleuvoir|neiger|pluie/.test(s) ? 'pluie' : /ennemi|guerre|armee|attaque|attaquer|envahir|horde|royaume|#v|orque|nain|sylvain|humain/.test(s) ? 'guerre' : 'danger'; }],
    ['tresor', / (je avoir (mettre|mis|cacher|laisser|deposer|poser)|il y avoir|exister|trouver|cacher|voir|etre plein de) .*(or |fer |minerai|poisson|baie|pomme|tresor|foret|terre fertile|gibier|cerf|pierre)/, (s, o) => { o.p.quoi = / or |tresor/.test(s) ? 'or' : /fer |minerai/.test(s) ? 'fer' : /poisson/.test(s) ? 'poisson' : /baie|pomme/.test(s) ? 'baies' : /cerf|gibier/.test(s) ? 'gibier' : /pierre/.test(s) ? 'pierre' : 'terre'; o.p.dir = tirer(DIRECTIONS, s); }],
    ['guerre_finie', / (guerre|paix) .*(finir|fini|terminer|signer|arriver|revenir)| ce etre la paix/], ['cetait_moi', / ce etre (moi|grace a moi)| je (te )?avoir (envoyer|faire (tomber|pleuvoir)|remplir|provoquer|sauver|guerir)/],
    ['tu_es', / tu (ne )?(etre|avoir|devenir|sembler|paraitre) /, (s, o) => { const t = s + ' '; o.p.trait = tirer(TRAITS_MOTS, t); o.p.val = /(nul|moche|laid|bete |idiot|stupide|imbecile|inutile|mechant|mauvais|lache|faible|pire|rate|minable|ridicule|egoiste|menteur|debile|cretin|insupportable|horrible|honte)/.test(t) ? -1 : /(beau|joli|genial|super|formidable|magnifique|merveilleux|incroyable|meilleur|extraordinaire|parfait|adorable|mignon|fort|aime|quelqu_un de bien|bonne personne|special|unique|important|bien |bon |grand|exceptionnel|brillant|charmant)/.test(t) ? 1 : o.p.trait ? (['peureux', 'paresseux', 'grincheux', 'bagarreur', 'fragile'].includes(o.p.trait) ? -1 : 1) : 0; return !!(o.p.trait || o.p.val); }],
    ['insulte', / (idiot|stupide|imbecile|moche|nul|debile|cretin|con|connard|conne|connasse|andouille|abruti|pauvre type|minable|raclure|salaud|salope|batard|fils de pute|merde|ta gueule|encule|pute) /], ['compliment', / (bravo|bien jouer|felicitation|genial|super|magnifique|formidable|excellent|parfait|chapeau (bas|l artiste)|^ chapeau $|tu (faire|avoir faire) .*(bon|beau|super|excellent) (travail|boulot|chose)|tu (travailler|te debrouiller) (tres )?bien|impressionnant|beau travail|joli)/], ['merci', / (merci|remercier)/], ['pardon', / (pardon|desole|excuser moi|excuse|regretter|je me en vouloir)/],
    ['courage', / (courage|la vie continuer|ca passer|ca aller passer|tu ne etre pas seul|ne pleurer pas|ne te inquieter pas|ne avoir pas peur|tenir bon|condoleance|ca aller aller|tout ira|force a toi)/], ['adieu', / (adieu|au revoir|a bientot|a demain|bon nuit|a plus|bye|ciao|je devoir (y aller|te laisser|partir|filer)|je te laisser|je (y )?aller|je partir|a tout a l heure|bon journee|bon soiree)/]
  ];
  function donDe(s) {
    if (/ne .*(pas|plus|jamais)/.test(s) && !/abandonner|laisser|oublier/.test(s)) return '';
    return /pleuvoir|pluie|arroser/.test(s) ? 'pluie' : /(foudroyer|punir|tuer|bruler|ecraser|detruire|maudire|foudre|colere|regretter)/.test(s) ? 'chatiment' : /guerir|soigner|sauver/.test(s) ? 'guerison' : /pain|manger|nourriture|grenier|nourrir|recolte|ble/.test(s) ? 'nourriture' : /paix|guerre/.test(s) ? 'paix' : /amour|femme|mari|quelqu_un/.test(s) ? 'amour' : /enfant|bebe/.test(s) ? 'enfant' : /proteger|veiller|abandonner|laisser|etre la|aider/.test(s) ? 'protection' : /revenir|retour/.test(s) ? 'retour' : /recompenser|cadeau|surprise|donner|benir|signe|lumiere/.test(s) ? 'signe' : '';
  }

  // --- ce qu'on demande --- (le reste passe par les sujets de l'oreille)
  const QUESTIONS = [
    ['deja_tue', /tu avoir (deja )?(tuer|blesser|frapper)|avoir tu (deja )?(tuer|blesser)/], ['etat_corps', /tu (avoir|etre|dormir|te sentir) ?(encore |toujours |bien |un peu )*(froid|chaud|faim|soif|sommeil|mal|fatigue|malade|blesse|enceinte|perdu|reveille|debout)|^ (§estceque )?tu (dormir|souffrir|tousser) /], ['la_quelquun', /(il y avoir|il y a|y avoir) quelqu_un|tu etre la|tu me entendre|tu etre reveille/], ['destin', /(destin|hasard|chance|fantome|magie|miracle)/], ['veux_ami', /vouloir (bien )?(etre|devenir) .*ami|on etre ami/],
    ['ton_village', /(tu habiter|habiter tu|tu vivre ou|ou (vivre|habiter)|nom de (ton|ce) village|tu venir d|venir tu d|appeler (ton|ce) village|village .*appeler)/],
    ['aimes_tu', R_(`(trouver|penser de|penser du bien de) .*${Q}|${Q} te manquer|comment .*trouver .*${Q}|manquer .*${Q}`)],
    ['si_tu', /(que|quoi|§questceque|comment) .*faire.* si tu |si tu (etre|avoir|pouvoir) .*(que|quoi) .*faire/], ['ta_journee', /(ta|ton) (journee|matinee|nuit|jour)|(bien dormir|dormir bien|bien manger|quoi de neuf|raconter .*journee)/], ['force', /(plus grand|ta|ton|tes) .*(force|qualite|talent|faiblesse|defaut)|doue (pour|en)/], ['fier_toi', /fier de (toi|ce que)/], ['pourquoi_lui', R_(`(comment|ou|quand) .*(rencontrer|connaitre|tomber amoureux).*${Q}`)], ['reve', /(vouloir|aimer|rever de) .*devenir|devenir quoi/],
    ['ou_est', R_(` ou .*(etre|trouver|passer|habiter|aller|dormir|vivre) .*${Q}| ou .*${Q}`)], ['que_fait', R_(`(que|quoi|§questceque) .*faire .*${Q}|${Q} faire quoi| que devenir ${Q}| faire .*${Q} (en ce moment|la|maintenant)`)], ['comment_va', R_(`(comment .*aller|aller) .*${Q}|${Q} aller (bien|mal|comment)|nouvelle .*${Q}`)], ['comment_mort', R_(`(comment|de quoi|pourquoi|quand) .*(mourir|mort).*${Q}|(comment|de quoi|pourquoi|quand) .*${Q}.*(mourir|mort)`)],
    ['t_aime', R_(`^(?!.*pourquoi).* ${Q} (te )?(aimer|detester|apprecier) (tu|elle|il|toi)?|^(?!.*pourquoi).*(aimer|detester|apprecier) .*${Q} toi`)], ['pourquoi_lui', R_(`pourquoi .*(aimer|detester|hair|fache|en vouloir|disputer|eviter|en colere|epouser|parler).*${Q}|pourquoi .*${Q}`)], ['qui_est', R_(` qui (etre|ce etre) ${Q}|appeler .*${Q}|nom de ${Q}|${Q} (ce )?etre qui|connaitre .*${Q}`)], ['aimes_tu', R_(`(aimer|detester|apprecier|connaitre) tu ${Q}|tu (aimer|detester|apprecier|adorer) .*${Q}|tu etre amoureux de ${Q}|que penser tu de ${Q}|tu (en )?penser .*${Q}|avis sur ${Q}|parler moi de ${Q}|${Q} etre (gentil|mechant|sympa|comment)|ton avis .*${Q}`)],
    ['pourquoi_triste', /(pourquoi|qui) .*(triste|pleurer|malheureux|mal|colere|enerve|en deuil|fache|grincheux|tete)|qu avoir tu|§questceque (tu avoir|te arriver|ne aller pas)|quel etre (ton|le) (probleme|souci)|(probleme|souci|ne aller pas|preoccuper|inquiete|tracasser|te peser|sur le coeur)/], ['pourquoi_heureux', /pourquoi .*(heureux|content|joyeux|sourire|rire)/], ['pourquoi_fais', /pourquoi .*(faire|travailler|construire|marcher|courir|aller|partir|couper|pecher|planter|etre la|dormir|rester)/], ['pourquoi_refus', /^ (pourquoi|pourquoi pas|et pourquoi|comment ca|ah bon pourquoi|pour quelle raison|pourquoi non|pourquoi tu (ne )?(vouloir|refuser) .*)\s*$/], ['pourquoi_refus', /pourquoi .*(refuser|ne vouloir pas|vouloir pas|dire non|ne pas m)/],
    ['as_tu_fait', /^(?!.*(souvenir|rappeler|oublier)).*(tu avoir|avoir tu) .*(faire|tenir|obeir|essayer)|^(?!.*(souvenir|rappeler|oublier)).*(tu avoir|avoir tu) .*(parler|aller|penser|voir|planter|reussir|reflechir) (a|avec|de|chez|voir|@|un|le|la|au)|ca (y )?etre fait|ou en etre tu/],
    ['m_aimes_tu', / tu (ne )?me (aimer|detester|en vouloir|hair|apprecier)|(aimer|detester|en vouloir) tu moi| me (aimer|detester|en vouloir) tu/],
    ['mes_mots', /(souvenir|rappeler).*(moi|dire|demander|parler|mon nom|promettre)|que .*je te avoir (dire|demander)|tu avoir oublier ce que|quel etre mon (pre)?nom|comment je me appeler|tu savoir comment je/], ['projets', /(que|§questceque|quoi) .*(vouloir|aller|compter|prevoir) .*faire|(demain|plus tard|avenir|futur|projet|prochain)|quel etre (ton|tes) (projet|but|objectif|plan|resolution)|a quoi (te )?(servir|penser) tu/],
    ['besoin', /(besoin|manquer|aider|faire pour toi|envie de quoi|puis je|je pouvoir (te|faire)|que vouloir tu|tu vouloir quoi|§questceque tu vouloir|te ferait plaisir)/], ['confiance', /(confiance|croire (tu )?(en )?(moi|ce que)|tu me croire|me croire tu|fier a moi)/], ['conseil_joueur', /(que|§questceque) (devoir|falloir) (je|que je) faire|je (devoir|faire quoi)|un conseil|me conseiller|a ma place|ton avis (?!sur @)/],
    ['combien', /combien .*(etre|habitant|personne|enfant|village|gens)/], ['superlatif', /qui etre (le|la) plus|le plus (vieux|fort|grand|jeune|riche|sage|courageux|gentil|beau)/], ['quand', /(quel|en quelle) (jour|annee|saison|heure|an)|quand .*(ne|naitre|marier|arriver)|depuis (quand|combien)/], ['chef_qui', /qui .*(chef|commander|diriger|decider|roi|reine)/], ['heureux', /(tu etre|etre tu|tu te sentir) (vraiment |bien )?(heureux|content|bien)|la vie .*(belle|dure|comment)|heureux/], ['regret', /(regret|refaire|changer .*vie|erreur)/], ['metier_q', /(metier|travail|gagner (ta|sa) vie|faire dans la vie)/], ['aime_quoi', /(que|quoi|§questceque) .*aimer|tu aimer quoi|prefere/], ['foi_ciel', /(dieu|ciel|apres la mort|paradis)/]
  ];

  // --- une proposition → un sens ---
  const DUREES = [[/ (pour toujours|a jamais|toute ta vie|pour la vie|jusque (a )?(la )?(ta )?(mort|fin)( de ta vie| des temps)?|dorenavant|desormais|a partir de maintenant|toujours) /, 'toujours'], [/ (chaque|tous les|toutes les) (jour|matin|soir|nuit|semaine|annee|an|jours|hiver) /, 'chaque'], [/ (maintenant|tout de suite|immediatement|vite|sur le champ|aujourd hui|ce soir|ce matin|cette nuit|demain) /, 'maintenant']];
  const SUJET_AUTRE = /^ (je|il|elle|on|nous|ce|ca|@\d+|le|la|les|l|un|une|mon|ma|mes|mien|ils|elles|tout|rien|personne) /;
  function sens(cl, P, h, force) {
    let s = lemme(cl.j), o = { g: '', id: '', neg: false, qui: [], p: {}, s, poli: false, q: cl.q };
    if (/§poli/.test(s)) { o.poli = true; s = s.replace(/ §poli/g, ''); }
    if (/ §vasy /.test(s)) { if (s.trim() === '§vasy') return Object.assign(o, { g: 'social', id: 'vasy' }); s = s.replace(/ §vasy/g, ''); }
    s = s.replace(/ vous /g, ' tu ').replace(/ un peu | vraiment | tres (?=vite)| donc | plutot | juste | simplement | s il | quand meme /g, ' ').replace(/\s+/g, ' ');
    for (const [r, d] of DUREES) if (r.test(s) && s.trim().split(' ').length > 2 && !(cl.q)) { o.duree = o.duree || d; s = s.replace(r, ' '); }
    // mots de remplissage au début
    if (o.poli && !s.trim()) return Object.assign(o, { g: 'social', id: 'insiste' });
    if (/^ (et )?toi $/.test(s) && cl.q) return Object.assign(o, { g: 'social', id: 'ettoi' });
    if (/^ (alors )?tu avoir (bien |tout a fait |surement )?raison /.test(s)) return Object.assign(o, { g: 'social', id: 'raison' });
    if (/^ (non )?tu (avoir tort|te tromper|dire (n importe quoi|des betise))/.test(s)) return Object.assign(o, { g: 'social', id: 'tort' });
    { const i = /^ (allez )?(faire ca|fais ca|accepter|obeir|dire oui|changer d avis|changer de avis|reflechir)( (encore|bien|moi|toi))*( pour (@\d+|moi|toi|lui|elle))? $/.exec(s.replace(/ te /g, ' ')); if (i) { const q = /@(\d+)/.exec(i[5] || ''); return Object.assign(o, { g: 'social', id: 'insiste', pour: q ? P[+q[1]] : i[5] ? i[5].trim() : '', qui: q ? [P[+q[1]]] : [] }); } }
    let deb = s.trim().split(' ').filter(Boolean); while (deb.length > 1 && FILLERS.has(deb[0]) && !(deb[0] === 'bon' && /^(nuit|journee|soiree|courage|chance)$/.test(deb[1]))) deb.shift();
    if (deb.length > 1 && /^(dire|ecouter|tenir)$/.test(deb[0]) && /^(tu|je|§|pourquoi|comment|que)/.test(deb[1])) deb.shift();
    if (deb.length > 1 && SALUTS.test(deb[0])) { o.salut = true; deb.shift(); }
    s = ' ' + deb.join(' ') + ' ';
    if (SALUTS.test(s.trim())) return Object.assign(o, { g: 'social', id: 'salut' });
    if (/^ (oui|d accord|de accord|ok|bien sur|exact|exactement|absolument|volontiers|evidemment|si) $/.test(s) || /^ oui /.test(s) && s.length < 22) return Object.assign(o, { g: 'social', id: 'oui', s });
    if (/^ (non|jamais|pas du tout|surtout pas|pas question|non merci|jamais de la vie) $/.test(s) || /^ non /.test(s) && s.length < 20) return Object.assign(o, { g: 'social', id: 'non', s });
    if (/^ §peutetre $/.test(s)) return Object.assign(o, { g: 'social', id: 'peutetre' });

    // « j'ai entendu dire que », « il paraît que », « explique-moi pourquoi » : ce n'est que l'emballage
    s = s.replace(/^ (je avoir (entendre|entendu|appris|apprendre|vu|voir)( dire)?|on (me )?(dire|avoir dire|raconter)( partout)?|il (paraitre|parait|sembler)|je (croire|penser|savoir|trouver|sentir)( bien)?|figurer toi|savoir|sache|tu savoir|croire moi|en verite|la verite ce etre|a mon avis|selon moi) que /, ' ').replace(/^ (dire|expliquer|raconter|avouer)( moi| me)? (?=(pourquoi|comment|ce que|qui|ou|quand|si|quel|quelle) )/, ' ').replace(/^ a mon avis /, ' ');
    if (/^ (allez |aller )?(un (petit |dernier )?effort|courage un|fais un effort|faire un effort)/.test(s) || /^ (allez|aller) $/.test(s)) return Object.assign(o, { g: 'social', id: 'insiste', poli: true });
    if (/^ (§estceque )?tu (savoir|avoir remarquer|avoir vu) que /.test(lemme(cl.j))) { cl.q = false; o.q = false; s = s.replace(/^ (§estceque )?tu (savoir|avoir remarquer|avoir vu) que /, ' '); }
    if (/^ je te confier @\d+/.test(s)) return Object.assign(o, { g: 'ordre', id: 'proteger', e: s, qui: (s.match(/@\d+/g) || []).map(x => P[+x.slice(1)]) });
    // une question ?
    const interro = /^ (qui|que|quoi|pourquoi|comment|ou|quand|combien|quel|quelle|§estceque|§questceque|a quoi|de quoi|avec qui|a qui|depuis quand) /.test(s) || / (etre|avoir|aimer|penser|savoir|croire|aller|connaitre|souvenir|faire|sentir|rever|regretter) tu /.test(s) || / quoi $/.test(s);
    if (!cl.q && !interro && !force && /^ (ne )?(tu|ta|ton|il te|tout|ca) /.test(s)) for (const [id, r, f] of FAITS) if (/^tu_(?!es)/.test(id) && r.test(s) && !/ (devoir|pouvoir|falloir|vouloir) /.test(s.replace(/pouvoir le faire| tu pouvoir y /, ''))) { const t = Object.assign({}, o, { p: {}, duree: '' }); if (f && f(s, t) === false) continue; t.faux = / ne .*(pas|plus|jamais)/.test(s); return Object.assign(t, { g: 'fait', id }); }
    if (/^ tu pouvoir (toujours )?(compter|te reposer|te appuyer) sur moi/.test(s)) return Object.assign(o, { g: 'fait', id: 'je_suis_la' });
    if (cl.q && / tu (vouloir|aimer|souhaiter|desirer) .*(enfant|bebe)/.test(s)) return Object.assign(o, { g: 'ordre', id: 'enfant', envie: true, e: s });
    if (cl.q && / vouloir (bien )?(etre|devenir) .*ami/.test(s)) return Object.assign(o, { g: 'question', id: 'veux_ami' });
    let e = s, ordre = !!force; const env = { neg: false };
    // les enveloppes d'un ordre
    for (let k = 0; k < 7; k++) { let ok = false; for (const [r, x] of ENVELOPPES) if (r.test(e) && !(x.question && (!cl.q || / quoi $/.test(s)))) { const w = e.replace(r, ' '); if (w.trim() === '') continue; e = w; if (x.ordre) ordre = true; if (x.neg) env.neg = !env.neg; if (x.poli) o.poli = true; if (x.promesse) o.promesse = true; if (x.envie) o.envie = true; if (x.suggere) o.suggere = true; if (x.denie) { env.denie = true; e = e.replace(/ ne /, ' ').replace(/ pas /, ' '); } ok = true; break; } if (!ok) break; }
    if (cl.q && /^ (veux|vouloir) tu /.test(s) || cl.q && /^ (§estceque )?tu vouloir /.test(s)) o.envie = true;
    e = e.replace(/^ mefier toi (de|du|des|a|aux) (?=(la |les |le )?(zombi|mort|revenant|loup|ours|ennemi|feu|orage|maladie|guerre))/, ' attention '); // « Méfie-toi des loups » annonce un danger, ce n'est pas un ordre
    if (e.startsWith(' attention ')) s = e;
    // l'impératif : pas de sujet, un verbe à l'impératif d'abord
    const mots = cl.j.filter(t => !t.ponct && t.m[0] !== '§'); let k0 = 0; while (mots[k0] && (FILLERS.has(mots[k0].m) && !(mots[k0].v && mots[k0].imp && k0 === mots.length - 1) || SALUTS.test(mots[k0].m) || /^(ne|n|te|toi)$/.test(mots[k0].m)) && !(mots[k0].v === 'dire' && mots[k0 + 1] && /^(a|au|aux|@\d+|que|lui|leur)$/.test(mots[k0 + 1].m)) && !(mots[k0].v === 'ecouter' && mots[k0 + 1] && /^(moi|@|bien)/.test(mots[k0 + 1].m))) k0++;
    if (!ordre && !interro && !e.startsWith(' attention ') && mots[k0] && mots[k0].v && mots[k0].imp && !SUJET_AUTRE.test(e) && !(cl.q && mots.length < 2)) ordre = true;
    if (!ordre && cl.exc && mots[k0] && mots[k0].inf) ordre = true; // « Partir ! »
    if (!ordre && !interro && !cl.q && /^ (au (travail|lit|boulot)|debout|silence|chut|a genou|a table|plus vite) /.test(e)) { ordre = true; e = { travail: ' travailler ', boulot: ' travailler ', lit: ' dormir ', debout: ' reveiller ', silence: ' taire ', chut: ' taire ', genou: ' prier ', table: ' manger ', vite: ' courir ' }[/travail|boulot|lit|debout|silence|chut|genou|table|vite/.exec(e)[0]]; }

    // la négation
    let neg = env.neg; const m = / ne .*?(pas|plus|jamais|personne|rien) | ne (?=\S)|^ (pas|plus) (?=de |touche)/.exec(e);
    if (ordre) { if (/ ne .*?(pas|plus|jamais|personne|rien)( |$)/.test(e) || /^ ne /.test(e) || / (pas|plus|jamais) $/.test(e) && !/ (de|un peu|encore|travailler|manger|dormir|rire|sourire) plus $/.test(e)) { neg = !neg; if (/ (jamais|plus)( |$)/.test(e)) o.duree = o.duree || 'toujours'; e = e.replace(/ ne /, ' ').replace(/ (pas|plus|jamais|rien) (?!(tard|loin|vite)|(de|souvent))/, ' ').replace(/ (pas|plus|jamais) $/, ' '); } }
    if (ordre) e = e.replace(/(^| )(@\d+) ((?:te |toi )?[a-z_]+(?:er|ir|re|oir))(?= )/, (m, a, b, c) => P[+b.slice(1)].pron ? a + c + ' ' + b : m);
    o.qui = [...new Set((e.match(/@\d+/g) || []).map(x => +x.slice(1)))].map(k => P[k]).filter(Boolean);
    if (!o.qui.length) o.qui = [...new Set((s.match(/@\d+/g) || []).map(x => +x.slice(1)))].map(k => P[k]).filter(Boolean);
    const vil = cl.j.find(t => t.vil); if (vil) o.p.vil = vil.vil;
    const pr = / pour (@\d+|moi|toi)/.exec(e); if (pr && ordre) { o.pour = pr[1][0] === '@' ? P[+pr[1].slice(1)] : pr[1]; e = e.replace(pr[0], ' '); o.qui = o.qui.filter(q => q !== o.pour); }

    if (ordre) {
      e = e.replace(/ me ([a-z]+(?:er|ir|re|oir)) /, ' $1 moi ').replace(/^ (te|toi) /, ' ').replace(/ (te|toi) (?=[a-z]+(er|ir|re|oir) )/, ' ');
      if (/ (parler|dire|raconter|decrire)( moi| me) (de |un |une |ton |ta |tes |ce |quelque|le |la |ca |les |tout)/.test(e) || / (chanter|raconter|faire|dire) .*(moi|me|blague|chanson|rire|secret|histoire|souvenir) /.test(e) && !/@/.test(e) && !/(signe|coucou|sourire|confiance|calin|grimace)/.test(e) || / donner (moi |me )?(ton avis|ton opinion|des nouvelles|de tes nouvelles)/.test(e) || / (presenter|decrire) (toi)/.test(e) || / montrer (moi|me) (?!que)/.test(e)) return Object.assign(o, { g: 'question', id: / de @/.test(e) || /@/.test(e) ? 'aimes_tu' : '', s, ancien: true });
      if (/ (faire de ton mieux|tenir bon|accrocher|tenir le coup)/.test(e) || neg && (/^ (abandonner|laisser tomber|baisser les bras|renoncer|lacher) $/.test(e) || / dur (avec|envers) toi/.test(e))) return Object.assign(o, { g: 'fait', id: 'courage', e });
      if (/ montrer (moi )?(ta|la) maison/.test(e)) return Object.assign(o, { g: 'ordre', id: 'rentrer', e });
      if (neg && / rester (tout )?seul/.test(e)) return Object.assign(o, { g: 'ordre', id: 'parler_a', e });
      if (neg && / perdre .*(espoir|courage|confiance)/.test(e) || !neg && / (garder|avoir) .*(espoir|foi|courage)/.test(e) && !/ (plus|davantage) /.test(e)) return Object.assign(o, { g: 'fait', id: 'courage', e });
      if (neg && / (ecouter|croire|suivre) .*@/.test(e)) return Object.assign(o, { g: 'ordre', id: 'eviter', e });
      if (env.denie && / (me|moi|m) (ecouter|croire|repondre|parler|aimer|dire|obeir)/.test(s)) return Object.assign(o, { g: 'question', id: 'pourquoi_refus' });
      if (neg && PAIX.test(e) && !/@/.test(e)) return Object.assign(o, { g: 'ordre', id: 'serment_paix', neg: false, e });
      if (neg && / (avoir (trop |si )?peur|craindre|inquieter|pleurer|paniquer|angoisser|stresser)| (etre|rester|sentir) (si |trop |plus )?(triste|malheureux|inquiet|stresse|decourage|desespere)/.test(e)) return Object.assign(o, { g: 'fait', id: 'courage', e });
      if (neg) { const x = tirer(MANIES_MOTS, e); const a = h.ame && h.ame.manie; if (x && (x === a || a === 'chante' && x === 'chante')) return Object.assign(o, { g: 'ordre', id: 'manie', p: Object.assign(o.p, { manie: x }), e }); }
      for (const [id, r, f] of ACTIONS) if (r.test(e)) { const t = Object.assign({}, o, { p: Object.assign({}, o.p) }); if (f && f(e, t) === false) continue; if (id === 'ami' && / (ecouter|aimer|faire confiance) /.test(e) === false && !t.qui.length && !/ ami/.test(e)) continue;
        let i = id; if (neg) { if (id === 'caractere') { t.p.contre = !t.p.force; } else if (id === 'metier') { i = t.p.tache ? 'quitter_metier' : 'quitter_metier'; } else i = CONTRAIRES[id] || id, t.neg = !CONTRAIRES[id]; if (id === 'frapper' && t.qui.length) i = 'reconcilier'; }
        if ((id === 'separer' || id === 'reconcilier') && new Set([].concat(...t.qui.map(q => q.ids))).size > 1 && !neg) i = 'accorder';
        return Object.assign(t, { g: 'ordre', id: i, e, duree: o.duree, base: id, nie: neg }); }
      const T = tirer(TRAITS_MOTS, e); if (T) return Object.assign(o, { g: 'ordre', id: 'caractere', p: Object.assign(o.p, { trait: T, contre: neg }), e });
      if (env.denie || (cl.q && (o.suggere || o.envie))) return Object.assign(o, { g: 'question', id: '' }); // « pourquoi tu ne ris pas ? » : une vraie question
      return Object.assign(o, { g: 'ordre', id: '', e, neg, mots: e.trim() });
    }
    if (cl.q || interro) { // une question
      for (const [id, r] of QUESTIONS) if (r.test(s)) return Object.assign(o, { g: 'question', id });
      if (!interro || /^ (§estceque )?(tu|@)/.test(s)) for (const [id, r, f] of FAITS) if (/^(aime_toi|deteste_toi|etat_de|vivant_mort)$/.test(id) && r.test(s)) { const t = Object.assign({}, o, { p: {} }); if (f && f(s, t) === false) continue; return Object.assign(t, { g: 'question', id: { aime_toi: 't_aime', deteste_toi: 't_aime', etat_de: 'comment_va', vivant_mort: 'comment_va' }[id] }); }
      return Object.assign(o, { g: 'question', id: '' });
    }
    for (const [id, r, f] of FAITS) if (r.test(s)) { const t = Object.assign({}, o, { p: Object.assign({}, o.p), duree: '' }); if (f && f(s, t) === false) continue; if (id === 'mort_parle' && !t.qui.some(q => G.morts.has(q.id))) continue; t.faux = / ne .*(pas|plus|jamais)/.test(s) && !/^(deteste_toi|je_suis_la|courage|joueur_mourir|mort_parle|je_deteste|je_pardonne)$/.test(id); return Object.assign(t, { g: 'fait', id }); }
    return Object.assign(o, { g: 'fait', id: '', s });
  }

  const PREP = /^(sur|avec|pour|chez|de|sans|vers|en|contre|a|et|comme|que|devant|derriere)$/;
  const VERBES_DIRE = /^(dire|annoncer|repeter|prevenir|avertir|transmettre|expliquer|demander|crier|informer|rappeler|avouer|ordonner|conseiller|proposer|convaincre|persuader|inciter|supplier|souhaiter)$/;
  // « Dis à Paul que je l'aime » : le message, réécrit comme si on parlait à Paul
  function message(J, P, h, ctx) {
    let k = -1;
    for (let i = 0; i < J.length; i++) if (J[i].v && VERBES_DIRE.test(J[i].v)) { k = i; break; }
    { const b = J.findIndex((t, i) => i === k + 1 && /^(bonjour|bonsoir|merci|pardon|adieu)$/.test(t.m)), q = J.find((t, i) => i > k + 1 && t.per !== undefined); if (k >= 0 && b > 0 && q && !(J[k].v === 'demander')) return { dest: P[q.per], mode: 'que', r: [Object.assign({}, J[b])], bonjour: 1 }; }
    if (k < 0 || (J[k - 1] && /^(je|il|elle)$/.test(J[k - 1].m) || J[k - 1] && J[k - 1].per !== undefined && k === 1 && !P[J[k - 1].per].pron)) return null;
    if (J.slice(0, k).some(t => /^(je|pourquoi|comment|que)$/.test(t.m) && !J.slice(0, k).some(x => /^(vouloir|falloir|aimer|demander|pouvoir|aller|devoir)$/.test(x.v || '')))) return null;
    // à qui ?
    let d = -1; for (const i of [k + 1, k + 2, k + 3, k + 4, k + 5, k - 1]) if (J[i] && i >= 0 && J[i].per !== undefined && !J.slice(k + 1, i).some(t => t.m === 'que' || t.m === 'de' && J[i].per !== undefined && J[k].v !== 'prevenir' && i > k + 2) && (i > k || P[J[i].per].pron)) { d = i; break; }
    const village = J.findIndex((t, i) => i > k && i < k + 5 && /^(village|autres|gens|monde)$/.test(t.m));
    if (d < 0 && village < 0) return null;
    const dest = d >= 0 ? P[J[d].per] : { ids: [], id: 0, tous: true };
    let i = Math.max(k, d, village) + 1; while (J[i] && J[i].m === ',') i++;
    if (!J[i] || J[i].ponct && J[i].m !== ':') return { dest, vide: true, demande: J[k].v === 'demander' };
    let mode = ''; if (J[i].m === 'que' || J[i].m === ':') mode = 'que'; else if (J[i].m === 'de') mode = 'de'; else if (J[i].m === 'si' || /^(comment|pourquoi|ou|quand|ce|quel|quelle|qui|combien)$/.test(J[i].m)) mode = 'question'; else return null;
    let r = J.slice(i + (mode === 'question' ? (J[i].m === 'si' ? 1 : 0) : 1)).map(t => Object.assign({}, t));
    if (!r.length) return { dest, vide: true };
    if (J[k].v === 'demander' && mode === 'que') mode = 'de_que';
    const cible = new Set(dest.ids), porteur = { ids: [h.id], id: h.id, pron: true };
    let kp = -1; const lui = () => { if (kp < 0) { kp = P.length; P.push(porteur); } return kp; };
    for (let j = 0; j < r.length; j++) { // on change de point de vue
      const t = r[j], s = r[j + 1];
      if (t.per !== undefined) { const p = P[t.per]; if (p.pron && p.ids.some(id => cible.has(id)) || !p.pron && p.ids.length === 1 && cible.has(p.id)) { const suj = s && (s.v || /^(ne|te|me|a|est)$/.test(s.m)) && !(r[j - 1] && /^(je|tu|on)$/.test(r[j - 1].m)); r[j] = { m: suj && !(r[j - 1] && r[j - 1].m === 'je') && !(s.v && r[j - 1] && r[j - 1].per !== undefined) ? 'tu' : r[j - 1] && r[j - 1].v ? 'toi' : 'te' }; r[j].l = r[j].m; if (r[j - 1] && r[j - 1].m === 'je') r[j].m = r[j].l = 'te'; if (PREP.test(r[j - 1] ? r[j - 1].m : '')) r[j].m = r[j].l = 'toi'; } continue; }
      if (t.m === 'il' || t.m === 'elle') { if (!(s && (['falloir', 'pleuvoir'].includes(s.v) || s.m === 'y'))) { t.m = t.l = 'tu'; } } else if (t.m === 'lui') { t.m = t.l = PREP.test(r[j - 1] ? r[j - 1].m : '') ? 'toi' : 'te'; }
      else if (t.m === 'l' || (t.m === 'le' || t.m === 'la') && s && s.v && !(s.m in AUSSI_NOMS)) { t.m = t.l = 'te'; }
      else if (t.m === 'tu' || t.m === 'te' || t.m === 'toi') { t.per = lui(); t.m = t.l = '@' + t.per; }
      else if (t.m === 'son' || t.m === 'sa' || t.m === 'ses') t.m = t.l = t.m === 'son' ? 'ton' : t.m === 'sa' ? 'ta' : 'tes';
    }
    return { dest, mode, r, texte: r.map(t => t.o || t.m).join(' ') };
  }

  // ================= 6. l'analyse complète =================
  function analyser(h, texte, ctx = {}) {
    const J = decouper(texte), c = { recents: (ctx.recents || []).slice(), vil: 0 };
    const P = reperer(h, J, c); conjuguer(J); pronoms(h, J, P, c);
    // un verbe mal repéré faute d'accent ou de sujet : on repasse après les pronoms
    const actes = []; let salut = false;
    // phrases d'abord (pour que « dis à X que … » garde tout son message)
    const phrases = []; { let cur = []; for (const t of J) { cur.push(t); if (t.ponct && /[.!?;]/.test(t.m)) { phrases.push(cur); cur = []; } } if (cur.length) phrases.push(cur); }
    for (const ph of phrases) {
      const msg = message(ph, P, h, c);
      if (msg && !msg.vide) {
        const sous = [], kd = ph.findIndex(t => t.v && VERBES_DIRE.test(t.v)); let ke = -1; // ce qui est dit avant (« va voir Paul et dis-lui que… »)
        for (let i = 1; i < kd; i++) if (/^(et|puis|,|ensuite)$/.test(ph[i].m)) ke = i;
        if (ke > 0 && ph.slice(0, ke).some(t => t.v || t.imp)) for (const cl of propositions(ph.slice(0, ke))) { const a = sens(cl, P, h); a.lien = cl.lien; if (a.salut || a.id === 'salut') salut = true; else if (a.g) actes.push(a); }
        const q = msg.mode === 'question', de = msg.mode === 'de' || msg.mode === 'de_que';
        conjuguer(msg.r); const dests = msg.dest.ids.map(id => G.habs.get(id)).filter(Boolean), oreille = dests[0] || h;
        for (const cl of propositions(msg.r)) { cl.q = q; if (!cl.j.length) continue; const a = sens(cl, P, oreille, de && !cl.lien); a.lien = cl.lien; sous.push(a); }
        const p0 = ph.find(t => t.v && /^(dire|annoncer|demander|prevenir|avertir)/.test(t.v)), neg = p0 && ph.slice(0, ph.indexOf(p0)).some(t => t.m === 'ne') ;
        actes.push({ g: 'ordre', id: msg.dest.tous || (msg.dest.ids.length > 3) ? 'annoncer' : 'message', neg, qui: [msg.dest], p: {}, message: lier(sous), texteMsg: joli(msg.r, P), question: q, demande: de, poli: ph.some(t => t.m === '§poli'), s: lemme(ph) });
        continue;
      }
      const L = []; for (const cl of propositions(ph)) { const a = sens(cl, P, h, cl.lien === 'si' && /^ tu /.test(lemme(cl.j)) && propositions(ph).length > 1 ? true : false); a.lien = cl.lien; if (a.salut || a.id === 'salut') salut = true; if (a.g) L.push(a); }
      if (msg && msg.vide) { L.length = 0; L.push({ g: 'ordre', id: 'parler_a', qui: [msg.dest], p: {}, s: lemme(ph), neg: false }); }
      actes.push(...lier(L));
    }
    // un pronom que personne n'explique
    const flou = J.find(t => t.inconnu);
    rapprocher(actes); for (const a of actes) if (/^(emmenager|visiter_village)$/.test(a.id) && !a.p.vil && c.vil) a.p.vil = c.vil; // « il y a X, là-bas. Va y vivre. »
    return { actes: actes.filter(a => a.id !== 'salut' || actes.length === 1), salut, flou: flou ? flou.m : '', P, texte, plat: lemme(J) };
  }
  // raisons, conditions, menaces, récompenses : on les accroche à l'ordre qu'elles accompagnent
  function lier(L) {
    const R = [];
    for (let k = 0; k < L.length; k++) {
      const a = L[k], ordre = R.slice().reverse().find(x => x.g === 'ordre');
      if ((a.lien === 'raison' || a.lien === 'pour') && ordre) { (ordre.raisons || (ordre.raisons = [])).push(a); continue; }
      if (a.lien === 'sinon' && ordre) { a.menace = true; ordre.menace = a; continue; }
      if (a.lien === 'si') { const b = L[k + 1]; if (a.g === 'ordre' && b && (b.id === 'je_promets' || /^ je /.test(b.s || ''))) { if (b.p && b.p.don === 'chatiment') { a.menace = b; if (a.nie) { a.id = a.base; a.nie = false; a.neg = false; a.duree = ''; } } else a.recompense = b; R.push(a); k++; continue; } if (b && b.g === 'ordre') { (b.raisons || (b.raisons = [])).push(Object.assign(a, { si: true })); continue; } }
      if (a.g === 'fait' && a.id === 'je_promets' && ordre && !ordre.recompense && !ordre.menace) { if (a.p.don === 'chatiment') ordre.menace = a; else ordre.recompense = a; continue; }
      R.push(a);
    }
    return rapprocher(R);
  }
  function rapprocher(R) {
    // un fait juste avant ou juste après un ordre lui sert de raison (« Emma est malade. Va la voir. »)
    for (let k = 0; k < R.length; k++) if (R[k].g === 'fait' && R[k].id && /^(etat_de|danger|besoin_toi|aime_toi|tresor|menteur|mal_de|bien_de|tu_reussir|je_taime|je_suis_la|cest_ton_reve|deteste_toi)$/.test(R[k].id)) { const o = R[k + 1] && R[k + 1].g === 'ordre' ? R[k + 1] : R[k - 1] && R[k - 1].g === 'ordre' ? R[k - 1] : null; if (o) { (o.raisons || (o.raisons = [])).push(R[k]); R.splice(k, 1); k--; } }
    return R;
  }
  // réécrit proprement les mots d'un message (« je te aimer » n'est jamais affiché : on garde les mots d'origine, avec les bons pronoms)
  const TU_IL = { es: 'est', as: 'a', vas: 'va', veux: 'veut', peux: 'peut', dois: 'doit', viens: 'vient', fais: 'fait', dis: 'dit', sais: 'sait', pars: 'part', prends: 'prend', seras: 'sera', auras: 'aura' }, IL_TU = Object.fromEntries(Object.entries(TU_IL).map(([a, b]) => [b, a]));
  function joli(r, P) {
    let s = '', suj = ''; r = r.map(t => Object.assign({}, t)); // le verbe suit son nouveau sujet : « tu l'aimes » → « Paul t'aime »
    for (const t of r) {
      if (t.per !== undefined && P[t.per].pron && t.o && /^tu$/i.test(t.o)) suj = 'il'; else if (t.m === 'tu' && t.o && /^(il|elle)$/i.test(t.o) || t.m === 'tu' && !t.o) suj = 'tu';
      else if (t.v && suj && t.o) { const o = t.o.toLowerCase(); if (suj === 'il') t.o = TU_IL[o] || (t.v.endsWith('er') ? o.replace(/es$/, 'e') : o.replace(/s$/, 't')); else t.o = IL_TU[o] || (t.v.endsWith('er') && /[^é]e$/.test(o) ? o + 's' : o); suj = ''; }
    }
    r.forEach((t, k) => {
      if (t.ponct) { s = s.trimEnd() + t.m + ' '; return; } let w = t.per !== undefined && (!t.o || /^(tu|te|toi|il|elle|lui|le|la|l)$/i.test(t.o)) ? P[t.per] && fiche(P[t.per].id) ? fiche(P[t.per].id).prenom : t.o || '' : t.per !== undefined ? (P[t.per].rel && fiche(P[t.per].id) ? fiche(P[t.per].id).prenom : t.o) : (t.o && plat(t.o).replace(/^(j|n|d|l|m|s|c|t|qu)$/, '') === t.m ? t.o : t.m === '§poli' ? 's\'il te plaît' : t.o && !['tu', 'te', 'toi', 'ton', 'ta', 'tes'].includes(t.m) ? t.o : t.m);
      if (!w) return; const n = r[k + 1], suiv = n && (n.o || n.m) || '';
      if (/^(je|te|ne|me|que|de|se|le|la|j|n|m|d|qu|s|l|c|t)$/i.test(w) && /^[aeiouyhéèêâîôœ]/i.test(suiv) && !(n && n.ponct) && !/^(la)$/i.test(w) || /^(j|n|m|d|qu|s|l|c|t)$/i.test(w)) s += (w.length > 1 && w !== 'qu' ? w.slice(0, -1) : w) + '\''; else s += w + ' ';
    });
    return s.trim().replace(/[\s.!?,]+$/, '').replace(/\btu (est|a|va|sera|aura|était|avait)\b/g, (m, v) => 'tu ' + { est: 'es', a: 'as', va: 'vas', sera: 'seras', aura: 'auras', 'était': 'étais', avait: 'avais' }[v]);
  }

  // quand rien ne correspond, les mots donnent quand même une idée : on propose, il demandera confirmation
  const INDICES = { metier_soldat: 'battre combattre guerrier arme epee lance armee defendre ennemi', fortifier: 'mur muraille defendre proteger village danger porte attaque', grenier: 'nourriture manger pain recolte provision hiver reserve grenier faim eau puits', travailler: 'travail travailler effort ouvrage tache eau puits aider', reposer: 'repos reposer calme vacance fatigue dormir sommeil souffler tranquille', parler_a: 'parler voir dire visite rencontrer ami compagnie seul gens', eviter: 'mefier danger eviter loin fuir louche confiance', reconcilier: 'paix pardon excuse dispute fache colere rancune', caractere_courageux: 'courage courageux peur fort oser brave affronter risque', caractere_joyeux: 'sourire rire heureux joie triste bonheur amuser plaisir', caractere_genereux: 'gentil partager donner aider genereux bon autre', explorer: 'explorer monde voyage loin horizon decouvrir chemin route partir', chercher_amour: 'amour coeur couple celibataire mariage marier femme mari', enfant: 'enfant bebe famille naissance fils fille', reve: 'reve destin espoir realiser but envie passion', prier_toujours: 'prier dieu ciel foi croire priere temple', planter: 'arbre planter graine foret jardin', inventer_: '', chef: 'chef diriger pouvoir roi commander mener place', quitter_village: 'partir quitter ailleurs loin village fuir', musique: 'musique flute tambour chanson air', oublier: 'oublier passe page laisser tomber histoire' };
  function deviner(h, texte) { // → { id, p } ou null
    const J = decouper(texte); conjuguer(J); const m = new Set(J.filter(t => !t.ponct).flatMap(t => [t.l, t.m])); let b = null, n = 0;
    for (const k in INDICES) { let c = 0; for (const w of INDICES[k].split(' ')) if (w && m.has(w)) c++; if (c > n) { n = c; b = k; } }
    if (!b) return null; const [id, x] = b.startsWith('caractere_') || b.startsWith('metier_') ? b.split('_') : [b, '']; return { id, p: id === 'metier' ? { metier: x } : id === 'caractere' ? { trait: x } : {}, force: n };
  }

  return { analyser, deviner, plat, distance, savoirDe, RELATIONS, METIERS_MOTS, TRAITS_MOTS, FORMES, decouper };
})();
