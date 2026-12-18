// Busca, filtros e cadastro demonstrativo da vitrine. O formulário local não envia dados.
import { campaigns } from '../lib/campaigns-data';
import { matchesCampaign, resultsLabel } from '../lib/campaigns';

const root = document.querySelector<HTMLElement>('.sos-page')!;
const search = root.querySelector<HTMLInputElement>('#sos-search')!;
const clearSearch = root.querySelector<HTMLButtonElement>('#sos-clear-search')!;
const pills = [...root.querySelectorAll<HTMLButtonElement>('[data-sos-category]')];
const cards = [...root.querySelectorAll<HTMLElement>('[data-sos-card]')];
const results = root.querySelector<HTMLElement>('#sos-results')!;
const resetFilters = root.querySelector<HTMLButtonElement>('#sos-reset-filters')!;
const empty = root.querySelector<HTMLElement>('#sos-empty')!;
let category = 'Todas';

function render() {
  let shown = 0;
  cards.forEach(card => {
    const campaign = campaigns.find(item => item.id === card.dataset.sosCard)!;
    const visible = matchesCampaign(campaign, search.value, category);
    card.hidden = !visible;
    if (visible) shown += 1;
  });
  results.textContent = resultsLabel(shown, campaigns.length);
  const filtered = search.value.trim() !== '' || category !== 'Todas';
  resetFilters.hidden = !filtered;
  clearSearch.hidden = search.value === '';
  empty.hidden = shown > 0;
  pills.forEach(pill => pill.setAttribute('aria-pressed', String(pill.dataset.sosCategory === category)));
}

function reset() {
  search.value = '';
  category = 'Todas';
  render();
  search.focus();
}

search.addEventListener('input', render);
search.addEventListener('keydown', event => { if (event.key === 'Escape' && search.value) { search.value = ''; render(); } });
clearSearch.addEventListener('click', () => { search.value = ''; render(); search.focus(); });
pills.forEach(pill => pill.addEventListener('click', () => { category = pill.dataset.sosCategory!; render(); }));
resetFilters.addEventListener('click', reset);
root.querySelector('[data-sos-reset]')!.addEventListener('click', reset);

// Diálogos nativos com ciclo de foco e restauração do foco ao fechar.
let opener: HTMLElement | null = null;
function openDialog(dialog: HTMLDialogElement, trigger: HTMLElement | null) {
  opener = trigger;
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector<HTMLElement>('[data-sos-close]')!.focus({ preventScroll: true });
}
root.querySelectorAll<HTMLDialogElement>('dialog').forEach(dialog => {
  dialog.querySelectorAll('[data-sos-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('close', () => { opener?.focus({ preventScroll: true }); opener = null; });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll<HTMLElement>('button, input, select')]
      .filter(element => !(element as HTMLButtonElement).disabled && element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable.at(-1)!;
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  });
});

const support = root.querySelector<HTMLDialogElement>('#sos-support-dialog')!;
const form = support.querySelector<HTMLFormElement>('#sos-support-form')!;
const company = form.querySelector<HTMLInputElement>('#sos-company')!;
const email = form.querySelector<HTMLInputElement>('#sos-email')!;
const formWrap = support.querySelector<HTMLElement>('#sos-support-form-wrap')!;
const success = support.querySelector<HTMLElement>('#sos-support-success')!;
const openSupport = root.querySelector<HTMLButtonElement>('#sos-open-support')!;
openSupport.addEventListener('click', () => { formWrap.hidden = false; success.hidden = true; openDialog(support, openSupport); });
openSupport.disabled = false;
[company, email].forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!company.value.trim()) { company.setCustomValidity('Informe o nome da empresa ou entidade.'); company.reportValidity(); return; }
  email.value = email.value.trim();
  if (!email.value || !email.checkValidity()) { email.setCustomValidity('Informe um e-mail válido.'); email.reportValidity(); return; }
  success.querySelector('p')!.textContent = `Preenchimento conferido para ${company.value.trim()}. Nenhum cadastro foi criado e nenhum dado foi enviado: o cadastro de apoiadores ainda não está conectado nesta prévia local.`;
  form.reset();
  formWrap.hidden = true;
  success.hidden = false;
  success.querySelector<HTMLElement>('h2')!.focus();
});
form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>('input, select, button').forEach(field => { field.disabled = false; });

search.disabled = false;
pills.forEach(pill => { pill.disabled = false; });
render();
