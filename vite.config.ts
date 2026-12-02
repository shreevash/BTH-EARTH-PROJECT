import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves this project at /BTH-EARTH-PROJECT/
export default defineConfig({
  base: '/BTH-EARTH-PROJECT/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
