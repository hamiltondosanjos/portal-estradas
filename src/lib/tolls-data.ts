// Valores, indicadores, perguntas e condições do protótipo fornecido em 03/12/2026.
// Amostra de layout; não é uma base tarifária ou proposta comercial vigente.
export interface TollPlaza {
  road: string; uf: string; plaza: string; sentido: string; baseManual: number | null;
  baseTag: number; status: string; statusClass: string;
}
export const tollPlazas: TollPlaza[] = [
      {
        road: 'BR-116 (Régis Bittencourt)', uf: 'SP',
        plaza: 'São Lourenço da Serra — km 299', sentido: 'Bidirecional',
        baseManual: 4.10, baseTag: 3.90,
        status: 'Reajuste em 5 dias', statusClass: 'st-amber'
      },
      {
        road: 'SP-348 (Bandeirantes)', uf: 'SP',
        plaza: 'Caieiras — km 36', sentido: 'Unidirecional',
        baseManual: 13.80, baseTag: 13.11,
        status: 'Vigente', statusClass: 'st-green'
      },
      {
        road: 'BR-277 (Motiva Paraná)', uf: 'PR',
        plaza: 'São Luiz do Purunã — km 138', sentido: 'Bidirecional',
        baseManual: 10.60, baseTag: 10.07,
        status: 'Reajuste em 5 dias', statusClass: 'st-amber'
      },
      {
        road: 'BR-381 (Fernão Dias)', uf: 'MG',
        plaza: 'Carmópolis de Minas — km 597', sentido: 'Bidirecional',
        baseManual: 3.10, baseTag: 2.95,
        status: 'Decisão Judicial', statusClass: 'st-red'
      },
      {
        road: 'BR-116 (Via Dutra)', uf: 'RJ',
        plaza: 'Viúva Graça — km 207', sentido: 'Bidirecional',
        baseManual: 15.20, baseTag: 14.44,
        status: 'Vigente', statusClass: 'st-green'
      },
      {
        road: 'SP-333 (EcoNoroeste)', uf: 'SP',
        plaza: 'Itápolis (Pórtico) — km 179', sentido: 'Unidirecional',
        baseManual: null, baseTag: 8.40,
        status: 'Free Flow ativo', statusClass: 'st-blue'
      }
    ];
export const faqData = [
      {
        q: 'Como e para quem as planilhas e alertas são enviados?',
        a: 'Todas as informações, alertas antecipados e planilhas em Excel são enviadas diretamente por e-mail para a lista de contatos recomendada pela empresa contratante (como equipes comercial, logística e faturamento), sempre utilizando endereços com o domínio corporativo do cliente.'
      },
      {
        q: 'Qual é a forma de pagamento e o prazo após a Nota Fiscal?',
        a: 'A assinatura é anual e o pagamento é realizado em até 15 dias após a autorização de emissão da Nota Fiscal, por meio de depósito bancário no valor integral da assinatura para a conta oficial do Estradas, indicada na própria nota.'
      },
      {
        q: 'Por que o atendimento exige e-mail corporativo?',
        a: 'O SIPE é uma ferramenta profissional voltada exclusivamente para transportadoras, embarcadores e operadores logísticos. Para garantir segurança na comunicação comercial e exclusividade no envio da base de dados, não respondemos consultas originadas de provedores gratuitos (como Gmail, Hotmail ou Yahoo).'
      },
      {
        q: 'O SIPE cobre cobrança manual, automática (TAG) e Free Flow?',
        a: 'Sim. As tarifas informadas contemplam cobrança manual e automática (TAG) sempre que o modelo estiver disponível na praça, além de acompanhar a implantação e os valores dos pórticos eletrônicos Free Flow nas rodovias brasileiras.'
      },
      {
        q: 'Quais documentos oficiais acompanham os avisos de reajuste ou liminares?',
        a: 'Sempre que disponíveis online, enviamos as páginas do Diário Oficial do órgão responsável pela alteração dos valores e o teor de decisões judiciais pertinentes a fechamento de praças, redução ou aumento de tarifas e encerramento de concessões.'
      }
    ];
export const blockedDomains = [
      'gmail.com', 'hotmail.com', 'outlook.com', 'live.com',
      'yahoo.com', 'yahoo.com.br', 'uol.com.br', 'bol.com.br',
      'terra.com.br', 'icloud.com', 'me.com', 'globo.com'
    ];
