// Téléphone dessiné qui montre le SMS de résumé reçu par le décideur.
// Tant que le traitement n'est pas fini, l'écran affiche une attente.

interface Props {
  destinataire: string;
  texte: string | null; // null : SMS pas encore arrivé
}

export default function TelephoneSms({ destinataire, texte }: Props) {
  return (
    <div className="telephone">
      <div className="ecran">
        <div className="entete-sms">{destinataire}</div>
        {texte ? <div className="bulle">{texte}</div> : <div className="entete-sms">En attente du dossier…</div>}
      </div>
    </div>
  );
}
