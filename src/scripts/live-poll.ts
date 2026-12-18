import { PollRequestError, createIdempotencyKey, createPollClient } from '../lib/poll-client';
import type { PollClient } from '../lib/poll-client';
import { isPollTemplate, pollErrorMessage, pollStateLabels, positiveId } from '../lib/poll-contract';
import type { PollStatus } from '../lib/poll-contract';
import { renderPollResults } from '../lib/poll-results';
import { renderPollChallenge } from '../lib/poll-challenge';
import { trackPoll } from '../lib/poll-analytics';

function pollMessage(status: PollStatus): string {
  if (status.has_voted && status.results_available) return 'Seu voto foi registrado. Veja o resultado parcial abaixo.';
  if (status.has_voted) return status.results_visibility === 'after_close'
    ? 'Seu voto foi registrado. Os resultados serão divulgados no encerramento.'
    : 'Seu voto foi registrado.';
  if (status.accepting_votes) {
    if (status.results_available) return 'Você pode votar. Os resultados atuais estão abaixo.';
    return status.results_visibility === 'after_close'
      ? 'Selecione sua resposta. Os resultados serão divulgados no encerramento.'
      : 'Selecione sua resposta. O resultado aparece depois do seu voto.';
  }
  if (status.status === 'scheduled') return 'A votação ainda não começou.';
  if (status.status === 'paused') return 'A votação está pausada.';
  return 'A votação foi encerrada.';
}

