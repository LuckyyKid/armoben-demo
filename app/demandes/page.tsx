"use client";

// Bureau : boîte de demandes. Les courriels de demande et leurs plans sont traités automatiquement ;
// à droite, les courriels encore en attente et les SMS de résumé déjà envoyés.

import Link from "next/link";
import { useState } from "react";
import TraitementCourriel from "@/components/demandes/TraitementCourriel";
import { useDemo } from "@/components/EtatDemo";
import { EtatEtape } from "@/components/interface/Etat";
import Ligne from "@/components/interface/Ligne";
import Personne from "@/components/interface/Personne";
import TitrePage from "@/components/interface/TitrePage";
import type { ResultatTraitement } from "@/lib/actions";
import { dateHeureLisible, dateLisible } from "@/lib/format";

export default function PageDemandes() {
  const { courriels, dossiers, sms, traiterCourriel } = useDemo();
  const [resultat, setResultat] = useState<ResultatTraitement | null>(null);

  function traiterLeProchain() {
    const prochain = courriels[0];
    if (!prochain) {
      return;
    }
    setResultat(traiterCourriel(prochain.id));
  }

  // Les dossiers reçus par courriel, des plus récents aux plus anciens.
  const recus = dossiers.filter((d) => d.courrielOrigine !== null);
  recus.sort((a, b) => b.dateReception.localeCompare(a.dateReception));

  let phrase = "Tous les courriels de la boîte ont été traités.";
  if (courriels.length === 1) {
    phrase = "1 courriel de demande attend dans la boîte de soumissions.";
  } else if (courriels.length > 1) {
    phrase = courriels.length + " courriels de demande attendent dans la boîte de soumissions.";
  }

  const bouton = (
    <button className="bouton plein" onClick={traiterLeProchain} disabled={courriels.length === 0}>
      Traiter le prochain courriel
    </button>
  );

  return (
    <>
      <TitrePage repere="Bureau" titre="Demandes" action={bouton}>
        {phrase} Plans, devis et addendas sont rattachés seuls au bon dossier.
      </TitrePage>

      {resultat && <TraitementCourriel key={resultat.courriel.id} resultat={resultat} />}

      <div className="fiche-principale">
        <section className="bloc verre">
          <h2>Demandes reçues par courriel</h2>
          <p className="aide">Chaque demande devient un dossier de soumission, documents rattachés, sans ressaisie.</p>
          {recus.map((dossier) => (
            <Link key={dossier.id} href={"/dossiers/" + dossier.id} className="rang">
              <Personne nom={dossier.client.nom} />
              <div className="quoi">
                <strong>{dossier.titre}</strong>
                <small>
                  <span className="code">{dossier.numero}</span>, {dossier.client.entreprise}. Reçue le {dateLisible(dossier.dateReception)}, {dossier.documents.length}{" "}
                  documents
                </small>
              </div>
              <EtatEtape etape={dossier.etape} />
            </Link>
          ))}
        </section>

        <aside>
          <section className="bloc verre">
            <h3>Courriels en attente</h3>
            {courriels.length === 0 && <p className="discret">La boîte est vide. Réinitialisez la démo pour rejouer le parcours.</p>}
            {courriels.map((courriel) => (
              <Ligne key={courriel.id} libelle={<strong>{courriel.objet}</strong>} detail={courriel.de + ", " + dateHeureLisible(courriel.recuLe)} />
            ))}
          </section>
          <section className="bloc verre">
            <h3>SMS de résumé envoyés</h3>
            {sms.length === 0 && <p className="discret">Aucun pour l&apos;instant. Chaque courriel traité envoie un résumé au décideur du département.</p>}
            {sms.map((message) => (
              <Ligne key={message.id} libelle={<strong>{message.a}</strong>} detail={message.numero + ", " + dateHeureLisible(message.date)} />
            ))}
          </section>
        </aside>
      </div>
    </>
  );
}
