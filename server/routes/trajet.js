const express = require('express');
const verifierToken = require('../middleware/verifierToken');
const trajetController = require('../controllers/trajetController');

const router = express.Router();

router.use(verifierToken);

/**
 * @swagger
 * /api/trajets:
 *   post:
 *     summary: Calcule la distance et la durée en voiture entre deux adresses (API de l'IGN)
 *     description: Les adresses ne sont pas enregistrées.
 *     tags: [Trajets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [ depart, arrivee ]
 *             properties:
 *               depart:
 *                 type: string
 *                 example: Place Bellecour Lyon
 *               arrivee:
 *                 type: string
 *                 example: Place du Capitole Toulouse
 *     responses:
 *       200:
 *         description: Adresses reconnues, distance_km et duree_min
 *       400:
 *         description: Adresse trop courte ou trop longue
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Adresse introuvable ou aucun trajet par la route
 *       503:
 *         description: API de l'IGN indisponible
 */
router.post('/', trajetController.calculer);

/**
 * @swagger
 * /api/trajets/adresses:
 *   post:
 *     summary: Propose jusqu'à 5 adresses à partir d'un texte (API de l'IGN)
 *     tags: [Trajets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [ texte ]
 *             properties:
 *               texte:
 *                 type: string
 *                 example: Place Bellecour
 *     responses:
 *       200:
 *         description: Liste d'adresses, vide si rien n'est trouvé
 *       401:
 *         description: Non authentifié
 *       503:
 *         description: API de l'IGN indisponible
 */
router.post('/adresses', trajetController.suggererAdresses);

module.exports = router;
