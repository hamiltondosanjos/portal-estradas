import { spawnSync } from 'node:child_process';

// Ativa a homologação somente leitura (GET em estradas.com.br) só neste processo.
const result = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ESTRADAS_STAGING: 'true',
    ESTRADAS_MAX_POSTS: process.env.ESTRADAS_MAX_POSTS ?? '50',
  },
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
