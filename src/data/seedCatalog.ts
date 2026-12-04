import type {
  Course,
  CourseLesson,
  CourseModule,
  PlatformSettings,
  Quiz
} from '../types/lms';

export const DONDZA_LOGO_URL = 'https://i.ibb.co/wrLxtFRs/logo-DONDZA-v4.png';
export const DONDZA_HERO_IMAGE_URL = 'https://i.ibb.co/Fbcrf638/study-group-african-people.webp';

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  paymentInstructions:
    'Efectue o pagamento por M-Pesa (85 274 5358), e-Mola (86 274 5358) ou transferência bancária em nome da Dondza Educacional. Após a transferência, introduza a referência da operação no formulário de inscrição e aguarde a confirmação da equipa.',
  whatsappNumber: '258852745358',
  supportEmail: 'dondzaeducacional@gmail.com',
  supportPhone: '+258 85 274 5358 / +258 82 886 8691',
  officeAddress: 'Av. Vladimir Lenine, Malhangalene, Maputo',
  officeHours: 'Segunda a Sexta: 07h30 às 17h00, Sábado: 09h00 às 12h00'
};

export const SEED_COURSES: Course[] = [
  {
    id: 'hst',
    slug: 'hst',
    title: 'Higiene e Segurança no Trabalho (HST)',
    subtitle: 'Domine normas e práticas para um ambiente de trabalho seguro e produtivo com foco na legislação de Moçambique.',
    description:
      'Segurança é investimento na protecção das pessoas e da operação. Neste curso vai aprender a prevenir acidentes, proteger trabalhadores e cumprir a legislação laboral, com exemplos práticos de obras, fábricas e escritórios moçambicanos. Com o certificado Dondza, fica preparado para funções de técnico de HST, supervisor de segurança e consultor.',
    category: 'operacoes',
    badge: 'Mais vendido',
    priceMzn: 699,
    rating: 4.8,
    reviewsCount: 289,
    studentsCount: 2300,
    durationHours: 12,
    imageUrl: 'https://i.ibb.co/8LTKhXnP/HST.webp',
    outcomes: [
      'Aplicar a legislação de HST em Moçambique',
      'Identificar riscos químicos, biológicos e físicos',
      'Usar correctamente EPI e EPC',
      'Aplicar ergonomia no posto de trabalho',
      'Agir em primeiros socorros e emergências',
      'Gerir HST com indicadores',
      'Investigar acidentes de trabalho',
      'Criar cultura de segurança'
    ],
    requirements: 'Sem pré-requisitos. Basta um telemóvel ou computador com internet.',
    audience: [
      'Técnicos e supervisores de HST',
      'Encarregados de obra e indústria',
      'Gestores que pretendem ambientes seguros',
      'Candidatos a funções na área de segurança'
    ],
    topics: ['HST', 'Segurança', 'EPI', 'ISO 45001'],
    passingScore: 70,
    maxAttempts: 3,
    finalAssessmentType: 'assignment',
    finalAssignmentTitle: 'Trabalho de Investigação Final: Plano de Segurança e Saúde no Trabalho',
    finalAssignmentInstructions: 'Elabore um relatório técnico de investigação sobre prevenção de acidentes, análise de riscos e conformidade legal em HST no contexto moçambicano. Submeta o resumo estruturado e a ligação do documento no Google Drive ou PDF.',
    teacherIds: [],
    published: true,
    order: 1
  },
  {
    id: 'grh',
    slug: 'grh',
    title: 'Gestão Estratégica de Recursos Humanos',
    subtitle: 'Técnicas modernas para gestão de talentos e desenvolvimento organizacional, do recrutamento à legislação laboral moçambicana.',
    description:
      'As pessoas são o activo mais valioso de qualquer organização. Neste curso vai dominar todo o ciclo de gestão de recursos humanos, com exemplos práticos e aplicação da Lei do Trabalho de Moçambique. Ao concluir, recebe o certificado Dondza e fica preparado para actuar em departamentos de RH, consultoria ou liderança de equipas.',
    category: 'negocios',
    badge: 'Mais vendido',
    priceMzn: 699,
    rating: 4.9,
    reviewsCount: 350,
    studentsCount: 3100,
    durationHours: 14,
    imageUrl: 'https://i.ibb.co/NggYCTGS/GRH.webp',
    outcomes: [
      'Conduzir recrutamento e selecção por competências',
      'Desenhar integração que retém talentos',
      'Avaliar desempenho com indicadores',
      'Gerir clima e cultura organizacional',
      'Definir cargos, salários e benefícios',
      'Aplicar a Lei do Trabalho de Moçambique',
      'Usar RH digital e indicadores de pessoas',
      'Promover diversidade, inclusão e ética'
    ],
    requirements: 'Sem pré-requisitos. Ideal para quem trabalha ou pretende trabalhar com pessoas e gestão.',
    audience: [
      'Técnicos e gestores de recursos humanos',
      'Empresários e líderes de equipa',
      'Estudantes de gestão e administração',
      'Profissionais em transição para a área de RH'
    ],
    topics: ['Recursos Humanos', 'Recrutamento', 'Liderança', 'Legislação Laboral'],
    passingScore: 70,
    maxAttempts: 3,
    finalAssessmentType: 'assignment',
    finalAssignmentTitle: 'Trabalho de Investigação Final: Estratégia de Gestão de Pessoas',
    finalAssignmentInstructions: 'Desenvolva um estudo prático sobre recrutamento por competências, avaliação de desempenho e aplicação da Lei do Trabalho moçambicana numa organização real ou simulada.',
    teacherIds: [],
    published: true,
    order: 2
  },
  {
    id: 'iso9001',
    slug: 'iso9001',
    title: 'Sistema de Gestão da Qualidade ISO 9001:2015',
    subtitle: 'Implemente e audite o padrão internacional de gestão da qualidade, da interpretação à certificação.',
    description:
      'A ISO 9001 é a referência da qualidade exigida em concursos públicos, parcerias e cadeias de fornecimento. Este curso conduz o estudante da interpretação dos requisitos até à auditoria interna, preparando a organização para a certificação.',
    category: 'iso',
    badge: 'Popular',
    priceMzn: 1200,
    rating: 4.9,
    reviewsCount: 220,
    studentsCount: 2000,
    durationHours: 12,
    imageUrl: 'https://i.ibb.co/vvcPqbJx/close-up-hand-holding-safety-helmet.webp',
    outcomes: [
      'Interpretar os requisitos da ISO 9001:2015',
      'Analisar o contexto da organização',
      'Liderar e planear o Sistema de Gestão da Qualidade',
      'Gerir suporte e operações',
      'Avaliar o desempenho do sistema',
      'Conduzir a melhoria contínua',
      'Gerir informação documentada',
      'Auditar e preparar a certificação'
    ],
    requirements: 'Sem pré-requisitos. Recomendado para profissionais de qualidade, produção ou gestão.',
    audience: [
      'Gestores e técnicos da qualidade',
      'Auditores internos em formação',
      'Empresários que pretendem certificar a empresa',
      'Estudantes de gestão e engenharia'
    ],
    topics: ['ISO 9001', 'Qualidade', 'Auditoria', 'Certificação'],
    passingScore: 70,
    maxAttempts: 3,
    finalAssessmentType: 'assignment',
    finalAssignmentTitle: 'Trabalho de Investigação Final: Implementação do SGQ ISO 9001:2015',
    finalAssignmentInstructions: 'Investigue e apresente uma proposta de mapeamento de processos, gestão de riscos e plano de auditoria interna segundo a norma ISO 9001:2015.',
    teacherIds: [],
    published: true,
    order: 3
  },
  {
    id: 'iso14001',
    slug: 'iso14001',
    title: 'Sistema de Gestão Ambiental ISO 14001:2015',
    subtitle: 'Implemente o padrão internacional de gestão ambiental e sustentabilidade, do ciclo de vida à certificação.',
    description:
      'As organizações responsáveis necessitam de uma gestão ambiental estruturada, e a ISO 14001 é a norma internacional de referência. Aprenda a implementar o sistema com foco na legislação e realidade moçambicana.',
    category: 'iso',
    badge: 'Novo',
    priceMzn: 1200,
    rating: 4.8,
    reviewsCount: 95,
    studentsCount: 800,
    durationHours: 11,
    imageUrl: 'https://i.ibb.co/qLJ5Py3Y/front-view-protective-glasses-with-hard-hat-headphones.webp',
    outcomes: [
      'Interpretar os requisitos da ISO 14001:2015',
      'Avaliar aspectos e impactos ambientais',
      'Aplicar a perspectiva de ciclo de vida',
      'Garantir conformidade legal ambiental',
      'Definir objectivos e programas ambientais',
      'Responder a emergências ambientais',
      'Conduzir auditorias ambientais',
      'Preparar a certificação'
    ],
    requirements: 'Sem pré-requisitos. Recomendado para áreas de ambiente, indústria, mineração e energia.',
    audience: [
      'Técnicos de ambiente e HSE',
      'Gestores industriais e de projectos',
      'Auditores em formação',
      'Estudantes de engenharia ambiental'
    ],
    topics: ['ISO 14001', 'Ambiente', 'Sustentabilidade', 'Auditoria'],
    passingScore: 70,
    maxAttempts: 3,
    finalAssessmentType: 'assignment',
    finalAssignmentTitle: 'Trabalho de Investigação Final: Levantamento de Aspectos e Impactos ISO 14001',
    finalAssignmentInstructions: 'Elabore um trabalho de investigação analisando aspectos ambientais significativos, ciclo de vida e conformidade legal em Moçambique.',
    teacherIds: [],
    published: true,
    order: 4
  },
  {
    id: 'iso45001',
    slug: 'iso45001',
    title: 'Segurança e Saúde no Trabalho ISO 45001:2018',
    subtitle: 'Implemente o padrão internacional de segurança e saúde ocupacional, da identificação de perigos à certificação.',
    description:
      'A prevenção de acidentes protege vidas e reduz custos operacionais. A ISO 45001 organiza a segurança de forma sistemática, e este curso ensina a implementar o sistema completo com base na legislação moçambicana.',
    category: 'iso',
    badge: 'Novo',
    priceMzn: 1200,
    rating: 4.9,
    reviewsCount: 88,
    studentsCount: 750,
    durationHours: 11,
    imageUrl: 'https://i.ibb.co/gZXX5krP/african-american-worker-standing-uniform-wearing-safety-hat-factory.webp',
    outcomes: [
      'Interpretar os requisitos da ISO 45001:2018',
      'Identificar perigos e avaliar riscos',
      'Envolver e consultar os trabalhadores',
      'Planear controlos operacionais de SST',
      'Garantir conformidade legal de SST',
      'Investigar incidentes e emergências',
      'Conduzir auditorias de SST',
      'Preparar a certificação'
    ],
    requirements: 'Sem pré-requisitos. Complementa directamente o curso de HST.',
    audience: [
      'Técnicos de HST e HSE',
      'Supervisores de obra e indústria',
      'Auditores em formação',
      'Gestores que pretendem certificar a empresa'
    ],
    topics: ['ISO 45001', 'SST', 'Segurança', 'Auditoria'],
    passingScore: 70,
    maxAttempts: 3,
    finalAssessmentType: 'assignment',
    finalAssignmentTitle: 'Trabalho de Investigação Final: Sistema de Gestão SST ISO 45001:2018',
    finalAssignmentInstructions: 'Apresente um trabalho prático de identificação de perigos, hierarquia de controlos e consulta aos trabalhadores segundo a ISO 45001:2018.',
    teacherIds: [],
    published: true,
    order: 5
  },
  {
    id: 'iso19011',
    slug: 'iso19011',
    title: 'Auditoria de Sistemas de Gestão ISO 19011:2018',
    subtitle: 'Domine as directrizes internacionais para planear, conduzir e relatar auditorias eficazes em qualquer norma ISO.',
    description:
      'Auditar exige método, rigor e isenção. A ISO 19011 estabelece as directrizes completas para planear e conduzir auditorias de sistemas de gestão com valor acrescentado para a organização.',
    category: 'iso',
    badge: 'Novo',
    priceMzn: 1200,
    rating: 4.7,
    reviewsCount: 72,
    studentsCount: 600,
    durationHours: 10,
    imageUrl: 'https://i.ibb.co/TMcqytKC/three-factory-workers-safety-hats-discussing-manufacture-plan.webp',
    outcomes: [
      'Aplicar os princípios de auditoria',
      'Gerir programas de auditoria',
      'Planear auditorias com base em risco',
      'Conduzir entrevistas e observações',
      'Recolher e avaliar evidências',
      'Auditar à distância e no formato digital',
      'Redigir relatórios que geram acção',
      'Desenvolver competências de auditor profissional'
    ],
    requirements: 'Sem pré-requisitos. Recomendado após um curso de norma (9001, 14001 ou 45001).',
    audience: [
      'Auditores internos actuais e futuros',
      'Gestores da qualidade, ambiente e SST',
      'Consultores de sistemas de gestão',
      'Estudantes que concluíram ISO 9001, 14001 ou 45001'
    ],
    topics: ['ISO 19011', 'Auditoria', 'Certificação', 'Conformidade'],
    passingScore: 70,
    maxAttempts: 3,
    finalAssessmentType: 'assignment',
    finalAssignmentTitle: 'Trabalho de Investigação Final: Programa e Relatório de Auditoria ISO 19011',
    finalAssignmentInstructions: 'Elabore um plano de auditoria baseada em risco, lista de verificação de evidências e modelo de relatório de constatações segundo a ISO 19011:2018.',
    teacherIds: [],
    published: true,
    order: 6
  }
];

