"use client";

// Bureau : la file des dossiers par département (résidentiel Saint-Hubert, résidentiel Drummondville,
// contracteur et commercial), avec l'étape de chaque dossier. Une seule liste, le département sert de filtre.

import Link from "next/link";
import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import { EtatEtape } from "@/components/interface/Etat";
import TitrePage from "@/components/interface/TitrePage";
import { estimerDossier } from "@/lib/estimation";
import { rang } from "@/lib/etapes";
import { argent, dateLisible } from "@/lib/format";
import type { Dossier } from "@/lib/types";

interface Filtre {
  nom: string;
  garde: (dossier: Dossier) => boolean;
}

const FILTRES: Filtre[] = [
  { nom: "Tous", garde: () => true },
  { nom: "Résidentiel, Saint-Hubert", garde: (d) => d.departement === "résidentiel" && d.succursale === "Saint-Hubert" },
  { nom: "Résidentiel, Drummondville", garde: (d) => d.departement === "résidentiel" && d.succursale === "Drummondville" },
  { nom: "Contracteur et commercial", garde: (d) => d.departement === "contracteur et commercial" },
];

// « 18 + 6 unités » devient « 24 unités, 3 modèles »
function resumeModeles(dossier: Dossier): string {
  let unites = 0;
  for (const modele of dossier.modeles) {
    unites = unites + modele.unites;
  }
  const modeles = dossier.modeles.length === 1 ? "1 modèle" : dossier.modeles.length + " modèles";
  return unites + (unites === 1 ? " unité, " : " unités, ") + modeles;
}

function LigneDossier({ dossier }: { dossier: Dossier }) {
  let departement = "Contracteur et commercial";
  if (dossier.departement === "résidentiel") {
    departement = "Résidentiel, " + dossier.succursale;
  }
  return (
    <Link href={"/dossiers/" + dossier.id} className="rang ligne-dossier">
      <span className="code numero">{dossier.numero}</span>
      <div className="quoi">
        <strong>{dossier.titre}</strong>
        <small>
          {dossier.client.entreprise}, {resumeModeles(dossier)}. {departement}
        </small>
      </div>
      <div className="etape-dossier">
        <EtatEtape etape={dossier.etape} />
        <small className="sous">Livraison visée le {dateLisible(dossier.livraisonVisee)}</small>
      </div>
      <span className="montant">{argent(estimerDossier(dossier).totalAvantTaxes)}</span>
    </Link>
  );
}

export default function PageDossiers() {
  const { dossiers } = useDemo();
  const [filtre, setFiltre] = useState(0);

  const ouverts = dossiers.filter((d) => d.etape !== "clos");
  const enPreparation = ouverts.filter((d) => d.etape === "soumission en préparation").length;
  const aApprouver = ouverts.filter((d) => d.etape === "en attente d'approbation");
  const chezLeClient = ouverts.filter((d) => d.etape === "en attente d'approbation du dessin" || d.etape === "en attente du dépôt").length;
  const aLUsine = ouverts.filter((d) => rang(d.etape) >= rang("transmis à la production")).length - chezLeClient;
  let valeurAApprouver = 0;
  for (const dossier of aApprouver) {
    valeurAApprouver = valeurAApprouver + estimerDossier(dossier).totalAvantTaxes;
  }

  // La file : du dossier le moins avancé au plus avancé, puis par livraison visée.
  const visibles = dossiers.filter(FILTRES[filtre].garde);
  visibles.sort((a, b) => {
    if (a.etape !== b.etape) {
      return rang(a.etape) - rang(b.etape);
    }
    return a.livraisonVisee.localeCompare(b.livraisonVisee);
  });

  let titre = ouverts.length + " dossiers ouverts.";
  if (aApprouver.length === 1) {
    titre = ouverts.length + " dossiers ouverts, dont 1 attend la direction.";
  } else if (aApprouver.length > 1) {
    titre = ouverts.length + " dossiers ouverts, dont " + aApprouver.length + " attendent la direction.";
  }

  const bouton = (
    <Link href="/demandes" className="bouton plein">
      Voir les demandes
    </Link>
  );

  return (
    <>
      <TitrePage repere="Bureau, dossiers" titre={titre} action={bouton}>
        Un seul dossier par projet, du courriel du client à l&apos;installation. La soumission se construit depuis les plans et ne se ressaisit jamais.
      </TitrePage>

      <div className="chiffres verre">
        <div>
          <strong>{enPreparation}</strong>
          <span>soumissions en préparation</span>
        </div>
        <div>
          <strong className={aApprouver.length > 0 ? "attention" : ""}>{aApprouver.length}</strong>
          <span>en attente d&apos;approbation, {argent(valeurAApprouver)}</span>
        </div>
        <div>
          <strong>{chezLeClient}</strong>
          <span>chez le client, plans ou dépôt</span>
        </div>
        <div>
          <strong>{aLUsine}</strong>
          <span>transmis à l&apos;usine ou en installation</span>
        </div>
      </div>

      <section className="bloc verre">
        <div className="barre-liste">
          <h2>File des dossiers</h2>
          <div className="segments">
            {FILTRES.map((f, i) => (
              <button key={f.nom} className={i === filtre ? "actif" : ""} onClick={() => setFiltre(i)}>
                {f.nom}
                <span className="compteur">{dossiers.filter(f.garde).length}</span>
              </button>
            ))}
          </div>
        </div>
        {visibles.length === 0 && <div className="vide">Aucun dossier dans ce département.</div>}
        {visibles.map((dossier) => (
          <LigneDossier key={dossier.id} dossier={dossier} />
        ))}
      </section>
    </>
  );
}
