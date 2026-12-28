import { useEffect, useRef, useState } from 'react';
import * as trajetService from '../../services/trajetService';
import { formaterDuree } from '../../utils/calculs';

export default function useCalculTrajet(onTrajetCalcule) {
  const [depart, setDepart] = useState('');
  const [arrivee, setArrivee] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');
  const [resultat, setResultat] = useState('');
  const affiche = useRef(true);

  useEffect(() => {
    affiche.current = true;
    return () => {
      affiche.current = false;
    };
  }, []);

  const pret = depart.trim().length >= 3 && arrivee.trim().length >= 3 && !enCours;

  async function calculer() {
    if (!pret) return;

    setEnCours(true);
    setErreur('');
    setResultat('');

    try {
      const trajet = await trajetService.calculer(depart, arrivee);
      if (!affiche.current) return;

      onTrajetCalcule(trajet);
      setDepart(trajet.depart);
      setArrivee(trajet.arrivee);
      setResultat(`${trajet.distance_km} km, ${formaterDuree(trajet.duree_min / 60)} en voiture`);
    } catch (err) {
      if (affiche.current) setErreur(err.message);
    } finally {
      if (affiche.current) setEnCours(false);
    }
  }

  function changerAdresse(setAdresse) {
    return (valeur) => {
      setAdresse(valeur);
      setErreur('');
      setResultat('');
    };
  }

  return {
    depart,
    setDepart: changerAdresse(setDepart),
    arrivee,
    setArrivee: changerAdresse(setArrivee),
    enCours,
    pret,
    erreur,
    resultat,
    calculer,
  };
}
