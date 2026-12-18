// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // A barra de desenvolvimento ocupa a mesma região dos botões de consentimento.
  devToolbar: { enabled: false },
  vite: {
    server: {
      proxy: {
        '^/consent-api/(config|events)$': {
          target: 'http://estradas-headless.local',
          changeOrigin: true,
          rewrite: path => path.replace(/^\/consent-api\//, '/wp-json/estradas-consent/v1/'),
        },
        '/community-api': {
          target: 'http://estradas-headless.local', changeOrigin: true,
          rewrite: path => path.replace(/^\/community-api/, '/wp-json/estradas-community/v1'),
        },
      },
    },
  },
});
