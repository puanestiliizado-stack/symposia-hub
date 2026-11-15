import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { PRELAUNCH_CONFIG } from "@/config/prelaunch";

const PAGES: Record<string, { title: string; sections: [string, string][] }> = {
  privacidade: {
    title: "Privacidade e Proteção de Dados",
    sections: [
      ["Quais dados coletamos", "Na pré-inscrição: primeiro nome, e-mail, WhatsApp, cidade/UF, canal preferido, registro do seu consentimento (data e versão do texto) e a origem da campanha. Nas sugestões: a categoria, o texto e, se você quiser, seu nome."],
      ["Para que usamos", "Para avisar sobre a abertura das inscrições e a venda de ingressos do III Simpósio e para registrar o benefício de 15% dos 100 primeiros pré-inscritos. As sugestões ajudam a organização a planejar a programação."],
      ["Quem acessa", "Somente a equipe da organização, em área administrativa protegida por login. Os dados não são exibidos publicamente nem vendidos. Ferramentas de análise do site não recebem seus dados pessoais."],
      ["Seus direitos", "Conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode pedir confirmação, acesso, correção, exclusão dos seus dados e cancelar o recebimento de comunicações a qualquer momento, pelo WhatsApp de suporte."],
      ["Responsável pelos dados", "O responsável pelo tratamento dos dados é J L empreendimento LTDS, CNPJ 52.027.649/0001-08. Para exercer seus direitos ou tirar dúvidas, fale pelo WhatsApp de suporte."],
      ["Prazo de guarda", "Os dados da pré-inscrição e das sugestões são guardados por até 12 meses após a realização do evento, ou até você pedir a exclusão, o que ocorrer primeiro."],
    ],
  },
  cancelamento: {
    title: "Cancelamento e Reembolso",
    sections: [
      ["Pré-inscrição", "A pré-inscrição é gratuita. Ela não é compra, ingresso nem reserva de vaga; serve apenas para receber o aviso de abertura. Você pode pedir o cancelamento dos avisos e a exclusão do cadastro pelo WhatsApp de suporte."],
      ["Ingressos", "As vendas estão abertas. Compras feitas pelo site podem ser canceladas com reembolso integral em até 7 dias após a compra, conforme o Código de Defesa do Consumidor. Para solicitar, fale com o suporte pelo WhatsApp (86) 9 9907-7363."],
    ],
  },
  etica: {
    title: "Ética e Conduta",
    sections: [
      ["Respeito", "O simpósio é um espaço de diálogo entre pessoas com TEA e TDAH, famílias, profissionais, estudantes e instituições. Esperamos respeito às diferenças, linguagem acolhedora e nenhuma forma de discriminação."],
      ["Sugestões", "As sugestões enviadas são privadas e lidas apenas pela organização. Conteúdos ofensivos ou com dados pessoais de terceiros podem ser descartados."],
      ["Contato", "Para relatar qualquer situação, fale com a organização pelo WhatsApp de suporte."],
    ],
  },
};

export default function Politicas() {
  const { slug = "" } = useParams();
  const page = PAGES[slug];
  return (
    <main className="min-h-screen bg-background px-4 py-12 text-foreground sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"><ArrowLeft className="size-4" />Voltar ao site</Link>
        {!page ? <h1 className="mt-8 text-3xl font-semibold">Página não encontrada</h1> : <>
          <h1 className="mt-8 text-3xl font-semibold sm:text-4xl">{page.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{PRELAUNCH_CONFIG.eventName} • Versão preliminar</p>
          {page.sections.map(([t, c]) => <section key={t} className="mt-8"><h2 className="text-lg font-semibold">{t}</h2><p className="mt-2 leading-7 text-muted-foreground">{c}</p></section>)}
          <a href={PRELAUNCH_CONFIG.supportWhatsapp} target="_blank" rel="noopener noreferrer" className="mt-10 inline-block font-medium text-primary hover:underline">Suporte: {PRELAUNCH_CONFIG.supportPhone}</a>
        </>}
      </div>
    </main>
  );
}
