import { Route } from 'lucide-react';
import './CalculTrajet.css';
import ChampAdresse from './ChampAdresse';
import useCalculTrajet from './useCalculTrajet';

export default function CalculTrajet({ onTrajetCalcule }) {
  const { depart, setDepart, arrivee, setArrivee, enCours, pret, erreur, resultat, calculer } =
    useCalculTrajet(onTrajetCalcule);

  return (
    <fieldset className="trajet">
      <legend className="sr-only">Calcul du trajet</legend>
      <ChampAdresse
        id="depart"
        label="Adresse de départ"
        valeur={depart}
        onChange={setDepart}
        onValider={calculer}
      />
      <ChampAdresse
        id="arrivee"
        label="Adresse d’arrivée"
        valeur={arrivee}
        onChange={setArrivee}
        onValider={calculer}
      />
      <button type="button" className="btn btn-primary icon" onClick={calculer} disabled={!pret}>
        <Route size={18} aria-hidden="true" />
        {enCours ? 'Calcul en cours…' : 'Calculer le trajet'}
      </button>
      <div role="status">
        {resultat && <p className="trajet-resultat">{resultat}</p>}
        {erreur && <p className="trajet-erreur">{erreur}</p>}
      </div>
      <p className="trajet-info">Vos adresses ne sont pas enregistrées.</p>
    </fieldset>
  );
}
