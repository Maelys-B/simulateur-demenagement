import requete from './api';

export async function creer(demenagementId, nom) {
  const data = await requete('/pieces', {
    method: 'POST',
    body: { demenagement_id: demenagementId, nom },
  });
  return data.id;
}

export function supprimer(id) {
  return requete(`/pieces/${id}`, { method: 'DELETE' });
}

export async function chargerInventaire(demenagementId) {
  const [pieces, objets] = await Promise.all([requete('/pieces'), requete('/objets')]);

  return pieces
    .filter((p) => p.demenagement_id === demenagementId)
    .map((p) => ({
      id: p.id,
      nom: p.nom,
      objets: objets.filter((o) => o.piece_id === p.id && o.type === 'meuble'),
      objetsAEmballer: objets.filter((o) => o.piece_id === p.id && o.type === 'emballer'),
    }));
}
