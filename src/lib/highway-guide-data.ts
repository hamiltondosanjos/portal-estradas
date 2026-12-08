// Dados de exemplo copiados do HTML fornecido por Hamilton em 03/12/2026.
// Nomes comerciais, trechos e selos Free Flow não são um cadastro operacional validado.
export interface GuideEntry {
  id: string; name: string; regionLabel: string; phone: string;
  summary: string; details: string; regions?: string[]; freeFlow?: boolean; highways?: string[];
}
export const states = [
  { uf: 'AC', name: 'Acre', region: 'Norte' },
  { uf: 'AL', name: 'Alagoas', region: 'Nordeste' },
  { uf: 'AP', name: 'Amapá', region: 'Norte' },
  { uf: 'AM', name: 'Amazonas', region: 'Norte' },
  { uf: 'BA', name: 'Bahia', region: 'Nordeste' },
  { uf: 'CE', name: 'Ceará', region: 'Nordeste' },
  { uf: 'DF', name: 'Distrito Federal', region: 'Centro-Oeste' },
  { uf: 'ES', name: 'Espírito Santo', region: 'Sudeste' },
  { uf: 'GO', name: 'Goiás', region: 'Centro-Oeste' },
  { uf: 'MA', name: 'Maranhão', region: 'Nordeste' },
  { uf: 'MT', name: 'Mato Grosso', region: 'Centro-Oeste' },
  { uf: 'MS', name: 'Mato Grosso do Sul', region: 'Centro-Oeste' },
  { uf: 'MG', name: 'Minas Gerais', region: 'Sudeste' },
  { uf: 'PA', name: 'Pará', region: 'Norte' },
  { uf: 'PB', name: 'Paraíba', region: 'Nordeste' },
  { uf: 'PR', name: 'Paraná', region: 'Sul' },
  { uf: 'PE', name: 'Pernambuco', region: 'Nordeste' },
  { uf: 'PI', name: 'Piauí', region: 'Nordeste' },
  { uf: 'RJ', name: 'Rio de Janeiro', region: 'Sudeste' },
  { uf: 'RN', name: 'Rio Grande do Norte', region: 'Nordeste' },
  { uf: 'RS', name: 'Rio Grande do Sul', region: 'Sul' },
  { uf: 'RO', name: 'Rondônia', region: 'Norte' },
  { uf: 'RR', name: 'Roraima', region: 'Norte' },
  { uf: 'SC', name: 'Santa Catarina', region: 'Sul' },
  { uf: 'SP', name: 'São Paulo', region: 'Sudeste' },
  { uf: 'SE', name: 'Sergipe', region: 'Nordeste' },
  { uf: 'TO', name: 'Tocantins', region: 'Norte' },
];
export const concessionariasSP: GuideEntry[] = [
      {
        id: 'autoban',
        name: 'CCR AutoBAn',
        regionLabel: 'Interior / RMSP',
        regions: ['Interior', 'Região Metropolitana / Rodoanel'],
        freeFlow: false,
        highways: ['SP-330', 'SP-348', 'SP-300', 'SP-102'],
        phone: '0800 055 5550',
        summary: 'Administra o Sistema Anhanguera-Bandeirantes, ligando a capital ao interior paulista.',
        details: 'Cidades atendidas: São Paulo, Jundiaí, Campinas, Limeira, Americana, Sumaré e Cordeirópolis. Inclui socorro mecânico e médico 24h.'
      },
      {
        id: 'ecovias',
        name: 'Ecovias Imigrantes',
        regionLabel: 'Litoral',
        regions: ['Litoral'],
        freeFlow: true,
        highways: ['SP-150', 'SP-160', 'SP-055', 'SP-041'],
        phone: '0800 019 7878',
        summary: 'Sistema Anchieta-Imigrantes (SAI), principal ligação entre São Paulo e a Baixada Santista.',
        details: 'Cidades atendidas: São Bernardo do Campo, Cubatão, Santos, São Vicente, Guarujá e Praia Grande. Operação Descida/Subida monitorada 24h.'
      },
      {
        id: 'riosp',
        name: 'CCR RioSP',
        regionLabel: 'Federais (BR) / Litoral',
        regions: ['Federais (BR)', 'Litoral'],
        freeFlow: true,
        highways: ['BR-116', 'BR-101'],
        phone: '0800 017 3536',
        summary: 'Via Dutra (SP–RJ) e Rio-Santos, com pórticos eletrônicos Free Flow em operação.',
        details: 'Trecho paulista: Guarulhos, São José dos Campos, Taubaté, Aparecida, Guaratinguetá, Ubatuba e Caraguatatuba.'
      },
      {
        id: 'regis',
        name: 'Arteris Régis Bittencourt',
        regionLabel: 'Federais (BR)',
        regions: ['Federais (BR)'],
        freeFlow: false,
        highways: ['BR-116'],
        phone: '0800 709 0116',
        summary: 'Liga São Paulo ao Sul do país (Curitiba/PR), passando pela Serra do Cafezal.',
        details: 'Trecho paulista: Taboão da Serra, Embu das Artes, Itapecerica da Serra, Juquitiba, Miracatu, Registro e Cajati.'
      },
      {
        id: 'viaoeste',
        name: 'CCR ViaOeste',
        regionLabel: 'Interior / RMSP',
        regions: ['Interior', 'Região Metropolitana / Rodoanel'],
        freeFlow: false,
        highways: ['SP-280', 'SP-270', 'SP-075', 'SP-029'],
        phone: '0800 701 5555',
        summary: 'Sistema Castello Branco-Raposo Tavares, ligando a capital à região de Sorocaba e Itu.',
        details: 'Cidades atendidas: Osasco, Barueri, Santana de Parnaíba, Cotia, São Roque, Itu, Sorocaba e Araçoiaba da Serra.'
      },
      {
        id: 'ecopistas',
        name: 'Ecopistas',
        regionLabel: 'Interior / RMSP',
        regions: ['Interior', 'Região Metropolitana / Rodoanel'],
        freeFlow: false,
        highways: ['SP-070'],
        phone: '0800 777 0070',
        summary: 'Corredor Ayrton Senna / Carvalho Pinto, ligando São Paulo ao Vale do Paraíba e Litoral Norte.',
        details: 'Cidades atendidas: Guarulhos, Itaquaquecetuba, Mogi das Cruzes, Jacareí, São José dos Campos, Caçapava e Taubaté.'
      },
      {
        id: 'tamoios',
        name: 'Concessionária Tamoios',
        regionLabel: 'Litoral',
        regions: ['Litoral'],
        freeFlow: true,
        highways: ['SP-099'],
        phone: '0800 545 0000',
        summary: 'Rodovia dos Tamoios e Contorno Sul, ligando São José dos Campos ao Litoral Norte com Free Flow.',
        details: 'Cidades atendidas: São José dos Campos, Jambeiro, Paraibuna, Caraguatatuba e São Sebastião. Túneis da Nova Serra com monitoramento.'
      },
      {
        id: 'fernao',
        name: 'Arteris Fernão Dias',
        regionLabel: 'Federais (BR)',
        regions: ['Federais (BR)'],
        freeFlow: false,
        highways: ['BR-381'],
        phone: '0800 283 0381',
        summary: 'Principal corredor rodoviário entre São Paulo e Belo Horizonte (MG).',
        details: 'Trecho paulista: Guarulhos, Mairiporã, Atibaia, Bragança Paulista e Vargem até a divisa com Minas Gerais.'
      },
      {
        id: 'rodoanel',
        name: 'CCR RodoAnel',
        regionLabel: 'Região Metropolitana / Rodoanel',
        regions: ['Região Metropolitana / Rodoanel'],
        freeFlow: false,
        highways: ['SP-021'],
        phone: '0800 773 6699',
        summary: 'Rodoanel Mário Covas (Trecho Oeste), interligando as principais rodovias da Grande SP.',
        details: 'Interliga Bandeirantes, Anhanguera, Castello Branco, Raposo Tavares e Régis Bittencourt sem passar pela Marginal.'
      },
      {
        id: 'rotadasbandeiras',
        name: 'Rota das Bandeiras',
        regionLabel: 'Interior',
        regions: ['Interior'],
        freeFlow: false,
        highways: ['SP-065', 'SP-332', 'SP-360'],
        phone: '0800 770 8070',
        summary: 'Corredor Dom Pedro, conectando o Vale do Paraíba à Região Metropolitana de Campinas.',
        details: 'Cidades atendidas: Jacareí, Igaratá, Atibaia, Campinas, Paulínia, Cosmópolis e Jundiaí.'
      }
    ];
