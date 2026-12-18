// Ponto único de configuração da API do plugin Estradas Enquetes.
//
// - ESTRADAS_POLLS_API_ORIGIN: origem do WordPress que tem o plugin (sem caminho).
//   Em 18/12/2026 a homologação usa https://wp-homolog.sosestradas.com.br
//   (definido em scripts/staging.mjs). Em 01/01/2027 a troca para o WordPress de
//   produção deve ser feita só nessa variável.
// - Sem a variável, o modo local usa o LocalWP pelo proxy /polls-api do Astro dev.
// - No modo demonstração as enquetes ficam desligadas (nenhuma consulta à rede).
import { isDemoMode, isStagingMode } from './wordpress.ts';

export const POLLS_NAMESPACE = '/wp-json/estradas-enquetes/v1';
export const LOCAL_POLLS_ORIGIN = 'http://estradas-headless.local';
export const LOCAL_POLLS_PROXY = '/polls-api';

export function parsePollsOrigin(raw: string | undefined, staging = false): string | null {
  const value = raw?.trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`ESTRADAS_POLLS_API_ORIGIN inválida: ${value}`);
  }
  const isLocal = url.origin === LOCAL_POLLS_ORIGIN;
  if (url.username || url.password || url.search || url.hash || (url.pathname !== '/' && url.pathname !== '')) {
    throw new Error('ESTRADAS_POLLS_API_ORIGIN deve conter só protocolo e domínio, sem caminho ou credenciais.');
  }
  if (url.protocol !== 'https:' && !isLocal) {
    throw new Error('ESTRADAS_POLLS_API_ORIGIN precisa usar HTTPS fora do LocalWP.');
  }
  if (staging && isLocal) {
    throw new Error('O build de homologação não pode usar o LocalWP como API de enquetes.');
  }
  return url.origin;
}

/** Origem do WordPress de enquetes para este build, ou null quando desligado. */
export function getPollsApiOrigin(): string | null {
  if (isDemoMode()) return null;
  const configured = parsePollsOrigin(process.env.ESTRADAS_POLLS_API_ORIGIN, isStagingMode());
  if (configured) return configured;
  return isStagingMode() ? null : LOCAL_POLLS_ORIGIN;
}

/** Base usada pelo build (Node) para ler enquetes públicas. */
export function pollsServerBase(origin = getPollsApiOrigin()): string | null {
  return origin ? origin + POLLS_NAMESPACE : null;
}

/**
 * Base usada pelo navegador. O LocalWP passa pelo proxy de desenvolvimento
 * (mesma origem); as demais origens são chamadas direto, com CORS e cookie
 * HttpOnly do próprio plugin (SameSite=Lax entre subdomínios do mesmo site).
 */
export function pollsClientBase(origin = getPollsApiOrigin()): string | null {
  if (!origin) return null;
  return origin === LOCAL_POLLS_ORIGIN ? LOCAL_POLLS_PROXY : origin + POLLS_NAMESPACE;
}
