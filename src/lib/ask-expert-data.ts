import publications from './ask-expert-publications.json' with { type: 'json' };

export const transportGuideSlug = 'o-que-voce-precisa-saber-para-garantir-o-transporte-seguro-de-veiculos';
export const transportGuidePath = `/${transportGuideSlug}/`;
export const askExpertArchivePath = '/pergunte-a-quem-entende/';
export const transportGuideSource = publications.guideSource;
export const askExpertArchiveSource = publications.source;
export const archivePublications = publications.archive;
export const relatedPublications = publications.related;

export const transportComparisons = [
  {
    label: 'Cegonha',
    use: 'Automóveis, SUVs e picapes',
    description: 'Leva vários veículos leves em uma viagem. Há mais de 60 anos, esse tipo de carreta faz parte do transporte das montadoras às concessionárias no Brasil.',
    icon: 'road',
  },
  {
    label: 'Pranchinha',
    use: 'Entregas urbanas e veículos especiais',
    description: 'Plataforma usada em grandes centros urbanos, inclusive para levar veículos de lançamento, modelos especiais e carros destinados a premiações.',
    icon: 'pin',
  },
  {
    label: 'Pranchão de três eixos',
    use: 'Caminhões, ônibus e chassis',
    description: 'Plataforma para veículos de grande porte. Segundo o Sinaceg, dependendo da carga e da configuração, o conjunto pode levar até quatro caminhões em uma viagem.',
    icon: 'building',
  },
] as const;

export const checklistItems = [
  { id: 'referencias', title: 'Referências da empresa', description: 'Verifique o histórico do prestador e peça referências de serviços semelhantes.' },
  { id: 'equipamento', title: 'Equipamento compatível', description: 'Confirme qual veículo fará o transporte e se seus equipamentos estão revisados e adequados à carga.' },
  { id: 'equipe', title: 'Equipe treinada', description: 'Pergunte quem vai conduzir, carregar e descarregar o veículo e como a equipe foi preparada.' },
  { id: 'amarracao', title: 'Carregamento e amarração', description: 'Peça que a transportadora explique como vai embarcar e prender o veículo durante o trajeto.' },
  { id: 'documentos', title: 'Documentação da operação', description: 'Peça à empresa os documentos aplicáveis ao transporte e confira as informações da carga.' },
  { id: 'seguro', title: 'Seguro de carga', description: 'Peça os dados do seguro e confirme as coberturas e condições para o seu veículo.' },
] as const;
