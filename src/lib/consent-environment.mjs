// Gera somente a integração correspondente às origens declaradas para este build.
function consentOrigin(value, staging) {
  if (!value || !/^https?:\/\/[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::[1-9][0-9]{0,4})?$/.test(value)) return null;
  try {
    const url = new URL(value);
    if (url.origin !== value || (staging && url.protocol !== 'https:')
      || ['estradas.com.br', 'www.estradas.com.br'].includes(url.hostname)) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function consentEnvironment() {
  const staging = process.env.ESTRADAS_STAGING === 'true';
  const astroOrigin = consentOrigin(process.env.ESTRADAS_CONSENT_ASTRO_ORIGIN, staging);
  const wordpressOrigin = consentOrigin(process.env.ESTRADAS_CONSENT_WP_ORIGIN, staging);
  if (process.env.ESTRADAS_DEMO === 'true' || !astroOrigin || !wordpressOrigin) return null;

  return {
    astroOrigin,
    wordpressOrigin,
    apiOrigin: staging ? wordpressOrigin : astroOrigin,
    apiBase: staging ? wordpressOrigin + '/wp-json/estradas-consent/v1' : '/consent-api',
    useDevProxy: !staging,
  };
}
