const prisma = require('../config/prisma');

function listerParDemenagement(demenagementId) {
  return prisma.historiqueDate.findMany({
    where: { demenagement_id: demenagementId },
    orderBy: { id: 'desc' },
  });
}

module.exports = { listerParDemenagement };
