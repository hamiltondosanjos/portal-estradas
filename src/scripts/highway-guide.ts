import { navigate, type TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { GUIDE_STATE_SECTION_ID, matchesGuideText } from '../lib/highway-guide';

const stateHash = `#${GUIDE_STATE_SECTION_ID}`;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionPreferenceKey = 'estradas-guide-smooth-scroll';
let stateObserver: ResizeObserver | undefined;
let currentGuide: HTMLElement | null = null;
let stateScroll: AbortController | undefined;
let motionPreference = false;

function guideMotionEnabled() {
  try { motionPreference = localStorage.getItem(motionPreferenceKey) === 'true'; } catch {}
  return !reducedMotion.matches || motionPreference;
}

function scrollToState(directory: HTMLElement) {
  stateScroll?.abort();
  const scroll = new AbortController();
  stateScroll = scroll;
  const { signal } = scroll;
  const viewport = document.documentElement;
  const start = window.scrollY;
  const padding = parseFloat(getComputedStyle(viewport).scrollPaddingTop) || 0;
  const margin = parseFloat(getComputedStyle(directory).scrollMarginTop) || 0;
  const target = start + directory.getBoundingClientRect().top - padding - margin;
  const end = Math.max(0, Math.min(target, viewport.scrollHeight - viewport.clientHeight));
  directory.focus({ preventScroll: true });
  if (Math.abs(end - start) < 1) return;

  const interrupt = () => scroll.abort();
  for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    window.addEventListener(event, interrupt, { passive: true, signal });
  }
  let firstFrame: number | undefined;
  function step(now: number) {
    if (signal.aborted || !directory.isConnected) return;
    firstFrame ??= now;
    const progress = Math.min((now - firstFrame) / 650, 1);
    const eased = progress * progress * (3 - 2 * progress);
    window.scrollTo({ top: start + (end - start) * eased, behavior: 'instant' });
    if (progress < 1) requestAnimationFrame(step);
    else scroll.abort();
  }
  requestAnimationFrame(step);
}

function initStateNavigation(root: HTMLElement) {
  const select = root.querySelector<HTMLSelectElement>('#guide-state')!;
  select.addEventListener('change', () => {
    if (select.value) void navigate(select.value, { sourceElement: select });
  });
  select.disabled = false;
  root.querySelector<HTMLElement>('[data-guide-state-select]')!.hidden = false;

  const motion = root.querySelector<HTMLInputElement>('[data-guide-motion]')!;
  guideMotionEnabled();
  motion.checked = motionPreference;
  motion.addEventListener('change', () => {
    motionPreference = motion.checked;
    try { localStorage.setItem(motionPreferenceKey, String(motionPreference)); } catch {}
  });
  motion.disabled = false;

  root.addEventListener('click', async event => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('.guide-state-chip, .guide-state-footer a');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
      link.pathname !== location.pathname || link.search !== location.search || link.hash !== stateHash ||
      !guideMotionEnabled()) return;
    const directory = root.querySelector<HTMLElement>(stateHash);
    if (!directory) return;

    event.preventDefault();
    const start = window.scrollY;
    if (location.hash !== stateHash) await navigate(link.href, { sourceElement: link });
    if (!directory.isConnected) return;
    window.scrollTo({ top: start, behavior: 'instant' });
    scrollToState(directory);
  });

  const strip = root.querySelector<HTMLElement>('.guide-state-strip')!;
  const [back, next] = root.querySelectorAll<HTMLButtonElement>('[data-scroll]');
  function updateArrows() {
    back.disabled = strip.scrollLeft <= 1;
    next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
  }
  for (const button of [back, next]) {
    button.hidden = false;
    button.addEventListener('click', () => strip.scrollBy({
      left: Number(button.dataset.scroll) * strip.clientWidth * .8,
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    }));
  }
  updateArrows();
  strip.addEventListener('scroll', updateArrows, { passive: true });
  stateObserver = new ResizeObserver(updateArrows);
  stateObserver.observe(strip);
}

