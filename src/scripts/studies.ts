// Interações da Central Unificada de Estudos, Pesquisas e Dados Internacionais — SOS Estradas.
// Alternador Mortos/Feridos, busca sem acento, filtros por tema, diálogos de resumo nacional e
// internacional, cópia real de citação, formulário de imprensa (só validação) e enquete em memória.
import {
  exampleStudyPollOptions,
  internationalReports,
  nationalStudies,
  type RadarMetric,
} from '../lib/studies-data';
import { matchesStudy, studiesCountLabel } from '../lib/studies';
import { pollPercentage, pollTotalVotes, validateEmail } from '../lib/campaign-detail';

const root = document.querySelector<HTMLElement>('.std-page')!;
const feedback = root.querySelector<HTMLElement>('#std-feedback')!;
let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

function notify(message: string) {
  clearTimeout(feedbackTimer);
  feedback.textContent = message;
  feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 6000);
}

async function copyCitation(citation: string) {
  const full = `${citation} Disponível em: ${window.location.href}`;
  try {
    await navigator.clipboard.writeText(full);
    notify('Citação formatada copiada para a área de transferência.');
  } catch {
    notify(`Não foi possível copiar automaticamente. Citação: ${full}`);
  }
}

// 1. Alternador do Gráfico (Mortos vs Feridos)
const metricButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-std-metric]')];
const barsMortos = root.querySelector<HTMLElement>('#std-bars-mortos')!;
const barsFeridos = root.querySelector<HTMLElement>('#std-bars-feridos')!;

metricButtons.forEach(button => {
  button.addEventListener('click', () => {
    const metric = button.dataset.stdMetric as RadarMetric;
    barsMortos.hidden = metric !== 'mortos';
    barsFeridos.hidden = metric !== 'feridos';
    metricButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
  });
  button.disabled = false;
});

// 2. Busca e Filtros da Biblioteca Nacional
const searchInput = root.querySelector<HTMLInputElement>('#std-search-input')!;
const clearSearchBtn = root.querySelector<HTMLButtonElement>('#std-clear-search')!;
const catButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-std-cat]')];
const cards = [...root.querySelectorAll<HTMLElement>('[data-std-card]')];
const countBadge = root.querySelector<HTMLElement>('#std-count-badge')!;
const resetFiltersBtn = root.querySelector<HTMLButtonElement>('#std-reset-filters')!;
const emptyState = root.querySelector<HTMLElement>('#std-empty')!;
let activeCategory = 'Todos';

function renderLibrary() {
  let shown = 0;
  cards.forEach(card => {
    const study = nationalStudies.find(item => item.id === card.dataset.stdCard)!;
    const visible = matchesStudy(study, searchInput.value, activeCategory);
    card.hidden = !visible;
    if (visible) shown += 1;
  });
  countBadge.textContent = studiesCountLabel(shown);
  const filtered = searchInput.value.trim() !== '' || activeCategory !== 'Todos';
  resetFiltersBtn.hidden = !filtered;
  clearSearchBtn.hidden = searchInput.value === '';
  emptyState.hidden = shown > 0;
  catButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.stdCat === activeCategory)));
}

function resetLibrary() {
  searchInput.value = '';
  activeCategory = 'Todos';
  renderLibrary();
  searchInput.focus();
}

searchInput.addEventListener('input', renderLibrary);
searchInput.addEventListener('keydown', event => { if (event.key === 'Escape' && searchInput.value) { searchInput.value = ''; renderLibrary(); } });
clearSearchBtn.addEventListener('click', () => { searchInput.value = ''; renderLibrary(); searchInput.focus(); });
catButtons.forEach(btn => {
  btn.addEventListener('click', () => { activeCategory = btn.dataset.stdCat!; renderLibrary(); });
  btn.disabled = false;
});
resetFiltersBtn.addEventListener('click', resetLibrary);
root.querySelector('[data-std-reset]')!.addEventListener('click', resetLibrary);
searchInput.disabled = false;
renderLibrary();

// 3. Avisos honestos de PDF e Cópia de Citação
root.querySelectorAll<HTMLButtonElement>('[data-std-pdf]').forEach(button => {
  button.addEventListener('click', () => {
    notify(`O arquivo ${button.dataset.stdPdf} ainda não está conectado nesta prévia local. Nenhum download foi iniciado.`);
  });
  button.disabled = false;
});

root.querySelectorAll<HTMLButtonElement>('[data-std-cite]').forEach(button => {
  button.addEventListener('click', () => { copyCitation(button.dataset.stdCite!); });
  button.disabled = false;
});

