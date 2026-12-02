// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  // Cambiar por el dominio definitivo cuando exista.
  site: 'https://agroferia.example',
  // El sitio es estático; solo /api/resenas corre en el servidor (prerender = false).
  adapter: vercel(),
});
