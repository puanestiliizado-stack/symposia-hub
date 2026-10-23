import { createClient } from 'npm:@supabase/supabase-js@2';
import { makeHandler } from './handler.ts';
import { deliveryAdapters } from './delivery.ts';
const url=Deno.env.get('SUPABASE_URL');
const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if(!url||!key) throw new Error('Server configuration unavailable');
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const resend=Deno.env.get('RESEND_API_KEY');
const gateway=Deno.env.get('ADMIN_INVITE_RESEND_GATEWAY')==='true';
const gatewayKey=Deno.env.get('LOVABLE_API_KEY');
const delivery=deliveryAdapters({authConfigured:true,resendKey:resend,gatewayKey,gateway,fetcher:fetch,
 account:async email=>{
  const {data:exists,error}=await db.rpc('admin_invite_account_exists',{p_email:email});
  if(error)throw new Error('Não foi possível verificar a conta do destinatário.');
  if(!exists)return {exists:false,pending:false};
  const {data:pending,error:pendingError}=await db.rpc('admin_invite_account_pending',{p_email:email});
  if(pendingError)throw new Error('Não foi possível verificar a confirmação da conta.');
  return {exists:true,pending:Boolean(pending)};
 },
 invite:async(email,redirect)=>{const {data,error}=await db.auth.admin.inviteUserByEmail(email,{redirectTo:redirect});return {id:data.user?.id,error:error?`${error.status||'erro'} ${error.code||'invite_failed'}`:undefined};}
});
Deno.serve(makeHandler({
 user:async token=>{const {data,error}=await db.auth.getUser(token);return error?null:data.user;},
 admin:async id=>{const {data,error}=await db.from('user_roles').select('id').eq('user_id',id).eq('role','admin').maybeSingle();if(error)throw new Error('Falha ao verificar autorização.');return Boolean(data);},
 command:async(actor,action,data)=>{const {data:result,error}=await db.rpc('admin_invite_command',{p_actor:actor,p_action:action,p_data:data});if(error)throw new Error(`${error.code}: ${error.message}`);return result;},
 ...delivery
}));