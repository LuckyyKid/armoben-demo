// Les onglets d'un dossier, avec un compteur quand quelque chose attend une action.
// Un onglet n'apparaît que lorsqu'il a quelque chose à montrer.

import { ecartsOuverts } from "@/lib/conformite";
import type { Dossier } from "@/lib/types";

export type CleOnglet = "soumission" | "approbation" | "transmission" | "conformite" | "mesures" | "historique" | "cloture";

export interface Onglet {
  cle: CleOnglet;
  nom: string;
  compteur: number; // 0 : pas de compteur affiché
}

export function ongletsDuDossier(dossier: Dossier): Onglet[] {
  const onglets: Onglet[] = [
    { cle: "soumission", nom: "Soumission", compteur: 0 },
    { cle: "approbation", nom: "Approbation", compteur: dossier.etape === "en attente d'approbation" ? 1 : 0 },
    { cle: "transmission", nom: "Transmission", compteur: 0 },
  ];
  if (dossier.contrat) {
    onglets.push({ cle: "conformite", nom: "Conformité", compteur: ecartsOuverts(dossier) });
  }
  if (dossier.priseDeMesure) {
    const aBalancer = dossier.versionVente === null ? 1 : 0;
    onglets.push({ cle: "mesures", nom: "Prise de mesure", compteur: aBalancer });
  }
  onglets.push({ cle: "historique", nom: "Historique", compteur: 0 });
  if (dossier.reel) {
    onglets.push({ cle: "cloture", nom: "Estimé contre réel", compteur: 0 });
  }
  return onglets;
}
