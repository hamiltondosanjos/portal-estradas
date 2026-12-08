// Interações da campanha "Dia Mundial em Memória das Vítimas de Trânsito".
// Tradutor de impacto, seletor de cor da camiseta, diálogo nativo, cópia de hashtag/link,
// avisos honestos de áudio/download/redes e mural demonstrativo em memória (via textContent).
import {
  campaignHashtag,
  exampleTributes,
  initialCandleExampleCount,
  type ShirtColor,
  type TranslatorKey,
} from '../lib/victims-day-data';
import { candleCounterLabel, formatMemoryLabel, getImpactTranslation } from '../lib/victims-day';

const root = document.querySelector<HTMLElement>('.mem-page')!;
const feedback = root.querySelector<HTMLElement>('#mem-feedback')!;
let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

function notify(message: string) {
  clearTimeout(feedbackTimer);
  feedback.textContent = message;
  feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 6000);
}

// 1. Áudio: informa honestamente ausência de gravação nesta prévia
const audioBtn = root.querySelector<HTMLButtonElement>('#mem-audio-btn')!;
audioBtn.addEventListener('click', () => {
  notify('A gravação em áudio desta reportagem ainda não está conectada nesta prévia local.');
});
audioBtn.disabled = false;

// 2. Tradutor de Impacto (Por Dia / Por Hora / Em 10 Anos)
const translatorButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-mem-translator]')];
const trNum = root.querySelector<HTMLElement>('#mem-tr-num')!;
const trText = root.querySelector<HTMLElement>('#mem-tr-text')!;

translatorButtons.forEach(button => {
  button.addEventListener('click', () => {
    const key = button.dataset.memTranslator as TranslatorKey;
    const item = getImpactTranslation(key);
    trNum.textContent = item.num;
    trText.textContent = item.text;
    translatorButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
  });
  button.disabled = false;
});

// 3. Seletor de Cor da Camiseta (Branca / Preta)
let shirtColor: ShirtColor = 'white';
const shirtButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-mem-shirt]')];
const shirtWhite = root.querySelector<HTMLElement>('#mem-shirt-white')!;
const shirtBlack = root.querySelector<HTMLElement>('#mem-shirt-black')!;

shirtButtons.forEach(button => {
  button.addEventListener('click', () => {
    shirtColor = button.dataset.memShirt as ShirtColor;
    shirtWhite.hidden = shirtColor !== 'white';
    shirtBlack.hidden = shirtColor !== 'black';
    shirtButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
  });
  button.disabled = false;
});

// 4. Diálogo da Arte da Camiseta (foco preso + Escape + restauração)
const dialog = root.querySelector<HTMLDialogElement>('#mem-shirt-dialog')!;
const modalStage = dialog.querySelector<HTMLElement>('#mem-modal-shirt-stage')!;
let dialogOpener: HTMLElement | null = null;

function openShirtDialog(trigger: HTMLElement | null) {
  dialogOpener = trigger;
  const tpl = root.querySelector<HTMLTemplateElement>(`#mem-tpl-shirt-${shirtColor}`)!;
  modalStage.replaceChildren(tpl.content.cloneNode(true));
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector<HTMLElement>('[data-mem-close]')!.focus({ preventScroll: true });
}

dialog.querySelectorAll('[data-mem-close]').forEach(btn => btn.addEventListener('click', () => dialog.close()));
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

root.querySelectorAll<HTMLButtonElement>('[data-mem-open-shirt]').forEach(button => {
  button.addEventListener('click', () => openShirtDialog(button));
  button.disabled = false;
});

dialog.querySelector<HTMLButtonElement>('#mem-modal-dl-shirt')!.addEventListener('click', () => {
  notify('O pacote da camiseta (arte_camiseta_dia_mundial_vitimas_300dpi.zip) ainda não está conectado nesta prévia local. Nenhum download foi iniciado.');
});

// 5. Downloads, Hashtag e Compartilhamento
root.querySelectorAll<HTMLButtonElement>('[data-mem-download]').forEach(button => {
  button.addEventListener('click', () => {
    notify(`O arquivo ${button.dataset.memDownload} ainda não está conectado nesta prévia local. Nenhum download foi iniciado.`);
  });
  button.disabled = false;
});

