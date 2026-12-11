// La soumission, présentée comme le document papier remis au client : en-tête avec le logo officiel,
// une section par modèle avec ses lignes de prix (toutes produites par la liste de pièces),
// la livraison, les exclusions, les taxes et le dépôt de 50 % avant fabrication.

import { estimerDossier } from "@/lib/estimation";
import { argent, dateLisible } from "@/lib/format";
import { DATE_DE_LA_DEMO } from "@/lib/reglages";
import type { Dossier } from "@/lib/types";

export default function DocumentSoumission({ dossier }: { dossier: Dossier }) {
  const estimation = estimerDossier(dossier);
  // La date de la soumission : celle de la dernière émission à la direction, sinon aujourd'hui.
  const derniereSoumission = [...dossier.approbations].reverse().find((a) => a.decision === "soumise");
  const date = derniereSoumission ? derniereSoumission.date : DATE_DE_LA_DEMO;

  return (
    <article className="document" aria-label={"Soumission " + dossier.numero}>
      <header className="document-tete">
        <img src="/logo-armoben.png" alt="Cuisines ArmoBen" className="document-logo" />
        <div className="document-titre">
          <h2>Soumission</h2>
          <span className="code">{dossier.numero}</span>
          <span>{dateLisible(date)}</span>
        </div>
      </header>

      <div className="document-parties">
        <div>
          <span className="document-etiquette">Préparée pour</span>
          <strong>{dossier.client.entreprise}</strong>
          <span>
            {dossier.client.nom}, {dossier.client.role}
          </span>
        </div>
        <div>
          <span className="document-etiquette">Projet</span>
          <strong>{dossier.titre}</strong>
          <span>{dossier.adresseChantier}</span>
        </div>
      </div>

      {estimation.modeles.map((modele, index) => (
        <section key={modele.modeleId} className="document-section">
          <h3>
            {index + 1}. {modele.nom}, {modele.unites} {modele.unites === 1 ? "unité" : "unités"}
          </h3>
          <table className="document-tableau">
            <thead>
              <tr>
                <th>Poste</th>
                <th className="nombre">Par unité</th>
                <th className="nombre">Total</th>
              </tr>
            </thead>
            <tbody>
              {modele.lignes.map((ligne) => (
                <tr key={ligne.libelle}>
                  <td>
                    {ligne.libelle}
                    <small>{ligne.detail}</small>
                  </td>
                  <td className="nombre">{argent(ligne.montantUnite)}</td>
                  <td className="nombre">{argent(ligne.montant)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Sous-total {modele.nom.toLowerCase()}</td>
                <td className="nombre">{argent(modele.parUnite)}</td>
                <td className="nombre">{argent(modele.total)}</td>
              </tr>
            </tfoot>
          </table>
        </section>
      ))}

      <section className="document-section">
        <h3>{estimation.modeles.length + 1}. Livraison</h3>
        <table className="document-tableau">
          <tbody>
            <tr>
              <td>
                {estimation.livraison.libelle}
                <small>{estimation.livraison.detail}</small>
              </td>
              <td className="nombre">{argent(estimation.livraison.montant)}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="document-section">
        <h3>Exclusions</h3>
        <ul className="document-exclusions">
          {dossier.exclusions.map((exclusion) => (
            <li key={exclusion}>{exclusion}</li>
          ))}
        </ul>
      </section>

      <div className="document-totaux">
        <div>
          <span>Total avant taxes</span>
          <span>{argent(estimation.totalAvantTaxes)}</span>
        </div>
        <div>
          <span>TPS et TVQ</span>
          <span>{argent(estimation.taxes)}</span>
        </div>
        <div className="document-total">
          <span>Total</span>
          <span>{argent(estimation.total)}</span>
        </div>
        <div>
          <span>Dépôt de 50 % avant fabrication</span>
          <span>{argent(estimation.depot)}</span>
        </div>
      </div>

      <footer className="document-pied">Document fictif, produit par un prototype indépendant créé par TDIA. Prix et quantités inventés.</footer>
    </article>
  );
}
