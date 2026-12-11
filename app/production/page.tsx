"use client";

// Usine : la mise en production. Les dossiers transmis, du plus proche de la livraison au plus loin,
// avec la révision courante seulement, et les avis reçus automatiquement à l'approbation ou au balancement.

import Link from "next/link";
import { useDemo } from "@/components/EtatDemo";
import { EtatEtape } from "@/components/interface/Etat";
import TitrePage from "@/components/interface/TitrePage";
import { rang } from "@/lib/etapes";
import { dateHeureLisible, dateLisible, jours, joursAvant } from "@/lib/format";

export default function PageProduction() {
  const { dossiers, avis } = useDemo();

  const transmis = dossiers.filter((d) => rang(d.etape) >= rang("transmis à la production") && d.etape !== "clos");
  transmis.sort((a, b) => a.livraisonVisee.localeCompare(b.livraisonVisee));
  const aBalancer = transmis.filter((d) => d.priseDeMesure !== null && d.versionVente === null).length;
  const avisProduction = avis.filter((a) => a.pour === "Mise en production");

  let titre = transmis.length + " dossiers à l'usine.";
  if (aBalancer > 0) {
    titre = transmis.length + " dossiers à l'usine, dont " + aBalancer + " à balancer.";
  }

  return (
    <>
      <TitrePage repere="Usine, mise en production" titre={titre}>
        Chaque dossier arrive avec sa liste de pièces calculée. La mise en production voit seulement la révision courante.
      </TitrePage>

      <div className="fiche-principale">
        <section className="bloc verre">
          <h2>Dossiers transmis</h2>
          {transmis.length === 0 && <p className="discret">Aucun dossier transmis pour l&apos;instant.</p>}
          {transmis.map((dossier) => {
            const restants = joursAvant(dossier.livraisonVisee);
            const balancer = dossier.priseDeMesure !== null && dossier.versionVente === null;
            return (
              <Link key={dossier.id} href={"/production/" + dossier.id} className="rang">
                <div className="quoi">
                  <strong>
                    <span className="code">{dossier.numero}</span> {dossier.titre}
                  </strong>
                  <small>
                    Révision {dossier.revisionPlan}. Livraison le {dateLisible(dossier.livraisonVisee)}, {restants >= 0 ? "dans " + jours(restants) : "dépassée"}.
                    {balancer && <span className="attention"> Mesures prises, plan à balancer.</span>}
                  </small>
                </div>
                <EtatEtape etape={dossier.etape} />
              </Link>
            );
          })}
        </section>

        <aside className="bloc verre">
          <h2>Avis reçus</h2>
          <p className="aide">Envoyés automatiquement depuis les dossiers.</p>
          {avisProduction.length === 0 && <p className="discret">Aucun avis.</p>}
          {avisProduction.map((a) => (
            <Link key={a.id} href={"/production/" + a.dossierId} className="rang">
              <div className="quoi">
                {a.texte}
                <small>{dateHeureLisible(a.date)}</small>
              </div>
            </Link>
          ))}
        </aside>
      </div>
    </>
  );
}
