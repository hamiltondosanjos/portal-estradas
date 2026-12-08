// Dados da página institucional "Quem Somos — SOS Estradas",
// reproduzidos de design-references/about.html (lidos, não executados).
// Fotos locais reais em public/images/collaborators/ e links para os perfis em /colaboradores/[slug]/.

export interface AboutKpi {
  value: string;
  label: string;
}

export interface AboutPillar {
  title: string;
  text: string;
  icon: 'shield' | 'bell' | 'copy' | 'building';
  ctaLabel?: string;
  ctaHref?: string;
}

export interface TimelineMilestone {
  year: string;
  label: string;
  title: string;
  desc: string;
}

export interface PermanentMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  profileHref: string;
  bio: string;
  fullBio: string;
}

export interface PartnerEntity {
  name: string;
  lead: string;
  desc: string;
}

export interface NextStepCard {
  title: string;
  desc: string;
  linkLabel: string;
  href: string;
  icon: 'bell' | 'copy' | 'message';
}

export const aboutKpis: AboutKpi[] = [
  { value: 'Desde 2000', label: 'Atuação contínua e independente' },
  { value: '100% Voluntário', label: 'Rede de especialistas e colaboradores' },
  { value: '4 Frentes', label: 'Estudos, Campanhas, Legislação e Vítimas' },
];

export const aboutPillars: AboutPillar[] = [
  {
    title: 'Ideias Simples, Grande Impacto',
    text: 'Reúne especialistas e colaboradores voluntários que contribuem com soluções práticas e objetivas para reduzir tragédias nas rodovias brasileiras.',
    icon: 'shield',
  },
  {
    title: 'Campanhas Educativas Inéditas',
    text: 'Desenvolve regularmente campanhas de conscientização com temas inéditos e material 100% gratuito para motoristas, transportadoras e órgãos públicos.',
    icon: 'bell',
    ctaLabel: 'Conhecer nossas campanhas',
    ctaHref: '/sos-estradas/campanhas-educativas/',
  },
  {
    title: 'Estudos e Pesquisas Independentes',
    text: 'Produz levantamentos técnicos e estatísticos em prol da segurança viária e preservação da vida, servindo de referência para a imprensa e o setor.',
    icon: 'copy',
    ctaLabel: 'Explorar estudos e pesquisas',
    ctaHref: '/sos-estradas/estudos-e-pesquisas/',
  },
  {
    title: 'Aperfeiçoamento da Legislação',
    text: 'Colabora diretamente com entidades de vítimas de trânsito e parlamentares para aprimorar leis de fiscalização, exame toxicológico e proteção à vida.',
    icon: 'building',
  },
];

export const timelineMilestones: TimelineMilestone[] = [
  {
    year: '2000',
    label: 'Fundação',
    title: '2000 — Fundação do SOS Estradas',
    desc: 'Nasce o Programa de Segurança nas Estradas do portal Estradas.com.br, com o propósito inédito de unir jornalismo especializado, dados técnicos e ideias simples para reduzir mortes nas rodovias brasileiras.',
  },
  {
    year: '2005 – 2015',
    label: 'Estudos e Campanhas',
    title: '2005 – 2015 — Estudos Pioneiros e Campanhas Educativas',
    desc: 'Expansão dos levantamentos independentes sobre fadiga, uso de drogas na boleia, excesso de velocidade e infraestrutura, acompanhados de campanhas gratuitas adotadas por transportadoras e órgãos públicos.',
  },
  {
    year: '2016 – 2022',
    label: 'Aliança pelas Vítimas',
    title: '2016 – 2022 — Aliança pelas Vítimas e Legislação',
    desc: 'Fortalecimento da parceria com entidades como Não Foi Acidente e Trânsito Amigo, atuando ativamente em defesa do exame toxicológico, da fiscalização eletrônica e do aperfeiçoamento do Código de Trânsito.',
  },
  {
    year: '2023 – 2026',
    label: 'Segurança Viária Digital',
    title: '2023 – 2026 — Segurança Viária Digital e Mobilização Nacional',
    desc: 'Consolidação como referência nacional em dados rodoviários, ampliando o alcance digital para milhões de motoristas e modernizando o acesso a estudos, campanhas e orientações técnicas.',
  },
];

