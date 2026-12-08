// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  vite: {
    server: {
      proxy: {
        '/community-api': {
          target: 'http://estradas-headless.local', changeOrigin: true,
          rewrite: path => path.replace(/^\/community-api/, '/wp-json/estradas-community/v1'),
        },
      },
    },
  },
});
