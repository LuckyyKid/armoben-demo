// Actions de la démo, écrites comme des fonctions simples : chacune reçoit les données actuelles
// et retourne les nouvelles données, sans rien modifier en place.
// Appelées par components/EtatDemo.tsx ; on peut les lire et les vérifier sans React.

import {
  analyserCourriel,
  creerDossier,
  documentsAddenda,
  texteSmsAddenda,
  texteSmsNouveauDossier,
  type Analyse,
} from "./analyseCourriel";
import { balancer, revisionSuivante } from "./balancement";
import { ecartsDuDossier, ecartsOuverts } from "./conformite";
import { COURRIELS_EN_ATTENTE } from "./courriels";
import { AVIS_INITIAUX, contratDepuis, dossiersInitiaux, planDepuis } from "./donnees";
import { estimerDossier } from "./estimation";
import { maintenant } from "./format";
import { BUREAU, DATE_DE_LA_DEMO, DECIDEURS, DIRECTION, ESTIMATEUR, MISE_EN_PRODUCTION } from "./reglages";
import type { Avis, Courriel, Document, Dossier, Etape, Sms } from "./types";

// RÉGLAGE : numéro du prochain dossier créé à partir d'un courriel.
const PREMIER_NUMERO_LIBRE = 424;

export interface DonneesDemo {
  dossiers: Dossier[];
  courriels: Courriel[];
  sms: Sms[];
  avis: Avis[];
  prochainNumero: number;
}

export interface ResultatTraitement {
  courriel: Courriel;
  analyse: Analyse;
  sorte: "nouveau dossier" | "addenda rattaché";
  dossier: Dossier;
  documents: Document[];
  sms: Sms;
}

export function donneesDeDepart(): DonneesDemo {
  return {
    dossiers: dossiersInitiaux(),
    courriels: COURRIELS_EN_ATTENTE,
    sms: [],
    avis: AVIS_INITIAUX,
    prochainNumero: PREMIER_NUMERO_LIBRE,
  };
}

// Applique une modification à une copie d'un seul dossier et laisse les autres intacts.
// Les avis donnés sont ajoutés en tête des avis à la production et aux achats.
function modifierDossier(donnees: DonneesDemo, dossierId: string, modifier: (copie: Dossier) => void, avis: Avis[] = []): DonneesDemo {
  const dossiers = donnees.dossiers.map((dossier) => {
    if (dossier.id !== dossierId) {
      return dossier;
    }
    const copie = structuredClone(dossier);
    modifier(copie);
    return copie;
  });
  return { ...donnees, dossiers, avis: [...avis, ...donnees.avis] };
}

// Change l'étape du dossier et l'inscrit dans l'historique.
function changerEtape(dossier: Dossier, a: Etape, par: string, commentaire: string) {
  dossier.historique.push({ date: maintenant(), par, de: dossier.etape, a, commentaire });
  dossier.etape = a;
}

// L'identifiant combine l'heure et le destinataire, pour que deux avis créés au même instant restent distincts.
function nouvelAvis(dossierId: string, pour: Avis["pour"], texte: string): Avis {
  return { id: "av" + Date.now() + "-" + pour, dossierId, pour, date: maintenant(), texte };
}

function trouver(donnees: DonneesDemo, dossierId: string): Dossier | undefined {
  return donnees.dossiers.find((d) => d.id === dossierId);
}

// Lit le prochain courriel : crée un dossier, ou rattache un addenda à un dossier existant,
// puis prépare le SMS de résumé pour le décideur du département.
export function traiterCourriel(donnees: DonneesDemo, courrielId: string): { donnees: DonneesDemo; resultat: ResultatTraitement } | null {
  const courriel = donnees.courriels.find((c) => c.id === courrielId);
  if (!courriel) {
    console.error("Courriel " + courrielId + " introuvable dans la boîte de la démo.");
    return null;
  }
  const analyse = analyserCourriel(courriel);
  const courrielsRestants = donnees.courriels.filter((c) => c.id !== courrielId);
  const existant = donnees.dossiers.find((d) => d.numero === analyse.referenceDossier);

  if (existant) {
    const documents = documentsAddenda(courriel);
    const decideur = DECIDEURS[existant.departement];
    const sms: Sms = { id: courriel.id + "-sms", a: decideur.role, numero: decideur.numero, date: maintenant(), texte: texteSmsAddenda(existant, documents) };
    const avecAddenda = modifierDossier(donnees, existant.id, (copie) => {
      copie.documents.push(...documents);
    });
    const dossier = trouver(avecAddenda, existant.id) ?? existant;
    return {
      donnees: { ...avecAddenda, courriels: courrielsRestants, sms: [sms, ...donnees.sms] },
      resultat: { courriel, analyse, sorte: "addenda rattaché", dossier, documents, sms },
    };
  }

  const dossier = creerDossier(courriel, analyse, donnees.prochainNumero);
  const decideur = DECIDEURS[dossier.departement];
  const sms: Sms = { id: courriel.id + "-sms", a: decideur.role, numero: decideur.numero, date: maintenant(), texte: texteSmsNouveauDossier(dossier, analyse) };
  return {
    donnees: {
      ...donnees,
      dossiers: [dossier, ...donnees.dossiers],
      courriels: courrielsRestants,
      sms: [sms, ...donnees.sms],
      prochainNumero: donnees.prochainNumero + 1,
    },
    resultat: { courriel, analyse, sorte: "nouveau dossier", dossier, documents: dossier.documents, sms },
  };
}

