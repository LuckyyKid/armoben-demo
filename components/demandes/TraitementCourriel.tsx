"use client";

// Parcours du traitement automatique d'un courriel, affiché étape par étape :
// courriel lu, client reconnu, projet analysé, documents rattachés, dossier créé (ou addenda rattaché), SMS envoyé.
// Le traitement lui-même est fait d'un coup par traiterCourriel (lib/actions.ts) ;
// l'écran dévoile ensuite les étapes une à une pour qu'on puisse suivre.

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { resumeUnites, typesDocuments } from "@/lib/analyseCourriel";
import type { ResultatTraitement } from "@/lib/actions";
import { estimerDossier } from "@/lib/estimation";
import { argent, dateHeureLisible, dateLisible } from "@/lib/format";
import { BOITE_COURRIEL } from "@/lib/reglages";
import TelephoneSms from "./TelephoneSms";

// RÉGLAGE : délai entre deux étapes affichées, en millisecondes.
const DELAI_ETAPE = 700;

// Met en évidence, dans le texte du courriel, ce que l'analyse a repéré :
// nombres d'unités, finis, dates et numéro de dossier.
const MOTIF_SURLIGNE =
  /(\d+\s+(?:cuisines?|cuisinettes?|vanités?)\b|thermoplastique noyer naturel|thermoplastique chêne fumé|polyester lustré blanc pur|mélamine blanche texturée|laque mate brume|placage de chêne blanc|\d{1,2}\s+(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+\d{4}|AB-\d{2}-\d{4})/gi;

function surligner(texte: string): ReactNode[] {
  const morceaux: ReactNode[] = [];
  let depart = 0;
  for (const resultat of texte.matchAll(MOTIF_SURLIGNE)) {
    const position = resultat.index ?? 0;
    morceaux.push(texte.slice(depart, position));
    morceaux.push(<mark key={position}>{resultat[0]}</mark>);
    depart = position + resultat[0].length;
  }
  morceaux.push(texte.slice(depart));
  return morceaux;
}

interface Etape {
  titre: string;
  detail: string;
}

// Les étapes affichées, écrites à partir du résultat du traitement.
function etapesDuTraitement(resultat: ResultatTraitement): Etape[] {
  const { courriel, analyse, dossier, documents, sms } = resultat;
  const premieres: Etape[] = [
    { titre: "Courriel lu dans la boîte de soumissions", detail: BOITE_COURRIEL },
    { titre: "Client reconnu : " + analyse.client.nom + ", " + analyse.client.role, detail: analyse.client.entreprise },
  ];

  if (resultat.sorte === "addenda rattaché") {
    return [
      ...premieres,
      { titre: "Numéro de dossier repéré : " + dossier.numero, detail: "Un addenda se rattache au dossier existant, sans en créer un nouveau." },
      { titre: documents.length + " document rattaché au dossier " + dossier.numero, detail: documents.map((d) => d.nom).join(", ") },
      { titre: "Résumé envoyé par SMS", detail: sms.a + " (" + sms.numero + ")" },
    ];
  }

  let echeance = "aucune échéance trouvée";
  if (analyse.echeanceSoumission) {
    echeance = "soumission attendue le " + dateLisible(analyse.echeanceSoumission);
  }
  return [
    ...premieres,
    { titre: "Projet analysé : " + resumeUnites(analyse), detail: (analyse.fini ?? "fini à confirmer") + ", " + echeance },
    { titre: courriel.piecesJointes.length + " documents rattachés", detail: typesDocuments(documents) },
    {
      titre: "Dossier " + dossier.numero + " créé, « soumission en préparation »",
      detail: "Liste de pièces tirée des gabarits, estimation préliminaire de " + argent(estimerDossier(dossier).totalAvantTaxes) + " avant taxes",
    },
    { titre: "Résumé envoyé par SMS", detail: sms.a + " (" + sms.numero + ")" },
  ];
}

export default function TraitementCourriel({ resultat }: { resultat: ResultatTraitement }) {
  const etapes = etapesDuTraitement(resultat);
  const [etapesFaites, setEtapesFaites] = useState(0);
  const termine = etapesFaites >= etapes.length;
  const courriel = resultat.courriel;

  // Dévoile une étape de plus à chaque délai, jusqu'à la dernière.
  useEffect(() => {
    if (termine) {
      return;
    }
    const minuterie = window.setTimeout(() => setEtapesFaites(etapesFaites + 1), DELAI_ETAPE);
    return () => window.clearTimeout(minuterie);
  }, [etapesFaites, termine]);

  // Une étape est faite, en cours (la suivante à venir) ou en attente.
  function classeEtape(index: number): string {
    if (index < etapesFaites) {
      return "faite";
    }
    if (index === etapesFaites) {
      return "encours";
    }
    return "";
  }

  return (
    <div className="deux-colonnes traitement">
      <section className="bloc verre">
        <span className="repere">Courriel reçu le {dateHeureLisible(courriel.recuLe)}</span>
        <h2>{courriel.objet}</h2>
        <p className="aide">
          De {courriel.de} ({courriel.adresse})
        </p>
        <div className="courriel">{surligner(courriel.corps)}</div>
        <div className="pastilles">
          {courriel.piecesJointes.map((piece) => (
            <span key={piece.nom} className="pastille">
              {piece.nom}
              <span className="discret">{piece.taille}</span>
            </span>
          ))}
        </div>
      </section>

      <div>
        <section className="bloc verre">
          <h2>Traitement automatique</h2>
          <p className="aide">Personne n&apos;a trié la boîte, ouvert le dossier ni rattaché les plans à la main.</p>
          <ol className="etapes">
            {etapes.map((etape, index) => (
              <li key={etape.titre} className={classeEtape(index)}>
                <span className="puce">{index + 1}</span>
                <div>
                  {etape.titre}
                  <small className="sous">{etape.detail}</small>
                </div>
              </li>
            ))}
          </ol>
          {termine && (
            <Link href={"/dossiers/" + resultat.dossier.id} className="bouton contour petit">
              Ouvrir le dossier {resultat.dossier.numero}
            </Link>
          )}
        </section>

        <section className="bloc verre">
          <h3>SMS reçu par le décideur</h3>
          <TelephoneSms destinataire={resultat.sms.a} texte={termine ? resultat.sms.texte : null} />
        </section>
      </div>
    </div>
  );
}
