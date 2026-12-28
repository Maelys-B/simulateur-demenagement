import { Calendar, Download, Trash2, Truck, User } from 'lucide-react';
import { LONGUEUR_MAX_TITRE } from '../../utils/limites';
import HistoriqueDates from '../HistoriqueDates/HistoriqueDates';

function placerCurseurALaFin(element) {
  const selection = window.getSelection();
  selection.selectAllChildren(element);
  selection.collapseToEnd();
}

export default function Header({
  demenagementId,
  dateEnregistree,
  titre,
  setTitre,
  dateDemenagement,
  setDateDemenagement,
  onOuvrirProfil,
  onExporterPDF,
  onReinitialiser,
}) {
  return (
    <header className="header-card">
      <div>
        <h1 className="header-title">
          <span className="icon icon-title">
            <Truck size={30} />
            <span
              className="header-title-input"
              contentEditable="plaintext-only"
              suppressContentEditableWarning
              role="textbox"
              aria-label={`Titre du déménagement, modifiable, ${LONGUEUR_MAX_TITRE} caractères maximum`}
              tabIndex={0}
              onInput={(e) => {
                const element = e.currentTarget;
                if (element.textContent.length > LONGUEUR_MAX_TITRE) {
                  element.textContent = element.textContent.slice(0, LONGUEUR_MAX_TITRE);
                  placerCurseurALaFin(element);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
              }}
              onBlur={(e) => {
                const element = e.currentTarget;
                const nouveauTitre = element.textContent.trim();
                if (nouveauTitre) {
                  setTitre(nouveauTitre);
                } else {
                  element.textContent = titre;
                }
              }}
            >
              {titre}
            </span>
          </span>
        </h1>
        <div className="flex">
          <Calendar size={16} color="#4A5565" />
          <div className="header-date-wrapper">
            <input
              type="date"
              min="2000-01-01"
              max="9999-12-31"
              className="header-date"
              aria-label="Date de déménagement"
              value={dateDemenagement}
              onChange={(e) => setDateDemenagement(e.target.value)}
            />
          </div>
        </div>
        <HistoriqueDates
          key={demenagementId}
          demenagementId={demenagementId}
          dateEnregistree={dateEnregistree}
        />
      </div>

      <div className="header-actions">
        <button
          className="btn-theme-toggle"
          type="button"
          onClick={onOuvrirProfil}
          aria-label="Ouvrir le profil"
        >
          <User size={20} />
        </button>
        <button className="btn btn-pdf" type="button" onClick={onExporterPDF}>
          <span className="icon">
            <Download size={20} /> Exporter en PDF
          </span>
        </button>
        <button className="btn btn-reset" type="button" onClick={onReinitialiser}>
          <span className="icon">
            <Trash2 size={20} /> Réinitialiser
          </span>
        </button>
      </div>
    </header>
  );
}
