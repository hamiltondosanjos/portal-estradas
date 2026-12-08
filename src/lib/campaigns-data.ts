// Campanhas educativas do SOS Estradas reproduzidas de design-references/campaigns.html.
// Títulos, categorias e resumos são o texto literal do protótipo (lidos, não executados).
// Ainda não há arquivos de kit, contagem de downloads nem cadastro conectados.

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
  category: CampaignCategory;
  art: string;
  summary: string;
  featured?: boolean;
}

export const campaigns: Campaign[] = [
  { id: 'c1', title: 'Dia Mundial em Memória das Vítimas de Trânsito: Brasil poderia evitar milhares de mortes', category: 'Datas Especiais', art: 'vitimas', summary: 'Campanha em homenagem às famílias das vítimas, reforçando que sinistros de trânsito são evitáveis com fiscalização e respeito às leis.' },
  { id: 'c2', title: 'Você tem 8 mil vezes mais chances de morrer no trânsito que ganhar na Mega-Sena', category: 'Comportamento', art: 'mega', featured: true, summary: 'Comparativo impactante entre a probabilidade de ganhar na Mega da Virada e o risco real de morte ou invalidez no trânsito brasileiro.' },
  { id: 'c3', title: 'Cuidado com a neblina! Você pode acabar numa estrada sem saída', category: 'Clima & Rodovia', art: 'neblina', summary: 'Orientações práticas para dirigir com visibilidade reduzida em serras e trechos críticos, evitando engavetamentos.' },
  { id: 'c4', title: 'Viajar de ônibus é ótimo, mas depende da empresa: veja 20 dicas de segurança', category: 'Clima & Rodovia', art: 'onibus', summary: 'Checklist completo para o passageiro verificar regularidade da empresa, uso do cinto e condições antes de embarcar.' },
  { id: 'c5', title: 'Cansaço Mata: 20% dos acidentes acontecem com motoristas cansados', category: 'Comportamento', art: 'cansaco', summary: 'Alerta sobre fadiga ao volante, sono em rodovias de longa distância e a importância de respeitar pausas de descanso.' },
  { id: 'c6', title: 'Profissional de verdade usa cinto de segurança nas rodovias', category: 'Transporte Profissional', art: 'cinto', summary: 'Campanha voltada a caminhoneiros e motoristas de ônibus sobre como o cinto reduz drasticamente a gravidade em tombamentos.' },
  { id: 'c7', title: 'Campanha para preservação da vida de quem trabalha nas rodovias', category: 'Transporte Profissional', art: 'trabalhadores', summary: 'Conscientização para motoristas reduzirem a velocidade em trechos de obras e protegerem operários e equipes de resgate.' },
  { id: 'c8', title: 'Para sua segurança, viaje bem informado nas estradas brasileiras', category: 'Clima & Rodovia', art: 'informado', summary: 'Guia visual com telefones úteis de emergência (PRF 191, PMRv 190, SAMU 192, Bombeiros 193) e planejamento de rota.' },
  { id: 'c9', title: 'Mais de 2 mil pedestres morrem por ano nas rodovias brasileiras', category: 'Pedestres & Motos', art: 'pedestres', summary: 'Alerta para travessias em trechos urbanos de rodovias, uso de passarelas e atenção redobrada dos condutores à noite.' },
  { id: 'c10', title: 'Uso do capacete pode ser a diferença entre a vida e a morte', category: 'Pedestres & Motos', art: 'capacete', summary: 'Campanha direta sobre o uso correto do capacete com cinta jugular afivelada e viseira abaixada nas estradas.' },
  { id: 'c11', title: 'Velocidade que mata e a impunidade remunerada no trânsito brasileiro', category: 'Comportamento', art: 'velocidade', summary: 'Mostra como o excesso de velocidade multiplica a força do impacto e reduz o tempo de reação do motorista.' },
  { id: 'c12', title: 'Tacógrafo: saiba como usar a "caixa preta" em benefício da sua segurança', category: 'Transporte Profissional', art: 'tacografo', summary: 'Explica como o cronotacógrafo protege o motorista profissional, comprova jornadas e ajuda a prevenir sinistros.' },
  { id: 'c13', title: 'Campanha "Não seja vítima da escravidão sobre rodas"', category: 'Transporte Profissional', art: 'escravidao', summary: 'Combate a jornadas exaustivas impostas a caminhoneiros e uso de estimulantes para cumprir prazos irreais.' },
  { id: 'c14', title: 'Fique atento ao ponto cego para não dar ponto final à vida', category: 'Pedestres & Motos', art: 'pontocego', summary: 'Ilustração educativa das áreas invisíveis ao redor de caminhões e ônibus para motociclistas, ciclistas e carros.' },
  { id: 'c15', title: 'A Pirâmide da Morte no Trânsito Brasileiro', category: 'Datas Especiais', art: 'piramide', summary: 'Infográfico que relaciona infrações cotidianas aparentemente pequenas com a escalada de sinistros graves e fatais.' },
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
