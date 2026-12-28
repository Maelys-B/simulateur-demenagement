import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const trajetService = require('./trajetService');

const ADRESSES = { depart: 'Place Bellecour Lyon', arrivee: 'Place du Capitole Toulouse' };

function reponse(status, donnees) {
  return { ok: status < 400, status, json: async () => donnees };
}

function geocodage(score = 0.9) {
  const adresse = {
    properties: { label: 'Adresse trouvée', score },
    geometry: { coordinates: [4.83, 45.75] },
  };
  return reponse(200, { features: [adresse] });
}

function simulerIgn(reponseGeocodage, reponseItineraire) {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (url) =>
      url.includes('/geocodage/') ? reponseGeocodage : reponseItineraire,
    );
}

describe('trajetService', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renvoie la distance et la durée arrondies', async () => {
    simulerIgn(geocodage(), reponse(200, { distance: 537.6, duration: 320.2 }));

    await expect(trajetService.calculer(ADRESSES)).resolves.toMatchObject({
      distance_km: 538,
      duree_min: 320,
    });
  });

  it("renvoie 400 sans appeler l'IGN si une adresse est vide", async () => {
    const appel = simulerIgn(geocodage());

    await expect(trajetService.calculer({ depart: '', arrivee: '' })).rejects.toMatchObject({
      status: 400,
    });
    expect(appel).not.toHaveBeenCalled();
  });

  it("renvoie 404 si l'adresse n'existe pas", async () => {
    simulerIgn(reponse(200, { features: [] }));
    await expect(trajetService.calculer(ADRESSES)).rejects.toMatchObject({ status: 404 });
  });

  it("renvoie 404 si l'adresse trouvée est trop éloignée du texte", async () => {
    simulerIgn(geocodage(0.36));
    await expect(trajetService.calculer(ADRESSES)).rejects.toMatchObject({ status: 404 });
  });

  it("renvoie 404 s'il n'y a pas de route entre les deux adresses", async () => {
    simulerIgn(geocodage(), reponse(404, {}));
    await expect(trajetService.calculer(ADRESSES)).rejects.toMatchObject({ status: 404 });
  });

  it("renvoie 503 si l'IGN est en panne", async () => {
    simulerIgn(reponse(500, {}));
    await expect(trajetService.calculer(ADRESSES)).rejects.toMatchObject({ status: 503 });
  });

  it("renvoie 503 si l'IGN ne répond pas à temps", async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new DOMException('délai', 'TimeoutError'));
    await expect(trajetService.calculer(ADRESSES)).rejects.toMatchObject({ status: 503 });
  });

  it('ne propose rien pour un texte trop court', async () => {
    const appel = simulerIgn(geocodage());

    await expect(trajetService.suggererAdresses({ texte: 'ly' })).resolves.toEqual([]);
    expect(appel).not.toHaveBeenCalled();
  });
});
