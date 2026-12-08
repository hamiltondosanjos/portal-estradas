import { spawnSync } from 'node:child_process';

// Ativa a demonstração só no processo iniciado por este comando.
const result = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, ESTRADAS_DEMO: 'true' },
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
