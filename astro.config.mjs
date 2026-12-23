import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://JetHair.github.io',
  base: '/anjila',
  output: 'static',
  build: {
    format: 'directory',
  },
});
