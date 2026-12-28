import { describe, expect, it } from 'vitest';
import {
  calculerBudgetPro,
  calculerBudgetSolo,
  calculerCartons,
  calculerCartonsGlobal,
  calculerTemps,
  calculerTrajet,
  calculerVolume,
  calculerVoyages,
  determinerCamion,
  determinerPersonne,
  determinerVitesse,
  formaterDuree,
} from './calculs';

describe('calculerVolume', () => {
  it('retourne 2 pour un volume à 2', () => {
    const pieces = [
      { nom: 'Salon', objets: [{ nom: 'Canapé', volume: 2, quantite: 1 }], objetsAEmballer: [] },
    ];
    expect(calculerVolume(pieces)).toBe(2);
  });

  it('retourne 0 pour un inventaire vide', () => {
    expect(calculerVolume([])).toBe(0);
  });
});

describe('determinerCamion', () => {
  it('retourne Camion 30m³ si le volume est entre 20 et 30', () => {
    expect(determinerCamion(30)).toBe('Camion 30m³');
  });
});

describe('determinerPersonne', () => {
  it('retourne 2 à 3 personnes pour un volume entre 10 et 20', () => {
    expect(determinerPersonne(15)).toBe('2 à 3 personnes');
  });
});

describe('calculerTemps', () => {
  it('retourne 3h26 avec les valeurs entrées', () => {
    const temps = calculerTemps(10, 5, 50, 1);
    expect(temps.total).toBe('3h26');
  });

  it('compte 3 voyages pour 100 m³', () => {
    expect(calculerTemps(100, 0, 50, 1).voyages).toBe(3);
  });
});

describe('determinerVitesse', () => {
  it('roule à 50 km/h en ville (≤ 50 km)', () => {
    expect(determinerVitesse(50)).toBe(50);
  });

  it('roule à 80 km/h sur route (51 à 200 km)', () => {
    expect(determinerVitesse(150)).toBe(80);
  });

  it('roule à 90 km/h sur autoroute (> 200 km)', () => {
    expect(determinerVitesse(500)).toBe(90);
  });
});

describe('calculerTrajet', () => {
  it('compte un aller simple pour un seul voyage', () => {
    expect(formaterDuree(calculerTrajet(20))).toBe('0h24');
  });

  it('ajoute 15 min de pause toutes les 2 h de conduite', () => {
    expect(formaterDuree(calculerTrajet(500))).toBe('6h03');
  });

  it('ajoute un retour et un aller par voyage supplémentaire', () => {
    expect(formaterDuree(calculerTrajet(100, 2))).toBe('4h00');
  });

  it('retourne 0 pour une distance négative', () => {
    expect(calculerTrajet(-100)).toBe(0);
  });

  it('retourne 0 pour une distance vide', () => {
    expect(calculerTrajet('')).toBe(0);
  });

  it("utilise la durée de l'IGN avec 20 % de marge et les pauses", () => {
    expect(formaterDuree(calculerTrajet(555, 1, 318))).toBe('7h07');
  });

  it("compte les allers-retours avec la durée de l'IGN", () => {
    expect(formaterDuree(calculerTrajet(20, 2, 30))).toBe('1h48');
  });

  it("revient à l'estimation par vitesse sans durée de l'IGN", () => {
    expect(calculerTrajet(20, 1, null)).toBe(calculerTrajet(20));
  });
});

describe('calculerVoyages', () => {
  it('fait un seul voyage jusqu à 40 m³', () => {
    expect(calculerVoyages(40)).toBe(1);
  });

  it('fait 2 voyages au-delà de 40 m³', () => {
    expect(calculerVoyages(41)).toBe(2);
  });

  it('fait au moins un voyage pour un inventaire vide', () => {
    expect(calculerVoyages(0)).toBe(1);
  });
});

describe('formaterDuree', () => {
  it('arrondit 1h59,9 à 2h00 et non 1h60', () => {
    expect(formaterDuree(1.999)).toBe('2h00');
  });
});

describe('calculerCartons', () => {
  it('retourne 3 grands cartons', () => {
    const pieces = [
      {
        nom: 'Salon',
        objets: [],
        objetsAEmballer: [{ nom: 'Tente (sac)', volume: 0.025, quantite: 5, carton: 'grand' }],
      },
    ];
    const resultat = calculerCartons(pieces);
    expect(resultat[0].grand.nb).toBe(3);
  });
});

describe('calculerCartonsGlobal', () => {
  it('retourne 3 grands cartons', () => {
    const pieces = [
      {
        nom: 'Salon',
        objets: [],
        objetsAEmballer: [{ nom: 'Tente (sac)', volume: 0.025, quantite: 4, carton: 'grand' }],
      },
      {
        nom: 'Cuisine',
        objets: [],
        objetsAEmballer: [
          { nom: 'Plaid / Coussins déco (lot)', volume: 0.015, quantite: 3, carton: 'grand' },
          { nom: 'Plante artificielle', volume: 0.01, quantite: 3, carton: 'grand' },
        ],
      },
    ];
    const resultat = calculerCartonsGlobal(pieces);
    expect(resultat.grand.nb).toBe(3);
  });
});

describe('calculerBudgetSolo', () => {
  it('calcule le budget solo pour un volume de 10m³ et 50km', () => {
    const budget = calculerBudgetSolo(10, 50, 20);
    expect(budget.min).toBe(142.5);
    expect(budget.max).toBe(242.5);
  });

  it('gère une distance négative sans planter', () => {
    const budget = calculerBudgetSolo(10, -50, 0);
    expect(budget.min).toBe(67.5);
  });
});

describe('calculerBudgetPro', () => {
  it('calcule le budget pro en formule standard pour 10m³ et 50km', () => {
    const budget = calculerBudgetPro(10, 50, 2, true, 'standard', true);
    expect(budget.min).toBe(625);
    expect(budget.max).toBe(1125);
  });

  it("applique la majoration si le parking n'est pas accessible", () => {
    const avecParking = calculerBudgetPro(10, 50, 2, true, 'standard', true);
    const sansParking = calculerBudgetPro(10, 50, 2, true, 'standard', false);
    expect(sansParking.min).toBeGreaterThan(avecParking.min);
  });

  it('gère un volume négatif sans planter', () => {
    const budget = calculerBudgetPro(-10, 50, 2, true, 'economique', true);
    expect(budget.min).toBe(-225);
  });
});
