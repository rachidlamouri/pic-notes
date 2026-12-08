import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { SERVER_PORT, WEB_PORT } from '../party-plan/partyPorts';

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  server: {
    port: WEB_PORT,
    strictPort: true,
    proxy: {
      '/api': {
        target: `http://localhost:${SERVER_PORT}`,
      },
      '/socket.io': {
        target: `http://localhost:${SERVER_PORT}`,
        ws: true,
      },
    },
  },
});
