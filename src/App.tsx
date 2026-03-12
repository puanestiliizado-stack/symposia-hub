import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Checkout from "./pages/Checkout";
import Obrigado from "./pages/Obrigado";
import ObrigadoPagamento from "./pages/ObrigadoPagamento";
import PagamentoAprovado from "./pages/PagamentoAprovado";
import PagamentoRecusado from "./pages/PagamentoRecusado";
import Noticias from "./pages/Noticias";
import AuthLogin from "./pages/auth/Login";
import AuthCadastro from "./pages/auth/Cadastro";
import EsqueciSenha from "./pages/auth/EsqueciSenha";
import RedefinirSenha from "./pages/auth/RedefinirSenha";
import MinhaArea from "./pages/MinhaArea";
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import Inscritos from "./pages/admin/Inscritos";
import Leads from "./pages/admin/Leads";
import Pagamentos from "./pages/admin/Pagamentos";
import Cupons from "./pages/admin/Cupons";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/noticias" element={<Noticias />} />
          <Route path="/checkout/:inscritoId" element={<Checkout />} />
          <Route path="/obrigado/:inscritoId" element={<Obrigado />} />
          <Route path="/pagamento/obrigado" element={<ObrigadoPagamento />} />
          <Route path="/pagamento/aprovado" element={<PagamentoAprovado />} />
          <Route path="/pagamento/recusado" element={<PagamentoRecusado />} />
          <Route path="/login" element={<AuthLogin />} />
          <Route path="/cadastro" element={<AuthCadastro />} />
          <Route path="/esqueci-senha" element={<EsqueciSenha />} />
          <Route path="/redefinir-senha" element={<RedefinirSenha />} />
          <Route path="/minha-area" element={<MinhaArea />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />}>
            <Route path="inscritos" element={<Inscritos />} />
            <Route path="leads" element={<Leads />} />
            <Route path="pagamentos" element={<Pagamentos />} />
            <Route path="cupons" element={<Cupons />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;