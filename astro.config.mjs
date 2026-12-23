import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://JetHair.github.io',
  base: '/anjila',
  output: 'static',
  integrations: [react()],
  build: {
    format: 'directory',
  },
});
