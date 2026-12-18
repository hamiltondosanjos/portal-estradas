import { checklistProgress } from '../lib/ask-expert';

const checklist = document.querySelector<HTMLElement>('[data-ask-checklist]')!;
const checks = [...checklist.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
const status = checklist.querySelector<HTMLElement>('.ask-check-status')!;
const progress = checklist.querySelector<HTMLProgressElement>('progress')!;

function updateChecklist() {
  const checked = checks.filter(check => check.checked).length;
  const state = checklistProgress(checked, checks.length);
  progress.value = state.count;
  status.textContent = state.label;
}

checklist.addEventListener('change', updateChecklist);
checks.forEach(check => { check.disabled = false; });
updateChecklist();
