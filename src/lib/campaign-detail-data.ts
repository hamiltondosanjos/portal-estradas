// Dados da página de campanha unificada "Mega-Sena no Trânsito",
// reproduzidos de design-references/campaign-detail.html (lidos, não executados).
// Contagens, apoiadores, votos e comentários são exemplos demonstrativos do protótipo.

export type KitVersion = 'ready' | 'brand';

export interface CampaignFormat {
  id: 'feed' | 'stories' | 'cartaz' | 'banner';
  title: string;
  specs: string;
  desc: string;
  fileReady: string;
  fileBrand: string;
  w: number;
  h: number;
}

export interface ImpactStat {
  value: string;
  desc: string;
  alert?: boolean;
}

export interface ExampleSupporter {
  name: string;
  city: string;
  where: string;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface ExampleComment {
  id: string;
  author: string;
  time: string;
  text: string;
  likes: number;
}

export const impactStats: ImpactStat[] = [
  { value: '35 mil+', desc: 'Mortes por ano no trânsito brasileiro devido a sinistros evitáveis.' },
  { value: '8.000x', desc: 'Mais chances de morrer no trânsito do que ganhar na Mega da Virada (0,016% vs 0,000002%).', alert: true },
  { value: '48.000x', desc: 'Mais chances de sofrer invalidez permanente no trânsito (dados DPVAT).', alert: true },
];

export const campaignFormats: CampaignFormat[] = [
  {
    id: 'feed',
    title: 'Arte para Feed / WhatsApp',
    specs: '1080 × 1080 px • PNG Alta Resolução',
    desc: 'Ideal para Instagram, Facebook e envio rápido em grupos de WhatsApp.',
    fileReady: 'sos_estradas_mega_feed_1080x1080.png',
    fileBrand: 'sos_estradas_mega_feed_SUA_LOGO.png',
    w: 220,
    h: 220,
  },
  {
    id: 'stories',
    title: 'Arte para Stories / Status',
    specs: '1080 × 1920 px • PNG Vertical',
    desc: 'Formato em tela cheia para Stories do Instagram e Status do WhatsApp.',
    fileReady: 'sos_estradas_mega_stories_1080x1920.png',
    fileBrand: 'sos_estradas_mega_stories_SUA_LOGO.png',
    w: 150,
    h: 266,
  },
  {
    id: 'cartaz',
    title: 'Cartaz para Impressão (A3 / Mural)',
    specs: 'PDF CMYK • 300 DPI',
    desc: 'Ideal para SIPAT, murais de transportadoras, garagens e postos.',
    fileReady: 'sos_estradas_mega_cartaz_A3.pdf',
    fileBrand: 'sos_estradas_mega_cartaz_A3_SUA_LOGO.pdf',
    w: 185,
    h: 260,
  },
  {
    id: 'banner',
    title: 'Banner Horizontal / LinkedIn',
    specs: '1200 × 628 px • PNG',
    desc: 'Ideal para LinkedIn, portais de notícias, intranet e TV corporativa.',
    fileReady: 'sos_estradas_mega_banner_1200x628.png',
    fileBrand: 'sos_estradas_mega_banner_SUA_LOGO.png',
    w: 280,
    h: 150,
  },
];

export const exampleSupporters: ExampleSupporter[] = [
  { name: 'Transportadora Rota Sul', city: 'Curitiba/PR', where: 'Frota e SIPAT' },
  { name: 'Sindicato dos Motoristas de Campinas', city: 'Campinas/SP', where: 'Redes e Mural' },
  { name: 'Auto Viação Serra Azul', city: 'Belo Horizonte/MG', where: 'Garagens e Intranet' },
];

export const supporterChannels = [
  'Redes Sociais e WhatsApp da Frota',
  'Mural Interno / SIPAT',
  'Intranet e E-mail Corporativo',
  'Todos os canais',
] as const;

export const examplePollOptions: PollOption[] = [
  { id: 'p1', label: 'Excesso de velocidade', votes: 315 },
  { id: 'p2', label: 'Celular ao volante', votes: 382 },
  { id: 'p3', label: 'Ultrapassagem proibida', votes: 214 },
  { id: 'p4', label: 'Cansaço e direção sob efeito de álcool/drogas', votes: 213 },
];

export const exampleComments: ExampleComment[] = [
  {
    id: 'cm1',
    author: 'Roberto Mendes • Motorista carreteiro',
    time: 'Exemplo do protótipo',
    text: 'Campanha necessária! Já baixei a versão para WhatsApp e mandei no grupo da transportadora. Os números da Mega-Sena fazem qualquer um parar para pensar.',
    likes: 19,
  },
  {
    id: 'cm2',
    author: 'Juliana Costa • RH / Segurança do Trabalho',
    time: 'Exemplo do protótipo',
    text: 'Excelente ter o cartaz A3 com espaço para nossa logomarca. Vamos imprimir e colocar em todos os quadros da nossa SIPAT este mês.',
    likes: 12,
  },
];
