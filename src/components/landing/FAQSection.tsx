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
    question: "Para quem é o simpósio?",
    answer:
      "O simpósio é voltado para pais, mães, responsáveis, profissionais, estudantes e pessoas interessadas em ampliar seus conhecimentos sobre TEA e TDAH.",
  },
  {
    question: "Como faço minha inscrição?",
    answer:
      "Basta clicar em um dos botões de inscrição da página e seguir para o link oficial de compra do ingresso.",
  },
  {
    question: "Quais são as formas de pagamento?",
    answer:
      "As formas de pagamento disponíveis aparecem no momento da compra do ingresso, no ambiente oficial de inscrição.",
  },
  {
    question: "O desconto de 15% no Pix vale para todos?",
    answer:
      "Não. O desconto de 15% no Pix é válido somente para o público geral. Para estudante, permanece o valor específico já definido para essa categoria.",
  },
  {
    question: "Posso falar com o suporte se tiver dúvidas no pagamento?",
    answer:
      "Sim. Se tiver qualquer dúvida sobre inscrição, pagamento ou acesso, entre em contato com o suporte pelo WhatsApp: +55 86 99907-7363.",
  },
  {
    question: "Posso pedir estorno da minha inscrição?",
    answer:
      "Sim. Solicitações de estorno podem ser feitas em até 7 dias corridos após a compra.",
  },
  {
    question: "Depois de 7 dias, ainda posso pedir estorno?",
    answer:
      "Após 7 dias corridos da compra, não será possível realizar estorno por arrependimento.",
  },
  {
    question: "Como solicito meu estorno?",
    answer:
      "Para solicitar estorno dentro do prazo, entre em contato com o suporte e informe seus dados de inscrição e pagamento para análise.",
  },
  {
    question: "O que acontece se eu tiver problema no pagamento ou cobrança duplicada?",
    answer:
      "Em caso de erro no pagamento, cobrança duplicada ou qualquer inconsistência, fale imediatamente com o suporte para verificação e correção.",
  },
  {
    question: "Onde posso tirar outras dúvidas?",
    answer:
      "Você pode entrar em contato com nossa equipe de suporte pelo WhatsApp: +55 86 99907-7363.",
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />

      <div className="container-custom relative max-w-3xl">
        <div className="text-center mb-10 sm:mb-14">
          <span className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up">
            FAQ
          </span>
          <h2
            className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Dúvidas frequentes
          </h2>
          <p
            className="text-muted-foreground text-base sm:text-lg leading-relaxed animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            Reunimos aqui as principais informações sobre inscrição, pagamento, suporte e política de estorno.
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