// 4. Diálogos nativos (foco preso + Escape + restauração)
let dialogOpener: HTMLElement | null = null;
function openDialog(dialog: HTMLDialogElement, trigger: HTMLElement | null) {
  dialogOpener = trigger;
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector<HTMLElement>('[data-std-close]')!.focus({ preventScroll: true });
}

root.querySelectorAll<HTMLDialogElement>('dialog').forEach(dialog => {
  dialog.querySelectorAll('[data-std-close]').forEach(btn => btn.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('close', () => { dialogOpener?.focus({ preventScroll: true }); dialogOpener = null; });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) {
      dialog.close();
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll<HTMLElement>('a[href], button, input, textarea')]
      .filter(el => !(el as HTMLButtonElement).disabled && !el.hidden && el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable.at(-1)!;
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  });
});

// Diálogo 1: Resumo Executivo (Nacional ou Internacional)
const studyDialog = root.querySelector<HTMLDialogElement>('#std-study-dialog')!;
const modalBadges = studyDialog.querySelector<HTMLElement>('#std-modal-badges')!;
const modalTitle = studyDialog.querySelector<HTMLElement>('#std-modal-title')!;
const modalSummary = studyDialog.querySelector<HTMLElement>('#std-modal-summary')!;
const modalBullets = studyDialog.querySelector<HTMLUListElement>('#std-modal-bullets')!;
const modalPdfNotice = studyDialog.querySelector<HTMLElement>('#std-modal-pdf-notice')!;
const modalPdfName = studyDialog.querySelector<HTMLElement>('#std-modal-pdfname')!;
const modalCiteBtn = studyDialog.querySelector<HTMLButtonElement>('#std-modal-cite')!;
const modalPdfBtn = studyDialog.querySelector<HTMLButtonElement>('#std-modal-pdf')!;
const modalExternalLink = studyDialog.querySelector<HTMLAnchorElement>('#std-modal-external')!;
let activeCitation = '';
let activePdfName = '';

modalCiteBtn.addEventListener('click', () => {
  if (activeCitation) copyCitation(activeCitation);
});
modalPdfBtn.addEventListener('click', () => {
  if (activePdfName) notify(`O arquivo ${activePdfName} ainda não está conectado nesta prévia local. Nenhum download foi iniciado.`);
});

function setBadges(items: Array<{ text: string; variant?: 'org' | 'suggest' }>) {
  modalBadges.replaceChildren(
    ...items.map(item => {
      const span = document.createElement('span');
      span.className = item.variant === 'org' ? 'std-ibadge is-org' : item.variant === 'suggest' ? 'std-ibadge is-suggest' : 'std-ibadge';
      span.textContent = item.text;
      return span;
    }),
  );
}

root.querySelectorAll<HTMLButtonElement>('[data-std-open-national]').forEach(button => {
  button.addEventListener('click', () => {
    const study = nationalStudies.find(item => item.id === button.dataset.stdOpenNational);
    if (!study) return;
    activeCitation = study.citation;
    activePdfName = study.pdfName;
    setBadges([{ text: study.category, variant: 'org' }]);
    modalTitle.textContent = study.title;
    modalSummary.textContent = study.summary;
    modalBullets.replaceChildren(...study.bullets.map(text => { const li = document.createElement('li'); li.textContent = `• ${text}`; return li; }));
    modalPdfName.textContent = study.pdfName;
    modalPdfNotice.hidden = false;
    modalPdfBtn.hidden = false;
    modalExternalLink.hidden = true;
    openDialog(studyDialog, button);
  });
  button.disabled = false;
});

root.querySelectorAll<HTMLButtonElement>('[data-std-open-intl]').forEach(button => {
  button.addEventListener('click', () => {
    const report = internationalReports.find(item => item.id === button.dataset.stdOpenIntl);
    if (!report) return;
    activeCitation = report.citation;
    activePdfName = '';
    setBadges([
      { text: report.org, variant: report.isSuggestion ? 'suggest' : 'org' },
      { text: report.year },
      { text: report.lang },
    ]);
    modalTitle.textContent = report.title;
    modalSummary.textContent = report.summary;
    modalBullets.replaceChildren(...report.bullets.map(text => { const li = document.createElement('li'); li.textContent = `• ${text}`; return li; }));
    modalPdfNotice.hidden = true;
    modalPdfBtn.hidden = true;
    modalExternalLink.href = report.url;
    modalExternalLink.hidden = false;
    openDialog(studyDialog, button);
  });
  button.disabled = false;
});

