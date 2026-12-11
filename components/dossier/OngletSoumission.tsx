// Onglet « Soumission » : les plans, devis et addendas reçus, la soumission au format papier,
// puis la liste de pièces qui la produit, ligne par ligne. Une fois soumise, la soumission est figée.

import ListePieces from "@/components/pieces/ListePieces";
import { dateLisible } from "@/lib/format";
import type { Dossier } from "@/lib/types";
import DocumentSoumission from "./DocumentSoumission";

const NOM_TYPE_DOCUMENT = {
  plan: "plan",
  devis: "devis",
  addenda: "addenda",
  contrat: "contrat",
  mesures: "prise de mesure",
};

export default function OngletSoumission({ dossier }: { dossier: Dossier }) {
  const figee = dossier.etape !== "soumission en préparation";

  let provenance = "Dossier ouvert en salle de montre le " + dateLisible(dossier.dateReception) + ".";
  if (dossier.courrielOrigine) {
    provenance = "Reçus par courriel (« " + dossier.courrielOrigine.objet + " ») et rattachés automatiquement au dossier.";
  }

  return (
    <>
      <section className="bloc verre">
        <h2>Plans, devis et addendas</h2>
        <p className="aide">{provenance}</p>
        <div className="pastilles">
          {dossier.documents.map((document) => (
            <span key={document.nom} className="pastille">
              {document.nom}
              <span className="discret">
                {NOM_TYPE_DOCUMENT[document.type]}, {document.taille}, {dateLisible(document.recuLe)}
              </span>
            </span>
          ))}
        </div>
      </section>

      {figee && (
        <p className="encart-fige">
          Cette soumission a été soumise à la direction : elle est figée. Toute modification passe par un retour à l&apos;estimateur.
        </p>
      )}

      <div className="soumission-grille">
        <DocumentSoumission dossier={dossier} />
        <section className="bloc verre">
          <h2>Liste de pièces</h2>
          <p className="aide">Chaque ligne de la soumission est calculée depuis cette liste. Rien n&apos;est ressaisi ailleurs.</p>
          {dossier.modeles.map((modele) => (
            <div key={modele.id} className="groupe-modele">
              <h3>
                {modele.nom}, {modele.unites} {modele.unites === 1 ? "unité" : "unités"}
              </h3>
              <ListePieces modele={modele} />
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
