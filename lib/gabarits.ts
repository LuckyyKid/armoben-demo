// Gabarits de pièces : les listes de pièces types d'une cuisine de condo, d'une cuisinette,
// d'une vanité et d'une cuisine résidentielle. Utilisés par le jeu de données (lib/donnees.ts)
// et par le traitement automatique des courriels (lib/analyseCourriel.ts). Dimensions fictives.

import { pouces } from "./mesures";
import type { MateriauCaisson, ModeInstallation, Modele, Piece, TypePiece } from "./types";

interface OptionsPiece {
  mur?: string;
  ajustable?: boolean;
  portes?: number;
  tiroirs?: number;
  tablettes?: number;
  quantite?: number;
  installation?: ModeInstallation;
  materiau?: MateriauCaisson;
  sansFacade?: boolean;
}

// Mode d'installation habituel de chaque type de pièce.
const INSTALLATION_PAR_TYPE: Record<TypePiece, ModeInstallation> = {
  "caisson bas": "sur pattes ajustables",
  "caisson haut": "fixé au mur sur rail",
  colonne: "sur pattes ajustables",
  vanité: "suspendu",
  fileur: "vissé au caisson voisin",
  "panneau de finition": "vissé au caisson voisin",
};

// Crée une pièce. Les dimensions sont données en pouces (largeur, hauteur, profondeur).
function piece(code: string, type: TypePiece, description: string, taille: [number, number, number], fini: string, options: OptionsPiece = {}): Piece {
  const sansFacade = options.sansFacade === true || type === "fileur" || type === "panneau de finition";
  return {
    code,
    type,
    description,
    mur: options.mur ?? null,
    ajustable: options.ajustable === true,
    largeur: pouces(taille[0]),
    hauteur: pouces(taille[1]),
    profondeur: pouces(taille[2]),
    quantite: options.quantite ?? 1,
    materiau: options.materiau ?? "mélamine blanche 5/8 po",
    fini: sansFacade ? null : fini,
    portes: options.portes ?? 0,
    tiroirs: options.tiroirs ?? 0,
    tablettes: options.tablettes ?? 0,
    installation: options.installation ?? INSTALLATION_PAR_TYPE[type],
  };
}

// Cuisine de condo en L, environ 10 pieds de comptoir.
export function cuisineCondo(id: string, nom: string, unites: number, fini: string): Modele {
  return {
    id,
    nom,
    unites,
    pieces: [
      piece("B-01", "caisson bas", "Caisson d'évier", [36, 34.5, 24], fini, { portes: 2 }),
      piece("B-02", "caisson bas", "Caisson trois tiroirs", [18, 34.5, 24], fini, { tiroirs: 3 }),
      piece("B-03", "caisson bas", "Caisson tiroir et porte", [24, 34.5, 24], fini, { tiroirs: 1, portes: 1, tablettes: 1 }),
      piece("B-04", "caisson bas", "Caisson de coin", [36, 34.5, 24], fini, { portes: 1, tablettes: 1 }),
      piece("C-01", "colonne", "Garde-manger", [24, 84, 24], fini, { portes: 2, tablettes: 4 }),
      piece("H-01", "caisson haut", "Caisson haut d'évier", [36, 30, 12], fini, { portes: 2, tablettes: 2 }),
      piece("H-02", "caisson haut", "Caisson haut", [30, 30, 12], fini, { portes: 2, tablettes: 2 }),
      piece("H-03", "caisson haut", "Caisson au-dessus du réfrigérateur", [36, 15, 24], fini, { portes: 2 }),
      piece("F-01", "fileur", "Fileur bas contre le mur", [3, 34.5, 0.75], fini, { ajustable: true }),
      piece("F-02", "fileur", "Fileur haut contre le mur", [3, 30, 0.75], fini, { ajustable: true }),
      piece("P-01", "panneau de finition", "Panneau de finition du réfrigérateur", [0.75, 84, 25], fini),
    ],
  };
}

