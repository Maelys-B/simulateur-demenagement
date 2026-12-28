const HttpError = require('../utils/HttpError');

const URL_GEOCODAGE = 'https://data.geopf.fr/geocodage/search';
const URL_ITINERAIRE = 'https://data.geopf.fr/navigation/itineraire';
const DELAI_MAX_MS = 8000;
const INDISPONIBLE = 'Le calcul du trajet est indisponible, saisissez la distance à la main';

async function interroger(url, parametres, statutsSansResultat) {
  try {
    const reponse = await fetch(`${url}?${new URLSearchParams(parametres)}`, {
      signal: AbortSignal.timeout(DELAI_MAX_MS),
    });

    if (statutsSansResultat.includes(reponse.status)) return null;
    if (!reponse.ok) throw new Error(`statut ${reponse.status}`);

    return await reponse.json();
  } catch (err) {
    console.error('API IGN :', err.message);
    throw new HttpError(503, INDISPONIBLE);
  }
}

async function chercherAdresses(texte, limite) {
  const donnees = await interroger(URL_GEOCODAGE, { q: texte, limit: limite }, [400]);

  return (donnees?.features ?? []).map(({ properties, geometry }) => ({
    label: properties.label,
    score: properties.score,
    coordonnees: geometry.coordinates,
  }));
}

async function calculerItineraire(depart, arrivee) {
  const donnees = await interroger(
    URL_ITINERAIRE,
    {
      resource: 'bdtopo-osrm',
      profile: 'car',
      optimization: 'fastest',
      distanceUnit: 'kilometer',
      timeUnit: 'minute',
      getSteps: false,
      start: depart.join(','),
      end: arrivee.join(','),
    },
    [404],
  );

  return donnees && { distance: donnees.distance, duree: donnees.duration };
}

module.exports = { chercherAdresses, calculerItineraire };
