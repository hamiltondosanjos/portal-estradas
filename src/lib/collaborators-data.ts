import { publishedCollaborators } from './collaborators-published.ts';

// Rodolfo e a seção de dúvidas mantêm os dados demonstrativos do layout original.
export interface Expert {
  id: string; name: string; initials: string; category: string; role: string;
  bio: string; fullBio: string; credentials: string[]; articlesCount: number;
  latestArticle: string; recentArticles: string[]; source?: string;
}
export interface ExpertQuestion {
  id: string; user: string; question: string; expertName: string; expertRole: string;
  answer: string; usefulCount: number; voted: boolean; pending: boolean;
}
export const experts: Expert[] = [
      {
        id: 'rodolfo',
        name: 'Rodolfo Alberto Rizzotto',
        initials: 'RR',
        category: 'Segurança Viária',
        role: 'Coordenador do SOS Estradas & Especialista em Segurança Viária',
        bio: 'Mais de 25 anos dedicados à redução de sinistros nas rodovias brasileiras, fiscalização e políticas públicas de trânsito.',
        fullBio: 'Coordenador do SOS Estradas e idealizador do portal Estradas.com.br. Atua há mais de 25 anos no monitoramento de rodovias, análise de estatísticas da PRF, defesa do exame toxicológico e campanhas nacionais pela redução de mortes no trânsito.',
        credentials: [
          '✓ Coordenador Nacional do Programa SOS Estradas',
          '✓ Palestrante em fóruns nacionais e internacionais de segurança viária',
          '✓ Analista de políticas públicas de trânsito e fiscalização rodoviária'
        ],
        articlesCount: 142,
        latestArticle: 'Por que a fiscalização eletrônica salva vidas nos trechos de serra',
        recentArticles: [
          'Por que a fiscalização eletrônica salva vidas nos trechos de serra',
          'Exame toxicológico e redução de sinistros envolvendo caminhões',
          'Rodovias federais em 2026: o que os números da PRF revelam'
        ]
      },
  ...publishedCollaborators.map(profile => ({
    id: profile.id,
    name: profile.name,
    initials: profile.initials,
    category: profile.category,
    role: profile.role,
    bio: profile.summary,
    fullBio: profile.biography,
    credentials: profile.credentials.map(item => item.text),
    articlesCount: profile.articles.length,
    latestArticle: profile.articles[0]?.title ?? '',
    recentArticles: profile.articles.map(article => article.title),
    source: profile.source,
  })),
];
export const qaItems: ExpertQuestion[] = [
      {
        id: 'qa1',
        user: 'Marcelo Henrique • Campinas/SP',
        question: 'Passei por um pórtico Free Flow sem tag e esqueci de pagar em 30 dias. Ainda consigo evitar os 5 pontos na CNH?',
        expertName: 'Francisco Garonce',
        expertRole: 'Legislação & Educação',
        answer: 'Após o prazo regulamentar de 30 dias sem quitação da tarifa avulsa, a concessionária comunica o órgão de trânsito e o registro é convertido em infração grave (Art. 209-A do CTB — evasão de pedágio, 5 pontos e R$ 195,23). Se houve falha de sinalização no pórtico ou erro de leitura de placa, você pode apresentar defesa prévia com comprovantes.',
        usefulCount: 38,
        voted: false,
        pending: false
      },
      {
        id: 'qa2',
        user: 'Sérgio Caminhoneiro • Curitiba/PR',
        question: 'Se eu precisar usar a área de escape na descida da serra por perda de freio, a concessionária cobra pelo guincho?',
        expertName: 'Rodrigo Kleinübing',
        expertRole: 'Engenharia & Perícia',
        answer: 'Não há cobrança pela utilização da área de escape nem pela remoção inicial do veículo da caixa de brita pela concessionária. O dispositivo existe justamente para salvar vidas em emergências de freio — jamais hesite em entrar na área de escape ao notar perda de eficiência na descida.',
        usefulCount: 52,
        voted: false,
        pending: false
      },
      {
        id: 'qa3',
        user: 'Antônio Carlos • Betim/MG',
        question: 'Onde posso consultar os Pontos de Parada e Descanso (PPDs) oficiais regulamentados nas rodovias federais?',
        expertName: 'Rodolfo Alberto Rizzotto',
        expertRole: 'Segurança Viária',
        answer: 'O Ministério dos Transportes mantém a lista oficial de PPDs certificados por rodovia, e aqui no Estradas.com.br também atualizamos regularmente os trechos que contam com áreas de descanso seguras. Planejar a parada antes de iniciar a viagem reduz drasticamente o risco de fadiga.',
        usefulCount: 29,
        voted: false,
        pending: false
      }
    ];
export const expertCategories = ['Todos', ...new Set(experts.map(expert => expert.category))];
