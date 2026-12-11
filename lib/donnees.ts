// Jeu de données fictives de la démo. Tous les clients, entrepreneurs, projets, adresses, mesures,
// prix et dates sont inventés. Aucun client réel de l'entreprise n'est repris ici.

import { estimerDossier } from "./estimation";
import { cuisineCondo, cuisineResidentielle, cuisinette, vanite } from "./gabarits";
import { pouces } from "./mesures";
import { BUREAU, DIRECTION, ESTIMATEUR, EXCLUSIONS_HABITUELLES, MISE_EN_PRODUCTION } from "./reglages";
import type { Avis, Contrat, Dossier, Etape, Evenement, Modele, PlanClient } from "./types";

const TRAITEMENT_AUTOMATIQUE = "Traitement automatique du courriel";

function evenement(date: string, par: string, de: Etape | null, a: Etape, commentaire: string): Evenement {
  return { date, par, de, a, commentaire };
}

// Le fini d'un modèle : celui de sa première pièce qui a des façades.
export function finiDuModele(modele: Modele): string {
  for (const piece of modele.pieces) {
    if (piece.fini !== null) {
      return piece.fini;
    }
  }
  return "aucun fini";
}

// Contrat figé à partir de la soumission : unités, fini et total de chaque modèle.
export function contratDepuis(dossier: Dossier, signeLe: string): Contrat {
  const lignes = [];
  for (const modele of dossier.modeles) {
    lignes.push({ modeleId: modele.id, unites: modele.unites, fini: finiDuModele(modele) });
  }
  return { signeLe, lignes, total: estimerDossier(dossier).totalAvantTaxes };
}

// Plan remis au client, identique à la liste de pièces courante (aucun écart).
export function planDepuis(dossier: Dossier, remisLe: string): PlanClient {
  const modeles = [];
  for (const modele of dossier.modeles) {
    const pieces = [];
    for (const piece of modele.pieces) {
      pieces.push({ code: piece.code, quantite: piece.quantite, fini: piece.fini });
    }
    modeles.push({ modeleId: modele.id, unites: modele.unites, pieces });
  }
  return { revision: dossier.revisionPlan, remisLe, modeles };
}

// Valeurs communes à tous les dossiers ; chaque dossier ne donne que ce qui le distingue.
function dossierDeBase(): Omit<Dossier, "id" | "numero" | "titre" | "departement" | "succursale" | "client" | "adresseChantier" | "distanceKm" | "dateReception" | "livraisonVisee" | "etape" | "codeSuivi" | "modeles"> {
  return {
    documents: [],
    versionVente: null,
    revisionPlan: "A",
    exclusions: [...EXCLUSIONS_HABITUELLES],
    approbations: [],
    historique: [],
    transmission: null,
    contrat: null,
    planClient: null,
    decisionsConformite: {},
    priseDeMesure: null,
    depot: null,
    reel: null,
    courrielOrigine: null,
  };
}

// Montant de la soumission, pour écrire les approbations du jeu de données.
function montant(dossier: Dossier): number {
  return estimerDossier(dossier).totalAvantTaxes;
}

