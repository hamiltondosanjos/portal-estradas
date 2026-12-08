// Dados da Central Unificada de Estudos, Pesquisas e Dados Internacionais — SOS Estradas,
// reproduzidos de design-references/studies.html (lidos, não executados).
// Resumos, tabela, relatórios, votos e solicitações são exemplos demonstrativos do protótipo;
// PDFs e envio de formulários ainda não estão conectados nesta prévia local.

export type RadarMetric = 'mortos' | 'feridos';

export interface RadarChartItem {
  label: string;
  val: number;
  tone: 'blue' | 'amber' | 'red';
}

export interface RadarTableRow {
  period: string;
  mortos: string;
  mortosMensal: string;
  feridos: string;
  feridosMensal: string;
  alert?: boolean;
}

export interface NationalStudy {
  id: string;
  title: string;
  category: string;
  icon: 'shield' | 'alert' | 'road' | 'pin' | 'copy' | 'building';
  kpi: string;
  summary: string;
  pdfName: string;
  bullets: string[];
  citation: string;
}

export interface WorldContextItem {
  label: string;
  value: string;
  text: string;
  alert?: boolean;
}

export interface InternationalReport {
  id: string;
  org: string;
  year: string;
  lang: string;
  type: string;
  isSuggestion?: boolean;
  title: string;
  summary: string;
  url: string;
  bullets: string[];
  citation: string;
}

export interface StudyPollOption {
  id: string;
  label: string;
  votes: number;
}

export const radarChartSeries: Record<RadarMetric, { max: number; unit: string; items: RadarChartItem[] }> = {
  mortos: {
    max: 550,
    unit: 'mortos/mês',
    items: [
      { label: 'Ano de 2017', val: 520, tone: 'blue' },
      { label: 'Ano de 2018', val: 438, tone: 'blue' },
      { label: 'Jan–Mar 2019 (Antes)', val: 398, tone: 'blue' },
      { label: 'Abr–Jul 2019 (Pós-retirada)', val: 451, tone: 'red' },
      { label: 'Ago–Out 2019', val: 446, tone: 'amber' },
    ],
  },
  feridos: {
    max: 7400,
    unit: 'feridos/mês',
    items: [
      { label: 'Ano de 2017', val: 6998, tone: 'blue' },
      { label: 'Ano de 2018', val: 6369, tone: 'blue' },
      { label: 'Jan–Mar 2019 (Antes)', val: 6202, tone: 'blue' },
      { label: 'Abr–Jul 2019 (Pós-retirada)', val: 6468, tone: 'amber' },
      { label: 'Ago–Out 2019', val: 6727, tone: 'red' },
    ],
  },
};

export const radarTableRows: RadarTableRow[] = [
  { period: 'Ano de 2017', mortos: '6.244', mortosMensal: '520', feridos: '83.978', feridosMensal: '6.998' },
  { period: 'Ano de 2018', mortos: '5.259', mortosMensal: '438', feridos: '76.431', feridosMensal: '6.369' },
  { period: 'Jan–Mar 2019', mortos: '1.195', mortosMensal: '398', feridos: '18.608', feridosMensal: '6.202' },
  { period: 'Abr–Jul 2019', mortos: '1.805', mortosMensal: '451', feridos: '25.873', feridosMensal: '6.468', alert: true },
  { period: 'Ago–Out 2019', mortos: '1.340', mortosMensal: '446', feridos: '20.182', feridosMensal: '6.727' },
];

export const featuredCitation =
  'SOS Estradas / Estradas.com.br. Impacto do Recolhimento de Radares nas Rodovias Federais (Dados PRF 2017–2019).';

export const studyCategories = [
  { id: 'Todos', label: 'Todos (6)' },
  { id: 'Velocidade & Radares', label: 'Velocidade & Radares' },
  { id: 'Caminhoneiros', label: 'Caminhoneiros' },
  { id: 'Ônibus & Passageiros', label: 'Ônibus & Passageiros' },
  { id: 'Pedestres & Vítimas', label: 'Pedestres & Vítimas' },
] as const;