function initDirectory(root: HTMLElement) {
  const directory = root.querySelector<HTMLElement>('.guide-directory');
  if (!directory) return;
  const input = directory.querySelector<HTMLInputElement>('#highway-search')!;
  const clear = directory.querySelector<HTMLButtonElement>('#guide-clear-search')!;
  const tabs = [...directory.querySelectorAll<HTMLButtonElement>('[data-guide-tab]')];
  const filters = [...directory.querySelectorAll<HTMLButtonElement>('[data-guide-filter]')];
  const pills = directory.querySelector<HTMLElement>('.guide-filter-pills')!;
  const results = directory.querySelector<HTMLElement>('.guide-results')!;
  const status = directory.querySelector<HTMLElement>('#guide-results-status')!;
  const reset = results.querySelector<HTMLButtonElement>('[data-guide-reset]')!;
  const empty = directory.querySelector<HTMLElement>('.guide-empty')!;
  const groups = tabs.map(tab => {
    const panel = directory.querySelector<HTMLElement>(`#${tab.getAttribute('aria-controls')}`)!;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    const cards = [...panel.querySelectorAll<HTMLElement>('[data-guide-entry]')].map(element => ({
      element,
      area: element.dataset.guideArea,
      text: element.textContent ?? '',
    }));
    return { tab, panel, cards, areas: new Set(cards.map(card => card.area)) };
  });
  let active = 0;
  let area = '';

  function filterEntries() {
    const group = groups[active];
    let count = 0;
    for (const card of group.cards) {
      const matches = (!area || card.area === area) && matchesGuideText(card.text, input.value);
      card.element.hidden = !matches;
      if (matches) count++;
    }
    pills.hidden = group.areas.size < 2;
    filters.forEach(button => {
      button.hidden = !!button.dataset.guideFilter && !group.areas.has(button.dataset.guideFilter);
      button.setAttribute('aria-pressed', String(button.dataset.guideFilter === area));
    });
    status.textContent = `Exibindo ${count} ${count === 1 ? 'resultado' : 'resultados'}`;
    empty.hidden = count > 0;
    reset.hidden = !input.value && !area;
    clear.hidden = !input.value;
  }

  function selectTab(index: number) {
    active = index;
    area = '';
    groups.forEach(({ tab, panel }, i) => {
      const selected = i === active;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
    });
    filterEntries();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', event => {
      const next = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectTab(next);
      tabs[next].focus();
    });
    tab.disabled = false;
  });
  filters.forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => {
      area = button.dataset.guideFilter ?? '';
      filterEntries();
    });
  });
  directory.querySelectorAll<HTMLButtonElement>('[data-guide-reset]').forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => {
      input.value = '';
      area = '';
      filterEntries();
      input.focus();
    });
  });
  clear.disabled = false;
  clear.addEventListener('click', () => {
    input.value = '';
    filterEntries();
    input.focus();
  });
  input.disabled = false;
  input.addEventListener('input', filterEntries);
  directory.querySelector<HTMLElement>('[data-guide-search]')!.hidden = false;
  directory.querySelector<HTMLElement>('.guide-tabs')!.hidden = false;
  directory.querySelectorAll<HTMLElement>('.guide-panel-heading').forEach(heading => { heading.hidden = true; });
  results.hidden = false;
  const officialTab = tabs.findIndex(tab => tab.id === 'guide-tab-orgaos');
  selectTab(location.hash === stateHash && officialTab >= 0 ? officialTab : 0);
}

function initCopy(root: HTMLElement) {
  const feedback = root.querySelector<HTMLElement>('#guide-action-feedback')!;
  let timeout: ReturnType<typeof setTimeout>;
  root.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(button => {
    button.disabled = false;
    button.addEventListener('click', async () => {
      const phone = button.dataset.copy!;
      try {
        await navigator.clipboard.writeText(phone);
        feedback.textContent = `Telefone ${phone} copiado.`;
      } catch {
        feedback.textContent = 'Não foi possível copiar. Selecione o telefone para copiá-lo manualmente.';
      }
      clearTimeout(timeout);
      timeout = setTimeout(() => { feedback.textContent = ''; }, 6000);
    });
  });
}

function initReports(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>('#guide-report-form');
  if (!form) return;
  const author = form.querySelector<HTMLInputElement>('#guide-report-name')!;
  const road = form.querySelector<HTMLInputElement>('#guide-report-road')!;
  const text = form.querySelector<HTMLTextAreaElement>('#guide-report-text')!;
  const fields = [author, road, text];
  const list = root.querySelector<HTMLElement>('#guide-reports-list')!;
  const feedback = root.querySelector<HTMLElement>('#guide-report-feedback')!;
  fields.forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const field of fields) {
      if (!field.value.trim()) {
        field.setCustomValidity('Preencha este campo.');
        field.reportValidity();
        return;
      }
    }
    const report = document.createElement('article');
    report.className = 'guide-report';
    const meta = document.createElement('div');
    const name = document.createElement('strong');
    const time = document.createElement('small');
    const body = document.createElement('p');
    name.textContent = `${author.value.trim()} · ${road.value.trim().toUpperCase()}`;
    time.textContent = 'Agora · teste local';
    body.textContent = text.value.trim();
    meta.append(name, time);
    report.append(meta, body);
    list.querySelector('#guide-report-empty')?.remove();
    list.prepend(report);
    form.reset();
    feedback.textContent = 'Relato exibido somente nesta prévia local.';
  });
  form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement>('input, textarea, button')
    .forEach(control => { control.disabled = false; });
}

function initGuide() {
  const root = document.querySelector<HTMLElement>('.highway-guide');
  if (!root || root === currentGuide) return;
  currentGuide = root;
  initStateNavigation(root);
  initDirectory(root);
  initCopy(root);
  initReports(root);
}

document.addEventListener('astro:before-swap', (event: TransitionBeforeSwapEvent) => {
  stateScroll?.abort();
  stateObserver?.disconnect();
  stateObserver = undefined;
  const guide = currentGuide;
  currentGuide = null;
  if (!guide || event.to.hash !== stateHash ||
    !event.sourceElement?.closest('.guide-state-strip, .guide-state-select, .guide-state-footer') ||
    !guideMotionEnabled()) return;

  const start = Math.min(scrollY, guide.offsetTop);
  const { signal, viewTransition } = event;
  // Reposiciona a página antes da pintura para que a âncora não encurte a rolagem.
  document.addEventListener('astro:after-swap', () => {
    window.scrollTo({ top: start, behavior: 'instant' });
  }, { once: true, signal });
  document.addEventListener('astro:page-load', async () => {
    const directory = document.getElementById(GUIDE_STATE_SECTION_ID);
    await viewTransition.finished;
    if (signal.aborted || !directory?.isConnected) return;
    scrollToState(directory);
  }, { once: true, signal });
});
document.addEventListener('astro:page-load', initGuide);
initGuide();
