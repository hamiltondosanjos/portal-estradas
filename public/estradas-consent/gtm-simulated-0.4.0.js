// O simulador envia apenas requisições locais para o próprio arquivo estático.
(() => {
  const script = document.currentScript;
  if (script?.dataset.estradasGtm !== 'simulation') return;
  const count = Number(document.documentElement.dataset.estradasGtmSimulations || '0');
  document.documentElement.dataset.estradasGtmSimulations = String(count + 1);

  function collect(event) {
    const gate = window.dataLayer.findLast(entry => typeof entry?.estradas_analytics_allowed === 'boolean');
    if (!gate?.estradas_analytics_allowed || window['ga-disable-' + script.dataset.measurementId]) return;
    const endpoint = new URL(script.src);
    endpoint.searchParams.set('simulated-collect', event);
    void fetch(endpoint, { cache: 'no-store', credentials: 'omit', keepalive: true }).catch(() => {});
  }
  collect('page_view');
  window.addEventListener('estradas:simulate-analytics', () => collect('engagement'));
  window.addEventListener('pagehide', () => collect('pagehide'));
})();