// L'estimateur soumet la soumission à la direction : elle est figée jusqu'à la décision.
export function soumettreALaDirection(donnees: DonneesDemo, dossierId: string, note: string): DonneesDemo {
  return modifierDossier(donnees, dossierId, (dossier) => {
    const total = estimerDossier(dossier).totalAvantTaxes;
    dossier.approbations.push({ date: maintenant(), par: ESTIMATEUR, decision: "soumise", montant: total, note });
    changerEtape(dossier, "en attente d'approbation", ESTIMATEUR, "Soumise à la direction du département.");
  });
}

// La direction approuve : en un seul geste, le contrat est figé et le dossier est transmis
// à la mise en production et aux achats, qui reçoivent chacun un avis.
export function approuverEtTransmettre(donnees: DonneesDemo, dossierId: string, note: string): DonneesDemo {
  const dossier = trouver(donnees, dossierId);
  if (!dossier) {
    return donnees;
  }
  const avis = [
    nouvelAvis(dossierId, "Mise en production", dossier.numero + " transmis : liste de pièces, révision " + dossier.revisionPlan + ", prête pour la mise en production."),
    nouvelAvis(dossierId, "Achats", dossier.numero + " transmis : besoins en quincaillerie et en portes externes regroupés par fournisseur."),
  ];
  return modifierDossier(
    donnees,
    dossierId,
    (copie) => {
      const total = estimerDossier(copie).totalAvantTaxes;
      copie.approbations.push({ date: maintenant(), par: DIRECTION, decision: "approuvée", montant: total, note: note === "" ? "Approuvée." : note });
      copie.contrat = contratDepuis(copie, DATE_DE_LA_DEMO);
      copie.transmission = { date: maintenant(), par: DIRECTION, revision: copie.revisionPlan, destinataires: ["Mise en production", "Achats"] };
      changerEtape(copie, "transmis à la production", DIRECTION, "Approuvée et transmise en un geste.");
    },
    avis,
  );
}

// La direction retourne la soumission à l'estimateur, avec la raison.
export function retournerALEstimateur(donnees: DonneesDemo, dossierId: string, note: string): DonneesDemo {
  return modifierDossier(donnees, dossierId, (dossier) => {
    const total = estimerDossier(dossier).totalAvantTaxes;
    dossier.approbations.push({ date: maintenant(), par: DIRECTION, decision: "retournée", montant: total, note });
    changerEtape(dossier, "soumission en préparation", DIRECTION, "Retournée à l'estimateur : " + note);
  });
}

// Décision sur un écart de conformité. « résolu » corrige le plan remis au client pour qu'il suive
// le contrat et l'estimation ; « assumé » garde l'écart, avec la note qui l'explique.
export function deciderEcart(donnees: DonneesDemo, dossierId: string, ecartId: string, decision: "résolu" | "assumé", note: string): DonneesDemo {
  const dossier = trouver(donnees, dossierId);
  if (!dossier) {
    return donnees;
  }
  const ecart = ecartsDuDossier(dossier).find((e) => e.id === ecartId);
  if (!ecart) {
    return donnees;
  }

  return modifierDossier(donnees, dossierId, (copie) => {
    copie.decisionsConformite[ecartId] = { decision, note, par: MISE_EN_PRODUCTION, date: maintenant() };
    if (decision === "assumé" || !copie.planClient || !copie.contrat) {
      return;
    }
    const modelePlan = copie.planClient.modeles.find((m) => m.modeleId === ecart.modeleId);
    const ligneContrat = copie.contrat.lignes.find((l) => l.modeleId === ecart.modeleId);
    const modele = copie.modeles.find((m) => m.id === ecart.modeleId);
    if (!modelePlan || !ligneContrat || !modele) {
      return;
    }

    if (ecart.type === "pièce absente de l'estimation") {
      modelePlan.pieces = modelePlan.pieces.filter((p) => p.code !== ecart.code);
    } else if (ecart.type === "fini différent du contrat") {
      for (const piece of modelePlan.pieces) {
        if (piece.code === ecart.code) {
          piece.fini = ligneContrat.fini;
        }
      }
    } else if (ecart.code === null) {
      modelePlan.unites = ligneContrat.unites;
    } else {
      const pieceEstimee = modele.pieces.find((p) => p.code === ecart.code);
      for (const piece of modelePlan.pieces) {
        if (piece.code === ecart.code && pieceEstimee) {
          piece.quantite = pieceEstimee.quantite;
        }
      }
    }
  });
}

