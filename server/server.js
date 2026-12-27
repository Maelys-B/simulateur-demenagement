require('dotenv').config();
const app = require('./app');

if (!process.env.FRONT_URL) {
  throw new Error('FRONT_URL est manquante dans le fichier .env');
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
