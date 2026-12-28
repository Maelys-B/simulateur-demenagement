import { useEffect, useState } from 'react';
import * as demenagementService from '../../services/demenagementService';

export default function useHistoriqueDates(demenagementId, dateEnregistree) {
  const [ouvert, setOuvert] = useState(false);
  const [historique, setHistorique] = useState(null);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    if (!ouvert) return undefined;

    let annule = false;

    demenagementService
      .listerHistorique(demenagementId)
      .then((lignes) => {
        if (annule) return;
        setHistorique(lignes);
        setErreur('');
      })
      .catch((err) => {
        if (!annule) setErreur(err.message);
      });

    return () => {
      annule = true;
    };
  }, [ouvert, demenagementId, dateEnregistree]);

  return { ouvert, basculer: () => setOuvert(!ouvert), historique, erreur };
}
