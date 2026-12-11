// États en mots avec un point de couleur, comme dans Phineas : jamais une pastille à fond coloré.
// Une seule façon d'afficher un état dans toute la démo.

import type { ReactNode } from "react";
import { premiereMajuscule } from "@/lib/format";
import type { Etape } from "@/lib/types";

// sain : vert ; surveiller : ambre ; probleme : rouge ; encours : marine de la marque ; neutre : gris.
export type Ton = "sain" | "surveiller" | "probleme" | "encours" | "neutre";

export function Etat({ ton, children }: { ton: Ton; children?: ReactNode }) {
  return (
    <span className={"etat " + ton}>
      <i aria-hidden="true" />
      {children}
    </span>
  );
}

// Ambre : le dossier attend quelqu'un (direction, client, dépôt). Marine : l'usine travaille. Vert : terminé.
const TON_ETAPE: Record<Etape, Ton> = {
  "soumission en préparation": "neutre",
  "en attente d'approbation": "surveiller",
  "transmis à la production": "encours",
  "en attente d'approbation du dessin": "surveiller",
  "en attente du dépôt": "surveiller",
  "prêt à produire": "encours",
  "en fabrication": "encours",
  installation: "encours",
  clos: "sain",
};

export function EtatEtape({ etape }: { etape: Etape }) {
  return <Etat ton={TON_ETAPE[etape]}>{premiereMajuscule(etape)}</Etat>;
}
