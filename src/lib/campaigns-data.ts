// Catálogo e temas da vitrine SOS Estradas. Texto e mídia das páginas ficam no arquivo de coleta.

export const CAMPAIGNS_PATH = '/campanhas/';
export const LEGACY_CAMPAIGNS_PATH = '/sos-estradas/campanhas-educativas/';

export const campaignCategories = [
  'Comportamento',
  'Transporte Profissional',
  'Pedestres & Motos',
  'Clima & Rodovia',
  'Datas Especiais',
] as const;

export type CampaignCategory = (typeof campaignCategories)[number];

export interface Campaign {
  id: string;
  title: string;
  path: string;
  kitPath: string;
  category: CampaignCategory;
  art: string;
  summary: string;
  featured?: boolean;
}

export const campaigns: Campaign[] = [
  { id: 'c1', path: '/dia-mundial-de-vitimas-do-transito/', kitPath: '/material-da-campanha-dia-mundial-em-memoria-das-vitimas-de-transito/', title: 'Dia Mundial em Memória das Vítimas de Trânsito: Brasil poderia evitar 20 mil mortes por ano', category: 'Datas Especiais', art: 'vitimas', summary: 'Campanha em homenagem às famílias das vítimas, reforçando que sinistros de trânsito são evitáveis com fiscalização e respeito às leis.' },
  { id: 'c2', path: '/nao-aposte-sua-vida-no-transito/', kitPath: '/download-quer-apostar-sua-vida/', title: 'Você tem 8 mil vezes mais chances de morrer no trânsito que ganhar na Mega Sena', category: 'Comportamento', art: 'mega', featured: true, summary: 'Campanha de 2023 que compara as chances na Mega da Virada com o risco de morte e invalidez no trânsito.' },
  { id: 'c3', path: '/cuidado-com-a-neblina-voce-pode-acabar-numa-estrada-sem-saida/', kitPath: '/material-para-download-cuidado-com-a-neblina/', title: 'Cuidado com a neblina! Você pode acabar numa estrada sem saída!', category: 'Clima & Rodovia', art: 'neblina', summary: 'Orientações práticas para dirigir com visibilidade reduzida em serras e trechos críticos, evitando engavetamentos.' },
  { id: 'c4', path: '/sos-estradas-separou-20-dicas-para-voce-viajar-de-onibus-com-seguranca-e-identificar-situacoes-de-risco/', kitPath: '/material-para-download-campanha-passagem-de-onibus/', title: 'Veja 20 dicas para você viajar de ônibus com segurança e identificar situações de risco', category: 'Clima & Rodovia', art: 'onibus', summary: 'Checklist completo para o passageiro verificar regularidade da empresa, uso do cinto e condições antes de embarcar.' },
  { id: 'c5', path: '/o-cansaco-mata/', kitPath: '/material-para-download/', title: 'Cansaço Mata: 20% dos acidentes acontecem com motoristas cansados e causam 30% das mortes', category: 'Comportamento', art: 'cansaco', summary: 'Alerta sobre fadiga ao volante, sono em rodovias de longa distância e a importância de respeitar pausas de descanso.' },
  { id: 'c6', path: '/profissional-de-verdade-usa-o-cinto-de-seguranca/', kitPath: '/material-para-download-profissional-de-verdade-usa-o-cinto-de-seguranca/', title: 'Profissional de verdade usa o cinto de segurança', category: 'Transporte Profissional', art: 'cinto', summary: 'Campanha voltada a caminhoneiros e motoristas de ônibus sobre como o cinto reduz drasticamente a gravidade em tombamentos.' },
  { id: 'c7', path: '/campanha-para-preservacao-da-vida-de-quem-trabalha-nas-rodovias-garantindo-nossa-seguranca/', kitPath: '/material-para-download-respeite-a-vida-de-quem-trabalha-para-proteger-a-sua/', title: 'Campanha para preservação da vida de quem trabalha nas rodovias garantindo nossa segurança', category: 'Transporte Profissional', art: 'trabalhadores', summary: 'Conscientização para motoristas reduzirem a velocidade em trechos de obras e protegerem operários e equipes de resgate.' },
  { id: 'c8', path: '/viaje-bem-informado/', kitPath: '/material-para-downloado-viaje-bem-informado/', title: 'Viaje bem informado!', category: 'Clima & Rodovia', art: 'informado', summary: 'Peças da campanha com telefones úteis e orientações para se informar antes da viagem.' },
  { id: 'c9', path: '/em-2021-morreram-mais-de-2-mil-pedestres-nas-rodovias-e-7-mil-ficaram-feridos/', kitPath: '/pedestre-material-para-download/', title: 'Em 2021, morreram mais de 2 mil pedestres nas rodovias e 7 mil ficaram feridos', category: 'Pedestres & Motos', art: 'pedestres', summary: 'Alerta para travessias em trechos urbanos de rodovias, uso de passarelas e atenção redobrada dos condutores à noite.' },
  { id: 'c10', path: '/uso-do-capacete-pode-ser-a-diferenca-entre-a-vida-e-a-morte/', kitPath: '/material-para-download-capacete/', title: 'Uso do capacete pode ser a diferença entre a vida e a morte', category: 'Pedestres & Motos', art: 'capacete', summary: 'Orientações da campanha sobre o uso do capacete por motociclistas.' },
  { id: 'c11', path: '/velocidade-que-mata-e-a-impunidade-remunerada-no-transito-brasileiro/', kitPath: '/material-para-download-velocimetro/', title: 'Velocidade que mata e a impunidade remunerada no trânsito brasileiro', category: 'Comportamento', art: 'velocidade', summary: 'Mostra como o excesso de velocidade multiplica a força do impacto e reduz o tempo de reação do motorista.' },
  { id: 'c12', path: '/saiba-como-usar-a-caixa-preta-em-beneficio-da-sua-seguranca-e-dos-demais/', kitPath: '/material-para-download-tacografo/', title: 'Saiba como usar a “caixa preta” em benefício da sua segurança e a dos demais', category: 'Transporte Profissional', art: 'tacografo', summary: 'Explica como o cronotacógrafo protege o motorista profissional, comprova jornadas e ajuda a prevenir sinistros.' },
  { id: 'c13', path: '/campanha-nao-seja-vitima-da-escravidao-sobre-rodas/', kitPath: '/material-para-download-escravidao/', title: 'Campanha “Não seja vítima da escravidão sobre rodas”', category: 'Transporte Profissional', art: 'escravidao', summary: 'Combate a jornadas exaustivas impostas a caminhoneiros e uso de estimulantes para cumprir prazos irreais.' },
  { id: 'c14', path: '/campanha-ponto-cego/', kitPath: '/material-para-download-ponto-cego/', title: 'FIQUE ATENTO AO PONTO CEGO PARA NÃO DAR PONTO FINAL À SUA VIDA', category: 'Pedestres & Motos', art: 'pontocego', summary: 'Ilustração educativa das áreas invisíveis ao redor de caminhões e ônibus para motociclistas, ciclistas e carros.' },
  { id: 'c15', path: '/piramide-da-morte-do-transito/', kitPath: '/material-para-download-piramide-da-morte-do-transito/', title: 'A Pirâmide da Morte no Trânsito Brasileiro', category: 'Datas Especiais', art: 'piramide', summary: 'Infográfico que relaciona infrações cotidianas aparentemente pequenas com a escalada de sinistros graves e fatais.' },
];

