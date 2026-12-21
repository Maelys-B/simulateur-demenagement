import { useEffect, useState } from 'react';
import * as objetService from '../../services/objetService';
import * as pieceService from '../../services/pieceService';
import { OBJETS_A_EMBALLER, OBJETS_PREDEFINIS } from './listes';

export default function useInventaire({ pieces, setPieces, demenagementId }) {
  const [value, setValue] = useState('');
  const [listeObjets, setListeObjets] = useState(OBJETS_PREDEFINIS);
  const [listeEmballer, setListeEmballer] = useState(OBJETS_A_EMBALLER);
  const [persoNom, setPersoNom] = useState('');
  const [persoH, setPersoH] = useState('');
  const [persoL, setPersoL] = useState('');
  const [persol, setPersol] = useState('');
  const [persoType, setPersoType] = useState('meuble');
  const [persoCarton, setPersoCarton] = useState('petit');
  const [annonce, setAnnonce] = useState('');

  useEffect(() => {
    chargerObjetsPersonnels();
  }, []);

  async function chargerObjetsPersonnels() {
    try {
      const data = await objetService.listerPersonnels();

      const persoMeubles = data.filter((o) => o.type === 'meuble');
      const persoEmballer = data.filter((o) => o.type === 'emballer');

      setListeObjets([...OBJETS_PREDEFINIS, ...persoMeubles]);
      setListeEmballer([...OBJETS_A_EMBALLER, ...persoEmballer]);
    } catch (err) {
      console.error(err);
    }
  }

  async function ajouterPiece(e) {
    e.preventDefault();
    if (value === '') return;

    try {
      const id = await pieceService.creer(demenagementId, value);

      const nouvellePiece = { id, nom: value, objets: [], objetsAEmballer: [] };
      setPieces([nouvellePiece, ...pieces]);
      setAnnonce(`Vous avez ajouté la pièce ${value}`);
      setValue('');
    } catch (err) {
      console.error(err);
    }
  }

  async function ajouterObjet(pieceId, objetSelectionne, quantite) {
    try {
      const id = await objetService.creer({
        piece_id: pieceId,
        nom: objetSelectionne.nom,
        volume: objetSelectionne.volume,
        quantite,
        type: 'meuble',
      });

      const nouvelObjet = {
        id,
        nom: objetSelectionne.nom,
        volume: objetSelectionne.volume,
        quantite,
      };
      setPieces(
        pieces.map((piece) => {
          if (piece.id === pieceId) return { ...piece, objets: [...piece.objets, nouvelObjet] };
          return piece;
        }),
      );
      setAnnonce(`Vous avez ajouté ${objetSelectionne.nom}`);
    } catch (err) {
      console.error(err);
    }
  }

  async function ajouterObjetAEmballer(pieceId, objetAEmballerSelectionne, quantiteEmballer) {
    try {
      const id = await objetService.creer({
        piece_id: pieceId,
        nom: objetAEmballerSelectionne.nom,
        volume: objetAEmballerSelectionne.volume,
        quantite: quantiteEmballer,
        type: 'emballer',
        carton: objetAEmballerSelectionne.carton,
      });

      const nouvelObjetAEmballer = {
        id,
        nom: objetAEmballerSelectionne.nom,
        volume: objetAEmballerSelectionne.volume,
        quantite: quantiteEmballer,
        carton: objetAEmballerSelectionne.carton,
      };
      setPieces(
        pieces.map((piece) => {
          if (piece.id === pieceId)
            return { ...piece, objetsAEmballer: [...piece.objetsAEmballer, nouvelObjetAEmballer] };
          return piece;
        }),
      );
      setAnnonce(`Vous avez ajouté ${objetAEmballerSelectionne.nom} à emballer`);
    } catch (err) {
      console.error(err);
    }
  }
  async function ajouterObjetPerso() {
    const volume =
      Math.round(((Number(persoH) * Number(persoL) * Number(persol)) / 1000000) * 1000) / 1000;

    try {
      const id = await objetService.creerPersonnel({
        nom: persoNom,
        volume,
        type: persoType,
        carton: persoType === 'emballer' ? persoCarton : null,
      });

      const nouvelObjet = { id, nom: persoNom, volume };
      if (persoType === 'meuble') {
        setListeObjets([...listeObjets, nouvelObjet]);
      } else {
        setListeEmballer([...listeEmballer, { ...nouvelObjet, carton: persoCarton }]);
      }
      setAnnonce(`Vous avez ajouté ${persoNom} à la liste`);
      setPersoNom('');
      setPersoH('');
      setPersoL('');
      setPersol('');
    } catch (err) {
      console.error(err);
    }
  }

  async function supprimerPiece(pieceId, nomSupprime) {
    try {
      await pieceService.supprimer(pieceId);

      setPieces(pieces.filter((piece) => piece.id !== pieceId));
      setAnnonce(`Vous avez supprimé la pièce ${nomSupprime}`);
    } catch (err) {
      console.error(err);
    }
  }

  async function supprimerObjet(pieceId, objetID) {
    try {
      await objetService.supprimer(objetID);

      const nouvellesPieces = pieces.map((piece) => {
        if (piece.id === pieceId) {
          return { ...piece, objets: piece.objets.filter((objet) => objet.id !== objetID) };
        }
        return piece;
      });
      setPieces(nouvellesPieces);
    } catch (err) {
      console.error(err);
    }
  }

  async function supprimerObjetAEmballer(pieceId, objetID) {
    try {
      await objetService.supprimer(objetID);

      const nouvellesPieces = pieces.map((piece) => {
        if (piece.id === pieceId) {
          return {
            ...piece,
            objetsAEmballer: piece.objetsAEmballer.filter((objet) => objet.id !== objetID),
          };
        }
        return piece;
      });
      setPieces(nouvellesPieces);
    } catch (err) {
      console.error(err);
    }
  }

  return {
    value,
    setValue,
    listeObjets,
    listeEmballer,
    persoNom,
    setPersoNom,
    persoH,
    setPersoH,
    persoL,
    setPersoL,
    persol,
    setPersol,
    persoType,
    setPersoType,
    persoCarton,
    setPersoCarton,
    annonce,
    ajouterPiece,
    ajouterObjet,
    ajouterObjetAEmballer,
    ajouterObjetPerso,
    supprimerPiece,
    supprimerObjet,
    supprimerObjetAEmballer,
  };
}
