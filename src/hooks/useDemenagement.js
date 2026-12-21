import { useEffect, useRef, useState } from 'react';
import * as checklistService from '../services/checklistService';
import * as demenagementService from '../services/demenagementService';
import * as pieceService from '../services/pieceService';
import { TACHES_PREDEFINIES } from '../utils/checklist';

const TITRES_TACHES_PREDEFINIES = new Set(TACHES_PREDEFINIES.map((t) => t.titre));

const PROFIL_PAR_DEFAUT = {
  type: 'solo',
  distance: '',
  etage: '',
  ascenseur: false,
  parking: false,
  nbPersonnes: 1,
};

export default function useDemenagement() {
  const [demenagementId, setDemenagementId] = useState(
    () => localStorage.getItem('demenagementId') || '',
  );
  const [titre, setTitre] = useState('Mon déménagement');
  const [pieces, setPieces] = useState([]);
  const [taches, setTaches] = useState([]);
  const [formule, setFormule] = useState('economique');
  const [melangerCartons, setMelangerCartons] = useState(false);
  const [profil, setProfil] = useState({
    ...PROFIL_PAR_DEFAUT,
    dateDemenagement: new Date().toISOString().split('T')[0],
  });

  const dateSauvegardee = useRef(null);

  function appliquerDemenagement(d) {
    dateSauvegardee.current = d.date_demenagement.slice(0, 10);
    setTitre(d.nom);
    setProfil({
      type: d.type_profil || 'solo',
      distance: d.distance_km ?? '',
      etage: d.etage ?? '',
      ascenseur: !!d.ascenseur,
      parking: !!d.parking,
      nbPersonnes: d.nb_personnes ?? 1,
      dateDemenagement: d.date_demenagement.slice(0, 10),
    });
    setFormule(d.formule || 'economique');
    setMelangerCartons(!!d.melanger_cartons);
  }

  async function chargerInventaire(id) {
    try {
      setPieces(await pieceService.chargerInventaire(id));
    } catch (err) {
      console.error(err);
    }
  }

  async function chargerChecklist(id) {
    try {
      setTaches(await checklistService.lister(id));
    } catch (err) {
      console.error(err);
    }
  }

  function changerDate(date) {
    setProfil((profilActuel) => ({ ...profilActuel, dateDemenagement: date }));
    setTaches((tachesActuelles) =>
      checklistService.recalculerTachesPredefinies(tachesActuelles, date),
    );
  }

  function quitter() {
    localStorage.removeItem('demenagementId');
    setDemenagementId('');
  }

  function selectionner(d) {
    setDemenagementId(d.id);
    localStorage.setItem('demenagementId', d.id);
    appliquerDemenagement(d);
    chargerInventaire(d.id);
    chargerChecklist(d.id);
  }

  useEffect(() => {
    if (!demenagementId) return;

    demenagementService
      .trouver(demenagementId)
      .then((demenagement) => {
        if (!demenagement) {
          quitter();
          return;
        }
        appliquerDemenagement(demenagement);
        chargerInventaire(demenagement.id);
        chargerChecklist(demenagement.id);
      })
      .catch(quitter);
  }, []);

  const chargeInitiale = useRef(true);
  const timeoutSauvegarde = useRef(null);

  useEffect(() => {
    if (!demenagementId) return;

    if (chargeInitiale.current) {
      chargeInitiale.current = false;
      return;
    }

    clearTimeout(timeoutSauvegarde.current);
    timeoutSauvegarde.current = setTimeout(() => {
      demenagementService
        .sauvegarder(demenagementId, { titre, profil, formule, melangerCartons })
        .catch(console.error);

      const date = profil.dateDemenagement;
      if (date !== dateSauvegardee.current && checklistService.calculerDateLimite(date, 0)) {
        dateSauvegardee.current = date;
        checklistService.sauvegarderTachesPredefinies(taches).catch(console.error);
      }
    }, 1000);

    return () => clearTimeout(timeoutSauvegarde.current);
  }, [titre, profil, formule, melangerCartons]);

  async function reinitialiser() {
    const tachesPerso = taches.filter((tache) => !TITRES_TACHES_PREDEFINIES.has(tache.titre));

    try {
      await Promise.all([
        ...pieces.map((piece) => pieceService.supprimer(piece.id)),
        ...tachesPerso.map((tache) => checklistService.supprimer(tache.id)),
      ]);
    } catch (err) {
      console.error(err);
    }

    setPieces([]);
    setFormule('economique');
    setMelangerCartons(false);
    setTaches(taches.filter((tache) => TITRES_TACHES_PREDEFINIES.has(tache.titre)));
    setProfil((profilActuel) => ({
      ...PROFIL_PAR_DEFAUT,
      dateDemenagement: profilActuel.dateDemenagement,
    }));
  }

  return {
    demenagementId,
    titre,
    setTitre,
    profil,
    setProfil,
    changerDate,
    pieces,
    setPieces,
    taches,
    setTaches,
    formule,
    setFormule,
    melangerCartons,
    setMelangerCartons,
    selectionner,
    quitter,
    reinitialiser,
  };
}
