import { Calendar, Check, ClipboardList, ListPlus, Plus, Trash2 } from 'lucide-react';
import ConfirmModal from '../ConfirmModal/ConfirmModal';
import './Checklist.css';
import useChecklist from './useChecklist';

const LABELS_TYPE = {
  Resiliation: 'Résiliation',
  Souscription: 'Souscription',
  Demarche: 'Démarche',
};

export default function Checklist({ taches, setTaches, demenagementId }) {
  const {
    confirmation,
    setConfirmation,
    annonce,
    nouvelleTache,
    setNouvelleTache,
    toggleComplete,
    ajouterTache,
    supprimerTache,
    tachesAffichees,
    nbCompletes,
    progression,
  } = useChecklist({ taches, setTaches, demenagementId });

  return (
    <div>
      <p className="sr-only" role="status" aria-live="polite">
        {annonce}
      </p>
      <div className="card chk-header">
        <div className="chk-header-top">
          <h2 className="icon chk-title">
            <ClipboardList size={20} />
            Checklist administrative
          </h2>
          <span className="chk-compteur">
            {nbCompletes}/{taches.length} tâches complétées
          </span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${progression}%` }} />
        </div>
      </div>
      <div className="card">
        {tachesAffichees.map((tache) => (
          <div
            key={tache.id}
            className={`chk-card ${tache.enRetard ? 'chk-card--late' : ''} ${tache.enUrgence ? 'chk-card--urgent' : ''} ${tache.complete ? 'chk-card--done' : ''}`}
          >
            <button
              className={`chk-checkbox ${tache.complete ? 'chk-checkbox--checked' : ''}`}
              aria-label={tache.complete ? `${tache.titre} — marquer comme terminée` : tache.titre}
              aria-pressed={tache.complete}
              onClick={() => toggleComplete(tache)}
            >
              {tache.complete && <Check size={14} color="#16a34a " strokeWidth={3} />}
            </button>
            <div className="chk-card-item">
              <div className="chk-section-badge">
                <div className="chk-section-texte">
                  <span
                    className={`chk-item-title ${tache.complete ? 'chk-item-title--done' : ''}`}
                  >
                    {tache.titre}
                  </span>
                  <span className="chk-item-description">{tache.description}</span>
                </div>
                <div className="icon">
                  <span className={`chk-item-type chk-item-type--${tache.type}`}>
                    <span className="sr-only">Type de tâche : </span>
                    {LABELS_TYPE[tache.type] || tache.type}
                  </span>
                  <button
                    className="btn-icon-danger"
                    aria-label={`Supprimer ${tache.titre}`}
                    onClick={() =>
                      setConfirmation({
                        message: `Supprimer la tâche ${tache.titre} ?`,
                        onConfirmer: () => {
                          supprimerTache(tache.id, tache.titre);
                          setConfirmation(null);
                        },
                      })
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="chk-section-date">
                <span className="chk-item-date icon">
                  <Calendar size={14} color="#4A5565" />
                  {tache.dateEcheance.toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
                {tache.enRetard && (
                  <span className="chk-item-badge chk-item-badge--late">
                    <span className="sr-only">Statut : </span>
                    En retard
                  </span>
                )}
                {tache.enUrgence && (
                  <span className="chk-item-badge chk-item-badge--urgent">
                    <span className="sr-only">Statut : </span>
                    Urgent
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card form-card">
        <h3 className="form-title icon">
          <ListPlus size={20} />
          Ajouter une tâche
        </h3>
        <div className="form-text">
          <input
            type="text"
            placeholder="Titre (ex: Prévenir la crèche)"
            aria-label="Titre de la tâche"
            value={nouvelleTache.titre}
            onChange={(e) => setNouvelleTache({ ...nouvelleTache, titre: e.target.value })}
            className="input"
          />
          <textarea
            placeholder="Description (facultatif)"
            aria-label="Description de la tâche"
            rows={2}
            value={nouvelleTache.description}
            onChange={(e) => setNouvelleTache({ ...nouvelleTache, description: e.target.value })}
            className="input"
          />
        </div>
        <div className="form-ligne">
          <div className="icon header-date-wrapper" style={{ gap: 'var(--spacing-md)!important' }}>
            <span style={{ marginLeft: 'var(--spacing-xs)' }}>
              <Calendar size={16} color="#4A5565" />
            </span>
            <input
              type="date"
              min="2000-01-01"
              max="9999-12-31"
              aria-label="Date limite de la tâche"
              value={nouvelleTache.dateLimite}
              onChange={(e) => setNouvelleTache({ ...nouvelleTache, dateLimite: e.target.value })}
              className="header-date"
            />
          </div>
          <select
            value={nouvelleTache.type}
            aria-label="Type de tâche"
            onChange={(e) => setNouvelleTache({ ...nouvelleTache, type: e.target.value })}
            className="input"
          >
            <option value="Resiliation">Résiliation</option>
            <option value="Souscription">Souscription</option>
            <option value="Demarche">Démarche</option>
          </select>
        </div>
        <button className="btn btn-primary icon form-btn" type="submit" onClick={ajouterTache}>
          <Plus size={16} /> Ajouter
        </button>
      </div>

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
