// Filtros e ampliação de peças reais, compartilhamento e interações de demonstração.
import { examplePollOptions, exampleComments } from '../lib/campaign-detail-data';
import { pollPercentage, pollTotalVotes, validateEmail } from '../lib/campaign-detail';

const root = document.querySelector<HTMLElement>('[data-campaign]')!;
const feedback = root.querySelector<HTMLElement>('#camp-feedback')!;
let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

function notify(message: string) {
  clearTimeout(feedbackTimer);
  feedback.textContent = message;
  feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 4200);
}

const copyButton = root.querySelector<HTMLButtonElement>('#camp-copy-link');
if (copyButton) {
  copyButton.disabled = false;
  copyButton.addEventListener('click', async () => {
    const source = root.dataset.campShareUrl!;
    try {
      await navigator.clipboard.writeText(source);
      notify('Link da campanha copiado.');
    } catch {
      notify(`Link da campanha: ${source}`);
    }
  });
}

const versionPanel = root.querySelector<HTMLElement>('[data-camp-versions]');
if (versionPanel) {
  const versions = [...versionPanel.querySelectorAll<HTMLButtonElement>('[data-camp-version]')];
  const cards = root.querySelectorAll<HTMLElement>('[data-camp-format]');
  versions.forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => {
      const version = button.dataset.campVersion;
      versions.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      cards.forEach(card => { card.hidden = version !== 'all' && card.dataset.campFormat !== version; });
    });
  });
  versionPanel.hidden = false;
}

const dialog = root.querySelector<HTMLDialogElement>('#camp-art-dialog')!;
if (typeof dialog.showModal === 'function') {
  const modalTitle = dialog.querySelector<HTMLElement>('#camp-modal-title')!;
  const stage = dialog.querySelector<HTMLElement>('#camp-modal-stage')!;
  let opener: HTMLAnchorElement | undefined;

  root.querySelectorAll<HTMLAnchorElement>('[data-camp-zoom]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const label = link.dataset.campZoom!;
      const img = document.createElement('img');
      img.src = link.href;
      img.alt = label;
      modalTitle.textContent = label;
      stage.replaceChildren(img);
      opener = link;
      dialog.showModal();
    });
  });
  dialog.addEventListener('close', () => {
    stage.replaceChildren();
    opener?.focus({ preventScroll: true });
    opener = undefined;
  });
}

if (root.querySelector('#camp-supporter-form')) {
  const hasExamples = root.querySelector('[data-camp-examples]') !== null;
  // 4. Empresas e Entidades Apoiadoras (teste em memória)
  const supList = root.querySelector<HTMLUListElement>('#camp-supporters-list')!;
  const supForm = root.querySelector<HTMLFormElement>('#camp-supporter-form')!;
  const supName = supForm.querySelector<HTMLInputElement>('#camp-sup-name')!;
  const supCity = supForm.querySelector<HTMLInputElement>('#camp-sup-city')!;
  const supEmail = supForm.querySelector<HTMLInputElement>('#camp-sup-email')!;
  const supWhere = supForm.querySelector<HTMLSelectElement>('#camp-sup-where')!;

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
    root.querySelector<HTMLElement>('[data-camp-support-empty]')?.setAttribute('hidden', '');
    const addedName = supName.value.trim();
    supForm.reset();
    notify(`Teste registrado em memória para ${addedName}. Nenhum dado foi enviado e recarregar a página limpa este teste.`);
  });
  supForm.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>('input, select, button').forEach(el => { el.disabled = false; });

  // 5. Enquete rápida (demonstração em memória)
  const pollState = examplePollOptions.map(option => ({ ...option, votes: hasExamples ? option.votes : 0 }));
  let votedId: string | null = null;
  const pollTotalEl = root.querySelector<HTMLElement>('#camp-poll-total')!;
  const pollButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-camp-poll]')];

  function renderPoll() {
    const total = pollTotalVotes(pollState);
    pollTotalEl.textContent = votedId
      ? `${total.toLocaleString('pt-BR')} ${total === 1 ? 'voto' : 'votos'} (teste em memória)`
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
    (hasExamples ? exampleComments : []).map(c => [c.id, { likes: c.likes, liked: false }])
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
}
