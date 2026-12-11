"use client";

// Le seul bouton plein d'un dossier : l'action la plus utile à son étape.
// Il ouvre l'onglet où l'action se fait, ou mène à la bonne vue (client, production).

import Link from "next/link";
import { useDemo } from "@/components/EtatDemo";
import type { Dossier } from "@/lib/types";
import type { CleOnglet } from "./onglets";

interface Props {
  dossier: Dossier;
  allerA: (onglet: CleOnglet) => void;
}

export default function ActionPrincipale({ dossier, allerA }: Props) {
  const { confirmerDepot } = useDemo();
  const etape = dossier.etape;

  if (etape === "soumission en préparation") {
    return (
      <button className="bouton plein" onClick={() => allerA("approbation")}>
        Soumettre à la direction
      </button>
    );
  }
  if (etape === "en attente d'approbation") {
    return (
      <button className="bouton plein" onClick={() => allerA("approbation")}>
        Décider de la soumission
      </button>
    );
  }
  if (etape === "transmis à la production") {
    const aBalancer = dossier.priseDeMesure !== null && dossier.versionVente === null;
    if (aBalancer) {
      return (
        <button className="bouton plein" onClick={() => allerA("mesures")}>
          Balancer le plan
        </button>
      );
    }
    return (
      <button className="bouton plein" onClick={() => allerA("conformite")}>
        Contrôler et envoyer les plans
      </button>
    );
  }
  if (etape === "en attente d'approbation du dessin") {
    return (
      <Link href={"/suivi/" + dossier.codeSuivi} className="bouton plein">
        Ouvrir la vue du client
      </Link>
    );
  }
  if (etape === "en attente du dépôt") {
    function confirmer() {
      if (window.confirm("Confirmer la réception du dépôt de 50 % ? Le dossier passera à « prêt à produire ».")) {
        confirmerDepot(dossier.id);
      }
    }
    return (
      <button className="bouton plein" onClick={confirmer}>
        Confirmer le dépôt reçu
      </button>
    );
  }
  if (etape === "clos") {
    return (
      <button className="bouton plein" onClick={() => allerA("cloture")}>
        Voir l'estimé contre réel
      </button>
    );
  }
  return (
    <Link href={"/production/" + dossier.id} className="bouton plein">
      Ouvrir le dossier de production
    </Link>
  );
}
