import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://lesgaleriesdelea.fr',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (p) => !p.includes('/galeries-privees/') && !p.includes('/prive/') && !p.includes('/404') })],
  build: { format: 'directory' },
});
