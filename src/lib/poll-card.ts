// Monta no navegador o mesmo HTML de LivePoll.astro para enquetes que surgiram
// depois do build. Todo texto vindo da API entra por textContent/atributos.
import { httpUrl, pollHref, pollStateLabels, resultsVisibilityLabels } from './poll-contract.ts';
import type { PublicPoll } from './poll-contract.ts';

type CardOptions = {
  surface: 'home' | 'hub';
  apiBase: string;
  mediaHost?: string;
  /** Só há link quando a página própria já foi gerada no build. */
  hasDetailPage: boolean;
};

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function buildPollCard(poll: PublicPoll, { surface, apiBase, mediaHost, hasDetailPage }: CardOptions): HTMLElement {
  const multiple = poll.format !== 'single' && poll.max_choices > 1;
  const headingId = `enquete-${surface}-${poll.id}`;
  const card = element('section', `poll estradas-poll estradas-poll--${poll.template}`);
  Object.assign(card.dataset, {
    livePoll: String(poll.id), apiBase, surface, template: poll.template,
    maxChoices: String(multiple ? poll.max_choices : 1), pollLive: 'true',
  });
  card.setAttribute('aria-labelledby', headingId);

  const top = element('div', 'row-between');
  const state = element('span', 'small muted', pollStateLabels[poll.status]);
  state.dataset.pollState = '';
  top.append(element('span', 'mini-label', 'Enquete'), state);

  const title = element('h3', 'estradas-poll-title', poll.question);
  title.id = headingId;
  card.append(top, title);
  if (poll.description) card.append(element('p', 'estradas-poll-description', poll.description));

  const form = element('form');
  form.dataset.pollForm = '';
  const fieldset = element('fieldset');
  fieldset.disabled = true;
  fieldset.dataset.pollChoices = '';
  if (poll.format === 'image') fieldset.classList.add('estradas-poll-with-images');
  fieldset.append(element('legend', 'small', multiple ? `Escolha até ${poll.max_choices} alternativas.` : 'Escolha uma alternativa.'));
  const options = element('div', 'poll-options');
  for (const option of poll.options) {
    const label = element('label', 'poll-option estradas-poll-option');
    const input = element('input');
    input.type = multiple ? 'checkbox' : 'radio';
    input.name = 'option';
    input.value = String(option.id);
    label.append(input);
    const image = mediaHost ? httpUrl(option.media?.url, mediaHost) : undefined;
    if (image) {
      const img = element('img');
      img.src = image;
      img.alt = option.media?.alt ?? '';
      if (option.media?.width) img.width = option.media.width;
      if (option.media?.height) img.height = option.media.height;
      img.loading = 'lazy';
      img.decoding = 'async';
      label.append(img);
    }
    label.append(element('span', '', option.label));
    options.append(label);
  }
  fieldset.append(options);
  const challenge = element('div');
  challenge.dataset.pollChallenge = '';
  challenge.hidden = true;
  const submit = element('button', 'button', 'Votar');
  submit.type = 'submit';
  submit.disabled = true;
  submit.dataset.pollSubmit = '';
  form.append(fieldset, challenge, submit);

  const feedback = element('p', 'poll-feedback small', 'Consultando a votação…');
  feedback.dataset.pollFeedback = '';
  feedback.setAttribute('role', 'status');
  const retry = element('button', 'button estradas-poll-retry', 'Atualizar enquete');
  retry.type = 'button';
  retry.hidden = true;
  retry.dataset.pollRetry = '';
  const results = element('div', 'estradas-poll-results');
  results.dataset.pollResults = '';
  results.hidden = true;
  card.append(form, feedback, element('p', 'small muted estradas-poll-visibility', resultsVisibilityLabels[poll.results_visibility]), retry, results);

  if (hasDetailPage) {
    const link = element('a', 'estradas-poll-detail', 'Ver enquete');
    link.href = pollHref(poll.slug);
    card.append(link);
  }
  return card;
}
