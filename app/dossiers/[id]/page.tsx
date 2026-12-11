"use client";

// Bureau : le dossier de soumission. Un seul dossier par projet ; la soumission, l'approbation,
// la transmission, la conformité et le balancement s'y font sans jamais ressaisir une information.

import { useParams } from "next/navigation";
import { useState } from "react";
import ActionPrincipale from "@/components/dossier/ActionPrincipale";
import EnteteDossier from "@/components/dossier/EnteteDossier";
import OngletApprobation from "@/components/dossier/OngletApprobation";
import OngletCloture from "@/components/dossier/OngletCloture";
import OngletConformite from "@/components/dossier/OngletConformite";
import OngletHistorique from "@/components/dossier/OngletHistorique";
import OngletMesures from "@/components/dossier/OngletMesures";
import OngletSoumission from "@/components/dossier/OngletSoumission";
import OngletTransmission from "@/components/dossier/OngletTransmission";
import { ongletsDuDossier, type CleOnglet } from "@/components/dossier/onglets";
import { useDemo } from "@/components/EtatDemo";
import Introuvable from "@/components/interface/Introuvable";
import type { Dossier } from "@/lib/types";

function ContenuOnglet({ cle, dossier }: { cle: CleOnglet; dossier: Dossier }) {
  if (cle === "approbation") {
    return <OngletApprobation dossier={dossier} />;
  }
  if (cle === "transmission") {
    return <OngletTransmission dossier={dossier} />;
  }
  if (cle === "conformite") {
    return <OngletConformite dossier={dossier} />;
  }
  if (cle === "mesures") {
    return <OngletMesures dossier={dossier} />;
  }
  if (cle === "historique") {
    return <OngletHistorique dossier={dossier} />;
  }
  if (cle === "cloture") {
    return <OngletCloture dossier={dossier} />;
  }
  return <OngletSoumission dossier={dossier} />;
}

export default function PageDossier() {
  const params = useParams<{ id: string }>();
  const { trouverDossier } = useDemo();
  const dossier = trouverDossier(params.id);
  const [onglet, setOnglet] = useState<CleOnglet>("soumission");

  if (!dossier) {
    return <Introuvable message="Ce dossier n'existe pas dans la démo." retour="/" texteRetour="Retour aux dossiers" />;
  }

  const onglets = ongletsDuDossier(dossier);
  // Si l'onglet choisi n'existe plus à cette étape, on revient à la soumission.
  const ongletAffiche = onglets.some((o) => o.cle === onglet) ? onglet : "soumission";

  return (
    <>
      <EnteteDossier dossier={dossier} action={<ActionPrincipale dossier={dossier} allerA={setOnglet} />} />
      <div className="segments onglets-dossier" role="tablist">
        {onglets.map((o) => (
          <button key={o.cle} role="tab" aria-selected={ongletAffiche === o.cle} className={ongletAffiche === o.cle ? "actif" : ""} onClick={() => setOnglet(o.cle)}>
            {o.nom}
            {o.compteur > 0 && <span className="compteur">{o.compteur}</span>}
          </button>
        ))}
      </div>
      <ContenuOnglet cle={ongletAffiche} dossier={dossier} />
    </>
  );
}
