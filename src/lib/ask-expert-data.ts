// Dados da série "Pergunte a Quem Entende — Transporte de Veículos",
// reproduzidos de design-references/ask-expert.html (lidos, não executados).
// Dúvidas, contagens e guias do acervo são exemplos demonstrativos do protótipo.

export type TransportType = 'pranchinha' | 'pranchona' | 'cegonha';

export interface TransportComparison {
  key: TransportType;
  label: string;
  ideal: string;
  capacity: string;
  safety: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  desc: string;
}

export interface ExampleDoubt {
  id: string;
  user: string;
  cat: string;
  question: string;
  expert: string;
  answer: string;
  useful: number;
}

export interface ArchiveGuide {
  id: string;
  cat: string;
  comments: number;
  icon: string;
  c1: string;
  c2: string;
  title: string;
  desc: string;
  extra?: boolean;
}

export const transportComparisons: TransportComparison[] = [
  {
    key: 'pranchinha',
    label: 'Pranchinha (Plataforma)',
    ideal: 'Automóveis de passeio, SUVs, picapes, utilitários leves, motos e máquinas compactas.',
    capacity: 'Até 1 ou 2 veículos leves por viagem (capacidade média de 3 a 8 toneladas, conforme o caminhão).',
    safety: 'Exige rampa hidráulica revisada, cintas com catraca nas 4 rodas e verificação de altura livre em veículos rebaixados.',
  },
  {
    key: 'pranchona',
    label: 'Pranchona (Rebaixada)',
    ideal: 'Caminhões, cavalos mecânicos, ônibus, vans longas, tratores e máquinas agrícolas ou de construção.',
    capacity: 'Cargas indivisíveis e veículos pesados de 15 a 40+ toneladas em plataforma rebaixada com 2 ou 3 eixos.',
    safety: 'Exige análise de altura sob viadutos, amarração reforçada com correntes/cintas certificadas e AET quando exceder dimensões.',
  },
  {
    key: 'cegonha',
    label: 'Cegonha',
    ideal: 'Transporte simultâneo de vários automóveis (0 km, seminovos, frotas corporativas e locadoras).',
    capacity: 'De 6 a 11 veículos de passeio por viagem, reduzindo o custo unitário em longas distâncias.',
    safety: 'Requer motorista especializado em combinação de grande porte, travamento preciso das rampas superiores e rastreamento 24h.',
  },
];

export const checklistItems: ChecklistItem[] = [
  { id: 'ck1', title: 'Registro ANTT / RNTRC ativo', desc: 'Confirme se a transportadora está regularizada para transporte rodoviário de cargas.' },
  { id: 'ck2', title: 'Seguro RCTR-C e RCF-DC', desc: 'Exija apólice ativa cobrindo acidentes na estrada (RCTR-C) e roubo/desaparecimento (RCF-DC).' },
  { id: 'ck3', title: 'Vistoria fotográfica na coleta e entrega', desc: 'Checklist detalhado de lataria, quilometragem e acessórios assinado nas duas pontas.' },
  { id: 'ck4', title: 'Rastreamento em tempo real', desc: 'Acompanhamento do trajeto e canal direto de atendimento durante toda a viagem.' },
  { id: 'ck5', title: 'Frota própria ou manutenção em dia', desc: 'Equipamentos revisados (pranchas, cintas, pneus e rampas) reduzem o risco de pane.' },
  { id: 'ck6', title: 'Contrato claro com prazos e valores', desc: 'Tudo documentado por escrito: data de coleta, prazo de entrega e emissão de CT-e.' },
];

export const doubtCategories = [
  'Transporte de Veículos',
  'Segurança Viária',
  'Caminhoneiros',
  'Legislação',
] as const;