interface RawModuleSeed {
  title: string;
  lessons: [string, string];
}

const RAW_MODULES_BY_COURSE: Record<string, RawModuleSeed[]> = {
  hst: [
    { title: 'Módulo 1: Introdução à HST', lessons: ['Conceitos e importância da HST', 'Enquadramento legal em Moçambique'] },
    { title: 'Módulo 2: Identificação de Riscos', lessons: ['Mapa de riscos e análise preliminar', 'Riscos por sector de actividade'] },
    { title: 'Módulo 3: EPI e EPC', lessons: ['Selecção, uso e conservação de EPI', 'Equipamentos de protecção colectiva'] },
    { title: 'Módulo 4: Ergonomia', lessons: ['Postura, mobiliário e pausas', 'Prevenção de lesões ocupacionais'] },
    { title: 'Módulo 5: Primeiros Socorros e Emergência', lessons: ['Suporte básico de vida', 'Planos de evacuação e combate a incêndios'] },
    { title: 'Módulo 6: Gestão de HST e Projecto Final', lessons: ['Sistema de gestão e indicadores', 'Projecto aplicado de segurança'] },
    { title: 'Módulo 7: Riscos Químicos, Biológicos e Físicos', lessons: ['Agentes, limites e controlos', 'Medições e monitorização ambiental'] },
    { title: 'Módulo 8: Investigação de Acidentes', lessons: ['Métodos e causas de raiz', 'Relatórios e estatísticas de sinistralidade'] },
    { title: 'Módulo 9: Legislação de HST em Moçambique', lessons: ['Lei do Trabalho e regulamentos', 'Obrigações do empregador e trabalhador'] },
    { title: 'Módulo 10: Cultura de Segurança', lessons: ['Comportamento seguro e liderança', 'Programas de consciencialização'] }
  ],
  grh: [
    { title: 'Módulo 1: Fundamentos da GRH Estratégica', lessons: ['Papel estratégico do RH no negócio', 'Modelos e desafios em Moçambique'] },
    { title: 'Módulo 2: Atracção, Recrutamento e Selecção', lessons: ['Descrição de vagas e triagem curricular', 'Entrevistas por competências'] },
    { title: 'Módulo 3: Desenvolvimento e Retenção', lessons: ['Levantamento de necessidades de formação', 'Planos de retenção de talentos'] },
    { title: 'Módulo 4: Clima e Cultura Organizacional', lessons: ['Pesquisas de clima na prática', 'Cultura, valores e compromisso'] },
    { title: 'Módulo 5: Cargos, Salários e Benefícios', lessons: ['Descrição e avaliação de cargos', 'Estruturas salariais e benefícios'] },
    { title: 'Módulo 6: RH Digital e Indicadores', lessons: ['Ferramentas e sistemas de RH', 'Indicadores de rotatividade e absentismo'] },
    { title: 'Módulo 7: Legislação Laboral', lessons: ['Lei do Trabalho: contratos e direitos', 'Processos disciplinares e cessação'] },
    { title: 'Módulo 8: Comunicação Organizacional', lessons: ['Comunicação interna eficaz', 'Gestão construtiva de conflitos'] },
    { title: 'Módulo 9: Carreiras e Sucessão', lessons: ['Planos de carreira e mobilidade', 'Sucessão e talentos essenciais'] },
    { title: 'Módulo 10: Diversidade, Inclusão e Ética', lessons: ['Políticas de diversidade na prática', 'Ética e conformidade em RH'] }
  ],
  iso9001: [
    { title: 'Módulo 1: Introdução à ISO 9001:2015', lessons: ['Estrutura de Alto Nível', 'Princípios da gestão da qualidade'] },
    { title: 'Módulo 2: Contexto da Organização', lessons: ['Partes interessadas e âmbito do SGQ', 'Abordagem por processos'] },
    { title: 'Módulo 3: Liderança e Planeamento', lessons: ['Compromisso da gestão de topo', 'Objectivos e pensamento baseado em risco'] },
    { title: 'Módulo 4: Suporte e Operações', lessons: ['Recursos, competência e comunicação', 'Controlo operacional da qualidade'] },
    { title: 'Módulo 5: Avaliação de Desempenho', lessons: ['Monitorização e medição', 'Revisão pela gestão'] },
    { title: 'Módulo 6: Melhoria e Certificação', lessons: ['Não conformidades e acções correctivas', 'O processo de certificação'] },
    { title: 'Módulo 7: Informação Documentada', lessons: ['Manual, procedimentos e registos', 'Controlo de documentos'] },
    { title: 'Módulo 8: Riscos e Oportunidades', lessons: ['Matriz de riscos na prática', 'Planos de tratamento'] },
    { title: 'Módulo 9: Auditoria Interna', lessons: ['Programa e plano de auditoria', 'Constatações e relatório'] },
    { title: 'Módulo 10: Preparação Final', lessons: ['Lista de verificação pré-certificação', 'Simulação de auditoria externa'] }
  ],
  iso14001: [
    { title: 'Módulo 1: Introdução à ISO 14001:2015', lessons: ['Estrutura de Alto Nível e benefícios', 'SGA e desenvolvimento sustentável'] },
    { title: 'Módulo 2: Contexto da Organização', lessons: ['Partes interessadas ambientais', 'Âmbito do sistema ambiental'] },
    { title: 'Módulo 3: Liderança e Planeamento', lessons: ['Política ambiental', 'Riscos, oportunidades e objectivos'] },
    { title: 'Módulo 4: Suporte e Operações', lessons: ['Competência e consciencialização', 'Controlo operacional ambiental'] },
    { title: 'Módulo 5: Avaliação de Desempenho', lessons: ['Indicadores ambientais', 'Revisão pela gestão'] },
    { title: 'Módulo 6: Melhoria e Certificação', lessons: ['Não conformidades ambientais', 'O processo de certificação'] },
    { title: 'Módulo 7: Ciclo de Vida', lessons: ['Análise de ciclo de vida na prática', 'Aspectos ambientais significativos'] },
    { title: 'Módulo 8: Conformidade Legal', lessons: ['Legislação ambiental moçambicana', 'Avaliação da conformidade'] },
    { title: 'Módulo 9: Auditoria Ambiental', lessons: ['Programa e condução de auditorias', 'Relatórios e acompanhamento'] },
    { title: 'Módulo 10: Preparação Final', lessons: ['Lista de verificação pré-certificação', 'Simulação de auditoria externa'] }
  ],
  iso45001: [
    { title: 'Módulo 1: Introdução à ISO 45001:2018', lessons: ['Estrutura de Alto Nível e benefícios', 'SST: conceitos e estatísticas'] },
    { title: 'Módulo 2: Contexto da Organização', lessons: ['Partes interessadas em SST', 'Âmbito do sistema de SST'] },
    { title: 'Módulo 3: Liderança e Participação', lessons: ['Papel da gestão de topo', 'Consulta e participação dos trabalhadores'] },
    { title: 'Módulo 4: Planeamento e Operações', lessons: ['Objectivos e programas de SST', 'Controlos operacionais e EPI'] },
    { title: 'Módulo 5: Avaliação de Desempenho', lessons: ['Indicadores de SST', 'Revisão pela gestão'] },
    { title: 'Módulo 6: Melhoria e Certificação', lessons: ['Incidentes e acções correctivas', 'O processo de certificação'] },
    { title: 'Módulo 7: Perigos e Riscos', lessons: ['Metodologias de avaliação de riscos', 'Hierarquia de controlos'] },
    { title: 'Módulo 8: Conformidade Legal', lessons: ['Legislação de SST moçambicana', 'Avaliação da conformidade'] },
    { title: 'Módulo 9: Auditoria de SST', lessons: ['Programa e condução de auditorias', 'Relatórios e acompanhamento'] },
    { title: 'Módulo 10: Preparação Final', lessons: ['Lista de verificação pré-certificação', 'Simulação de auditoria externa'] }
  ],
  iso19011: [
    { title: 'Módulo 1: Introdução à ISO 19011:2018', lessons: ['Tipos de auditoria e terminologia', 'A norma no ecossistema ISO'] },
    { title: 'Módulo 2: Princípios de Auditoria', lessons: ['Integridade, imparcialidade e evidência', 'Ética do auditor'] },
    { title: 'Módulo 3: Programas de Auditoria', lessons: ['Desenhar o programa anual', 'Riscos e recursos da auditoria'] },
    { title: 'Módulo 4: Condução de Auditorias', lessons: ['Reunião de abertura ao encerramento', 'Técnicas de entrevista'] },
    { title: 'Módulo 5: Competências do Auditor', lessons: ['Conhecimentos e competências comportamentais', 'Avaliação de auditores'] },
    { title: 'Módulo 6: Prática e Certificação', lessons: ['Casos práticos comentados', 'Rumo à qualificação'] },
    { title: 'Módulo 7: Recolha de Evidências', lessons: ['Amostragem e triangulação', 'Registos e constatações'] },
    { title: 'Módulo 8: Auditorias Digitais', lessons: ['Auditorias remotas passo a passo', 'Ferramentas e segurança da informação'] },
    { title: 'Módulo 9: Comunicação e Relatório', lessons: ['Estrutura do relatório de auditoria', 'Apresentar não conformidades sem conflito'] },
    { title: 'Módulo 10: Desenvolvimento Profissional', lessons: ['Carreira e certificação de auditores', 'Aprendizagem contínua'] }
  ]
};

