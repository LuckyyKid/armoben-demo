// Courriels fictifs en attente dans la boîte de soumissions de l'entreprise.
// Le traitement automatique les lit un par un, dans l'ordre d'arrivée (lib/analyseCourriel.ts).

import type { Courriel } from "./types";

export const COURRIELS_EN_ATTENTE: Courriel[] = [
  {
    id: "c1",
    de: "Patrice Lavallée",
    adresse: "plavallee@lavallee-construction.exemple",
    objet: "Appel d'offres ébénisterie : Les Jardins du Richelieu",
    recuLe: "2026-12-11T07:48",
    corps: `Bonjour,

Nous lançons l'appel d'offres pour l'ébénisterie du projet Les Jardins du Richelieu.
Le projet compte 16 cuisines du même modèle et 16 vanités, toutes en thermoplastique noyer naturel.

Les soumissions sont attendues au plus tard le 8 janvier 2027.
Livraison au chantier visée le 12 avril 2027.

Vous trouverez en pièces jointes les plans d'architecture, le devis de la section 06 41 00 et l'addenda 01.

Merci,

Patrice Lavallée
Chargé de projets
Construction Lavallée et fils (fictif)
450 555-0184`,
    piecesJointes: [
      { nom: "Jardins-Richelieu_plans_A-100.pdf", type: "plan", taille: "7,9 Mo" },
      { nom: "Devis_06-41-00.pdf", type: "devis", taille: "1,1 Mo" },
      { nom: "Addenda_01.pdf", type: "addenda", taille: "260 Ko" },
    ],
  },
  {
    id: "c2",
    de: "Mélanie Tardif-Ouimet",
    adresse: "mtardif@batisseurs-montarville.exemple",
    objet: "Addenda 02 : Les Habitations du Quai, phase 2 (AB-26-0418)",
    recuLe: "2026-12-11T08:26",
    corps: `Bonjour,

Voici l'addenda 02 pour votre dossier AB-26-0418 : précisions sur la hauteur des caissons hauts
au-dessus des réfrigérateurs. Aucun changement au nombre d'unités.

Bonne journée,

Mélanie Tardif-Ouimet
Chargée de projets
Groupe Bâtisseurs Montarville (fictif)
450 555-0177`,
    piecesJointes: [{ nom: "Addenda_02_caissons_hauts.pdf", type: "addenda", taille: "180 Ko" }],
  },
  {
    id: "c3",
    de: "Hélène Bouchard",
    adresse: "hbouchard@groupe-bouchard.exemple",
    objet: "Demande de prix : Résidence Les Tournesols",
    recuLe: "2026-12-11T09:05",
    corps: `Bonjour,

Pour la Résidence Les Tournesols, une résidence pour aînés, nous aurions besoin de 10 cuisinettes
et de 10 vanités en mélamine blanche texturée.

Pourriez-vous nous soumettre un prix d'ici le 15 janvier 2027 ? L'ouverture est prévue le 3 mai 2027.
Plans et devis joints.

Hélène Bouchard
Directrice de construction
Groupe Bouchard immobilier (fictif)
819 555-0161`,
    piecesJointes: [
      { nom: "Tournesols_plans.pdf", type: "plan", taille: "5,4 Mo" },
      { nom: "Tournesols_devis_ebenisterie.pdf", type: "devis", taille: "820 Ko" },
    ],
  },
];