export const exampleDoubts: ExampleDoubt[] = [
  {
    id: 'd1',
    user: 'Ricardo Almeida • São Paulo/SP',
    cat: 'Transporte de Veículos',
    question: 'Posso deixar pertences pessoais ou malas dentro do carro durante o transporte em cegonha ou pranchinha?',
    expert: 'Orientação Técnica • Exemplo do protótipo',
    answer: 'Não é recomendado. As apólices de seguro rodoviário (RCTR-C e RCF-DC) cobrem exclusivamente o veículo descrito na nota/CT-e, não objetos soltos no interior. Além disso, bagagens podem se deslocar durante freadas e causar danos internos.',
    useful: 29,
  },
  {
    id: 'd2',
    user: 'Eduardo Santos • Goiânia/GO',
    cat: 'Caminhoneiros',
    question: 'Para transportar um caminhão quebrado na pranchona entre estados, precisa de Autorização Especial de Trânsito (AET)?',
    expert: 'Orientação Técnica • Exemplo do protótipo',
    answer: 'Depende da altura e largura final do conjunto. Se o conjunto (pranchona + caminhão embarcado) ultrapassar 4,40m de altura ou os limites regulamentares de peso/comprimento, a AET do DNIT/DER é obrigatória antes de sair.',
    useful: 21,
  },
  {
    id: 'd3',
    user: 'Camila Ferreira • Curitiba/PR',
    cat: 'Legislação',
    question: 'Qual documento fiscal a transportadora deve emitir antes de retirar meu veículo?',
    expert: 'Orientação Técnica • Exemplo do protótipo',
    answer: 'A empresa regularizada deve emitir o CT-e (Conhecimento de Transporte Eletrônico) e o Manifesto (MDF-e) para a viagem, além do termo de vistoria assinado. Nunca entregue o veículo sem documentação formal.',
    useful: 17,
  },
];

export const archiveCategories = ['Todas', ...doubtCategories] as const;

export const archiveGuides: ArchiveGuide[] = [
  {
    id: 'a1', cat: 'Segurança Viária', comments: 34, icon: '🌧️', c1: '#002e8c', c2: '#0f172a',
    title: 'Chuva forte na serra: como evitar aquaplanagem em veículos pesados e leves',
    desc: 'Velocidade segura, estado dos sulcos dos pneus e distância de seguimento em pista molhada.',
  },
  {
    id: 'a2', cat: 'Transporte de Veículos', comments: 22, icon: '📋', c1: '#001f60', c2: '#1d4ed8',
    title: 'Seguro no transporte de carros: a diferença prática entre RCTR-C e RCF-DC',
    desc: 'Entenda o que cada cobertura protege e como conferir se a apólice está realmente ativa.',
  },
  {
    id: 'a3', cat: 'Caminhoneiros', comments: 41, icon: '🛞', c1: '#1e293b', c2: '#002e8c',
    title: 'Frenagem em descida de serra: como usar o freio-motor sem superaquecer as lonas',
    desc: 'Orientações técnicas para preservar o sistema de freios e evitar panes em trechos íngremes.',
  },
  {
    id: 'a4', cat: 'Legislação', comments: 27, icon: '⚖️', c1: '#0c4a6e', c2: '#002e8c',
    title: 'Pedágio Free Flow sem tag: prazos, consulta por placa e como evitar multa grave',
    desc: 'Passo a passo atualizado pelas normas do Contran para motoristas e frotistas.',
  },
  {
    id: 'a5', cat: 'Transporte de Veículos', comments: 19, icon: '🚚', c1: '#002e8c', c2: '#0284c7',
    title: 'Vistoria na entrega do veículo: 7 pontos que você precisa fotografar antes de assinar',
    desc: 'Como se resguardar de avarias de transporte com um checklist simples no celular.',
  },
  {
    id: 'a6', cat: 'Segurança Viária', comments: 31, icon: '🌙', c1: '#111827', c2: '#1e3a8a',
    title: 'Direção noturna nas rodovias: cuidados com faróis, fadiga e animais na pista',
    desc: 'Práticas recomendadas por especialistas do SOS Estradas para viagens seguras à noite.',
  },
  {
    id: 'a7', cat: 'Caminhoneiros', comments: 25, icon: '⏱️', c1: '#064e3b', c2: '#002e8c',
    title: 'Lei do Motorista e pausas obrigatórias: como planejar paradas seguras na rota',
    desc: 'Regras de descanso e como identificar Pontos de Parada e Descanso (PPDs) adequados.',
    extra: true,
  },
  {
    id: 'a8', cat: 'Legislação', comments: 38, icon: '🧪', c1: '#312e81', c2: '#002e8c',
    title: 'Exame toxicológico periódico: quem precisa fazer e como consultar o vencimento',
    desc: 'Tire dúvidas sobre a exigência para categorias C, D e E e evite a multa automática.',
    extra: true,
  },
];
