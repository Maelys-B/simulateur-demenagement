import { Calendar, Download, Trash2, Truck, User } from 'lucide-react';

export default function Header({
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
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-label="Titre du déménagement, modifiable"
              tabIndex={0}
              onBlur={(e) => setTitre(e.currentTarget.textContent)}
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