function habitationsDuQuai(): Dossier {
  const dossier: Dossier = {
    ...dossierDeBase(),
    id: "d418",
    numero: "AB-26-0418",
    titre: "Les Habitations du Quai, phase 2",
    departement: "contracteur et commercial",
    succursale: "Saint-Hubert",
    client: {
      nom: "Mélanie Tardif-Ouimet",
      entreprise: "Groupe Bâtisseurs Montarville (fictif)",
      role: "chargée de projets",
      courriel: "mtardif@batisseurs-montarville.exemple",
      telephone: "450 555-0177",
    },
    adresseChantier: "1200, rue du Quai, Longueuil (adresse fictive)",
    distanceKm: 14,
    dateReception: "2026-12-02",
    livraisonVisee: "2027-04-19",
    etape: "en attente d'approbation",
    codeSuivi: "QUAI-4418",
    modeles: [
      cuisineCondo("m1", "Cuisine type A", 18, "Thermoplastique Noyer naturel"),
      cuisineCondo("m2", "Cuisine type B, coin", 6, "Thermoplastique Noyer naturel"),
      vanite("m3", "Vanité des salles de bain", 24, "Thermoplastique Noyer naturel"),
    ],
    documents: [
      { nom: "Quai-ph2_A-101_a_A-104_plans.pdf", type: "plan", taille: "8,4 Mo", recuLe: "2026-12-02" },
      { nom: "Devis_06-41-00_ebenisterie.pdf", type: "devis", taille: "1,2 Mo", recuLe: "2026-12-02" },
      { nom: "Addenda_01_finis.pdf", type: "addenda", taille: "310 Ko", recuLe: "2026-12-04" },
    ],
    courrielOrigine: { objet: "Appel d'offres ébénisterie : Les Habitations du Quai, phase 2", recuLe: "2026-12-02T08:12" },
  };
  dossier.approbations = [
    { date: "2026-12-09T15:40", par: ESTIMATEUR, decision: "soumise", montant: montant(dossier), note: "Soumission préparée depuis les plans A-101 à A-104, le devis 06 41 00 et l'addenda 1." },
  ];
  dossier.historique = [
    evenement("2026-12-02T08:12", TRAITEMENT_AUTOMATIQUE, null, "soumission en préparation", "Plans, devis et addenda rattachés au dossier."),
    evenement("2026-12-09T15:40", ESTIMATEUR, "soumission en préparation", "en attente d'approbation", "Soumise à la direction du département."),
  ];
  return dossier;
}

function residenceBelvedere(): Dossier {
  const dossier: Dossier = {
    ...dossierDeBase(),
    id: "d397",
    numero: "AB-26-0397",
    titre: "Résidence Le Belvédère, 12 condos",
    departement: "contracteur et commercial",
    succursale: "Saint-Hubert",
    client: {
      nom: "Olivier Desrosiers",
      entreprise: "Constructions Desrosiers et associés (fictif)",
      role: "surintendant de chantier",
      courriel: "odesrosiers@desrosiers-construction.exemple",
      telephone: "450 555-0163",
    },
    adresseChantier: "85, boulevard du Belvédère, Saint-Bruno (adresse fictive)",
    distanceKm: 22,
    dateReception: "2026-11-03",
    livraisonVisee: "2027-02-22",
    etape: "transmis à la production",
    codeSuivi: "BELVEDERE-2397",
    modeles: [cuisineCondo("m1", "Cuisine des condos", 12, "Thermoplastique Chêne fumé"), vanite("m2", "Vanité des salles de bain", 12, "Polyester lustré Blanc pur")],
    documents: [
      { nom: "Belvedere_plans_architecture.pdf", type: "plan", taille: "6,1 Mo", recuLe: "2026-11-03" },
      { nom: "Belvedere_devis_ebenisterie.pdf", type: "devis", taille: "940 Ko", recuLe: "2026-11-03" },
      { nom: "Contrat_AB-26-0397_signe.pdf", type: "contrat", taille: "420 Ko", recuLe: "2026-12-01" },
    ],
  };
  const total = montant(dossier);
  dossier.approbations = [
    { date: "2026-11-24T10:05", par: ESTIMATEUR, decision: "soumise", montant: total, note: "Première soumission." },
    { date: "2026-11-25T09:30", par: DIRECTION, decision: "retournée", montant: total, note: "Valider le fini des vanités avec l'addenda du client avant d'approuver." },
    { date: "2026-11-26T14:10", par: ESTIMATEUR, decision: "soumise", montant: total, note: "Fini des vanités confirmé : polyester lustré blanc pur." },
    { date: "2026-11-27T08:45", par: DIRECTION, decision: "approuvée", montant: total, note: "Approuvée. Transmise à la production et aux achats." },
  ];
  dossier.historique = [
    evenement("2026-11-03T13:22", TRAITEMENT_AUTOMATIQUE, null, "soumission en préparation", "Plans et devis rattachés au dossier."),
    evenement("2026-11-24T10:05", ESTIMATEUR, "soumission en préparation", "en attente d'approbation", "Soumise à la direction du département."),
    evenement("2026-11-25T09:30", DIRECTION, "en attente d'approbation", "soumission en préparation", "Retournée à l'estimateur."),
    evenement("2026-11-26T14:10", ESTIMATEUR, "soumission en préparation", "en attente d'approbation", "Soumise de nouveau."),
    evenement("2026-11-27T08:45", DIRECTION, "en attente d'approbation", "transmis à la production", "Approuvée et transmise en un geste."),
  ];
  dossier.transmission = { date: "2026-11-27T08:45", par: DIRECTION, revision: "A", destinataires: ["Mise en production", "Achats"] };
  dossier.contrat = contratDepuis(dossier, "2026-12-01");
  dossier.planClient = planDepuis(dossier, "2026-12-08");
  return dossier;
}

