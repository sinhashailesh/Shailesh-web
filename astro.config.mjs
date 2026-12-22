import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkGfm from 'remark-gfm';
import {
  remarkCharts,
  remarkMermaid,
  remarkImagesAndTables,
} from './src/plugins/remark-enhancements.mjs';

const BASE = '/Shailesh-web';

export default defineConfig({
  site: 'https://sinhashailesh.github.io',
  base: BASE,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      // Only published pages are generated during normal production builds.
      filter: (page) => !page.includes('/draft-preview/'),
    }),
  ],
  markdown: {
    processor: unified({
      syntaxHighlight: false,
      remarkPlugins: [
        remarkGfm,
        remarkCharts,
        remarkMermaid,
        [remarkImagesAndTables, { base: BASE }],
      ],
    }),
  },
});
