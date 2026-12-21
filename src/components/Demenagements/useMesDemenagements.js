import { useEffect, useState } from 'react';
import * as checklistService from '../../services/checklistService';
import * as demenagementService from '../../services/demenagementService';

export default function useMesDemenagements({ onSelectionner, onAnnoncer }) {
  const [demenagements, setDemenagements] = useState([]);
  const [erreur, setErreur] = useState('');
  const [nom, setNom] = useState('');
  const [dateDemenagement, setDateDemenagement] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [annonce, setAnnonce] = useState('');

  useEffect(() => {
    chargerDemenagements();
  }, []);

  async function chargerDemenagements() {
    try {
      setDemenagements(await demenagementService.lister());
    } catch (err) {
      setErreur(err.message);
    }
  }

  async function creerDemenagement(e) {
    e.preventDefault();

    try {
      const id = await demenagementService.creer(nom, dateDemenagement);
      await checklistService.creerTachesPredefinies(id, dateDemenagement);

      onAnnoncer?.(`Vous avez créé le déménagement ${nom}`);
      onSelectionner({
        id,
        nom,
        date_demenagement: dateDemenagement,
      });
    } catch (err) {
      setErreur(err.message);
    }
  }

  async function modifierDemenagement(id, nouveauNom, nouvelleDate, nouveauType) {
    try {
      await demenagementService.modifier(id, {
        nom: nouveauNom,
        date_demenagement: nouvelleDate,
        type_profil: nouveauType,
      });
      chargerDemenagements();
    } catch (err) {
      setErreur(err.message);
    }
  }

  async function supprimerDemenagement(id, nomSupprime) {
    try {
      await demenagementService.supprimer(id);
      chargerDemenagements();
      setAnnonce(`Vous avez supprimé le déménagement ${nomSupprime}`);
    } catch (err) {
      setErreur(err.message);
    }
  }

  return {
    demenagements,
    erreur,
    nom,
    setNom,
    dateDemenagement,
    setDateDemenagement,
    confirmation,
    setConfirmation,
    annonce,
    creerDemenagement,
    modifierDemenagement,
    supprimerDemenagement,
  };
}
