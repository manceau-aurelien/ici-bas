'use strict';
// ===== Ici-Bas · noms des habitants, des villages et des royaumes =====

const NOMS = {
  humain: {
    h: ['Aldric', 'Anselme', 'Arthur', 'Aymeric', 'Baptiste', 'Barnabé', 'Basile', 'Bastien', 'Benoît', 'Bertrand', 'Célestin', 'Clovis',
      'Colin', 'Corentin', 'Côme', 'Denis', 'Édouard', 'Élie', 'Émile', 'Enguerrand', 'Étienne', 'Eudes', 'Félix', 'Florent', 'Gaspard',
      'Gauthier', 'Gilles', 'Guilhem', 'Hector', 'Hugo', 'Jehan', 'Joachim', 'Josselin', 'Jules', 'Léon', 'Loïc', 'Louis', 'Lucien',
      'Marius', 'Mathis', 'Mathurin', 'Maxence', 'Nestor', 'Noé', 'Octave', 'Odon', 'Pierre', 'Quentin', 'Raoul', 'Rémi', 'Renaud',
      'Roland', 'Sacha', 'Simon', 'Tancrède', 'Théo', 'Thibault', 'Tristan', 'Valentin', 'Victor', 'Yvain', 'Zacharie', 'Amaury', 'Firmin'],
    f: ['Adèle', 'Agathe', 'Albane', 'Alix', 'Anaïs', 'Apolline', 'Aude', 'Aurore', 'Bérénice', 'Blanche', 'Brune', 'Capucine', 'Céleste',
      'Clémence', 'Clotilde', 'Colombe', 'Constance', 'Éléonore', 'Élise', 'Emma', 'Faustine', 'Flore', 'Garance', 'Gisèle', 'Hélène',
      'Héloïse', 'Hortense', 'Inès', 'Iseult', 'Jeanne', 'Joséphine', 'Juliette', 'Léonie', 'Lise', 'Lou', 'Louise', 'Lucie', 'Mahaut',
      'Margot', 'Marguerite', 'Mathilde', 'Maud', 'Mélisande', 'Nina', 'Ombeline', 'Pernelle', 'Rose', 'Salomé', 'Sixtine', 'Solène',
      'Suzanne', 'Victoire', 'Violette', 'Yolande', 'Zélie', 'Bertille', 'Gabrielle', 'Philippine'],
    famille: ['Dubois', 'Lefèvre', 'Marchand', 'Duval', 'Fontaine', 'Bonnet', 'Moreau', 'Rivière', 'Chevalier', 'Mercier', 'Roux', 'Garnier',
      'Lambert', 'Faure', 'Brun', 'Perrin', 'Morel', 'Girard', 'Boyer', 'Delorme', 'Charpentier', 'Meunier', 'Tisserand', 'Fournier',
      'Berger', 'Pelletier', 'Vasseur', 'Lebrun', 'Courtois', 'Delacroix', 'Beaumont', 'Dumont', 'Lacombe', 'Marais', 'Rocher', 'Vigneron',
      'Bouvier', 'Lemaire', 'Perrot', 'Delaunay', 'Laforêt', 'Hardy', 'Leroy', 'Picard', 'Breton', 'Lenoir', 'Belair', 'Fabre', 'Carré'],
    village: ['Clairval', 'Hautbourg', 'Bellerive', 'Beaumont', 'Rochefort', 'Valbourg', 'Chênecourt', 'Montclair', 'Préchamp', 'Boisfontaine',
      'Vieuxmoulin', 'Grandlac', 'Bellecombe', 'Blancpré', 'Fontclaire', 'Bourg-Fleuri', 'Saulnay', 'Roncevaux', 'Mirepré', 'Haute-Rive',
      'Clairefont', 'Beauchêne', 'Pierrelune', 'Val-Doré', 'Merlerive', 'Châtelbois', 'Aubeterre', 'Champvert', 'Rivebelle', 'Douceval'],
    royaume: ['Royaume de ', 'Comté de ', 'Duché de ', 'Royaume de ']
  },
  sylvain: {
    debut: ['Ae', 'Ela', 'Ili', 'Syl', 'Tha', 'Lua', 'Eri', 'Nae', 'Fae', 'Ara', 'Lio', 'Ysa', 'Ola', 'Mae', 'Cae', 'Vael'],
    milieu: ['ri', 'the', 'la', 'ni', 'wa', 've', 'li', 'ra', 'ssi', 'lo', 'nde', ''],
    finH: ['ion', 'as', 'iel', 'or', 'ith', 'ren', 'wyn', 'ael', 'dril', 'os'],
    finF: ['wen', 'ielle', 'ane', 'ys', 'ée', 'ira', 'elle', 'ia', 'lith', 'aë'],
    famille: ['Feuillevent', 'Chantelune', 'Rosée-d\'Aube', 'Brisemousse', 'Saule-d\'Argent', 'Clairefougère', 'Étoilebois', 'Ruisselune',
      'Fleurdegivre', 'Ventdoré', 'Mousseclaire', 'Ombrechêne', 'Lumesaule', 'Aubépine', 'Chantebrise', 'Ramure-Claire', 'Pluie-d\'Été'],
    village: ['Lunebois', 'Sylve-d\'Argent', 'Clairsaule', 'Aubeval', 'Ombrefeuille', 'Brumesylve', 'Chantebois', 'Rosée-Lune', 'Haute-Ramure',
      'Feuillombre', 'Murmurebois', 'Val-des-Lucioles', 'Clairière-d\'Or', 'Mousselune', 'Cœur-de-Chêne', 'Source-Claire'],
    royaume: ['Sylve de ', 'Bosquet de ', 'Sylve de ']
  },
  nain: {
    h: ['Borin', 'Durgan', 'Thorvald', 'Gromli', 'Balthor', 'Kazmir', 'Orvik', 'Brokk', 'Hargrim', 'Torbek', 'Nordri', 'Fundrin', 'Grimald',
      'Ulfrik', 'Barik', 'Dorgal', 'Haldor', 'Ragnil', 'Skarn', 'Tobrik', 'Vorin', 'Gundar'],
    f: ['Hilda', 'Brunna', 'Dagny', 'Thyra', 'Gerda', 'Ragna', 'Solveig', 'Ingrid', 'Helka', 'Borgny', 'Sigrun', 'Astrid', 'Kelda', 'Runa',
      'Ylva', 'Disa', 'Freydis', 'Gudrun'],
    famille: ['Barbe-de-Fer', 'Martelroc', 'Pioche-d\'Or', 'Fendroc', 'Durmarteau', 'Forgefeu', 'Brisepierre', 'Cœur-de-Granit',
      'Poing-d\'Acier', 'Roc-Profond', 'Enclume', 'Barbegrise', 'Taillefer', 'Ventre-d\'Ours', 'Haute-Forge', 'Mine-d\'Argent'],
    village: ['Forgeroc', 'Hautepierre', 'Mine-Profonde', 'Durgarde', 'Rochenclume', 'Granitfort', 'Cœur-du-Mont', 'Barbe-Roche', 'Ferhold',
      'Brasier-Gris', 'Porte-de-Pierre', 'Fond-d\'Argent', 'Mont-Tonnerre', 'Roc-Veilleur'],
    royaume: ['Clan de ', 'Royaume de ', 'Fief de ']
  },
  orque: {
    h: ['Grak', 'Uzgul', 'Thrak', 'Morg', 'Krul', 'Durz', 'Zug', 'Brak', 'Ruk', 'Gulm', 'Narg', 'Vrok', 'Mok', 'Drag', 'Hurz', 'Skar',
      'Gotz', 'Ulmak', 'Barz', 'Kragg'],
    f: ['Mogra', 'Ushka', 'Zarga', 'Rukka', 'Shagra', 'Vola', 'Durga', 'Kesha', 'Murza', 'Yazga', 'Bolga', 'Grusha', 'Okra', 'Zula'],
    famille: ['Dent-Cassée', 'Poing-Lourd', 'Croc-Rouge', 'Œil-de-Braise', 'Peau-de-Fer', 'Hurle-Lune', 'Pied-Boueux', 'Grande-Mâchoire',
      'Os-Rongé', 'Crâne-Dur', 'Cri-Sauvage', 'Ventre-Creux', 'Sang-Noir', 'Mange-Pierre'],
    village: ['Krag-Tor', 'Fosse-Grise', 'Crocburg', 'Gruk-Mar', 'Os-Brisé', 'Boue-Noire', 'Ulgar', 'Morgrok', 'Tor-Kazar', 'Roc-Hurlant',
      'Camp-des-Crocs', 'Grom-Dur', 'Marais-Rouge', 'Skarnak'],
    royaume: ['Horde de ', 'Clan de ', 'Horde de ']
  }
};

