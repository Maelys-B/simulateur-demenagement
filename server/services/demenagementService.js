const demenagementRepository = require('../repositories/demenagementRepository');
const historiqueDateRepository = require('../repositories/historiqueDateRepository');
const HttpError = require('../utils/HttpError');
const { versEntier, versDate, versBooleen, versTexte, versId } = require('../utils/conversions');

const INTROUVABLE = 'Erreur de chargement';
const LONGUEUR_MAX_NOM = 50;

function preparerDonnees(corps) {
  const { date_demenagement } = corps;
  const nom = String(corps.nom ?? '').trim();

  if (!nom || !date_demenagement) {
    throw new HttpError(400, 'nom et date_demenagement sont requis');
  }

  if (nom.length > LONGUEUR_MAX_NOM) {
    throw new HttpError(400, `nom ne doit pas dépasser ${LONGUEUR_MAX_NOM} caractères`);
  }

  const date = versDate(date_demenagement);
  if (!date) {
    throw new HttpError(400, 'date_demenagement invalide');
  }

  return {
    nom,
    date_demenagement: date,
    type_profil: versTexte(corps.type_profil),
    distance_km: versEntier(corps.distance_km),
    duree_min: versEntier(corps.duree_min),
    etage: versEntier(corps.etage),
    ascenseur: versBooleen(corps.ascenseur),
    parking: versBooleen(corps.parking),
    nb_personnes: versEntier(corps.nb_personnes),
    formule: versTexte(corps.formule),
    melanger_cartons: versBooleen(corps.melanger_cartons),
  };
}

function sansChampsVides(donnees) {
  return Object.fromEntries(Object.entries(donnees).filter(([, valeur]) => valeur !== null));
}

async function creer(userId, corps) {
  const donnees = sansChampsVides(preparerDonnees(corps));
  const demenagement = await demenagementRepository.creer({ ...donnees, user_id: userId });
  return demenagement.id;
}

function lister(userId) {
  return demenagementRepository.listerParUtilisateur(userId);
}

async function trouver(userId, idParam) {
  const id = versId(idParam, INTROUVABLE);
  const demenagement = await demenagementRepository.trouverParId(id, userId);

  if (!demenagement) {
    throw new HttpError(404, INTROUVABLE);
  }

  return demenagement;
}

async function listerHistorique(userId, idParam) {
  const { id } = await trouver(userId, idParam);
  return historiqueDateRepository.listerParDemenagement(id);
}

async function modifier(userId, idParam, corps) {
  const id = versId(idParam, INTROUVABLE);
  const donnees = preparerDonnees(corps);
  const { count } = await demenagementRepository.modifier(id, userId, donnees);

  if (count === 0) {
    throw new HttpError(404, INTROUVABLE);
  }
}

async function supprimer(userId, idParam) {
  const id = versId(idParam, INTROUVABLE);
  const { count } = await demenagementRepository.supprimer(id, userId);

  if (count === 0) {
    throw new HttpError(404, INTROUVABLE);
  }
}

module.exports = { creer, lister, trouver, listerHistorique, modifier, supprimer };
