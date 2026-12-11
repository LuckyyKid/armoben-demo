// Lectures calculées à partir d'une pièce : surface des panneaux, façades, quincaillerie et liste de débitage.
// Appelé par l'estimation, les besoins d'approvisionnement et les exports de production :
// une seule source, si la pièce change, le prix, les achats et le débitage changent ensemble.

import { piedsCarres, pouces } from "./mesures";
import { CHARNIERE, COULISSE, EPAISSEUR_CAISSON, FINIS, PATTE, RAIL, SUPPORT_TABLETTE, type ArticleQuincaillerie, type Fini } from "./reglages";
import type { Piece } from "./types";

// RÉGLAGE : jeu entre deux façades et autour d'elles, en seizièmes (1/8 po).
const JEU_FACADES = 2;
// RÉGLAGE : hauteur d'une façade de tiroir quand le caisson a aussi des portes, en seizièmes (6 po).
const HAUTEUR_TIROIR_HAUT = pouces(6);
// RÉGLAGE : au-delà de cette hauteur de porte, on pose trois charnières au lieu de deux (40 po).
const HAUTEUR_TROIS_CHARNIERES = pouces(40);
// Épaisseur du dos de caisson, en seizièmes (1/4 po).
const EPAISSEUR_DOS = 4;

export function trouverFini(nom: string | null): Fini | null {
  if (nom === null) {
    return null;
  }
  const fini = FINIS.find((f) => f.nom === nom);
  if (!fini) {
    throw new Error("Fini « " + nom + " » absent de FINIS (lib/reglages.ts).");
  }
  return fini;
}

// Une pièce avec un caisson (et donc des panneaux à découper), par opposition au fileur et au panneau.
function estCaisson(piece: Piece): boolean {
  return piece.type !== "fileur" && piece.type !== "panneau de finition";
}

export interface Panneau {
  piece: string; // code de la pièce, ex. B-01
  nom: string; // Côté, Dessous, Dos...
  materiau: string;
  longueur: number; // seizièmes
  largeur: number; // seizièmes
  epaisseur: number; // seizièmes
  quantite: number; // pour une pièce
}

// Liste de débitage d'une pièce : les panneaux à découper pour UNE pièce.
export function debitage(piece: Piece): Panneau[] {
  const ep = EPAISSEUR_CAISSON[piece.materiau];
  const l = piece.largeur;
  const h = piece.hauteur;
  const p = piece.profondeur;
  const base = { piece: piece.code, materiau: piece.materiau, epaisseur: ep };

  if (piece.type === "fileur") {
    return [{ ...base, nom: "Fileur", longueur: h, largeur: l, quantite: 1 }];
  }
  if (piece.type === "panneau de finition") {
    return [{ ...base, nom: "Panneau de finition", longueur: h, largeur: p, quantite: 1 }];
  }

  const panneaux: Panneau[] = [
    { ...base, nom: "Côté", longueur: h, largeur: p, quantite: 2 },
    { ...base, nom: "Dessous", longueur: l - 2 * ep, largeur: p, quantite: 1 },
  ];
  // Un caisson bas a deux traverses de 4 po sous le comptoir ; les autres ont un dessus plein.
  if (piece.type === "caisson bas" || piece.type === "vanité") {
    panneaux.push({ ...base, nom: "Traverse", longueur: l - 2 * ep, largeur: pouces(4), quantite: 2 });
  } else {
    panneaux.push({ ...base, nom: "Dessus", longueur: l - 2 * ep, largeur: p, quantite: 1 });
  }
  panneaux.push({ ...base, nom: "Dos", materiau: "panneau de dos 1/4 po", longueur: h, largeur: l, epaisseur: EPAISSEUR_DOS, quantite: 1 });
  if (piece.tablettes > 0) {
    panneaux.push({ ...base, nom: "Tablette", longueur: l - 2 * ep - 1, largeur: p - pouces(1), quantite: piece.tablettes });
  }
  return panneaux;
}