export const orgaosOficiais: GuideEntry[] = [
      {
        id: 'artesp',
        name: 'ARTESP',
        regionLabel: 'Agência Reguladora Estadual',
        phone: '0800 727 8377',
        summary: 'Agência de Transporte do Estado de São Paulo. Fiscaliza as rodovias concedidas e tarifas de pedágio.',
        details: 'Ouvidoria para reclamações sobre concessionárias estaduais, qualidade do pavimento e cobranças.'
      },
      {
        id: 'dersp',
        name: 'DER-SP',
        regionLabel: 'Rodovias Estaduais não concedidas',
        phone: '0800 055 5510',
        summary: 'Departamento de Estradas de Rodagem de SP. Informações de tráfego, obras e socorro em rodovias sob gestão estadual.',
        details: 'Disponibiliza câmeras ao vivo e boletins de condições de pista em todo o estado.'
      },
      {
        id: 'dnit',
        name: 'DNIT',
        regionLabel: 'Rodovias Federais não concedidas',
        phone: '0800 61 1535',
        summary: 'Departamento Nacional de Infraestrutura de Transportes. Obras, manutenção e autorizações especiais (AET).',
        details: 'Atendimento para consultas de multas federais, pesagem e obras em rodovias BR.'
      },
      {
        id: 'antt',
        name: 'ANTT',
        regionLabel: 'Agência Nacional (BRs concedidas)',
        phone: '166',
        summary: 'Agência Nacional de Transportes Terrestres. Regula concessionárias federais (Dutra, Régis, Fernão Dias) e RNTRC.',
        details: 'Canal 166 gratuito 24h para denúncias, transporte de cargas e dúvidas sobre pedágio federal.'
      }
    ];
