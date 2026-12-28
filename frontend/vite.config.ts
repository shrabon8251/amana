import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// AMANA frontend. The backend base URL comes from VITE_API_URL
// (see .env.example). No backend URL is hardcoded anywhere in src/.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
