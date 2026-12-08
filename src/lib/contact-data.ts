export type ContactSubjectId = 'redacao' | 'sipe' | 'marketing' | 'duvida' | 'sos';

export interface EmergencyContact {
  number: string;
  shortLabel: string;
  fullLabel: string;
}

export interface ContactSubject {
  id: ContactSubjectId;
  title: string;
  desc: string;
  dept: string;
  email: string;
  sla: string;
  bannerType: 'info' | 'warn';
  bannerLead: string;
  bannerDetail: string;
  showRoadFields?: boolean;
  tip?: {
    text: string;
    ctaLabel: string;
    href: string;
  };
  spanFull?: boolean;
}

export interface DirectChannel {
  area: string;
  email: string;
}

export interface ContactFaqItem {
  question: string;
  answer: string;
  link?: {
    label: string;
    href: string;
  };
  defaultOpen?: boolean;
}

export interface SocialChannel {
  id: string;
  label: string;
  fullWidth?: boolean;
  tone?: 'whatsapp' | 'default';
}

export const emergencyContacts: EmergencyContact[] = [
  { number: '191', shortLabel: 'PRF 191', fullLabel: 'Polícia Rodoviária Federal (PRF)' },
  { number: '192', shortLabel: 'SAMU 192', fullLabel: 'SAMU' },
  { number: '193', shortLabel: 'Bombeiros 193', fullLabel: 'Corpo de Bombeiros' },
];

export const contactSubjects: ContactSubject[] = [
  {
    id: 'redacao',
    title: 'Redação / Pauta',
    desc: 'Sugestões, correções e relatos de rodovias',
    dept: 'Redação Estradas',
    email: 'redacao@estradas.com.br',
    sla: 'até 24h úteis',
    bannerType: 'info',
    bannerLead: 'Destino: Redação Estradas',
    bannerDetail:
      'Prazo médio de referência: até 24h úteis. Se for relato de obra ou interdição, informe a rodovia e o km abaixo.',
    showRoadFields: true,
  },
  {
    id: 'sipe',
    title: 'Pedágios / SIPE',
    desc: 'Assinatura corporativa de planilhas',
    dept: 'Comercial SIPE',
    email: 'pedagios@estradas.com.br',
    sla: 'até 1 dia útil',
    bannerType: 'warn',
    bannerLead: 'Atendimento exclusivo corporativo (SIPE)',
    bannerDetail:
      'Para consultas sobre assinatura de planilhas de pedágio, utilize obrigatoriamente um e-mail corporativo (domínios gratuitos como @gmail, @hotmail, @yahoo ou @outlook não são aceitos).',
  },
  {
    id: 'marketing',
    title: 'Marketing / Anuncie',
    desc: 'Publicidade e parcerias comerciais',
    dept: 'Comercial & Mídia',
    email: 'comercial@estradas.com.br',
    sla: 'até 1 dia útil',
    bannerType: 'info',
    bannerLead: 'Destino: Comercial & Mídia',
    bannerDetail:
      'Prazo médio de referência: até 1 dia útil. Envie sua demanda para solicitar o Mídia Kit e os formatos disponíveis.',
  },
  {
    id: 'duvida',
    title: 'Dúvida de Trânsito',
    desc: 'Pergunte a Quem Entende',
    dept: 'Equipe Técnica — Pergunte a Quem Entende',
    email: 'redacao@estradas.com.br',
    sla: 'conforme curadoria editorial',
    bannerType: 'info',
    bannerLead: 'Destino: Especialistas do Portal',
    bannerDetail: 'Sua dúvida pode virar pauta respondida por nossos especialistas.',
    tip: {
      text: 'Já conferiu se sua dúvida foi respondida?',
      ctaLabel: 'Ver Pergunte a Quem Entende',
      href: '/pergunte-a-quem-entende/transporte-de-veiculos/',
    },
  },
  {
    id: 'sos',
    title: 'SOS Estradas',
    desc: 'Campanhas e entidades de vítimas',
    dept: 'Coordenação SOS Estradas',
    email: 'redacao@estradas.com.br',
    sla: 'até 24h úteis',
    bannerType: 'info',
    bannerLead: 'Destino: Coordenação SOS Estradas',
    bannerDetail:
      'Prazo médio de referência: até 24h úteis. Canal dedicado a campanhas gratuitas, estudos e apoio a entidades de vítimas.',
    spanFull: true,
  },
];

export const blockedFreeDomains: readonly string[] = [
  'gmail.com',
  'hotmail.com',
  'outlook.com',
  'live.com',
  'yahoo.com',
  'yahoo.com.br',
  'uol.com.br',
  'bol.com.br',
  'terra.com.br',
  'icloud.com',
  'globo.com',
];

export const directChannels: DirectChannel[] = [
  { area: 'Redação & Pautas', email: 'redacao@estradas.com.br' },
  { area: 'Pedágios & SIPE', email: 'pedagios@estradas.com.br' },
  { area: 'Comercial & Mídia', email: 'comercial@estradas.com.br' },
];

export const contactFaqs: ContactFaqItem[] = [
  {
    question: 'O Estradas.com.br aplica ou recorre de multas de trânsito?',
    answer:
      'Não. Somos um portal independente de notícias e segurança viária. Recursos de multas devem ser feitos diretamente no órgão autuador (PRF, DER, DNIT ou Detran) ou via Carteira Digital de Trânsito (CDT).',
    defaultOpen: true,
  },
  {
    question: 'Como posso usar o material das campanhas do SOS Estradas na minha empresa?',
    answer:
      'O uso é gratuito. Na seção de Campanhas Educativas do SOS Estradas você confere as peças prontas e as versões com espaço reservado para aplicar a logomarca da sua empresa ou entidade.',
    link: {
      label: 'Abrir Campanhas Educativas',
      href: '/sos-estradas/campanhas-educativas/',
    },
  },
  {
    question: 'Como consultar valores de pedágio ou assinar o SIPE?',
    answer:
      'Empresas e transportadoras podem conhecer o SIPE (Sistema de Informações sobre Pedágios) na página de Pedágios ou selecionar o assunto "Pedágios / SIPE" ao lado usando um e-mail corporativo oficial.',
    link: {
      label: 'Ver página Pedágios / SIPE',
      href: '/pedagios/',
    },
  },
  {
    question: 'Como anunciar no portal ou solicitar o Mídia Kit?',
    answer:
      'Selecione o assunto "Marketing / Anuncie" no formulário ao lado ou utilize o endereço comercial@estradas.com.br para solicitar o Mídia Kit atualizado.',
  },
];

export const socialChannels: SocialChannel[] = [
  {
    id: 'whatsapp',
    label: 'WhatsApp de Alertas das Rodovias',
    fullWidth: true,
    tone: 'whatsapp',
  },
  { id: 'youtube', label: 'YouTube' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'x', label: 'Twitter / X' },
  { id: 'facebook', label: 'Facebook' },
];

export const MESSAGE_MAX_LENGTH = 1000;
