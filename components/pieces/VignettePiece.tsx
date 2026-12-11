// Vignette d'une pièce, dessinée depuis ses données : la face du caisson à l'échelle, ses façades de tiroirs
// en haut, ses portes dessous, une poignée par façade, dans la couleur de son fini.
// Elle se reconnaît en un coup d'œil (trois tiroirs, colonne, fileur) et suit les dimensions balancées.

import { pouces } from "@/lib/mesures";
import { facades, trouverFini } from "@/lib/pieces";
import type { Piece } from "@/lib/types";

// RÉGLAGE : couleur d'une pièce sans façade (fileur sans fini, panneau) et du trait.
const COULEUR_SANS_FINI = "#e4e8ea";
const TRAIT = "#23344f";
// Marge autour du dessin, en seizièmes (1 po), pour que le trait ne soit pas coupé.
const MARGE = pouces(1);

export default function VignettePiece({ piece }: { piece: Piece }) {
  const fini = trouverFini(piece.fini);
  const couleur = fini ? fini.couleur : COULEUR_SANS_FINI;

  // Un panneau de finition se voit par la tranche : on dessine sa profondeur.
  const largeur = piece.type === "panneau de finition" ? piece.profondeur : piece.largeur;
  const hauteur = piece.hauteur;
  const trait = Math.max(largeur, hauteur) / 40; // épaisseur du trait proportionnelle à la pièce

  // Les façades, empilées du haut vers le bas : tiroirs d'abord, puis portes côte à côte.
  const rectangles: { x: number; y: number; l: number; h: number }[] = [];
  let curseurY = 1;
  for (const facade of facades(piece)) {
    if (facade.nom === "Façade de tiroir") {
      for (let i = 0; i < facade.quantite; i++) {
        rectangles.push({ x: 1, y: curseurY, l: facade.largeur, h: facade.hauteur });
        curseurY = curseurY + facade.hauteur + 2;
      }
    } else {
      for (let i = 0; i < facade.quantite; i++) {
        rectangles.push({ x: 1 + i * (facade.largeur + 2), y: curseurY, l: facade.largeur, h: facade.hauteur });
      }
    }
  }

  const viewBox = -MARGE + " " + -MARGE + " " + (largeur + 2 * MARGE) + " " + (hauteur + 2 * MARGE);
  return (
    <svg className="vignette-piece" viewBox={viewBox} preserveAspectRatio="xMidYMax meet" role="img" aria-label={"Vignette de " + piece.description}>
      <rect x={0} y={0} width={largeur} height={hauteur} fill={couleur} stroke={TRAIT} strokeWidth={trait} />
      {rectangles.map((r, i) => (
        <g key={i}>
          <rect x={r.x} y={r.y} width={r.l} height={r.h} fill="none" stroke={TRAIT} strokeWidth={trait * 0.6} />
          {/* Poignée : un trait horizontal centré en haut de la façade. */}
          <line x1={r.x + r.l * 0.35} y1={r.y + pouces(1.5)} x2={r.x + r.l * 0.65} y2={r.y + pouces(1.5)} stroke={TRAIT} strokeWidth={trait} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}
