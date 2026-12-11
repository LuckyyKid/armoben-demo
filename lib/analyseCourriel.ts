// Traitement automatique d'un courriel de demande :
// 1. analyserCourriel lit le texte : client, projet, nombre de cuisines, cuisinettes et vanités, fini, dates,
//    et repère un numéro de dossier existant (un addenda se rattache au dossier, il n'en crée pas un nouveau) ;
// 2. creerDossier transforme l'analyse en dossier de soumission, plans, devis et addendas rattachés ;
// 3. texteSms rédige le résumé envoyé au décideur du département.
// Appelé par lib/actions.ts (traiterCourriel), déclenché depuis l'écran Demandes.

import { estimerDossier } from "./estimation";
import { dateLisible, joursAvant, premiereMajuscule } from "./format";
import { cuisineCondo, cuisinette, vanite } from "./gabarits";
import { EXCLUSIONS_HABITUELLES, FINIS } from "./reglages";
import type { Client, Courriel, Document, Dossier, Modele, Succursale } from "./types";

// RÉGLAGE : distance par défaut d'un nouveau chantier, à confirmer avec le client.
const DISTANCE_PAR_DEFAUT_KM = 25;
// RÉGLAGE : délai de livraison supposé quand le courriel n'en donne pas, en jours après la soumission.
const DELAI_LIVRAISON_PAR_DEFAUT = 90;

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export interface Analyse {
  client: Client;
  projet: string;
  referenceDossier: string | null; // ex. AB-26-0418 si le courriel parle d'un dossier existant
  cuisines: number;
  cuisinettes: number;
  vanites: number;
  fini: string | null;
  echeanceSoumission: string | null; // "AAAA-MM-JJ"
  livraison: string | null;
  succursale: Succursale;
}

// La signature occupe les quatre dernières lignes : nom, fonction, entreprise, téléphone.
function lireSignature(courriel: Courriel): Client {
  const lignes = courriel.corps
    .split("\n")
    .map((ligne) => ligne.trim())
    .filter((ligne) => ligne.length > 0);
  const signature = lignes.slice(-4);
  return {
    nom: signature[0] ?? courriel.de,
    role: (signature[1] ?? "").toLowerCase(),
    entreprise: signature[2] ?? "Entreprise à confirmer",
    telephone: signature[3] ?? "",
    courriel: courriel.adresse,
  };
}

