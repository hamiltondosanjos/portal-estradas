// O laboratório mede somente a execução do carregador neste documento.
const script = document.currentScript;
if (script?.dataset.estradasGtm === 'simulation') {
  const count = Number(document.documentElement.dataset.estradasGtmSimulations || '0');
  document.documentElement.dataset.estradasGtmSimulations = String(count + 1);
}
