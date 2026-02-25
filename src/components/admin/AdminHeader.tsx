import { useState } from "react";
import { Menu, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AdminHeaderProps {
  userEmail: string;
  onMenuClick: () => void;
}

export function AdminHeader({ userEmail, onMenuClick }: AdminHeaderProps) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    if (password.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres");
      return;
    }
    if (password !== confirm) {
      toast.error("As senhas não coincidem");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error("Erro ao alterar senha: " + error.message);
    } else {
      toast.success("Senha alterada com sucesso!");
      setOpen(false);
      setPassword("");
      setConfirm("");
    }
  };

  return (
    <>
      <header className="bg-background border-b px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick}>
            <Menu className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold text-lg">Painel Administrativo</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setOpen(true)} title="Alterar senha">
            <KeyRound className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">Alterar Senha</span>
          </Button>
          <span className="text-sm text-muted-foreground hidden sm:block">{userEmail}</span>
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-primary text-sm font-medium">{userEmail.charAt(0).toUpperCase()}</span>
          </div>
        </div>
      </header>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Alterar Senha</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 text-sm font-medium mb-1 pt-2">
            <div className="space-y-2">
              <Label>Nova senha</Label>
              <Input type="password" className="w-full px-3 py-2 border rounded" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" />
            </div>
            <div className="space-y-2">
              <Label>Confirmar senha</Label>
              <Input type="password" className="w-full px-3 py-2 border rounded" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repita a senha" />
            </div>
            <Button className="w-full" onClick={handleChangePassword} disabled={loading}>
              {loading ? "Salvando..." : "Salvar nova senha"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}