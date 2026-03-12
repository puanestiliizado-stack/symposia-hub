import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Loader2, ArrowLeft, ArrowRight, CheckCircle2, UserPlus } from "lucide-react";

type Step = "email" | "login" | "create-password";

export default function AuthLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState<Step>("email");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin + "/minha-area",
      });
      if (result.error) throw result.error;
    } catch (error: any) {
      toast({
        title: "Erro no login com Google",
        description: error.message || "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  const checkEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setChecking(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/check-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
          body: JSON.stringify({ email: email.trim() }),
        }
      );

      const data = await response.json();

      if (data.hasAccount) {
        // User already has an account → show login
        setStep("login");
      } else if (data.hasInscricao) {
        // Has inscription but no account → create password
        setStep("create-password");
      } else {
        // No inscription → redirect to full signup
        navigate("/cadastro");
      }
    } catch {
      toast({ title: "Erro", description: "Não foi possível verificar o e-mail.", variant: "destructive" });
    } finally {
      setChecking(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      // Link existing inscritos by email
      await supabase
        .from("inscritos")
        .update({ user_id: data.user.id } as any)
        .eq("email", email.toLowerCase().trim())
        .is("user_id", null);

      navigate("/minha-area");
    } catch (error: any) {
      toast({
        title: "Erro no login",
        description: error.message === "Invalid login credentials"
          ? "Senha incorreta. Tente novamente."
          : error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({ title: "Erro", description: "As senhas não coincidem.", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Erro", description: "A senha deve ter pelo menos 6 caracteres.", variant: "destructive" });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin + "/login",
        },
      });

      if (error) throw error;

      toast({
        title: "Conta criada!",
        description: "Verifique seu e-mail para confirmar o cadastro e acessar sua área.",
      });
      setStep("email");
      setPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const resetToEmail = () => {
    setStep("email");
    setPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md">
        <Button variant="ghost" onClick={() => navigate("/")} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar ao site
        </Button>
        <Card>
          <CardHeader className="text-center">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-primary-foreground font-bold text-xl">S</span>
            </div>
            <CardTitle className="font-display text-2xl">Minha Área</CardTitle>
            <CardDescription>
              {step === "email" && "Digite seu e-mail para acessar suas inscrições"}
              {step === "login" && "Digite sua senha para entrar"}
              {step === "create-password" && "Identificamos sua inscrição! Crie uma senha para acessar."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Step: Email */}
            {step === "email" && (
              <form onSubmit={checkEmail} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    required
                    autoFocus
                  />
                </div>
                <Button type="submit" className="w-full" disabled={checking}>
                  {checking ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      Continuar
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            )}

            {/* Step: Login (has account) */}
            {step === "login" && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground border border-border">
                  <span className="font-medium text-foreground">{email}</span>
                  <button type="button" onClick={resetToEmail} className="ml-2 text-primary text-xs hover:underline">
                    Alterar
                  </button>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoFocus
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Entrar"}
                </Button>
                <div className="text-center">
                  <Link to="/esqueci-senha" className="text-sm text-muted-foreground hover:text-primary">
                    Esqueci minha senha
                  </Link>
                </div>
              </form>
            )}

            {/* Step: Create password (inscrito without account) */}
            {step === "create-password" && (
              <form onSubmit={handleCreatePassword} className="space-y-4">
                <div className="p-3 bg-green-50 rounded-lg text-sm border border-green-200 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-green-800">Inscrição encontrada!</p>
                    <p className="text-green-700 mt-0.5">
                      Encontramos inscrições vinculadas a <strong>{email}</strong>. 
                      Crie uma senha para acessar sua área e acompanhar seus pagamentos.
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground border border-border">
                  <span className="font-medium text-foreground">{email}</span>
                  <button type="button" onClick={resetToEmail} className="ml-2 text-primary text-xs hover:underline">
                    Alterar
                  </button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new-password">Criar senha</Label>
                  <Input
                    id="new-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    required
                    minLength={6}
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirmar senha</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Criar conta e acessar
                    </>
                  )}
                </Button>
              </form>
            )}

            {step === "email" && (
              <div className="mt-4 text-center text-sm text-muted-foreground">
                Não se inscreveu ainda?{" "}
                <Link to="/cadastro" className="text-primary font-medium hover:underline">
                  Criar conta
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
