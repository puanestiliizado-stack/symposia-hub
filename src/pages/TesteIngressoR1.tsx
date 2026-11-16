import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const ALLOWED = "jotacecil1@gmail.com";
type Order = { id: string; status: string; email_status: string; approved_at: string | null };

export default function TesteIngressoR1() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [email, setEmail] = useState(""); const [senha, setSenha] = useState("");
  const [msg, setMsg] = useState<string | null>(null); const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "Indisponível";
    const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex,nofollow"; document.head.appendChild(m);
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => { data.subscription.unsubscribe(); m.remove(); };
  }, []);

  const load = useCallback(async () => {
    if (!session) return;
    const { data } = await supabase.from("test_payment_orders").select("id,status,email_status,approved_at").order("created_at", { ascending: false });
    setOrders((data as Order[]) ?? []);
  }, [session]);
  useEffect(() => { void load(); }, [load]);

  const approved = orders.find(o => o.status === "approved");
  const pending = orders.find(o => o.status === "pending" || o.status === "created");
  useEffect(() => {
    if (approved || !session) return;
    const t = setInterval(() => { void load(); }, 5000);
    return () => clearInterval(t);
  }, [approved, session, load]);

  const pagar = async () => {
    setBusy(true); setMsg(null);
    try {
      const { data, error } = await supabase.functions.invoke("test-r1-checkout", { body: {} });
      if (error) {
        let d = error.message;
        if (error instanceof FunctionsHttpError) { try { const b = await error.context.json(); d = [b.error, b.details].filter(Boolean).join(": "); } catch { /* */ } }
        setMsg(d); await load(); return;
      }
      if (data?.init_point) window.location.href = data.init_point;
    } finally { setBusy(false); }
  };

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) setMsg("E-mail ou senha incorretos.");
  };

  if (!ready) return null;
  const allowed = session?.user.email?.toLowerCase() === ALLOWED;
  let body: JSX.Element;
  if (!session) body = (
    <form onSubmit={login} className="space-y-3">
      <p className="text-sm text-muted-foreground">Página restrita. Entre com a conta autorizada.</p>
      <Input type="email" required placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} />
      <Input type="password" required placeholder="Senha" value={senha} onChange={e => setSenha(e.target.value)} />
      {msg && <p className="text-sm text-destructive">{msg}</p>}
      <Button type="submit" className="w-full">Entrar</Button>
    </form>
  );
  else if (!allowed || approved) body = (
    <div className="space-y-2 text-center">
      <p className="text-lg font-semibold">{approved ? "Teste concluído" : "Página indisponível"}</p>
      <p className="text-sm text-muted-foreground">{approved ? "Este teste já foi finalizado e não pode ser repetido." : "Este conteúdo não está disponível para sua conta."}</p>
    </div>
  );
  else body = (
    <div className="space-y-4">
      <p className="rounded-md border-2 border-destructive bg-destructive/10 p-3 font-semibold">Pagamento real de R$1,00 — TESTE, NÃO é ingresso válido para o simpósio.</p>
      {pending?.status === "pending" && <p className="text-sm">Aguardando confirmação do Mercado Pago… esta tela atualiza sozinha.</p>}
      <Button className="w-full h-12" disabled={busy} onClick={pagar}>{pending ? "Continuar pagamento de R$1,00" : "Pagar R$1,00 (teste)"}</Button>
      {msg && <p className="text-sm text-destructive">{msg}</p>}
    </div>
  );
  return <main className="min-h-screen grid place-items-center bg-muted p-4"><Card className="w-full max-w-sm p-6">{body}</Card></main>;
}
