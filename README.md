# Démo Cuisines ArmoBen : soumission et transmission

Prototype indépendant créé par TDIA, aucune connexion aux systèmes de l'entreprise.
Toutes les données sont fictives : projets, clients, entrepreneurs, adresses, mesures, prix et dates.

Principe : « la soumission qui ne se ressaisit pas ». Un seul dossier par projet. La liste de pièces
produit la soumission ligne par ligne, la direction l'approuve, le dossier est transmis en un geste
à la mise en production et aux achats, puis contrôlé contre le contrat et balancé après la prise de mesure,
sans qu'aucun écran ne demande de recopier une information.

## Lancer le projet

Node.js 20 ou plus récent.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de production
npm start        # sert le build de production
```

Aucune base de données, aucune variable d'environnement, aucun compte. Les données de départ sont dans le code
(`lib/donnees.ts`) ; les changements faits dans la démo restent dans le navigateur (`localStorage`).
« Réinitialiser la démo », en bas de page, repart du jeu fictif.

Disque externe en exFAT : `npm run build` y échoue (limite de Node et webpack sur ce système de fichiers,
pas une erreur du code). Copier le projet sur un disque NTFS pour construire localement.

## Parcours de démonstration

1. **Demandes** : « Traiter le prochain courriel ». Le courriel est lu, le dossier créé avec ses plans, devis et addenda,
   et le SMS de résumé s'affiche. Le deuxième courriel est un addenda : il se rattache au dossier AB-26-0418 existant.
2. **Dossiers**, « Les Habitations du Quai, phase 2 » (AB-26-0418) : soumission au format papier, liste de pièces,
   onglet Approbation, « Approuver et transmettre ». La production et les achats reçoivent le dossier calculé.
3. **Dossiers**, « Clinique vétérinaire des Patriotes » (AB-26-0402), onglet Conformité : le fini des caissons hauts au plan
   diffère du contrat, et un fileur au plan n'a jamais été estimé. Corriger ou assumer, puis envoyer les plans au client.
4. **Dossiers**, « Cuisine Gauthier-Lemay » (AB-26-0379), onglet Prise de mesure : les murs mesurés diffèrent du plan de vente.
   « Balancer le plan » crée la révision B ; versions de vente et balancée côte à côte.
5. **Achats** : besoins en quincaillerie et en portes externes par fournisseur.
6. **Mise en production** : révision courante seulement, exports (dessins d'atelier, liste de débitage, fiche façades).
7. **Suivi client**, code `VICTORIA-5365` : le client approuve ses plans dans le dossier, sans compte.
8. **Dossiers**, « Condos Le Riverain » (AB-26-0288) : estimé contre réel du job clos.

## Où trouver quoi

| Fichier ou dossier | Rôle |
|---|---|
| `lib/reglages.ts` | Date de la démo, taux horaires, prix, finis, quincaillerie, fournisseurs, taxes, dépôt. Tout ce qu'on ajuste. |
| `lib/types.ts` | Forme des données : dossier, modèle, pièce, approbation, contrat, plan client, prise de mesure. |
| `lib/mesures.ts` | Mesures au 1/16 de pouce : lecture et écriture (« 35 7/16 po »). |
| `lib/pieces.ts` | Ce qu'on calcule d'une pièce : débitage, façades, quincaillerie, surfaces. |
| `lib/estimation.ts` | Soumission ligne par ligne, produite par la liste de pièces. |
| `lib/approvisionnement.ts` | Besoins par fournisseur : quincaillerie et portes externes. |
| `lib/conformite.ts` | Écarts entre le plan remis au client, le contrat et l'estimation. |
| `lib/balancement.ts` | Balancement du plan après la prise de mesure (les fileurs absorbent l'écart). |
| `lib/exports.ts` | Exports de production : liste de débitage et fiche façades (CSV), dessins d'atelier (SVG). |
| `lib/etapes.ts` | Étapes du dossier et chaîne du dossier. |
| `lib/gabarits.ts` | Listes de pièces types : cuisine de condo, cuisinette, vanité, cuisine résidentielle. |
| `lib/donnees.ts` | Jeu de données fictives (neuf dossiers). |
| `lib/courriels.ts` | Courriels fictifs en attente. |
| `lib/analyseCourriel.ts` | Lecture d'un courriel, création du dossier ou rattachement d'un addenda, texte du SMS. |
| `lib/actions.ts` | Toutes les actions de la démo, en fonctions simples. |
| `components/EtatDemo.tsx` | État partagé : branche `lib/actions.ts` sur React et garde les données dans le navigateur. |
| `components/structure/` | Fond, bandeau de prototype, menu latéral (logo officiel), pied de page. |
| `components/interface/` | Pièces réutilisées : état, titre de page, ligne, personne, téléchargement. |
| `components/dossier/` | En-tête et chaîne du dossier, document de soumission, onglets. |
| `components/demandes/` | Traitement d'un courriel étape par étape, téléphone qui reçoit le SMS. |
| `components/pieces/`, `components/achats/` | Liste de pièces et besoins par fournisseur, partagés entre les vues. |
| `app/` | Les pages : `/` dossiers, `/demandes`, `/dossiers/[id]`, `/production`, `/production/[id]`, `/achats`, `/suivi`, `/suivi/[code]`. |
| `app/globals.css`, `app/styles/` | Couleurs de l'entreprise et échelles, puis une feuille par rôle. |

Trajet d'une action typique : clic sur « Approuver et transmettre » dans `components/dossier/OngletApprobation.tsx`,
puis `approuverEtTransmettre` dans `components/EtatDemo.tsx`, qui appelle `approuverEtTransmettre` de `lib/actions.ts` :
l'approbation est inscrite, le contrat figé, le dossier transmis et les avis ajoutés pour la production et les achats.

## Couleurs, polices et logo

Logo et favicon : fichiers officiels du site armoben.com, non modifiés. Couleurs du site : marine `#23344F`
(la seule couleur d'action), ses nuances, gris bleuté `#CBD8DC` et accent chaud `#F9A76B`.
Open Sans (police du site) pour le texte et les titres, IBM Plex Mono pour les codes et les mesures.

## Images

Une vignette de chaque pièce est dessinée depuis ses données (dimensions, portes, tiroirs, fini) dans la liste de pièces,
et chaque fini a son échantillon de couleur (approximatif, réglage `couleur` dans `lib/reglages.ts`), notamment dans
l'écran de conformité. Les photos de réalisations du site ne sont pas utilisées : associées à des projets fictifs,
elles feraient passer de vraies cuisines pour celles de clients inventés.
