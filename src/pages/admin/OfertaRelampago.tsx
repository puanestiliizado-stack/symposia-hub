import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Loader2, Send, TestTube, Save, Zap, Users } from "lucide-react";

const STORAGE_KEY = "oferta_relampago_template_v1";

const DEFAULT_CONFIG = {
  subject: "Oferta-relâmpago para confirmar sua vaga hoje por R$ 127,90",
  preheader: "Sua inscrição ficou pendente. Hoje liberamos apenas 10 unidades por R$ 127,90.",
  title: "Apenas hoje: 10 vagas por R$ 127,90",
  eventName: "II Simpósio Piauiense de TEA & TDAH",
  date: "19 de abril",
  time: "7:30 às 17:30",
  location: "Auditório Colégio Adventista",
  price: "R$ 127,90",
  units: 10,
  ctaText: "Garantir minha vaga agora",
  finalText: "Oferta válida apenas hoje ou até acabarem as 10 unidades.",
};

interface Pendente {
  id: string;
  nome: string;
  email: string;
  whatsapp: string;
  status_pagamento: string;
  created_at: string;
}

export default function OfertaRelampago() {
  const [pendentes, setPendentes] = useState<Pendente[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [testEmail, setTestEmail] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [sendingBulk, setSendingBulk] = useState(false);

  // Load saved template + fetch pendentes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setConfig({ ...DEFAULT_CONFIG, ...JSON.parse(saved) });
    } catch {}

    (async () => {
      const { data, error } = await supabase
        .from("inscritos")
        .select("id, nome, email, whatsapp, status_pagamento, created_at")
        .eq("status_pagamento", "pendente")
        .order("created_at", { ascending: false });
      if (error) {
        toast.error("Erro ao carregar pendentes");
      } else {
        const list = (data ?? []) as Pendente[];
        setPendentes(list);
        setSelected(new Set(list.map((p) => p.id)));
      }
      setLoading(false);
    })();
  }, []);

  const allSelected = pendentes.length > 0 && selected.size === pendentes.length;
  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(pendentes.map((p) => p.id)));
  };
  const toggleOne = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const update = (k: keyof typeof DEFAULT_CONFIG, v: string | number) =>
    setConfig((prev) => ({ ...prev, [k]: v as never }));

  const previewHtml = useMemo(() => {
    const c = config;
    const firstName = "{{nome}}";
    return `<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#f4f4f7;padding:16px;">
      <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.06);">
        <div style="background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);padding:28px 24px;text-align:center;">
          <div style="display:inline-block;background:#dc2626;color:#fff;font-size:11px;font-weight:700;letter-spacing:1px;padding:6px 14px;border-radius:20px;margin-bottom:14px;">⚡ OFERTA-RELÂMPAGO</div>
          <h1 style="color:#fff;margin:0;font-size:22px;font-weight:700;">${c.title}</h1>
        </div>
        <div style="padding:28px 24px;color:#333;font-size:14px;line-height:1.6;">
          <p>Olá, <strong>${firstName}</strong></p>
          <p>Percebemos que sua inscrição ficou <strong>pendente</strong>. Hoje liberamos uma <strong>oferta-relâmpago com apenas ${c.units} unidades</strong> por <strong style="color:#dc2626;">${c.price}</strong>.</p>
          <div style="background:#f8f9fb;border-left:4px solid #16a34a;padding:16px;border-radius:8px;margin:18px 0;">
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#888;margin-bottom:8px;">Detalhes</div>
            <div style="font-weight:700;color:#1a1a2e;margin-bottom:6px;">${c.eventName}</div>
            <div style="color:#555;line-height:1.8;">📅 ${c.date}<br/>🕢 ${c.time}<br/>📍 ${c.location}</div>
          </div>
          <div style="text-align:center;margin:24px 0;">
            <a href="#" style="display:inline-block;background:#16a34a;color:#fff;text-decoration:none;font-weight:700;padding:14px 32px;border-radius:10px;">${c.ctaText}</a>
          </div>
          <p style="font-size:12px;color:#888;text-align:center;font-style:italic;">${c.finalText}</p>
        </div>
      </div>
    </div>`;
  }, [config]);

  const saveTemplate = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    toast.success("Template salvo");
  };

  const sendTest = async () => {
    if (!testEmail) { toast.error("Informe um e-mail de teste"); return; }
    setSendingTest(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-bulk-offer", {
        body: { mode: "test", test_email: testEmail, config },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error(JSON.stringify((data as any).error));
      toast.success(`Teste enviado para ${testEmail}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha no envio de teste");
    } finally {
      setSendingTest(false);
    }
  };

  const sendBulk = async () => {
    if (selected.size === 0) { toast.error("Nenhum destinatário selecionado"); return; }
    setSendingBulk(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-bulk-offer", {
        body: { mode: "send", inscrito_ids: Array.from(selected), config },
      });
      if (error) throw error;
      const res = data as { sent: number; failed: number; total: number };
      toast.success(`Disparo concluído: ${res.sent} enviados, ${res.failed} falhas (de ${res.total})`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha no disparo");
    } finally {
      setSendingBulk(false);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Zap className="w-7 h-7 text-amber-500" />
          Disparo de oferta para pendentes
        </h1>
        <p className="text-muted-foreground mt-1">
          Envie uma oferta-relâmpago para todos os inscritos pendentes e aumente a conversão das inscrições não finalizadas.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* CONFIG + LIST */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="w-5 h-5" />
                Destinatários ({selected.size}/{pendentes.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : pendentes.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Nenhum pendente encontrado.</p>
              ) : (
                <div className="max-h-[300px] overflow-auto border rounded-md">
                  <Table>
                    <TableHeader className="sticky top-0 bg-background">
                      <TableRow>
                        <TableHead className="w-10">
                          <Checkbox checked={allSelected} onCheckedChange={toggleAll} />
                        </TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>E-mail</TableHead>
                        <TableHead>WhatsApp</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendentes.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>
                            <Checkbox checked={selected.has(p.id)} onCheckedChange={() => toggleOne(p.id)} />
                          </TableCell>
                          <TableCell className="font-medium">{p.nome}</TableCell>
                          <TableCell className="text-xs">{p.email}</TableCell>
                          <TableCell className="text-xs">{p.whatsapp}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">Configuração do e-mail</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label>Assunto</Label>
                <Input value={config.subject} onChange={(e) => update("subject", e.target.value)} />
              </div>
              <div>
                <Label>Pré-cabeçalho</Label>
                <Input value={config.preheader} onChange={(e) => update("preheader", e.target.value)} />
              </div>
              <div>
                <Label>Título destacado</Label>
                <Input value={config.title} onChange={(e) => update("title", e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Data</Label>
                  <Input value={config.date} onChange={(e) => update("date", e.target.value)} />
                </div>
                <div>
                  <Label>Horário</Label>
                  <Input value={config.time} onChange={(e) => update("time", e.target.value)} />
                </div>
              </div>
              <div>
                <Label>Local</Label>
                <Input value={config.location} onChange={(e) => update("location", e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Valor</Label>
                  <Input value={config.price} onChange={(e) => update("price", e.target.value)} />
                </div>
                <div>
                  <Label>Vagas</Label>
                  <Input type="number" value={config.units} onChange={(e) => update("units", Number(e.target.value))} />
                </div>
              </div>
              <div>
                <Label>Texto do botão CTA</Label>
                <Input value={config.ctaText} onChange={(e) => update("ctaText", e.target.value)} />
              </div>
              <div>
                <Label>Texto final</Label>
                <Textarea rows={2} value={config.finalText} onChange={(e) => update("finalText", e.target.value)} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">Ações</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input placeholder="seu@email.com" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} />
                <Button variant="outline" onClick={sendTest} disabled={sendingTest}>
                  {sendingTest ? <Loader2 className="w-4 h-4 animate-spin" /> : <TestTube className="w-4 h-4" />}
                  <span className="ml-2 hidden sm:inline">Testar</span>
                </Button>
              </div>
              <Button variant="secondary" onClick={saveTemplate} className="w-full">
                <Save className="w-4 h-4 mr-2" /> Salvar template
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white" disabled={sendingBulk || selected.size === 0}>
                    {sendingBulk ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                    Disparar para {selected.size} pendente{selected.size !== 1 ? "s" : ""}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirmar disparo</AlertDialogTitle>
                    <AlertDialogDescription>
                      Isso enviará o e-mail de oferta-relâmpago para <strong>{selected.size}</strong> destinatário(s) e gerará um link de pagamento individual de <strong>{config.price}</strong> para cada um. Esta ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={sendBulk}>Confirmar e enviar</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>

        {/* PREVIEW */}
        <Card className="lg:sticky lg:top-4 lg:self-start">
          <CardHeader>
            <CardTitle className="text-lg">Preview do e-mail</CardTitle>
            <p className="text-xs text-muted-foreground">Assunto: <strong>{config.subject}</strong></p>
          </CardHeader>
          <CardContent>
            <div className="border rounded-md overflow-hidden bg-muted/30 max-h-[700px] overflow-y-auto" dangerouslySetInnerHTML={{ __html: previewHtml }} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
