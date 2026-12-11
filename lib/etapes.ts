// Les étapes d'un dossier, dans l'ordre, et la « chaîne du dossier » affichée en tête :
// chaque maillon dit d'où vient l'information qu'il utilise, pour montrer que rien n'est ressaisi.

import type { Etape } from "./types";

export const ETAPES: Etape[] = [
  "soumission en préparation",
  "en attente d'approbation",
  "transmis à la production",
  "en attente d'approbation du dessin",
  "en attente du dépôt",
  "prêt à produire",
  "en fabrication",
  "installation",
  "clos",
];

// Position d'une étape dans le parcours : 0 pour la première.
export function rang(etape: Etape): number {
  return ETAPES.indexOf(etape);
}

// Vrai si le dossier a atteint (ou dépassé) cette étape.
function atteinte(etapeDuDossier: Etape, etape: Etape): boolean {
  return rang(etapeDuDossier) >= rang(etape);
}

export interface Maillon {
  nom: string;
  source: string; // d'où vient ce que ce maillon utilise
  debut: Etape; // le maillon est en cours à partir de cette étape
  fin: Etape; // et fait une fois cette étape atteinte
}

// La chaîne du dossier, de la réception des plans à l'installation.
export const CHAINE: Maillon[] = [
  { nom: "Plans et devis", source: "courriel du client, rattaché seul", debut: "soumission en préparation", fin: "soumission en préparation" },
  { nom: "Soumission", source: "liste de pièces", debut: "soumission en préparation", fin: "en attente d'approbation" },
  { nom: "Approbation", source: "soumission figée", debut: "en attente d'approbation", fin: "transmis à la production" },
  { nom: "Production et achats", source: "liste de pièces approuvée", debut: "transmis à la production", fin: "transmis à la production" },
  { nom: "Plans approuvés", source: "plan contrôlé contre le contrat", debut: "transmis à la production", fin: "en attente du dépôt" },
  { nom: "Dépôt de 50 %", source: "total du contrat", debut: "en attente du dépôt", fin: "prêt à produire" },
  { nom: "Fabrication", source: "révision courante", debut: "prêt à produire", fin: "installation" },
  { nom: "Installation", source: "modes d'installation", debut: "installation", fin: "clos" },
];

export type EtatMaillon = "fait" | "en cours" | "à venir";

export function etatMaillon(maillon: Maillon, etape: Etape): EtatMaillon {
  // Un maillon dont le début et la fin sont la même étape est fait dès qu'on l'atteint.
  if (maillon.debut === maillon.fin) {
    return atteinte(etape, maillon.fin) ? "fait" : "à venir";
  }
  if (atteinte(etape, maillon.fin)) {
    return "fait";
  }
  if (atteinte(etape, maillon.debut)) {
    return "en cours";
  }
  return "à venir";
}
