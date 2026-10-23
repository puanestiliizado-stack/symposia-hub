import { z } from 'npm:zod@3.25.76';
import { corsHeaders } from 'npm:@supabase/supabase-js@2.99.1/cors';
export const SITE = 'https://simposio-piteaetdah.com.br';
const Body = z.discriminatedUnion('action', [
 z.object({action:z.literal('list')}),
 z.object({action:z.literal('send'),email:z.string().trim().email().max(254),requestId:z.string().uuid(),confirmed:z.literal(true)}),
 z.object({action:z.literal('resend'),id:z.string().uuid(),confirmed:z.literal(true)}),
 z.object({action:z.literal('cancel'),id:z.string().uuid()}),
 z.object({action:z.enum(['inspect','accept']),token:z.string().regex(/^[a-f0-9]{64}$/),confirmed:z.boolean().optional()}),
]);
export async function hashToken(token:string) {
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
export type Dependencies = {
 user:(token:string)=>Promise<{id:string,email?:string,email_confirmed_at?:string}|null>;
 admin:(id:string)=>Promise<boolean>;
 command:(actor:string,action:string,data:Record<string,unknown>)=>Promise<Record<string,any>>;
 mailReady:()=>Promise<{ready:boolean,reason?:string}>;
 deliver:(email:string,link:string,key:string)=>Promise<{id:string,newAccount:boolean}>;
};
export function makeHandler(d:Dependencies) {
 return async(req:Request)=>{
  const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,'Content-Type':'application/json','Cache-Control':'no-store'}});
  if(req.method==='OPTIONS') return new Response('ok',{headers:corsHeaders});
  if(req.method!=='POST') return reply({error:'Método não permitido'},405);
  try {
   const authorization=req.headers.get('Authorization');
   if(!authorization?.startsWith('Bearer ')) return reply({error:'Entre na sua conta para continuar.'},401);
   const u=await d.user(authorization.slice(7));
   if(!u) return reply({error:'Sessão inválida ou expirada.'},401);
   const parsed=Body.safeParse(await req.json().catch(()=>null));
   if(!parsed.success) return reply({error:'Confira os dados e a confirmação da operação.'},400);
   const b=parsed.data;
   if(b.action==='accept'||b.action==='inspect') {
    if(!u.email_confirmed_at) return reply({error:'Confirme seu e-mail antes de aceitar.'},403);
    if(b.action==='accept'&&b.confirmed!==true) return reply({error:'Confirme explicitamente a aceitação.'},400);
    return reply(await d.command(u.id,b.action,{hash:await hashToken(b.token)}));
   }
   if(!await d.admin(u.id)) return reply({error:'Acesso reservado a administradores.'},403);
   if(b.action==='list') return reply({...await d.command(u.id,'list',{}),mail:await d.mailReady()});
   if(b.action==='cancel') return reply(await d.command(u.id,'cancel',{id:b.id}));
   if(b.action!=='send'&&b.action!=='resend') return reply({error:'Operação inválida.'},400);
   const mail=await d.mailReady();
   if(!mail.ready) return reply({error:mail.reason||'Envio de convites indisponível.'},503);
   const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
   const hash=await hashToken(token);
   const id=b.action==='send'?b.requestId:b.id;
   const prepared=await d.command(u.id,b.action==='send'?'prepare':'resend',{id,hash,...(b.action==='send'?{email:b.email.toLowerCase()}: {})});
   if(prepared.idempotent) return reply({status:prepared.status,idempotent:true});
   try {
    const link=`${SITE}/admin/aceitar-convite#convite=${token}`;
    const sent=await d.deliver(prepared.email,link,`${id}:${hash}`);
    await d.command(u.id,'delivered',{id,hash,provider_id:sent.id,new_account:sent.newAccount});
    return reply({status:'pending',sent:true});
   } catch(error) {
    await d.command(u.id,'failed',{id,hash}).catch(()=>{});
    return reply({error:error instanceof Error?error.message:'Falha no envio; nenhum acesso foi concedido.'},502);
   }
  } catch(error) {
   const message=error instanceof Error?error.message:'Não foi possível concluir. Tente novamente.';
   return reply({error:message},message.includes('42501')?403:400);
  }
 };
}