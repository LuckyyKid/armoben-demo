// Estimation du dossier, ligne par ligne, produite par la liste de pièces elle-même :
// panneaux, façades, quincaillerie, temps machine, main-d'œuvre, installation, puis livraison.
// La soumission, le contrat, l'approbation de la direction et la clôture estimé contre réel partent tous d'ici.

import { decimal } from "./format";
import { facades, quincaillerie, surfaceFacades, surfacePanneaux, trouverFini } from "./pieces";
import {
  HEURES_ASSEMBLAGE,
  HEURES_INSTALLATION,
  HEURES_MACHINE_PAR_PIECE,
  HEURES_PAR_TIROIR,
  PART_DEPOT,
  PIEDS_CARRES_PAR_HEURE_MACHINE,
  PRIX_CAISSON,
  PRIX_LIVRAISON_PAR_KM,
  PRIX_LIVRAISON_PAR_UNITE,
  TAUX_ASSEMBLAGE,
  TAUX_FINITION,
  TAUX_INSTALLATION,
  TAUX_MACHINE,
  TAUX_TAXES,
  UNITES_PAR_VOYAGE,
} from "./reglages";
import type { Dossier, Modele } from "./types";

export interface LignePrix {
  libelle: string;
  detail: string; // quantité et taux, en mots, pour UNE unité du modèle
  montantUnite: number; // pour une unité du modèle
  montant: number; // pour toutes les unités
}

export interface Heures {
  machine: number;
  assemblage: number;
  finition: number;
  installation: number;
}

export interface EstimationModele {
  modeleId: string;
  nom: string;
  unites: number;
  lignes: LignePrix[];
  parUnite: number;
  total: number;
  heures: Heures; // toutes unités
  materiaux: number; // panneaux, façades et quincaillerie, toutes unités
}

export interface EstimationDossier {
  modeles: EstimationModele[];
  livraison: LignePrix;
  totalAvantTaxes: number;
  taxes: number;
  total: number;
  depot: number;
  heures: Heures;
  materiaux: number;
}

function arrondirHeures(heures: number): number {
  return Math.round(heures * 10) / 10;
}

// Une finition à zéro heure veut dire que les portes arrivent finies du fournisseur.
function detailFinition(heures: number): string {
  if (heures === 0) {
    return "aucune, portes achetées finies";
  }
  return decimal(heures) + " h à " + TAUX_FINITION + " $";
}

function ligne(libelle: string, detail: string, montantUnite: number, unites: number): LignePrix {
  const arrondi = Math.round(montantUnite);
  return { libelle, detail, montantUnite: arrondi, montant: arrondi * unites };
}

