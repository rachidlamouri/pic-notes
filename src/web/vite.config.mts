import { defineConfig } from 'vite';
import { SERVER_PORT, WEB_PORT } from '../party-plan/partyPorts';

export default defineConfig({
  root: import.meta.dirname,
  server: {
    port: WEB_PORT,
    strictPort: true,
    proxy: {
      '/socket.io': {
        target: `http://localhost:${SERVER_PORT}`,
        ws: true,
      },
    },
  },
});