function cliniqueDesPatriotes(): Dossier {
  const dossier: Dossier = {
    ...dossierDeBase(),
    id: "d402",
    numero: "AB-26-0402",
    titre: "Clinique vétérinaire des Patriotes",
    departement: "contracteur et commercial",
    succursale: "Saint-Hubert",
    client: {
      nom: "Isabelle Gagnon",
      entreprise: "Gestion immobilière Patriotes (fictif)",
      role: "gestionnaire de projet",
      courriel: "igagnon@patriotes-immo.exemple",
      telephone: "450 555-0119",
    },
    adresseChantier: "3400, chemin des Patriotes, Saint-Charles-sur-Richelieu (adresse fictive)",
    distanceKm: 38,
    dateReception: "2026-11-10",
    livraisonVisee: "2027-03-08",
    etape: "transmis à la production",
    codeSuivi: "PATRIOTES-6402",
    modeles: [cuisinette("m1", "Salles d'examen", 4, "Thermoplastique Noyer naturel"), vanite("m2", "Salles de bain du personnel", 2, "Thermoplastique Noyer naturel")],
    documents: [
      { nom: "Clinique_plans_amenagement.pdf", type: "plan", taille: "4,7 Mo", recuLe: "2026-11-10" },
      { nom: "Clinique_devis_mobilier.pdf", type: "devis", taille: "680 Ko", recuLe: "2026-11-10" },
      { nom: "Contrat_AB-26-0402_signe.pdf", type: "contrat", taille: "390 Ko", recuLe: "2026-12-03" },
    ],
  };
  const total = montant(dossier);
  dossier.approbations = [
    { date: "2026-11-27T11:00", par: ESTIMATEUR, decision: "soumise", montant: total, note: "Soumission depuis le plan d'aménagement et le devis." },
    { date: "2026-11-28T08:20", par: DIRECTION, decision: "approuvée", montant: total, note: "Approuvée." },
  ];
  dossier.historique = [
    evenement("2026-11-10T09:47", TRAITEMENT_AUTOMATIQUE, null, "soumission en préparation", "Plans et devis rattachés au dossier."),
    evenement("2026-11-27T11:00", ESTIMATEUR, "soumission en préparation", "en attente d'approbation", "Soumise à la direction du département."),
    evenement("2026-11-28T08:20", DIRECTION, "en attente d'approbation", "transmis à la production", "Approuvée et transmise en un geste."),
  ];
  dossier.transmission = { date: "2026-11-28T08:20", par: DIRECTION, revision: "A", destinataires: ["Mise en production", "Achats"] };
  dossier.contrat = contratDepuis(dossier, "2026-12-03");

  // Le plan remis au client sort du logiciel de plans avec deux erreurs : les caissons hauts des salles
  // d'examen dessinés dans un autre fini que celui du contrat, et un fileur haut qui n'a jamais été estimé.
  const plan = planDepuis(dossier, "2026-12-09");
  for (const piece of plan.modeles[0].pieces) {
    if (piece.code === "H-01" || piece.code === "H-02") {
      piece.fini = "Thermoplastique Chêne fumé";
    }
  }
  plan.modeles[0].pieces.push({ code: "F-02", quantite: 1, fini: null });
  dossier.planClient = plan;
  return dossier;
}

