import {
  PRIX_CARTONS,
  calculerBudgetPro,
  calculerBudgetSolo,
  calculerCartons,
  calculerCartonsGlobal,
  calculerTemps,
  calculerVolume,
  calculerVolumeAEmballer,
  determinerCamion,
  determinerPersonne,
} from '../../utils/calculs';

export default function useCalculs({ pieces, profil, formule, melangerCartons }) {
  const volumeTotal = calculerVolume(pieces);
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
  const cartonsParPiece = calculerCartons(pieces);
  const cartonsGlobal = calculerCartonsGlobal(pieces);

  const coutCartons = melangerCartons
    ? cartonsGlobal.petit.nb * PRIX_CARTONS.petit +
      cartonsGlobal.standard.nb * PRIX_CARTONS.standard +
      cartonsGlobal.grand.nb * PRIX_CARTONS.grand
    : cartonsParPiece.reduce(
        (acc, p) =>
          acc +
          p.petit.nb * PRIX_CARTONS.petit +
          p.standard.nb * PRIX_CARTONS.standard +
          p.grand.nb * PRIX_CARTONS.grand,
        0,
      );

  const totalCartons = melangerCartons
    ? {
        petit: cartonsGlobal.petit.nb,
        standard: cartonsGlobal.standard.nb,
        grand: cartonsGlobal.grand.nb,
      }
    : {
        petit: cartonsParPiece.reduce((acc, p) => acc + p.petit.nb, 0),
        standard: cartonsParPiece.reduce((acc, p) => acc + p.standard.nb, 0),
        grand: cartonsParPiece.reduce((acc, p) => acc + p.grand.nb, 0),
      };
  const budgetSolo = calculerBudgetSolo(volumeTotal, profil.distance, coutCartons);
  const budgetPro = calculerBudgetPro(
    volumeTotal,
    profil.distance,
    profil.etage,
    profil.ascenseur,
    formule,
    profil.parking,
  );

  return {
    volumeTotal,
    tailleCamion,
    personneReco,
    tempsEstime,
    cartonsParPiece,
    coutCartons,
    totalCartons,
    budgetSolo,
    budgetPro,
  };
}
