"use client";

// Usine : les achats. Pour chaque dossier transmis et pas encore en installation, les besoins
// en quincaillerie et en portes externes, regroupés par fournisseur et prêts pour la mise en production.

import Link from "next/link";
import { useState } from "react";
import BesoinsFournisseurs from "@/components/achats/BesoinsFournisseurs";
import { useDemo } from "@/components/EtatDemo";
import TitrePage from "@/components/interface/TitrePage";
import { besoinsDuDossier, type BesoinFournisseur } from "@/lib/approvisionnement";
import { rang } from "@/lib/etapes";
import { dateLisible } from "@/lib/format";

const CATEGORIES = ["Toutes", "Portes externes", "Quincaillerie"] as const;
type Categorie = (typeof CATEGORIES)[number];

export default function PageAchats() {
  const { dossiers, avis } = useDemo();
  const [categorie, setCategorie] = useState<Categorie>("Toutes");

  // Les achats se font entre la transmission et l'installation.
  const aAcheter = dossiers.filter((d) => rang(d.etape) >= rang("transmis à la production") && rang(d.etape) < rang("installation"));
  aAcheter.sort((a, b) => a.livraisonVisee.localeCompare(b.livraisonVisee));

  const fournisseurs: string[] = [];
  const parDossier: { dossierId: string; besoins: BesoinFournisseur[] }[] = [];
  for (const dossier of aAcheter) {
    const besoins = besoinsDuDossier(dossier).filter((b) => categorie === "Toutes" || b.categorie === categorie);
    parDossier.push({ dossierId: dossier.id, besoins });
    for (const besoin of besoins) {
      if (!fournisseurs.includes(besoin.fournisseur)) {
        fournisseurs.push(besoin.fournisseur);
      }
    }
  }
  const avisAchats = avis.filter((a) => a.pour === "Achats");

  return (
    <>
      <TitrePage repere="Usine, achats" titre={aAcheter.length + " dossiers à approvisionner, " + fournisseurs.length + " fournisseurs."}>
        Les besoins sont calculés depuis la liste de pièces approuvée de chaque dossier : rien n&apos;est recopié.{" "}
        {avisAchats.length > 0 && <span>{avisAchats.length} avis reçus des dossiers transmis.</span>}
      </TitrePage>

      <div className="segments">
        {CATEGORIES.map((nom) => (
          <button key={nom} className={categorie === nom ? "actif" : ""} onClick={() => setCategorie(nom)}>
            {nom}
          </button>
        ))}
      </div>

      {aAcheter.length === 0 && <section className="bloc verre vide">Aucun dossier à approvisionner pour l&apos;instant.</section>}
      {aAcheter.map((dossier) => {
        const entree = parDossier.find((p) => p.dossierId === dossier.id);
        return (
          <section key={dossier.id} className="bloc verre">
            <div className="tete-bloc">
              <h2>
                <span className="code">{dossier.numero}</span> {dossier.titre}
              </h2>
              <Link href={"/dossiers/" + dossier.id} className="lien">
                Ouvrir le dossier
              </Link>
            </div>
            <p className="aide">
              Révision {dossier.revisionPlan}, livraison visée le {dateLisible(dossier.livraisonVisee)}.
            </p>
            <BesoinsFournisseurs besoins={entree ? entree.besoins : []} />
          </section>
        );
      })}
    </>
  );
}
