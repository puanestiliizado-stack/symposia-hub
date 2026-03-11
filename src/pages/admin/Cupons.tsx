import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tag, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface Cupom {
  id: string;
  codigo: string;
  desconto_percentual: number;
  tipo_ingresso: string;
  limite_usos: number;
  usos_atuais: number;
  ativo: boolean;
  created_at: string;
}

export default function Cupons() {
  const [cupons, setCupons] = useState<Cupom[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  // New coupon form
  const [newCodigo, setNewCodigo] = useState("");
  const [newDesconto, setNewDesconto] = useState("15");
  const [newTipo, setNewTipo] = useState("vip");
  const [newLimite, setNewLimite] = useState("60");

  const fetchCupons = async () => {
    const { data, error } = await supabase
      .from("cupons" as any)
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setCupons(data as any as Cupom[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCupons();
  }, []);

  const toggleAtivo = async (cupom: Cupom) => {
    const { error } = await supabase
      .from("cupons" as any)
      .update({ ativo: !cupom.ativo } as any)
      .eq("id", cupom.id);

    if (error) {
      toast.error("Erro ao atualizar cupom.");
      return;
    }

    setCupons((prev) =>
      prev.map((c) => (c.id === cupom.id ? { ...c, ativo: !c.ativo } : c))
    );
    toast.success(`Cupom ${cupom.codigo} ${!cupom.ativo ? "ativado" : "desativado"}.`);
  };

  const handleCreate = async () => {
    const codigo = newCodigo.trim().toUpperCase();
    if (!codigo) {
      toast.error("Informe o código do cupom.");
      return;
    }

    setCreating(true);
    const { error } = await supabase.from("cupons" as any).insert({
      codigo,
      desconto_percentual: Number(newDesconto),
      tipo_ingresso: newTipo,
      limite_usos: Number(newLimite),
    } as any);

    if (error) {
      toast.error(error.message.includes("duplicate") ? "Código já existe." : "Erro ao criar cupom.");
      setCreating(false);
      return;
    }

    toast.success(`Cupom ${codigo} criado!`);
    setDialogOpen(false);
    setNewCodigo("");
    setNewDesconto("15");
    setNewTipo("vip");
    setNewLimite("60");
    setCreating(false);
    fetchCupons();
  };

  const tipoLabel = (tipo: string) => (tipo === "vip" ? "Geral" : tipo === "estudante" ? "Estudante" : tipo);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-semibold">Cupons de Desconto</h2>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Novo Cupom
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Cupom</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label>Código</Label>
                <Input
                  placeholder="Ex: DESCONTO20"
                  value={newCodigo}
                  onChange={(e) => setNewCodigo(e.target.value.toUpperCase())}
                  className="uppercase"
                  maxLength={30}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Desconto (%)</Label>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={newDesconto}
                    onChange={(e) => setNewDesconto(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Limite de usos</Label>
                  <Input
                    type="number"
                    min={1}
                    value={newLimite}
                    onChange={(e) => setNewLimite(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Tipo de ingresso</Label>
                <Select value={newTipo} onValueChange={setNewTipo}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vip">Geral</SelectItem>
                    <SelectItem value="estudante">Estudante</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handleCreate} disabled={creating}>
                {creating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Criar Cupom
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : cupons.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              Nenhum cupom cadastrado.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Desconto</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Usos</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ativo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cupons.map((cupom) => {
                  const usagePercent = Math.round((cupom.usos_atuais / cupom.limite_usos) * 100);
                  return (
                    <TableRow key={cupom.id}>
                      <TableCell className="font-mono font-semibold">{cupom.codigo}</TableCell>
                      <TableCell>{cupom.desconto_percentual}%</TableCell>
                      <TableCell>
                        <Badge variant="outline">{tipoLabel(cupom.tipo_ingresso)}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className={cupom.usos_atuais >= cupom.limite_usos ? "text-destructive font-semibold" : ""}>
                          {cupom.usos_atuais}
                        </span>
                        /{cupom.limite_usos}
                        <span className="text-xs text-muted-foreground ml-1">({usagePercent}%)</span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(cupom.created_at).toLocaleDateString("pt-BR")}
                      </TableCell>
                      <TableCell>
                        {cupom.usos_atuais >= cupom.limite_usos ? (
                          <Badge variant="destructive">Esgotado</Badge>
                        ) : cupom.ativo ? (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Ativo</Badge>
                        ) : (
                          <Badge variant="secondary">Inativo</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Switch
                          checked={cupom.ativo}
                          onCheckedChange={() => toggleAtivo(cupom)}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
