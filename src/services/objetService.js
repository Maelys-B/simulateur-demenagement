import requete from './api';

export async function creer(champs) {
  const data = await requete('/objets', { method: 'POST', body: champs });
  return data.id;
}

export function supprimer(id) {
  return requete(`/objets/${id}`, { method: 'DELETE' });
}

export function listerPersonnels() {
  return requete('/objets-personnels');
}

export async function creerPersonnel(champs) {
  const data = await requete('/objets-personnels', { method: 'POST', body: champs });
  return data.id;
}
