// Gabarit commun à toutes les pages : polices, fond, mention de prototype, menu latéral et pied de page.
// Les feuilles de style sont importées ici, une par rôle.

import type { Metadata } from "next";
import { IBM_Plex_Mono, Open_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { FournisseurDemo } from "@/components/EtatDemo";
import Fond from "@/components/structure/Fond";
import MentionPrototype from "@/components/structure/MentionPrototype";
import MenuLateral from "@/components/structure/MenuLateral";
import PiedDePage from "@/components/structure/PiedDePage";
import "./globals.css";
import "./styles/structure.css";
import "./styles/pieces.css";
import "./styles/dossier.css";
import "./styles/soumission.css";
import "./styles/demandes.css";

// Open Sans : la police du site armoben.com, pour le texte et les titres (graisse légère).
// IBM Plex Mono : les codes et les mesures au 1/16 de pouce, alignés comme sur un plan.
const policeTexte = Open_Sans({ subsets: ["latin"], weight: ["300", "400", "600"], variable: "--police-texte", display: "swap" });
const policeMesure = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--police-mesure", display: "swap" });

export const metadata: Metadata = {
  title: "Soumissions et transmission | Démo Cuisines ArmoBen",
  description: "Prototype indépendant d'un logiciel de soumission et de transmission pour l'ébénisterie sur mesure. Données fictives.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const polices = policeTexte.variable + " " + policeMesure.variable;
  return (
    <html lang="fr-CA" className={polices}>
      <body>
        <Fond />
        <MentionPrototype />
        <FournisseurDemo>
          <div className="coquille">
            <MenuLateral />
            <div className="contenu">
              <main>{children}</main>
              <PiedDePage />
            </div>
          </div>
        </FournisseurDemo>
      </body>
    </html>
  );
}
