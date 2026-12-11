// Fonctions d'affichage : dates lisibles, montants en dollars, nombres à la française.

import { DATE_DE_LA_DEMO } from "./reglages";

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

// Transforme "2026-12-11" en "11 déc. 2026".
export function dateLisible(dateIso: string): string {
  const morceaux = dateIso.slice(0, 10).split("-");
  const annee = morceaux[0];
  const mois = Number(morceaux[1]) - 1;
  const jour = Number(morceaux[2]);
  return jour + " " + MOIS[mois] + " " + annee;
}

// Transforme "2026-12-11T09:42" en "11 déc. 2026 à 9 h 42".
export function dateHeureLisible(dateIso: string): string {
  if (dateIso.length < 16) {
    return dateLisible(dateIso);
  }
  const heures = Number(dateIso.slice(11, 13));
  const minutes = dateIso.slice(14, 16);
  return dateLisible(dateIso) + " à " + heures + " h " + minutes;
}

// « 12 450 $ ». L'espace avant « $ » est insécable : le symbole ne tombe jamais seul à la ligne.
export function argent(montant: number): string {
  return Math.round(montant).toLocaleString("fr-CA") + "\u00a0$";
}

// Nombre à une décimale au plus, à la française : 2.7 devient « 2,7 ».
export function decimal(nombre: number): string {
  return nombre.toLocaleString("fr-CA", { maximumFractionDigits: 1 });
}

// « en attente du dépôt » devient « En attente du dépôt ».
export function premiereMajuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// « 1 jour » ou « 3 jours »
export function jours(nombre: number): string {
  return nombre + (Math.abs(nombre) === 1 ? " jour" : " jours");
}

// Convertit une date "AAAA-MM-JJ" en nombre de jours, pour faire des différences simples.
function enJours(dateIso: string): number {
  const date = new Date(dateIso.slice(0, 10) + "T12:00:00Z");
  return Math.round(date.getTime() / 86400000);
}

export function joursAvant(dateIso: string): number {
  return enJours(dateIso) - enJours(DATE_DE_LA_DEMO);
}

// L'heure est réelle, mais le jour reste celui de la démo.
export function maintenant(): string {
  const heure = new Date().toTimeString().slice(0, 5);
  return DATE_DE_LA_DEMO + "T" + heure;
}