// Cuisinette de studio ou de résidence pour aînés.
export function cuisinette(id: string, nom: string, unites: number, fini: string): Modele {
  return {
    id,
    nom,
    unites,
    pieces: [
      piece("B-01", "caisson bas", "Caisson d'évier", [30, 34.5, 24], fini, { portes: 2 }),
      piece("B-02", "caisson bas", "Caisson trois tiroirs", [18, 34.5, 24], fini, { tiroirs: 3 }),
      piece("H-01", "caisson haut", "Caisson haut", [30, 30, 12], fini, { portes: 2, tablettes: 2 }),
      piece("H-02", "caisson haut", "Caisson haut", [18, 30, 12], fini, { portes: 1, tablettes: 2 }),
      piece("F-01", "fileur", "Fileur contre le mur", [3, 34.5, 0.75], fini, { ajustable: true }),
    ],
  };
}

// Vanité de salle de bain suspendue.
export function vanite(id: string, nom: string, unites: number, fini: string): Modele {
  return {
    id,
    nom,
    unites,
    pieces: [
      piece("V-01", "vanité", "Vanité suspendue deux tiroirs", [30, 20, 21], fini, { tiroirs: 2 }),
      piece("H-01", "caisson haut", "Armoire au-dessus de la toilette", [24, 24, 8], fini, { portes: 2, tablettes: 1 }),
    ],
  };
}

// Cuisine résidentielle sur deux murs, avec fileurs aux deux bouts du mur A pour le balancement.
// Mur A (évier) : 143 1/2 po au plan de vente. Mur B (colonnes et réfrigérateur) : 98 po.
export function cuisineResidentielle(id: string, nom: string, fini: string): Modele {
  const options = { materiau: "contreplaqué d'érable 3/4 po" as MateriauCaisson };
  return {
    id,
    nom,
    unites: 1,
    pieces: [
      piece("F-01", "fileur", "Fileur gauche du mur A", [2.25, 34.5, 0.75], fini, { ...options, mur: "A", ajustable: true }),
      piece("B-01", "caisson bas", "Caisson trois tiroirs", [21, 34.5, 24], fini, { ...options, mur: "A", tiroirs: 3 }),
      piece("B-02", "caisson bas", "Caisson d'évier", [36, 34.5, 24], fini, { ...options, mur: "A", portes: 2 }),
      piece("B-03", "caisson bas", "Caisson du lave-vaisselle, panneau seulement", [24, 34.5, 24], fini, { ...options, mur: "A", portes: 1 }),
      piece("B-04", "caisson bas", "Caisson casseroles", [30, 34.5, 24], fini, { ...options, mur: "A", tiroirs: 2 }),
      piece("B-05", "caisson bas", "Caisson d'épices", [9, 34.5, 24], fini, { ...options, mur: "A", tiroirs: 1, portes: 1 }),
      piece("B-06", "caisson bas", "Caisson tiroir et porte", [19, 34.5, 24], fini, { ...options, mur: "A", tiroirs: 1, portes: 1, tablettes: 1 }),
      piece("F-02", "fileur", "Fileur droit du mur A", [2.25, 34.5, 0.75], fini, { ...options, mur: "A", ajustable: true }),
      piece("H-01", "caisson haut", "Caisson haut", [30, 36, 13], fini, { ...options, mur: "A", portes: 2, tablettes: 2 }),
      piece("H-02", "caisson haut", "Caisson haut d'évier", [36, 30, 13], fini, { ...options, mur: "A", portes: 2, tablettes: 1 }),
      piece("H-03", "caisson haut", "Caisson haut", [30, 36, 13], fini, { ...options, mur: "A", portes: 2, tablettes: 2 }),
      piece("C-01", "colonne", "Colonne garde-manger", [24, 90, 24], fini, { ...options, mur: "B", portes: 4, tablettes: 5 }),
      piece("C-02", "colonne", "Colonne four et micro-ondes", [30, 90, 24], fini, { ...options, mur: "B", tiroirs: 2, portes: 2 }),
      piece("H-04", "caisson haut", "Caisson au-dessus du réfrigérateur", [36, 18, 24], fini, { ...options, mur: "B", portes: 2 }),
      piece("F-03", "fileur", "Fileur du mur B", [8, 90, 0.75], fini, { ...options, mur: "B", ajustable: true }),
      piece("P-01", "panneau de finition", "Panneau de finition du réfrigérateur", [0.75, 90, 25], fini, { ...options, mur: "B" }),
    ],
  };
}
