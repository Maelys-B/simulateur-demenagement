import { createRequire } from 'node:module';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const demenagementRepository = require('../repositories/demenagementRepository');
const historiqueDateRepository = require('../repositories/historiqueDateRepository');
const demenagementService = require('./demenagementService');

describe('listerHistorique', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renvoie l'historique d'un déménagement de l'utilisateur", async () => {
    const historique = [{ id: 1 }];
    vi.spyOn(demenagementRepository, 'trouverParId').mockResolvedValue({ id: 3 });
    vi.spyOn(historiqueDateRepository, 'listerParDemenagement').mockResolvedValue(historique);

    await expect(demenagementService.listerHistorique(6, '3')).resolves.toEqual(historique);
    expect(demenagementRepository.trouverParId).toHaveBeenCalledWith(3, 6);
  });

  it("renvoie 404 sans lire l'historique si le déménagement n'est pas à l'utilisateur", async () => {
    vi.spyOn(demenagementRepository, 'trouverParId').mockResolvedValue(null);
    const lister = vi.spyOn(historiqueDateRepository, 'listerParDemenagement');

    await expect(demenagementService.listerHistorique(6, '3')).rejects.toMatchObject({
      status: 404,
    });
    expect(lister).not.toHaveBeenCalled();
  });
});
