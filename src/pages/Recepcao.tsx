import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

type Result = { status: string; nome?: string; tipo?: string; checked_at?: string };
type Hit = { id: string; nome: string; tipo: string; status: string; entrou: boolean };
const LABEL: Record<string, string> = { liberado: "Entrada liberada", ja_entrou: "Já entrou", nao_pago: "Pagamento não aprovado", outra_edicao: "Inscrição de outra edição", nao_encontrado: "QR não reconhecido" };
const hora = (d?: string) => d ? new Date(d).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "";

export default function Recepcao() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState(""); const [senha, setSenha] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [scanning, setScanning] = useState(false);
  const [q, setQ] = useState(""); const [hits, setHits] = useState<Hit[]>([]);
  const scanner = useRef<Html5Qrcode | null>(null); const busy = useRef(false);

  useEffect(() => {
    document.title = "Recepção | III Simpósio";
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => { data.subscription.unsubscribe(); void scanner.current?.stop().catch(() => {}); };
  }, []);

  const checkin = async (args: { p_token?: string; p_inscrito_id?: string }) => {
    if (busy.current) return; busy.current = true;
    try {
      const { data, error } = await supabase.rpc("registrar_checkin", args);
      if (error) setResult({ status: error.code === "42501" ? "sem_acesso" : "erro" });
      else setResult(data as Result);
    } finally { setTimeout(() => { busy.current = false; }, 1500); }
  };

  const start = async () => {
    setResult(null);
    try {
      scanner.current = new Html5Qrcode("leitor");
      await scanner.current.start({ facingMode: "environment" }, { fps: 10, qrbox: 240 }, (text) => {
        const token = text.includes("/") ? text.split("/").pop()! : text;
        void checkin({ p_token: token });
      }, () => {});
      setScanning(true);
    } catch { setMsg("Não foi possível abrir a câmera. Permita o acesso ou use a busca por nome."); }
  };
  const stop = async () => { await scanner.current?.stop().catch(() => {}); setScanning(false); };

  const buscar = async () => {
    const { data, error } = await supabase.rpc("buscar_inscrito_checkin", { p_q: q });
    if (error) { setMsg("Sua conta não tem acesso à recepção."); return; }
    setHits((data as Hit[]) ?? []);
  };

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) setMsg("E-mail ou senha incorretos.");
  };

  if (!ready) return null;
  if (!session) return (
    <main className="min-h-screen grid place-items-center bg-muted p-4">
      <Card className="w-full max-w-sm p-6 space-y-4">
        <h1 className="text-xl font-semibold">Recepção — III Simpósio</h1>
        <form onSubmit={login} className="space-y-3">
          <Input type="email" required placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} />
          <Input type="password" required placeholder="Senha" value={senha} onChange={e => setSenha(e.target.value)} />
          {msg && <p className="text-sm text-destructive">{msg}</p>}
          <Button className="w-full" type="submit">Entrar</Button>
        </form>
      </Card>
    </main>
  );

  const ok = result?.status === "liberado";
  return (
    <main className="min-h-screen bg-muted p-4">
      <div className="mx-auto max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Recepção</h1>
          <Button variant="ghost" size="sm" onClick={() => supabase.auth.signOut()}>Sair</Button>
        </div>
        <Card className="p-4 space-y-3">
          <div id="leitor" className="w-full overflow-hidden rounded-md" />
          {scanning ? <Button variant="outline" className="w-full" onClick={stop}>Parar câmera</Button>
            : <Button className="w-full h-12" onClick={start}>Ler QR Code</Button>}
          {msg && <p className="text-sm text-destructive">{msg}</p>}
        </Card>
        {result && (
          <Card role="status" className={`p-5 text-center border-2 ${ok ? "border-primary bg-primary/10" : "border-destructive bg-destructive/10"}`}>
            <p className="text-2xl font-bold">{LABEL[result.status] ?? (result.status === "sem_acesso" ? "Conta sem acesso à recepção" : "Erro, tente de novo")}</p>
            {result.nome && <p className="mt-1 text-lg">{result.nome}</p>}
            {result.tipo && <p className="text-sm text-muted-foreground capitalize">{result.tipo}</p>}
            {result.status === "ja_entrou" && <p className="text-sm">Entrou às {hora(result.checked_at)}</p>}
          </Card>
        )}
        <Card className="p-4 space-y-3">
          <p className="font-medium">Buscar por nome</p>
          <div className="flex gap-2">
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Mínimo 3 letras" onKeyDown={e => e.key === "Enter" && buscar()} />
            <Button onClick={buscar} disabled={q.trim().length < 3}>Buscar</Button>
          </div>
          {hits.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum resultado ainda.</p> : hits.map(h => (
            <div key={h.id} className="flex items-center justify-between gap-2 border-t pt-2">
              <div className="min-w-0"><p className="truncate">{h.nome}</p><p className="text-xs text-muted-foreground">{h.tipo} • {h.entrou ? "já entrou" : h.status === "aprovado" ? "pago" : "não pago"}</p></div>
              <Button size="sm" disabled={h.entrou || h.status !== "aprovado"} onClick={async () => { await checkin({ p_inscrito_id: h.id }); await buscar(); }}>Liberar</Button>
            </div>
          ))}
        </Card>
      </div>
    </main>
  );
}