function familleGauthierLemay(): Dossier {
  const dossier: Dossier = {
    ...dossierDeBase(),
    id: "d379",
    numero: "AB-26-0379",
    titre: "Cuisine Gauthier-Lemay",
    departement: "résidentiel",
    succursale: "Drummondville",
    client: {
      nom: "Annie Gauthier",
      entreprise: "Particulier (fictif)",
      role: "propriétaire",
      courriel: "annie.gauthier@courriel.exemple",
      telephone: "819 555-0148",
    },
    adresseChantier: "245, rue des Pins, Drummondville (adresse fictive)",
    distanceKm: 9,
    dateReception: "2026-10-28",
    livraisonVisee: "2027-01-25",
    etape: "transmis à la production",
    codeSuivi: "PINS-3379",
    modeles: [cuisineResidentielle("m1", "Cuisine", "Laque mate Brume")],
    documents: [
      { nom: "Plan_de_vente_Gauthier-Lemay.pdf", type: "plan", taille: "2,3 Mo", recuLe: "2026-10-28" },
      { nom: "Contrat_AB-26-0379_signe.pdf", type: "contrat", taille: "310 Ko", recuLe: "2026-11-12" },
      { nom: "Prise_de_mesure_2026-12-08.pdf", type: "mesures", taille: "540 Ko", recuLe: "2026-12-08" },
    ],
  };
  const total = montant(dossier);
  dossier.approbations = [
    { date: "2026-11-10T16:00", par: "Marie-Ève Lord, designer de la salle de montre (fictif)", decision: "soumise", montant: total, note: "Plan de vente de la salle de montre de Drummondville." },
    { date: "2026-11-11T10:15", par: "Luc Bergeron, direction des ventes résidentielles (fictif)", decision: "approuvée", montant: total, note: "Approuvée." },
  ];
  dossier.historique = [
    evenement("2026-10-28T14:30", "Marie-Ève Lord, designer (fictif)", null, "soumission en préparation", "Dossier ouvert en salle de montre."),
    evenement("2026-11-10T16:00", "Marie-Ève Lord, designer (fictif)", "soumission en préparation", "en attente d'approbation", "Soumise à la direction."),
    evenement("2026-11-11T10:15", "Luc Bergeron, direction des ventes (fictif)", "en attente d'approbation", "transmis à la production", "Approuvée et transmise en un geste."),
  ];
  dossier.transmission = { date: "2026-11-11T10:15", par: "Luc Bergeron, direction des ventes (fictif)", revision: "A", destinataires: ["Mise en production", "Achats"] };
  dossier.contrat = contratDepuis(dossier, "2026-11-12");
  // Prise de mesure chez le client : le mur A est plus long et le mur B plus court que le plan de vente.
  dossier.priseDeMesure = {
    date: "2026-12-08",
    par: "Steve Pelletier, prise de mesure (fictif)",
    murs: [
      { id: "A", libelle: "Mur de l'évier", plan: pouces(143.5), mesure: pouces(144.0625) },
      { id: "B", libelle: "Mur des colonnes", plan: pouces(98), mesure: pouces(97.625) },
    ],
  };
  return dossier;
}

