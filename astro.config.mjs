// @ts-check
import { defineConfig } from 'astro/config';
import { consentEnvironment } from './src/lib/consent-environment.mjs';

const consent = consentEnvironment();

// https://astro.build/config
export default defineConfig({
  // A barra de desenvolvimento ocupa a mesma região dos botões de consentimento.
  devToolbar: { enabled: false },
  vite: {
    server: {
      // O WordPress valida Origin nas rotas encaminhadas.
      cors: false,
      proxy: {
        ...(consent?.useDevProxy ? {
          '^/consent-api/(config|events)$': {
            target: consent.wordpressOrigin,
            changeOrigin: true,
            rewrite: path => path.replace(/^\/consent-api\//, '/wp-json/estradas-consent/v1/'),
            configure(proxy) {
              proxy.on('proxyReq', request => {
                // Preserva Origin e Idempotency-Key e não encaminha credenciais do Astro.
                request.removeHeader('cookie');
                request.removeHeader('authorization');
              });
            },
          },
        } : {}),
        '^/polls-api/polls/[1-9][0-9]*/(status|results|votes|events)$': {
          target: 'http://estradas-headless.local',
          changeOrigin: true,
          rewrite: path => path.replace(/^\/polls-api/, '/wp-json/estradas-enquetes/v1'),
          bypass: request => {
            const host = request.headers.host ?? '';
            if (!/^(localhost|127\.0\.0\.1|\[::1\])(:[0-9]+)?$/.test(host)) return false;
            const writing = /\/(votes|events)$/.test(request.url ?? '');
            if (!writing) return request.method === 'GET' ? undefined : false;
            if (request.method !== 'POST' || request.headers.origin !== 'http://' + host
              || request.headers['content-type'] !== 'application/json') return false;
          },
          configure: proxy => {
            proxy.on('proxyReq', (outgoing, request) => {
              const cookie = request.headers.cookie?.split(';')
                .map(part => part.trim()).find(part => part.startsWith('estradas_enquetes_vid='));
              outgoing.removeHeader('authorization');
              outgoing.removeHeader('cookie');
              if (cookie && !request.url?.endsWith('/events')) outgoing.setHeader('Cookie', cookie);
            });
          },
        },
        '/community-api': {
          target: 'http://estradas-headless.local', changeOrigin: true,
          rewrite: path => path.replace(/^\/community-api/, '/wp-json/estradas-community/v1'),
        },
      },
    },
  },
});
