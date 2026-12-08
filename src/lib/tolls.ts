import { tollPlazas, blockedDomains } from './tolls-data.ts';

export const formatTollCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export function calculateTollPreview(uf: string, axles: number) {
  if (![2, 3, 6, 9].includes(axles)) throw new Error('Quantidade de eixos inválida para a demonstração.');
  const multiply = (rate: number) => Math.round(rate * 100) * axles / 100;
  return tollPlazas.filter(plaza => uf === 'Todos' || plaza.uf === uf).map(plaza => ({
    ...plaza, manual: plaza.baseManual === null ? null : multiply(plaza.baseManual), tag: multiply(plaza.baseTag),
  }));
}

export function corporateEmailState(value: string): { valid: boolean; kind: 'empty' | 'error' | 'ok'; message: string } {
  const email = value.trim().toLowerCase();
  if (!email) return { valid: false, kind: 'empty', message: '' };
  if (!/^[^\s@]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(email)) {
    return { valid: false, kind: 'error', message: 'Digite um e-mail válido com o domínio da sua empresa.' };
  }
  const domain = email.split('@')[1];
  if (blockedDomains.some(blocked => domain === blocked || domain.endsWith(`.${blocked}`))) {
    return { valid: false, kind: 'error', message: `O domínio @${domain} é de um provedor pessoal. Use o e-mail com o domínio da empresa.` };
  }
  return { valid: true, kind: 'ok', message: 'Formato aceito nesta prévia. A titularidade do domínio não foi conferida.' };
}
