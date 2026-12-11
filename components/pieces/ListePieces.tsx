// Liste de pièces d'un modèle : vignette, code, description, dimensions au 1/16 de pouce, quantité, matériau,
// fini des façades (avec son échantillon), portes et tiroirs, mode d'installation. Une seule liste sert à la soumission,
// à la mise en production et au client.

import EchantillonFini from "@/components/interface/EchantillonFini";
import { dimensions } from "@/lib/mesures";
import type { Modele } from "@/lib/types";
import VignettePiece from "./VignettePiece";

interface Props {
  modele: Modele;
  compacte?: boolean; // sans matériau ni installation, pour la vue client
}

// « 2 portes, 1 tiroir » ou « aucune façade »
function ouvertures(portes: number, tiroirs: number): string {
  const morceaux: string[] = [];
  if (portes > 0) {
    morceaux.push(portes + (portes === 1 ? " porte" : " portes"));
  }
  if (tiroirs > 0) {
    morceaux.push(tiroirs + (tiroirs === 1 ? " tiroir" : " tiroirs"));
  }
  if (morceaux.length === 0) {
    return "aucune façade";
  }
  return morceaux.join(", ");
}

export default function ListePieces({ modele, compacte = false }: Props) {
  return (
    <div className="tableau-conteneur">
      <table className="tableau">
        <thead>
          <tr>
            <th>Pièce</th>
            <th>Dimensions (L × H × P)</th>
            <th className="nombre">Qté</th>
            <th>Fini des façades</th>
            {!compacte && <th>Matériau du caisson</th>}
            {!compacte && <th>Installation</th>}
          </tr>
        </thead>
        <tbody>
          {modele.pieces.map((piece) => (
            <tr key={piece.code}>
              <td>
                <div className="piece-identite">
                  <VignettePiece piece={piece} />
                  <div>
                    <span className="code">{piece.code}</span> {piece.description}
                    <small className="sous">{ouvertures(piece.portes, piece.tiroirs)}</small>
                  </div>
                </div>
              </td>
              <td className="mesure">{dimensions(piece.largeur, piece.hauteur, piece.profondeur)}</td>
              <td className="nombre">{piece.quantite}</td>
              <td>
                <EchantillonFini fini={piece.fini} />
              </td>
              {!compacte && <td>{piece.materiau}</td>}
              {!compacte && <td>{piece.installation}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
