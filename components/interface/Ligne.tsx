// Une ligne « libellé, valeur » dans un bloc : le libellé à gauche (avec un détail en petit), la valeur à droite.

import type { ReactNode } from "react";

interface Props {
  libelle: ReactNode;
  detail?: ReactNode;
  children?: ReactNode; // la valeur, à droite
}

export default function Ligne({ libelle, detail, children }: Props) {
  return (
    <div className="rang">
      <div className="quoi">
        {libelle}
        {detail && <small>{detail}</small>}
      </div>
      {children !== undefined && <div className="valeur">{children}</div>}
    </div>
  );
}
