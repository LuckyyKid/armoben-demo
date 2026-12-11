// Onglet « Estimé contre réel » d'un job clos : heures et matériaux réels comparés à l'estimation.
// Sert à ajuster les réglages d'estimation (lib/reglages.ts) pour les prochaines soumissions.

import { estimerDossier } from "@/lib/estimation";
import { argent, decimal } from "@/lib/format";
import type { Dossier } from "@/lib/types";

// RÉGLAGE : au-delà de cet écart, la ligne est signalée en rouge plutôt qu'en ambre.
const SEUIL_ECART_POURCENT = 10;

function ecartPourcent(estime: number, reel: number): number {
  if (estime === 0) {
    return 0;
  }
  return Math.round(((reel - estime) / estime) * 100);
}

function classeEcart(pourcent: number): string {
  if (pourcent > SEUIL_ECART_POURCENT) {
    return "manque";
  }
  if (pourcent > 0) {
    return "attention";
  }
  return "ok";
}

interface Poste {
  nom: string;
  estime: number;
  reel: number;
  unite: "h" | "$";
}

export default function OngletCloture({ dossier }: { dossier: Dossier }) {
  const reel = dossier.reel;
  if (!reel) {
    return <section className="bloc verre vide">La comparaison estimé contre réel se remplit à la clôture du job.</section>;
  }
  const estimation = estimerDossier(dossier);
  const postes: Poste[] = [
    { nom: "Temps machine", estime: estimation.heures.machine, reel: reel.machine, unite: "h" },
    { nom: "Assemblage", estime: estimation.heures.assemblage, reel: reel.assemblage, unite: "h" },
    { nom: "Finition", estime: estimation.heures.finition, reel: reel.finition, unite: "h" },
    { nom: "Installation", estime: estimation.heures.installation, reel: reel.installation, unite: "h" },
    { nom: "Matériaux", estime: estimation.materiaux, reel: reel.materiaux, unite: "$" },
  ];

  let totalEstime = 0;
  let totalReel = 0;
  let plusGros: Poste = postes[0];
  for (const poste of postes) {
    if (poste.unite === "h") {
      totalEstime = totalEstime + poste.estime;
      totalReel = totalReel + poste.reel;
    }
    if (ecartPourcent(poste.estime, poste.reel) > ecartPourcent(plusGros.estime, plusGros.reel)) {
      plusGros = poste;
    }
  }
  const ecartTotal = ecartPourcent(totalEstime, totalReel);

  function valeur(poste: Poste, nombre: number): string {
    return poste.unite === "h" ? decimal(nombre) + " h" : argent(nombre);
  }

  return (
    <section className="bloc verre">
      <h2>Estimé contre réel</h2>
      <p className="aide">
        Job clos : {decimal(totalReel)} h réelles pour {decimal(totalEstime)} h estimées, soit {ecartTotal > 0 ? "+" : ""}
        {ecartTotal} %.{" "}
        <span className="manque">
          Le plus gros écart est à l&apos;{plusGros.nom.toLowerCase()} (+{ecartPourcent(plusGros.estime, plusGros.reel)} %) : à revoir dans les réglages d&apos;estimation.
        </span>
      </p>
      <div className="tableau-conteneur">
        <table className="tableau">
          <thead>
            <tr>
              <th>Poste</th>
              <th className="nombre">Estimé</th>
              <th className="nombre">Réel</th>
              <th className="nombre">Écart</th>
            </tr>
          </thead>
          <tbody>
            {postes.map((poste) => {
              const pourcent = ecartPourcent(poste.estime, poste.reel);
              return (
                <tr key={poste.nom}>
                  <td>{poste.nom}</td>
                  <td className="nombre">{valeur(poste, poste.estime)}</td>
                  <td className="nombre">{valeur(poste, poste.reel)}</td>
                  <td className={"nombre " + classeEcart(pourcent)}>
                    {pourcent > 0 ? "+" : ""}
                    {pourcent} %
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
