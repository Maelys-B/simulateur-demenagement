import { useEffect, useState } from 'react';
import * as trajetService from '../../services/trajetService';

const LONGUEUR_MIN = 3;
const DELAI_MS = 300;

export default function useSuggestions(texte) {
  const [suggestions, setSuggestions] = useState([]);
  const recherche = texte.trim();

  useEffect(() => {
    if (recherche.length < LONGUEUR_MIN) return undefined;

    let annule = false;

    const minuteur = setTimeout(() => {
      trajetService
        .suggererAdresses(recherche)
        .then((adresses) => {
          if (!annule) setSuggestions(adresses);
        })
        .catch(() => {
          if (!annule) setSuggestions([]);
        });
    }, DELAI_MS);

    return () => {
      annule = true;
      clearTimeout(minuteur);
    };
  }, [recherche]);

  return recherche.length < LONGUEUR_MIN ? [] : suggestions;
}