function familleNadeauBerube(): Dossier {
  const dossier: Dossier = {
    ...dossierDeBase(),
    id: "d351",
    numero: "AB-26-0351",
    titre: "Cuisine Nadeau-Bérubé",
    departement: "résidentiel",
    succursale: "Saint-Hubert",
    client: {
      nom: "François Nadeau",
      entreprise: "Particulier (fictif)",
      role: "propriétaire",
      courriel: "f.nadeau@courriel.exemple",
      telephone: "450 555-0190",
    },
    adresseChantier: "17, rue Gaboury, Saint-Hubert (adresse fictive)",
    distanceKm: 4,
    dateReception: "2026-09-15",
    livraisonVisee: "2026-12-21",
    etape: "en fabrication",
    codeSuivi: "GABOURY-1351",
    modeles: [cuisineResidentielle("m1", "Cuisine", "Placage de chêne blanc")],
    documents: [
      { nom: "Plan_Nadeau-Berube.pdf", type: "plan", taille: "2,6 Mo", recuLe: "2026-11-02" },
      { nom: "Contrat_AB-26-0351_signe.pdf", type: "contrat", taille: "305 Ko", recuLe: "2026-10-06" },
    ],
  };
  dossier.contrat = contratDepuis(dossier, "2026-10-06");
  dossier.planClient = planDepuis(dossier, "2026-11-02");
  const total = montant(dossier);
  dossier.approbations = [
    { date: "2026-10-02T11:10", par: "Caroline Viens, designer de la salle de montre (fictif)", decision: "soumise", montant: total, note: "Plan de vente." },
    { date: "2026-10-03T09:00", par: "Luc Bergeron, direction des ventes résidentielles (fictif)", decision: "approuvée", montant: total, note: "Approuvée." },
  ];
  dossier.historique = [
    evenement("2026-10-03T09:00", "Luc Bergeron, direction des ventes (fictif)", "en attente d'approbation", "transmis à la production", "Approuvée et transmise en un geste."),
    evenement("2026-11-02T15:00", MISE_EN_PRODUCTION, "transmis à la production", "en attente d'approbation du dessin", "Plans envoyés au client, aucun écart de conformité."),
    evenement("2026-11-04T19:12", "François Nadeau (client, fictif)", "en attente d'approbation du dessin", "en attente du dépôt", "Plans approuvés par le client."),
    evenement("2026-11-06T10:30", BUREAU, "en attente du dépôt", "prêt à produire", "Dépôt de 50 % reçu."),
    evenement("2026-12-01T07:30", MISE_EN_PRODUCTION, "prêt à produire", "en fabrication", "Fabrication lancée."),
  ];
  dossier.transmission = { date: "2026-10-03T09:00", par: "Luc Bergeron, direction des ventes (fictif)", revision: "A", destinataires: ["Mise en production", "Achats"] };
  dossier.depot = { montant: estimerDossier(dossier).depot, recuLe: "2026-11-06" };
  return dossier;
}

function triplexSaintLambert(): Dossier {
  const dossier: Dossier = {
    ...dossierDeBase(),
    id: "d365",
    numero: "AB-26-0365",
    titre: "Triplex de l'avenue Victoria",
    departement: "contracteur et commercial",
    succursale: "Saint-Hubert",
    client: {
      nom: "Karim Benali",
      entreprise: "Rénovations Benali (fictif)",
      role: "entrepreneur général",
      courriel: "karim@renovations-benali.exemple",
      telephone: "514 555-0136",
    },
    adresseChantier: "560, avenue Victoria, Saint-Lambert (adresse fictive)",
    distanceKm: 12,
    dateReception: "2026-10-20",
    livraisonVisee: "2027-01-18",
    etape: "en attente d'approbation du dessin",
    codeSuivi: "VICTORIA-5365",
    modeles: [cuisineCondo("m1", "Cuisine des logements", 3, "Mélamine blanche texturée")],
    documents: [
      { nom: "Triplex_Victoria_plans.pdf", type: "plan", taille: "3,0 Mo", recuLe: "2026-10-20" },
      { nom: "Contrat_AB-26-0365_signe.pdf", type: "contrat", taille: "280 Ko", recuLe: "2026-11-18" },
    ],
  };
  dossier.contrat = contratDepuis(dossier, "2026-11-18");
  dossier.planClient = planDepuis(dossier, "2026-12-07");
  const total = montant(dossier);
  dossier.approbations = [
    { date: "2026-11-13T13:40", par: ESTIMATEUR, decision: "soumise", montant: total, note: "Trois cuisines identiques." },
    { date: "2026-11-14T08:50", par: DIRECTION, decision: "approuvée", montant: total, note: "Approuvée." },
  ];
  dossier.historique = [
    evenement("2026-11-14T08:50", DIRECTION, "en attente d'approbation", "transmis à la production", "Approuvée et transmise en un geste."),
    evenement("2026-12-07T11:20", MISE_EN_PRODUCTION, "transmis à la production", "en attente d'approbation du dessin", "Plans envoyés au client, aucun écart de conformité."),
  ];
  dossier.transmission = { date: "2026-11-14T08:50", par: DIRECTION, revision: "A", destinataires: ["Mise en production", "Achats"] };
  return dossier;
}

