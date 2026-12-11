"use client";

// Client : porte d'entrée du suivi. Sans compte, l'entrepreneur ou le client ouvre son dossier avec le code
// reçu par courriel. Pour la démo, les codes fictifs sont listés.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import { EtatEtape } from "@/components/interface/Etat";
import Personne from "@/components/interface/Personne";
import TitrePage from "@/components/interface/TitrePage";

export default function PageSuivi() {
  const { dossiers } = useDemo();
  const router = useRouter();
  const [code, setCode] = useState("");
  const codePropre = code.trim().toUpperCase();
  const aApprouver = dossiers.filter((d) => d.etape === "en attente d'approbation du dessin").length;

  function ouvrir() {
    if (codePropre !== "") {
      router.push("/suivi/" + codePropre);
    }
  }

  return (
    <>
      <TitrePage repere="Client, suivi" titre={"Suivi client, " + aApprouver + (aApprouver === 1 ? " dossier attend" : " dossiers attendent") + " l'approbation des plans."}>
        L&apos;entrepreneur ou le client suit son dossier et approuve ses plans, sans créer de compte.
      </TitrePage>

      <div className="deux-colonnes">
        <section className="bloc verre">
          <h2>Ouvrir un dossier</h2>
          <p className="aide">Le code de suivi arrive dans le courriel qui accompagne la soumission.</p>
          <label className="champ">
            Code de suivi
            <input
              className="saisie"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  ouvrir();
                }
              }}
              placeholder="Ex. : VICTORIA-5365"
            />
          </label>
          <button className="bouton plein" onClick={ouvrir} disabled={codePropre === ""}>
            Ouvrir le suivi
          </button>
        </section>

        <section className="bloc verre">
          <h2>Codes de la démo</h2>
          <p className="aide">Raccourcis vers chaque dossier fictif, tel que le client le voit.</p>
          {dossiers.map((dossier) => (
            <Link key={dossier.id} href={"/suivi/" + dossier.codeSuivi} className="rang">
              <Personne nom={dossier.client.nom} />
              <div className="quoi">
                <strong>{dossier.titre}</strong>
                <small>
                  {dossier.client.entreprise}, code <span className="code">{dossier.codeSuivi}</span>
                </small>
              </div>
              <EtatEtape etape={dossier.etape} />
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
