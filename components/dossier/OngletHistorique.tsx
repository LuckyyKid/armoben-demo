// Onglet « Historique » : chaque changement d'étape du dossier, comme dans Phineas
// (changement, date, par qui, commentaire). Les plus récents en premier.

import { dateHeureLisible, premiereMajuscule } from "@/lib/format";
import type { Dossier, Evenement } from "@/lib/types";

// « De soumission en préparation à en attente d'approbation », ou le nom de l'étape seule.
function changement(evenement: Evenement): string {
  if (evenement.de === null) {
    return "Ouverture : " + evenement.a;
  }
  if (evenement.de === evenement.a) {
    return "Révision du plan, toujours " + evenement.a;
  }
  return "De « " + evenement.de + " » à « " + evenement.a + " »";
}

export default function OngletHistorique({ dossier }: { dossier: Dossier }) {
  const evenements = [...dossier.historique].reverse();
  return (
    <section className="bloc verre">
      <h2>Historique du dossier</h2>
      {evenements.length === 0 && <p className="discret">Aucun changement enregistré.</p>}
      {evenements.length > 0 && (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Changement</th>
                <th>Date</th>
                <th>Par</th>
                <th>Commentaire</th>
              </tr>
            </thead>
            <tbody>
              {evenements.map((evenement) => (
                <tr key={evenement.date + evenement.a + evenement.commentaire}>
                  <td>{premiereMajuscule(changement(evenement))}</td>
                  <td>{dateHeureLisible(evenement.date)}</td>
                  <td>{evenement.par}</td>
                  <td>{evenement.commentaire}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
