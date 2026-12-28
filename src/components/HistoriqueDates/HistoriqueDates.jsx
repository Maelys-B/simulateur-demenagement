import { ChevronDown, ChevronUp, History } from 'lucide-react';
import './HistoriqueDates.css';
import useHistoriqueDates from './useHistoriqueDates';

function formaterDate(date) {
  if (!date) return 'aucune date';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function HistoriqueDates({ demenagementId, dateEnregistree }) {
  const { ouvert, basculer, historique, erreur } = useHistoriqueDates(
    demenagementId,
    dateEnregistree,
  );

  return (
    <div className="historique">
      <button
        type="button"
        className="historique-bouton"
        onClick={basculer}
        aria-expanded={ouvert}
        aria-controls="historique-contenu"
      >
        <History size={16} aria-hidden="true" />
        Historique des dates
        {ouvert ? (
          <ChevronUp size={16} aria-hidden="true" />
        ) : (
          <ChevronDown size={16} aria-hidden="true" />
        )}
      </button>

      <div id="historique-contenu" hidden={!ouvert}>
        {erreur && <p className="historique-erreur">{erreur}</p>}
        {!erreur && !historique && <p className="historique-vide">Chargement…</p>}
        {!erreur && historique?.length === 0 && (
          <p className="historique-vide">La date n&apos;a pas encore été modifiée.</p>
        )}
        {!erreur && historique?.length > 0 && (
          <ul className="historique-liste">
            {historique.map((ligne) => (
              <li key={ligne.id}>
                {formaterDate(ligne.ancienne_date)} <span aria-hidden="true">→</span>
                <span className="sr-only">remplacé par</span> {formaterDate(ligne.nouvelle_date)}
                <span className="historique-moment">
                  Modifié le {formaterDate(ligne.date_modification)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
