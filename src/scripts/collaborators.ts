import { experts } from '../lib/collaborators-data';
import { matchesExpert } from '../lib/collaborators';

const root = document.querySelector<HTMLElement>('.collaborators-page')!;
const search = root.querySelector<HTMLInputElement>('#collab-search')!;
const clear = root.querySelector<HTMLButtonElement>('#collab-clear-search')!;
const categoryButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-expert-category]')];
let category = 'Todos';
function filterExperts() {
  let count = 0;
  experts.forEach(expert => {
    const card = root.querySelector<HTMLElement>(`[data-expert="${expert.id}"]`)!;
    card.hidden = !matchesExpert(expert, search.value, category);
    if (!card.hidden) count++;
  });
  root.querySelector<HTMLElement>('.collab-empty')!.hidden = count !== 0;
  root.querySelector('#collab-search-status')!.textContent = `${count} ${count === 1 ? 'especialista encontrado' : 'especialistas encontrados'}.`;
  clear.hidden = !search.value;
  categoryButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.expertCategory === category)));
}
search.addEventListener('input', filterExperts); search.disabled = false;
categoryButtons.forEach(button => {
  button.addEventListener('click', () => { category = button.dataset.expertCategory!; filterExperts(); }); button.disabled = false;
});
function resetSearch() { search.value = ''; category = 'Todos'; filterExperts(); search.focus(); }
clear.addEventListener('click', resetSearch);
root.querySelector('#collab-reset')!.addEventListener('click', resetSearch);

const askDialog = root.querySelector<HTMLDialogElement>('#collab-ask-dialog')!;
const askForm = root.querySelector<HTMLFormElement>('#collab-ask-form')!;
const expertSelect = root.querySelector<HTMLSelectElement>('#collab-ask-expert')!;
const askName = root.querySelector<HTMLInputElement>('#collab-ask-name')!;
const question = root.querySelector<HTMLTextAreaElement>('#collab-ask-question')!;
root.querySelectorAll<HTMLButtonElement>('[data-profile]').forEach(button => {
  button.addEventListener('click', () => {
    const dialog = root.querySelector<HTMLDialogElement>(`#profile-${button.dataset.profile}`)!;
    dialog.showModal(); dialog.scrollTop = 0;
    dialog.querySelector<HTMLButtonElement>('[data-close-dialog]')!.focus({ preventScroll: true });
  });
  button.disabled = false;
});
root.querySelectorAll<HTMLButtonElement>('[data-ask]').forEach(button => {
  button.addEventListener('click', () => {
    const profile = button.closest<HTMLDialogElement>('dialog');
    profile?.close();
    expertSelect.value = button.dataset.ask ?? '';
    askDialog.showModal(); askName.focus();
  }); button.disabled = false;
});
root.querySelectorAll<HTMLDialogElement>('.collab-dialog').forEach(dialog => {
  dialog.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')].filter(control => control.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
  });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
});
const feedback = root.querySelector<HTMLElement>('#collab-feedback')!;
let timeout: ReturnType<typeof setTimeout>;
function notify(message: string) { clearTimeout(timeout); feedback.textContent = message; timeout = setTimeout(() => feedback.textContent = '', 7000); }
root.querySelectorAll<HTMLButtonElement>('[data-useful]').forEach(button => {
  const initial = Number(button.dataset.useful);
  button.addEventListener('click', () => {
    const selected = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(selected)); button.querySelector('span')!.textContent = String(initial + Number(selected));
    notify(selected ? 'Marcado como útil apenas nesta prévia.' : 'Marcação removida desta prévia.');
  }); button.disabled = false;
});
askName.addEventListener('input', () => askName.setCustomValidity(''));
question.addEventListener('input', () => question.setCustomValidity(''));
askForm.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of [askName, question]) {
    if (!field.value.trim()) { field.setCustomValidity('Preencha este campo.'); field.reportValidity(); return; }
  }
  const expert = experts.find(item => item.id === expertSelect.value);
  const card = document.createElement('article'); card.className = 'collab-qa-card collab-pending';
  const meta = document.createElement('div'); meta.className = 'collab-qa-meta';
  const author = document.createElement('span'); author.textContent = askName.value.trim();
  const status = document.createElement('span'); status.className = 'collab-answer-status collab-pending-status'; status.textContent = 'Aguardando resposta · teste local';
  meta.append(author, status);
  const title = document.createElement('h3'); title.textContent = `“${question.value.trim()}”`;
  const note = document.createElement('p'); note.className = 'collab-demo-note';
  note.textContent = `Direcionada a ${expert?.name ?? 'qualquer especialista'}. Simulação local: esta pergunta não foi enviada nem será respondida automaticamente.`;
  card.append(meta, title, note); root.querySelector('#collab-qa-list')!.prepend(card);
  askForm.reset(); askDialog.close();
  notify('Pergunta incluída somente nesta prévia. Nenhum dado foi enviado; recarregar apaga o teste.');
});
askForm.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLButtonElement>('input, select, textarea, button').forEach(control => control.disabled = false);
const contribute = root.querySelector<HTMLButtonElement>('#collab-contribute')!;
contribute.addEventListener('click', () => notify('O envio de propostas de colaboração ainda não está conectado nesta prévia.'));
contribute.disabled = false;
filterExperts();
