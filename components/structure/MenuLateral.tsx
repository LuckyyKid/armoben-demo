"use client";

// Menu latéral, identique sur toutes les pages : logo officiel, puis les vues regroupées par espace
// (bureau, production, client), comme dans Phineas. Sur téléphone, il devient une barre en haut
// avec un bouton « Menu » qui ouvre la liste.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useDemo } from "@/components/EtatDemo";

interface Entree {
  adresse: string;
  nom: string;
  compteur: number;
}

interface Espace {
  nom: string;
  entrees: Entree[];
}

export default function MenuLateral() {
  const chemin = usePathname();
  const { dossiers, courriels, avis } = useDemo();
  const [ouvert, setOuvert] = useState(false);

  // Fermer le menu du téléphone dès qu'on change de page.
  useEffect(() => {
    setOuvert(false);
  }, [chemin]);

  const aApprouver = dossiers.filter((d) => d.etape === "en attente d'approbation").length;
  const avisProduction = avis.filter((a) => a.pour === "Mise en production").length;

  const espaces: Espace[] = [
    {
      nom: "Bureau",
      entrees: [
        { adresse: "/demandes", nom: "Demandes", compteur: courriels.length },
        { adresse: "/", nom: "Dossiers", compteur: aApprouver },
      ],
    },
    {
      nom: "Usine",
      entrees: [
        { adresse: "/production", nom: "Mise en production", compteur: avisProduction },
        { adresse: "/achats", nom: "Achats", compteur: 0 },
      ],
    },
    {
      nom: "Client",
      entrees: [{ adresse: "/suivi", nom: "Suivi client", compteur: 0 }],
    },
  ];

  // L'entrée Dossiers reste active sur l'accueil et sur la fiche d'un dossier.
  function estActive(adresse: string): boolean {
    if (adresse === "/") {
      return chemin === "/" || chemin.startsWith("/dossiers");
    }
    return chemin.startsWith(adresse);
  }

  return (
    <aside className={"menu verre" + (ouvert ? " ouvert" : "")}>
      <div className="menu-tete">
        <Link href="/" className="logo">
          {/* Logo officiel de l'en-tête du site armoben.com, fichier non modifié */}
          <img src="/logo-armoben.png" alt="Cuisines ArmoBen" className="logo-image" />
        </Link>
        <button className="bouton-menu" onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert}>
          {ouvert ? "Fermer" : "Menu"}
        </button>
      </div>
      <p className="menu-sous-titre">Soumissions et transmission</p>
      <nav aria-label="Vues de la démo">
        {espaces.map((espace) => (
          <div key={espace.nom} className="menu-espace">
            <span className="menu-espace-nom">{espace.nom}</span>
            {espace.entrees.map((entree) => (
              <Link key={entree.adresse} href={entree.adresse} className={"menu-entree" + (estActive(entree.adresse) ? " actif" : "")}>
                {entree.nom}
                {entree.compteur > 0 && <span className="compteur">{entree.compteur}</span>}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
