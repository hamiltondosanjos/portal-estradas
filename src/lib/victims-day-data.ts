// Dados da campanha especial "Dia Mundial em Memória das Vítimas de Trânsito",
// reproduzidos de design-references/victims-day.html (lidos, não executados).
// Números, homenagens e contadores são conteúdo do protótipo; nada é enviado externamente.

export type TranslatorKey = 'dia' | 'hora' | 'decada';
export type ShirtColor = 'white' | 'black';

export interface HeroKpi {
  value: string;
  label: string;
  highlight?: boolean;
}

export interface ComparisonBar {
  label: string;
  value: string;
  percent: number;
  tone: 'red' | 'yellow' | 'blue';
}

export interface ImpactTranslation {
  key: TranslatorKey;
  tab: string;
  num: string;
  text: string;
}

export interface UnPillar {
  title: string;
  desc: string;
  icon: 'shield' | 'message' | 'alert';
}

export interface MonumentFaq {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}

export interface ExampleTribute {
  id: string;
  author: string;
  memory: string;
  date: string;
  msg: string;
  solidarity: number;
}

export const heroKpis: HeroKpi[] = [
  { value: '~37 mil', label: 'Mortes por ano no trânsito brasileiro (Cenário atual)' },
  { value: '16 mil', label: 'Meta da ONU até 2030 (Década de Ação pela Segurança Viária)' },
  { value: '20 mil vidas', label: 'Mortes que poderiam ser evitadas todo ano no Brasil', highlight: true },
];

export const comparisonBars: ComparisonBar[] = [
  { label: 'Realidade Atual no Brasil', value: '~37.000 mortes/ano', percent: 100, tone: 'red' },
  { label: 'Vidas que Poderiam ser Salvas', value: '~20.000 vidas/ano', percent: 54, tone: 'yellow' },
  { label: 'Meta da ONU até 2030', value: '~16.000 mortes/ano', percent: 43, tone: 'blue' },
];

export const impactTranslations: ImpactTranslation[] = [
  {
    key: 'dia',
    tab: 'Por Dia',
    num: '55 famílias / dia',
    text: '55 famílias destruídas todos os dias por mortes evitáveis nas ruas e rodovias do Brasil.',
  },
  {
    key: 'hora',
    tab: 'Por Hora',
    num: '+2 vidas / hora',
    text: 'Mais de 2 vidas perdidas a cada hora nas ruas e rodovias — uma tragédia silenciosa e constante.',
  },
  {
    key: 'decada',
    tab: 'Em 10 Anos',
    num: '200 mil brasileiros',
    text: 'Em 10 anos, 200 mil vidas perdidas — o equivalente a uma cidade inteira de médio porte desaparecendo do mapa.',
  },
];

export const unPillars: UnPillar[] = [
  {
    title: 'Lembrar',
    desc: 'Honrar a memória de quem perdeu a vida no trânsito e garantir que cada vítima seja lembrada como uma história, nunca como estatística.',
    icon: 'shield',
  },
  {
    title: 'Apoiar',
    desc: 'Acolher famílias enlutadas, sobreviventes com sequelas permanentes e equipes de resgate que atuam diariamente nas rodovias.',
    icon: 'message',
  },
  {
    title: 'Agir',
    desc: 'Cobrar fiscalização rigorosa, infraestrutura segura, combate à impunidade e respeito absoluto às leis de trânsito.',
    icon: 'alert',
  },
];

export const monumentFaqs: MonumentFaq[] = [
  {
    question: 'Qual o significado dos 4 pilares do monumento?',
    answer: 'Os quatro pilares de concreto com silhuetas humanas vazadas representam a ausência deixada pelas vítimas nas famílias brasileiras — simbolizando que a luz e a paisagem atravessam o vazio de quem partiu precocemente.',
    defaultOpen: true,
  },
  {
    question: 'Como surgiu o Dia Mundial em Memória das Vítimas (ONU)?',
    answer: 'A data foi criada em 1993 pela organização britânica RoadPeace e adotada oficialmente pela Assembleia Geral da ONU em 2005, sendo celebrada todo terceiro domingo de novembro em dezenas de países.',
  },
  {
    question: 'Como levar essa homenagem para a sua cidade ou empresa?',
    answer: 'Empresas, transportadoras, escolas e prefeituras podem baixar gratuitamente a arte da camiseta, cartazes e posts digitais abaixo, realizar um minuto de silêncio e compartilhar a campanha nas redes sociais.',
  },
];

export const initialCandleExampleCount = 148;

export const exampleTributes: ExampleTribute[] = [
  {
    id: 't1',
    author: 'Mariana Oliveira',
    memory: 'Em memória de meu pai, Sérgio',
    date: 'Exemplo do protótipo',
    msg: 'Há 4 anos perdemos meu pai por causa de uma ultrapassagem proibida na rodovia. Que esta campanha toque o coração de cada motorista antes de assumir qualquer risco.',
    solidarity: 24,
  },
  {
    id: 't2',
    author: 'Cláudio Ferreira • Caminhoneiro',
    memory: 'Compromisso pela vida',
    date: 'Exemplo do protótipo',
    msg: 'Rodo há 18 anos nas BRs e sei que a pressa nunca compensa. Meu compromisso diário é respeitar o limite de velocidade, descansar no tempo certo e voltar seguro para casa.',
    solidarity: 31,
  },
  {
    id: 't3',
    author: 'Prof. Ricardo Almeida',
    memory: 'Em memória de todas as vítimas',
    date: 'Exemplo do protótipo',
    msg: 'Vamos usar a arte da camiseta e o cartaz do SOS Estradas na semana de educação para o trânsito da nossa escola. Conscientizar os jovens é o caminho para mudar esses números.',
    solidarity: 18,
  },
];

export const campaignHashtag = '#DiaMundialVitimasDeTransito';
