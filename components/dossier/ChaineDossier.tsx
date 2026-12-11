// La chaîne du dossier : de la réception des plans à l'installation, chaque maillon dit d'où vient
// ce qu'il utilise. Règle de Phineas : rond plein = fait, rond creux = pas encore, point = en cours.

import { CHAINE, etatMaillon, type EtatMaillon } from "@/lib/etapes";
import type { Etape } from "@/lib/types";

// Classe CSS de chaque état d'un maillon (voir app/styles/dossier.css).
const CLASSE_ETAT: Record<EtatMaillon, string> = {
  fait: "fait",
  "en cours": "en-cours",
  "à venir": "a-venir",
};

export default function ChaineDossier({ etape }: { etape: Etape }) {
  return (
    <ol className="chaine" aria-label="Chaîne du dossier">
      {CHAINE.map((maillon) => {
        const etat = etatMaillon(maillon, etape);
        return (
          <li key={maillon.nom} className={CLASSE_ETAT[etat]} aria-current={etat === "en cours" ? "step" : undefined}>
            <span className="chaine-rond" aria-hidden="true" />
            <strong>{maillon.nom}</strong>
            <small>{maillon.source}</small>
          </li>
        );
      })}
    </ol>
  );
}
