// Balancement des plans après la prise de mesure chez le client.
// Pour chaque mur, l'écart entre la mesure prise et le plan de vente est absorbé par les fileurs de ce mur
// (pièces marquées « ajustable ») : partagé également, le reste au 1/16 va au premier fileur.
// Le résultat est une nouvelle révision unique du plan et de la liste de pièces. Appelé par lib/actions.ts.

import type { Modele, Mur, Piece } from "./types";

export interface EcartMur {
  mur: Mur;
  ecart: number; // seizièmes : positif, le mur réel est plus long que le plan de vente
  fileurs: number; // nombre de fileurs qui absorbent l'écart
}

// Écart de chaque mur mesuré, et combien de fileurs le prendront.
function ecartsDesMurs(murs: Mur[], modele: Modele): EcartMur[] {
  const resultat: EcartMur[] = [];
  for (const mur of murs) {
    if (mur.mesure === null) {
      continue;
    }
    const fileurs = modele.pieces.filter((p) => p.mur === mur.id && p.ajustable).length;
    resultat.push({ mur, ecart: mur.mesure - mur.plan, fileurs });
  }
  return resultat;
}

// Un mur dont l'écart ne peut pas être absorbé : pas de fileur, ou fileur qui deviendrait trop étroit.
// RÉGLAGE : largeur minimale d'un fileur après balancement, en seizièmes (1/2 po).
export const LARGEUR_MINIMALE_FILEUR = 8;

export interface ResultatBalancement {
  pieces: Piece[];
  problemes: string[]; // vide si le balancement est possible
}

// Calcule la liste de pièces balancée à partir du plan de vente et des mesures prises.
export function balancer(planDeVente: Modele, murs: Mur[]): ResultatBalancement {
  const pieces: Piece[] = structuredClone(planDeVente.pieces);
  const problemes: string[] = [];

  for (const { mur, ecart, fileurs } of ecartsDesMurs(murs, planDeVente)) {
    if (ecart === 0) {
      continue;
    }
    if (fileurs === 0) {
      problemes.push("Le mur " + mur.id + " (" + mur.libelle + ") n'a aucun fileur pour absorber l'écart : il faut revoir le plan.");
      continue;
    }
    // Partage de l'écart : chaque fileur prend sa part entière en seizièmes, le premier prend le reste.
    const part = Math.trunc(ecart / fileurs);
    const reste = ecart - part * fileurs;
    let premier = true;
    for (const piece of pieces) {
      if (piece.mur !== mur.id || !piece.ajustable) {
        continue;
      }
      piece.largeur = piece.largeur + part + (premier ? reste : 0);
      premier = false;
      if (piece.largeur < LARGEUR_MINIMALE_FILEUR) {
        problemes.push("Le fileur " + piece.code + " deviendrait trop étroit sur le mur " + mur.id + " : il faut revoir le plan.");
      }
    }
  }
  return { pieces, problemes };
}

// Lettre de la révision suivante : A, puis B, C...
export function revisionSuivante(lettre: string): string {
  return String.fromCharCode(lettre.charCodeAt(0) + 1);
}
