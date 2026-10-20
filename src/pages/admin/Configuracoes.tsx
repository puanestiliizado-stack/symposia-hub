import { useOutletContext } from "react-router-dom";
import type { User } from "@supabase/supabase-js";
import { ShieldCheck, LockKeyhole } from "lucide-react";
import { ChangePasswordButton } from "@/components/admin/ChangePasswordButton";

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
            <p className="text-muted-foreground">A lista completa e as ações de adicionar ou revogar acesso estão indisponíveis. Não foi possível confirmar as permissões atuais nem uma conta responsável autorizada para essa gestão.</p>
            <p className="text-muted-foreground">Antes de liberar essas ações, é necessário validar o responsável, a autorização no servidor, o registro de alterações e a proteção do último administrador. Nenhuma conta será promovida automaticamente.</p>
          </div>
        </div>
      </section>
    </div>
  );
}