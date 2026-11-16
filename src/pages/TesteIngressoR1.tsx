import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const ALLOWED_TEST_EMAILS = ["jotacecil1@gmail.com", "joao.ladob@hotmail.com"] as const;
const normalizeEmail = (email?: string | null) => email?.trim().toLowerCase() ?? "";
const isAllowedSession = (session: Session | null) => {
  const email = normalizeEmail(session?.user.email);
  return !!session?.user.id && !!session.user.email_confirmed_at && ALLOWED_TEST_EMAILS.some(allowed => allowed === email);
};

type Order = { id: string; status: string; email_status: string; approved_at: string | null };

export default function TesteIngressoR1() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [email, setEmail] = useState(""); const [senha, setSenha] = useState("");
  const [msg, setMsg] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const allowed = isAllowedSession(session);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Teste de pagamento — III Simpósio";
    const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex,nofollow"; document.head.appendChild(m);
    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (error) setMsg("Não foi possível verificar seu acesso. Confira sua conexão e tente novamente.");
        setSession(data.session);
      })
      .catch(() => setMsg("Não foi possível verificar seu acesso. Confira sua conexão e tente novamente."))
      .finally(() => setReady(true));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { setOrders([]); setMsg(null); setSession(s); });
    return () => { data.subscription.unsubscribe(); m.remove(); document.title = previousTitle; };
  }, []);

  const load = useCallback(async () => {
    if (!session || !allowed) { setOrders([]); return; }
    try {
      const { data, error } = await supabase.from("test_payment_orders").select("id,status,email_status,approved_at").order("created_at", { ascending: false });
      if (error) throw error;
      setOrders((data as Order[]) ?? []);
    } catch {
      setMsg("Não foi possível atualizar o status. Confira sua conexão; nenhum novo pagamento foi criado.");
    }
  }, [session, allowed]);
  useEffect(() => { void load(); }, [load]);

  const approved = orders.find(o => o.status === "approved");
  const pending = orders.find(o => o.status === "pending" || o.status === "created");
  useEffect(() => {
    if (approved || !allowed) return;
    const t = setInterval(() => { void load(); }, 5000);
    return () => clearInterval(t);
  }, [approved, allowed, load]);

  const pagar = async () => {
    if (!allowed) return;
    setBusy(true); setMsg(null);
    try {
      const { data, error } = await supabase.functions.invoke("test-r1-checkout", { body: {} });
      if (error) {
        let d = "Não foi possível iniciar o pagamento. Tente novamente sem fechar esta página.";
        if (error instanceof FunctionsHttpError) {
          try { const b = await error.context.json(); d = [b.error, b.details].filter(Boolean).join(": ") || d; } catch { /* mantém a mensagem útil */ }
        }
        setMsg(d); await load(); return;
      }
      if (data?.init_point) window.location.href = data.init_point;
      else if (data?.state === "finalizado") await load();
      else setMsg("O Mercado Pago não retornou o link de pagamento. Tente novamente.");
    } catch {
      setMsg("Falha de conexão ao iniciar o pagamento. Verifique sua internet antes de tentar novamente.");
    } finally { setBusy(false); }
  };

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null); setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: normalizeEmail(email), password: senha });
      if (error) setMsg("Não foi possível entrar. Confira e-mail e senha; a conta também precisa ter o e-mail confirmado.");
    } catch {
      setMsg("Falha de conexão ao entrar. Verifique sua internet e tente novamente.");
    } finally { setBusy(false); setSenha(""); }
  };

  const trocarConta = async () => {
    setBusy(true); setMsg(null);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setSession(null); setOrders([]); setSenha("");
    } catch {
      setMsg("Não foi possível trocar de conta. Verifique sua conexão e tente novamente.");
    } finally { setBusy(false); }
  };

  if (!ready) return null;
  let body: JSX.Element;
  if (!session) body = (
    <form onSubmit={login} className="space-y-3">
      <p className="text-sm text-muted-foreground">Página restrita. Entre com uma das contas autorizadas e com e-mail confirmado.</p>
      <Input type="email" required autoComplete="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} />
      <Input type="password" required autoComplete="current-password" placeholder="Senha" value={senha} onChange={e => setSenha(e.target.value)} />
      {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
      <Button type="submit" className="w-full" disabled={busy}>{busy ? "Entrando…" : "Entrar"}</Button>
    </form>
  );
  else if (!allowed) body = (
    <div className="space-y-4 text-center">
      <div className="space-y-2">
        <p className="text-lg font-semibold">Conta não autorizada para este teste</p>
        <p className="text-sm text-muted-foreground">Este pagamento de teste está disponível somente para as duas contas autorizadas pelo organizador.</p>
        <p className="text-sm">Conta conectada: <strong className="break-all">{session.user.email ?? "e-mail não informado"}</strong></p>
      </div>
      {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
      <Button type="button" variant="outline" className="w-full" disabled={busy} onClick={trocarConta}>{busy ? "Saindo…" : "Trocar conta"}</Button>
    </div>
  );
  else if (approved) body = (
    <div className="space-y-2 text-center">
      <p className="text-lg font-semibold">Teste concluído</p>
      <p className="text-sm text-muted-foreground">Este teste já foi finalizado e não pode ser repetido.</p>
    </div>
  );
  else body = (
    <div className="space-y-4">
      <p className="rounded-md border-2 border-destructive bg-destructive/10 p-3 font-semibold">Pagamento real de R$1,00 — TESTE, NÃO é ingresso válido para o simpósio.</p>
      {pending?.status === "pending" && <p className="text-sm">Aguardando confirmação do Mercado Pago… esta tela atualiza sozinha.</p>}
      <Button className="w-full h-12" disabled={busy} onClick={pagar}>{busy ? "Processando…" : pending ? "Continuar pagamento de R$1,00" : "Pagar R$1,00 (teste)"}</Button>
      {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
    </div>
  );
  return <main className="min-h-screen grid place-items-center bg-muted p-4"><Card className="w-full max-w-sm p-6"><h1 className="mb-5 text-center text-xl font-bold">Teste de pagamento — III Simpósio</h1>{body}</Card></main>;
}
