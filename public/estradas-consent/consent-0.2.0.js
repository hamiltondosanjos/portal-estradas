const storageKey = 'estradas-consent';
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const noticePattern = /^[a-z0-9-]{1,64}$/;
const colorPattern = /^#[0-9a-f]{6}$/i;
const documentState = Symbol.for('estradas-consent.document');

function randomId() {
  // getRandomValues também funciona no HTTP do LocalWP.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function validTimestamp(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(value)
    && Number.isFinite(Date.parse(value));
}

function readPreference() {
  try {
    return JSON.parse(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

function savePreference(preference) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(preference));
  } catch {
    // A proteção continua nesta página quando o navegador bloqueia o armazenamento.
  }
}

function readChoice(preference, version) {
  if (preference?.noticeVersion !== version || !validTimestamp(preference.chosenAt)) return null;
  const categories = preference.categories;
  if (!Array.isArray(categories) || categories[0] !== 'necessary') return null;
  if (categories.length === 1) return 'refused';
  if (categories.length !== 2 || categories[1] !== 'analytics'
    || !uuidPattern.test(preference.consentId) || !uuidPattern.test(preference.actionKey)) return null;
  if (validTimestamp(preference.recordedAt)) return 'confirmed';
  return preference.recordedAt === null ? 'pending' : null;
}

function validateConfig(config) {
  if (typeof config?.noticeVersion !== 'string' || !noticePattern.test(config.noticeVersion)) return null;
  const { texts, colors, links, categories, services } = config;
  if (!['title', 'message', 'accept', 'refuse'].every(key => typeof texts?.[key] === 'string' && texts[key].trim())
    || !['surface', 'text', 'accent'].every(key => colorPattern.test(colors?.[key]))
    || !links || typeof links !== 'object' || Array.isArray(links)
    || !Array.isArray(categories) || !Array.isArray(services)) return null;
  const [necessary, analytics] = categories;
  const [ga4] = services;
  if (categories.length !== 2 || necessary?.key !== 'necessary' || necessary.required !== true
    || analytics?.key !== 'analytics' || analytics.required !== false
    || !categories.every(category => typeof category.label === 'string' && category.label.trim())
    || services.length !== 1 || ga4?.key !== 'ga4' || ga4.category !== 'analytics') return null;
  const service = ga4.config;
  if (!/^GTM-[A-Z0-9]{5,12}$/.test(service?.gtmContainerId) || !/^G-[A-Z0-9]{6,16}$/.test(service?.measurementId)
    || !['simulation', 'test'].includes(service.mode)) return null;
  if (service.mode === 'test' && (service.gtmContainerId === 'GTM-ESTESTE' || service.measurementId === 'G-ESTESTE01')) return null;
  return config;
}

async function request(path, options) {
  const url = new URL(path, document.baseURI);
  if (url.origin !== location.origin) throw new Error('API fora da origem da página.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, {
      cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      ...options, signal: controller.signal,
    });
    return { status: response.status, data: await response.json() };
  } finally {
    clearTimeout(timeout);
  }
}

function startTagManager(config, state) {
  if (state.started) return;
  state.started = true;
  const service = config.services[0].config;
  const script = document.createElement('script');
  script.async = true;
  script.dataset.estradasGtm = service.mode;
  script.src = service.mode === 'simulation'
    ? new URL('./gtm-simulated-0.2.0.js', import.meta.url).href
    : `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(service.gtmContainerId)}`;

  const layer = window.dataLayer = window.dataLayer || [];
  function gtag() { layer.push(arguments); }
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  });
  gtag('consent', 'update', { analytics_storage: 'granted' });
  layer.push({ estradas_analytics_allowed: true });
  layer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  document.head.append(script);
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function showBanner(root, config, state, preference, choice) {
  const { texts, colors, noticeVersion } = config;
  const banner = element('section', 'estradas-consent');
  banner.setAttribute('aria-label', texts.title);
  for (const name of ['surface', 'text', 'accent']) {
    banner.style.setProperty(`--estradas-consent-${name}`, colors[name]);
  }

  const content = element('div', 'estradas-consent__content');
  const description = element('div', 'estradas-consent__description');
  description.append(element('strong', null, texts.title), element('p', null, texts.message));
  const status = element('p', 'estradas-consent__status');
  status.setAttribute('role', 'status');
  description.append(status);
  const actions = element('div', 'estradas-consent__actions');
  const refuse = element('button', 'estradas-consent__button', texts.refuse);
  const accept = element('button', 'estradas-consent__button', texts.accept);
  for (const button of [refuse, accept]) button.type = 'button';
  actions.append(refuse, accept);
  content.append(description, actions);
  banner.append(content);
  root.append(banner);

  // Reserva o espaço da faixa no fim da página para o rodapé continuar alcançável.
  const resize = new ResizeObserver(() => {
    root.style.paddingBlockEnd = `${banner.getBoundingClientRect().height}px`;
  });
  resize.observe(banner);
  const dismiss = () => {
    resize.disconnect();
    banner.remove();
    root.style.removeProperty('padding-block-end');
  };
  let pending = choice === 'pending' ? preference : null;
  if (pending) status.textContent = 'Confirme sua escolha para concluir o registro.';

  refuse.addEventListener('click', () => {
    savePreference({
      consentId: pending?.consentId || preference?.consentId,
      categories: ['necessary'], noticeVersion, chosenAt: new Date().toISOString(),
    });
    dismiss();
  });

  accept.addEventListener('click', async () => {
    if (accept.disabled) return;
    accept.disabled = refuse.disabled = true;
    status.textContent = 'Registrando sua escolha…';
    try {
      if (!pending) {
        pending = {
          consentId: uuidPattern.test(preference?.consentId) ? preference.consentId : randomId(),
          actionKey: randomId(), categories: ['necessary', 'analytics'], noticeVersion,
          chosenAt: new Date().toISOString(), recordedAt: null,
        };
        savePreference(pending);
      }
      const { consentId, categories, actionKey } = pending;
      const receipt = await request(root.dataset.events, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': actionKey },
        body: JSON.stringify({ consentId, categories, noticeVersion }),
      });
      if (receipt.status === 409 && receipt.data?.code === 'estradas_consent_version') {
        dismiss();
        await initialize(root, state);
        return;
      }
      if (![200, 201].includes(receipt.status) || !validTimestamp(receipt.data?.recordedAt)) throw new Error('Registro sem confirmação.');
      savePreference({ ...pending, recordedAt: receipt.data.recordedAt });
      dismiss();
      startTagManager(config, state);
    } catch {
      status.textContent = 'Não foi possível registrar sua autorização. Você pode tentar de novo ou usar só os necessários.';
    } finally {
      accept.disabled = refuse.disabled = false;
    }
  });
}

async function initialize(root, state) {
  try {
    const response = await request(root.dataset.config);
    const config = response.status === 200 && validateConfig(response.data);
    if (!config) return;
    const preference = readPreference();
    const choice = readChoice(preference, config.noticeVersion);
    if (choice === 'confirmed') startTagManager(config, state);
    else if (choice !== 'refused') showBanner(root, config, state, preference, choice);
  } catch {
    // Uma página com a API indisponível continua utilizável e sem tags opcionais.
  }
}

const root = document.querySelector('[data-estradas-consent]');
if (root && !window[documentState]) {
  const state = window[documentState] = { started: false };
  void initialize(root, state);
}
