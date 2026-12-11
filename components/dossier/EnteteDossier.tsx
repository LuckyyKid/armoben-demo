// En-tête d'un dossier : numéro, titre, client et département, étape en mots, montant de la soumission,
// puis la chaîne du dossier. Visible au bureau, à la production et dans le suivi client.

import type { ReactNode } from "react";
import { EtatEtape } from "@/components/interface/Etat";
import { estimerDossier } from "@/lib/estimation";
import { argent, dateLisible } from "@/lib/format";
import type { Dossier } from "@/lib/types";
import ChaineDossier from "./ChaineDossier";

interface Props {
  dossier: Dossier;
  action?: ReactNode;
  vueClient?: boolean; // le client ne voit pas le département interne
}

export default function EnteteDossier({ dossier, action, vueClient = false }: Props) {
  const estimation = estimerDossier(dossier);
  let unites = 0;
  for (const modele of dossier.modeles) {
    unites = unites + modele.unites;
  }

  let departement = "Contracteur et commercial";
  if (dossier.departement === "résidentiel") {
    departement = "Résidentiel, " + dossier.succursale;
  }

  return (
    <section className="entete-dossier verre">
      <div className="entete-haut">
        <div className="entete-texte">
          <div className="entete-numero">
            <span className="code">{dossier.numero}</span>
            {!vueClient && <span>{departement}</span>}
            <span>révision {dossier.revisionPlan}</span>
          </div>
          <h1>{dossier.titre}</h1>
          <div className="ligne-infos">
            <span>
              {dossier.client.entreprise}, {dossier.client.nom}
            </span>
            <span>{dossier.adresseChantier}</span>
          </div>
          <div className="entete-etats">
            <EtatEtape etape={dossier.etape} />
            <span className="discret">Livraison visée le {dateLisible(dossier.livraisonVisee)}</span>
          </div>
        </div>
        <div className="entete-montant">
          <span className="repere">Soumission avant taxes</span>
          <strong>{argent(estimation.totalAvantTaxes)}</strong>
          <span className="discret">
            {unites} {unites === 1 ? "unité" : "unités"}, {dossier.modeles.length} {dossier.modeles.length === 1 ? "modèle" : "modèles"}
          </span>
          {action && <div className="entete-action">{action}</div>}
        </div>
      </div>
      <ChaineDossier etape={dossier.etape} />
    </section>
  );
}
