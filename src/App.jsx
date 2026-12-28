import { useState } from 'react';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Calculs from './components/Calculs/Calculs';
import Checklist from './components/Checklist/Checklist';
import Comparaison from './components/Comparaison/Comparaison';
import ConfirmModal from './components/ConfirmModal/ConfirmModal';
import MesDemenagements from './components/Demenagements/MesDemenagements';
import Header from './components/Header/Header';
import Inventaire from './components/Inventaire/Inventaire';
import Navigation from './components/Navigation/Navigation';
import ProfilPopup from './components/Profil/ProfilPopup';
import ProfilPanel from './components/ProfilPanel/ProfilPanel';
import useDemenagement from './hooks/useDemenagement';
import useTheme from './hooks/useTheme';
import {
  calculerBudgetPro,
  calculerBudgetSolo,
  calculerCartons,
  calculerCartonsGlobal,
  calculerTemps,
  calculerVolume,
  calculerVolumeAEmballer,
  determinerCamion,
  determinerPersonne,
} from './utils/calculs';
import { genererPDF } from './utils/exportPDF';

function App() {
  const [estConnecte, setEstConnecte] = useState(!!localStorage.getItem('token'));
  const [pageAuth, setPageAuth] = useState('login');
  const [ongletActif, setOngletActif] = useState('inventaire');
  const [confirmation, setConfirmation] = useState(null);
  const [annonce, setAnnonce] = useState('');
  const [popupProfilOuvert, setPopupProfilOuvert] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const {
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
    selectionner: selectionnerDemenagement,
    quitter: quitterDemenagement,
    reinitialiser: reinitialiserDemenagement,
  } = useDemenagement();

  const volumeTotal = calculerVolume(pieces);
  const cartonsParPiece = calculerCartons(pieces);
  const cartonsGlobal = calculerCartonsGlobal(pieces);
  const coutCartons = cartonsParPiece.reduce(
    (acc, p) => acc + (p.petit.nb + p.standard.nb + p.grand.nb) * 1.5,
    0,
  );
  const budgetSolo = calculerBudgetSolo(volumeTotal, profil.distance, coutCartons);
  const budgetPro = calculerBudgetPro(
    volumeTotal,
    profil.distance,
    profil.etage,
    profil.ascenseur,
    formule,
    profil.parking,
  );
  const volumeAEmballer = calculerVolumeAEmballer(pieces);
  const tailleCamion = determinerCamion(volumeTotal * 1.15);
  const personneReco = determinerPersonne(volumeTotal);
  const tempsEstime = calculerTemps(
    volumeTotal,
    volumeAEmballer,
    profil.distance,
    profil.nbPersonnes,
    profil.dureeMin,
  );

  function deconnexion() {
    localStorage.removeItem('token');
    setEstConnecte(false);
    quitterDemenagement();
  }

  async function reinitialiser() {
    await reinitialiserDemenagement();
    setOngletActif('inventaire');
  }

  function exporterPDF() {
    genererPDF({
      titre,
      profil,
      pieces,
      volumeTotal,
      tailleCamion,
      personneReco,
      tempsEstime,
      cartonsGlobal,
      budgetSolo,
      budgetPro,
      taches,
    });
  }

  let contenu;

  if (!estConnecte) {
    contenu =
      pageAuth === 'login' ? (
        <Login
          onConnexion={() => setEstConnecte(true)}
          onAllerVersInscription={() => setPageAuth('register')}
        />
      ) : (
        <Register
          onInscription={() => setEstConnecte(true)}
          onAllerVersConnexion={() => setPageAuth('login')}
        />
      );
  } else if (!demenagementId) {
    contenu = (
      <MesDemenagements
        onSelectionner={selectionnerDemenagement}
        onDeconnexion={deconnexion}
        onAnnoncer={setAnnonce}
      />
    );
  } else {
    contenu = (
      <div className="app-wrapper">
        <div inert={popupProfilOuvert}>
          <Header
            demenagementId={demenagementId}
            dateEnregistree={dateEnregistree}
            titre={titre}
            setTitre={setTitre}
            dateDemenagement={profil.dateDemenagement}
            setDateDemenagement={changerDate}
            onOuvrirProfil={() => setPopupProfilOuvert(true)}
            onExporterPDF={exporterPDF}
            onReinitialiser={() =>
              setConfirmation({
                message: `Voulez-vous tout réinitialiser ?`,
                onConfirmer: () => {
                  reinitialiser();
                  setConfirmation(null);
                  setAnnonce('Vous avez réinitialisé le déménagement');
                },
              })
            }
          />
          <Navigation ongletActif={ongletActif} setOngletActif={setOngletActif} />
          <div className="app-content">
            <main className="app-main">
              {ongletActif === 'inventaire' && (
                <Inventaire pieces={pieces} setPieces={setPieces} demenagementId={demenagementId} />
              )}
              {ongletActif === 'calculs' && (
                <Calculs
                  pieces={pieces}
                  profil={profil}
                  formule={formule}
                  setFormule={setFormule}
                  melangerCartons={melangerCartons}
                  setMelangerCartons={setMelangerCartons}
                />
              )}
              {ongletActif === 'comparaison' && (
                <Comparaison budgetSolo={budgetSolo} budgetPro={budgetPro} />
              )}
              {ongletActif === 'check-list' && (
                <Checklist taches={taches} setTaches={setTaches} demenagementId={demenagementId} />
              )}
            </main>
            <ProfilPanel key={demenagementId} profil={profil} setProfil={setProfil} />
          </div>

          {confirmation && (
            <ConfirmModal
              titre="SUPPRESSION"
              message={confirmation.message}
              onConfirmer={confirmation.onConfirmer}
              onAnnuler={() => setConfirmation(null)}
            />
          )}
        </div>

        {popupProfilOuvert && (
          <ProfilPopup
            theme={theme}
            onToggleTheme={toggleTheme}
            onDeconnexion={deconnexion}
            onSelectionner={selectionnerDemenagement}
            onFermer={() => setPopupProfilOuvert(false)}
            onAnnoncer={setAnnonce}
          />
        )}
      </div>
    );
  }

  return (
    <>
      <p className="sr-only" role="status" aria-live="polite">
        {annonce}
      </p>
      {contenu}
    </>
  );
}

export default App;
