import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MessageCircle } from "lucide-react";

const SUPPORT_WHATSAPP = "https://wa.me/5586999077363?text=Ol%C3%A1,%20preciso%20de%20suporte%20sobre%20o%20simp%C3%B3sio.";

const faqs = [
  {
    question: "Não sou profissional da área. Este simpósio é para mim?",
    answer: "Sim. O simpósio foi pensado para todos que convivem com o TEA e o TDAH — pais, mães, familiares, educadores, estudantes e profissionais. Se o tema faz parte da sua vida, você vai se identificar e sair com mais clareza.",
  },
  {
    question: "Sinto que preciso entender melhor, mas não sei por onde começar. O simpósio ajuda?",
    answer: "Esse é exatamente o ponto de partida que o simpósio oferece. Você vai ouvir especialistas, trocar com outras pessoas na mesma situação e sair com direção prática sobre o que fazer a seguir.",
  },
  {
    question: "O conteúdo é muito técnico ou consigo acompanhar?",
    answer: "O conteúdo foi preparado para ser acessível e útil para todos os públicos — tanto para quem está começando a entender o assunto quanto para profissionais que buscam atualização.",
  },
  {
    question: "O que eu ganho participando presencialmente?",
    answer: "Além do conteúdo, você ganha conexão. Estar presente permite trocar experiências, tirar dúvidas diretamente com palestrantes e criar vínculos com pessoas que compartilham os mesmos desafios e propósitos.",
  },
  {
    question: "Ainda dá tempo de me inscrever?",
    answer: "Sim, enquanto houver vagas disponíveis. Mas as inscrições estão na reta final e a procura tem sido alta — garantir agora é a decisão mais segura.",
  },
  {
    question: "Como faço minha inscrição?",
    answer: "Basta clicar em um dos botões de inscrição na página e seguir o passo a passo. O processo é rápido e seguro.",
  },
  {
    question: "Quais são as formas de pagamento?",
    answer: "As formas de pagamento disponíveis aparecem no momento da inscrição, incluindo opções acessíveis para facilitar sua participação.",
  },
  {
    question: "Existe desconto para grupos?",
    answer: "Sim. Condições especiais estão disponíveis para inscrições em grupo. Entre em contato com o suporte pelo WhatsApp para mais informações.",
  },
  {
    question: "Posso falar com o suporte se tiver dúvidas?",
    answer: "Sim. Se tiver qualquer dúvida sobre inscrição, pagamento ou acesso, entre em contato pelo WhatsApp: +55 86 99907-7363.",
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />

      <div className="container-custom relative max-w-3xl">
        <div className="text-center mb-10 sm:mb-14">
          <span className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up">
            Dúvidas
          </span>
          <h2
            className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Talvez você esteja se perguntando...
          </h2>
          <p
            className="text-muted-foreground text-base sm:text-lg leading-relaxed animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            Veja se alguma dessas dúvidas é sua — e tome sua decisão com mais confiança.
          </p>
        </div>

        <Accordion
          type="single"
          collapsible
          className="space-y-3 animate-fade-up"
          style={{ animationDelay: "0.3s" }}
        >
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`faq-${index}`}
              className="border border-border/50 rounded-xl px-5 bg-card/50 backdrop-blur-sm data-[state=open]:shadow-md transition-shadow"
            >
              <AccordionTrigger className="text-left text-sm sm:text-base font-semibold text-foreground hover:no-underline py-4">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-sm sm:text-base leading-relaxed pb-4">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {/* Support CTA */}
        <div
          className="mt-10 text-center animate-fade-up"
          style={{ animationDelay: "0.4s" }}
        >
          <p className="text-muted-foreground text-sm mb-4">
            Não encontrou sua dúvida? Fale diretamente com nosso suporte.
          </p>
          <a
            href={SUPPORT_WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors text-sm shadow-lg"
          >
            <MessageCircle className="w-5 h-5" />
            Quero falar com o suporte
          </a>
        </div>
      </div>
    </section>
  );
}
