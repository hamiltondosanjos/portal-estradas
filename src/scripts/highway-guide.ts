import { guideGroups } from '../lib/highway-guide-data';
import { matchesGuideEntry, resolveGuideState } from '../lib/highway-guide';

const root = document.querySelector<HTMLElement>('.highway-guide')!;
const strip = root.querySelector<HTMLElement>('.guide-state-strip')!;
const stateSelect = root.querySelector<HTMLSelectElement>('#guide-state')!;
const stateButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-state]')];
const scrollButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-scroll]')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function updateArrows() {
  scrollButtons[0].disabled = strip.scrollLeft <= 1;
  scrollButtons[1].disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
}
function selectState(uf: string | null) {
  const state = resolveGuideState(uf), name = `${state.name} (${state.uf})`;
  stateSelect.value = state.uf;
  root.querySelector('#guide-title')!.textContent = `Rodovias e Estradas de ${name}`;
  root.querySelector('#guide-breadcrumb')!.textContent = name;
  document.title = `Rodovias e Estradas de ${name} | Estradas.com.br`;
  const preview = root.querySelector<HTMLElement>('#guide-state-preview')!;
  preview.hidden = state.uf === 'SP';
  preview.querySelector('p')!.textContent = `Simulação de ${name}: neste exemplo, os contatos e relatos abaixo continuam sendo de São Paulo (SP).`;
  stateButtons.forEach(button => {
    if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', String(button.dataset.state === state.uf));
  });
  const selected = strip.querySelector<HTMLElement>(`[data-state="${state.uf}"]`)!;
  strip.scrollTo({ left: selected.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + selected.clientWidth / 2, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  const url = new URL(location.href);
  state.uf === 'SP' ? url.searchParams.delete('uf') : url.searchParams.set('uf', state.uf);
  history.replaceState(null, '', url);
}
stateButtons.forEach(button => { button.addEventListener('click', () => selectState(button.dataset.state!)); button.disabled = false; });
stateSelect.addEventListener('change', () => selectState(stateSelect.value)); stateSelect.disabled = false;
scrollButtons.forEach(button => button.addEventListener('click', () => strip.scrollBy({ left: Number(button.dataset.scroll) * strip.clientWidth * .8, behavior: reducedMotion.matches ? 'instant' : 'smooth' })));
strip.addEventListener('scroll', updateArrows);
new ResizeObserver(updateArrows).observe(strip);
selectState(new URLSearchParams(location.search).get('uf')); updateArrows();

const input = root.querySelector<HTMLInputElement>('#highway-search')!;
const clearButton = root.querySelector<HTMLButtonElement>('#guide-clear-search')!;
const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-guide-tab]')];
const filters = [...root.querySelectorAll<HTMLButtonElement>('[data-guide-filter]')];
let activeTab = 'concessionarias', activeFilter = 'Todas';
function filterEntries() {
  let count = 0;
  guideGroups.forEach(group => {
    const panel = root.querySelector<HTMLElement>(`#guide-panel-${group.id}`)!;
    panel.hidden = group.id !== activeTab;
    group.entries.forEach(entry => {
      const card = panel.querySelector<HTMLElement>(`[data-guide-entry="${entry.id}"]`)!;
      card.hidden = !matchesGuideEntry(entry, input.value, group.id === 'concessionarias' ? activeFilter : 'Todas');
      if (!panel.hidden && !card.hidden) count++;
    });
  });
  root.querySelector('#guide-results-status')!.textContent = `Exibindo ${count} ${count === 1 ? 'resultado' : 'resultados'}`;
  root.querySelector<HTMLElement>('.guide-empty')!.hidden = count !== 0;
  root.querySelector<HTMLElement>('.guide-filter-pills')!.hidden = activeTab !== 'concessionarias';
  root.querySelector<HTMLButtonElement>('.guide-results [data-guide-reset]')!.hidden = !input.value && activeFilter === 'Todas';
  clearButton.hidden = !input.value;
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.guideFilter === activeFilter)));
}
function selectTab(button: HTMLButtonElement) {
  activeTab = button.dataset.guideTab!; activeFilter = 'Todas';
  tabs.forEach(tab => { tab.setAttribute('aria-selected', String(tab === button)); tab.tabIndex = tab === button ? 0 : -1; });
  filterEntries();
}
tabs.forEach((button, index) => {
  button.addEventListener('click', () => selectTab(button));
  button.addEventListener('keydown', event => {
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -index, End: tabs.length - 1 - index };
    if (!(event.key in offsets)) return;
    event.preventDefault(); const next = tabs[(index + offsets[event.key] + tabs.length) % tabs.length];
    selectTab(next); next.focus();
  }); button.disabled = false;
});
input.addEventListener('input', filterEntries); input.disabled = false;
function resetSearch() { input.value = ''; activeFilter = 'Todas'; filterEntries(); input.focus(); }
clearButton.addEventListener('click', resetSearch);
root.querySelectorAll('[data-guide-reset]').forEach(button => button.addEventListener('click', resetSearch));
filters.forEach(button => { button.addEventListener('click', () => { activeFilter = button.dataset.guideFilter!; filterEntries(); }); button.disabled = false; });
filterEntries();

const feedback = root.querySelector<HTMLElement>('#guide-action-feedback')!;
let feedbackTimeout: ReturnType<typeof setTimeout>;
function notify(message: string) {
  clearTimeout(feedbackTimeout); feedback.textContent = message;
  feedbackTimeout = setTimeout(() => feedback.textContent = '', 6000);
}
root.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(button.dataset.copy!); notify(`Telefone ${button.dataset.copy} copiado.`); }
    catch { notify(`Não foi possível copiar. Selecione o telefone ${button.dataset.copy} para copiá-lo manualmente.`); }
  }); button.disabled = false;
});
root.querySelectorAll<HTMLButtonElement>('[data-guide-action]').forEach(button => {
  button.addEventListener('click', () => notify(`${button.dataset.guideAction}: serviço ainda não conectado nesta prévia.`)); button.disabled = false;
});
