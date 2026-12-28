import { useEffect, useRef, useState } from 'react';
import * as checklistService from '../services/checklistService';
import * as demenagementService from '../services/demenagementService';
import * as pieceService from '../services/pieceService';
import { LONGUEUR_MAX_TITRE } from '../utils/limites';

const PROFIL_PAR_DEFAUT = {
  type: 'solo',
  distance: '',
  dureeMin: null,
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
  const [dateEnregistree, setDateEnregistree] = useState('');

  function appliquerDemenagement(d) {
    dateSauvegardee.current = d.date_demenagement.slice(0, 10);
    setTitre(d.nom.slice(0, LONGUEUR_MAX_TITRE));
    setProfil({
      type: d.type_profil || 'solo',
      distance: d.distance_km ?? '',
      dureeMin: d.duree_min ?? null,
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
    if (!titre.trim() || !profil.dateDemenagement) return;

    timeoutSauvegarde.current = setTimeout(() => {
      demenagementService
        .sauvegarder(demenagementId, { titre, profil, formule, melangerCartons })
        .then(() => setDateEnregistree(profil.dateDemenagement))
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
    try {
      await Promise.all([
        ...pieces.map((piece) => pieceService.supprimer(piece.id)),
        ...taches.map((tache) => checklistService.supprimer(tache.id)),
      ]);
      await checklistService.creerTachesPredefinies(demenagementId, profil.dateDemenagement);
    } catch (err) {
      console.error(err);
    }

    setPieces([]);
    setFormule('economique');
    setMelangerCartons(false);
    setProfil((profilActuel) => ({
      ...PROFIL_PAR_DEFAUT,
      dateDemenagement: profilActuel.dateDemenagement,
    }));
    await chargerChecklist(demenagementId);
  }

  return {
    demenagementId,
    titre,
    setTitre,
    profil,
    setProfil,
    changerDate,
    dateEnregistree,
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