// Diálogo 2: Imprensa / Base de Dados
const pressDialog = root.querySelector<HTMLDialogElement>('#std-press-dialog')!;
const pressFormWrap = pressDialog.querySelector<HTMLElement>('#std-press-form-wrap')!;
const pressSuccess = pressDialog.querySelector<HTMLElement>('#std-press-success')!;
const pressForm = pressDialog.querySelector<HTMLFormElement>('#std-press-form')!;
const pName = pressForm.querySelector<HTMLInputElement>('#std-p-name')!;
const pOrg = pressForm.querySelector<HTMLInputElement>('#std-p-org')!;
const pEmail = pressForm.querySelector<HTMLInputElement>('#std-p-email')!;
const pMsg = pressForm.querySelector<HTMLTextAreaElement>('#std-p-msg')!;

root.querySelectorAll<HTMLButtonElement>('[data-std-open-press]').forEach(button => {
  button.addEventListener('click', () => {
    pressFormWrap.hidden = false;
    pressSuccess.hidden = true;
    openDialog(pressDialog, button);
  });
  button.disabled = false;
});

[pName, pOrg, pEmail, pMsg].forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
pressForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!pName.value.trim()) { pName.setCustomValidity('Informe seu nome.'); pName.reportValidity(); return; }
  if (!pOrg.value.trim()) { pOrg.setCustomValidity('Informe o veículo ou instituição.'); pOrg.reportValidity(); return; }
  if (!validateEmail(pEmail.value)) { pEmail.setCustomValidity('Informe um e-mail válido.'); pEmail.reportValidity(); return; }
  if (!pMsg.value.trim()) { pMsg.setCustomValidity('Descreva a pauta ou os dados solicitados.'); pMsg.reportValidity(); return; }

  pressSuccess.querySelector('p')!.textContent = `Preenchimento conferido para ${pName.value.trim()} (${pOrg.value.trim()}). Nenhuma solicitação ou e-mail foi enviado nesta prévia local.`;
  pressForm.reset();
  pressFormWrap.hidden = true;
  pressSuccess.hidden = false;
  pressSuccess.querySelector<HTMLElement>('h2')!.focus();
});
pressForm.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement>('input, textarea, button').forEach(el => { el.disabled = false; });

// 5. Enquete + Sugestão de Pesquisa (demonstração em memória)
const pollState = exampleStudyPollOptions.map(option => ({ ...option }));
let votedId: string | null = null;
const pollTotalEl = root.querySelector<HTMLElement>('#std-poll-total')!;
const pollButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-std-poll]')];

function renderPoll() {
  const total = pollTotalVotes(pollState);
  pollTotalEl.textContent = votedId
    ? `${total.toLocaleString('pt-BR')} votos (teste em memória)`
    : `${total.toLocaleString('pt-BR')} votos de exemplo`;
  pollButtons.forEach(button => {
    const id = button.dataset.stdPoll!;
    const option = pollState.find(item => item.id === id)!;
    const pct = votedId ? pollPercentage(option.votes, total) : 0;
    button.classList.toggle('is-selected', votedId === id);
    button.disabled = votedId !== null;
    button.querySelector<HTMLElement>('.std-poll-fill')!.style.width = `${pct}%`;
    button.querySelector<HTMLElement>(`[data-std-pct="${id}"]`)!.textContent = votedId ? `${pct}%` : '';
  });
}

pollButtons.forEach(button => {
  button.addEventListener('click', () => {
    if (votedId !== null) return;
    const option = pollState.find(item => item.id === button.dataset.stdPoll);
    if (!option) return;
    option.votes += 1;
    votedId = option.id;
    renderPoll();
    notify('Voto registrado apenas em memória nesta prévia local.');
  });
  button.disabled = false;
});

const suggestForm = root.querySelector<HTMLFormElement>('#std-suggest-form')!;
const suggestInput = suggestForm.querySelector<HTMLInputElement>('#std-sug-input')!;
suggestInput.addEventListener('input', () => suggestInput.setCustomValidity(''));
suggestForm.addEventListener('submit', event => {
  event.preventDefault();
  const value = suggestInput.value.trim();
  if (!value) { suggestInput.setCustomValidity('Digite um tema para sugerir.'); suggestInput.reportValidity(); return; }
  suggestForm.reset();
  notify(`Sugestão conferida em memória: "${value.slice(0, 60)}". Nenhum dado foi enviado nesta prévia local.`);
});
suggestForm.querySelectorAll<HTMLInputElement | HTMLButtonElement>('input, button').forEach(el => { el.disabled = false; });
