import { spawnSync } from 'node:child_process';

// Ativa a homologação somente leitura (GET em estradas.com.br) só neste processo.
const result = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ESTRADAS_STAGING: 'true',
    ESTRADAS_MAX_POSTS: process.env.ESTRADAS_MAX_POSTS ?? '50',
    // Enquetes da homologação: plugin Estradas Enquetes no WordPress de teste.
    // A partir de 01/01/2027 troque só esta variável (ou passe-a no comando).
    // Consentimento Estradas 0.5.4 já publicado na homologação.
    ESTRADAS_CONSENT_ASTRO_ORIGIN: process.env.ESTRADAS_CONSENT_ASTRO_ORIGIN ?? 'https://sosestradas.com.br',
    ESTRADAS_CONSENT_WP_ORIGIN: process.env.ESTRADAS_CONSENT_WP_ORIGIN ?? 'https://wp-homolog.sosestradas.com.br',
    ESTRADAS_POLLS_API_ORIGIN: process.env.ESTRADAS_POLLS_API_ORIGIN ?? 'https://wp-homolog.sosestradas.com.br',
  },
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