export const nationalStudies: NationalStudy[] = [
  {
    id: 'n1',
    title: 'Brasil está na contramão no controle de excesso de velocidade',
    category: 'Velocidade & Radares',
    icon: 'alert',
    kpi: '0,3% de motoristas multados vs. Europa',
    summary: 'Comparativo entre a fiscalização eletrônica brasileira e o modelo europeu, revelando por que o Brasil se afasta da meta global da ONU.',
    pdfName: 'estudo_brasil_contramao_velocidade.pdf',
    bullets: [
      'Na Europa, a fiscalização eletrônica rigorosa derrubou drasticamente o índice de mortes em rodovias.',
      'No Brasil, apenas 0,3% dos motoristas são alcançados por controle efetivo de excesso de velocidade.',
      'O estudo detalha como a falta de continuidade na fiscalização estimula a impunidade.',
    ],
    citation: 'SOS Estradas / Estradas.com.br. Brasil está na contramão no controle de excesso de velocidade.',
  },
  {
    id: 'n2',
    title: 'Política antirradar do governo federal aumenta média de mortes em 11%',
    category: 'Velocidade & Radares',
    icon: 'shield',
    kpi: '+11% na média mensal após retirada',
    summary: 'Levantamento com base nos boletins oficiais da PRF demonstrando o salto imediato na mortalidade após a retirada dos radares.',
    pdfName: 'estudo_politica_antirradar_11_porcento.pdf',
    bullets: [
      'A média mensal caiu de 520 (2017) para 398 mortos/mês no 1º trimestre de 2019.',
      'Com o desligamento dos radares em abril de 2019, a média saltou para 451 mortos/mês (+11%).',
      'Dados comprovam a correlação direta entre fiscalização eletrônica ativa e preservação de vidas.',
    ],
    citation: 'SOS Estradas / Estradas.com.br. Política antirradar do governo federal aumenta média de mortes em 11%.',
  },
  {
    id: 'n3',
    title: 'Mortes e feridos após recolhimento dos radares portáteis da PRF',
    category: 'Velocidade & Radares',
    icon: 'copy',
    kpi: 'Análise de 3 períodos em 2019',
    summary: 'Série histórica comparando Jan–Mar, Abr–Jul e Ago–Out de 2019 nas rodovias federais, com foco em mortos e feridos graves.',
    pdfName: 'estudo_recolhimento_radares_portateis_2019.pdf',
    bullets: [
      'Jan–Mar 2019: 1.195 mortos (398/mês) e 18.608 feridos (6.202/mês).',
      'Abr–Jul 2019: 1.805 mortos (451/mês) e 25.873 feridos (6.468/mês).',
      'Ago–Out 2019: 1.340 mortos (446/mês) e 20.182 feridos (6.727/mês).',
    ],
    citation: 'SOS Estradas / Estradas.com.br. Mortes e feridos após recolhimento dos radares portáteis da PRF (2019).',
  },
  {
    id: 'n4',
    title: 'Condições de trabalho do motorista profissional brasileiro',
    category: 'Caminhoneiros',
    icon: 'building',
    kpi: 'Jornada, fadiga e saúde na rodovia',
    summary: 'Compilado técnico sobre jornadas excessivas, carência de pontos de parada e impactos na saúde e segurança dos caminhoneiros.',
    pdfName: 'estudo_condicoes_trabalho_motorista_profissional.pdf',
    bullets: [
      'Reúne levantamentos do SOS Estradas, Ministério Público do Trabalho (MPT) e entidades do setor.',
      'Aponta a relação direta entre fadiga acumulada, pressão por prazos e sinistros na madrugada.',
      'Apresenta propostas práticas para ampliação de Pontos de Parada e Descanso (PPDs).',
    ],
    citation: 'SOS Estradas / Estradas.com.br. Condições de trabalho do motorista profissional brasileiro.',
  },
  {
    id: 'n5',
    title: 'A impunidade mantém o morticínio das paradas de ônibus no Brasil',
    category: 'Ônibus & Passageiros',
    icon: 'pin',
    kpi: 'Falhas de fiscalização e infraestrutura',
    summary: 'Investigação sobre sinistros graves envolvendo transporte rodoviário de passageiros, transporte clandestino e pontos de parada inseguros.',
    pdfName: 'estudo_paradas_onibus_brasil.pdf',
    bullets: [
      'Mapeia falhas recorrentes de fiscalização em viagens interestaduais e fretamento irregular.',
      'Destaca a ausência de infraestrutura segura de embarque e desembarque às margens das rodovias.',
      'Propõe medidas urgentes de transparência para passageiros consultarem a regularidade das empresas.',
    ],
    citation: 'SOS Estradas / Estradas.com.br. A impunidade mantém o morticínio das paradas de ônibus no Brasil.',
  },
  {
    id: 'n6',
    title: 'Tragédias com caminhões e colisões frontais nas rodovias federais',
    category: 'Caminhoneiros',
    icon: 'road',
    kpi: 'Dados PRF e propostas de prevenção',
    summary: 'Análise das principais causas de colisões frontais e sinistros fatais com veículos pesados em rodovias de pista simples.',
    pdfName: 'estudo_tragedias_caminhoes_colisoes_frontais.pdf',
    bullets: [
      'Colisões frontais em pista simples lideram a letalidade nas rodovias federais brasileiras.',
      'Exame toxicológico e controle de jornada são apontados como pilares decisivos de prevenção.',
      'Traz recomendações de engenharia viária, terceiras faixas e fiscalização direcionada.',
    ],
    citation: 'SOS Estradas / Estradas.com.br. Tragédias com caminhões e colisões frontais nas rodovias federais.',
  },
];

