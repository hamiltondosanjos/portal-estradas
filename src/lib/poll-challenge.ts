interface Turnstile {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
}

let loading: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
  if (loading) return loading;
  loading = new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    const timer = window.setTimeout(fail, 12000);
    function fail() {
      window.clearTimeout(timer);
      script.remove();
      reject(new Error('Turnstile indisponível.'));
    }
    script.addEventListener('error', fail, { once: true });
    script.addEventListener('load', () => {
      const turnstile = (window as Window & { turnstile?: Turnstile }).turnstile;
      if (!turnstile) return fail();
      window.clearTimeout(timer);
      resolve(turnstile);
    }, { once: true });
    document.head.append(script);
  }).catch(error => {
    loading = undefined;
    throw error;
  });
  return loading;
}

export async function renderPollChallenge(
  container: HTMLElement,
  sitekey: string,
  onToken: (token: string) => void,
  onExpired: () => void,
  onError: () => void,
): Promise<() => void> {
  const turnstile = await loadTurnstile();
  const id = turnstile.render(container, {
    sitekey, size: 'flexible', language: 'pt-br', 'response-field': false,
    callback: onToken, 'expired-callback': onExpired, 'error-callback': onError,
  });
  return () => turnstile.remove(id);
}
