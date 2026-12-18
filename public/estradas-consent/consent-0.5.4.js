import { mountPreferences } from './preferences-0.5.4.js';

const storageKey = 'estradas-consent';
const configKey = 'estradas-consent-config';
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const noticePattern = /^[a-z0-9-]{1,64}$/;
const colorPattern = /^#[0-9a-f]{6}$/i;
const documentState = Symbol.for('estradas-consent.document');
const necessary = ['necessary'];
const preferenceMonths = 6;
const dayInMilliseconds = 24 * 60 * 60 * 1000;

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

function preferenceExpiresAt(chosenAt) {
  const expiration = new Date(chosenAt);
  const originalDay = expiration.getUTCDate();
  expiration.setUTCDate(1);
  expiration.setUTCMonth(expiration.getUTCMonth() + preferenceMonths);
  const endOfMonth = new Date(expiration);
  endOfMonth.setUTCMonth(endOfMonth.getUTCMonth() + 1, 0);
  expiration.setUTCDate(Math.min(originalDay, endOfMonth.getUTCDate()));
  return expiration.getTime();
}

function isCurrent(choice) {
  const now = Date.now();
  return Date.parse(choice.chosenAt) <= now && now < preferenceExpiresAt(choice.chosenAt);
}

function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function saveStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function hasAnalytics(categories) {
  return categories?.includes('analytics') === true;
}

function validChoice(choice) {
  return Array.isArray(choice?.categories) && choice.categories[0] === 'necessary'
    && (choice.categories.length === 1 || (choice.categories.length === 2 && choice.categories[1] === 'analytics'))
    && typeof choice.noticeVersion === 'string' && noticePattern.test(choice.noticeVersion) && validTimestamp(choice.chosenAt);
}

function validEvent(event) {
  return validChoice(event) && uuidPattern.test(event.consentId) && uuidPattern.test(event.actionKey);
}

function readState() {
  const stored = readStored(storageKey);
  // A versão 0.2.0 guardava a escolha confirmada ou a tentativa diretamente na chave.
  const previous = validChoice(stored) ? stored : null;
  const candidate = stored?.choice || previous;
  const pending = stored?.grant || previous;
  return {
    choice: validChoice(candidate) && (!hasAnalytics(candidate.categories)
      || (validEvent(candidate) && validTimestamp(candidate.recordedAt))) ? candidate : null,
    grant: validEvent(pending) && hasAnalytics(pending.categories) && pending.recordedAt === null ? pending : null,
    revocation: validEvent(stored?.revocation) && !hasAnalytics(stored.revocation.categories) ? stored.revocation : null,
  };
}

