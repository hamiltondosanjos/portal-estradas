import { calculateTollPreview, corporateEmailState, formatTollCurrency } from '../lib/tolls';

const root = document.querySelector<HTMLElement>('.tolls-page')!;
const axles = root.querySelector<HTMLSelectElement>('#toll-axles')!;
const ufButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-toll-uf]')];
let selectedUf = 'Todos';
function updateTable() {
  const rows = calculateTollPreview(selectedUf, Number(axles.value));
  const body = root.querySelector('#toll-table-body')!;
  body.replaceChildren();
  rows.forEach(row => {
    const tr = document.createElement('tr'), road = document.createElement('th');
    road.scope = 'row'; road.className = 'toll-road'; road.textContent = `${row.road} (${row.uf})`; tr.append(road);
    [row.plaza, row.sentido, row.manual === null ? 'Apenas Eletrônico' : formatTollCurrency(row.manual), formatTollCurrency(row.tag)].forEach((value, index) => {
      const cell = document.createElement('td'); cell.textContent = value;
      if (index > 1) cell.className = index === 2 ? 'toll-price' : 'toll-tag-price'; tr.append(cell);
    });
    const status = document.createElement('td'), badge = document.createElement('span');
    badge.className = `toll-status toll-${row.statusClass}`; badge.textContent = row.status; status.append(badge); tr.append(status); body.append(tr);
  });
  root.querySelector('#toll-table-status')!.textContent = `${rows.length} ${rows.length === 1 ? 'praça' : 'praças'} · ${axles.value} eixos${selectedUf === 'Todos' ? '' : ` · ${selectedUf}`}`;
  root.querySelector('caption')!.textContent = `Tarifas ilustrativas para veículo com ${axles.value} eixos${selectedUf === 'Todos' ? '' : ` em ${selectedUf}`}`;
  ufButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tollUf === selectedUf)));
}
axles.addEventListener('change', updateTable); axles.disabled = false;
ufButtons.forEach(button => { button.addEventListener('click', () => { selectedUf = button.dataset.tollUf!; updateTable(); }); button.disabled = false; });

const form = root.querySelector<HTMLFormElement>('#toll-form')!;
const name = root.querySelector<HTMLInputElement>('#toll-name')!;
const company = root.querySelector<HTMLInputElement>('#toll-company')!;
const email = root.querySelector<HTMLInputElement>('#toll-email')!;
const emailFeedback = root.querySelector<HTMLElement>('#toll-email-feedback')!;
function validateEmail() {
  const result = corporateEmailState(email.value);
  email.setCustomValidity(result.kind === 'error' ? result.message : '');
  email.setAttribute('aria-invalid', String(result.kind === 'error'));
  emailFeedback.textContent = result.message; emailFeedback.dataset.kind = result.kind;
  return result.valid;
}
email.addEventListener('input', validateEmail);
[name, company].forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
form.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of [name, company]) {
    if (!field.value.trim()) { field.setCustomValidity('Preencha este campo.'); field.reportValidity(); return; }
  }
  if (!validateEmail()) { email.reportValidity(); return; }
  const success = root.querySelector<HTMLElement>('#toll-form-success')!;
  success.querySelector('p')!.textContent = `Exemplo conferido para ${name.value.trim()}, da empresa ${company.value.trim()}. Nenhum pedido, contratação ou protocolo real foi criado. Esta prévia não envia e-mails.`;
  form.reset(); validateEmail(); root.querySelector<HTMLElement>('#toll-form-container')!.hidden = true; success.hidden = false; success.querySelector<HTMLElement>('h3')!.focus();
});
form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>('input, select, button').forEach(field => field.disabled = false);
root.querySelector('#toll-form-reset')!.addEventListener('click', () => {
  root.querySelector<HTMLElement>('#toll-form-success')!.hidden = true; root.querySelector<HTMLElement>('#toll-form-container')!.hidden = false; name.focus();
});
const feedback = root.querySelector<HTMLElement>('#toll-feedback')!;
let timeout: ReturnType<typeof setTimeout>;
function notify(message: string) { clearTimeout(timeout); feedback.textContent = message; timeout = setTimeout(() => feedback.textContent = '', 6000); }
const copyEmail = root.querySelector<HTMLButtonElement>('#toll-copy-email')!;
copyEmail.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('pedagios@estradas.com.br'); notify('E-mail copiado: pedagios@estradas.com.br.'); }
  catch { notify('Não foi possível copiar automaticamente. O endereço é pedagios@estradas.com.br.'); }
}); copyEmail.disabled = false;

const dialog = root.querySelector<HTMLDialogElement>('#toll-alert-dialog')!;
const openAlert = root.querySelector<HTMLButtonElement>('#toll-open-alert')!;
openAlert.addEventListener('click', () => { dialog.showModal(); dialog.scrollTop = 0; dialog.querySelector<HTMLButtonElement>('[data-toll-close]')!.focus({ preventScroll: true }); }); openAlert.disabled = false;
dialog.querySelectorAll('[data-toll-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
dialog.addEventListener('click', event => { const rect = dialog.getBoundingClientRect(); if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close(); });
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const buttons = [...dialog.querySelectorAll<HTMLButtonElement>('button')];
  if (!event.shiftKey && document.activeElement === buttons.at(-1)) { event.preventDefault(); buttons[0].focus(); }
  else if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons.at(-1)!.focus(); }
});
root.querySelector('#toll-alert-contact')!.addEventListener('click', () => { dialog.close(); root.querySelector('#formulario-sipe')!.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); const target = root.querySelector<HTMLElement>('#toll-form-container')!.hidden ? root.querySelector<HTMLElement>('#toll-form-success h3')! : name; target.focus({ preventScroll: true }); });

