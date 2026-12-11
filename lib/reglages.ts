// Réglages de la démo : date du jour fictive, taux horaires, prix des matériaux, finis, quincaillerie,
// fournisseurs et destinataires des avis. Toutes les valeurs sont inventées pour la démonstration.
// On les ajuste ici, nulle part ailleurs.

import type { MateriauCaisson, ModeInstallation, TypePiece } from "./types";

// RÉGLAGE : la démo se déroule toujours à cette date, pour que les échéances restent stables.
export const DATE_DE_LA_DEMO = "2026-12-11";

// RÉGLAGE : taux horaires, en dollars.
export const TAUX_MACHINE = 95; // temps machine de découpe numérique
export const TAUX_ASSEMBLAGE = 62;
export const TAUX_FINITION = 70;
export const TAUX_INSTALLATION = 68;

// RÉGLAGE : rendement de la machine de découpe, en pieds carrés de panneau par heure.
export const PIEDS_CARRES_PAR_HEURE_MACHINE = 60;
// RÉGLAGE : temps de manutention machine ajouté par pièce, en heures.
export const HEURES_MACHINE_PAR_PIECE = 0.1;

// RÉGLAGE : prix des panneaux de caisson, en dollars par pied carré.
export const PRIX_CAISSON: Record<MateriauCaisson, number> = {
  "mélamine blanche 5/8 po": 4.1,
  "contreplaqué d'érable 3/4 po": 6.8,
};

// Épaisseur des panneaux de caisson, en seizièmes (5/8 po = 10, 3/4 po = 12), pour la liste de débitage.
export const EPAISSEUR_CAISSON: Record<MateriauCaisson, number> = {
  "mélamine blanche 5/8 po": 10,
  "contreplaqué d'érable 3/4 po": 12,
};

// RÉGLAGE : heures d'assemblage par pièce, selon son type.
export const HEURES_ASSEMBLAGE: Record<TypePiece, number> = {
  "caisson bas": 1.2,
  "caisson haut": 0.9,
  colonne: 2.2,
  vanité: 1.4,
  fileur: 0.2,
  "panneau de finition": 0.3,
};
export const HEURES_PAR_TIROIR = 0.25;

// RÉGLAGE : heures d'installation par pièce, selon son mode d'installation.
export const HEURES_INSTALLATION: Record<ModeInstallation, number> = {
  "sur pattes ajustables": 0.7,
  "fixé au mur sur rail": 0.6,
  encastré: 1,
  suspendu: 0.8,
  "vissé au caisson voisin": 0.2,
};

// RÉGLAGE : finis de façades. « interne » : fabriqué et fini à l'usine ;
// « externe » : portes achetées chez un fournisseur. Fournisseurs fictifs.
export interface Fini {
  nom: string;
  fabrication: "interne" | "externe";
  fournisseur: string | null;
  prixPiedCarre: number;
  heuresFinitionPiedCarre: number; // 0 pour une porte achetée finie
  couleur: string; // couleur de l'échantillon affiché à l'écran, approximative
}

export const FINIS: Fini[] = [
  { nom: "Mélamine blanche texturée", fabrication: "interne", fournisseur: null, prixPiedCarre: 14, heuresFinitionPiedCarre: 0.02, couleur: "#efeee9" },
  { nom: "Thermoplastique Noyer naturel", fabrication: "externe", fournisseur: "Portes Laurentides (fictif)", prixPiedCarre: 38, heuresFinitionPiedCarre: 0, couleur: "#7a5236" },
  { nom: "Thermoplastique Chêne fumé", fabrication: "externe", fournisseur: "Portes Laurentides (fictif)", prixPiedCarre: 38, heuresFinitionPiedCarre: 0, couleur: "#4f4339" },
  { nom: "Polyester lustré Blanc pur", fabrication: "externe", fournisseur: "Façades Vallée-du-Richelieu (fictif)", prixPiedCarre: 52, heuresFinitionPiedCarre: 0, couleur: "#fbfbfa" },
  { nom: "Laque mate Brume", fabrication: "interne", fournisseur: null, prixPiedCarre: 46, heuresFinitionPiedCarre: 0.12, couleur: "#b8c1c4" },
  { nom: "Placage de chêne blanc", fabrication: "interne", fournisseur: null, prixPiedCarre: 58, heuresFinitionPiedCarre: 0.16, couleur: "#cdb08a" },
];

// RÉGLAGE : quincaillerie. Fournisseurs fictifs.
export interface ArticleQuincaillerie {
  nom: string;
  fournisseur: string;
  prix: number; // par unité
}

export const CHARNIERE: ArticleQuincaillerie = { nom: "Charnière à fermeture amortie 110°", fournisseur: "Ferrures Boréal (fictif)", prix: 6.4 };
export const COULISSE: ArticleQuincaillerie = { nom: "Coulisse sous-montée 21 po, paire", fournisseur: "Ferrures Boréal (fictif)", prix: 38 };
export const PATTE: ArticleQuincaillerie = { nom: "Patte ajustable 4 po avec plinthe à clip", fournisseur: "Distribution Montérégie Quincaillerie (fictif)", prix: 2.9 };
export const RAIL: ArticleQuincaillerie = { nom: "Rail de suspension 36 po", fournisseur: "Distribution Montérégie Quincaillerie (fictif)", prix: 7.5 };
export const SUPPORT_TABLETTE: ArticleQuincaillerie = { nom: "Support de tablette 5 mm, sachet de 4", fournisseur: "Distribution Montérégie Quincaillerie (fictif)", prix: 1.2 };

// RÉGLAGE : livraison. Un camion transporte au plus six unités (cuisines ou vanités).
export const PRIX_LIVRAISON_PAR_UNITE = 85;
export const PRIX_LIVRAISON_PAR_KM = 2.4; // aller-retour compté, par voyage
export const UNITES_PAR_VOYAGE = 6;

// RÉGLAGE : taxes du Québec (TPS 5 % et TVQ 9,975 %) et dépôt avant fabrication.
export const TAUX_TAXES = 0.14975;
export const PART_DEPOT = 0.5;

// RÉGLAGE : exclusions habituelles d'une soumission d'ébénisterie.
export const EXCLUSIONS_HABITUELLES = [
  "Comptoirs et dosserets",
  "Plomberie, électricité et ventilation",
  "Électroménagers et leur raccordement",
  "Poignées non spécifiées au devis",
  "Réparation des murs et peinture",
];

// RÉGLAGE : décideurs qui reçoivent le SMS de résumé, selon le département. Numéros fictifs.
export const DECIDEURS = {
  "contracteur et commercial": { role: "Direction du département contracteur et commercial", numero: "450 555-0141" },
  résidentiel: { role: "Direction des ventes résidentielles", numero: "450 555-0142" },
};

// RÉGLAGE : noms fictifs des personnes qui agissent dans la démo.
export const ESTIMATEUR = "Kevin Lussier, estimateur (fictif)";
export const DIRECTION = "Nathalie Côté, direction du département (fictif)";
export const MISE_EN_PRODUCTION = "Samuel Fortin, mise en production (fictif)";
export const BUREAU = "Julie Paquette, administration (fictif)";

// RÉGLAGE : boîte courriel lue par la démo (adresse fictive).
export const BOITE_COURRIEL = "soumissions@exemple-cuisiniste.test";
