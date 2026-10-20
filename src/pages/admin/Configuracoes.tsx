import { useOutletContext } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import { ShieldCheck, LockKeyhole } from "lucide-react";
import { ChangePasswordButton } from "@/components/admin/ChangePasswordButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Configuracoes() {
  const { user } = useOutletContext<{ user: User }>();

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h2 className="text-2xl font-semibold">Configurações</h2>
        <p className="text-muted-foreground mt-1">Conta e acesso administrativo das duas edições.</p>
      </div>
      <section aria-labelledby="minha-conta" className="space-y-4">
        <h3 id="minha-conta" className="text-lg font-semibold">Minha conta</h3>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y py-4">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">E-mail do administrador</p>
            <p className="font-medium break-all">{user.email || "E-mail não informado"}</p>
          </div>
          <div className="shrink-0"><ChangePasswordButton /></div>
        </div>
      </section>
      <section aria-labelledby="administradores" className="space-y-4">
        <h3 id="administradores" className="text-lg font-semibold">Administradores</h3>
        <div className="flex items-start gap-3 border-y py-4">
          <ShieldCheck className="h-5 w-5 shrink-0 text-primary mt-0.5" />
          <div className="min-w-0">
            <p className="font-medium break-all">{user.email || "Sua conta"}</p>
            <p className="text-sm text-muted-foreground">Seu acesso de administrador foi verificado nesta sessão.</p>
          </div>
        </div>
        <div className="flex gap-3 bg-muted/50 p-4 rounded-md" role="status">
          <LockKeyhole className="h-5 w-5 shrink-0 text-muted-foreground mt-0.5" />
          <div className="space-y-2 text-sm">
            <p className="font-semibold">Gestão de administradores aguardando configuração segura</p>
            <p className="text-muted-foreground">A consulta às permissões está indisponível. Não foi possível verificar se o e-mail indicado já tem conta, se possui acesso administrativo ou quem está autorizado a concedê-lo.</p>
            <p className="text-muted-foreground">Nenhum convite foi enviado e nenhum acesso foi concedido. Ser membro do workspace Lovable não comprova acesso de administrador ao Simpósio Hub.</p>
          </div>
        </div>
        <div className="space-y-3 border-y py-4" aria-labelledby="adicionar-administrador">
          <h4 id="adicionar-administrador" className="font-semibold">Adicionar administrador</h4>
          <div className="space-y-2 max-w-md">
            <Label htmlFor="novo-administrador-email">E-mail indicado</Label>
            <Input
              id="novo-administrador-email"
              type="email"
              value="irannunes98@gmail.com"
              readOnly
              autoComplete="off"
              aria-describedby="gestao-admin-bloqueada"
            />
            <p id="gestao-admin-bloqueada" className="text-sm text-muted-foreground">O e-mail está apenas preenchido nesta tela; isso não cria conta nem atribui permissões.</p>
          </div>
          <Button disabled aria-describedby="gestao-admin-bloqueada">
            <LockKeyhole className="h-4 w-4 mr-2" />
            Atribuição de acesso indisponível
          </Button>
        </div>
        <div className="space-y-3 text-sm">
          <h4 className="font-semibold">Como concluir com segurança</h4>
          <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
            <li>Um administrador já autorizado no Simpósio Hub deve entrar pela página de login administrativo e acessar Configurações. Não use a conta do workspace como comprovação.</li>
            <li>Com a conexão restabelecida, validar no servidor a sessão desse administrador e sua permissão real para conceder acesso. Essa verificação ainda está pendente.</li>
            <li>Antes de habilitar a ação, confirmar a conta do destinatário e implementar registro de alterações, proteção do último administrador e confirmação explícita. Para conta inexistente, preparar um convite seguro sem criar senha.</li>
            <li>Somente após essas verificações, o gestor autorizado poderá confirmar a concessão ao e-mail indicado. O botão permanecerá bloqueado até a implementação e validação desse fluxo.</li>
          </ol>
        </div>
      </section>
    </div>
  );
}