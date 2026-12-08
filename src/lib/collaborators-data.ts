// Perfis, credenciais, artigos, contagens e respostas do protótipo fornecido em 03/12/2026.
// Dados de apresentação; não equivalem a verificação editorial ou orientação atualizada.
export interface Expert {
  id: string; name: string; initials: string; category: string; role: string;
  bio: string; fullBio: string; credentials: string[]; articlesCount: number;
  latestArticle: string; recentArticles: string[];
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
      {
        id: 'diniz',
        name: 'Fernando Diniz',
        initials: 'FD',
        category: 'Segurança Viária',
        role: 'Presidente da Trânsito Amigo & Ativista Viário',
        bio: 'Referência nacional na defesa das vítimas de trânsito, campanhas de conscientização e educação para motoristas.',
        fullBio: 'Presidente da Associação Trânsito Amigo, atua diretamente na mobilização social por leis mais rigorosas contra a embriaguez ao volante e no acolhimento de famílias impactadas por sinistros rodoviários.',
        credentials: [
          '✓ Presidente da Associação Trânsito Amigo',
          '✓ Ativista de referência na Lei Seca e campanhas Maio Amarelo',
          '✓ Consultor em projetos de conscientização para motoristas'
        ],
        articlesCount: 68,
        latestArticle: 'O impacto humano dos sinistros evitáveis nas rodovias federais',
        recentArticles: [
          'O impacto humano dos sinistros evitáveis nas rodovias federais',
          'Álcool e direção: por que a impunidade ainda custa vidas',
          'Educação no trânsito começa antes da primeira CNH'
        ]
      },
      {
        id: 'pedrosa',
        name: 'Fernando Pedrosa',
        initials: 'FP',
        category: 'Transporte & Logística',
        role: 'Especialista em Transporte Rodoviário de Cargas',
        bio: 'Consultor focado na rotina dos caminhoneiros, gestão de frotas, infraestrutura de paradas e custos operacionais.',
        fullBio: 'Especialista em logística e transporte rodoviário de cargas, analisa os desafios diários dos motoristas profissionais, legislação trabalhista do setor, custos de frete e condições de infraestrutura nas estradas.',
        credentials: [
          '✓ Consultor em gestão de frotas e transporte rodoviário de cargas',
          '✓ Especialista em Lei do Motorista e pontos de parada e descanso (PPDs)',
          '✓ Colunista convidado sobre custos operacionais e frete'
        ],
        articlesCount: 54,
        latestArticle: 'Pontos de parada e descanso: o que falta para cumprir a lei',
        recentArticles: [
          'Pontos de parada e descanso: o que falta para cumprir a lei',
          'Como a jornada excessiva afeta a segurança e o custo do frete',
          'Renovação de frota: desafios para o caminhoneiro autônomo'
        ]
      },
      {
        id: 'garonce',
        name: 'Francisco Garonce',
        initials: 'FG',
        category: 'Legislação & Educação',
        role: 'Especialista em Legislação de Trânsito e Educação Viária',
        bio: 'Professor, palestrante e analista do Código de Trânsito Brasileiro (CTB), normas do Contran e formação de condutores.',
        fullBio: 'Professor e referência nacional na interpretação do Código de Trânsito Brasileiro (CTB) e resoluções do Contran. Dedica-se a traduzir regras complexas de multas, CNH e pedágio eletrônico para a linguagem do motorista.',
        credentials: [
          '✓ Especialista em Código de Trânsito Brasileiro (CTB) e Resoluções do Contran',
          '✓ Professor e palestrante em formação de condutores',
          '✓ Consultor jurídico-educacional sobre infrações e pontuação na CNH'
        ],
        articlesCount: 89,
        latestArticle: 'Exame toxicológico e novas regras da CNH: tire suas dúvidas',
        recentArticles: [
          'Exame toxicológico e novas regras da CNH: tire suas dúvidas',
          'Pedágio Free Flow: quando o atraso vira multa grave por evasão',
          'Mudanças no CTB: o que todo motorista precisa saber em 2026'
        ]
      },
      {
        id: 'szymanski',
        name: 'Jack Szymanski',
        initials: 'JS',
        category: 'Engenharia & Perícia',
        role: 'Consultor em Engenharia de Tráfego e Mobilidade',
        bio: 'Especialista em projetos viários, sinalização inteligente, tecnologia aplicada às rodovias e prevenção de colisões.',
        fullBio: 'Engenheiro e consultor em engenharia de tráfego com foco em segurança viária, sinalização rodoviária, iluminação de trechos críticos e aplicação de novas tecnologias para evitar colisões.',
        credentials: [
          '✓ Consultor em Engenharia de Tráfego e Mobilidade Rodoviária',
          '✓ Especialista em sinalização inteligente e dispositivos de contenção',
          '✓ Pesquisador em tecnologia aplicada à prevenção de sinistros'
        ],
        articlesCount: 47,
        latestArticle: 'Sinalização horizontal e tecnologia: como reduzir colisões noturnas',
        recentArticles: [
          'Sinalização horizontal e tecnologia: como reduzir colisões noturnas',
          'Como a engenharia viária pode perdoar erros humanos na pista',
          'Sistemas inteligentes de alerta em trechos com neblina'
        ]
      },
      {
        id: 'kleinubing',
        name: 'Rodrigo Kleinübing',
        initials: 'RK',
        category: 'Engenharia & Perícia',
        role: 'Engenheiro e Perito em Sinistros de Trânsito',
        bio: 'Especialista em reconstrução de acidentes rodoviários, dinâmica veicular e análise técnica de falhas na pista.',
        fullBio: 'Engenheiro mecânico e perito especializado em reconstrução de sinistros de trânsito. Analisa dinâmica veicular, sistemas de freios em descidas de serra, áreas de escape e causas técnicas de acidentes graves.',
        credentials: [
          '✓ Engenheiro e Perito Especialista em Reconstrução de Sinistros',
          '✓ Referência em dinâmica veicular e falhas em sistemas de freios',
          '✓ Analista técnico de áreas de escape em rodovias de serra'
        ],
        articlesCount: 61,
        latestArticle: 'Falha mecânica ou erro humano? O que a perícia revela nas rodovias',
        recentArticles: [
          'Falha mecânica ou erro humano? O que a perícia revela nas rodovias',
          'Áreas de escape em serras: como funcionam e por que salvam vidas',
          'Superaquecimento de freios em caminhões: sinais e prevenção'
        ]
      }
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
export const expertCategories = ['Todos', 'Segurança Viária', 'Legislação & Educação', 'Engenharia & Perícia', 'Transporte & Logística'];
