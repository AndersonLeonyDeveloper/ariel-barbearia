import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Tudo que começa com /api vai para a API Express (sem o prefixo /api).
// Assim o navegador fala só com o Vite e não há problema de CORS.
const apiTarget = process.env.API_URL ?? 'http://localhost:3000';
const proxy = {
  '/api': {
    target: apiTarget,
    changeOrigin: true,
    rewrite: (caminho: string) => caminho.replace(/^\/api/, ''),
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy },
});