// Cores e rótulos das ilustrações vetoriais do protótipo (sem imagens externas).
export const campaignArt: Record<string, { c1: string; c2: string; icon: string; label: string; accent: string }> = {
  vitimas: { c1: '#0f172a', c2: '#002e8c', icon: '🕊️', label: 'MEMÓRIA DAS VÍTIMAS', accent: '#ffcc00' },
  neblina: { c1: '#334155', c2: '#0f172a', icon: '🌫️', label: 'CUIDADO COM A NEBLINA', accent: '#ffcc00' },
  onibus: { c1: '#002e8c', c2: '#1d4ed8', icon: '🚌', label: '20 DICAS • ÔNIBUS', accent: '#ffcc00' },
  cansaco: { c1: '#111827', c2: '#374151', icon: '😴', label: 'CANSAÇO MATA', accent: '#f87171' },
  cinto: { c1: '#001f60', c2: '#0284c7', icon: '🦺', label: 'USE O CINTO', accent: '#ffcc00' },
  trabalhadores: { c1: '#7c2d12', c2: '#002e8c', icon: '🚧', label: 'RESPEITE QUEM TRABALHA', accent: '#ffcc00' },
  informado: { c1: '#ca8a04', c2: '#854d0e', icon: '📞', label: 'VIAJE BEM INFORMADO', accent: '#ffffff' },
  pedestres: { c1: '#991b1b', c2: '#1e293b', icon: '🚶', label: 'PROTEJA O PEDESTRE', accent: '#ffcc00' },
  capacete: { c1: '#0f172a', c2: '#1e3a8a', icon: '🏍️', label: 'USE O CAPACETE', accent: '#ffcc00' },
  velocidade: { c1: '#7f1d1d', c2: '#090d16', icon: '⚡', label: 'VELOCIDADE QUE MATA', accent: '#ffcc00' },
  tacografo: { c1: '#002e8c', c2: '#0f172a', icon: '⏱️', label: 'TACÓGRAFO • SEGURANÇA', accent: '#ffcc00' },
  escravidao: { c1: '#450a0a', c2: '#1e293b', icon: '🚛', label: 'DIGA NÃO À EXAUSTÃO', accent: '#ffcc00' },
  pontocego: { c1: '#a16207', c2: '#0f172a', icon: '⚠️', label: 'ATENÇÃO AO PONTO CEGO', accent: '#ffcc00' },
  piramide: { c1: '#d97706', c2: '#1e293b', icon: '🔺', label: 'PIRÂMIDE DA MORTE', accent: '#ffffff' },
};

export const kitFormats = ['Feed (1080×1080)', 'Stories (1080×1920)', 'Cartaz A3', 'Banner TV'] as const;
