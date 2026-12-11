// Pastille ronde d'une personne, avec ses initiales en attendant une vraie photo.

export default function Personne({ nom }: { nom: string }) {
  const mots = nom.split(/[\s-]+/).filter((mot) => mot.length > 0);
  let initiales = "";
  for (const mot of mots.slice(0, 2)) {
    initiales = initiales + mot.charAt(0).toUpperCase();
  }
  return (
    <span className="personne" title={nom} aria-hidden="true">
      {initiales}
    </span>
  );
}