export const permanentMembers: PermanentMember[] = [
  {
    id: 'pedrosa',
    name: 'Fernando Pedrosa',
    role: 'Gestão de Segurança Viária',
    photo: '/images/collaborators/pedrosa.jpg',
    profileHref: '/colaboradores/pedrosa/',
    bio: 'Foi um dos responsáveis pelo Programa PARE de redução de acidentes do governo federal.',
    fullBio: 'Especialista em gestão de segurança viária e transporte rodoviário, teve papel central no Programa PARE (Programa de Redução de Acidentes) do governo federal. Colabora desde o início com o SOS Estradas em análises sobre infraestrutura, gestão de risco e transporte de cargas.',
  },
  {
    id: 'kleinubing',
    name: 'Rodrigo Kleinübing',
    role: 'Perícia de Acidentes',
    photo: '/images/collaborators/kleinubing.jpg',
    profileHref: '/colaboradores/kleinubing/',
    bio: 'Um dos maiores especialistas em perícia de acidentes de trânsito do Brasil.',
    fullBio: 'Engenheiro e perito de referência nacional em reconstrução de sinistros rodoviários, dinâmica veicular e sistemas de freios. Contribui com o SOS Estradas traduzindo causas técnicas de tragédias em medidas concretas de prevenção.',
  },
  {
    id: 'diniz',
    name: 'Fernando Diniz',
    role: 'Entidades de Vítimas',
    photo: '/images/collaborators/diniz.jpg',
    profileHref: '/colaboradores/diniz/',
    bio: 'Presidente da Trânsito Amigo, entidade de vítimas de trânsito.',
    fullBio: 'Presidente da Associação Trânsito Amigo, atua há décadas no acolhimento de famílias de vítimas, mobilização social pela Lei Seca e campanhas de conscientização que colocam a preservação da vida no centro do debate público.',
  },
  {
    id: 'rodolfo',
    name: 'Rodolfo Alberto Rizzotto',
    role: 'Fundador e Coordenador',
    photo: '/images/collaborators/rodolfo.jpg',
    profileHref: '/colaboradores/rodolfo/',
    bio: 'Editor do Estradas.com.br, com vários livros e estudos publicados sobre segurança viária.',
    fullBio: 'Jornalista desde 1987, formado em Direito e Economia com mestrado em Planificação em Roma. Criador do Estradas.com.br, coordenador do SOS Estradas e autor de livros e estudos de referência sobre segurança nas rodovias brasileiras.',
  },
];

export const partnerEntities: PartnerEntity[] = [
  {
    name: 'Não Foi Acidente',
    lead: 'Coordenada por Ava Gambel',
    desc: 'Movimento de referência nacional no combate à impunidade no trânsito, atuando pela responsabilização de condutores embriagados e pela conscientização da sociedade.',
  },
  {
    name: 'Trânsito Amigo',
    lead: 'Presidida por Fernando Diniz',
    desc: 'Associação de parentes, amigos e vítimas de trânsito que acolhe famílias, promove educação viária e articula avanços na legislação brasileira de segurança no trânsito.',
  },
];

export const nextStepCards: NextStepCard[] = [
  {
    title: 'Conhecer Campanhas',
    desc: 'Baixe gratuitamente cartazes, posts e artes com espaço para a logomarca da sua empresa.',
    linkLabel: 'Acessar campanhas',
    href: '/sos-estradas/campanhas-educativas/',
    icon: 'bell',
  },
  {
    title: 'Explorar Estudos',
    desc: 'Consulte levantamentos exclusivos com dados da PRF, ONU e relatórios internacionais.',
    linkLabel: 'Ver estudos e dados',
    href: '/sos-estradas/estudos-e-pesquisas/',
    icon: 'copy',
  },
  {
    title: 'Pergunte a Quem Entende',
    desc: 'Tire dúvidas práticas sobre transporte, legislação e segurança viária com especialistas.',
    linkLabel: 'Enviar uma dúvida',
    href: '/pergunte-a-quem-entende/transporte-de-veiculos/',
    icon: 'message',
  },
];

export const volunteerAreas = [
  'Especialista / Artigos Técnicos',
  'Divulgação de Campanhas em Empresa / Frota',
  'Entidade de Vítimas / Projeto Social',
  'Sugestão de Pauta ou Estudo',
] as const;
