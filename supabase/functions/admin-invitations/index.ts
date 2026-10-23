import { createClient } from 'npm:@supabase/supabase-js@2';
import { makeHandler } from './handler.ts';
const url=Deno.env.get('SUPABASE_URL');
const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if(!url||!key) throw new Error('Server configuration unavailable');
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const resend=Deno.env.get('RESEND_API_KEY');
const gateway=Deno.env.get('ADMIN_INVITE_RESEND_GATEWAY')==='true';
const gatewayKey=Deno.env.get('LOVABLE_API_KEY');
const base=gateway?'https://connector-gateway.lovable.dev/resend':'https://api.resend.com';
const headers=():Record<string,string>=>gateway?{'Authorization':`Bearer ${gatewayKey}`,'X-Connection-Api-Key':resend||'','Content-Type':'application/json'}:{'Authorization':`Bearer ${resend}`,'Content-Type':'application/json'};
Deno.serve(makeHandler({
 user:async token=>{const {data,error}=await db.auth.getUser(token);return error?null:data.user;},
 admin:async id=>{const {data,error}=await db.from('user_roles').select('id').eq('user_id',id).eq('role','admin').maybeSingle();if(error)throw new Error('Falha ao verificar autorização.');return Boolean(data);},
 command:async(actor,action,data)=>{const {data:result,error}=await db.rpc('admin_invite_command',{p_actor:actor,p_action:action,p_data:data});if(error)throw new Error(`${error.code}: ${error.message}`);return result;},
 mailReady:async()=>{
  if(!resend||gateway&&!gatewayKey) return {ready:false,reason:'Credencial de envio de convites ausente.'};
  try {
   const response=await fetch(`${base}/domains`,{headers:headers()});
   if(!response.ok){await response.text();return {ready:false,reason:`Não foi possível verificar o remetente no Resend (${response.status}). Verifique a credencial e a permissão de leitura de domínios.`};}
   const body=await response.json();
   const verified=body.data?.some((d:{name:string,status:string})=>d.name==='simposio-piteaetdah.com.br'&&d.status==='verified');
   return {ready:Boolean(verified),reason:verified?undefined:'O domínio remetente dos convites ainda não está verificado no Resend.'};
  }catch{return {ready:false,reason:'Não foi possível consultar o provedor de e-mail.'};}
 },
 deliver:async(email,link,idempotency)=>{
  const {data:exists,error}=await db.rpc('admin_invite_account_exists',{p_email:email});
  if(error)throw new Error('Não foi possível verificar a conta do destinatário.');
  if(!exists) {
   // Native Auth invitation: no password, no role, no reset for existing accounts.
   const {data,error:inviteError}=await db.auth.admin.inviteUserByEmail(email,{redirectTo:link});
   if(inviteError||!data.user)throw new Error('O serviço de autenticação não aceitou o envio do convite. Nenhum acesso foi concedido.');
   return {id:`auth-invite:${data.user.id}`,newAccount:true};
  }
  const {data:pendingAccount,error:accountError}=await db.rpc('admin_invite_account_pending',{p_email:email});
  if(accountError)throw new Error('Não foi possível verificar a confirmação da conta.');
  if(pendingAccount) {
   const {data,error:inviteError}=await db.auth.admin.inviteUserByEmail(email,{redirectTo:link});
   if(inviteError||!data.user)throw new Error('O serviço de autenticação não aceitou o reenvio. Nenhum acesso foi concedido.');
   return {id:`auth-invite:${data.user.id}`,newAccount:true};
  }
  const response=await fetch(`${base}/emails`,{method:'POST',headers:{...headers(),'Idempotency-Key':idempotency},body:JSON.stringify({from:'Simpósio Hub <contato@simposio-piteaetdah.com.br>',to:[email],subject:'Convite para administrar o Simpósio Hub',html:`<p>Você recebeu um convite para administrar as edições II e III do Simpósio Hub, incluindo dados de participantes, pagamentos e certificados.</p><p>O acesso só será concedido após sua aceitação explícita com o e-mail confirmado. O convite expira em sete dias.</p><p><a href="${link}">Revisar e aceitar convite</a></p><p>Se não reconhece este convite, ignore esta mensagem.</p>`})});
  const text=await response.text();
  if(!response.ok)throw new Error(`O Resend recusou o envio (${response.status}). Nenhum acesso foi concedido.`);
  const body=JSON.parse(text);if(!body.id)throw new Error('O provedor não confirmou o envio.');return {id:body.id,newAccount:false};
 }
}));