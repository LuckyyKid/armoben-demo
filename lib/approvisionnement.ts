// Besoins d'approvisionnement d'un dossier, regroupés par fournisseur : quincaillerie et portes externes.
// Calculés depuis la liste de pièces courante (lib/pieces.ts), donc identiques à la soumission approuvée.
// Appelé par l'onglet Transmission du dossier et par l'écran Achats.

import { fraction } from "./mesures";
import { facades, quincaillerie, trouverFini } from "./pieces";
import type { Dossier } from "./types";

export interface LigneBesoin {
  article: string;
  detail: string; // dimensions, fini ou prix unitaire
  quantite: number;
  montant: number | null; // connu pour la quincaillerie ; les portes externes sont prix sur commande
  fini: string | null; // fini d'une porte externe, pour afficher son échantillon
}

export interface BesoinFournisseur {
  fournisseur: string;
  categorie: "Quincaillerie" | "Portes externes";
  lignes: LigneBesoin[];
}

// Ajoute une quantité à la ligne qui a le même article et le même détail, ou crée la ligne.
function ajouter(lignes: LigneBesoin[], nouvelle: LigneBesoin) {
  const existante = lignes.find((l) => l.article === nouvelle.article && l.detail === nouvelle.detail);
  if (!existante) {
    lignes.push(nouvelle);
    return;
  }
  existante.quantite = existante.quantite + nouvelle.quantite;
  if (existante.montant !== null && nouvelle.montant !== null) {
    existante.montant = existante.montant + nouvelle.montant;
  }
}

function besoinDe(liste: BesoinFournisseur[], fournisseur: string, categorie: BesoinFournisseur["categorie"]): BesoinFournisseur {
  let besoin = liste.find((b) => b.fournisseur === fournisseur && b.categorie === categorie);
  if (!besoin) {
    besoin = { fournisseur, categorie, lignes: [] };
    liste.push(besoin);
  }
  return besoin;
}

export function besoinsDuDossier(dossier: Dossier): BesoinFournisseur[] {
  const besoins: BesoinFournisseur[] = [];

  for (const modele of dossier.modeles) {
    for (const piece of modele.pieces) {
      const multiplicateur = piece.quantite * modele.unites;

      for (const ligneQuincaillerie of quincaillerie(piece)) {
        const article = ligneQuincaillerie.article;
        const quantite = ligneQuincaillerie.quantite * multiplicateur;
        const besoin = besoinDe(besoins, article.fournisseur, "Quincaillerie");
        ajouter(besoin.lignes, { article: article.nom, detail: article.prix.toLocaleString("fr-CA") + " $ l'unité", quantite, montant: article.prix * quantite, fini: null });
      }

      const fini = trouverFini(piece.fini);
      if (fini && fini.fabrication === "externe" && fini.fournisseur) {
        for (const facade of facades(piece)) {
          const besoin = besoinDe(besoins, fini.fournisseur, "Portes externes");
          const detail = fraction(facade.largeur) + " × " + fraction(facade.hauteur) + " po, " + fini.nom;
          ajouter(besoin.lignes, { article: facade.nom, detail, quantite: facade.quantite * multiplicateur, montant: null, fini: fini.nom });
        }
      }
    }
  }

  // Les portes externes d'abord (ce sont les délais les plus longs), puis par fournisseur.
  besoins.sort((a, b) => {
    if (a.categorie !== b.categorie) {
      return a.categorie === "Portes externes" ? -1 : 1;
    }
    return a.fournisseur.localeCompare(b.fournisseur);
  });
  return besoins;
}

// Nombre total d'articles d'un besoin, pour les résumés.
export function totalArticles(besoin: BesoinFournisseur): number {
  let total = 0;
  for (const ligne of besoin.lignes) {
    total = total + ligne.quantite;
  }
  return total;
}

