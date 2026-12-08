// Interações da página "Quem Somos — SOS Estradas".
// Linha do tempo interativa, diálogo de perfil com link real para /colaboradores/[slug]/
// e diálogo de colaboração (apenas validação, sem envio externo, usando textContent).
import { getPermanentMember, getTimelineMilestone } from '../lib/about';
import { validateEmail } from '../lib/campaign-detail';

const root = document.querySelector<HTMLElement>('.abt-page')!;

// 1. Linha do Tempo Interativa
const tlButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-abt-timeline]')];
const tlTitle = root.querySelector<HTMLElement>('#abt-tl-title')!;
const tlDesc = root.querySelector<HTMLElement>('#abt-tl-desc')!;

tlButtons.forEach(button => {
  button.addEventListener('click', () => {
    const milestone = getTimelineMilestone(Number(button.dataset.abtTimeline));
    tlTitle.textContent = milestone.title;
    tlDesc.textContent = milestone.desc;
    tlButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
  });
  button.disabled = false;
});

// 2. Diálogos nativos (foco preso + Escape + restauração)
let dialogOpener: HTMLElement | null = null;
function openDialog(dialog: HTMLDialogElement, trigger: HTMLElement | null) {
  dialogOpener = trigger;
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector<HTMLElement>('[data-abt-close]')!.focus({ preventScroll: true });
}

root.querySelectorAll<HTMLDialogElement>('dialog').forEach(dialog => {
  dialog.querySelectorAll('[data-abt-close]').forEach(btn => btn.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('close', () => { dialogOpener?.focus({ preventScroll: true }); dialogOpener = null; });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) {
      dialog.close();
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea')]
      .filter(el => !(el as HTMLButtonElement).disabled && !el.hidden && el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable.at(-1)!;
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  });
});

// 3. Diálogo de Perfil de Colaborador
const profileDialog = root.querySelector<HTMLDialogElement>('#abt-profile-dialog')!;
const profilePhoto = profileDialog.querySelector<HTMLImageElement>('#abt-profile-photo')!;
const profileRole = profileDialog.querySelector<HTMLElement>('#abt-profile-role')!;
const profileName = profileDialog.querySelector<HTMLElement>('#abt-profile-name')!;
const profileBio = profileDialog.querySelector<HTMLElement>('#abt-profile-bio')!;
const profileLink = profileDialog.querySelector<HTMLAnchorElement>('#abt-profile-link')!;

root.querySelectorAll<HTMLButtonElement>('[data-abt-member]').forEach(button => {
  button.addEventListener('click', () => {
    const member = getPermanentMember(button.dataset.abtMember!);
    if (!member) return;
    profilePhoto.src = member.photo;
    profilePhoto.alt = `Foto de ${member.name}`;
    profileRole.textContent = member.role;
    profileName.textContent = member.name;
    profileBio.textContent = member.fullBio;
    profileLink.href = member.profileHref;
    openDialog(profileDialog, button);
  });
  button.disabled = false;
});

// 4. Diálogo de Colaboração / Voluntário (apenas conferência de preenchimento)
const volDialog = root.querySelector<HTMLDialogElement>('#abt-volunteer-dialog')!;
const volFormWrap = volDialog.querySelector<HTMLElement>('#abt-vol-form-wrap')!;
const volSuccess = volDialog.querySelector<HTMLElement>('#abt-vol-success')!;
const volForm = volDialog.querySelector<HTMLFormElement>('#abt-vol-form')!;
const vName = volForm.querySelector<HTMLInputElement>('#abt-v-name')!;
const vEmail = volForm.querySelector<HTMLInputElement>('#abt-v-email')!;
const vArea = volForm.querySelector<HTMLSelectElement>('#abt-v-area')!;
const vMsg = volForm.querySelector<HTMLTextAreaElement>('#abt-v-msg')!;
const openVolBtn = root.querySelector<HTMLButtonElement>('#abt-open-volunteer')!;

openVolBtn.addEventListener('click', () => {
  volFormWrap.hidden = false;
  volSuccess.hidden = true;
  openDialog(volDialog, openVolBtn);
});
openVolBtn.disabled = false;

[vName, vEmail, vMsg].forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
volForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!vName.value.trim()) { vName.setCustomValidity('Informe seu nome completo.'); vName.reportValidity(); return; }
  if (!validateEmail(vEmail.value)) { vEmail.setCustomValidity('Informe um e-mail válido.'); vEmail.reportValidity(); return; }
  if (!vMsg.value.trim()) { vMsg.setCustomValidity('Conte brevemente sua experiência ou ideia.'); vMsg.reportValidity(); return; }

  volSuccess.querySelector('p')!.textContent = `Preenchimento conferido para ${vName.value.trim()} (${vArea.value}). Nenhum cadastro ou e-mail foi enviado nesta prévia local.`;
  volForm.reset();
  volFormWrap.hidden = true;
  volSuccess.hidden = false;
  volSuccess.querySelector<HTMLElement>('h2')!.focus();
});
volForm.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLButtonElement>('input, select, textarea, button').forEach(el => { el.disabled = false; });
