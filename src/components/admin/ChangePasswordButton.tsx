import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function ChangePasswordButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 6) return void toast.error("A senha deve ter pelo menos 6 caracteres");
    if (password !== confirm) return void toast.error("As senhas não coincidem");
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success("Senha alterada com sucesso!");
      setOpen(false);
      setPassword("");
      setConfirm("");
    } catch (error) {
      toast.error(error instanceof Error ? `Erro ao alterar senha: ${error.message}` : "Não foi possível alterar a senha. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return <>
    <Button variant={compact ? "ghost" : "outline"} size="sm" onClick={() => setOpen(true)} aria-label="Alterar senha" title="Alterar senha">
      <KeyRound className="w-4 h-4 mr-1" />
      <span className={compact ? "hidden sm:inline" : ""}>Alterar Senha</span>
    </Button>
    <Dialog open={open} onOpenChange={(next) => { if (!loading) { setOpen(next); if (!next) { setPassword(""); setConfirm(""); } } }}>
      <DialogContent className="max-w-sm max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Alterar Senha</DialogTitle></DialogHeader>
        <form onSubmit={handleChangePassword} className="space-y-3 pt-2">
          <div className="space-y-2">
            <Label htmlFor="admin-new-password">Nova senha</Label>
            <Input id="admin-new-password" type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-confirm-password">Confirmar senha</Label>
            <Input id="admin-confirm-password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repita a senha" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Salvando..." : "Salvar nova senha"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  </>;
}