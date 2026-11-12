import { useEffect, useState } from "react";
import {
  ArrowRight, BookOpen, Building2, Check, HeartHandshake, Instagram,
  Lightbulb, Menu, MessageCircle, Network, Users, X,
} from "lucide-react";
import heroLogo from "@/assets/hero-logo.jpeg";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { InterestForm, SuggestionForm } from "@/components/landing/PrelaunchForms";
import { EventCountdown } from "@/components/landing/EventCountdown";
import { OptionalEventAudio } from "@/components/landing/OptionalEventAudio";
import { PRELAUNCH_CONFIG, PRELAUNCH_THEMES } from "@/config/prelaunch";
import { trackPrelaunchEvent } from "@/lib/prelaunchAnalytics";

const audience = [
  "Pessoas com TEA e TDAH", "Familiares e cuidadores", "Profissionais de saúde e assistência social",
  "Educadores e profissionais da educação especial", "Estudantes e pesquisadores", "Gestores e instituições",
];

const faqs = [
  ["As inscrições estão abertas?", "Ainda não. Faça sua pré-inscrição para receber o aviso de abertura."],
  ["Quando e onde será o evento?", "O III Simpósio Piauiense de TEA e TDAH será realizado em 20 de junho de 2027, em Teresina–PI. Horário e local completo serão divulgados pela organização."],
  ["O cadastro garante minha vaga?", "Não. A participação dependerá da inscrição oficial quando as vendas forem abertas."],
  ["Quem pode participar?", "Pessoas com TEA e TDAH, familiares, cuidadores, profissionais, estudantes e demais interessados no tema."],
  ["Os palestrantes já foram anunciados?", "A programação completa e os palestrantes serão divulgados ao longo da campanha."],
  ["Posso sugerir um tema?", "Sim. Use a caixa de sugestões para contribuir com o planejamento."],
  ["Haverá certificado, descontos e recursos de acessibilidade?", "As condições de participação e os recursos disponíveis serão informados antes da abertura das inscrições."],
];

function BrandMark() {
  return (
    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-card" aria-hidden="true">
      <img src={heroLogo} alt="" className="absolute left-1/2 top-0 h-24 w-24 max-w-none -translate-x-1/2 object-cover object-top" />
    </div>
  );
}

function SectionHeading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return <div className="max-w-3xl"><p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary">{eyebrow}</p><h2 className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">{title}</h2>{copy && <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">{copy}</p>}</div>;
}

