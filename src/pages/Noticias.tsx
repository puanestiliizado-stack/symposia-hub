import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { LeadModal } from "@/components/modals/LeadModal";
import { InscricaoModal } from "@/components/modals/InscricaoModal";
import { useState } from "react";
import { Calendar, ArrowRight, Clock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TICKET_TYPES } from "@/lib/constants";
import { useLotInfo } from "@/hooks/useLotInfo";

const NEWS_ARTICLES = [
  {
    id: 6,
    title: "I Simpósio Piauiense de TEA e TDAH reunirá profissionais da área para ampla discussão desses transtornos",
    excerpt: "Em alusão ao Abril Azul, mês de conscientização do Autismo, o evento busca promover informação de qualidade e discussão aprofundada sobre TEA e TDAH.",
    content: "O mês de abril é reconhecido mundialmente como o mês de conscientização do Autismo, conhecido como 'Abril Azul'. Diante do aumento expressivo nos diagnósticos dos transtornos do neurodesenvolvimento TEA (Transtorno do Espectro Autista) e TDAH (Transtorno do Déficit de Atenção e Hiperatividade), aconteceu o I Simpósio Piauiense de TEA e TDAH: Abordagens Multidisciplinares no Diagnóstico e Tratamento.\n\nCom inscrições abertas, o evento buscou atender à alta demanda parental e profissional existente, promovendo um espaço atualizado para a troca de informações e o aprimoramento de conhecimentos sobre esses transtornos. O objetivo do simpósio foi proporcionar informação de qualidade, esclarecimento de dúvidas e discussão aprofundada sobre o TEA e o TDAH por meio de palestras e debates ministrados por uma equipe de especialistas multiprofissionais.\n\nO público-alvo foram profissionais da saúde, entre eles psiquiatras, terapeutas ocupacionais, psicólogos, fonoaudiólogos, neuropsicopedagogos, educadores e gestores escolares, advogados e juristas especialistas em direitos dos autistas e TDAHs, familiares de pessoas com TEA e TDAH, estudantes e pesquisadores da área.",
    date: "2025-03-20",
    author: "Portal Sanjoanense",
    image: "https://www.portalsanjoanense.com.br/images/noticias/37890/73cef506cd9689dbb4813309faeeecce.webp",
    category: "Imprensa",
    externalLink: "https://www.portalsanjoanense.com.br/noticia/37890/i-simposio-piauiense-de-tea-e-tdah-reunira-profissionais-da-area-para-ampla-discussao-desses-transtornos",
  },
  {
    id: 7,
    title: "I Simpósio Piauiense de TEA e TDAH reunirá profissionais da área para discussão",
    excerpt: "O objetivo do simpósio é proporcionar informação de qualidade, esclarecimento de dúvidas e discussão aprofundada sobre o TEA e o TDAH por meio de palestras e debates.",
    content: "O mês de abril é reconhecido mundialmente como o mês de conscientização do Autismo, conhecido como 'Abril Azul'. Em alusão a esse tema sensível e diante do aumento expressivo nos diagnósticos dos transtornos do neurodesenvolvimento TEA e TDAH, acontecerá o I Simpósio Piauiense de TEA e TDAH: Abordagens Multidisciplinares no Diagnóstico e Tratamento, no auditório da Escola Superior de Advocacia do Piauí (ESA-PI), em Teresina.\n\nCom inscrições abertas, o evento busca atender à alta demanda parental e profissional existente, promovendo um espaço atualizado para a troca de informações e o aprimoramento de conhecimentos sobre esses transtornos. O evento visa fomentar a conscientização, capacitação e inclusão, promovendo melhores condições de diagnóstico e tratamento.\n\nO público-alvo são profissionais da saúde, educadores e gestores escolares, advogados e juristas especialistas em direitos dos autistas e TDAHs, familiares de pessoas com TEA e TDAH, estudantes e pesquisadores da área.",
    date: "2025-03-22",
    author: "Portal AZ",
    image: "https://www.portalaz.com.br/media/image_bank/2025/3/thumbs/simposio-tea.jpeg.1200x0_q95_crop.jpg",
    category: "Imprensa",
    externalLink: "https://www.portalaz.com.br/noticia/saude/79006/i-simposio-piauiense-de-tea-e-tdah-reunira-profissionais-da-area-para-discussao/",
  },
  {
    id: 8,
    title: "Inscrições abertas para o I Simpósio Piauiense de TEA e TDAH",
    excerpt: "Evento acontecerá no dia 05 de abril no auditório da ESA-PI, em Teresina, com palestras de especialistas multiprofissionais sobre diagnóstico e tratamento.",
    content: "O mês de abril é reconhecido mundialmente como o mês de conscientização do Autismo, conhecido como 'Abril Azul'. Em alusão a esse tema e diante do aumento expressivo nos diagnósticos de TEA e TDAH, acontecerá o I Simpósio Piauiense de TEA e TDAH: Abordagens Multidisciplinares no Diagnóstico e Tratamento, no auditório da Escola Superior de Advocacia do Piauí (ESA-PI), em Teresina.\n\nO evento busca atender à alta demanda parental e profissional existente, promovendo um espaço atualizado para a troca de informações e o aprimoramento de conhecimentos sobre esses transtornos. O evento visa fomentar a conscientização, capacitação e inclusão.\n\nO evento acontecerá de 07h30 às 18 horas, com certificado de 8h para os participantes. A realização é da empresa Lado B Criativo, com apoio da OAB-ESA-PI e parcerias com a Comissão dos Direitos da Pessoa com Autismo-OAB-PI.",
    date: "2025-03-21",
    author: "Longah",
    image: "https://longah.com/images/noticias/24131/0762a326ee744c451439974729f7bddb.webp",
    category: "Imprensa",
    externalLink: "https://longah.com/noticia/24131/inscricoes-abertas-para-o-i-simposio-piauiense-de-tea-e-tdah",
  },
];

