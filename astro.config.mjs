// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sapfde.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    // Code blocks are styled in global.css; no syntax colours, to keep the look calm.
    syntaxHighlight: false,
  },
});
