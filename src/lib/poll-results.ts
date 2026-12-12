import type { PollResults } from './poll-contract';

const integer = new Intl.NumberFormat('pt-BR');
const percent = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

export function renderPollResults(container: HTMLElement, results: PollResults) {
  const { total_participants: participants, total_selections: selections, percentage_basis: basis } = results;
  const summary = document.createElement('p');
  summary.textContent = participants === 1 ? '1 participante' : `${integer.format(participants)} participantes`;
  if (basis === 'selections') {
    summary.textContent += ` · ${integer.format(selections)} ${selections === 1 ? 'seleção' : 'seleções'}`;
  }
  const options = document.createElement('ul');
  for (const option of results.options) {
    const row = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = `${option.label} · ${percent.format(option.percentage)}% (${integer.format(option.votes)})`;
    const bar = document.createElement('progress');
    bar.max = 100;
    bar.value = option.percentage;
    bar.setAttribute('aria-hidden', 'true');
    row.append(label, bar);
    options.append(row);
  }
  const advisory = document.createElement('p');
  advisory.className = 'small muted';
  advisory.textContent = results.advisory_notice;
  container.replaceChildren(summary, options, advisory);
  container.hidden = false;
}
