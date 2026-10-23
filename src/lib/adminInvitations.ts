import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
export interface Invitation { id:string; email:string; status:string; expires_at:string; created_at:string; invited_by:string; attempts:number }
export interface InvitationList { admins:{id:string,email:string}[]; invitations:Invitation[]; mail:{ready:boolean;auth?:boolean;existing?:boolean;reason?:string} }
export async function invitationRequest<T>(body:Record<string,unknown>):Promise<T> {
 const {data,error}=await supabase.functions.invoke('admin-invitations',{body});
 if(error) {
  if(error instanceof FunctionsHttpError) {
   const text=await error.context.text();
   let detail;try{detail=JSON.parse(text).error;}catch{detail=null;}
   throw new Error(detail||'Não foi possível concluir a solicitação.');
  }
  throw new Error(error.message);
 }
 if(data?.error)throw new Error(data.error);
 return data as T;
}