import { useOutletContext } from "react-router-dom";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { ShieldCheck, RefreshCw, Mail, X } from "lucide-react";
import { ChangePasswordButton } from "@/components/admin/ChangePasswordButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { invitationRequest, type InvitationList } from "@/lib/adminInvitations";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "sonner";

export default function Configuracoes() {
  const { user } = useOutletContext<{ user: User }>();
  const [list, setList] = useState<InvitationList | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [operation, setOperation] = useState<{action:"send"|"resend"|"cancel";email:string;id?:string;requestId?:string}|null>(null);
  const refresh = async () => {
    setLoading(true); setError(""); setList(null);
    try { setList(await invitationRequest<InvitationList>({action:"list"})); }
    catch(e) { setError(e instanceof Error ? e.message : "Não foi possível consultar os administradores."); }
    finally { setLoading(false); }
  };
  useEffect(() => { void refresh(); }, []);
  const execute = async () => {
    if (!operation) return;
    setLoading(true); setError("");
    try {
      const result = await invitationRequest<{sent?:boolean;status:string;idempotent?:boolean}>({...operation,confirmed:true});
      if (result.sent) { toast.success("O provedor aceitou o envio. O acesso depende da aceitação do destinatário."); setEmail(""); }
      else if (operation.action==="cancel") toast.success("Convite cancelado; nenhum acesso foi concedido.");
      else toast.info("Solicitação já registrada. Confira o estado na lista; nenhum novo envio foi confirmado.");
      setOperation(null); await refresh();
    } catch(e) { setError(e instanceof Error ? e.message : "Não foi possível concluir."); setOperation(null); }
    finally { setLoading(false); }
  };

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
        <Button variant="outline" size="sm" onClick={()=>void refresh()} disabled={loading}><RefreshCw className="w-4 h-4 mr-2"/>Atualizar</Button>
        {loading&&<p role="status">Consultando...</p>}
        {error&&<p role="alert" className="text-destructive break-words">{error}</p>}
        {list?.admins.map(admin=><div key={admin.id} className="flex gap-3 border-b py-3"><ShieldCheck className="h-5 w-5 text-primary shrink-0"/><p className="break-all min-w-0">{admin.email}{admin.id===user.id?" (você)":""}</p></div>)}
        {list&&!list.mail.ready&&<p role="status" className="bg-muted p-4 rounded-md text-sm">{list.mail.reason} A consulta e o cancelamento permanecem disponíveis.</p>}
        {list?.mail.ready&&<p className="text-sm text-muted-foreground">Contas novas: {list.mail.auth?"envio configurado na autenticação":"indisponível"}. Contas existentes: {list.mail.existing?"credencial de envio configurada":"indisponível"}. O envio só será confirmado após aceite do serviço responsável.</p>}
        <form className="space-y-3 border-y py-4" onSubmit={e=>{e.preventDefault();setOperation({action:"send",email:email.trim().toLowerCase(),requestId:crypto.randomUUID()});}}>
          <h4 className="font-semibold">Convidar administrador</h4>
          <Label htmlFor="novo-administrador-email">E-mail do destinatário</Label>
          <Input id="novo-administrador-email" type="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} autoComplete="off" className="max-w-md" aria-describedby="invite-help"/>
          <p id="invite-help" className="text-sm text-muted-foreground">O envio não concede acesso. O destinatário deve confirmar o e-mail e aceitar o convite, válido por sete dias.</p>
          <Button type="submit" disabled={loading||!list?.mail.ready}><Mail className="w-4 h-4 mr-2"/>Revisar convite</Button>
        </form>
        <h4 className="font-semibold">Convites</h4>
        {list?.invitations.length===0&&<p className="text-muted-foreground">Nenhum convite registrado.</p>}
        {list?.invitations.map(invite=><div key={invite.id} className="border-b py-4 flex flex-col sm:flex-row justify-between gap-3">
          <div className="min-w-0"><p className="font-medium break-all">{invite.email}</p><p className="text-sm text-muted-foreground">{{pending:"Pendente",sending:"Envio em processamento",failed:"Falha no envio",cancelled:"Cancelado",accepted:"Aceito",expired:"Expirado"}[invite.status]||invite.status} • {invite.attempts} tentativa(s)</p><p className="text-sm text-muted-foreground">Validade: {new Date(invite.expires_at).toLocaleString("pt-BR")}</p><p className="text-sm text-muted-foreground break-all">Convidado por: {list.admins.find(a=>a.id===invite.invited_by)?.email||"Administrador registrado na auditoria"}</p></div>
          <div className="flex gap-2 shrink-0">{["pending","failed"].includes(invite.status)&&<Button variant="outline" size="sm" disabled={loading||!list.mail.ready||invite.attempts>=5} onClick={()=>setOperation({action:"resend",id:invite.id,email:invite.email})}>Reenviar</Button>}{["pending","failed","sending"].includes(invite.status)&&<Button variant="outline" size="sm" disabled={loading} onClick={()=>setOperation({action:"cancel",id:invite.id,email:invite.email})}><X className="w-4 h-4 mr-1"/>Cancelar</Button>}</div>
        </div>)}
      </section>
      <AlertDialog open={Boolean(operation)} onOpenChange={open=>{if(!open&&!loading)setOperation(null);}}>
        <AlertDialogContent className="max-h-[85vh] overflow-y-auto"><AlertDialogHeader><AlertDialogTitle>{operation?.action==="cancel"?"Cancelar convite?":"Confirmar convite administrativo?"}</AlertDialogTitle><AlertDialogDescription className="break-words">{operation?.email}. {operation?.action==="cancel"?"O link deixará de permitir a aceitação. Nenhum acesso atual será revogado.":"Após aceitar, esta pessoa terá acesso administrativo completo às edições II e III, dados de participantes, pagamentos e certificados, e poderá convidar outros administradores."}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={loading}>Voltar</AlertDialogCancel><AlertDialogAction disabled={loading} onClick={e=>{e.preventDefault();void execute();}}>{loading?"Processando...":operation?.action==="cancel"?"Confirmar cancelamento":"Confirmar envio"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </div>
  );
}