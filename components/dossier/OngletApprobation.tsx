"use client";

// Onglet « Approbation » : l'estimateur soumet la soumission, la direction du département l'approuve
// (et la transmet en un geste) ou la retourne avec une raison. L'historique des approbations reste au dossier.

import { useState } from "react";
import { useDemo } from "@/components/EtatDemo";
import { Etat, type Ton } from "@/components/interface/Etat";
import Ligne from "@/components/interface/Ligne";
import { estimerDossier } from "@/lib/estimation";
import { argent, dateHeureLisible, decimal, premiereMajuscule } from "@/lib/format";
import type { Approbation, Dossier } from "@/lib/types";

const TON_DECISION: Record<Approbation["decision"], Ton> = {
  soumise: "neutre",
  approuvée: "sain",
  retournée: "surveiller",
};

function HistoriqueApprobations({ dossier }: { dossier: Dossier }) {
  return (
    <section className="bloc verre">
      <h2>Historique des approbations</h2>
      {dossier.approbations.length === 0 && <p className="discret">Aucune ronde d&apos;approbation pour l&apos;instant.</p>}
      {dossier.approbations.length > 0 && (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Décision</th>
                <th>Date</th>
                <th>Par</th>
                <th className="nombre">Montant</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {dossier.approbations.map((approbation) => (
                <tr key={approbation.date + approbation.decision}>
                  <td>
                    <Etat ton={TON_DECISION[approbation.decision]}>{premiereMajuscule(approbation.decision)}</Etat>
                  </td>
                  <td>{dateHeureLisible(approbation.date)}</td>
                  <td>{approbation.par}</td>
                  <td className="nombre">{argent(approbation.montant)}</td>
                  <td>{approbation.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

// Ce que la direction regarde avant de décider : total, heures d'usine et matériaux, tous calculés.
function ResumePourLaDirection({ dossier }: { dossier: Dossier }) {
  const estimation = estimerDossier(dossier);
  const heuresUsine = estimation.heures.machine + estimation.heures.assemblage + estimation.heures.finition;
  return (
    <>
      <Ligne libelle="Total avant taxes" detail={"Dépôt de 50 % : " + argent(estimation.depot) + " taxes comprises"}>
        <strong>{argent(estimation.totalAvantTaxes)}</strong>
      </Ligne>
      <Ligne libelle="Heures d'usine" detail={"Machine " + decimal(estimation.heures.machine) + " h, assemblage " + decimal(estimation.heures.assemblage) + " h, finition " + decimal(estimation.heures.finition) + " h"}>
        {decimal(heuresUsine)} h
      </Ligne>
      <Ligne libelle="Installation">{decimal(estimation.heures.installation)} h</Ligne>
      <Ligne libelle="Matériaux">{argent(estimation.materiaux)}</Ligne>
    </>
  );
}

export default function OngletApprobation({ dossier }: { dossier: Dossier }) {
  const { soumettreALaDirection, approuverEtTransmettre, retournerALEstimateur } = useDemo();
  const [note, setNote] = useState("");
  const [erreur, setErreur] = useState("");

  function retourner() {
    if (note.trim() === "") {
      setErreur("Écrivez la raison du retour : l'estimateur la verra dans l'historique.");
      return;
    }
    retournerALEstimateur(dossier.id, note.trim());
    setNote("");
    setErreur("");
  }

  let panneau = null;
  if (dossier.etape === "soumission en préparation") {
    panneau = (
      <section className="bloc verre">
        <h2>Soumettre à la direction</h2>
        <p className="aide">La soumission sera figée jusqu&apos;à la décision de la direction du département.</p>
        <ResumePourLaDirection dossier={dossier} />
        <label className="champ">
          Note pour la direction
          <textarea className="saisie" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex. : prix établi depuis les plans et l'addenda 1" />
        </label>
        <button
          className="bouton contour"
          onClick={() => {
            soumettreALaDirection(dossier.id, note.trim() === "" ? "Soumission prête pour approbation." : note.trim());
            setNote("");
          }}
        >
          Soumettre la soumission
        </button>
      </section>
    );
  } else if (dossier.etape === "en attente d'approbation") {
    panneau = (
      <section className="bloc verre alerte-douce">
        <h2>Décision de la direction</h2>
        <p className="aide">Approuver transmet le dossier en un seul geste à la mise en production et aux achats, avec la liste de pièces calculée.</p>
        <ResumePourLaDirection dossier={dossier} />
        <label className="champ">
          Note
          <textarea className="saisie" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Obligatoire pour un retour à l'estimateur" />
        </label>
        {erreur !== "" && <p className="erreur">{erreur}</p>}
        <div className="boutons">
          <button
            className="bouton contour"
            onClick={() => {
              approuverEtTransmettre(dossier.id, note.trim());
              setNote("");
            }}
          >
            Approuver et transmettre
          </button>
          <button className="bouton verre-bouton" onClick={retourner}>
            Retourner à l&apos;estimateur
          </button>
        </div>
      </section>
    );
  } else {
    const approbation = [...dossier.approbations].reverse().find((a) => a.decision === "approuvée");
    panneau = (
      <section className="bloc verre">
        <h2>Soumission approuvée</h2>
        {approbation ? (
          <p>
            Approuvée le {dateHeureLisible(approbation.date)} par {approbation.par}, pour {argent(approbation.montant)} avant taxes.
          </p>
        ) : (
          <p className="discret">Approuvée avant l&apos;ouverture de ce dossier dans la démo.</p>
        )}
      </section>
    );
  }

  return (
    <div className="deux-colonnes approbation">
      {panneau}
      <HistoriqueApprobations dossier={dossier} />
    </div>
  );
}
