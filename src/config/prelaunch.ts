export const PRELAUNCH_CONFIG = {
  registrationsOpen: false,
  status: "Inscrições em breve",
  eventName: "III Simpósio Piauiense de TEA e TDAH",
  edition: "3ª edição",
  date: "20 de junho de 2027",
  location: "Teresina – PI",
  heroCoverSrc: "/__l5e/assets-v1/e68a7992-a985-406c-bc29-b265a5664647/capa-oficial-iii-simposio.jpg",
  heroVideoSrc: "",
  heroVideoPoster: "",
  gallery: [] as Array<{ src: string; alt: string; caption: string }>,
  countdownTargetIso: "2027-06-20T00:00:00-03:00" as string | null,
  timezone: "America/Fortaleza",
  supportPhone: "(86) 9 9907-7363",
  supportWhatsapp: "https://wa.me/5586999077363",
  institutionalPhone: "(86) 9 8193-7107",
  institutionalWhatsapp: "https://wa.me/5586981937107",
  partnershipPhone: "(86) 99504-0587",
  partnershipWhatsapp: "https://wa.me/5586995040587",
  instagram: "https://www.instagram.com/simposio_tea_tdah/",
  privacyHref: "#privacidade",
  consentVersion: "prelancamento-v1-2026-09",
  audio: {
    enabled: false,
    src: "",
    title: "Piano clássico em Lá = 432 Hz",
  },
} as const;

export const PRELAUNCH_THEMES = [
  "Escola inclusiva e aprendizagem",
  "TDAH ao longo da vida",
  "Autonomia e participação social",
  "Comunicação e diferentes formas de expressão",
  "Família, escola e profissionais em diálogo",
  "Acesso a serviços e redes de apoio",
  "Vivências de pessoas com TEA e TDAH",
] as const;

export const SUGGESTION_CATEGORIES = {
  tema_palestra: "Tema de palestra",
  pergunta_debate: "Pergunta para debate",
  oficina_atividade: "Oficina ou atividade prática",
  palestrante_area: "Palestrante ou área profissional",
  acolhimento_acessibilidade: "Acolhimento e acessibilidade",
  acao_social: "Ação social",
  outra_ideia: "Outra ideia",
} as const;

export const SUGGESTION_STATUSES = {
  nova: "Nova",
  em_analise: "Em análise",
  considerada: "Considerada",
  arquivada: "Arquivada",
} as const;