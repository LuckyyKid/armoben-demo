"use client";

// Onglet « Conformité » : le plan remis au client comparé au contrat et à l'estimation.
// Chaque écart se résout (le plan est corrigé) ou s'assume (avec une note) avant l'envoi des plans au client.

import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import EchantillonFini from "@/components/interface/EchantillonFini";
import { Etat } from "@/components/interface/Etat";
import { ecartsAvecDecisions, ecartsOuverts, type EcartAvecDecision } from "@/lib/conformite";
import { argent, dateHeureLisible, dateLisible, premiereMajuscule } from "@/lib/format";
import type { Dossier } from "@/lib/types";

// « Aucun écart ouvert », « 1 écart à régler » ou « 3 écarts à régler »
function titreEcarts(ouverts: number): string {
  if (ouverts === 0) {
    return "Aucun écart ouvert";
  }
  if (ouverts === 1) {
    return "1 écart à régler";
  }
  return ouverts + " écarts à régler";
}

function EcartOuvert({ dossier, ecart }: { dossier: Dossier; ecart: EcartAvecDecision }) {
  const { deciderEcart } = useDemo();
  const [note, setNote] = useState("");
  const [erreur, setErreur] = useState("");
  // Pour un écart de fini, les deux finis s'affichent avec leur échantillon : la différence se voit d'un coup.
  const estUnFini = ecart.type === "fini différent du contrat";

  function assumer() {
    if (note.trim() === "") {
      setErreur("Écrivez pourquoi l'écart est assumé : la note reste au dossier.");
      return;
    }
    deciderEcart(dossier.id, ecart.id, "assumé", note.trim());
  }

  return (
    <article className="ecart">
      <div className="ecart-tete">
        <Etat ton="probleme">{premiereMajuscule(ecart.type)}</Etat>
        {ecart.code && <span className="code">{ecart.code}</span>}
      </div>
      <p>{ecart.description}</p>
      <div className="ecart-comparaison">
        <div>
          <span className="repere">Plan remis au client</span>
          <strong>{estUnFini ? <EchantillonFini fini={ecart.plan} /> : ecart.plan}</strong>
        </div>
        <div>
          <span className="repere">{ecart.source === "contrat" ? "Contrat" : "Estimation"}</span>
          <strong>{estUnFini ? <EchantillonFini fini={ecart.reference} /> : ecart.reference}</strong>
        </div>
      </div>
      <div className="ecart-actions">
        <button className="bouton contour petit" onClick={() => deciderEcart(dossier.id, ecart.id, "résolu", "Plan corrigé pour suivre le " + ecart.source + ".")}>
          Corriger le plan
        </button>
        <input className="saisie petite" placeholder="Ou : pourquoi l'écart est assumé" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="bouton verre-bouton petit" onClick={assumer}>
          Assumer l&apos;écart
        </button>
      </div>
      {erreur !== "" && <p className="erreur">{erreur}</p>}
    </article>
  );
}

// Les décisions déjà prises, y compris celles dont l'écart a disparu parce que le plan a été corrigé.
function DecisionsPrises({ dossier }: { dossier: Dossier }) {
  const cles = Object.keys(dossier.decisionsConformite);
  if (cles.length === 0) {
    return null;
  }
  return (
    <section className="bloc verre">
      <h3>Écarts traités</h3>
      {cles.map((cle) => {
        const decision = dossier.decisionsConformite[cle];
        return (
          <div key={cle} className="rang">
            <Etat ton={decision.decision === "résolu" ? "sain" : "surveiller"}>{decision.decision === "résolu" ? "Résolu" : "Assumé"}</Etat>
            <div className="quoi">
              {decision.note}
              <small>
                {decision.par}, {dateHeureLisible(decision.date)}
              </small>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default function OngletConformite({ dossier }: { dossier: Dossier }) {
  const { envoyerPlansAuClient } = useDemo();
  const contrat = dossier.contrat;
  const plan = dossier.planClient;
  if (!contrat) {
    return <section className="bloc verre vide">Le contrôle de conformité commence quand la soumission est approuvée et le contrat figé.</section>;
  }

  const ecarts = ecartsAvecDecisions(dossier).filter((e) => !e.decision);
  const ouverts = ecartsOuverts(dossier);
  const peutEnvoyer = dossier.etape === "transmis à la production" && ouverts === 0;
  const dejaEnvoye = dossier.etape !== "transmis à la production";

  let raison = "";
  if (ouverts > 0) {
    raison = ouverts === 1 ? "1 écart doit être résolu ou assumé avant l'envoi." : ouverts + " écarts doivent être résolus ou assumés avant l'envoi.";
  } else if (dejaEnvoye) {
    raison = "Plans déjà envoyés au client.";
  }

  return (
    <>
      <div className="trois-sources">
        <div className="verre">
          <span className="repere">Plan remis au client</span>
          <strong>{plan ? "Révision " + plan.revision : "Pas encore produit"}</strong>
          <small>{plan ? "Sorti du logiciel de plans le " + dateLisible(plan.remisLe) : "Produit depuis la révision " + dossier.revisionPlan + " à l'envoi"}</small>
        </div>
        <div className="verre">
          <span className="repere">Contrat</span>
          <strong>{argent(contrat.total)} avant taxes</strong>
          <small>Signé le {dateLisible(contrat.signeLe)}</small>
        </div>
        <div className="verre">
          <span className="repere">Estimation</span>
          <strong>Liste de pièces, révision {dossier.revisionPlan}</strong>
          <small>La soumission approuvée</small>
        </div>
      </div>

      <section className={"bloc verre" + (ouverts > 0 ? " alerte" : "")}>
        <h2>{titreEcarts(ouverts)}</h2>
        <p className="aide">
          {ouverts === 0
            ? "Le plan remis au client suit le contrat et l'estimation."
            : "Les plans ne partent pas chez le client tant qu'un écart n'est pas résolu ou assumé."}
        </p>
        {ecarts.map((ecart) => (
          <EcartOuvert key={ecart.id} dossier={dossier} ecart={ecart} />
        ))}
        <div className="pied-bloc">
          <button className="bouton contour" onClick={() => envoyerPlansAuClient(dossier.id)} disabled={!peutEnvoyer}>
            Envoyer les plans au client
          </button>
          {raison !== "" && <span className="discret petit-texte">{raison}</span>}
        </div>
      </section>

      <DecisionsPrises dossier={dossier} />
    </>
  );
}
