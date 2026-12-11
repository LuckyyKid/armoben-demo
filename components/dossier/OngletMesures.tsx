"use client";

// Onglet « Prise de mesure » : les mesures prises chez le client, mur par mur, au 1/16 de pouce,
// le balancement du plan (une révision unique remplace la précédente), puis la version de vente
// et la version balancée côte à côte. La mise en production ne voit que la révision courante.

import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import { dateLisible } from "@/lib/format";
import { ecartEnPouces, enPouces, fraction, lireMesure } from "@/lib/mesures";
import type { Dossier, Piece } from "@/lib/types";

// Les pièces dont une dimension a changé au balancement, avec l'écart de largeur.
function piecesModifiees(vente: Piece[], balancees: Piece[]): { vente: Piece; balancee: Piece }[] {
  const resultat: { vente: Piece; balancee: Piece }[] = [];
  for (const pieceVente of vente) {
    const pieceBalancee = balancees.find((p) => p.code === pieceVente.code);
    if (!pieceBalancee) {
      continue;
    }
    const change = pieceVente.largeur !== pieceBalancee.largeur || pieceVente.hauteur !== pieceBalancee.hauteur;
    if (change) {
      resultat.push({ vente: pieceVente, balancee: pieceBalancee });
    }
  }
  return resultat;
}

function ComparaisonVersions({ dossier }: { dossier: Dossier }) {
  if (!dossier.versionVente) {
    return null;
  }
  const vente = dossier.versionVente[0].pieces;
  const balancees = dossier.modeles[0].pieces;
  const modifiees = piecesModifiees(vente, balancees);

  return (
    <section className="bloc verre">
      <h2>Version de vente et version balancée</h2>
      <p className="aide">
        {modifiees.length} pièces ajustées. La mise en production voit seulement la révision {dossier.revisionPlan} ; la version de vente reste ici pour comparaison.
      </p>
      <div className="tableau-conteneur">
        <table className="tableau">
          <thead>
            <tr>
              <th>Pièce</th>
              <th className="nombre">Version de vente (A)</th>
              <th className="nombre">Version balancée ({dossier.revisionPlan})</th>
              <th className="nombre">Écart</th>
            </tr>
          </thead>
          <tbody>
            {modifiees.map(({ vente: avant, balancee: apres }) => (
              <tr key={avant.code}>
                <td>
                  <span className="code">{avant.code}</span> {avant.description}
                  <small className="sous">Mur {avant.mur}, largeur</small>
                </td>
                <td className="nombre mesure">{enPouces(avant.largeur)}</td>
                <td className="nombre mesure">{enPouces(apres.largeur)}</td>
                <td className="nombre mesure">{ecartEnPouces(apres.largeur - avant.largeur)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function OngletMesures({ dossier }: { dossier: Dossier }) {
  const { balancerLePlan } = useDemo();
  const prise = dossier.priseDeMesure;

  // Le texte tapé dans chaque champ de mesure, mur par mur.
  const textesDeDepart: Record<string, string> = {};
  if (prise) {
    for (const mur of prise.murs) {
      textesDeDepart[mur.id] = mur.mesure === null ? "" : fraction(mur.mesure);
    }
  }
  const [textes, setTextes] = useState(textesDeDepart);
  const [problemes, setProblemes] = useState<string[]>([]);

  if (!prise) {
    return <section className="bloc verre vide">Aucune prise de mesure pour ce dossier.</section>;
  }

  // Lit tous les champs ; un champ illisible bloque le balancement.
  const mesures: Record<string, number> = {};
  const illisibles: string[] = [];
  for (const mur of prise.murs) {
    const valeur = lireMesure(textes[mur.id] ?? "");
    if (valeur === null) {
      illisibles.push(mur.id);
    } else {
      mesures[mur.id] = valeur;
    }
  }

  function balancer() {
    if (illisibles.length > 0) {
      return;
    }
    setProblemes(balancerLePlan(dossier.id, mesures));
  }

  const peutBalancer = dossier.etape === "transmis à la production";

  return (
    <>
      <section className="bloc verre">
        <h2>Mesures prises chez le client</h2>
        <p className="aide">
          Prise de mesure du {dateLisible(prise.date)} par {prise.par}. Mesures au 1/16 de pouce, par exemple « 144 1/16 ».
        </p>
        <div className="tableau-conteneur">
          <table className="tableau mesures-murs">
            <thead>
              <tr>
                <th>Mur</th>
                <th className="nombre">Plan de vente</th>
                <th>Mesure prise</th>
                <th className="nombre">Écart</th>
              </tr>
            </thead>
            <tbody>
              {prise.murs.map((mur) => {
                const mesure = mesures[mur.id];
                const lisible = mesure !== undefined;
                return (
                  <tr key={mur.id}>
                    <td>
                      <strong>Mur {mur.id}</strong>
                      <small className="sous">{mur.libelle}</small>
                    </td>
                    <td className="nombre mesure">{enPouces(mur.plan)}</td>
                    <td>
                      <input
                        className={"saisie mesure" + (lisible ? "" : " invalide")}
                        value={textes[mur.id] ?? ""}
                        onChange={(e) => setTextes({ ...textes, [mur.id]: e.target.value })}
                        aria-label={"Mesure du mur " + mur.id + " en pouces"}
                        disabled={!peutBalancer}
                      />
                      {!lisible && <small className="erreur">Mesure au 1/16 attendue, ex. 97 5/8</small>}
                    </td>
                    <td className={"nombre mesure" + (lisible && mesure !== mur.plan ? " attention" : "")}>{lisible ? ecartEnPouces(mesure - mur.plan) : "Aucune"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {problemes.map((probleme) => (
          <p key={probleme} className="erreur">
            {probleme}
          </p>
        ))}
        <div className="pied-bloc">
          <button className="bouton contour" onClick={balancer} disabled={!peutBalancer || illisibles.length > 0}>
            {dossier.versionVente ? "Balancer de nouveau" : "Balancer avec ces mesures"}
          </button>
          <span className="discret petit-texte">
            Révision courante : {dossier.revisionPlan}. Les fileurs de chaque mur absorbent l&apos;écart.
          </span>
        </div>
      </section>
      <ComparaisonVersions dossier={dossier} />
    </>
  );
}