root.querySelectorAll<HTMLButtonElement>('[data-mem-share]').forEach(button => {
  button.addEventListener('click', () => {
    notify(`Compartilhamento no ${button.dataset.memShare} ainda não está conectado nesta prévia local.`);
  });
  button.disabled = false;
});

const copyHashtagBtn = root.querySelector<HTMLButtonElement>('#mem-copy-hashtag')!;
copyHashtagBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(campaignHashtag);
    notify(`Hashtag ${campaignHashtag} copiada.`);
  } catch {
    notify(`Não foi possível copiar automaticamente. Hashtag: ${campaignHashtag}`);
  }
});
copyHashtagBtn.disabled = false;

const copyLinkBtn = root.querySelector<HTMLButtonElement>('#mem-copy-link')!;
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

// 6. Mural de Homenagens (demonstração em memória)
let candleCount = initialCandleExampleCount;
let hasLocalAddition = false;
const candleLabel = root.querySelector<HTMLElement>('#mem-candle-label')!;
const tributesList = root.querySelector<HTMLUListElement>('#mem-tributes-list')!;
const muralForm = root.querySelector<HTMLFormElement>('#mem-mural-form')!;
const nameInput = muralForm.querySelector<HTMLInputElement>('#mem-name')!;
const memoryInput = muralForm.querySelector<HTMLInputElement>('#mem-memory')!;
const msgInput = muralForm.querySelector<HTMLTextAreaElement>('#mem-msg')!;

const solidarityState = new Map<string, { count: number; active: boolean }>(
  exampleTributes.map(item => [item.id, { count: item.solidarity, active: false }])
);

function attachSolidarity(button: HTMLButtonElement, id: string) {
  button.addEventListener('click', () => {
    const state = solidarityState.get(id);
    if (!state) return;
    state.active = !state.active;
    state.count += state.active ? 1 : -1;
    button.setAttribute('aria-pressed', String(state.active));
    button.classList.toggle('is-active', state.active);
    button.textContent = `Prestar solidariedade (${state.count})`;
  });
  button.disabled = false;
}

root.querySelectorAll<HTMLButtonElement>('[data-mem-solidarity]').forEach(button => {
  attachSolidarity(button, button.dataset.memSolidarity!);
});

[nameInput, msgInput].forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
muralForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!nameInput.value.trim()) { nameInput.setCustomValidity('Informe seu nome.'); nameInput.reportValidity(); return; }
  if (!msgInput.value.trim()) { msgInput.setCustomValidity('Escreva sua mensagem.'); msgInput.reportValidity(); return; }

  const id = `local-${Date.now()}`;
  solidarityState.set(id, { count: 1, active: true });

  const li = document.createElement('li');
  li.className = 'mem-tribute-card';

  const top = document.createElement('div');
  top.className = 'mem-tribute-top';
  const author = document.createElement('span');
  author.className = 'mem-tribute-author';
  author.textContent = `🕯️ ${nameInput.value.trim()}`;
  const date = document.createElement('span');
  date.className = 'mem-tribute-date';
  date.textContent = 'Teste local · em memória';
  top.append(author, date);

  const mem = document.createElement('span');
  mem.className = 'mem-tribute-mem';
  mem.textContent = formatMemoryLabel(memoryInput.value);

  const msg = document.createElement('p');
  msg.className = 'mem-tribute-msg';
  msg.textContent = msgInput.value.trim();

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'mem-solidarity-btn is-active';
  btn.setAttribute('aria-pressed', 'true');
  btn.textContent = 'Prestar solidariedade (1)';
  attachSolidarity(btn, id);

  li.append(top, mem, msg, btn);
  tributesList.prepend(li);

  candleCount += 1;
  hasLocalAddition = true;
  candleLabel.textContent = candleCounterLabel(candleCount, hasLocalAddition);
  muralForm.reset();
  notify('Homenagem adicionada apenas em memória nesta prévia local. Nenhum dado foi enviado.');
});
muralForm.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement>('input, textarea, button').forEach(el => { el.disabled = false; });
