// Interações da página "Pergunte a Quem Entende — Transporte de Veículos".
// Comparativo interativo, checklist com medidor de segurança, dúvidas em memória (textContent),
// filtro/carregar mais do acervo e diálogo nativo de prévia. Sem innerHTML e sem envio externo.
import {
  archiveGuides,
  checklistItems,
  exampleDoubts,
  type TransportType,
} from '../lib/ask-expert-data';
import { getTransportComparison, safetyMeterState } from '../lib/ask-expert';

const root = document.querySelector<HTMLElement>('.ask-page')!;
const feedback = root.querySelector<HTMLElement>('#ask-feedback')!;
let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

function notify(message: string) {
  clearTimeout(feedbackTimer);
  feedback.textContent = message;
  feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 6000);
}

// 1. Áudio: informa honestamente ausência de gravação nesta prévia
const audioBtn = root.querySelector<HTMLButtonElement>('#ask-audio-btn')!;
audioBtn.addEventListener('click', () => {
  notify('A gravação em áudio desta orientação ainda não está conectada nesta prévia local.');
});
audioBtn.disabled = false;

// 2. Comparativo Pranchinha / Pranchona / Cegonha
const compareButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-ask-compare]')];
const cmpIdeal = root.querySelector<HTMLElement>('#ask-cmp-ideal')!;
const cmpCapacity = root.querySelector<HTMLElement>('#ask-cmp-capacity')!;
const cmpSafety = root.querySelector<HTMLElement>('#ask-cmp-safety')!;

compareButtons.forEach(button => {
  button.addEventListener('click', () => {
    const key = button.dataset.askCompare as TransportType;
    const data = getTransportComparison(key);
    cmpIdeal.textContent = data.ideal;
    cmpCapacity.textContent = data.capacity;
    cmpSafety.textContent = data.safety;
    compareButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
  });
  button.disabled = false;
});

// 3. Checklist Interativo de Contratação Segura
const checkboxes = [...root.querySelectorAll<HTMLInputElement>('[data-ask-check]')];
const meterScore = root.querySelector<HTMLElement>('#ask-meter-score')!;
const meterFill = root.querySelector<HTMLElement>('#ask-meter-fill')!;
const meterFeedback = root.querySelector<HTMLElement>('#ask-meter-feedback')!;

function updateMeter() {
  let checked = 0;
  checkboxes.forEach(cb => {
    const item = cb.closest<HTMLElement>('.ask-check-item');
    if (cb.checked) {
      checked += 1;
      item?.classList.add('is-checked');
    } else {
      item?.classList.remove('is-checked');
    }
  });
  const state = safetyMeterState(checked, checklistItems.length);
  meterScore.textContent = state.scoreLabel;
  meterFill.style.width = `${state.percent}%`;
  meterFill.dataset.tone = state.tone;
  meterFeedback.textContent = state.feedback;
}

checkboxes.forEach(cb => {
  cb.addEventListener('change', updateMeter);
  cb.disabled = false;
});
updateMeter();

// 4. Dúvidas e Respostas (demonstração em memória)
let doubtsTotal = exampleDoubts.length;
const topDoubtsEl = root.querySelector<HTMLElement>('#ask-top-doubts')!;
const qaList = root.querySelector<HTMLUListElement>('#ask-qa-list')!;
const qaForm = root.querySelector<HTMLFormElement>('#ask-qa-form')!;
const qaName = qaForm.querySelector<HTMLInputElement>('#ask-qa-name')!;
const qaCat = qaForm.querySelector<HTMLSelectElement>('#ask-qa-cat')!;
const qaText = qaForm.querySelector<HTMLTextAreaElement>('#ask-qa-text')!;

const usefulState = new Map<string, { count: number; voted: boolean }>(
  exampleDoubts.map(item => [item.id, { count: item.useful, voted: false }])
);

function attachUseful(button: HTMLButtonElement, id: string) {
  button.addEventListener('click', () => {
    const state = usefulState.get(id);
    if (!state) return;
    state.voted = !state.voted;
    state.count += state.voted ? 1 : -1;
    button.setAttribute('aria-pressed', String(state.voted));
    button.classList.toggle('is-voted', state.voted);
    button.textContent = `Útil (${state.count})`;
  });
  button.disabled = false;
}

root.querySelectorAll<HTMLButtonElement>('[data-ask-useful]').forEach(button => {
  attachUseful(button, button.dataset.askUseful!);
});

