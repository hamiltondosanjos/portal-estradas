export const GUIDE_INDEX_PATH = '/informacoes-das-estradas-brasileiras/';

export const GUIDE_STATE_SECTION_ID = 'informacoes-do-estado';

export function redirectGuide(destination: string): Response {
  if (!/^\/(?:[a-z0-9-]+\/)+$/.test(destination)) throw new Error('Destino inválido para o guia');

  // A prévia estática usa o HTML e o dev server pode seguir o Location.
  return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<title>Guia de Rodovias | Estradas.com.br</title>
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="refresh" content="0;url=${destination}">
<link rel="canonical" href="https://estradas.com.br${destination}">
</head><body><a href="${destination}">Abrir o Guia de Rodovias</a></body></html>`, {
    status: 301,
    headers: { Location: destination, 'Content-Type': 'text/html; charset=utf-8' },
  });
}

export function matchesGuideText(text: string, query: string): boolean {
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .toLowerCase().replace(/[^a-z0-9]/g, '');
  const searchable = normalize(text);
  return query.trim().split(/\s+/).every(term => searchable.includes(normalize(term)));
}
