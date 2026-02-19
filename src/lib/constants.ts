// Event Data (Fictitious - Replace with real data later)
export const EVENT_DATA = {
  name: "II Simpósio TEA & TDAH",
  date: "19 de Abril de 2026",
  dateISO: "2026-04-19T08:00:00",
  time: "7h30 às 18h30",
  location: "Auditório Colégio Adventista - Teresina/PI",
  address: "Av. Rio Poti, 75 - Fátima, Teresina-PI",
  foodDonation: "1kg de alimento não perecível",
};

export const TICKET_TYPES = {
  estudante: {
    name: "Estudante",
    price: 124.95,
    description: "Para estudantes com carteirinha válida",
    lot: 1,
  },
  vip: {
    name: "Geral",
    price: 249.90,
    description: "Acesso completo ao evento com certificado e kit",
    lot: 1,
  },
} as const;

export const PERFIL_LABELS = {
  pai_cuidador: "Pai/Cuidador",
  profissional_saude: "Profissional de Saúde",
  educador: "Educador",
  estudante: "Estudante",
} as const;

export const SPEAKERS = [
  {
    id: 1,
    name: "Yan Yoshimitsu",
    role: "Terapeuta Ocupacional",
    image: "/images/yan-yoshimitsu.jpeg",
    bio: "Graduado em Terapia Ocupacional pela Universidade Federal de Pernambuco (UFPE), com Formação Internacional em Integração Sensorial e formação combinada do conceito neuroevolutivo BOBATH e Integração Sensorial. Coordenador de formação em Seletividade Alimentar no Transtorno do Espectro Autista, com formações internacionais sobre desenvolvimento infantil nos Estados Unidos, Chile, Argentina, Espanha e Portugal. Professor do curso de pós-graduação em Desenvolvimento Infantil e Intervenção Precoce, supervisor clínico junto ao Instituto Inclusão Eficiente, e responsável técnico e gestor da Clínica Sato - PE.",
  },
  {
    id: 2,
    name: "Mayanna Magalhães",
    role: "Fonoaudióloga",
    image: "/images/mayanna-magalhaes.jpeg",
    bio: "Fonoaudióloga há mais de 14 anos, especialista em transtornos motores da fala, como apraxia, disartria e atraso motor de fala na infância. É terapeuta Padovan, com foco em reorganização neurofuncional, desenvolvimento da comunicação e da fala, e cuidado centrado na família. Fundadora e diretora do Center Mayanna Magalhães, referência no Piauí em atendimento humanizado. Sua missão é unir ciência, fé e acolhimento para transformar vidas.",
  },
  {
    id: 3,
    name: "Isadora Cavalcante",
    role: "Neuropediatra",
    image: "/images/isadora-cavalcante.jpeg",
    bio: "Residência Médica em Pediatria e Neuropediatria pela Faculdade de Medicina do ABC (FMABC). Título de Especialista em Neurologia Infantil pela Academia Brasileira de Neurologia (ABN) e pela Sociedade Brasileira de Neurologia Infantil (SBNI). Médica do Ambulatório de Neuropediatria do Hospital Infantil Lucídio Portella e do Centro de Terapias Especiais da Unimed Teresina.",
  },
  {
    id: 4,
    name: "Anabel Madeiro",
    role: "Psicóloga",
    image: "/images/anabel-madeiro.jpeg",
    bio: "Bacharel em Psicologia, com pós-graduação em Psicologia Jurídica e Neuropsicologia (em fase de conclusão). Possui experiência em Psicologia Social, atuando como Técnica de Referência do CRAS de São Félix do Piauí, e em Psicologia Hospitalar, como psicóloga atuante nas enfermarias do Hospital Infantil Lucídio Portela.",
  },
  {
    id: 5,
    name: "Carol Mota",
    role: "Doutora em Psicologia Cognitiva",
    image: "/images/carol-mota.png",
    bio: "Graduada em Pedagogia (UFPE), Pós-graduada em Psicopedagogia Clínica e Institucional (UNIFAFIRE), Líder de treinamento DIRFloortime (ICDL/USA), Mestra em Educação, Culturas e Identidades (UFRPE/FUNDAJ) e Doutora em Psicologia Cognitiva (UFPE). É coordenadora da Inclusão na Educação Básica da Associação Nacional para Inclusão das Pessoas Autistas (ANIA/BR) e do Centro de Desenvolvimento Infantojuvenil (CDI), primeiro espaço transdisciplinar DIRFloortime do Brasil. Professora da Escola da Educação Positiva, integrante do laboratório DEC e do MONAN (UFPE), e do grupo NINAPI (UFRPE). Autora dos livros 'Autismo na Educação Infantil: um olhar para interação social e inclusão escolar' e 'Autismo e intersubjetividade na escola'. Palestrante e atuante em cursos e discussões sobre Autismo e Educação, com reflexões sobre desenvolvimento, aprendizagem, inclusão e o contexto escolar.",
  },
  {
    id: 6,
    name: "Maria Aparecida Silva Melo",
    role: "Psicóloga Clínica Infantil",
    image: "/images/maria-aparecida.jpeg",
    bio: "Psicóloga (CRP 21/01508), graduada pela Universidade Estadual do Piauí – UESPI (2011), especialista em Psicopedagogia, AEE (Atendimento Educacional Especializado) e Intervenção ABA para Autismo e Deficiência Intelectual. Atuou como acompanhante terapêutica junto a crianças com desenvolvimento atípico (2008-2011). Lecionou Desenvolvimento Infantil, Inclusão Escolar e Psicologia Clínica Infantil na UESPI (2016-2018). Realiza atendimento clínico infantil desde 2011, atuando com diversas demandas como autismo (TEA), TDAH, TDO, ansiedade e dificuldades de aprendizagem.",
  },
  {
    id: 7,
    name: "Laura Nascimento",
    role: "Membro da Comissão do Direito das Pessoas com Autismo - OAB",
    image: "/images/laura-nascimento.jpeg",
    bio: "Advogada especialista em Direito da Saúde e Direito das Pessoas com Deficiência. Auditora de Controle Externo do TCE-PI. Membro do Comitê de Acessibilidade e Inclusão do TCE-PI. Mãe atípica, professora, palestrante e influenciadora da inclusão.",
  },
  {
    id: 8,
    name: "Dra. Dayane Miranda",
    role: "Membro da Comissão do Direito das Pessoas com Autismo - OAB",
    image: "/images/dayane-miranda.jpeg",
    bio: "Advogada especialista em Direito da Saúde e Direitos das Pessoas com Deficiência. Pós-graduada em Direito Civil e Processo Civil. Mãe atípica da Helena.",
  },
  {
    id: 9,
    name: "Samara Barros",
    role: "Terapeuta Ocupacional",
    image: "/images/samara-barros.jpeg",
    bio: "Terapeuta Ocupacional pela UFPE (2006), com 19 anos de prática clínica. Idealizadora e Diretora Clínica do ETI - Espaço Terapêutico Integrado de Teresina. Supervisora Clínica do Setor de Terapia Ocupacional do ETI Presidente Dutra/MA. Especialista em Gestão em Saúde pela UESPI e mestranda em Administração de Serviços em Saúde pela UCES/Argentina. Pioneira no Piauí na Abordagem de Integração Sensorial, com Certificação Internacional pela USC - Universidade do Sul da Califórnia (2013). Professora pesquisadora do livro 'EU, VOCÊ E O OUTRO - juntos pela Inclusão'. Compõe a Diretoria da Integra Brasil - Associação Brasileira de Integração Sensorial, Processamento e Práxis.",
  },
];

export const STATS = [
  { value: "150", label: "Participantes" },
  { value: "13", label: "Cidades" },
  { value: "9", label: "Palestrantes" },
  { value: "97%", label: "Satisfação" },
];

export const AUDIENCE_PROFILES = [
  {
    id: "pai_cuidador",
    title: "Pais e Cuidadores",
    description: "Buscando entender melhor como apoiar o desenvolvimento do seu filho",
    icon: "Heart",
  },
  {
    id: "profissional_saude",
    title: "Profissionais de Saúde",
    description: "Atualizando conhecimentos e trocando experiências com especialistas",
    icon: "Stethoscope",
  },
  {
    id: "educador",
    title: "Educadores",
    description: "Desenvolvendo estratégias inclusivas para sala de aula",
    icon: "GraduationCap",
  },
  {
    id: "estudante",
    title: "Estudantes",
    description: "Construindo uma base sólida para sua futura carreira",
    icon: "BookOpen",
  },
];