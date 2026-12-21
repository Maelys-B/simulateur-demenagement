import { TACHES_PREDEFINIES } from '../utils/checklist';
import requete from './api';

export async function lister(demenagementId) {
  const taches = await requete('/checklist');
  return taches
    .filter((t) => t.demenagement_id === demenagementId)
    .map((t) => ({ ...t, dateEcheance: new Date(t.date_limite) }));
}

export async function creer(champs) {
  const data = await requete('/checklist', { method: 'POST', body: champs });
  return data.id;
}

export function modifier(id, champs) {
  return requete(`/checklist/${id}`, { method: 'PUT', body: champs });
}

export function supprimer(id) {
  return requete(`/checklist/${id}`, { method: 'DELETE' });
}

export function creerTachesPredefinies(demenagementId, dateDemenagement) {
  return Promise.all(
    TACHES_PREDEFINIES.map((tache) => {
      const dateLimite = new Date(dateDemenagement);
      dateLimite.setDate(dateLimite.getDate() - tache.joursAvant);

      return creer({
        demenagement_id: demenagementId,
        titre: tache.titre,
        description: tache.description,
        date_limite: dateLimite.toISOString().slice(0, 10),
        type: tache.type,
      });
    }),
  );
}