function familleRoyBelanger(): Dossier {
  const dossier: Dossier = {
    ...dossierDeBase(),
    id: "d388",
    numero: "AB-26-0388",
    titre: "Cuisine Roy-Bélanger",
    departement: "résidentiel",
    succursale: "Drummondville",
    client: {
      nom: "Sophie Roy",
      entreprise: "Particulier (fictif)",
      role: "propriétaire",
      courriel: "sophie.roy@courriel.exemple",
      telephone: "819 555-0172",
    },
    adresseChantier: "88, rue Saint-Pierre, Drummondville (adresse fictive)",
    distanceKm: 6,
    dateReception: "2026-10-30",
    livraisonVisee: "2027-02-08",
    etape: "en attente du dépôt",
    codeSuivi: "STPIERRE-8388",
    modeles: [cuisineCondo("m1", "Cuisine", 1, "Polyester lustré Blanc pur")],
    documents: [{ nom: "Plan_Roy-Belanger.pdf", type: "plan", taille: "1,9 Mo", recuLe: "2026-10-30" }],
  };
  dossier.contrat = contratDepuis(dossier, "2026-11-25");
  dossier.planClient = planDepuis(dossier, "2026-12-03");
  const total = montant(dossier);
  dossier.approbations = [
    { date: "2026-11-20T10:00", par: "Marie-Ève Lord, designer de la salle de montre (fictif)", decision: "soumise", montant: total, note: "Plan de vente." },
    { date: "2026-11-21T09:10", par: "Luc Bergeron, direction des ventes résidentielles (fictif)", decision: "approuvée", montant: total, note: "Approuvée." },
  ];
  dossier.historique = [
    evenement("2026-11-21T09:10", "Luc Bergeron, direction des ventes (fictif)", "en attente d'approbation", "transmis à la production", "Approuvée et transmise en un geste."),
    evenement("2026-12-03T14:00", MISE_EN_PRODUCTION, "transmis à la production", "en attente d'approbation du dessin", "Plans envoyés au client."),
    evenement("2026-12-05T20:41", "Sophie Roy (cliente, fictif)", "en attente d'approbation du dessin", "en attente du dépôt", "Plans approuvés par la cliente."),
  ];
  dossier.transmission = { date: "2026-11-21T09:10", par: "Luc Bergeron, direction des ventes (fictif)", revision: "A", destinataires: ["Mise en production", "Achats"] };
  return dossier;
}

function familleLapointe(): Dossier {
  return {
    ...dossierDeBase(),
    id: "d423",
    numero: "AB-26-0423",
    titre: "Cuisine Lapointe",
    departement: "résidentiel",
    succursale: "Saint-Hubert",
    client: {
      nom: "Guillaume Lapointe",
      entreprise: "Particulier (fictif)",
      role: "propriétaire",
      courriel: "g.lapointe@courriel.exemple",
      telephone: "450 555-0125",
    },
    adresseChantier: "402, rue Bourgogne, Chambly (adresse fictive)",
    distanceKm: 16,
    dateReception: "2026-12-07",
    livraisonVisee: "2027-03-15",
    etape: "soumission en préparation",
    codeSuivi: "BOURGOGNE-0423",
    modeles: [cuisineResidentielle("m1", "Cuisine", "Polyester lustré Blanc pur")],
    documents: [{ nom: "Plan_de_vente_Lapointe.pdf", type: "plan", taille: "2,1 Mo", recuLe: "2026-12-07" }],
    historique: [evenement("2026-12-07T13:05", "Caroline Viens, designer (fictif)", null, "soumission en préparation", "Dossier ouvert en salle de montre.")],
  };
}

