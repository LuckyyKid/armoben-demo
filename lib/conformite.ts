// Contrôle de conformité : compare le plan remis au client, le contrat et l'estimation (la liste de pièces).
// Trois sortes d'écarts : pièce au plan absente de l'estimation, fini différent entre le contrat et le plan,
// quantité incohérente. Chaque écart doit être résolu (le plan est corrigé) ou assumé (avec une note)
// avant l'envoi des plans au client. Appelé par l'onglet Conformité et par lib/actions.ts.

import type { Dossier, DecisionConformite } from "./types";

export type TypeEcart = "pièce absente de l'estimation" | "fini différent du contrat" | "quantité incohérente";

export interface Ecart {
  id: string; // stable : sert de clé aux décisions gardées dans le dossier
  type: TypeEcart;
  modeleId: string;
  code: string | null; // code de la pièce, null pour un écart sur le nombre d'unités
  plan: string; // ce que dit le plan remis au client
  reference: string; // ce que disent le contrat ou l'estimation
  source: "contrat" | "estimation";
  description: string;
}

export interface EcartAvecDecision extends Ecart {
  decision: DecisionConformite | null;
}

export function ecartsDuDossier(dossier: Dossier): Ecart[] {
  const plan = dossier.planClient;
  const contrat = dossier.contrat;
  if (!plan || !contrat) {
    return [];
  }
  const ecarts: Ecart[] = [];

  for (const modelePlan of plan.modeles) {
    const modele = dossier.modeles.find((m) => m.id === modelePlan.modeleId);
    const ligneContrat = contrat.lignes.find((l) => l.modeleId === modelePlan.modeleId);
    if (!modele || !ligneContrat) {
      continue;
    }

    if (modelePlan.unites !== ligneContrat.unites) {
      ecarts.push({
        id: "unites-" + modele.id,
        type: "quantité incohérente",
        modeleId: modele.id,
        code: null,
        plan: modelePlan.unites + " unités",
        reference: ligneContrat.unites + " unités",
        source: "contrat",
        description: modele.nom + " : le plan compte " + modelePlan.unites + " unités, le contrat " + ligneContrat.unites + ".",
      });
    }

    for (const piecePlan of modelePlan.pieces) {
      const pieceEstimee = modele.pieces.find((p) => p.code === piecePlan.code);
      if (!pieceEstimee) {
        ecarts.push({
          id: "absente-" + modele.id + "-" + piecePlan.code,
          type: "pièce absente de l'estimation",
          modeleId: modele.id,
          code: piecePlan.code,
          plan: piecePlan.code + " au plan",
          reference: "absente de l'estimation",
          source: "estimation",
          description: modele.nom + " : la pièce " + piecePlan.code + " est dessinée au plan, mais n'a jamais été estimée ni vendue.",
        });
        continue;
      }

      if (piecePlan.quantite !== pieceEstimee.quantite) {
        ecarts.push({
          id: "quantite-" + modele.id + "-" + piecePlan.code,
          type: "quantité incohérente",
          modeleId: modele.id,
          code: piecePlan.code,
          plan: piecePlan.quantite + " au plan",
          reference: pieceEstimee.quantite + " à l'estimation",
          source: "estimation",
          description: modele.nom + ", " + piecePlan.code + " : " + piecePlan.quantite + " au plan, " + pieceEstimee.quantite + " à l'estimation.",
        });
      }

      if (piecePlan.fini !== null && piecePlan.fini !== ligneContrat.fini) {
        ecarts.push({
          id: "fini-" + modele.id + "-" + piecePlan.code,
          type: "fini différent du contrat",
          modeleId: modele.id,
          code: piecePlan.code,
          plan: piecePlan.fini,
          reference: ligneContrat.fini,
          source: "contrat",
          description: modele.nom + ", " + piecePlan.code + " : le plan montre « " + piecePlan.fini + " », le contrat dit « " + ligneContrat.fini + " ».",
        });
      }
    }
  }
  return ecarts;
}

// Les écarts avec la décision prise pour chacun, s'il y en a une.
export function ecartsAvecDecisions(dossier: Dossier): EcartAvecDecision[] {
  const resultat: EcartAvecDecision[] = [];
  for (const ecart of ecartsDuDossier(dossier)) {
    resultat.push({ ...ecart, decision: dossier.decisionsConformite[ecart.id] ?? null });
  }
  return resultat;
}

// Nombre d'écarts sans décision : tant qu'il y en a, les plans ne partent pas chez le client.
export function ecartsOuverts(dossier: Dossier): number {
  let ouverts = 0;
  for (const ecart of ecartsAvecDecisions(dossier)) {
    if (!ecart.decision) {
      ouverts = ouverts + 1;
    }
  }
  return ouverts;
}