function validLink(link) {
  if (typeof link?.label !== 'string' || !link.label.trim() || typeof link.url !== 'string'
    || /[\\\u0000-\u0020\u007f]/.test(link.url)) return false;
  if (link.url.startsWith('/')) return !link.url.startsWith('//');
  try {
    const url = new URL(link.url);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validateConfig(config) {
  if (typeof config?.noticeVersion !== 'string' || !noticePattern.test(config.noticeVersion)) return null;
  const { texts, colors, links, categories, services, compatibleNoticeVersions } = config;
  if (!Array.isArray(compatibleNoticeVersions) || !compatibleNoticeVersions.includes(config.noticeVersion)
    || !compatibleNoticeVersions.every(version => typeof version === 'string' && noticePattern.test(version))) return null;
  if (!['title', 'message', 'accept', 'refuse', 'customize', 'preferences', 'save', 'close']
    .every(key => typeof texts?.[key] === 'string' && texts[key].trim())
    || !['surface', 'text', 'accent'].every(key => colorPattern.test(colors?.[key]))
    || !links || typeof links !== 'object' || Array.isArray(links)
    || !Object.entries(links).every(([key, link]) => ['banner', 'center'].includes(key) && validLink(link))
    || (texts.centralMessage !== undefined && (typeof texts.centralMessage !== 'string' || !texts.centralMessage.trim()))
    || !Array.isArray(categories) || !Array.isArray(services)) return null;
  const [necessaryCategory, analytics] = categories;
  const [ga4] = services;
  if (categories.length !== 2 || necessaryCategory?.key !== 'necessary' || necessaryCategory.required !== true
    || analytics?.key !== 'analytics' || analytics.required !== false
    || !categories.every(category => typeof category.label === 'string' && category.label.trim())) return null;
  if (services.length === 0) return config;
  if (services.length !== 1 || ga4?.key !== 'ga4' || ga4.category !== 'analytics'
    || typeof ga4.label !== 'string' || !ga4.label.trim()) return null;
  const service = ga4.config;
  if (!/^GTM-[A-Z0-9]{5,12}$/.test(service?.gtmContainerId) || !/^G-[A-Z0-9]{6,16}$/.test(service?.measurementId)
    || !['simulation', 'test'].includes(service.mode)) return null;
  const simulationIds = service.gtmContainerId === 'GTM-ESTESTE' && service.measurementId === 'G-ESTESTE01';
  if (service.mode === 'simulation' ? !simulationIds
    : service.gtmContainerId === 'GTM-ESTESTE' || service.measurementId === 'G-ESTESTE01') return null;
  return config;
}

async function request(apiOrigin, path, options) {
  const url = new URL(path, document.baseURI);
  if (url.origin !== apiOrigin || url.username || url.password) throw new Error('Origem da API inesperada.');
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

function tagManager() {
  let loadedService;
  let enabled = false;
  return (config, allowed) => {
    const configuredService = config?.services.find(item => item.key === 'ga4')?.config;
    allowed = allowed && Boolean(configuredService);
    if (loadedService && configuredService && (loadedService.measurementId !== configuredService.measurementId
      || loadedService.gtmContainerId !== configuredService.gtmContainerId || loadedService.mode !== configuredService.mode)) allowed = false;
    if (allowed === enabled) return;
    const service = loadedService || configuredService;
    // Este bloqueio é síncrono, inclusive durante o carregamento do contêiner.
    window[`ga-disable-${service.measurementId}`] = !allowed;
    enabled = allowed;
    const layer = window.dataLayer = window.dataLayer || [];
    function gtag() { layer.push(arguments); }
    if (!loadedService) {
      gtag('consent', 'default', {
        analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
      });
    }
    layer.push({ estradas_analytics_allowed: allowed });
    gtag('consent', 'update', { analytics_storage: allowed ? 'granted' : 'denied' });
    if (loadedService) {
      layer.push({ event: allowed ? 'estradas_analytics_resumed' : 'estradas_analytics_revoked' });
      return;
    }

    loadedService = service;
    const script = document.createElement('script');
    script.async = true;
    script.dataset.estradasGtm = service.mode;
    script.dataset.measurementId = service.measurementId;
    script.src = service.mode === 'simulation'
      ? new URL('./gtm-simulated-0.5.4.js', import.meta.url).href
      : `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(service.gtmContainerId)}`;
    layer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    document.head.append(script);
  };
}

function initialize(root) {
  const apiOrigin = root.dataset.apiOrigin || location.origin;
  let state = readState();
  let storageAvailable = true;
  let ui;
  let config;
  let fresh = false;
  let saving = false;
  let retryTimer;
  let expiryTimer;
  let sendingRevocation;
  const updateTags = tagManager();
  const syncStorage = () => { if (storageAvailable) state = readState(); };
  const persist = changes => {
    state = { ...state, ...changes };
    storageAvailable = saveStored(storageKey, state);
  };
  const send = ({ consentId, categories, noticeVersion, actionKey }) => request(apiOrigin, root.dataset.events, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': actionKey },
    body: JSON.stringify({ consentId, categories, noticeVersion }),
  });
  const confirmed = receipt => [200, 201].includes(receipt.status) && validTimestamp(receipt.data?.recordedAt);
  const activeChoice = () => {
    const choice = state.choice;
    if (!config || !choice || !isCurrent(choice)) return null;
    if (hasAnalytics(choice.categories) && !config.compatibleNoticeVersions.includes(choice.noticeVersion)) return null;
    return choice;
  };

  function update() {
    clearTimeout(expiryTimer);
    const expiredChoice = state.choice && Date.now() >= preferenceExpiresAt(state.choice.chosenAt);
    const expiredGrant = state.grant && Date.now() >= preferenceExpiresAt(state.grant.chosenAt);
    if (expiredChoice || expiredGrant) {
      persist({ choice: expiredChoice ? null : state.choice, grant: expiredGrant ? null : state.grant });
    }
    const choice = activeChoice();
    const selected = state.revocation ? necessary : choice?.categories || necessary;
    updateTags(config, fresh && hasAnalytics(selected));
    ui?.update(selected, Boolean(choice));
    if (choice) {
      const remaining = preferenceExpiresAt(choice.chosenAt) - Date.now();
      expiryTimer = setTimeout(() => {
        syncStorage();
        update();
      }, Math.min(dayInMilliseconds, Math.max(0, remaining)));
    }
  }

  function install(next, verified) {
    if (JSON.stringify(next) !== JSON.stringify(config)) {
      ui?.destroy();
      ui = mountPreferences(root, next, choose);
    }
    config = next;
    fresh = verified;
    update();
    if (state.revocation) pendingStatus();
    else if (!saving && !activeChoice() && state.grant?.noticeVersion === config.noticeVersion && isCurrent(state.grant)) {
      ui.status('Confirme sua escolha para concluir o registro.');
    }
  }

  async function refresh() {
    try {
      const response = await request(apiOrigin, root.dataset.config);
      const next = response.status === 200 && validateConfig(response.data);
      if (next) {
        syncStorage();
        saveStored(configKey, next);
        install(next, true);
        return true;
      }
    } catch {
      // A configuração local apenas permite rever a escolha com a API indisponível.
    }
    fresh = false;
    update();
    return false;
  }

  function pendingStatus() {
    ui?.status(storageAvailable
      ? 'Coleta desativada. O registro será reenviado quando houver conexão.'
      : 'Coleta desativada nesta página. O navegador está bloqueando o armazenamento.');
  }

  function resendRevocation() {
    clearTimeout(retryTimer);
    if (sendingRevocation) return sendingRevocation;
    syncStorage();
    const event = state.revocation;
    if (!event) return Promise.resolve(true);
    sendingRevocation = (async () => {
      let retryDelay = 15000;
      try {
        const receipt = await send(event);
        if (receipt.status === 429) retryDelay = 70000;
        if (confirmed(receipt)) {
          syncStorage();
          if (state.revocation?.actionKey === event.actionKey) persist({ revocation: null });
          if (!state.revocation) {
            ui?.status('');
            return true;
          }
        }
      } catch {
        // A revogação permanece salva com a mesma chave após falha de rede.
      }
      pendingStatus();
      retryTimer = setTimeout(resendRevocation, retryDelay);
      return false;
    })().finally(() => { sendingRevocation = null; });
    return sendingRevocation;
  }

  async function choose(categories) {
    if (saving) return;
    syncStorage();
    const previousGrant = hasAnalytics(state.choice?.categories) ? state.choice : state.grant;
    const consentId = state.choice?.consentId || state.grant?.consentId || randomId();
    const now = new Date().toISOString();
    if (!hasAnalytics(categories)) {
      const choice = { consentId, categories, noticeVersion: config.noticeVersion, chosenAt: now };
      const revocation = previousGrant ? {
        consentId: previousGrant.consentId, categories, noticeVersion: previousGrant.noticeVersion,
        chosenAt: now, actionKey: randomId(),
      } : state.revocation;
      persist({ choice, grant: null, revocation });
      update();
      ui.finish();
      if (revocation) {
        pendingStatus();
        void resendRevocation();
      } else {
        ui.status(storageAvailable ? '' : 'A escolha vale nesta página. O navegador está bloqueando o armazenamento.');
      }
      return;
    }

    saving = true;
    ui.busy(true);
    ui.status('Registrando sua escolha…');
    try {
      if (state.revocation && !await resendRevocation()) return;
      const displayedVersion = config.noticeVersion;
      if (!fresh && !await refresh()) throw new Error('Configuração indisponível.');
      if (displayedVersion !== config.noticeVersion) {
        ui.status('O aviso foi atualizado. Revise sua escolha.');
        return;
      }
      syncStorage();
      const retry = state.grant?.noticeVersion === config.noticeVersion && isCurrent(state.grant);
      const event = retry ? state.grant : {
        consentId, actionKey: randomId(), categories, noticeVersion: config.noticeVersion, chosenAt: now, recordedAt: null,
      };
      persist({ grant: event });
      const receipt = await send(event);
      if (receipt.status === 409 && receipt.data?.code === 'estradas_consent_version') {
        await refresh();
        ui.status('O aviso foi atualizado. Revise sua escolha.');
        return;
      }
      if (!confirmed(receipt)) throw new Error('Registro sem confirmação.');
      syncStorage();
      if (state.grant?.actionKey !== event.actionKey || state.revocation) return;
      persist({ choice: { ...event, recordedAt: receipt.data.recordedAt }, grant: null });
      // Uma resposta idempotente pode pertencer a um aviso que já mudou no servidor.
      fresh = false;
      const verified = await refresh();
      if (!verified || !activeChoice() || config.services.length === 0) {
        ui.status(verified ? 'O aviso foi atualizado. Revise sua escolha.' : 'Coleta desativada. A configuração está indisponível.');
        return;
      }
      ui.status(storageAvailable ? '' : 'A escolha vale nesta página. O navegador está bloqueando o armazenamento.');
      ui.finish();
    } catch {
      ui.status('Não foi possível registrar sua autorização. Você pode tentar de novo ou usar só os necessários.');
    } finally {
      saving = false;
      ui.busy(false);
    }
  }

  const cached = validateConfig(readStored(configKey));
  if (cached) install(cached, false);
  void refresh();
  void resendRevocation();
  window.addEventListener('online', () => {
    void resendRevocation();
    if (!fresh) void refresh();
  });
  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    syncStorage();
    update();
    if (state.revocation) {
      pendingStatus();
      void resendRevocation();
    } else if (!saving) {
      ui?.status('');
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      syncStorage();
      fresh = false;
      update();
      void refresh();
      void resendRevocation();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      syncStorage();
      update();
    }
  });
}

const root = document.querySelector('[data-estradas-consent]');
if (root && (!root.dataset.siteOrigin || root.dataset.siteOrigin === location.origin) && !window[documentState]) {
  window[documentState] = true;
  initialize(root);
}