function estimerModele(modele: Modele): EstimationModele {
  let piedsCarresPanneaux = 0;
  let coutPanneaux = 0;
  let coutFacades = 0;
  let piedsCarresFacades = 0;
  let coutQuincaillerie = 0;
  let nombrePieces = 0;
  let heuresAssemblage = 0;
  let heuresFinition = 0;
  let heuresInstallation = 0;
  const finis: string[] = [];

  // Tout est calculé pour UNE unité du modèle, puis multiplié par le nombre d'unités.
  for (const piece of modele.pieces) {
    const q = piece.quantite;
    const surface = surfacePanneaux(piece) * q;
    piedsCarresPanneaux = piedsCarresPanneaux + surface;
    coutPanneaux = coutPanneaux + surface * PRIX_CAISSON[piece.materiau];
    nombrePieces = nombrePieces + q;

    const fini = trouverFini(piece.fini);
    if (fini && facades(piece).length > 0) {
      const surfaceFacade = surfaceFacades(piece) * q;
      piedsCarresFacades = piedsCarresFacades + surfaceFacade;
      coutFacades = coutFacades + surfaceFacade * fini.prixPiedCarre;
      heuresFinition = heuresFinition + surfaceFacade * fini.heuresFinitionPiedCarre;
      if (!finis.includes(fini.nom)) {
        finis.push(fini.nom);
      }
    }

    for (const ligneQuincaillerie of quincaillerie(piece)) {
      coutQuincaillerie = coutQuincaillerie + ligneQuincaillerie.article.prix * ligneQuincaillerie.quantite * q;
    }

    heuresAssemblage = heuresAssemblage + (HEURES_ASSEMBLAGE[piece.type] + piece.tiroirs * HEURES_PAR_TIROIR) * q;
    heuresInstallation = heuresInstallation + HEURES_INSTALLATION[piece.installation] * q;
  }

  const heuresMachine = piedsCarresPanneaux / PIEDS_CARRES_PAR_HEURE_MACHINE + nombrePieces * HEURES_MACHINE_PAR_PIECE;
  const u = modele.unites;
  const machine = arrondirHeures(heuresMachine);
  const assemblage = arrondirHeures(heuresAssemblage);
  const finition = arrondirHeures(heuresFinition);
  const installation = arrondirHeures(heuresInstallation);

  const lignes: LignePrix[] = [
    ligne("Panneaux de caisson", decimal(piedsCarresPanneaux) + " pi², " + nombrePieces + " pièces", coutPanneaux, u),
    ligne("Façades", decimal(piedsCarresFacades) + " pi², " + (finis.length > 0 ? finis.join(", ") : "aucune façade"), coutFacades, u),
    ligne("Quincaillerie", "charnières, coulisses, pattes et rails selon la liste", coutQuincaillerie, u),
    ligne("Temps machine", decimal(machine) + " h à " + TAUX_MACHINE + " $", machine * TAUX_MACHINE, u),
    ligne("Main-d'œuvre, assemblage", decimal(assemblage) + " h à " + TAUX_ASSEMBLAGE + " $", assemblage * TAUX_ASSEMBLAGE, u),
    ligne("Main-d'œuvre, finition", detailFinition(finition), finition * TAUX_FINITION, u),
    ligne("Installation", decimal(installation) + " h à " + TAUX_INSTALLATION + " $", installation * TAUX_INSTALLATION, u),
  ];

  let parUnite = 0;
  for (const l of lignes) {
    parUnite = parUnite + l.montantUnite;
  }
  const materiauxParUnite = lignes[0].montantUnite + lignes[1].montantUnite + lignes[2].montantUnite;

  return {
    modeleId: modele.id,
    nom: modele.nom,
    unites: u,
    lignes,
    parUnite,
    total: parUnite * u,
    heures: {
      machine: arrondirHeures(machine * u),
      assemblage: arrondirHeures(assemblage * u),
      finition: arrondirHeures(finition * u),
      installation: arrondirHeures(installation * u),
    },
    materiaux: materiauxParUnite * u,
  };
}

// Livraison : un prix par unité, plus le kilométrage de chaque voyage de camion.
function estimerLivraison(dossier: Dossier): LignePrix {
  let unites = 0;
  for (const modele of dossier.modeles) {
    unites = unites + modele.unites;
  }
  const voyages = Math.max(1, Math.ceil(unites / UNITES_PAR_VOYAGE));
  const montant = unites * PRIX_LIVRAISON_PAR_UNITE + voyages * dossier.distanceKm * PRIX_LIVRAISON_PAR_KM;
  const detail = unites + " unités, " + voyages + (voyages === 1 ? " voyage" : " voyages") + " de " + dossier.distanceKm + " km";
  return ligne("Livraison", detail, montant, 1);
}

export function estimerDossier(dossier: Dossier): EstimationDossier {
  const modeles: EstimationModele[] = [];
  let totalAvantTaxes = 0;
  let materiaux = 0;
  const heures: Heures = { machine: 0, assemblage: 0, finition: 0, installation: 0 };

  for (const modele of dossier.modeles) {
    const estimation = estimerModele(modele);
    modeles.push(estimation);
    totalAvantTaxes = totalAvantTaxes + estimation.total;
    materiaux = materiaux + estimation.materiaux;
    heures.machine = heures.machine + estimation.heures.machine;
    heures.assemblage = heures.assemblage + estimation.heures.assemblage;
    heures.finition = heures.finition + estimation.heures.finition;
    heures.installation = heures.installation + estimation.heures.installation;
  }

  const livraison = estimerLivraison(dossier);
  totalAvantTaxes = totalAvantTaxes + livraison.montant;
  const taxes = Math.round(totalAvantTaxes * TAUX_TAXES);

  return {
    modeles,
    livraison,
    totalAvantTaxes,
    taxes,
    total: totalAvantTaxes + taxes,
    depot: Math.round((totalAvantTaxes + taxes) * PART_DEPOT),
    heures: {
      machine: arrondirHeures(heures.machine),
      assemblage: arrondirHeures(heures.assemblage),
      finition: arrondirHeures(heures.finition),
      installation: arrondirHeures(heures.installation),
    },
    materiaux,
  };
}