// Surface de panneau à découper pour UNE pièce, en pieds carrés.
export function surfacePanneaux(piece: Piece): number {
  let surface = 0;
  for (const panneau of debitage(piece)) {
    surface = surface + piedsCarres(panneau.longueur, panneau.largeur) * panneau.quantite;
  }
  return surface;
}

export interface Facade {
  piece: string;
  nom: "Porte" | "Façade de tiroir";
  largeur: number; // seizièmes
  hauteur: number;
  quantite: number; // pour une pièce
  fini: string;
}

// Façades d'UNE pièce (portes et façades de tiroirs), avec leurs dimensions au 1/16.
export function facades(piece: Piece): Facade[] {
  if (piece.fini === null || (piece.portes === 0 && piece.tiroirs === 0)) {
    return [];
  }
  const resultat: Facade[] = [];
  const largeurUtile = piece.largeur - JEU_FACADES;
  const hauteurUtile = piece.hauteur - JEU_FACADES;

  let hauteurPortes = hauteurUtile;
  if (piece.tiroirs > 0 && piece.portes > 0) {
    // Tiroirs en haut, portes dessous.
    resultat.push({ piece: piece.code, nom: "Façade de tiroir", largeur: largeurUtile, hauteur: HAUTEUR_TIROIR_HAUT, quantite: piece.tiroirs, fini: piece.fini });
    hauteurPortes = hauteurUtile - piece.tiroirs * (HAUTEUR_TIROIR_HAUT + JEU_FACADES);
  } else if (piece.tiroirs > 0) {
    // Tiroirs seulement : la hauteur est partagée également.
    const hauteurTiroir = Math.floor((hauteurUtile - JEU_FACADES * (piece.tiroirs - 1)) / piece.tiroirs);
    resultat.push({ piece: piece.code, nom: "Façade de tiroir", largeur: largeurUtile, hauteur: hauteurTiroir, quantite: piece.tiroirs, fini: piece.fini });
  }

  if (piece.portes > 0) {
    const largeurPorte = Math.floor((largeurUtile - JEU_FACADES * (piece.portes - 1)) / piece.portes);
    resultat.push({ piece: piece.code, nom: "Porte", largeur: largeurPorte, hauteur: hauteurPortes, quantite: piece.portes, fini: piece.fini });
  }
  return resultat;
}

// Surface de façades d'UNE pièce, en pieds carrés.
export function surfaceFacades(piece: Piece): number {
  let surface = 0;
  for (const facade of facades(piece)) {
    surface = surface + piedsCarres(facade.largeur, facade.hauteur) * facade.quantite;
  }
  return surface;
}

export interface LigneQuincaillerie {
  article: ArticleQuincaillerie;
  quantite: number; // pour une pièce
}

// Quincaillerie d'UNE pièce, déduite de ses portes, tiroirs, tablettes et de son mode d'installation.
export function quincaillerie(piece: Piece): LigneQuincaillerie[] {
  const lignes: LigneQuincaillerie[] = [];

  for (const facade of facades(piece)) {
    if (facade.nom === "Porte") {
      const parPorte = facade.hauteur > HAUTEUR_TROIS_CHARNIERES ? 3 : 2;
      lignes.push({ article: CHARNIERE, quantite: parPorte * facade.quantite });
    }
  }
  if (piece.tiroirs > 0) {
    lignes.push({ article: COULISSE, quantite: piece.tiroirs });
  }
  if (piece.tablettes > 0) {
    lignes.push({ article: SUPPORT_TABLETTE, quantite: piece.tablettes });
  }
  if (estCaisson(piece) && piece.installation === "sur pattes ajustables") {
    lignes.push({ article: PATTE, quantite: 4 });
  }
  if (piece.installation === "fixé au mur sur rail") {
    lignes.push({ article: RAIL, quantite: 1 });
  }
  return lignes;
}
