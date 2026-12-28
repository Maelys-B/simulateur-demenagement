const ignClient = require('../clients/ignClient');
const HttpError = require('../utils/HttpError');

const LONGUEUR_MIN = 3;
const LONGUEUR_MAX = 200;
const NB_SUGGESTIONS = 5;
const SCORE_MIN = 0.5;

function nettoyer(texte) {
  return typeof texte === 'string' ? texte.trim() : '';
}

async function trouverAdresse(texte, nomChamp) {
  const adresse = nettoyer(texte);

  if (adresse.length < LONGUEUR_MIN || adresse.length > LONGUEUR_MAX) {
    throw new HttpError(
      400,
      `L'adresse ${nomChamp} doit contenir entre ${LONGUEUR_MIN} et ${LONGUEUR_MAX} caractères`,
    );
  }

  const [resultat] = await ignClient.chercherAdresses(adresse, 1);
  if (!resultat || resultat.score < SCORE_MIN) {
    throw new HttpError(404, `Adresse ${nomChamp} introuvable`);
  }

  return resultat;
}

async function suggererAdresses(corps) {
  const texte = nettoyer(corps?.texte);
  if (texte.length < LONGUEUR_MIN || texte.length > LONGUEUR_MAX) return [];

  const adresses = await ignClient.chercherAdresses(texte, NB_SUGGESTIONS);
  return adresses.map((adresse) => adresse.label);
}

async function calculer(corps) {
  const [depart, arrivee] = await Promise.all([
    trouverAdresse(corps?.depart, 'de départ'),
    trouverAdresse(corps?.arrivee, "d'arrivée"),
  ]);

  const itineraire = await ignClient.calculerItineraire(depart.coordonnees, arrivee.coordonnees);
  if (!itineraire) {
    throw new HttpError(404, 'Aucun trajet par la route entre ces deux adresses');
  }

  return {
    depart: depart.label,
    arrivee: arrivee.label,
    distance_km: Math.round(itineraire.distance),
    duree_min: Math.round(itineraire.duree),
  };
}

module.exports = { suggererAdresses, calculer };