// Toutes les dates écrites en toutes lettres (« 8 janvier 2027 »), dans l'ordre du texte.
function lireDates(texte: string): string[] {
  const dates: string[] = [];
  const motif = /(\d{1,2})(?:er)?\s+(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+(\d{4})/gi;
  for (const resultat of texte.matchAll(motif)) {
    const jour = resultat[1].padStart(2, "0");
    const mois = String(MOIS.indexOf(resultat[2].toLowerCase()) + 1).padStart(2, "0");
    dates.push(resultat[3] + "-" + mois + "-" + jour);
  }
  return dates;
}

// Nombre devant un mot : « 16 cuisines » donne 16. Zéro si le mot n'apparaît pas avec un nombre.
function lireNombre(texte: string, mot: string): number {
  const resultat = new RegExp("(\\d+)\\s+" + mot, "i").exec(texte);
  if (!resultat) {
    return 0;
  }
  return Number(resultat[1]);
}

function lireFini(texte: string): string | null {
  const enMinuscules = texte.toLowerCase();
  for (const fini of FINIS) {
    if (enMinuscules.includes(fini.nom.toLowerCase())) {
      return fini.nom;
    }
  }
  return null;
}

// Le nom du projet : ce qui suit le deux-points dans l'objet, sans le numéro de dossier.
function lireProjet(objet: string): string {
  const apres = objet.includes(":") ? objet.slice(objet.indexOf(":") + 1) : objet;
  return apres.replace(/\(AB-\d{2}-\d{4}\)/, "").trim();
}

export function analyserCourriel(courriel: Courriel): Analyse {
  const texte = courriel.objet + "\n" + courriel.corps;
  const client = lireSignature(courriel);
  const reference = /AB-\d{2}-\d{4}/.exec(texte);
  const dates = lireDates(courriel.corps);
  // Indicatif 819 : la région de Drummondville est servie par la succursale de Drummondville.
  const succursale: Succursale = client.telephone.startsWith("819") ? "Drummondville" : "Saint-Hubert";

  return {
    client,
    projet: lireProjet(courriel.objet),
    referenceDossier: reference ? reference[0] : null,
    // « cuisines? » ne doit pas compter les cuisinettes : on exige une fin de mot.
    cuisines: lireNombre(texte, "cuisines?\\b"),
    cuisinettes: lireNombre(texte, "cuisinettes?"),
    vanites: lireNombre(texte, "vanités?"),
    fini: lireFini(texte),
    echeanceSoumission: dates[0] ?? null,
    livraison: dates[1] ?? null,
    succursale,
  };
}

function documentsDu(courriel: Courriel): Document[] {
  const documents: Document[] = [];
  for (const piece of courriel.piecesJointes) {
    documents.push({ nom: piece.nom, type: piece.type, taille: piece.taille, recuLe: courriel.recuLe.slice(0, 10) });
  }
  return documents;
}

// Les modèles de pièces déduits de la demande, avec le fini demandé (blanc texturé par défaut).
function modelesDepuis(analyse: Analyse): Modele[] {
  const fini = analyse.fini ?? "Mélamine blanche texturée";
  const modeles: Modele[] = [];
  if (analyse.cuisines > 0) {
    modeles.push(cuisineCondo("m" + (modeles.length + 1), "Cuisine type", analyse.cuisines, fini));
  }
  if (analyse.cuisinettes > 0) {
    modeles.push(cuisinette("m" + (modeles.length + 1), "Cuisinette type", analyse.cuisinettes, fini));
  }
  if (analyse.vanites > 0) {
    modeles.push(vanite("m" + (modeles.length + 1), "Vanité type", analyse.vanites, fini));
  }
  return modeles;
}

// Code de suivi du client : le premier mot significatif du projet, en majuscules sans accents, et un nombre.
function codeSuivi(projet: string, numero: number): string {
  const mots = projet
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .split(/[^A-Z]+/)
    .filter((mot) => mot.length > 3);
  const premier = mots.length > 0 ? mots[0] : "PROJET";
  return premier + "-" + (4000 + numero);
}

function ajouterJours(dateIso: string, nombre: number): string {
  const date = new Date(dateIso + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + nombre);
  return date.toISOString().slice(0, 10);
}

export function creerDossier(courriel: Courriel, analyse: Analyse, numero: number): Dossier {
  const dateReception = courriel.recuLe.slice(0, 10);
  let livraisonVisee = analyse.livraison;
  if (!livraisonVisee) {
    livraisonVisee = ajouterJours(analyse.echeanceSoumission ?? dateReception, DELAI_LIVRAISON_PAR_DEFAUT);
  }
  return {
    id: "d" + numero,
    numero: "AB-26-0" + numero,
    titre: analyse.projet,
    departement: "contracteur et commercial",
    succursale: analyse.succursale,
    client: analyse.client,
    adresseChantier: "Adresse du chantier à confirmer",
    distanceKm: DISTANCE_PAR_DEFAUT_KM,
    dateReception,
    livraisonVisee,
    etape: "soumission en préparation",
    codeSuivi: codeSuivi(analyse.projet, numero),
    documents: documentsDu(courriel),
    modeles: modelesDepuis(analyse),
    versionVente: null,
    revisionPlan: "A",
    exclusions: [...EXCLUSIONS_HABITUELLES],
    approbations: [],
    historique: [
      { date: courriel.recuLe, par: "Traitement automatique du courriel", de: null, a: "soumission en préparation", commentaire: "Plans, devis et addendas rattachés au dossier." },
    ],
    transmission: null,
    contrat: null,
    planClient: null,
    decisionsConformite: {},
    priseDeMesure: null,
    depot: null,
    reel: null,
    courrielOrigine: { objet: courriel.objet, recuLe: courriel.recuLe },
  };
}

// Pièces jointes rattachées à un dossier existant (addenda), sans créer de dossier.
export function documentsAddenda(courriel: Courriel): Document[] {
  return documentsDu(courriel);
}

// « 16 cuisines et 16 vanités »
export function resumeUnites(analyse: Analyse): string {
  const morceaux: string[] = [];
  if (analyse.cuisines > 0) {
    morceaux.push(analyse.cuisines + " cuisines");
  }
  if (analyse.cuisinettes > 0) {
    morceaux.push(analyse.cuisinettes + " cuisinettes");
  }
  if (analyse.vanites > 0) {
    morceaux.push(analyse.vanites + " vanités");
  }
  if (morceaux.length === 0) {
    return "unités à préciser";
  }
  return morceaux.join(" et ");
}

// « plans, devis et addenda »
export function typesDocuments(documents: Document[]): string {
  const types: string[] = [];
  for (const document of documents) {
    const nom = document.type === "plan" ? "plans" : document.type;
    if (!types.includes(nom)) {
      types.push(nom);
    }
  }
  if (types.length <= 1) {
    return types.join("");
  }
  return types.slice(0, -1).join(", ") + " et " + types[types.length - 1];
}

export function texteSmsNouveauDossier(dossier: Dossier, analyse: Analyse): string {
  const estimation = estimerDossier(dossier);
  let echeance = "aucune échéance trouvée";
  if (analyse.echeanceSoumission) {
    echeance = "soumission attendue le " + dateLisible(analyse.echeanceSoumission) + ", dans " + joursAvant(analyse.echeanceSoumission) + " jours";
  }
  return (
    "Nouveau dossier " +
    dossier.numero +
    " : " +
    dossier.titre +
    ", " +
    dossier.client.entreprise +
    ". " +
    resumeUnites(analyse) +
    ", " +
    (analyse.fini ?? "fini à confirmer") +
    ". " +
    premiereMajuscule(echeance) +
    ". " +
    dossier.documents.length +
    " documents rattachés (" +
    typesDocuments(dossier.documents) +
    "). Estimation préliminaire : " +
    estimation.totalAvantTaxes.toLocaleString("fr-CA") +
    " $ avant taxes."
  );
}

export function texteSmsAddenda(dossier: Dossier, documents: Document[]): string {
  const noms = documents.map((d) => d.nom).join(", ");
  return "Addenda rattaché au dossier " + dossier.numero + " (" + dossier.titre + ") : " + noms + ". À relire avant l'approbation de la soumission.";
}
