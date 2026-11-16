import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Loader2, ArrowLeft, CheckCircle2, Mail } from "lucide-react";

type Step = "email" | "login" | "create" | "sent";

interface Props {
  onAuthenticated: () => void;
}

/** Identificação obrigatória antes da inscrição: reconhece conta, pré-inscrição e II Simpósio. */
export function InscricaoAuthStep({ onAuthenticated }: Props) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [history, setHistory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sentMsg, setSentMsg] = useState("");
  const { toast } = useToast();
  const err = (description: string) => toast({ title: "Atenção", description, variant: "destructive" });

  const checkEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return err("Digite um e-mail válido.");
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/check-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
        body: JSON.stringify({ email: clean }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error);
      setEmail(clean);
      setHistory(!!data.hasHistory);
      setStep(data.hasAccount ? "login" : "create");
    } catch {
      err("Não foi possível verificar o e-mail. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      onAuthenticated();
    } catch (e: any) {
      err(e?.message === "Invalid login credentials" ? "Senha incorreta. Tente de novo ou crie uma nova senha." :
        e?.message === "Email not confirmed" ? "Confirme seu e-mail pelo link que enviamos antes de entrar." : "Não foi possível entrar.");
    } finally {
      setLoading(false);
    }
  };

  const createAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return err("A senha deve ter pelo menos 6 caracteres.");
    if (password !== confirm) return err("As senhas não coincidem.");
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email, password, options: { emailRedirectTo: window.location.origin + "/#inscricao" },
      });
      if (error) throw error;
      if (data.session) return onAuthenticated();
      setSentMsg("Enviamos um link de confirmação para seu e-mail. Confirme e volte aqui para continuar a inscrição.");
      setStep("sent");
    } catch (e: any) {
      err(e?.message?.includes("already") ? "Este e-mail já tem conta. Entre com sua senha." : "Não foi possível criar sua conta.");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/redefinir-senha" });
      if (error) throw error;
      setSentMsg("Enviamos um link para você criar uma nova senha. Depois, volte aqui e entre.");
      setStep("sent");
    } catch {
      err("Não foi possível enviar o link. Tente em instantes.");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/#inscricao" });
    if (r.error) err("Não foi possível entrar com Google.");
  };

  const back = () => { setStep("email"); setPassword(""); setConfirm(""); };

  return (
    <div className="space-y-4 px-6 pb-6">
      {step === "email" && (
        <>
          <p className="text-sm text-muted-foreground">Para evitar inscrições duplicadas e você acessar seu ingresso depois, entre ou crie sua conta.</p>
          <form onSubmit={checkEmail} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="auth-email">Seu e-mail</Label>
              <Input id="auth-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" required />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>{loading ? <Loader2 className="size-4 animate-spin" /> : "Continuar"}</Button>
          </form>
          <Button type="button" variant="outline" className="w-full" onClick={google}>Entrar com Google</Button>
        </>
      )}

      {(step === "login" || step === "create") && (
        <button type="button" onClick={back} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> {email}
        </button>
      )}

      {step === "login" && (
        <form onSubmit={login} className="space-y-3">
          <div className="flex gap-2 rounded-lg bg-secondary/40 p-3 text-sm"><CheckCircle2 className="size-4 shrink-0 text-primary" />Que bom ter você de volta! Você já tem conta com este e-mail.</div>
          <div className="space-y-1.5">
            <Label htmlFor="auth-pass">Senha</Label>
            <Input id="auth-pass" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? <Loader2 className="size-4 animate-spin" /> : "Entrar e continuar"}</Button>
          <Button type="button" variant="link" className="w-full" onClick={resetPassword} disabled={loading}>Esqueci minha senha / criar nova senha</Button>
        </form>
      )}

      {step === "create" && (
        <form onSubmit={createAccount} className="space-y-3">
          <div className="flex gap-2 rounded-lg bg-secondary/40 p-3 text-sm">
            <CheckCircle2 className="size-4 shrink-0 text-primary" />
            {history ? "Reconhecemos seu e-mail da pré-inscrição ou do II Simpósio! Crie uma senha para continuar." : "Crie uma senha para sua conta do simpósio."}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-pass">Crie uma senha</Label>
            <Input id="new-pass" type="password" autoComplete="new-password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-pass2">Confirme a senha</Label>
            <Input id="new-pass2" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? <Loader2 className="size-4 animate-spin" /> : "Criar conta e continuar"}</Button>
        </form>
      )}

      {step === "sent" && (
        <div className="space-y-3 text-center">
          <Mail className="mx-auto size-8 text-primary" />
          <p className="text-sm">{sentMsg}</p>
          <Button variant="outline" className="w-full" onClick={back}>Voltar</Button>
        </div>
      )}
    </div>
  );
}
