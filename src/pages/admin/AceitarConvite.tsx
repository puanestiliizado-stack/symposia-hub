import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { invitationRequest } from '@/lib/adminInvitations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

type Details={email:string;new_account:boolean;expires_at:string};
export default function AceitarConvite(){
 const navigate=useNavigate();
 const [token]=useState(()=>new URLSearchParams(window.location.search).get('convite')||new URLSearchParams(window.location.hash.slice(1)).get('convite')||sessionStorage.getItem('admin-invite-token')||'');
 const [details,setDetails]=useState<Details|null>(null);
 const [signedIn,setSignedIn]=useState(false);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [accepted,setAccepted]=useState(false);
 useEffect(()=>{
  let active=true;
  if(token)sessionStorage.setItem('admin-invite-token',token);
  const cleanQuery=new URLSearchParams(window.location.search);cleanQuery.delete('convite');
  history.replaceState(null,'',window.location.pathname+(cleanQuery.size?'?'+cleanQuery.toString():'')+window.location.hash);
  const check=async()=>{
   try {
    if(!token)throw new Error('O link de convite está ausente ou inválido. Solicite um novo convite.');
    // getSession awaits Auth initialization and callback consumption before querying the verified user.
    await supabase.auth.getSession();
    const {data:{user},error:authError}=await supabase.auth.getUser();
    history.replaceState(null,'',window.location.pathname);
    if(!active)return;
    setSignedIn(Boolean(user&&!authError));
    if(user&&!authError){const info=await invitationRequest<Details>({action:'inspect',token});if(active)setDetails(info);}
   }catch(e){if(active)setError(e instanceof Error?e.message:'Convite indisponível.');}
   finally{if(active)setLoading(false);}
  };
  void check();
  const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{setTimeout(()=>{if(active)void check();},0);});
  return()=>{active=false;subscription.unsubscribe();};
 },[token]);
 const submit=async(e:React.FormEvent)=>{
  e.preventDefault();setLoading(true);setError('');
  try{
   if(!signedIn){const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;setPassword('');return;}
   if(!details||!accepted)throw new Error('Confirme que deseja aceitar o acesso administrativo.');
   if(details.new_account){if(password.length<8||password!==confirm)throw new Error('Use uma senha de pelo menos 8 caracteres e confirme-a.');const {error}=await supabase.auth.updateUser({password});if(error)throw error;}
   await invitationRequest({action:'accept',token,confirmed:true});
   sessionStorage.removeItem('admin-invite-token');navigate('/admin',{replace:true});
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível aceitar o convite.');}
  finally{setLoading(false);}
 };
 return <main className="min-h-screen bg-background px-4 py-12"><section className="mx-auto max-w-lg space-y-6">
  <h1 className="text-2xl font-semibold">Aceitar convite administrativo</h1>
  <p className="text-muted-foreground">Acesso às edições II e III, dados de participantes, pagamentos e certificados.</p>
  {error&&<p role="alert" className="text-destructive break-words">{error}</p>}
  {loading&&<p role="status">Verificando...</p>}
  <form onSubmit={submit} className="space-y-4">
   {!signedIn&&token&&<><p>Entre com o e-mail que recebeu o convite. Para uma conta nova, abra primeiro o link de confirmação recebido.</p><Label htmlFor="invite-email">E-mail</Label><Input id="invite-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/><Label htmlFor="invite-password">Senha</Label><Input id="invite-password" type="password" required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/></>}
   {details&&<><p className="break-all">Conta convidada: <strong>{details.email}</strong></p><p className="text-sm text-muted-foreground">Validade: {new Date(details.expires_at).toLocaleString('pt-BR')}</p>
    {details.new_account&&<><Label htmlFor="invite-new-password">Crie sua senha</Label><Input id="invite-new-password" type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/><Label htmlFor="invite-confirm">Confirme a senha</Label><Input id="invite-confirm" type="password" required value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="new-password"/></>}
    <div className="flex gap-3"><Checkbox id="invite-accept" checked={accepted} onCheckedChange={v=>setAccepted(v===true)}/><Label htmlFor="invite-accept">Aceito assumir o acesso administrativo completo às duas edições e tratar os dados com responsabilidade.</Label></div>
   </>}
   <Button type="submit" disabled={loading||signedIn&&(!details||!accepted)||!token}>{signedIn?'Aceitar acesso administrativo':'Entrar para revisar convite'}</Button>
  </form>
  {signedIn&&<Button variant="outline" disabled={loading} onClick={async()=>{setDetails(null);setError('');await supabase.auth.signOut();}}>Sair e usar outra conta</Button>}
  <Button variant="ghost" onClick={()=>{sessionStorage.removeItem('admin-invite-token');navigate('/');}}>Voltar ao site</Button>
 </section></main>;
}