// Public sample unlisted YouTube ID used for initial course structure until the teacher or admin sets each lesson video
const SAMPLE_YOUTUBE_IDS = ['M7lc1UVf-VE', 'aqz-KE-bpKQ'];

export function buildSeedCurriculum(): {
  modules: CourseModule[];
  lessons: CourseLesson[];
  privateVideos: Record<string, string>;
  quizzes: Quiz[];
} {
  const modules: CourseModule[] = [];
  const lessons: CourseLesson[] = [];
  const privateVideos: Record<string, string> = {};
  const quizzes: Quiz[] = [];

  for (const course of SEED_COURSES) {
    const rawMods = RAW_MODULES_BY_COURSE[course.id] || [];
    let globalOrder = 0;
    let prevLessonId: string | null = null;
    let prevModuleQuizId: string | null = null;

    rawMods.forEach((rawMod, modIdx) => {
      const modOrder = modIdx + 1;
      const modId = `${course.id}_m${modOrder}`;
      const quizId = `${modId}_quiz`;

      modules.push({
        id: modId,
        courseId: course.id,
        title: rawMod.title,
        description: `Conteúdo programático do módulo ${modOrder} de ${course.title}.`,
        order: modOrder,
        quizId
      });

      rawMod.lessons.forEach((lessonTitle, lesIdx) => {
        globalOrder += 1;
        const lesOrder = lesIdx + 1;
        const lessonId = `${modId}_l${lesOrder}`;
        const isFreePreview = globalOrder <= 2;
        const ytId = SAMPLE_YOUTUBE_IDS[(globalOrder - 1) % SAMPLE_YOUTUBE_IDS.length];

        lessons.push({
          id: lessonId,
          courseId: course.id,
          moduleId: modId,
          title: lessonTitle,
          summary: `${lessonTitle} no âmbito de ${course.title}.`,
          durationSeconds: 420 + globalOrder * 30,
          globalOrder,
          moduleOrder: lesOrder,
          isFreePreview,
          freeYoutubeId: isFreePreview ? ytId : null,
          prevLessonId,
          prevModuleQuizId: lesOrder === 1 ? prevModuleQuizId : null
        });

        privateVideos[lessonId] = ytId;
        prevLessonId = lessonId;
      });

      quizzes.push({
        id: quizId,
        courseId: course.id,
        moduleId: modId,
        type: 'module',
        title: `Questionário do ${rawMod.title}`,
        passingScore: course.passingScore,
        maxAttempts: course.maxAttempts,
        questions: [
          {
            id: `${quizId}_q1`,
            type: 'mcq',
            prompt: `Qual é o objectivo principal abordado em ${rawMod.title}?`,
            options: [
              `Aplicar as boas práticas de ${rawMod.lessons[0]}`,
              'Ignorar os procedimentos de controlo operacional',
              'Substituir a legislação aplicável por regras informais'
            ],
            correctIndex: 0
          },
          {
            id: `${quizId}_q2`,
            type: 'tf',
            prompt: `O tema "${rawMod.lessons[1]}" contribui directamente para a conformidade e melhoria da organização.`,
            options: ['Verdadeiro', 'Falso'],
            correctIndex: 0
          }
        ]
      });

      prevModuleQuizId = quizId;
    });

    quizzes.push({
      id: `${course.id}_final`,
      courseId: course.id,
      moduleId: null,
      type: 'final',
      title: `Avaliação Final de ${course.title}`,
      passingScore: course.passingScore,
      maxAttempts: course.maxAttempts,
      questions: [
        {
          id: `${course.id}_fq1`,
          type: 'mcq',
          prompt: `No curso ${course.title}, qual é a abordagem recomendada para garantir resultados consistentes?`,
          options: [
            'Implementar planeamento, execução controlada, verificação e melhoria contínua',
            'Realizar acções isoladas sem registo nem avaliação',
            'Dispensar o envolvimento da equipa e dos responsáveis'
          ],
          correctIndex: 0
        },
        {
          id: `${course.id}_fq2`,
          type: 'tf',
          prompt: 'O registo de evidências e a conformidade legal são elementos essenciais na prática profissional em Moçambique.',
          options: ['Verdadeiro', 'Falso'],
          correctIndex: 0
        },
        {
          id: `${course.id}_fq3`,
          type: 'mcq',
          prompt: 'Qual a percentagem mínima de visualização exigida por aula antes de avançar para a seguinte?',
          options: ['90%', '25%', '50%'],
          correctIndex: 0
        }
      ]
    });
  }

  return { modules, lessons, privateVideos, quizzes };
}
