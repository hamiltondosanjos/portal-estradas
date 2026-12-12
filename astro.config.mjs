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
