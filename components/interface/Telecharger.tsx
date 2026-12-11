"use client";

// Bouton qui crée un fichier dans le navigateur et le propose au téléchargement (exports de production).

interface Props {
  nomFichier: string;
  type: string; // ex. "text/csv"
  contenu: () => string; // calculé au clic seulement
  libelle: string;
  detail: string;
}

export default function Telecharger({ nomFichier, type, contenu, libelle, detail }: Props) {
  function telecharger() {
    // Le BOM UTF-8 au début d'un CSV permet aux tableurs d'afficher les accents correctement.
    const debut = type === "text/csv" ? "﻿" : "";
    const fichier = new Blob([debut + contenu()], { type: type + ";charset=utf-8" });
    const adresse = URL.createObjectURL(fichier);
    const lien = document.createElement("a");
    lien.href = adresse;
    lien.download = nomFichier;
    lien.click();
    URL.revokeObjectURL(adresse);
  }

  return (
    <button className="export" onClick={telecharger}>
      <strong>{libelle}</strong>
      <small>{detail}</small>
      <span className="export-fichier">{nomFichier}</span>
    </button>
  );
}