// Envoie les plans au client pour approbation du dessin. Refusé tant qu'un écart reste ouvert.
export function envoyerPlansAuClient(donnees: DonneesDemo, dossierId: string): DonneesDemo {
  const dossier = trouver(donnees, dossierId);
  if (!dossier || ecartsOuverts(dossier) > 0) {
    return donnees;
  }
  return modifierDossier(donnees, dossierId, (copie) => {
    // Le plan remis suit la révision courante ; s'il n'a pas encore été produit, on le produit maintenant.
    if (!copie.planClient || copie.planClient.revision !== copie.revisionPlan) {
      copie.planClient = planDepuis(copie, DATE_DE_LA_DEMO);
    }
    changerEtape(copie, "en attente d'approbation du dessin", MISE_EN_PRODUCTION, "Plans envoyés au client, révision " + copie.revisionPlan + ".");
  });
}

export interface ResultatBalancementAction {
  donnees: DonneesDemo;
  problemes: string[];
}

// Enregistre les mesures prises chez le client et balance le plan : une nouvelle révision unique
// remplace la précédente pour la mise en production. Le plan de vente est gardé pour la comparaison.
export function balancerLePlan(donnees: DonneesDemo, dossierId: string, mesures: Record<string, number>): ResultatBalancementAction {
  const dossier = trouver(donnees, dossierId);
  if (!dossier || !dossier.priseDeMesure || dossier.modeles.length === 0) {
    return { donnees, problemes: ["Ce dossier n'a pas de prise de mesure."] };
  }

  const murs = dossier.priseDeMesure.murs.map((mur) => ({ ...mur, mesure: mesures[mur.id] ?? mur.mesure }));
  // On balance toujours à partir du plan de vente, jamais d'une révision déjà balancée.
  const planDeVente = dossier.versionVente ? dossier.versionVente[0] : dossier.modeles[0];
  const resultat = balancer(planDeVente, murs);
  if (resultat.problemes.length > 0) {
    return { donnees, problemes: resultat.problemes };
  }

  const nouvelleRevision = revisionSuivante(dossier.revisionPlan);
  const avis = [nouvelAvis(dossierId, "Mise en production", dossier.numero + " balancé : la révision " + nouvelleRevision + " remplace la révision " + dossier.revisionPlan + ".")];
  const nouvellesDonnees = modifierDossier(
    donnees,
    dossierId,
    (copie) => {
      if (!copie.versionVente) {
        copie.versionVente = structuredClone(copie.modeles);
      }
      copie.modeles[0].pieces = resultat.pieces;
      copie.revisionPlan = nouvelleRevision;
      if (copie.priseDeMesure) {
        copie.priseDeMesure.murs = murs;
      }
      copie.historique.push({
        date: maintenant(),
        par: MISE_EN_PRODUCTION,
        de: copie.etape,
        a: copie.etape,
        commentaire: "Plan balancé après la prise de mesure : révision " + nouvelleRevision + ".",
      });
    },
    avis,
  );
  return { donnees: nouvellesDonnees, problemes: [] };
}

// Le client approuve ses plans dans le suivi : le dossier attend maintenant le dépôt de 50 %.
export function approuverDessin(donnees: DonneesDemo, dossierId: string): DonneesDemo {
  return modifierDossier(donnees, dossierId, (dossier) => {
    changerEtape(dossier, "en attente du dépôt", dossier.client.nom + " (client)", "Plans approuvés par le client, révision " + dossier.revisionPlan + ".");
  });
}

// Le bureau confirme la réception du dépôt de 50 % : le dossier est prêt à produire.
export function confirmerDepot(donnees: DonneesDemo, dossierId: string): DonneesDemo {
  return modifierDossier(donnees, dossierId, (dossier) => {
    dossier.depot = { montant: estimerDossier(dossier).depot, recuLe: DATE_DE_LA_DEMO };
    changerEtape(dossier, "prêt à produire", BUREAU, "Dépôt de 50 % reçu.");
  });
}

export function lancerFabrication(donnees: DonneesDemo, dossierId: string): DonneesDemo {
  return modifierDossier(donnees, dossierId, (dossier) => {
    changerEtape(dossier, "en fabrication", MISE_EN_PRODUCTION, "Fabrication lancée, révision " + dossier.revisionPlan + ".");
  });
}

export function passerAInstallation(donnees: DonneesDemo, dossierId: string): DonneesDemo {
  return modifierDossier(donnees, dossierId, (dossier) => {
    changerEtape(dossier, "installation", MISE_EN_PRODUCTION, "Fabrication terminée, installation planifiée.");
  });
}
