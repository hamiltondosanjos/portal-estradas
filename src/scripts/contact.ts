import {
  contactSubjects,
  MESSAGE_MAX_LENGTH,
  type ContactSubjectId,
} from '../lib/contact-data';
import {
  getContactSubject,
  validateContactEmail,
  validateContactSubmission,
} from '../lib/contact';

function initContactPage() {
  const root = document.querySelector<HTMLElement>('[data-contact-root]');
  if (!root) return;

  // Habilita controles interativos (progressive enhancement)
  root.querySelectorAll<HTMLButtonElement | HTMLInputElement | HTMLTextAreaElement>(
    'button[disabled], input[disabled], textarea[disabled]',
  ).forEach(el => {
    el.disabled = false;
  });

  const subjectButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-subject-id]'),
  );
  const banner = root.querySelector<HTMLElement>('[data-context-banner]');
  const bannerLead = root.querySelector<HTMLElement>('[data-banner-lead]');
  const bannerDetail = root.querySelector<HTMLElement>('[data-banner-detail]');
  const bannerTip = root.querySelector<HTMLElement>('[data-banner-tip]');
  const bannerTipText = root.querySelector<HTMLElement>('[data-banner-tip-text]');
  const bannerTipLink = root.querySelector<HTMLAnchorElement>('[data-banner-tip-link]');
  const bannerTipCta = root.querySelector<HTMLElement>('[data-banner-tip-cta]');
  const redacaoExtra = root.querySelector<HTMLElement>('[data-redacao-extra]');

  const formWrapper = root.querySelector<HTMLElement>('#ctc-form-wrapper');
  const form = root.querySelector<HTMLFormElement>('[data-contact-form]');
  const nameInput = root.querySelector<HTMLInputElement>('#ctc-name');
  const phoneInput = root.querySelector<HTMLInputElement>('#ctc-phone');
  const emailInput = root.querySelector<HTMLInputElement>('#ctc-email');
  const roadInput = root.querySelector<HTMLInputElement>('#ctc-road');
  const cityInput = root.querySelector<HTMLInputElement>('#ctc-city');
  const messageInput = root.querySelector<HTMLTextAreaElement>('#ctc-message');
  const emailFeedback = root.querySelector<HTMLElement>('[data-email-feedback]');
  const charCounter = root.querySelector<HTMLElement>('[data-char-counter]');
  const formError = root.querySelector<HTMLElement>('[data-form-error]');

  const resultPanel = root.querySelector<HTMLElement>('[data-result-panel]');
  const resultSummary = root.querySelector<HTMLElement>('[data-result-summary]');
  const resultDept = root.querySelector<HTMLElement>('[data-result-dept]');
  const resultEmail = root.querySelector<HTMLElement>('[data-result-email]');
  const resultCopyBtn = root.querySelector<HTMLButtonElement>('[data-result-copy]');
  const resultResetBtn = root.querySelector<HTMLButtonElement>('[data-result-reset]');

  const socialStatus = root.querySelector<HTMLElement>('[data-social-status]');
  const toastRegion = root.querySelector<HTMLElement>('[data-toast-region]');

  let activeSubjectId: ContactSubjectId = contactSubjects[0].id;
  let lastValidatedEmail = contactSubjects[0].email;

  function showToast(message: string) {
    if (!toastRegion) return;
    const item = document.createElement('div');
    item.className = 'ctc-toast';
    item.textContent = message;
    toastRegion.appendChild(item);
    window.setTimeout(() => {
      item.remove();
    }, 3200);
  }

  async function copyText(text: string): Promise<boolean> {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback abaixo
      }
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }

  function updateEmailUI() {
    if (!emailInput || !emailFeedback) return;
    const check = validateContactEmail(emailInput.value, activeSubjectId);
    emailInput.classList.remove('is-invalid', 'is-valid');
    emailFeedback.classList.remove('is-error', 'is-ok');

    if (check.kind === 'empty') {
      emailFeedback.textContent = '';
      emailFeedback.hidden = true;
      return;
    }

    if (check.kind === 'error') {
      emailInput.classList.add('is-invalid');
      emailFeedback.classList.add('is-error');
      emailFeedback.textContent = check.message;
      emailFeedback.hidden = false;
      return;
    }

    emailInput.classList.add('is-valid');
    if (check.kind === 'ok') {
      emailFeedback.classList.add('is-ok');
      emailFeedback.textContent = check.message;
      emailFeedback.hidden = false;
    } else {
      emailFeedback.textContent = '';
      emailFeedback.hidden = true;
    }
  }

  function selectSubject(id: ContactSubjectId) {
    activeSubjectId = id;
    const subject = getContactSubject(id);

    subjectButtons.forEach(btn => {
      const isSelected = btn.dataset.subjectId === subject.id;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-checked', String(isSelected));
    });

    if (banner) {
      banner.classList.toggle('is-warn', subject.bannerType === 'warn');
    }
    if (bannerLead) bannerLead.textContent = subject.bannerLead;
    if (bannerDetail) bannerDetail.textContent = subject.bannerDetail;

    if (bannerTip && bannerTipText && bannerTipLink && bannerTipCta) {
      if (subject.tip) {
        bannerTipText.textContent = subject.tip.text;
        bannerTipCta.textContent = subject.tip.ctaLabel;
        bannerTipLink.href = subject.tip.href;
        bannerTip.hidden = false;
      } else {
        bannerTip.hidden = true;
      }
    }

    if (redacaoExtra) {
      redacaoExtra.hidden = !subject.showRoadFields;
    }

    if (emailInput) {
      emailInput.placeholder =
        subject.id === 'sipe'
          ? 'nome@suaempresa.com.br (e-mail corporativo)'
          : 'seuemail@exemplo.com.br';
    }

    updateEmailUI();
  }

  subjectButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.subjectId as ContactSubjectId | undefined;
      if (id) selectSubject(id);
    });
  });

  emailInput?.addEventListener('input', () => {
    updateEmailUI();
    if (formError) formError.hidden = true;
  });

  messageInput?.addEventListener('input', () => {
    if (charCounter) {
      charCounter.textContent = `${messageInput.value.length}/${MESSAGE_MAX_LENGTH}`;
    }
    if (formError) formError.hidden = true;
  });

  nameInput?.addEventListener('input', () => {
    if (formError) formError.hidden = true;
  });

  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!nameInput || !emailInput || !messageInput) return;

    const validation = validateContactSubmission({
      subjectId: activeSubjectId,
      name: nameInput.value,
      phone: phoneInput?.value ?? '',
      email: emailInput.value,
      road: roadInput?.value ?? '',
      city: cityInput?.value ?? '',
      message: messageInput.value,
    });

    if (!validation.valid) {
      if (formError) {
        formError.textContent = validation.error ?? 'Verifique os campos obrigatórios.';
        formError.hidden = false;
      }
      if (validation.field === 'email') {
        updateEmailUI();
        emailInput.focus();
      } else if (validation.field === 'name') {
        nameInput.focus();
      } else if (validation.field === 'message') {
        messageInput.focus();
      }
      return;
    }

    if (formError) formError.hidden = true;

    const subject = validation.subject;
    lastValidatedEmail = subject.email;

    if (formWrapper) formWrapper.hidden = true;
    if (resultPanel) resultPanel.hidden = false;
    if (resultSummary) {
      resultSummary.textContent = `${nameInput.value.trim()}, os dados foram validados localmente para "${subject.title}". Como este é um laboratório local sem servidor de envio conectado, nenhuma mensagem foi transmitida.`;
    }
    if (resultDept) resultDept.textContent = `${subject.dept} (referência: ${subject.sla})`;
    if (resultEmail) resultEmail.textContent = subject.email;

    showToast('Validação local concluída. Nenhum envio externo foi realizado.');
  });

  resultCopyBtn?.addEventListener('click', async () => {
    const ok = await copyText(lastValidatedEmail);
    showToast(
      ok
        ? `E-mail ${lastValidatedEmail} copiado.`
        : `Não foi possível copiar automaticamente. Endereço: ${lastValidatedEmail}`,
    );
  });

  resultResetBtn?.addEventListener('click', () => {
    form?.reset();
    if (charCounter) charCounter.textContent = `0/${MESSAGE_MAX_LENGTH}`;
    if (emailInput) emailInput.classList.remove('is-valid', 'is-invalid');
    if (emailFeedback) {
      emailFeedback.textContent = '';
      emailFeedback.hidden = true;
    }
    if (formError) formError.hidden = true;
    if (resultPanel) resultPanel.hidden = true;
    if (formWrapper) formWrapper.hidden = false;
    selectSubject(activeSubjectId);
    nameInput?.focus();
  });

  root.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail;
      if (!email) return;
      const ok = await copyText(email);
      const labelSpan = btn.querySelector('span');
      if (ok && labelSpan) {
        const previous = labelSpan.textContent;
        labelSpan.textContent = 'Copiado';
        window.setTimeout(() => {
          labelSpan.textContent = previous;
        }, 2000);
      }
      showToast(
        ok
          ? `E-mail ${email} copiado.`
          : `Copie manualmente o endereço: ${email}`,
      );
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-social-channel]').forEach(btn => {
    btn.addEventListener('click', () => {
      const label = btn.dataset.socialChannel ?? 'Canal externo';
      const msg = `${label}: link externo ainda não conectado neste laboratório local.`;
      if (socialStatus) {
        socialStatus.textContent = msg;
        socialStatus.hidden = false;
      }
      showToast(msg);
    });
  });

  selectSubject(activeSubjectId);
}

initContactPage();
