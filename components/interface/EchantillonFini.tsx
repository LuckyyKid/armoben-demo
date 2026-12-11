// Échantillon d'un fini : un petit carré de sa couleur, à côté de son nom.
// Sert à reconnaître un fini d'un coup d'œil, et surtout à voir un fini différent du contrat.
// Les couleurs sont approximatives (réglage `couleur` de FINIS dans lib/reglages.ts).

import type { CSSProperties } from "react";
import { trouverFini } from "@/lib/pieces";

interface Props {
  fini: string | null;
  avecNom?: boolean; // vrai : le nom du fini suit l'échantillon
}

export default function EchantillonFini({ fini, avecNom = true }: Props) {
  const reglage = trouverFini(fini);
  if (!reglage) {
    return <span>{avecNom ? "Aucune" : null}</span>;
  }
  const style = { "--fini": reglage.couleur } as CSSProperties;
  return (
    <span className="fini">
      <span className="echantillon-fini" style={style} role="img" aria-label={"Échantillon " + reglage.nom} />
      {avecNom && <span>{reglage.nom}</span>}
    </span>
  );
}
