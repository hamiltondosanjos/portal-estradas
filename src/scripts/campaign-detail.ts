// Interações da página de campanha unificada "Mega-Sena no Trânsito".
// Alternador de versão (Pronta/Empresas), diálogo de ampliação, cópia do link local,
// e testes em memória para apoiadores, enquete e comentários. Nenhum dado é enviado
// e nenhum arquivo é baixado nesta prévia local.
import {
  campaignFormats,
  examplePollOptions,
  exampleComments,
  exampleSupporters,
  type KitVersion,
} from '../lib/campaign-detail-data';
import { formatFilename, pollPercentage, pollTotalVotes, validateEmail } from '../lib/campaign-detail';

const root = document.querySelector<HTMLElement>('.camp-page')!;
const feedback = root.querySelector<HTMLElement>('#camp-feedback')!;
let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

function notify(message: string) {
  clearTimeout(feedbackTimer);
  feedback.textContent = message;
  feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 6000);
}

// 1. Compartilhamento e cópia do link local
root.querySelectorAll<HTMLButtonElement>('[data-camp-share]').forEach(button => {
  button.addEventListener('click', () => {
    notify(`Compartilhamento no ${button.dataset.campShare} ainda não está conectado nesta prévia local.`);
  });
  button.disabled = false;
});

const copyLinkBtn = root.querySelector<HTMLButtonElement>('#camp-copy-link')!;
copyLinkBtn.addEventListener('click', async () => {
  const url = window.location.href;
  try {
    await navigator.clipboard.writeText(url);
    notify('Link local da campanha copiado.');
  } catch {
    notify(`Não foi possível copiar automaticamente. Endereço: ${url}`);
  }
});
copyLinkBtn.disabled = false;

// 2. Central de Downloads: alternador Versão Pronta vs Empresas
let version: KitVersion = 'ready';
const versionButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-camp-version]')];
const formatCards = [...root.querySelectorAll<HTMLElement>('[data-camp-format]')];

function applyVersion(next: KitVersion) {
  version = next;
  versionButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.campVersion === version));
  });
  formatCards.forEach(card => {
    const id = card.dataset.campFormat!;
    const format = campaignFormats.find(item => item.id === id);
    if (!format) return;
    card.querySelector<HTMLElement>('.camp-art-ready')!.hidden = version === 'brand';
    card.querySelector<HTMLElement>('.camp-art-brand')!.hidden = version !== 'brand';
    card.querySelector<HTMLElement>(`[data-camp-filename="${id}"]`)!.textContent = formatFilename(format, version);
  });
}

versionButtons.forEach(button => {
  button.addEventListener('click', () => {
    applyVersion(button.dataset.campVersion as KitVersion);
    notify(
      version === 'brand'
        ? 'Versão para Empresas selecionada: espaço [ SUA LOGO AQUI ] exibido nas 4 peças.'
        : 'Versão Pronta para Redes e Uso Pessoal selecionada.'
    );
  });
  button.disabled = false;
});

// Botões de download informam honestamente que os arquivos ainda não estão conectados
const zipBtn = root.querySelector<HTMLButtonElement>('#camp-download-zip')!;
zipBtn.addEventListener('click', () => {
  notify('Os arquivos em alta resolução (.ZIP) ainda não estão conectados nesta prévia local. Nenhum download foi iniciado.');
});
zipBtn.disabled = false;

root.querySelectorAll<HTMLButtonElement>('[data-camp-download]').forEach(button => {
  button.addEventListener('click', () => {
    const format = campaignFormats.find(item => item.id === button.dataset.campDownload);
    const fname = format ? formatFilename(format, version) : 'peça';
    notify(`O arquivo ${fname} ainda não está conectado nesta prévia local. Nenhum download foi iniciado.`);
  });
  button.disabled = false;
});

// 3. Diálogo de ampliação de arte (com foco preso e restauração)
const dialog = root.querySelector<HTMLDialogElement>('#camp-art-dialog')!;
const modalTitle = dialog.querySelector<HTMLElement>('#camp-modal-title')!;
const modalSpecs = dialog.querySelector<HTMLElement>('#camp-modal-specs')!;
const modalStage = dialog.querySelector<HTMLElement>('#camp-modal-stage')!;
const modalFilename = dialog.querySelector<HTMLElement>('#camp-modal-filename')!;
const modalBrandCheck = dialog.querySelector<HTMLInputElement>('#camp-modal-brand-check')!;
const modalDlBtn = dialog.querySelector<HTMLButtonElement>('#camp-modal-dl')!;
let activeFormatId: string | null = null;
let dialogOpener: HTMLElement | null = null;

