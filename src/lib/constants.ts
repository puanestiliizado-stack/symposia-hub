// Event Data (Fictitious - Replace with real data later)
export const EVENT_DATA = {
  name: "II Simpósio TEA & TDAH",
  date: "26 de Abril de 2025",
  dateISO: "2025-04-26T08:00:00",
  time: "8h às 18h",
  location: "Centro de Convenções - Cidade Fictícia/SP",
  address: "Av. das Flores, 1000 - Centro",
  foodDonation: "1kg de alimento não perecível",
};

export const TICKET_TYPES = {
  estudante: {
    name: "Estudante",
    price: 80,
    description: "Para estudantes com carteirinha válida",
  },
  profissional: {
    name: "Profissional",
    price: 150,
    description: "Para profissionais da área de saúde e educação",
  },
  vip: {
    name: "VIP",
    price: 250,
    description: "Inclui certificado premium e kit exclusivo",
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
  },
  {
    id: 2,
    name: "Dr. Ricardo Oliveira",
    role: "Psiquiatra Infantil",
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face",
  },
  {
    id: 3,
    name: "Profa. Ana Carolina Lima",
    role: "Psicopedagoga",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=face",
  },
  {
    id: 4,
    name: "Dr. Paulo Mendes",
    role: "Neurologista",
    image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop&crop=face",
  },
  {
    id: 5,
    name: "Dra. Fernanda Costa",
    role: "Terapeuta Ocupacional",
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=400&fit=crop&crop=face",
  },
  {
    id: 6,
    name: "Dr. Lucas Ferreira",
    role: "Fonoaudiólogo",
    image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop&crop=face",
  },
];

export const STATS = [
  { value: "300+", label: "Participantes" },
  { value: "15+", label: "Cidades" },
  { value: "20+", label: "Palestrantes" },
  { value: "98%", label: "Satisfação" },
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