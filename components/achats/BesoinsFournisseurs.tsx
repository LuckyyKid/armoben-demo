// Besoins d'approvisionnement regroupés par fournisseur : portes externes et quincaillerie,
// calculés par lib/approvisionnement.ts depuis la liste de pièces courante. Utilisé par l'onglet
// Transmission du dossier et par l'écran Achats.

import EchantillonFini from "@/components/interface/EchantillonFini";
import { totalArticles, type BesoinFournisseur } from "@/lib/approvisionnement";
import { argent } from "@/lib/format";

export default function BesoinsFournisseurs({ besoins }: { besoins: BesoinFournisseur[] }) {
  if (besoins.length === 0) {
    return <p className="discret">Aucun besoin : toutes les façades sont faites à l'usine et aucune quincaillerie n'est requise.</p>;
  }
  return (
    <div className="fournisseurs">
      {besoins.map((besoin) => {
        let total = 0;
        for (const ligne of besoin.lignes) {
          total = total + (ligne.montant ?? 0);
        }
        return (
          <section key={besoin.categorie + besoin.fournisseur} className="fournisseur">
            <div className="fournisseur-tete">
              <div>
                <span className="repere">{besoin.categorie}</span>
                <h3>{besoin.fournisseur}</h3>
              </div>
              <span className="discret petit-texte">
                {totalArticles(besoin)} articles{besoin.categorie === "Quincaillerie" ? ", " + argent(total) : ", prix sur commande"}
              </span>
            </div>
            <div className="tableau-conteneur">
              <table className="tableau">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Détail</th>
                    <th className="nombre">Quantité</th>
                  </tr>
                </thead>
                <tbody>
                  {besoin.lignes.map((ligne) => (
                    <tr key={ligne.article + ligne.detail}>
                      <td>
                        {ligne.fini ? (
                          <span className="fini">
                            <EchantillonFini fini={ligne.fini} avecNom={false} />
                            {ligne.article}
                          </span>
                        ) : (
                          ligne.article
                        )}
                      </td>
                      <td className={besoin.categorie === "Portes externes" ? "mesure" : ""}>{ligne.detail}</td>
                      <td className="nombre">{ligne.quantite}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