const Noticias = () => {
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [inscricaoModalOpen, setInscricaoModalOpen] = useState(false);
  const { lotInfo } = useLotInfo();
  const [selectedArticle, setSelectedArticle] = useState<typeof NEWS_ARTICLES[0] | null>(null);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        onLeadClick={() => setLeadModalOpen(true)} 
        onInscricaoClick={() => setInscricaoModalOpen(true)} 
      />
      
      <main className="pt-20 sm:pt-24 pb-12 sm:pb-16">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-10 sm:py-16">
          <div className="container-custom px-4 sm:px-6">
            <div className="max-w-3xl mx-auto text-center">
              <span className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 bg-primary/10 text-primary rounded-full text-xs sm:text-sm font-medium mb-3 sm:mb-4">
                Notícias & Artigos
              </span>
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-3 sm:mb-4">
                Tudo sobre o Simpósio TEA & TDAH
              </h1>
              <p className="text-muted-foreground text-sm sm:text-base lg:text-lg">
                Acompanhe as últimas notícias, artigos e novidades sobre nossas edições e o universo do neurodesenvolvimento.
              </p>
            </div>
          </div>
        </section>

        {/* Articles Grid */}
        <section className="py-10 sm:py-16">
          <div className="container-custom px-4 sm:px-6">
            {/* Featured Article */}
            <div className="mb-8 sm:mb-12">
              <article 
                className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-card border border-border shadow-xl cursor-pointer transition-all duration-500 hover:shadow-2xl hover:-translate-y-1"
                onClick={() => setSelectedArticle(NEWS_ARTICLES[0])}
              >
                <div className="grid md:grid-cols-2 gap-0">
                  <div className="relative h-48 sm:h-64 md:h-auto overflow-hidden">
                    <img 
                      src={NEWS_ARTICLES[0].image} 
                      alt={NEWS_ARTICLES[0].title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent md:bg-gradient-to-r" />
                    <span className="absolute top-3 sm:top-4 left-3 sm:left-4 px-2 sm:px-3 py-1 bg-primary text-primary-foreground rounded-full text-xs sm:text-sm font-medium">
                      {NEWS_ARTICLES[0].category}
                    </span>
                  </div>
                  <div className="p-5 sm:p-8 flex flex-col justify-center">
                    <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3 sm:w-4 h-3 sm:h-4" />
                        {formatDate(NEWS_ARTICLES[0].date)}
                      </span>
                      <span className="hidden sm:flex items-center gap-1.5">
                        <User className="w-4 h-4" />
                        {NEWS_ARTICLES[0].author}
                      </span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-3 sm:mb-4 group-hover:text-primary transition-colors line-clamp-2">
                      {NEWS_ARTICLES[0].title}
                    </h2>
                    <p className="text-muted-foreground text-sm sm:text-base mb-4 sm:mb-6 line-clamp-2 sm:line-clamp-3">
                      {NEWS_ARTICLES[0].excerpt}
                    </p>
                    <div className="flex items-center text-primary text-sm font-medium group-hover:gap-3 transition-all">
                      Ler mais <ArrowRight className="w-4 h-4 ml-2" />
                    </div>
                  </div>
                </div>
              </article>
            </div>

            {/* Other Articles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {NEWS_ARTICLES.slice(1).map((article) => (
                <article 
                  key={article.id}
                  className="group bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden shadow-lg cursor-pointer transition-all duration-500 hover:shadow-xl hover:-translate-y-1"
                  onClick={() => setSelectedArticle(article)}
                >
                  <div className="relative h-40 sm:h-48 overflow-hidden">
                    <img 
                      src={article.image} 
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <span className="absolute top-3 sm:top-4 left-3 sm:left-4 px-2 sm:px-3 py-1 bg-primary text-primary-foreground rounded-full text-[10px] sm:text-xs font-medium">
                      {article.category}
                    </span>
                  </div>
                  <div className="p-4 sm:p-6">
                    <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-xs text-muted-foreground mb-2 sm:mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(article.date)}
                      </span>
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-muted-foreground text-xs sm:text-sm line-clamp-2 mb-3 sm:mb-4">
                      {article.excerpt}
                    </p>
                    <div className="flex items-center text-primary text-xs sm:text-sm font-medium group-hover:gap-2 transition-all">
                      Ler mais <ArrowRight className="w-3 h-3 ml-1" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-10 sm:py-16 bg-primary/5">
          <div className="container-custom px-4 sm:px-6">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-3 sm:mb-4">
                Não perca a próxima edição!
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base mb-4 sm:mb-6">
                Inscreva-se agora e garanta sua vaga no II Simpósio TEA & TDAH
              </p>
              <Button 
                size="lg" 
                onClick={() => setInscricaoModalOpen(true)}
                className="rounded-xl px-6 sm:px-8 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 text-sm sm:text-base"
              >
                Garantir minha vaga
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Article Modal */}
      {selectedArticle && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setSelectedArticle(null)}
        >
          <article 
            className="relative w-full max-w-3xl max-h-[90vh] sm:max-h-[85vh] overflow-y-auto bg-card rounded-2xl sm:rounded-3xl shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 sm:h-64 md:h-80 overflow-hidden">
              <img 
                src={selectedArticle.image} 
                alt={selectedArticle.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
              <button
                onClick={() => setSelectedArticle(null)}
                className="absolute top-3 sm:top-4 right-3 sm:right-4 w-8 sm:w-10 h-8 sm:h-10 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center text-foreground hover:bg-background transition-colors text-sm sm:text-base"
              >
                ✕
              </button>
              <span className="absolute bottom-3 sm:bottom-4 left-4 sm:left-6 px-2 sm:px-3 py-1 bg-primary text-primary-foreground rounded-full text-xs sm:text-sm font-medium">
                {selectedArticle.category}
              </span>
            </div>
            <div className="p-4 sm:p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3 sm:w-4 h-3 sm:h-4" />
                  {formatDate(selectedArticle.date)}
                </span>
                <span className="flex items-center gap-1.5">
                  <User className="w-3 sm:w-4 h-3 sm:h-4" />
                  {selectedArticle.author}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3 sm:w-4 h-3 sm:h-4" />
                  3 min de leitura
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-4 sm:mb-6">
                {selectedArticle.title}
              </h2>
              <div className="prose prose-sm sm:prose-lg max-w-none text-muted-foreground">
                <p className="text-base sm:text-lg leading-relaxed mb-4">
                  {selectedArticle.excerpt}
                </p>
                <p className="leading-relaxed text-sm sm:text-base">
                  {selectedArticle.content}
                </p>
                <p className="leading-relaxed mt-4 text-sm sm:text-base">
                  Continue acompanhando nossas redes sociais e fique por dentro de todas as novidades sobre o II Simpósio TEA & TDAH. 
                  A próxima edição promete ser ainda mais especial, com palestrantes renomados e conteúdo exclusivo para todos os perfis de participantes.
                </p>
              </div>
              <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-border">
                <Button 
                  onClick={() => {
                    setSelectedArticle(null);
                    setInscricaoModalOpen(true);
                  }}
                  className="w-full rounded-xl text-sm sm:text-base"
                >
                  Garantir minha vaga no II Simpósio
                </Button>
              </div>
            </div>
          </article>
        </div>
      )}

      <LeadModal open={leadModalOpen} onOpenChange={setLeadModalOpen} />
      <InscricaoModal 
        open={inscricaoModalOpen} 
        onOpenChange={setInscricaoModalOpen}
        preSelectedTicket="estudante"
        lotInfo={lotInfo}
      />
    </div>
  );
};

export default Noticias;
