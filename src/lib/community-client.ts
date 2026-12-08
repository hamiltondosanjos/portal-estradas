let session: Promise<string> | undefined;
export async function communityRequest(path: string, data?: Record<string, unknown>) {
  if (!/^\/(session|polls\/\d+(\/vote)?|posts\/\d+\/comments(\?page=\d+)?|comments\/\d+\/reaction)$/.test(path)) throw Error('Endereço inválido.');
  let token = '';
  if (data) token = await communitySession();
  const response = await fetch(`/community-api${path}`, {
    method: data ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store',
    headers: data ? { 'Content-Type': 'application/json', 'X-Estradas-Token': token } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw Error(result?.message ?? 'Não foi possível conectar. Tente novamente.');
  return result;
}
export function communitySession(): Promise<string> {
  if (!session) session = communityRequest('/session').then(data => data.token as string).catch(error => { session = undefined; throw error; });
  return session;
}
