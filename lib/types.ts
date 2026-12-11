// Types partagés par toute la démo : dossier, modèles de pièces, soumission, approbations, conformité, mesures.
// Chaque donnée a une seule maison : les pièces d'un modèle portent leurs dimensions, leur fini et leur
// mode d'installation ; la soumission, les besoins d'approvisionnement, la conformité et les exports
// sont tous calculés à partir d'elles. Rien n'est ressaisi.
// Toutes les dimensions sont en seizièmes de pouce (nombres entiers), pour rester exactes au 1/16.

export type Etape =
  | "soumission en préparation"
  | "en attente d'approbation"
  | "transmis à la production"
  | "en attente d'approbation du dessin"
  | "en attente du dépôt"
  | "prêt à produire"
  | "en fabrication"
  | "installation"
  | "clos";

export type Departement = "résidentiel" | "contracteur et commercial";
export type Succursale = "Saint-Hubert" | "Drummondville";

export type TypePiece = "caisson bas" | "caisson haut" | "colonne" | "vanité" | "fileur" | "panneau de finition";

export type ModeInstallation = "sur pattes ajustables" | "fixé au mur sur rail" | "encastré" | "suspendu" | "vissé au caisson voisin";

export type MateriauCaisson = "mélamine blanche 5/8 po" | "contreplaqué d'érable 3/4 po";

export interface Piece {
  code: string; // ex. B-01, H-03, F-02
  type: TypePiece;
  description: string;
  mur: string | null; // mur où la pièce est posée (A, B...), pour le balancement
  ajustable: boolean; // vrai pour un fileur : c'est lui qui absorbe l'écart au balancement
  largeur: number; // seizièmes de pouce
  hauteur: number;
  profondeur: number;
  quantite: number; // par unité du modèle
  materiau: MateriauCaisson;
  fini: string | null; // fini des façades (voir FINIS dans reglages.ts), null s'il n'y a pas de façade
  portes: number;
  tiroirs: number;
  tablettes: number;
  installation: ModeInstallation;
}

// Un modèle est un ensemble de pièces répété sur plusieurs unités (ex. cuisine type A, 18 logements).
export interface Modele {
  id: string;
  nom: string;
  unites: number;
  pieces: Piece[];
}

export interface Document {
  nom: string;
  type: "plan" | "devis" | "addenda" | "contrat" | "mesures";
  taille: string;
  recuLe: string;
}

export interface Client {
  nom: string; // personne responsable
  entreprise: string;
  role: string;
  courriel: string;
  telephone: string;
}

// Une ronde d'approbation de la soumission par la direction du département.
export interface Approbation {
  date: string;
  par: string;
  decision: "soumise" | "approuvée" | "retournée";
  montant: number; // total avant taxes au moment de la décision
  note: string;
}

// Un changement d'étape, pour l'historique du dossier.
export interface Evenement {
  date: string;
  par: string;
  de: Etape | null;
  a: Etape;
  commentaire: string;
}

export interface Transmission {
  date: string;
  par: string;
  revision: string; // révision du plan transmise
  destinataires: string[];
}

// Ce qui est signé avec le client, figé à l'approbation de la direction.
export interface LigneContrat {
  modeleId: string;
  unites: number;
  fini: string;
}

export interface Contrat {
  signeLe: string;
  lignes: LigneContrat[];
  total: number; // avant taxes
}

// Le plan remis au client, tel qu'il sort du logiciel de plans de l'entreprise.
export interface PiecePlan {
  code: string;
  quantite: number;
  fini: string | null;
}

export interface ModelePlan {
  modeleId: string;
  unites: number;
  pieces: PiecePlan[];
}

export interface PlanClient {
  revision: string;
  remisLe: string;
  modeles: ModelePlan[];
}

export interface DecisionConformite {
  decision: "résolu" | "assumé";
  note: string;
  par: string;
  date: string;
}

export interface Mur {
  id: string; // A, B...
  libelle: string;
  plan: number; // longueur au plan de vente, en seizièmes
  mesure: number | null; // longueur prise chez le client, en seizièmes
}

export interface PriseDeMesure {
  date: string;
  par: string;
  murs: Mur[];
}

export interface HeuresReelles {
  machine: number;
  assemblage: number;
  finition: number;
  installation: number;
  materiaux: number; // coût réel, en dollars
}

export interface Dossier {
  id: string;
  numero: string; // ex. AB-26-0418
  titre: string;
  departement: Departement;
  succursale: Succursale;
  client: Client;
  adresseChantier: string;
  distanceKm: number;
  dateReception: string;
  livraisonVisee: string;
  etape: Etape;
  codeSuivi: string;
  documents: Document[];
  modeles: Modele[]; // version courante, la seule que voit la mise en production
  versionVente: Modele[] | null; // copie du plan de vente, gardée au balancement
  revisionPlan: string; // A pour le plan de vente, B après balancement, etc.
  exclusions: string[];
  approbations: Approbation[];
  historique: Evenement[];
  transmission: Transmission | null;
  contrat: Contrat | null;
  planClient: PlanClient | null;
  decisionsConformite: Record<string, DecisionConformite>;
  priseDeMesure: PriseDeMesure | null;
  depot: { montant: number; recuLe: string } | null;
  reel: HeuresReelles | null; // rempli à la clôture du job
  courrielOrigine: { objet: string; recuLe: string } | null;
}

export interface Courriel {
  id: string;
  de: string;
  adresse: string;
  objet: string;
  recuLe: string;
  corps: string;
  piecesJointes: { nom: string; type: Document["type"]; taille: string }[];
}

export interface Sms {
  id: string;
  a: string;
  numero: string;
  date: string;
  texte: string;
}

// Avis reçu automatiquement par la mise en production ou les achats.
export interface Avis {
  id: string;
  dossierId: string;
  pour: "Mise en production" | "Achats";
  date: string;
  texte: string;
}