function prenomAuHasard(race, sexe) {
  const n = NOMS[race];
  if (race === 'sylvain') {
    return choisir(n.debut) + choisir(n.milieu) + choisir(sexe === 'f' ? n.finF : n.finH);
  }
  return choisir(sexe === 'f' ? n.f : n.h);
}
function familleAuHasard(race) { return choisir(NOMS[race].famille); }

function nomVillageAuHasard(race) {
  const pris = new Set();
  if (typeof G !== 'undefined' && G) for (const v of G.vils.values()) pris.add(v.nom);
  if (typeof G !== 'undefined' && G && G.mortsVils) for (const n of G.mortsVils) pris.add(n);
  const liste = NOMS[race].village.filter(n => !pris.has(n));
  if (liste.length) return choisir(liste);
  return choisir(NOMS[race].village) + '-' + choisir(['le-Neuf', 'le-Haut', 'le-Bas', 'la-Neuve', 'd\'en-Bas', 'du-Lac']);
}
function nomRoyaumeAuHasard(race, nomVillage) {
  const art = choisir(NOMS[race].royaume);
  const voy = /^[AEIOUYÉÈÊÂÎÔŒaeiouyéèêâîô]/.test(nomVillage);
  return voy && art.endsWith('de ') ? art.slice(0, -3) + 'd\'' + nomVillage : art + nomVillage;
}
