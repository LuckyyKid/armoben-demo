"use client";

// Usine : le dossier de production d'un dossier transmis. Révision courante seulement, liste de pièces,
// et les exports (dessins d'atelier, liste de débitage, fiche façades) vers l'outil de dessin
// et la machine de découpe déjà en place. La démo prépare les fichiers ; elle ne pilote rien.

import Link from "next/link";
import { useParams } from "next/navigation";
import EnteteDossier from "@/components/dossier/EnteteDossier";
import { useDemo } from "@/components/EtatDemo";
import Introuvable from "@/components/interface/Introuvable";
import Telecharger from "@/components/interface/Telecharger";
import ListePieces from "@/components/pieces/ListePieces";
import { rang } from "@/lib/etapes";
import { csvFicheFacades, csvListeDeDebitage, nomExport, svgDessinsAtelier } from "@/lib/exports";
import type { Dossier } from "@/lib/types";

// L'action de l'usine selon l'étape : lancer la fabrication, puis passer à l'installation.
function ActionUsine({ dossier }: { dossier: Dossier }) {
  const { lancerFabrication, passerAInstallation } = useDemo();
  if (dossier.etape === "prêt à produire") {
    return (
      <button className="bouton plein" onClick={() => lancerFabrication(dossier.id)}>
        Lancer la fabrication
      </button>
    );
  }
  if (dossier.etape === "en fabrication") {
    return (
      <button className="bouton plein" onClick={() => passerAInstallation(dossier.id)}>
        Fabrication terminée
      </button>
    );
  }
  return (
    <Link href={"/dossiers/" + dossier.id} className="bouton plein">
      Ouvrir le dossier au bureau
    </Link>
  );
}

// Ce qui retient la fabrication tant que le dossier n'est pas prêt à produire.
function attente(dossier: Dossier): string {
  if (dossier.priseDeMesure !== null && dossier.versionVente === null) {
    return "Mesures prises chez le client : le plan doit être balancé avant l'envoi au client.";
  }
  if (dossier.etape === "transmis à la production") {
    return "Plans à contrôler puis à envoyer au client pour approbation du dessin.";
  }
  if (dossier.etape === "en attente d'approbation du dessin") {
    return "En attente d'approbation du dessin par le client.";
  }
  if (dossier.etape === "en attente du dépôt") {
    return "En attente du dépôt de 50 % avant fabrication.";
  }
  return "";
}

export default function PageDossierProduction() {
  const params = useParams<{ id: string }>();
  const { trouverDossier } = useDemo();
  const dossier = trouverDossier(params.id);

  if (!dossier) {
    return <Introuvable message="Ce dossier n'existe pas dans la démo." retour="/production" texteRetour="Retour à la mise en production" />;
  }
  if (rang(dossier.etape) < rang("transmis à la production")) {
    return (
      <Introuvable
        message={"Le dossier " + dossier.numero + " n'est pas encore transmis : la direction doit d'abord approuver la soumission."}
        retour={"/dossiers/" + dossier.id}
        texteRetour="Ouvrir le dossier"
      />
    );
  }

  const enAttente = attente(dossier);

  return (
    <>
      <EnteteDossier dossier={dossier} action={<ActionUsine dossier={dossier} />} />

      {enAttente !== "" && <p className="encart-fige">{enAttente}</p>}

      <section className="bloc verre">
        <h2>Exports du dossier de production, révision {dossier.revisionPlan}</h2>
        <p className="aide">Fichiers d&apos;échange pour l&apos;outil de dessin et la machine de découpe déjà en place à l&apos;usine. Rien n&apos;est ressaisi.</p>
        <div className="exports">
          <Telecharger
            libelle="Dessins d'atelier"
            detail="Élévations cotées par modèle"
            nomFichier={nomExport(dossier, "dessins-atelier", "svg")}
            type="image/svg+xml"
            contenu={() => svgDessinsAtelier(dossier)}
          />
          <Telecharger
            libelle="Liste de débitage"
            detail="Panneaux, matériaux, dimensions au 1/16"
            nomFichier={nomExport(dossier, "liste-de-debitage", "csv")}
            type="text/csv"
            contenu={() => csvListeDeDebitage(dossier)}
          />
          <Telecharger
            libelle="Fiche façades"
            detail="Portes et tiroirs, fini, fournisseur"
            nomFichier={nomExport(dossier, "fiche-facades", "csv")}
            type="text/csv"
            contenu={() => csvFicheFacades(dossier)}
          />
        </div>
      </section>

      {dossier.modeles.map((modele) => (
        <section key={modele.id} className="bloc verre">
          <h2>
            {modele.nom}, {modele.unites} {modele.unites === 1 ? "unité" : "unités"}
          </h2>
          <ListePieces modele={modele} />
        </section>
      ))}
    </>
  );
}
