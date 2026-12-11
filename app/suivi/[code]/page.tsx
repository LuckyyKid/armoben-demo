"use client";

// Client : son dossier, ouvert avec le code de suivi, sans compte. Il voit l'étape en mots simples,
// approuve ses plans dans le dossier quand ils lui sont envoyés, et voit le dépôt de 50 % à faire.

import Link from "next/link";
import { useParams } from "next/navigation";
import EnteteDossier from "@/components/dossier/EnteteDossier";
import { useDemo } from "@/components/EtatDemo";
import EchantillonFini from "@/components/interface/EchantillonFini";
import Introuvable from "@/components/interface/Introuvable";
import Ligne from "@/components/interface/Ligne";
import ListePieces from "@/components/pieces/ListePieces";
import { finiDuModele } from "@/lib/donnees";
import { estimerDossier } from "@/lib/estimation";
import { argent, dateLisible } from "@/lib/format";
import type { Dossier, Etape } from "@/lib/types";

// Ce que l'étape veut dire pour le client, en une phrase.
const PHRASE_CLIENT: Record<Etape, string> = {
  "soumission en préparation": "Votre soumission est en préparation à partir de vos plans et devis.",
  "en attente d'approbation": "Votre soumission est en révision finale par notre direction.",
  "transmis à la production": "Votre projet est en préparation à l'usine : nous contrôlons vos plans avant de vous les envoyer.",
  "en attente d'approbation du dessin": "Vos plans sont prêts : relisez-les et approuvez-les ci-dessous.",
  "en attente du dépôt": "Plans approuvés. Le dépôt de 50 % lance la fabrication.",
  "prêt à produire": "Dépôt reçu, merci. Votre projet entre en fabrication.",
  "en fabrication": "Votre projet est en fabrication à notre usine de Saint-Hubert.",
  installation: "Fabrication terminée : l'installation est planifiée.",
  clos: "Projet installé et clos. Merci de votre confiance.",
};

function PlansAApprouver({ dossier }: { dossier: Dossier }) {
  const { approuverDessin } = useDemo();
  const plan = dossier.planClient;

  function approuver() {
    if (window.confirm("Approuver vos plans, révision " + dossier.revisionPlan + " ? Ils serviront à la fabrication.")) {
      approuverDessin(dossier.id);
    }
  }

  return (
    <section className="bloc verre alerte-douce">
      <h2>Vos plans à approuver, révision {dossier.revisionPlan}</h2>
      <p className="aide">
        {plan ? "Plans remis le " + dateLisible(plan.remisLe) + ". " : ""}Contrôlés contre votre contrat avant l&apos;envoi : aucun écart ouvert.
      </p>
      {dossier.modeles.map((modele) => (
        <div key={modele.id} className="groupe-modele">
          <h3>
            {modele.nom}, {modele.unites} {modele.unites === 1 ? "unité" : "unités"}
          </h3>
          <p className="fini-modele">
            <EchantillonFini fini={finiDuModele(modele)} />
          </p>
          <ListePieces modele={modele} compacte={true} />
        </div>
      ))}
      <div className="pied-bloc">
        <button className="bouton plein" onClick={approuver}>
          Approuver mes plans
        </button>
        <span className="discret petit-texte">Une question ? Écrivez à votre chargé de projet avant d&apos;approuver.</span>
      </div>
    </section>
  );
}

export default function PageSuiviClient() {
  const params = useParams<{ code: string }>();
  const { dossiers } = useDemo();
  const code = decodeURIComponent(params.code).toUpperCase();
  const dossier = dossiers.find((d) => d.codeSuivi === code);

  if (!dossier) {
    return <Introuvable message={"Aucun dossier ne correspond au code " + code + "."} retour="/suivi" texteRetour="Essayer un autre code" />;
  }

  const estimation = estimerDossier(dossier);
  const contrat = dossier.contrat;

  return (
    <>
      <p className="contexte-suivi">
        Vue du client, sans compte : ce que {dossier.client.nom} voit avec le code <span className="code">{dossier.codeSuivi}</span>.{" "}
        <Link href="/suivi" className="lien">
          Changer de code
        </Link>
      </p>
      <EnteteDossier dossier={dossier} vueClient={true} />
      <p className="phrase-client">{PHRASE_CLIENT[dossier.etape]}</p>

      {dossier.etape === "en attente d'approbation du dessin" && <PlansAApprouver dossier={dossier} />}

      <div className="deux-colonnes">
        <section className="bloc verre">
          <h2>Votre contrat</h2>
          {contrat ? (
            <>
              <Ligne libelle="Signé le">{dateLisible(contrat.signeLe)}</Ligne>
              <Ligne libelle="Total avant taxes">{argent(contrat.total)}</Ligne>
              <Ligne libelle="Total, taxes comprises">{argent(estimation.total)}</Ligne>
              <Ligne libelle="Dépôt de 50 % avant fabrication" detail={dossier.depot ? "Reçu le " + dateLisible(dossier.depot.recuLe) + ", merci." : "À verser après l'approbation des plans."}>
                <strong>{argent(estimation.depot)}</strong>
              </Ligne>
            </>
          ) : (
            <p className="discret">Le contrat sera prêt quand la soumission aura été approuvée par notre direction.</p>
          )}
        </section>

        <section className="bloc verre">
          <h2>Vos documents</h2>
          {dossier.documents.map((document) => (
            <Ligne key={document.nom} libelle={document.nom} detail={"Reçu le " + dateLisible(document.recuLe) + ", " + document.taille} />
          ))}
          <Ligne libelle="Livraison visée">{dateLisible(dossier.livraisonVisee)}</Ligne>
        </section>
      </div>
    </>
  );
}
