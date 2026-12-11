// En-tête d'une page, comme dans Phineas : un repère discret, le titre, une phrase de résumé,
// et la seule action pleine de la page à droite.

import type { ReactNode } from "react";

interface Props {
  repere?: string; // ex. « Bureau », « Usine »
  titre: string;
  children?: ReactNode; // la phrase de résumé
  action?: ReactNode;
}

export default function TitrePage({ repere, titre, children, action }: Props) {
  return (
    <div className="titre-page">
      <div>
        {repere && <span className="repere">{repere}</span>}
        <h1>{titre}</h1>
        {children && <p>{children}</p>}
      </div>
      {action && <div className="actions">{action}</div>}
    </div>
  );
}
