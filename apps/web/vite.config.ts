// Instellingen van Vite, de tool die de website draait en bouwt.
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // Vaste poort: de server staat alleen bekende adressen toe.
  server: { port: 5173, strictPort: true },
});