export const worldContextStats: WorldContextItem[] = [
  {
    label: 'Meta ONU 2030',
    value: '-50% de mortes',
    text: 'Compromisso da Década de Ação pela Segurança no Trânsito para reduzir fatalidades pela metade.',
  },
  {
    label: 'Cenário Brasil',
    value: '~37 mil a 42 mil/ano',
    text: 'Volume anual de vítimas fatais no trânsito brasileiro, muito acima da meta internacional.',
    alert: true,
  },
  {
    label: 'Referência Global',
    value: 'Até -40% de mortes',
    text: 'Países que aplicam fiscalização eletrônica rigorosa e gestão de velocidade reduziram mortes drasticamente.',
  },
];

export const internationalReports: InternationalReport[] = [
  {
    id: 'i1',
    org: 'ITF / OCDE',
    year: '2021',
    lang: 'Inglês',
    type: 'Relatório Externo',
    title: 'International Transport Forum — Road Safety Global Report 2021',
    summary: 'Panorama global de sinistros de trânsito em mais de 40 países, trazendo dados comparativos sobre gestão de velocidade, fiscalização eletrônica e redução de fatalidades.',
    url: 'https://www.itf-oecd.org/',
    bullets: [
      'Analisa tendências de mortalidade viária em mais de 40 países membros e observadores.',
      'Demonstra que limites de velocidade adequados e radares contínuos são o fator de maior impacto rápido.',
      'Contexto Brasil: evidencia o atraso brasileiro na redução sustentada de mortes em rodovias.',
    ],
    citation: 'International Transport Forum (ITF / OCDE). Road Safety Global Report 2021. Referência curada pelo SOS Estradas.',
  },
  {
    id: 'i2',
    org: 'ONU / OMS',
    year: '2018',
    lang: 'Inglês',
    type: 'Relatório Externo',
    title: 'United Nations — Global Status Report on Road Safety 2018',
    summary: 'Levantamento mundial da Organização Mundial da Saúde sobre legislação de trânsito, infraestrutura segura e metas da Década de Ação pela Segurança no Trânsito.',
    url: 'https://www.who.int/',
    bullets: [
      'Avalia leis nacionais sobre velocidade, álcool ao volante, capacete, cinto e cadeirinhas.',
      'Estabelece a base estatística global usada pela ONU para acompanhar a meta de reduzir mortes em 50%.',
      'Contexto Brasil: destaca a necessidade de integrar dados de saúde (SUS) e segurança viária (PRF).',
    ],
    citation: 'World Health Organization (ONU / OMS). Global Status Report on Road Safety 2018. Referência curada pelo SOS Estradas.',
  },
  {
    id: 'i3',
    org: 'Sugestão Editorial',
    year: '2023',
    lang: 'Inglês',
    type: 'Slot de Expansão',
    isSuggestion: true,
    title: 'OMS: Global Status Report on Road Safety 2023',
    summary: 'Exemplo pronto de como o SOS Estradas pode incorporar relatórios globais mais recentes no mesmo padrão visual, mantendo a curadoria sempre atualizada sem virar uma lista bagunçada.',
    url: 'https://www.who.int/',
    bullets: [
      'Edição mais recente da OMS mostrando a evolução global das mortes no trânsito pós-2020.',
      'Permite atualizar a página de estudos com apenas 1 novo card, sem criar páginas isoladas de conteúdo raso.',
      'Reforça a autoridade editorial do Estradas.com.br como referência atualizada em segurança viária.',
    ],
    citation: 'World Health Organization (OMS). Global Status Report on Road Safety 2023. Referência curada pelo SOS Estradas.',
  },
];

export const exampleStudyPollOptions: StudyPollOption[] = [
  { id: 'p1', label: 'Impacto do pedágio Free Flow no bolso do motorista', votes: 258 },
  { id: 'p2', label: 'Efetividade do exame toxicológico na redução de sinistros', votes: 179 },
  { id: 'p3', label: 'Pontos críticos de acidentes com ônibus e caminhões', votes: 165 },
  { id: 'p4', label: 'Comparativo Brasil × Europa na fiscalização de velocidade', votes: 116 },
];