[qaName, qaText].forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
qaForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!qaName.value.trim()) { qaName.setCustomValidity('Informe seu nome.'); qaName.reportValidity(); return; }
  if (!qaText.value.trim()) { qaText.setCustomValidity('Escreva sua pergunta.'); qaText.reportValidity(); return; }

  const id = `local-${Date.now()}`;
  usefulState.set(id, { count: 1, voted: true });

  const li = document.createElement('li');
  li.className = 'ask-qa-item';

  const top = document.createElement('div');
  top.className = 'ask-qa-top';
  const user = document.createElement('span');
  user.className = 'ask-qa-user';
  const strong = document.createElement('strong');
  strong.textContent = qaName.value.trim();
  user.append(strong, ` • ${qaCat.value}`);

  const status = document.createElement('span');
  status.className = 'ask-qa-status is-pending';
  status.textContent = 'Teste local · em memória';
  top.append(user, status);

  const q = document.createElement('h4');
  q.className = 'ask-qa-question';
  q.textContent = `“${qaText.value.trim()}”`;

  const ans = document.createElement('div');
  ans.className = 'ask-qa-answer';
  const p = document.createElement('p');
  p.textContent = 'Pergunta adicionada apenas em memória nesta prévia local. Nenhum dado foi enviado à redação e recarregar a página limpa este teste.';
  ans.append(p);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ask-useful-btn is-voted';
  btn.setAttribute('aria-pressed', 'true');
  btn.textContent = 'Útil (1)';
  attachUseful(btn, id);

  li.append(top, q, ans, btn);
  qaList.prepend(li);

  doubtsTotal += 1;
  topDoubtsEl.textContent = String(doubtsTotal);
  qaForm.reset();
  notify('Dúvida adicionada apenas em memória nesta prévia local. Nenhum dado foi enviado.');
});
qaForm.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLButtonElement>('input, select, textarea, button').forEach(el => { el.disabled = false; });

// 5. Acervo filtrável + Carregar mais + Diálogo de prévia
let activeCat = 'Todas';
let extraLoaded = false;
const catButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-ask-cat]')];
const guideCards = [...root.querySelectorAll<HTMLElement>('[data-ask-guide]')];
const loadMoreBtn = root.querySelector<HTMLButtonElement>('#ask-load-more-btn')!;

function renderArchive() {
  guideCards.forEach(card => {
    const isExtra = card.dataset.askExtra === 'true';
    const cat = card.dataset.askGuideCat!;
    const visible = (extraLoaded || !isExtra) && (activeCat === 'Todas' || cat === activeCat);
    card.hidden = !visible;
  });
  catButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.askCat === activeCat)));
}

catButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    activeCat = btn.dataset.askCat!;
    renderArchive();
  });
  btn.disabled = false;
});

loadMoreBtn.addEventListener('click', () => {
  if (extraLoaded) return;
  extraLoaded = true;
  renderArchive();
  loadMoreBtn.textContent = 'Todas as orientações carregadas';
  loadMoreBtn.disabled = true;
  notify('Mais 2 orientações de exemplo carregadas no acervo.');
});
loadMoreBtn.disabled = false;

// Diálogo de prévia do acervo (foco preso + Escape + restauração)
const dialog = root.querySelector<HTMLDialogElement>('#ask-guide-dialog')!;
const dialogCat = dialog.querySelector<HTMLElement>('#ask-dialog-cat')!;
const dialogTitle = dialog.querySelector<HTMLElement>('#ask-dialog-title')!;
const dialogDesc = dialog.querySelector<HTMLElement>('#ask-dialog-desc')!;
let dialogOpener: HTMLElement | null = null;

function openGuideDialog(id: string, trigger: HTMLElement | null) {
  const guide = archiveGuides.find(item => item.id === id);
  if (!guide) return;
  dialogOpener = trigger;
  dialogCat.textContent = guide.cat;
  dialogTitle.textContent = guide.title;
  dialogDesc.textContent = guide.desc;
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector<HTMLElement>('[data-ask-close]')!.focus({ preventScroll: true });
}

dialog.querySelectorAll('[data-ask-close]').forEach(btn => btn.addEventListener('click', () => dialog.close()));
dialog.addEventListener('close', () => { dialogOpener?.focus({ preventScroll: true }); dialogOpener = null; });
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) {
    dialog.close();
  }
});
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const focusable = [...dialog.querySelectorAll<HTMLElement>('button')]
    .filter(el => !(el as HTMLButtonElement).disabled && el.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0], last = focusable.at(-1)!;
  if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
});

root.querySelectorAll<HTMLElement>('[data-ask-open-guide]').forEach(el => {
  el.addEventListener('click', () => {
    const trigger = el instanceof HTMLButtonElement
      ? el
      : el.closest('.ask-arch-card')?.querySelector<HTMLButtonElement>('.ask-arch-title') ?? null;
    openGuideDialog(el.dataset.askOpenGuide!, trigger);
  });
  if (el instanceof HTMLButtonElement) el.disabled = false;
});
