// Event Data (Fictitious - Replace with real data later)
export const EVENT_DATA = {
  name: "II Simpósio TEA & TDAH",
  date: "20 de Junho de 2026",
  dateISO: "2026-06-20T08:00:00",
  time: "8h às 18h",
  location: "Centro de Convenções - Cidade Fictícia/SP",
  address: "Av. das Flores, 1000 - Centro",
  foodDonation: "1kg de alimento não perecível",
};

export const TICKET_TYPES = {
  estudante: {
    name: "Estudante",
    price: 79.90,
    description: "Para estudantes com carteirinha válida",
    lot: 1,
  },
  vip: {
    name: "VIP",
    price: 249.90,
    description: "Inclui certificado premium e kit exclusivo",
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
    name: "Dra. Marina Santos",
    role: "Neuropediatra",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face",
    bio: "Especialista em Neuropediatria com mais de 15 anos de experiência no diagnóstico e acompanhamento de crianças com TEA e TDAH. Formada pela USP, com mestrado em Neurociências pela UNICAMP. Atua no Hospital das Clínicas e mantém consultório particular, onde desenvolve um trabalho integrado com equipes multidisciplinares.",
  },
  {
    id: 2,
    name: "Dr. Ricardo Oliveira",
    role: "Psiquiatra Infantil",
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face",
    bio: "Psiquiatra da Infância e Adolescência com foco em transtornos do neurodesenvolvimento. Doutor em Psiquiatria pela UNIFESP, com estágio no Boston Children's Hospital. Referência nacional em protocolos de tratamento medicamentoso para TDAH, com diversas publicações em revistas científicas internacionais.",
  },
  {
    id: 3,
    name: "Profa. Ana Carolina Lima",
    role: "Psicopedagoga",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=face",
    bio: "Psicopedagoga e Mestre em Educação Especial, com experiência de 20 anos em inclusão escolar. Desenvolve metodologias adaptativas para alunos com TEA e TDAH, sendo autora de dois livros sobre estratégias pedagógicas inclusivas. Coordena o programa de formação de professores da Secretaria Municipal de Educação.",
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
    name: "Dra. Fernanda Costa",
    role: "Terapeuta Ocupacional",
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=400&fit=crop&crop=face",
    bio: "Terapeuta Ocupacional com especialização em Integração Sensorial pelo WPS (EUA). Trabalha há 12 anos com crianças e adolescentes no espectro autista, desenvolvendo programas de intervenção personalizados. Pioneira na implementação de salas sensoriais em escolas públicas da região.",
  },
  {
    id: 6,
    name: "Dr. Lucas Ferreira",
    role: "Fonoaudiólogo",
    image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop&crop=face",
    bio: "Fonoaudiólogo especialista em comunicação alternativa e suplementar, com mestrado em Linguística Aplicada. Desenvolveu aplicativos de comunicação para pessoas não-verbais e atua na formação de profissionais em todo o Brasil. Consultor de acessibilidade comunicacional para empresas e instituições.",
  },
  {
    id: 7,
    name: "Carol Mota",
    role: "Doutora em Psicologia Cognitiva",
    image: "/images/carol-mota.png",
    bio: "Graduada em Pedagogia (UFPE), Pós-graduada em Psicopedagogia Clínica e Institucional (UNIFAFIRE), Líder de treinamento DIRFloortime (ICDL/USA), Mestra em Educação, Culturas e Identidades (UFRPE/FUNDAJ) e Doutora em Psicologia Cognitiva (UFPE). É coordenadora da Inclusão na Educação Básica da Associação Nacional para Inclusão das Pessoas Autistas (ANIA/BR) e do Centro de Desenvolvimento Infantojuvenil (CDI), primeiro espaço transdisciplinar DIRFloortime do Brasil. Professora da Escola da Educação Positiva, integrante do laboratório DEC e do MONAN (UFPE), e do grupo NINAPI (UFRPE). Autora dos livros 'Autismo na Educação Infantil: um olhar para interação social e inclusão escolar' e 'Autismo e intersubjetividade na escola'. Palestrante e atuante em cursos e discussões sobre Autismo e Educação, com reflexões sobre desenvolvimento, aprendizagem, inclusão e o contexto escolar.",
  },
  {
    id: 8,
    name: "Maria Aparecida Silva Melo",
    role: "Psicóloga Clínica Infantil",
    image: "/images/maria-aparecida.jpeg",
    bio: "Psicóloga (CRP 21/01508), graduada pela Universidade Estadual do Piauí – UESPI (2011), especialista em Psicopedagogia, AEE (Atendimento Educacional Especializado) e Intervenção ABA para Autismo e Deficiência Intelectual. Atuou como acompanhante terapêutica junto a crianças com desenvolvimento atípico (2008-2011). Lecionou Desenvolvimento Infantil, Inclusão Escolar e Psicologia Clínica Infantil na UESPI (2016-2018). Realiza atendimento clínico infantil desde 2011, atuando com diversas demandas como autismo (TEA), TDAH, TDO, ansiedade e dificuldades de aprendizagem.",
  },
  {
    id: 9,
    name: "Yan Yoshimitsu",
    role: "Terapeuta Ocupacional",
    image: "/images/yan-yoshimitsu.jpeg",
    bio: "Graduado em Terapia Ocupacional pela Universidade Federal de Pernambuco (UFPE), com Formação Internacional em Integração Sensorial e formação combinada do conceito neuroevolutivo BOBATH e Integração Sensorial. Coordenador de formação em Seletividade Alimentar no Transtorno do Espectro Autista, com formações internacionais sobre desenvolvimento infantil nos Estados Unidos, Chile, Argentina, Espanha e Portugal. Professor do curso de pós-graduação em Desenvolvimento Infantil e Intervenção Precoce, supervisor clínico junto ao Instituto Inclusão Eficiente, e responsável técnico e gestor da Clínica Sato - PE.",
  },
  {
    id: 10,
    name: "Mayanna Magalhães",
    role: "Fonoaudióloga",
    image: "/images/mayanna-magalhaes.jpeg",
    bio: "Fonoaudióloga há mais de 14 anos, especialista em transtornos motores da fala, como apraxia, disartria e atraso motor de fala na infância. É terapeuta Padovan, com foco em reorganização neurofuncional, desenvolvimento da comunicação e da fala, e cuidado centrado na família. Fundadora e diretora do Center Mayanna Magalhães, referência no Piauí em atendimento humanizado. Sua missão é unir ciência, fé e acolhimento para transformar vidas.",
  },
];

export const STATS = [
  { value: "150", label: "Participantes" },
  { value: "13", label: "Cidades" },
  { value: "10", label: "Palestrantes" },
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