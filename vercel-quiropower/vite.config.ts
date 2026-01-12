
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import process from 'node:process';

export default defineConfig(({ mode }) => {
  // Carga las variables de entorno (.env en local, process.env en Vercel)
  const env = loadEnv(mode, process.cwd(), '');
  const apiKey = env.API_KEY || '';

  return {
    plugins: [react()],
    define: {
      // Esto reemplaza process.env.API_KEY en el código fuente con el valor real
      'process.env.API_KEY': JSON.stringify(apiKey)
    },
    build: {
      outDir: 'dist',
      sourcemap: false
    }
  };
});