export function setupPoll(card: HTMLElement) {
  if (card.dataset.pollReady === 'true') return;
  card.dataset.pollReady = 'true';
  const id = Number(card.dataset.livePoll);
  const surface = card.dataset.surface;
  const template = card.dataset.template;
  if (!positiveId(id) || !isPollTemplate(template) || (surface !== 'home' && surface !== 'article' && surface !== 'hub')) return;
  let client: PollClient;
  try {
    client = createPollClient(card.dataset.apiBase ?? '');
  } catch {
    return;
  }
  const track = (event: Parameters<typeof trackPoll>[1]) => trackPoll(context, event, client.base);
  const articleId = Number(card.dataset.articleId);
  const context = { poll_id: id, surface, template, article_id: surface === 'article' && positiveId(articleId) ? articleId : undefined } as const;
  const maxChoices = Number(card.dataset.maxChoices);
  const form = card.querySelector<HTMLFormElement>('[data-poll-form]')!;
  const choices = card.querySelector<HTMLFieldSetElement>('[data-poll-choices]')!;
  const submit = card.querySelector<HTMLButtonElement>('[data-poll-submit]')!;
  const feedback = card.querySelector<HTMLElement>('[data-poll-feedback]')!;
  const stateLabel = card.querySelector<HTMLElement>('[data-poll-state]')!;
  const results = card.querySelector<HTMLElement>('[data-poll-results]')!;
  const challenge = card.querySelector<HTMLElement>('[data-poll-challenge]')!;
  const retry = card.querySelector<HTMLButtonElement>('[data-poll-retry]')!;
  const options = [...choices.querySelectorAll<HTMLInputElement>('input')];
  const copy = card.querySelector<HTMLButtonElement>('[data-poll-copy]');
  const copyFeedback = card.querySelector<HTMLElement>('[data-poll-copy-feedback]');
  let status: PollStatus | undefined;
  let working = false;
  let visible = false;
  let started = false;
  let showedResults = false;
  let attempt: { selection: string; key: string } | undefined;
  let challengeNeeded = false;
  let challengeToken: string | undefined;
  let removeChallenge: (() => void) | undefined;

  const selected = () => options.filter(option => option.checked).map(option => Number(option.value));

  function updateControls() {
    const canVote = status?.accepting_votes === true && !status.has_voted;
    const selectedCount = selected().length;
    choices.disabled = working || !canVote;
    options.forEach(option => option.disabled = !option.checked && selectedCount >= maxChoices && option.type === 'checkbox');
    submit.hidden = status !== undefined && !canVote;
    submit.disabled = choices.disabled || !selectedCount || (challengeNeeded && !challengeToken);
  }

  function clearChallenge() {
    removeChallenge?.();
    removeChallenge = undefined;
    challengeNeeded = false;
    challengeToken = undefined;
    challenge.hidden = true;
  }

  async function showResults() {
    try {
      renderPollResults(results, await client.readResults(id));
      if (!showedResults) {
        showedResults = true;
        track('results_view');
      }
    } catch (error) {
      results.replaceChildren();
      results.hidden = true;
      if (error instanceof PollRequestError && error.code === 'poll_results_hidden') {
        feedback.textContent = pollErrorMessage(error.code);
        return;
      }
      feedback.textContent = status?.has_voted
        ? 'Seu voto está registrado. Não foi possível carregar os resultados agora.'
        : 'Não foi possível carregar os resultados agora.';
      retry.hidden = false;
    }
  }

  async function refresh() {
    if (working) return;
    working = true;
    retry.hidden = true;
    updateControls();
    try {
      status = await client.readStatus(id);
      stateLabel.textContent = pollStateLabels[status.status];
      feedback.textContent = pollMessage(status);
      if (!status.accepting_votes || status.has_voted) clearChallenge();
      if (status.results_available) {
        await showResults();
      } else {
        results.replaceChildren();
        results.hidden = true;
      }
    } catch (error) {
      status = undefined;
      results.replaceChildren();
      results.hidden = true;
      feedback.textContent = error instanceof PollRequestError
        ? pollErrorMessage(error.code, error.status, error.retryAfter)
        : 'Não foi possível consultar a enquete.';
      retry.hidden = false;
      track('error');
    } finally {
      working = false;
      updateControls();
    }
  }

  async function handleVoteError(error: unknown) {
    const code = error instanceof PollRequestError ? error.code : '';
    if (code === 'poll_already_voted' || code === 'poll_not_accepting_votes') {
      working = false;
      await refresh();
      // A atualização traz a situação real; a mensagem explica por que o voto não entrou.
      if (status) feedback.textContent = pollErrorMessage(code);
      return;
    }
    if (error instanceof PollRequestError && (code === 'poll_challenge_required' || code === 'poll_challenge_failed')
      && error.data.provider === 'turnstile' && typeof error.data.site_key === 'string') {
      clearChallenge();
      challengeNeeded = true;
      challenge.hidden = false;
      feedback.textContent = 'Conclua a verificação para confirmar o voto.';
      try {
        removeChallenge = await renderPollChallenge(challenge, error.data.site_key, token => {
          challengeToken = token;
          feedback.textContent = 'Verificação concluída. Selecione Votar para enviar sua escolha.';
          updateControls();
        }, () => {
          challengeToken = undefined;
          feedback.textContent = 'A verificação expirou. Conclua uma nova verificação.';
          updateControls();
        }, () => {
          clearChallenge();
          feedback.textContent = 'Falha na verificação. Tente votar novamente.';
          updateControls();
        });
      } catch {
        clearChallenge();
        feedback.textContent = 'A verificação está indisponível. Tente novamente mais tarde.';
      }
      return;
    }

    clearChallenge();
    if (error instanceof PollRequestError) {
      feedback.textContent = pollErrorMessage(code, error.status, error.retryAfter);
      if (code === 'poll_idempotency_conflict' || code === 'poll_service_unavailable' || code === 'poll_timeout' || code === 'poll_network_error') retry.hidden = false;
    } else {
      feedback.textContent = 'Não foi possível confirmar o voto. Tente novamente.';
    }
    track('error');
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || !status) return;
    const optionIds = selected();
    if (!optionIds.length || optionIds.length > maxChoices) return;
    const selection = optionIds.join(',');
    if (attempt?.selection !== selection) attempt = { selection, key: createIdempotencyKey() };
    working = true;
    feedback.textContent = 'Enviando voto…';
    updateControls();
    try {
      const result = await client.vote(id, {
        option_ids: optionIds, placement: surface, article_id: context.article_id, challenge_token: challengeToken,
      }, attempt.key);
      status = { ...status, has_voted: true, results_available: result.results_available };
      clearChallenge();
      feedback.textContent = pollMessage(status);
      feedback.tabIndex = -1;
      feedback.focus();
      if (!result.idempotent_replay) track('vote');
      if (status.results_available) await showResults();
    } catch (error) {
      await handleVoteError(error);
    } finally {
      working = false;
      updateControls();
    }
  });
  choices.addEventListener('change', () => {
    if (!started) {
      started = true;
      track('start');
    }
    updateControls();
  });
  retry.addEventListener('click', refresh);
  if (copy && copyFeedback && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(new URL(location.pathname, location.origin).href);
        copyFeedback.textContent = 'Link copiado.';
        track('share');
      } catch {
        copyFeedback.textContent = 'Não foi possível copiar. Use o endereço desta página.';
      }
    });
  }
  card.querySelectorAll('.estradas-poll-links a').forEach(link => {
    link.addEventListener('click', () => track('share'));
  });

  let loaded = false;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !loaded) {
      loaded = true;
      track('view');
      void refresh();
    }
  });
  observer.observe(card);
  window.setInterval(() => {
    // A autorização e os resultados vêm do servidor a cada atualização.
    if (visible && !document.hidden && !card.contains(document.activeElement) && !challengeNeeded && retry.hidden) void refresh();
  }, 30000);
}

export function setupAllPolls(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-live-poll]').forEach(setupPoll);
}

setupAllPolls();
