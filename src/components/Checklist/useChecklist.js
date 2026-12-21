import { useState } from 'react';
import * as checklistService from '../../services/checklistService';

export default function useChecklist({ taches, setTaches, demenagementId }) {
  const [confirmation, setConfirmation] = useState(null);
  const [annonce, setAnnonce] = useState('');
  const [nouvelleTache, setNouvelleTache] = useState({
    titre: '',
    description: '',
    dateLimite: '',
    type: 'Demarche',
  });

  async function toggleComplete(tache) {
    try {
      await checklistService.modifier(tache.id, {
        titre: tache.titre,
        description: tache.description,
        date_limite: tache.date_limite,
        type: tache.type,
        complete: !tache.complete,
      });

      setTaches(taches.map((t) => (t.id === tache.id ? { ...t, complete: !t.complete } : t)));
    } catch (err) {
      console.error(err);
    }
  }

  async function ajouterTache() {
    if (!nouvelleTache.titre.trim() || !nouvelleTache.dateLimite) return;

    try {
      const id = await checklistService.creer({
        demenagement_id: demenagementId,
        titre: nouvelleTache.titre.trim(),
        description: nouvelleTache.description.trim(),
        date_limite: nouvelleTache.dateLimite,
        type: nouvelleTache.type,
      });

      setTaches([
        ...taches,
        {
          id,
          titre: nouvelleTache.titre.trim(),
          description: nouvelleTache.description.trim(),
          date_limite: nouvelleTache.dateLimite,
          dateEcheance: new Date(nouvelleTache.dateLimite),
          type: nouvelleTache.type,
          complete: false,
        },
      ]);

      setAnnonce(`Vous avez ajouté la tâche ${nouvelleTache.titre.trim()}`);
      setNouvelleTache({ titre: '', description: '', dateLimite: '', type: 'Demarche' });
    } catch (err) {
      console.error(err);
    }
  }

  async function supprimerTache(id, titreSupprime) {
    try {
      await checklistService.supprimer(id);

      setTaches(taches.filter((t) => t.id !== id));
      setAnnonce(`Vous avez supprimé la tâche ${titreSupprime}`);
    } catch (err) {
      console.error(err);
    }
  }

  const now = new Date();
  const tachesAffichees = [...taches]
    .map((t) => {
      const enRetard = t.dateEcheance < now;
      const enUrgence =
        !enRetard && t.dateEcheance <= new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      return { ...t, enRetard, enUrgence };
    })
    .sort((a, b) => a.dateEcheance - b.dateEcheance);

  const nbCompletes = taches.filter((t) => t.complete).length;
  const progression = taches.length > 0 ? Math.round((nbCompletes / taches.length) * 100) : 0;

  return {
    confirmation,
    setConfirmation,
    annonce,
    nouvelleTache,
    setNouvelleTache,
    toggleComplete,
    ajouterTache,
    supprimerTache,
    tachesAffichees,
    nbCompletes,
    progression,
  };
}
