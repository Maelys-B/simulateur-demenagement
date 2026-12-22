import { TACHES_PREDEFINIES } from '../utils/checklist';
import requete from './api';

const JOURS_AVANT_PAR_TITRE = new Map(TACHES_PREDEFINIES.map((t) => [t.titre, t.joursAvant]));

export function calculerDateLimite(dateDemenagement, joursAvant) {
  const date = new Date(dateDemenagement);
  if (Number.isNaN(date.getTime())) return null;
  date.setUTCDate(date.getUTCDate() - joursAvant);
  return date.toISOString().slice(0, 10);
}

export function recalculerTachesPredefinies(taches, dateDemenagement) {
  return taches.map((tache) => {
    const joursAvant = JOURS_AVANT_PAR_TITRE.get(tache.titre);
    if (joursAvant === undefined) return tache;

    const dateLimite = calculerDateLimite(dateDemenagement, joursAvant);
    if (!dateLimite) return tache;

    return { ...tache, date_limite: dateLimite, dateEcheance: new Date(dateLimite) };
  });
}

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
    TACHES_PREDEFINIES.map((tache) =>
      creer({
        demenagement_id: demenagementId,
        titre: tache.titre,
        description: tache.description,
        date_limite: calculerDateLimite(dateDemenagement, tache.joursAvant),
        type: tache.type,
      }),
    ),
  );
}

export function sauvegarderTachesPredefinies(taches) {
  return Promise.all(
    taches
      .filter((tache) => JOURS_AVANT_PAR_TITRE.has(tache.titre))
      .map((tache) =>
        modifier(tache.id, {
          titre: tache.titre,
          description: tache.description,
          date_limite: tache.date_limite,
          type: tache.type,
          complete: tache.complete,
        }),
      ),
  );
}
