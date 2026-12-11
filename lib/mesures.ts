// Mesures au 1/16 de pouce. Les dimensions sont gardées en seizièmes (nombres entiers) pour ne jamais
// perdre de précision, et écrites comme sur un plan d'ébénisterie : « 35 7/16 po ».

export const SEIZIEMES_PAR_POUCE = 16;

// Transforme un nombre de pouces (ex. 35.4375) en seizièmes (567).
export function pouces(valeur: number): number {
  return Math.round(valeur * SEIZIEMES_PAR_POUCE);
}

function pgcd(a: number, b: number): number {
  if (b === 0) {
    return a;
  }
  return pgcd(b, a % b);
}

// 567 seizièmes devient « 35 7/16 ». La fraction est réduite : 8/16 s'écrit 1/2.
export function fraction(seiziemes: number): string {
  const signe = seiziemes < 0 ? "-" : "";
  const absolu = Math.abs(seiziemes);
  const entier = Math.floor(absolu / SEIZIEMES_PAR_POUCE);
  const reste = absolu % SEIZIEMES_PAR_POUCE;
  if (reste === 0) {
    return signe + entier;
  }
  const diviseur = pgcd(reste, SEIZIEMES_PAR_POUCE);
  const morceau = reste / diviseur + "/" + SEIZIEMES_PAR_POUCE / diviseur;
  if (entier === 0) {
    return signe + morceau;
  }
  return signe + entier + " " + morceau;
}

// « 35 7/16 po »
export function enPouces(seiziemes: number): string {
  return fraction(seiziemes) + " po";
}

// Écart avec son signe : « +5/16 po », « -1 1/4 po » ou « aucun écart ».
export function ecartEnPouces(seiziemes: number): string {
  if (seiziemes === 0) {
    return "aucun écart";
  }
  if (seiziemes > 0) {
    return "+" + enPouces(seiziemes);
  }
  return enPouces(seiziemes);
}

// « 30 × 34 1/2 × 24 po » (largeur × hauteur × profondeur)
export function dimensions(largeur: number, hauteur: number, profondeur: number): string {
  return fraction(largeur) + " × " + fraction(hauteur) + " × " + fraction(profondeur) + " po";
}

// Lit une mesure tapée à la main : « 143 », « 143 5/16 », « 143-5/16 » ou « 143,3125 ».
// Retourne les seizièmes, ou null si le texte n'est pas une mesure valide au 1/16.
export function lireMesure(texte: string): number | null {
  const propre = texte.trim().replace(",", ".").replace(/\s*po$/, "");
  if (propre === "") {
    return null;
  }

  // Le nombre entier, s'il y en a un, est séparé de la fraction par un espace ou un trait d'union.
  const avecFraction = /^(?:(\d+)[\s-]+)?(\d+)\/(\d+)$/.exec(propre);
  if (avecFraction) {
    const entier = avecFraction[1] ? Number(avecFraction[1]) : 0;
    const numerateur = Number(avecFraction[2]);
    const denominateur = Number(avecFraction[3]);
    // Le dénominateur doit diviser 16 (2, 4, 8 ou 16) pour tomber juste au seizième.
    if (denominateur === 0 || SEIZIEMES_PAR_POUCE % denominateur !== 0 || numerateur >= denominateur) {
      return null;
    }
    return entier * SEIZIEMES_PAR_POUCE + numerateur * (SEIZIEMES_PAR_POUCE / denominateur);
  }

  if (/^\d+(\.\d+)?$/.test(propre)) {
    const seiziemes = Number(propre) * SEIZIEMES_PAR_POUCE;
    // Une décimale qui ne tombe pas sur un seizième (ex. 12,3) est refusée plutôt qu'arrondie en silence.
    if (Math.abs(seiziemes - Math.round(seiziemes)) > 0.001) {
      return null;
    }
    return Math.round(seiziemes);
  }

  return null;
}

// Surface d'un rectangle en pieds carrés, à partir de deux côtés en seizièmes.
export function piedsCarres(cote1: number, cote2: number): number {
  const pouces1 = cote1 / SEIZIEMES_PAR_POUCE;
  const pouces2 = cote2 / SEIZIEMES_PAR_POUCE;
  return (pouces1 * pouces2) / 144;
}