export const policiaCameras: GuideEntry[] = [
      {
        id: 'pmrv',
        name: 'Polícia Militar Rodoviária (PMRv-SP)',
        regionLabel: 'Rodovias Estaduais',
        phone: '190',
        summary: 'Policiamento ostensivo, registro de sinistros e fiscalização nas rodovias estaduais paulistas.',
        details: 'Emergência 24h pelo 190. Base operacional presente nos principais entroncamentos de SP.'
      },
      {
        id: 'prfsp',
        name: 'Polícia Rodoviária Federal (PRF-SP)',
        regionLabel: 'Rodovias Federais (BR)',
        phone: '191',
        summary: 'Atendimento de acidentes, segurança viária e fiscalização na Dutra, Régis Bittencourt, Fernão Dias e BR-153.',
        details: 'Acionamento de emergência 24h pelo telefone 191 em todo o território nacional.'
      },
      {
        id: 'cameras',
        name: 'Câmeras ao Vivo — DER / Ecovias',
        regionLabel: 'Monitoramento em Tempo Real',
        phone: '0800 055 5510',
        summary: 'Acompanhe o fluxo de veículos antes de pegar a estrada para o litoral ou interior.',
        details: 'Imagens atualizadas do Sistema Anchieta-Imigrantes, Tamoios, Mogi-Bertioga e Rio-Santos.'
      },
      {
        id: 'defesacivil',
        name: 'Defesa Civil de São Paulo',
        regionLabel: 'Alertas Meteorológicos',
        phone: '199',
        summary: 'Alertas de chuvas fortes, deslizamentos em trechos de serra e bloqueios climáticos.',
        details: 'Envie SMS com o CEP para 40199 para receber alertas gratuitos no celular.'
      }
    ];
export const guideGroups = [
  { id: 'concessionarias', label: 'Concessionárias & 0800', entries: concessionariasSP },
  { id: 'orgaos', label: 'Órgãos Oficiais', entries: orgaosOficiais },
  { id: 'policia', label: 'Polícia & Câmeras', entries: policiaCameras },
];
export const guideFilters = ['Todas', 'Litoral', 'Interior', 'Região Metropolitana / Rodoanel', 'Federais (BR)', 'Free Flow'];
