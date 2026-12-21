import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Les requêtes du front vers /api/... sont transmises au backend Express
    // → aucune URL de serveur dans le code React, et pas de CORS en dev.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
