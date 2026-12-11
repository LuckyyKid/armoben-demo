// Exports du dossier de production, produits depuis la révision courante de la liste de pièces :
// liste de débitage et fiche façades en fichiers CSV, dessins d'atelier en SVG.
// Ce sont des fichiers d'échange pour l'outil de dessin et la machine de découpe déjà en place
// chez l'entreprise : la démo prépare le travail, elle ne pilote rien.

import { fraction } from "./mesures";
import { debitage, facades, trouverFini } from "./pieces";
import type { Dossier, Modele } from "./types";

// Les tableurs québécois lisent le point-virgule comme séparateur.
const SEPARATEUR = ";";

function ligneCsv(valeurs: (string | number)[]): string {
  const cellules: string[] = [];
  for (const valeur of valeurs) {
    const texte = String(valeur);
    // Une cellule qui contient le séparateur ou un guillemet est entourée de guillemets.
    if (texte.includes(SEPARATEUR) || texte.includes('"')) {
      cellules.push('"' + texte.replace(/"/g, '""') + '"');
    } else {
      cellules.push(texte);
    }
  }
  return cellules.join(SEPARATEUR);
}

export function csvListeDeDebitage(dossier: Dossier): string {
  const lignes = [ligneCsv(["Dossier", "Révision", "Modèle", "Pièce", "Panneau", "Matériau", "Longueur (po)", "Largeur (po)", "Épaisseur (po)", "Quantité totale"])];
  for (const modele of dossier.modeles) {
    for (const piece of modele.pieces) {
      for (const panneau of debitage(piece)) {
        const quantite = panneau.quantite * piece.quantite * modele.unites;
        lignes.push(
          ligneCsv([
            dossier.numero,
            dossier.revisionPlan,
            modele.nom,
            piece.code,
            panneau.nom,
            panneau.materiau,
            fraction(panneau.longueur),
            fraction(panneau.largeur),
            fraction(panneau.epaisseur),
            quantite,
          ]),
        );
      }
    }
  }
  return lignes.join("\n");
}

export function csvFicheFacades(dossier: Dossier): string {
  const lignes = [ligneCsv(["Dossier", "Révision", "Modèle", "Pièce", "Façade", "Largeur (po)", "Hauteur (po)", "Fini", "Fabrication", "Fournisseur", "Quantité totale"])];
  for (const modele of dossier.modeles) {
    for (const piece of modele.pieces) {
      const fini = trouverFini(piece.fini);
      for (const facade of facades(piece)) {
        lignes.push(
          ligneCsv([
            dossier.numero,
            dossier.revisionPlan,
            modele.nom,
            piece.code,
            facade.nom,
            fraction(facade.largeur),
            fraction(facade.hauteur),
            facade.fini,
            fini ? fini.fabrication : "",
            fini && fini.fournisseur ? fini.fournisseur : "usine",
            facade.quantite * piece.quantite * modele.unites,
          ]),
        );
      }
    }
  }
  return lignes.join("\n");
}

// RÉGLAGE : échelle des dessins d'atelier, en pixels par pouce, et marges.
const ECHELLE = 4;
const MARGE = 40;
const ESPACE_RANGEES = 70;

// Échappe un texte pour l'écrire dans un fichier SVG.
function texteSvg(texte: string): string {
  return texte.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Élévation simplifiée d'un modèle : une rangée pour les caissons bas, colonnes, vanités et fileurs,
// une rangée pour les caissons hauts, chaque pièce cotée en largeur.
function elevation(modele: Modele, y: number): { svg: string; hauteur: number; largeur: number } {
  const rangees = [
    { nom: "Bas, colonnes et fileurs", pieces: modele.pieces.filter((p) => p.type !== "caisson haut") },
    { nom: "Caissons hauts", pieces: modele.pieces.filter((p) => p.type === "caisson haut") },
  ];
  const morceaux: string[] = [];
  let curseurY = y;
  let largeurMax = 0;

  for (const rangee of rangees) {
    if (rangee.pieces.length === 0) {
      continue;
    }
    let hauteurRangee = 0;
    for (const piece of rangee.pieces) {
      hauteurRangee = Math.max(hauteurRangee, (piece.hauteur / 16) * ECHELLE);
    }
    morceaux.push('<text x="' + MARGE + '" y="' + (curseurY + 14) + '" font-size="13" font-weight="600">' + texteSvg(rangee.nom) + "</text>");
    const base = curseurY + 24 + hauteurRangee;
    let x = MARGE;
    for (const piece of rangee.pieces) {
      const largeur = (piece.largeur / 16) * ECHELLE;
      const hauteur = (piece.hauteur / 16) * ECHELLE;
      morceaux.push('<rect x="' + x + '" y="' + (base - hauteur) + '" width="' + largeur + '" height="' + hauteur + '" fill="none" stroke="#1b2433" stroke-width="1.5"/>');
      morceaux.push('<text x="' + (x + largeur / 2) + '" y="' + (base - hauteur / 2) + '" font-size="12" text-anchor="middle">' + texteSvg(piece.code) + "</text>");
      morceaux.push('<text x="' + (x + largeur / 2) + '" y="' + (base + 16) + '" font-size="11" text-anchor="middle">' + texteSvg(fraction(piece.largeur)) + "</text>");
      x = x + largeur + 6;
    }
    largeurMax = Math.max(largeurMax, x);
    curseurY = base + ESPACE_RANGEES - 30;
  }
  return { svg: morceaux.join("\n"), hauteur: curseurY - y, largeur: largeurMax };
}

export function svgDessinsAtelier(dossier: Dossier): string {
  const morceaux: string[] = [];
  let y = MARGE;
  let largeur = 600;
  morceaux.push('<text x="' + MARGE + '" y="' + y + '" font-size="16" font-weight="700">' + texteSvg(dossier.numero + ", " + dossier.titre + ", révision " + dossier.revisionPlan) + "</text>");
  morceaux.push('<text x="' + MARGE + '" y="' + (y + 20) + '" font-size="12">' + texteSvg("Dessins d'atelier simplifiés, cotes en pouces. Données fictives.") + "</text>");
  y = y + 50;

  for (const modele of dossier.modeles) {
    morceaux.push('<text x="' + MARGE + '" y="' + y + '" font-size="14" font-weight="700">' + texteSvg(modele.nom + ", " + modele.unites + " unités") + "</text>");
    const dessin = elevation(modele, y + 10);
    morceaux.push(dessin.svg);
    y = y + 10 + dessin.hauteur + ESPACE_RANGEES;
    largeur = Math.max(largeur, dessin.largeur + MARGE);
  }

  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    largeur +
    '" height="' +
    y +
    '" font-family="sans-serif" fill="#1b2433">\n<rect width="100%" height="100%" fill="#ffffff"/>\n' +
    morceaux.join("\n") +
    "\n</svg>"
  );
}

// Nom de fichier d'un export : AB-26-0397_revB_liste-de-debitage.csv
export function nomExport(dossier: Dossier, nom: string, extension: string): string {
  return dossier.numero + "_rev" + dossier.revisionPlan + "_" + nom + "." + extension;
}

