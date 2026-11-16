import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Index from "./pages/Index";

// Lazy-load all secondary routes for faster initial page load
const Checkout = lazy(() => import("./pages/Checkout"));
const Obrigado = lazy(() => import("./pages/Obrigado"));
const ObrigadoPagamento = lazy(() => import("./pages/ObrigadoPagamento"));
const PagamentoAprovado = lazy(() => import("./pages/PagamentoAprovado"));
const PagamentoRecusado = lazy(() => import("./pages/PagamentoRecusado"));
const Noticias = lazy(() => import("./pages/Noticias"));
const Politicas = lazy(() => import("./pages/Politicas"));
const AuthLogin = lazy(() => import("./pages/auth/Login"));
const AuthCadastro = lazy(() => import("./pages/auth/Cadastro"));
const EsqueciSenha = lazy(() => import("./pages/auth/EsqueciSenha"));
const RedefinirSenha = lazy(() => import("./pages/auth/RedefinirSenha"));
const MinhaArea = lazy(() => import("./pages/MinhaArea"));
const AdminLogin = lazy(() => import("./pages/admin/Login"));
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const Configuracoes = lazy(() => import("./pages/admin/Configuracoes"));
const CheckinAoVivo = lazy(() => import("./pages/admin/CheckinAoVivo"));
const TesteIngressoR1 = lazy(() => import("./pages/TesteIngressoR1"));
const Recepcao = lazy(() => import("./pages/Recepcao"));
const Anuncios = lazy(() => import("./pages/admin/Anuncios"));
const Vendas = lazy(() => import("./pages/admin/Vendas"));
const AceitarConvite = lazy(() => import("./pages/admin/AceitarConvite"));
const Inscritos = lazy(() => import("./pages/admin/Inscritos"));
const PreInscritos = lazy(() => import("./pages/admin/PreInscritos"));
const EdicaoIII = lazy(() => import("./pages/admin/EdicaoIII"));
const InscritosIII = lazy(() => import("./pages/admin/InscritosIII"));
const RelatoriosEdicao = lazy(() => import("./pages/admin/RelatoriosEdicao"));
const SugestoesIII = lazy(() => import("./pages/admin/SugestoesIII"));
const Leads = lazy(() => import("./pages/admin/Leads"));
const Pagamentos = lazy(() => import("./pages/admin/Pagamentos"));
const Cupons = lazy(() => import("./pages/admin/Cupons"));
const OfertaRelampago = lazy(() => import("./pages/admin/OfertaRelampago"));
const Certificados = lazy(() => import("./pages/admin/Certificados"));
const VerificarCertificado = lazy(() => import("./pages/VerificarCertificado"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/politicas/:slug" element={<Politicas />} />
            <Route path="/noticias" element={<Noticias />} />
            <Route path="/checkout/:inscritoId" element={<Checkout />} />
            <Route path="/verificar/:token" element={<VerificarCertificado />} />
            <Route path="/obrigado/:inscritoId" element={<Obrigado />} />
            <Route path="/pagamento/obrigado" element={<ObrigadoPagamento />} />
            <Route path="/pagamento/aprovado" element={<PagamentoAprovado />} />
            <Route path="/pagamento/recusado" element={<PagamentoRecusado />} />
            <Route path="/login" element={<AuthLogin />} />
            <Route path="/cadastro" element={<AuthCadastro />} />
            <Route path="/esqueci-senha" element={<EsqueciSenha />} />
            <Route path="/redefinir-senha" element={<RedefinirSenha />} />
            <Route path="/minha-area" element={<MinhaArea />} />
            <Route path="/teste-ingresso-r1" element={<TesteIngressoR1 />} />
            <Route path="/recepcao" element={<Recepcao />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/aceitar-convite" element={<AceitarConvite />} />
            <Route path="/admin" element={<AdminDashboard />}>
              <Route path="configuracoes" element={<Configuracoes />} />
              <Route path="anuncios" element={<Anuncios />} />
              <Route path="checkin-ao-vivo" element={<CheckinAoVivo />} />
              <Route path="iii/vendas" element={<Vendas />} />
              <Route path="inscritos" element={<Inscritos />} />
              <Route path="pre-inscritos" element={<Navigate to="/admin/iii/pre-inscritos" replace />} />
              <Route path="iii" element={<EdicaoIII />} />
              <Route path="iii/pre-inscritos" element={<PreInscritos />} />
              <Route path="iii/sugestoes" element={<SugestoesIII />} />
              <Route path="iii/inscritos" element={<InscritosIII />} />
              <Route path="iii/relatorios" element={<RelatoriosEdicao edicao="iii" />} />
              <Route path="ii/relatorios" element={<RelatoriosEdicao edicao="ii" />} />
              <Route path="leads" element={<Leads />} />
              <Route path="pagamentos" element={<Pagamentos />} />
              <Route path="cupons" element={<Cupons />} />
              <Route path="oferta-relampago" element={<OfertaRelampago />} />
              <Route path="certificados" element={<Certificados />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
