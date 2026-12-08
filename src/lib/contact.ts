import {
  blockedFreeDomains,
  contactSubjects,
  MESSAGE_MAX_LENGTH,
  type ContactSubject,
  type ContactSubjectId,
} from './contact-data.ts';

export interface EmailValidationResult {
  valid: boolean;
  kind: 'empty' | 'error' | 'ok' | 'neutral';
  message: string;
}

export interface ContactFormInput {
  subjectId: ContactSubjectId;
  name: string;
  phone?: string;
  email: string;
  road?: string;
  city?: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  field?: 'name' | 'email' | 'message';
  error?: string;
  subject: ContactSubject;
}

export function getContactSubject(id: string): ContactSubject {
  return contactSubjects.find(subject => subject.id === id) ?? contactSubjects[0];
}

export function validateContactEmail(
  rawEmail: string,
  subjectId: ContactSubjectId,
): EmailValidationResult {
  const email = rawEmail.trim().toLowerCase();
  if (!email) {
    return { valid: false, kind: 'empty', message: '' };
  }

  const parts = email.split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1] || !parts[1].includes('.') || parts[1].startsWith('.') || parts[1].endsWith('.')) {
    return {
      valid: false,
      kind: 'error',
      message: 'Digite um endereço de e-mail válido.',
    };
  }

  const domain = parts[1];
  if (subjectId === 'sipe' && blockedFreeDomains.includes(domain)) {
    return {
      valid: false,
      kind: 'error',
      message: `O domínio "@${domain}" é pessoal/gratuito. Para Pedágios / SIPE, informe um e-mail corporativo (ex.: comercial@transportadora.com.br).`,
    };
  }

  if (subjectId === 'sipe') {
    return {
      valid: true,
      kind: 'ok',
      message: `Domínio corporativo "@${domain}" validado para atendimento SIPE.`,
    };
  }

  return { valid: true, kind: 'neutral', message: '' };
}

export function validateContactSubmission(input: ContactFormInput): ContactValidationResult {
  const subject = getContactSubject(input.subjectId);
  const name = input.name.trim();
  const message = input.message.trim();

  if (!name) {
    return {
      valid: false,
      field: 'name',
      error: 'Informe seu nome completo para validar a triagem.',
      subject,
    };
  }

  const emailCheck = validateContactEmail(input.email, subject.id);
  if (!emailCheck.valid) {
    return {
      valid: false,
      field: 'email',
      error: emailCheck.message || 'Informe um e-mail válido antes de continuar.',
      subject,
    };
  }

  if (!message) {
    return {
      valid: false,
      field: 'message',
      error: 'Escreva sua mensagem antes de continuar.',
      subject,
    };
  }

  if (message.length > MESSAGE_MAX_LENGTH) {
    return {
      valid: false,
      field: 'message',
      error: `A mensagem deve ter no máximo ${MESSAGE_MAX_LENGTH} caracteres.`,
      subject,
    };
  }

  return { valid: true, subject };
}