function renderModalArt() {
  if (!activeFormatId) return;
  const format = campaignFormats.find(item => item.id === activeFormatId);
  if (!format) return;
  const ver: KitVersion = modalBrandCheck.checked ? 'brand' : 'ready';
  const template = root.querySelector<HTMLTemplateElement>(`#camp-zoom-${format.id}-${ver}`)!;
  modalStage.replaceChildren(template.content.cloneNode(true));
  modalFilename.textContent = formatFilename(format, ver);
}

function openZoom(formatId: string, trigger: HTMLElement | null) {
  const format = campaignFormats.find(item => item.id === formatId);
  if (!format) return;
  activeFormatId = formatId;
  dialogOpener = trigger;
  modalTitle.textContent = format.title;
  modalSpecs.textContent = format.specs;
  modalBrandCheck.checked = version === 'brand';
  renderModalArt();
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector<HTMLElement>('[data-camp-close]')!.focus({ preventScroll: true });
}

modalBrandCheck.addEventListener('change', renderModalArt);
modalDlBtn.addEventListener('click', () => {
  notify(`O arquivo ${modalFilename.textContent} ainda não está conectado nesta prévia local. Nenhum download foi iniciado.`);
});
dialog.querySelectorAll('[data-camp-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
dialog.addEventListener('close', () => { dialogOpener?.focus({ preventScroll: true }); dialogOpener = null; });
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) {
    dialog.close();
  }
});
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const focusable = [...dialog.querySelectorAll<HTMLElement>('button, input')]
    .filter(el => !(el as HTMLButtonElement).disabled && el.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0], last = focusable.at(-1)!;
  if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
});

root.querySelectorAll<HTMLElement>('[data-camp-zoom]').forEach(el => {
  el.addEventListener('click', () => {
    const trigger = el instanceof HTMLButtonElement
      ? el
      : el.closest('.camp-format-card')?.querySelector<HTMLButtonElement>('button[data-camp-zoom]') ?? null;
    openZoom(el.dataset.campZoom!, trigger);
  });
  if (el instanceof HTMLButtonElement) el.disabled = false;
});

// 4. Empresas e Entidades Apoiadoras (teste em memória)
const supList = root.querySelector<HTMLUListElement>('#camp-supporters-list')!;
const supCount = root.querySelector<HTMLElement>('#camp-sup-count')!;
const supForm = root.querySelector<HTMLFormElement>('#camp-supporter-form')!;
const supName = supForm.querySelector<HTMLInputElement>('#camp-sup-name')!;
const supCity = supForm.querySelector<HTMLInputElement>('#camp-sup-city')!;
const supEmail = supForm.querySelector<HTMLInputElement>('#camp-sup-email')!;
const supWhere = supForm.querySelector<HTMLSelectElement>('#camp-sup-where')!;
let supporterTotal = exampleSupporters.length;

[supName, supCity, supEmail].forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
supForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!supName.value.trim()) { supName.setCustomValidity('Informe o nome da empresa ou entidade.'); supName.reportValidity(); return; }
  if (!supCity.value.trim()) { supCity.setCustomValidity('Informe a cidade e a UF.'); supCity.reportValidity(); return; }
  if (!validateEmail(supEmail.value)) { supEmail.setCustomValidity('Informe um e-mail válido.'); supEmail.reportValidity(); return; }

  const li = document.createElement('li');
  li.className = 'camp-sup-item';
  const left = document.createElement('span');
  const strong = document.createElement('strong');
  strong.textContent = supName.value.trim();
  const citySpan = document.createElement('span');
  citySpan.className = 'camp-sup-city';
  citySpan.textContent = ` (${supCity.value.trim()})`;
  left.append(strong, citySpan);

  const tag = document.createElement('span');
  tag.className = 'camp-sup-tag is-local';
  tag.textContent = `${supWhere.value} · Teste local`;

  li.append(left, tag);
  supList.prepend(li);
  supporterTotal += 1;
  supCount.textContent = String(supporterTotal);
  const addedName = supName.value.trim();
  supForm.reset();
  notify(`Teste registrado em memória para ${addedName}. Nenhum dado foi enviado e recarregar a página limpa este teste.`);
});
supForm.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>('input, select, button').forEach(el => { el.disabled = false; });

