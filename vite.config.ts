import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages (project site): base = '/REPOSITORY_NAME/'
export default defineConfig({
  plugins: [react()],
  base: '/dancing-mad-p4-debuff-randomizer/',
});
