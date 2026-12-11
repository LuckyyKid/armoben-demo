// Bloc affiché quand l'adresse vise un dossier qui n'existe pas dans la démo.

import Link from "next/link";

interface Props {
  message: string;
  retour: string;
  texteRetour: string;
}

export default function Introuvable({ message, retour, texteRetour }: Props) {
  return (
    <section className="bloc verre vide introuvable">
      {message}{" "}
      <Link href={retour} className="lien">
        {texteRetour}
      </Link>
    </section>
  );
}
