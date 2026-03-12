import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { TICKET_TYPES, PERFIL_LABELS } from "@/lib/constants";
import { Loader2, LogOut, ArrowLeft, Edit2, Save, X, CreditCard, CheckCircle2, Clock, XCircle, QrCode, Ban } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const STATUS_MAP = {
  pendente: { label: "Pendente", icon: Clock, variant: "secondary" as const, color: "text-amber-600" },
  aprovado: { label: "Aprovado", icon: CheckCircle2, variant: "default" as const, color: "text-green-600" },
  cancelado: { label: "Cancelado", icon: XCircle, variant: "destructive" as const, color: "text-destructive" },
};

export default function MinhaArea() {
  const [user, setUser] = useState<any>(null);
  const [inscritos, setInscritos] = useState<any[]>([]);
  const [pagamentos, setPagamentos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState({ nome: "", whatsapp: "", nome_cracha: "" });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/login");
        return;
      }
      setUser(session.user);
      await fetchData();
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) navigate("/login");
    });

    init();
    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: inscritosData } = await supabase
        .from("inscritos")
        .select("*")
        .order("created_at", { ascending: false });

      setInscritos(inscritosData || []);

      if (inscritosData && inscritosData.length > 0) {
        const ids = inscritosData.map((i: any) => i.id);
        const { data: pagamentosData } = await supabase
          .from("pagamentos")
          .select("*")
          .in("inscrito_id", ids)
          .order("created_at", { ascending: false });

        setPagamentos(pagamentosData || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const startEdit = (inscrito: any) => {
    setEditingId(inscrito.id);
    setEditData({
      nome: inscrito.nome,
      whatsapp: inscrito.whatsapp,
      nome_cracha: inscrito.nome_cracha || "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({ nome: "", whatsapp: "", nome_cracha: "" });
  };

  const saveEdit = async (id: string) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("inscritos")
        .update({
          nome: editData.nome,
          whatsapp: editData.whatsapp,
          nome_cracha: editData.nome_cracha,
        })
        .eq("id", id);

      if (error) throw error;

      toast({ title: "Dados atualizados!" });
      setEditingId(null);
      await fetchData();
    } catch (error: any) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleRetryPayment = (accessToken: string) => {
    navigate(`/checkout/${accessToken}`);
  };

  const handleCancelInscricao = async (id: string) => {
    try {
      const { error } = await supabase
        .from("inscritos")
        .update({ status_pagamento: "cancelado" as any })
        .eq("id", id);

      if (error) throw error;

      toast({ title: "Inscrição cancelada com sucesso." });
      await fetchData();
    } catch (error: any) {
      toast({ title: "Erro ao cancelar", description: error.message, variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <div className="bg-primary text-primary-foreground">
        <div className="container-custom max-w-4xl py-6 px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="text-primary-foreground hover:bg-primary-foreground/10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-display text-xl font-bold">Minha Área</h1>
              <p className="text-sm text-primary-foreground/70">{user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </div>

      <div className="container-custom max-w-4xl py-8 px-4 space-y-6">
        {inscritos.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground mb-4">Você ainda não possui inscrições.</p>
              <Button onClick={() => navigate("/#ingressos")}>Ver ingressos disponíveis</Button>
            </CardContent>
          </Card>
        ) : (
          inscritos.map((inscrito) => {
            const ticket = TICKET_TYPES[inscrito.tipo_ingresso as keyof typeof TICKET_TYPES];
            const status = STATUS_MAP[inscrito.status_pagamento as keyof typeof STATUS_MAP] || STATUS_MAP.pendente;
            const StatusIcon = status.icon;
            const inscritoPagamentos = pagamentos.filter((p) => p.inscrito_id === inscrito.id);
            const isEditing = editingId === inscrito.id;
            const perfilLabel = PERFIL_LABELS[inscrito.perfil as keyof typeof PERFIL_LABELS] || inscrito.perfil;

            return (
              <Card key={inscrito.id} className="overflow-hidden">
                {/* Status bar */}
                <div className={`px-4 py-2 flex items-center gap-2 text-sm font-medium ${
                  inscrito.status_pagamento === "aprovado"
                    ? "bg-green-50 text-green-700 border-b border-green-100"
                    : inscrito.status_pagamento === "cancelado"
                    ? "bg-red-50 text-destructive border-b border-red-100"
                    : "bg-amber-50 text-amber-700 border-b border-amber-100"
                }`}>
                  <StatusIcon className="w-4 h-4" />
                  Pagamento {status.label}
                </div>

                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="font-display text-lg">
                        {ticket?.name || inscrito.tipo_ingresso}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {perfilLabel} • Inscrição em {new Date(inscrito.created_at).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Editable fields */}
                  {isEditing ? (
                    <div className="space-y-3 p-4 bg-muted/50 rounded-lg border border-border">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Nome completo</Label>
                        <Input value={editData.nome} onChange={(e) => setEditData({ ...editData, nome: e.target.value })} maxLength={100} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">WhatsApp</Label>
                        <Input value={editData.whatsapp} onChange={(e) => setEditData({ ...editData, whatsapp: e.target.value })} maxLength={16} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Nome no crachá</Label>
                        <Input value={editData.nome_cracha} onChange={(e) => setEditData({ ...editData, nome_cracha: e.target.value })} maxLength={20} />
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => saveEdit(inscrito.id)} disabled={saving}>
                          {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3 mr-1" />}
                          Salvar
                        </Button>
                        <Button size="sm" variant="ghost" onClick={cancelEdit}>
                          <X className="w-3 h-3 mr-1" />
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">Nome:</span>
                        <p className="font-medium">{inscrito.nome}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">E-mail:</span>
                        <p className="font-medium">{inscrito.email}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">WhatsApp:</span>
                        <p className="font-medium">{inscrito.whatsapp}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Crachá:</span>
                        <p className="font-medium">{inscrito.nome_cracha || "—"}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Valor:</span>
                        <p className="font-medium">R$ {Number(inscrito.valor).toFixed(2).replace(".", ",")}</p>
                      </div>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                    {!isEditing && inscrito.status_pagamento !== "cancelado" && (
                      <Button size="sm" variant="ghost" onClick={() => startEdit(inscrito)}>
                        <Edit2 className="w-3 h-3 mr-1" />
                        Editar dados
                      </Button>
                    )}
                    {inscrito.status_pagamento === "pendente" && inscrito.access_token && (
                      <Button size="sm" onClick={() => handleRetryPayment(inscrito.access_token)}>
                        <CreditCard className="w-3 h-3 mr-1" />
                        Pagar agora
                      </Button>
                    )}
                    {inscrito.status_pagamento === "pendente" && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="destructive">
                            <Ban className="w-3 h-3 mr-1" />
                            Cancelar inscrição
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Cancelar inscrição?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja cancelar esta inscrição? Esta ação não poderá ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Voltar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleCancelInscricao(inscrito.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                              Sim, cancelar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>

                  {/* Payment history */}
                  {inscritoPagamentos.length > 0 && (
                    <div className="pt-3 border-t border-border">
                      <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Histórico de pagamentos</p>
                      <div className="space-y-2">
                        {inscritoPagamentos.map((pag) => {
                          const pagStatus = STATUS_MAP[pag.status as keyof typeof STATUS_MAP] || STATUS_MAP.pendente;
                          return (
                            <div key={pag.id} className="flex items-center justify-between text-sm p-2 rounded-md bg-muted/30">
                              <div className="flex items-center gap-2">
                                {pag.metodo === "pix" ? <QrCode className="w-3.5 h-3.5 text-muted-foreground" /> : <CreditCard className="w-3.5 h-3.5 text-muted-foreground" />}
                                <span className="capitalize">{pag.metodo}</span>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-muted-foreground">{new Date(pag.created_at).toLocaleDateString("pt-BR")}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span>R$ {Number(pag.valor).toFixed(2).replace(".", ",")}</span>
                                <Badge variant={pagStatus.variant} className="text-xs">{pagStatus.label}</Badge>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {inscritoPagamentos.some((p) => p.motivo_recusa) && (
                        <div className="mt-2 p-2 bg-destructive/5 rounded text-xs text-destructive">
                          <strong>Motivo da recusa:</strong>{" "}
                          {inscritoPagamentos.find((p) => p.motivo_recusa)?.motivo_recusa}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