// Job clos : les heures et les matériaux réels sont l'estimation multipliée par un écart observé.
function condosLeRiverain(): Dossier {
  const dossier: Dossier = {
    ...dossierDeBase(),
    id: "d288",
    numero: "AB-26-0288",
    titre: "Condos Le Riverain",
    departement: "contracteur et commercial",
    succursale: "Saint-Hubert",
    client: {
      nom: "Patrick Lévesque",
      entreprise: "Habitations Riveraines (fictif)",
      role: "directeur de projets",
      courriel: "plevesque@riveraines.exemple",
      telephone: "450 555-0158",
    },
    adresseChantier: "12, rue Riverside, Saint-Lambert (adresse fictive)",
    distanceKm: 11,
    dateReception: "2026-05-04",
    livraisonVisee: "2026-09-14",
    etape: "clos",
    codeSuivi: "RIVERAIN-0288",
    modeles: [cuisineCondo("m1", "Cuisine des condos", 8, "Thermoplastique Noyer naturel"), vanite("m2", "Vanité des salles de bain", 8, "Thermoplastique Noyer naturel")],
    documents: [
      { nom: "Riverain_plans.pdf", type: "plan", taille: "5,2 Mo", recuLe: "2026-05-04" },
      { nom: "Contrat_AB-26-0288_signe.pdf", type: "contrat", taille: "350 Ko", recuLe: "2026-06-02" },
    ],
  };
  dossier.contrat = contratDepuis(dossier, "2026-06-02");
  dossier.planClient = planDepuis(dossier, "2026-06-20");
  const estimation = estimerDossier(dossier);
  dossier.approbations = [
    { date: "2026-05-27T10:00", par: ESTIMATEUR, decision: "soumise", montant: estimation.totalAvantTaxes, note: "Soumission." },
    { date: "2026-05-28T08:30", par: DIRECTION, decision: "approuvée", montant: estimation.totalAvantTaxes, note: "Approuvée." },
  ];
  dossier.historique = [
    evenement("2026-05-28T08:30", DIRECTION, "en attente d'approbation", "transmis à la production", "Approuvée et transmise en un geste."),
    evenement("2026-09-18T16:00", "Équipe d'installation (fictif)", "installation", "clos", "Installation terminée, job clos."),
  ];
  dossier.transmission = { date: "2026-05-28T08:30", par: DIRECTION, revision: "A", destinataires: ["Mise en production", "Achats"] };
  dossier.depot = { montant: estimation.depot, recuLe: "2026-06-25" };
  dossier.reel = {
    machine: Math.round(estimation.heures.machine * 0.94 * 10) / 10,
    assemblage: Math.round(estimation.heures.assemblage * 1.18 * 10) / 10,
    finition: Math.round(estimation.heures.finition * 1.05 * 10) / 10,
    installation: Math.round(estimation.heures.installation * 1.27 * 10) / 10,
    materiaux: Math.round(estimation.materiaux * 1.04),
  };
  return dossier;
}

export function dossiersInitiaux(): Dossier[] {
  return [
    habitationsDuQuai(),
    residenceBelvedere(),
    cliniqueDesPatriotes(),
    familleGauthierLemay(),
    familleNadeauBerube(),
    triplexSaintLambert(),
    familleRoyBelanger(),
    familleLapointe(),
    condosLeRiverain(),
  ];
}

export const AVIS_INITIAUX: Avis[] = [
  {
    id: "av1",
    dossierId: "d402",
    pour: "Mise en production",
    date: "2026-11-28T08:20",
    texte: "AB-26-0402 transmis : liste de pièces, révision A, prête pour la mise en production.",
  },
  {
    id: "av2",
    dossierId: "d397",
    pour: "Achats",
    date: "2026-11-27T08:45",
    texte: "AB-26-0397 transmis : besoins en quincaillerie et en portes externes regroupés par fournisseur.",
  },
  {
    id: "av3",
    dossierId: "d397",
    pour: "Mise en production",
    date: "2026-11-27T08:45",
    texte: "AB-26-0397 transmis : liste de pièces, révision A, prête pour la mise en production.",
  },
];
