import { LogOut } from 'lucide-react';
import { LONGUEUR_MAX_TITRE } from '../../utils/limites';
import ConfirmModal from '../ConfirmModal/ConfirmModal';
import './MesDemenagements.css';
import useMesDemenagements from './useMesDemenagements';

function ordinal(n) {
  return n === 1 ? '1er' : `${n}ème`;
}

export default function MesDemenagements({
  onSelectionner,
  onDeconnexion,
  dansPopup = false,
  onAnnoncer,
}) {
  const {
    demenagements,
    erreur,
    nom,
    setNom,
    dateDemenagement,
    setDateDemenagement,
    confirmation,
    setConfirmation,
    annonce,
    creerDemenagement,
    supprimerDemenagement,
  } = useMesDemenagements({ onSelectionner, onAnnoncer });

  return (
    <div className={dansPopup ? 'mes-demenagements mes-demenagements--popup' : 'mes-demenagements'}>
      {!dansPopup && (
        <div className="mes-demenagements-header">
          <h2>Mes déménagements</h2>
          <button
            type="button"
            className="btn-theme-toggle"
            onClick={onDeconnexion}
            aria-label="Se déconnecter"
          >
            <LogOut size={20} />
          </button>
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {annonce}
      </p>

      <ul className="mes-demenagements-liste">
        {demenagements.map((d, index) => (
          <li key={d.id} className="mes-demenagements-item">
            <button
              type="button"
              className="mes-demenagements-select"
              onClick={() => onSelectionner(d)}
              aria-label={`${ordinal(index + 1)} déménagement : ${d.nom}, ${new Date(d.date_demenagement).toLocaleDateString('fr-FR')}`}
            >
              {d.nom} — {new Date(d.date_demenagement).toLocaleDateString('fr-FR')}
            </button>
            <button
              type="button"
              className="btn-icon-danger"
              onClick={() =>
                setConfirmation({
                  message: `Voulez-vous supprimer "${d.nom}" ?`,
                  onConfirmer: () => {
                    supprimerDemenagement(d.id, d.nom);
                    setConfirmation(null);
                  },
                })
              }
              aria-label={`Supprimer le ${ordinal(index + 1)} déménagement : ${d.nom}`}
            >
              Supprimer
            </button>
          </li>
        ))}
      </ul>

      {erreur && <p className="mes-demenagements-erreur">{erreur}</p>}

      <form className="mes-demenagements-form" onSubmit={creerDemenagement}>
        <div className="mes-demenagements-date">
          <h3>Commencer un nouveau déménagement</h3>
          <input
            type="text"
            className="input"
            placeholder="Nom du déménagement"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            maxLength={LONGUEUR_MAX_TITRE}
            required
            aria-label="Entrer le nom du déménagement que vous souhaitez créer"
          />
        </div>
        <div className="mes-demenagements-date">
          <label htmlFor="date">Quand déménagez-vous ?</label>
          <input
            type="date"
            className="input"
            value={dateDemenagement}
            onChange={(e) => setDateDemenagement(e.target.value)}
            required
            aria-label="Entrer la date du déménagement que vous souhaitez créer"
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Créer
        </button>
      </form>

      {confirmation && (
        <ConfirmModal
          titre="SUPPRESSION"
          message={confirmation.message}
          onConfirmer={confirmation.onConfirmer}
          onAnnuler={() => setConfirmation(null)}
        />
      )}
    </div>
  );
}
