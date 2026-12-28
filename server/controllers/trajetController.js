const trajetService = require('../services/trajetService');

async function suggererAdresses(req, res) {
  res.json(await trajetService.suggererAdresses(req.body));
}

async function calculer(req, res) {
  res.json(await trajetService.calculer(req.body));
}

module.exports = { suggererAdresses, calculer };
