import { Package, PackagePlus, Plus } from 'lucide-react';
import './Inventaire.css';
import PieceCard from './PieceCard';
import useInventaire from './useInventaire';

export default function Inventaire({ pieces, setPieces, demenagementId }) {
  const {
    value,
    setValue,
    listeObjets,
    listeEmballer,
    persoNom,
    setPersoNom,
    persoH,
    setPersoH,
    persoL,
    setPersoL,
    persol,
    setPersol,
    persoType,
    setPersoType,
    persoCarton,
    setPersoCarton,
    annonce,
    ajouterPiece,
    ajouterObjet,
    ajouterObjetAEmballer,
    ajouterObjetPerso,
    supprimerPiece,
    supprimerObjet,
    supprimerObjetAEmballer,
  } = useInventaire({ pieces, setPieces, demenagementId });

  return (
    <form onSubmit={ajouterPiece}>
      <p className="sr-only" role="status" aria-live="polite">
        {annonce}
      </p>
      <div className="card inv-ajout">
        <label htmlFor="pièce" className="icon">
          <Package size={22} />
          Ajouter une pièce
        </label>
        <div className="inv-grid">
          <input
            id="pièce"
            name="pièce"
            type="text"
            className="input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Nom de la pièce (ex: Salon, Chambre...)"
          />
          <button className="btn btn-primary icon" type="submit">
            <Plus size={16} />
            Ajouter
          </button>
        </div>
      </div>

      {pieces.map((piece) => (
        <PieceCard
          key={piece.id}
          piece={piece}
          listeObjets={listeObjets}
          listeEmballer={listeEmballer}
          onSupprimerPiece={supprimerPiece}
          onAjouterObjet={ajouterObjet}
          onSupprimerObjet={supprimerObjet}
          onAjouterObjetAEmballer={ajouterObjetAEmballer}
          onSupprimerObjetAEmballer={supprimerObjetAEmballer}
        />
      ))}
      <div className="card form-card">
        <p className="form-title icon">
          <PackagePlus size={20} />
          Ajouter un objet personnalisé
        </p>
        <p className="inv-desc">
          Un objet absent de la liste ? Saisis ses dimensions pour calculer son volume, il sera
          disponible dans la recherche de toutes les pièces.
        </p>
        <div className="form-text">
          <div className="form-grid">
            <input
              className="input"
              placeholder="Nom de l'objet"
              aria-label="Nom de l'objet personnalisé"
              value={persoNom}
              onChange={(e) => setPersoNom(e.target.value)}
            />
            <select
              className="input"
              aria-label="Type d'objet"
              value={persoType}
              onChange={(e) => setPersoType(e.target.value)}
            >
              <option value="meuble">Meuble / Objet encombrant</option>
              <option value="emballer">Objet à emballer</option>
            </select>
          </div>
          {persoType === 'emballer' && (
            <select
              className="input"
              aria-label="Taille de carton"
              value={persoCarton}
              onChange={(e) => setPersoCarton(e.target.value)}
            >
              <option value="petit">Petit carton</option>
              <option value="standard">Carton standard</option>
              <option value="grand">Grand carton</option>
            </select>
          )}
        </div>
        <div className="form-ligne">
          <input
            className="input"
            type="number"
            min="0"
            placeholder="Hauteur (cm)"
            aria-label="Hauteur en centimètres"
            value={persoH}
            onChange={(e) => setPersoH(e.target.value)}
          />
          <input
            className="input"
            type="number"
            min="0"
            placeholder="Largeur (cm)"
            aria-label="Largeur en centimètres"
            value={persoL}
            onChange={(e) => setPersoL(e.target.value)}
          />
          <input
            className="input"
            type="number"
            min="0"
            placeholder="Longueur (cm)"
            aria-label="Longueur en centimètres"
            value={persol}
            onChange={(e) => setPersol(e.target.value)}
          />
        </div>
        <button
          className="btn btn-primary icon form-btn"
          type="button"
          disabled={!persoNom || !persoH || !persoL || !persol}
          onClick={ajouterObjetPerso}
        >
          <Plus size={16} /> Ajouter à la liste
        </button>
      </div>
    </form>
  );
}
