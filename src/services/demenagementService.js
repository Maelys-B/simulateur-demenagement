import requete from './api';

export function lister() {
  return requete('/demenagements');
}

export async function trouver(id) {
  const data = await requete(`/demenagements/${id}`);
  return data.demenagement ?? null;
}

export function listerHistorique(id) {
  return requete(`/demenagements/${id}/historique`);
}

export async function creer(nom, dateDemenagement) {
  const data = await requete('/demenagements', {
    method: 'POST',
    body: { nom, date_demenagement: dateDemenagement },
  });
  return data.id;
}

export function modifier(id, champs) {
  return requete(`/demenagements/${id}`, { method: 'PUT', body: champs });
}

export function sauvegarder(id, { titre, profil, formule, melangerCartons }) {
  return modifier(id, {
    nom: titre,
    date_demenagement: profil.dateDemenagement,
    type_profil: profil.type,
    distance_km: profil.distance,
    duree_min: profil.dureeMin,
    etage: profil.etage,
    ascenseur: profil.ascenseur,
    parking: profil.parking,
    nb_personnes: profil.nbPersonnes,
    formule,
    melanger_cartons: melangerCartons,
  });
}

export function supprimer(id) {
  return requete(`/demenagements/${id}`, { method: 'DELETE' });
}