// 5. Enquete rápida (demonstração em memória)
const pollState = examplePollOptions.map(option => ({ ...option }));
let votedId: string | null = null;
const pollTotalEl = root.querySelector<HTMLElement>('#camp-poll-total')!;
const pollButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-camp-poll]')];

function renderPoll() {
  const total = pollTotalVotes(pollState);
  pollTotalEl.textContent = votedId
    ? `${total.toLocaleString('pt-BR')} votos (teste em memória)`
    : `${total.toLocaleString('pt-BR')} votos de exemplo`;
  pollButtons.forEach(button => {
    const id = button.dataset.campPoll!;
    const option = pollState.find(item => item.id === id)!;
    const pct = votedId ? pollPercentage(option.votes, total) : 0;
    button.classList.toggle('is-selected', votedId === id);
    button.disabled = votedId !== null;
    button.querySelector<HTMLElement>('.camp-poll-fill')!.style.width = `${pct}%`;
    button.querySelector<HTMLElement>(`[data-camp-pct="${id}"]`)!.textContent = votedId ? `${pct}%` : '';
  });
}

pollButtons.forEach(button => {
  button.addEventListener('click', () => {
    if (votedId !== null) return;
    const option = pollState.find(item => item.id === button.dataset.campPoll);
    if (!option) return;
    option.votes += 1;
    votedId = option.id;
    renderPoll();
    notify('Voto registrado apenas em memória nesta prévia local.');
  });
  button.disabled = false;
});

// 6. Comentários (demonstração em memória)
const commentsList = root.querySelector<HTMLUListElement>('#camp-comments-list')!;
const commentForm = root.querySelector<HTMLFormElement>('#camp-comment-form')!;
const commentAuthor = commentForm.querySelector<HTMLInputElement>('#camp-c-author')!;
const commentText = commentForm.querySelector<HTMLTextAreaElement>('#camp-c-text')!;
const likeCounts = new Map<string, { likes: number; liked: boolean }>(
  exampleComments.map(c => [c.id, { likes: c.likes, liked: false }])
);

function attachLikeHandler(button: HTMLButtonElement, id: string) {
  button.addEventListener('click', () => {
    const state = likeCounts.get(id);
    if (!state) return;
    state.liked = !state.liked;
    state.likes += state.liked ? 1 : -1;
    button.setAttribute('aria-pressed', String(state.liked));
    button.classList.toggle('is-liked', state.liked);
    button.textContent = `Curtir (${state.likes})`;
  });
  button.disabled = false;
}

root.querySelectorAll<HTMLButtonElement>('[data-camp-like]').forEach(button => {
  attachLikeHandler(button, button.dataset.campLike!);
});

[commentAuthor, commentText].forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
commentForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!commentAuthor.value.trim()) { commentAuthor.setCustomValidity('Informe seu nome.'); commentAuthor.reportValidity(); return; }
  if (!commentText.value.trim()) { commentText.setCustomValidity('Escreva seu comentário.'); commentText.reportValidity(); return; }

  const id = `local-${Date.now()}`;
  likeCounts.set(id, { likes: 1, liked: true });

  const li = document.createElement('li');
  li.className = 'camp-comment-item';
  const top = document.createElement('div');
  top.className = 'camp-comment-top';
  const authorEl = document.createElement('span');
  authorEl.className = 'camp-comment-author';
  authorEl.textContent = commentAuthor.value.trim();
  const timeEl = document.createElement('span');
  timeEl.className = 'camp-comment-time';
  timeEl.textContent = 'Teste local · em memória';
  top.append(authorEl, timeEl);

  const p = document.createElement('p');
  p.className = 'camp-comment-text';
  p.textContent = commentText.value.trim();

  const likeBtn = document.createElement('button');
  likeBtn.type = 'button';
  likeBtn.className = 'camp-like-btn is-liked';
  likeBtn.setAttribute('aria-pressed', 'true');
  likeBtn.textContent = 'Curtir (1)';
  attachLikeHandler(likeBtn, id);

  li.append(top, p, likeBtn);
  commentsList.prepend(li);
  commentForm.reset();
  notify('Comentário adicionado apenas em memória. Nada foi enviado ao WordPress.');
});
commentForm.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement>('input, textarea, button').forEach(el => { el.disabled = false; });
