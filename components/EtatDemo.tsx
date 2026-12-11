"use client";

// État partagé de la démo : dossiers, courriels en attente, SMS envoyés et avis à la production et aux achats.
// Toutes les pages lisent et modifient les données par useDemo(). Les actions elles-mêmes sont
// dans lib/actions.ts ; ce fichier les branche sur React et garde les données dans le navigateur
// (localStorage) pour survivre à un rechargement. « Réinitialiser » repart du jeu fictif.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as actions from "@/lib/actions";
import type { DonneesDemo, ResultatTraitement } from "@/lib/actions";
import type { Dossier } from "@/lib/types";

// RÉGLAGE : clé de sauvegarde dans le navigateur. La changer efface les démos en cours.
const CLE_STOCKAGE = "armoben-demo-v1";

interface ContexteDemo extends DonneesDemo {
  trouverDossier: (id: string) => Dossier | undefined;
  traiterCourriel: (courrielId: string) => ResultatTraitement | null;
  soumettreALaDirection: (dossierId: string, note: string) => void;
  approuverEtTransmettre: (dossierId: string, note: string) => void;
  retournerALEstimateur: (dossierId: string, note: string) => void;
  deciderEcart: (dossierId: string, ecartId: string, decision: "résolu" | "assumé", note: string) => void;
  envoyerPlansAuClient: (dossierId: string) => void;
  balancerLePlan: (dossierId: string, mesures: Record<string, number>) => string[];
  approuverDessin: (dossierId: string) => void;
  confirmerDepot: (dossierId: string) => void;
  lancerFabrication: (dossierId: string) => void;
  passerAInstallation: (dossierId: string) => void;
  reinitialiser: () => void;
}

const Contexte = createContext<ContexteDemo | null>(null);

export function FournisseurDemo({ children }: { children: ReactNode }) {
  const [donnees, setDonnees] = useState<DonneesDemo>(actions.donneesDeDepart);
  const [charge, setCharge] = useState(false);

  // Au premier affichage : reprendre les données gardées dans le navigateur, s'il y en a.
  useEffect(() => {
    try {
      const texte = window.localStorage.getItem(CLE_STOCKAGE);
      if (texte) {
        setDonnees(JSON.parse(texte) as DonneesDemo);
      }
    } catch (erreur) {
      console.warn("Données de la démo illisibles dans le navigateur, retour au jeu fictif.", erreur);
    }
    setCharge(true);
  }, []);

  // Après chaque changement : garder les données. On attend le chargement pour ne pas écraser la sauvegarde.
  useEffect(() => {
    if (!charge) {
      return;
    }
    try {
      window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(donnees));
    } catch {
      // Navigation privée ou stockage bloqué : la démo fonctionne quand même, sans mémoire.
    }
  }, [donnees, charge]);

  // Ces deux actions doivent retourner leur résultat tout de suite, pour que l'écran l'affiche.
  function traiterCourriel(courrielId: string): ResultatTraitement | null {
    const sortie = actions.traiterCourriel(donnees, courrielId);
    if (!sortie) {
      return null;
    }
    setDonnees(sortie.donnees);
    return sortie.resultat;
  }

  function balancerLePlan(dossierId: string, mesures: Record<string, number>): string[] {
    const sortie = actions.balancerLePlan(donnees, dossierId, mesures);
    if (sortie.problemes.length === 0) {
      setDonnees(sortie.donnees);
    }
    return sortie.problemes;
  }

  function reinitialiser() {
    try {
      window.localStorage.removeItem(CLE_STOCKAGE);
    } catch {
      // Stockage bloqué : rien à effacer.
    }
    setDonnees(actions.donneesDeDepart());
  }

  const valeur: ContexteDemo = {
    ...donnees,
    trouverDossier: (id) => donnees.dossiers.find((d) => d.id === id),
    traiterCourriel,
    soumettreALaDirection: (id, note) => setDonnees((avant) => actions.soumettreALaDirection(avant, id, note)),
    approuverEtTransmettre: (id, note) => setDonnees((avant) => actions.approuverEtTransmettre(avant, id, note)),
    retournerALEstimateur: (id, note) => setDonnees((avant) => actions.retournerALEstimateur(avant, id, note)),
    deciderEcart: (id, ecartId, decision, note) => setDonnees((avant) => actions.deciderEcart(avant, id, ecartId, decision, note)),
    envoyerPlansAuClient: (id) => setDonnees((avant) => actions.envoyerPlansAuClient(avant, id)),
    balancerLePlan,
    approuverDessin: (id) => setDonnees((avant) => actions.approuverDessin(avant, id)),
    confirmerDepot: (id) => setDonnees((avant) => actions.confirmerDepot(avant, id)),
    lancerFabrication: (id) => setDonnees((avant) => actions.lancerFabrication(avant, id)),
    passerAInstallation: (id) => setDonnees((avant) => actions.passerAInstallation(avant, id)),
    reinitialiser,
  };

  // Tant que les données du navigateur ne sont pas lues, on n'affiche rien : sinon l'écran montrerait
  // un instant le jeu de départ, puis sauterait aux vraies données.
  if (!charge) {
    return <div className="chargement" aria-busy="true" />;
  }
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useDemo(): ContexteDemo {
  const contexte = useContext(Contexte);
  if (!contexte) {
    throw new Error("useDemo doit être utilisé à l'intérieur de FournisseurDemo (voir app/layout.tsx).");
  }
  return contexte;
}
