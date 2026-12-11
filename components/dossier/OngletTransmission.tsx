// Onglet « Transmission » : ce que la mise en production et les achats ont reçu à l'approbation,
// calculé depuis le dossier. Aucun écran ne demande de recopier une information déjà au dossier.

import Link from "next/link";
import BesoinsFournisseurs from "@/components/achats/BesoinsFournisseurs";
import { besoinsDuDossier } from "@/lib/approvisionnement";
import { dateHeureLisible, decimal } from "@/lib/format";
import { debitage, facades, surfacePanneaux } from "@/lib/pieces";
import type { Dossier } from "@/lib/types";

// Les chiffres du paquet de production : pièces, panneaux à découper, façades, toutes unités.
function chiffresProduction(dossier: Dossier) {
  let pieces = 0;
  let panneaux = 0;
  let piedsCarres = 0;
  let nombreFacades = 0;
  for (const modele of dossier.modeles) {
    for (const piece of modele.pieces) {
      const multiplicateur = piece.quantite * modele.unites;
      pieces = pieces + multiplicateur;
      piedsCarres = piedsCarres + surfacePanneaux(piece) * multiplicateur;
      for (const panneau of debitage(piece)) {
        panneaux = panneaux + panneau.quantite * multiplicateur;
      }
      for (const facade of facades(piece)) {
        nombreFacades = nombreFacades + facade.quantite * multiplicateur;
      }
    }
  }
  return { pieces, panneaux, piedsCarres, nombreFacades };
}

export default function OngletTransmission({ dossier }: { dossier: Dossier }) {
  const transmission = dossier.transmission;
  if (!transmission) {
    return (
      <section className="bloc verre vide">
        Rien n&apos;est transmis tant que la direction n&apos;a pas approuvé la soumission. À l&apos;approbation, la mise en production et les achats reçoivent
        le dossier calculé, en un seul geste.
      </section>
    );
  }

  const chiffres = chiffresProduction(dossier);
  const besoins = besoinsDuDossier(dossier);

  return (
    <>
      <p className="resume-transmission">
        Transmis le {dateHeureLisible(transmission.date)} par {transmission.par}, à : {transmission.destinataires.join(" et ")}. Révision courante :{" "}
        <strong>{dossier.revisionPlan}</strong>.
      </p>

      <div className="chiffres verre">
        <div>
          <strong>{chiffres.pieces}</strong>
          <span>pièces à fabriquer</span>
        </div>
        <div>
          <strong>{chiffres.panneaux}</strong>
          <span>panneaux au débitage</span>
        </div>
        <div>
          <strong>{decimal(chiffres.piedsCarres)}</strong>
          <span>pi² de panneaux</span>
        </div>
        <div>
          <strong>{chiffres.nombreFacades}</strong>
          <span>portes et façades de tiroirs</span>
        </div>
      </div>

      <div className="fiche-principale">
        <section className="bloc verre">
          <h2>Achats : besoins par fournisseur</h2>
          <p className="aide">Quincaillerie et portes externes, calculées depuis la liste de pièces approuvée.</p>
          <BesoinsFournisseurs besoins={besoins} />
        </section>
        <aside className="bloc verre">
          <h2>Mise en production</h2>
          <p className="aide">Liste de pièces, liste de débitage, fiche façades et dessins d&apos;atelier, produits depuis la révision courante.</p>
          <Link href={"/production/" + dossier.id} className="lien">
            Ouvrir le dossier de production
          </Link>
        </aside>
      </div>
    </>
  );
}