export function PrelaunchLanding() {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollToWaitlist = () => {
    trackPrelaunchEvent("prelaunch_primary_cta_click");
    document.querySelector("#pre-inscricao")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const closeMenu = () => setMenuOpen(false);
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 100);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
        <div className="container-custom flex h-16 items-center justify-between px-4 sm:px-6">
          <a href="#inicio" className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="III Simpósio Piauiense de TEA e TDAH — início"><BrandMark /><span className="hidden text-sm font-semibold leading-tight sm:block">III Simpósio Piauiense<br />de TEA e TDAH</span></a>
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Navegação principal">
             <a href="#sobre" className="text-sm font-medium hover:text-primary">O Simpósio</a><a href="#publico" className="text-sm font-medium hover:text-primary">Para quem é</a><a href="#sugestoes" className="text-sm font-medium hover:text-primary">Sugira um tema</a><a href="#faq" className="text-sm font-medium hover:text-primary">FAQ</a>
             <Button type="button" size="sm" onClick={scrollToWaitlist}>PRÉ-INSCRIÇÃO</Button>
          </nav>
          <Button type="button" variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}>{menuOpen ? <X /> : <Menu />}</Button>
        </div>
         {menuOpen && <nav id="mobile-menu" className="border-t bg-background px-4 py-4 lg:hidden" aria-label="Navegação móvel"><div className="container-custom flex flex-col gap-1"><a href="#sobre" onClick={closeMenu} className="rounded-md px-3 py-3 font-medium hover:bg-muted">O Simpósio</a><a href="#publico" onClick={closeMenu} className="rounded-md px-3 py-3 font-medium hover:bg-muted">Para quem é</a><a href="#sugestoes" onClick={closeMenu} className="rounded-md px-3 py-3 font-medium hover:bg-muted">Sugira um tema</a><a href="#faq" onClick={closeMenu} className="rounded-md px-3 py-3 font-medium hover:bg-muted">FAQ</a><Button type="button" className="mt-3" onClick={() => { closeMenu(); scrollToWaitlist(); }}>PRÉ-INSCRIÇÃO</Button></div></nav>}
      </header>

      <main id="inicio">
         <section className="bg-muted" aria-label="Capa do III Simpósio Piauiense de TEA e TDAH">
           <div className="mx-auto flex aspect-video w-full max-w-[1920px] items-center justify-center overflow-hidden bg-muted">
             <img src={PRELAUNCH_CONFIG.heroCoverSrc} alt="Capa oficial do III Simpósio Piauiense de TEA &amp; TDAH: logo do cérebro colorido, lema Conhecimento, inclusão e participação social, participantes da edição anterior e marcas Lado B e XBrasil" width={1600} height={900} className="size-full object-contain" fetchPriority="high" />
           </div>
        </section>

        <section className="border-b bg-card px-4 py-12 sm:px-6 sm:py-16">
           <div className="container-custom grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
             <div><h1 className="max-w-4xl text-4xl font-semibold leading-[1.08] sm:text-6xl">III Simpósio Piauiense de TEA &amp; TDAH</h1><p className="mt-5 text-lg font-semibold text-primary sm:text-2xl">{PRELAUNCH_CONFIG.date} • {PRELAUNCH_CONFIG.location}</p></div>
             <Button type="button" size="lg" onClick={scrollToWaitlist}>QUERO FAZER MINHA PRÉ-INSCRIÇÃO <ArrowRight /></Button>
          </div>
        </section>

        <section className="border-b px-4 py-9 sm:px-6"><div className="container-custom flex min-h-24 items-center"><EventCountdown targetIso={PRELAUNCH_CONFIG.countdownTargetIso} timezone={PRELAUNCH_CONFIG.timezone} /></div></section>

         <section id="pre-inscricao" className="scroll-mt-20 bg-muted px-4 py-16 sm:px-6 sm:py-24">
           <div className="container-custom grid gap-10 lg:grid-cols-[1fr_520px] lg:items-start"><div className="max-w-xl pt-4"><p className="text-xs font-bold uppercase tracking-widest text-primary">Pré-inscrição</p><h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-5xl">Receba o aviso de abertura das inscrições.</h2><p className="mt-5 text-lg leading-8 text-muted-foreground">Faça sua pré-inscrição para receber o aviso quando as inscrições forem abertas.</p><div className="mt-8 space-y-3 text-sm"><p className="flex gap-3"><Check className="mt-0.5 size-5 text-success" /> Aviso pelo canal que você escolher</p><p className="flex gap-3"><Check className="mt-0.5 size-5 text-success" /> Consentimento claro e cancelável</p><p className="flex gap-3"><Check className="mt-0.5 size-5 text-success" /> Pré-inscrição não é ingresso confirmado</p></div></div><div className="rounded-md border bg-card p-5 shadow-lg sm:p-8"><InterestForm /></div></div>
        </section>

         <section id="sobre" className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24"><div className="container-custom"><SectionHeading eyebrow="O Simpósio" title="Um encontro para aprender, compartilhar e ampliar possibilidades." copy="O III Simpósio Piauiense de TEA e TDAH aproxima conhecimento e experiências da vida real em um espaço de diálogo entre pessoas neurodivergentes, famílias, profissionais, estudantes e instituições comprometidas com a inclusão." /><div className="mt-12 grid gap-6 md:grid-cols-3">{[[BookOpen,"Conhecimento","Debates e conteúdos sobre TEA e TDAH."],[Network,"Conexões","Troca de experiências entre diferentes pessoas e áreas."],[HeartHandshake,"Compromisso social","Valorização da inclusão e das redes de apoio."]].map(([Icon,title,copy]) => <article key={String(title)} className="border-t-2 border-primary/25 pt-6"><Icon className="size-7 text-primary" /><h3 className="mt-5 text-xl font-semibold">{String(title)}</h3><p className="mt-2 leading-7 text-muted-foreground">{String(copy)}</p></article>)}</div></div></section>

        <section id="publico" className="scroll-mt-20 bg-primary px-4 py-16 text-primary-foreground sm:px-6 sm:py-24"><div className="container-custom grid gap-12 lg:grid-cols-2"><SectionHeading eyebrow="Para quem é" title="Diferentes perspectivas, um compromisso em comum." copy="Ampliar o conhecimento, o diálogo e a participação." /><div className="grid gap-3 sm:grid-cols-2">{audience.map(item => <div key={item} className="flex gap-3 border-b border-primary-foreground/20 py-4"><Users className="mt-0.5 size-5 shrink-0 text-primary-foreground/70" /><span>{item}</span></div>)}</div></div></section>

        <section className="px-4 py-16 sm:px-6 sm:py-24"><div className="container-custom grid gap-12 lg:grid-cols-[0.8fr_1.2fr]"><SectionHeading eyebrow="Temas em construção" title="Quais conversas precisam fazer parte desta edição?" copy="Propostas temáticas que ajudam a orientar a construção do encontro." /><div><div className="grid gap-3 sm:grid-cols-2">{PRELAUNCH_THEMES.map(theme => <div key={theme} className="flex gap-3 rounded-md border bg-card p-4"><Lightbulb className="size-5 shrink-0 text-primary" /><span className="text-sm font-medium">{theme}</span></div>)}</div><p className="mt-5 rounded-md bg-muted p-4 text-sm leading-6 text-muted-foreground">Temas em desenvolvimento. A programação completa e os palestrantes serão divulgados ao longo da campanha.</p><Button asChild variant="outline" className="mt-5"><a href="#sugestoes">Contribuir com a programação</a></Button></div></div></section>

        {PRELAUNCH_CONFIG.gallery.length > 0 && <section className="bg-muted px-4 py-16 sm:px-6 sm:py-24"><div className="container-custom"><SectionHeading eyebrow="Edições anteriores" title="Uma história construída com encontros reais." /><div className="mt-10 grid gap-5 md:grid-cols-3">{PRELAUNCH_CONFIG.gallery.map(image => <figure key={image.src}><img src={image.src} alt={image.alt} loading="lazy" className="aspect-[4/3] w-full rounded-md object-cover" /><figcaption className="mt-2 text-sm text-muted-foreground">{image.caption}</figcaption></figure>)}</div></div></section>}

        <section id="sugestoes" className="scroll-mt-20 bg-secondary px-4 py-16 sm:px-6 sm:py-24"><div className="container-custom grid gap-10 lg:grid-cols-[1fr_520px] lg:items-start"><div className="max-w-xl pt-4"><SectionHeading eyebrow="Sua sugestão" title="O que você gostaria de encontrar no III Simpósio?" copy="Conte quais temas, perguntas e experiências merecem espaço nesta edição. Suas sugestões ajudam a organização a compreender os interesses do público." /><p className="mt-6 flex gap-3 text-sm text-secondary-foreground"><HeartHandshake className="size-5 shrink-0" />A sugestão pode ser anônima e será acessível somente à organização.</p></div><div className="rounded-md border bg-card p-5 shadow-lg sm:p-8"><SuggestionForm /></div></div></section>

        <section className="px-4 py-16 sm:px-6 sm:py-24"><div className="container-custom grid gap-8 lg:grid-cols-2"><div className="border-t-2 border-primary/25 pt-7"><HeartHandshake className="size-8 text-primary" /><h2 className="mt-5 text-3xl font-semibold">Conhecimento que também fortalece redes de apoio.</h2><p className="mt-4 leading-7 text-muted-foreground">O compromisso social faz parte da proposta do simpósio. As ações desta edição e as formas de participação serão divulgadas pela organização.</p></div><div id="parceiros" className="scroll-mt-20 border-t-2 border-primary/25 pt-7"><Building2 className="size-8 text-primary" /><h2 className="mt-5 text-3xl font-semibold">Seja parceiro do simpósio</h2><p className="mt-4 leading-7 text-muted-foreground">Conheça as possibilidades de apoio, patrocínio e participação institucional.</p><div className="mt-6 flex flex-wrap items-center gap-3"><Button asChild onClick={() => trackPrelaunchEvent("prelaunch_partnership_click")}><a href={PRELAUNCH_CONFIG.partnershipWhatsapp} target="_blank" rel="noopener noreferrer">Falar no WhatsApp <MessageCircle /></a></Button><span className="text-sm font-medium text-muted-foreground">{PRELAUNCH_CONFIG.partnershipPhone}</span><Button asChild variant="outline"><a href={PRELAUNCH_CONFIG.institutionalWhatsapp} target="_blank" rel="noopener noreferrer">Institucional: {PRELAUNCH_CONFIG.institutionalPhone}</a></Button></div></div></div></section>

         <section id="faq" className="scroll-mt-20 bg-muted px-4 py-16 sm:px-6 sm:py-24"><div className="container-custom grid gap-10 lg:grid-cols-[0.8fr_1.2fr]"><SectionHeading eyebrow="FAQ" title="Perguntas frequentes" /><Accordion type="single" collapsible className="border-t">{faqs.map(([question, answer], index) => <AccordionItem key={question} value={`faq-${index}`}><AccordionTrigger className="text-left text-base hover:no-underline">{question}</AccordionTrigger><AccordionContent className="pr-8 leading-6 text-muted-foreground">{answer}</AccordionContent></AccordionItem>)}</Accordion></div></section>
      </main>

      <footer id="contato" className="bg-foreground px-4 py-14 text-background sm:px-6"><div className="container-custom grid gap-10 md:grid-cols-3"><div><div className="flex items-center gap-3"><BrandMark /><strong>III Simpósio Piauiense<br />de TEA e TDAH</strong></div><p className="mt-4 text-sm text-background/70">Conhecimento, inclusão e compromisso social.</p><p className="mt-2 text-sm text-background/70">Realização: Lado B Criativo</p></div><div><h2 className="font-semibold">Contatos</h2><a className="mt-4 flex gap-2 text-sm text-background/75 hover:text-background" href={PRELAUNCH_CONFIG.supportWhatsapp} target="_blank" rel="noreferrer" onClick={() => trackPrelaunchEvent("prelaunch_support_click")}><MessageCircle className="size-4" />Suporte: {PRELAUNCH_CONFIG.supportPhone}</a><a className="mt-3 flex gap-2 text-sm text-background/75 hover:text-background" href={PRELAUNCH_CONFIG.institutionalWhatsapp} target="_blank" rel="noreferrer"><Building2 className="size-4" />Institucional: {PRELAUNCH_CONFIG.institutionalPhone}</a></div><div><h2 className="font-semibold">Acompanhe</h2><a className="mt-4 flex gap-2 text-sm text-background/75 hover:text-background" href={PRELAUNCH_CONFIG.instagram} target="_blank" rel="noreferrer"><Instagram className="size-4" />Instagram do simpósio</a><nav id="privacidade" aria-label="Políticas" className="mt-5 flex flex-col gap-2 text-sm"><a className="text-background/75 hover:text-background" href="/politicas/privacidade">Privacidade e Proteção de Dados</a><a className="text-background/75 hover:text-background" href="/politicas/cancelamento">Cancelamento e Reembolso</a><a className="text-background/75 hover:text-background" href="/politicas/etica">Ética e Conduta</a></nav></div></div><p className="mt-10 border-t border-background/10 pt-5 text-center text-[10px] uppercase tracking-widest text-background/45 sm:text-xs">Tecnologia by REVORA IA</p></footer>
      <OptionalEventAudio />
    </div>
  );
}