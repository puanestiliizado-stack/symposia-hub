export interface DeliveryOptions {
 authConfigured:boolean; resendKey?:string; gatewayKey?:string; gateway:boolean;
 account:(email:string)=>Promise<{exists:boolean;pending:boolean}>;
 invite:(email:string,redirect:string)=>Promise<{id?:string;error?:string}>;
 fetcher:typeof fetch;
}
export function deliveryAdapters(o:DeliveryOptions){
 const existingConfigured=Boolean(o.resendKey&&(!o.gateway||o.gatewayKey));
 return {
  mailReady:async()=>({ready:o.authConfigured||existingConfigured,auth:o.authConfigured,existing:existingConfigured,reason:!o.authConfigured&&!existingConfigured?'Envio de convites não configurado.':undefined}),
  deliver:async(email:string,link:string,idempotency:string)=>{
   const account=await o.account(email);
   if(!account.exists||account.pending){
    if(!o.authConfigured)throw new Error('Envio de convite para conta nova indisponível no serviço de autenticação.');
    const result=await o.invite(email,link);
    if(result.error||!result.id)throw new Error(`Autenticação: ${result.error||'o serviço não confirmou o convite'}. Nenhum acesso foi concedido.`);
    return {id:`auth-invite:${result.id}`,newAccount:true};
   }
   if(!existingConfigured)throw new Error('Envio para conta existente indisponível: credencial de envio ausente.');
   const headers:Record<string,string>={'Content-Type':'application/json','Idempotency-Key':idempotency};
   if(o.gateway){headers.Authorization=`Bearer ${o.gatewayKey}`;headers['X-Connection-Api-Key']=o.resendKey||'';}else headers.Authorization=`Bearer ${o.resendKey}`;
   const r=await o.fetcher(`${o.gateway?'https://connector-gateway.lovable.dev/resend':'https://api.resend.com'}/emails`,{method:'POST',headers,body:JSON.stringify({from:'Simpósio Hub <contato@simposio-piteaetdah.com.br>',to:[email],subject:'Convite para administrar o Simpósio Hub',html:`<p>Convite para administrar as edições II e III do Simpósio Hub, incluindo participantes, pagamentos e certificados.</p><p>O acesso depende de e-mail confirmado e aceitação explícita. Validade: sete dias.</p><p><a href="${link}">Revisar e aceitar convite</a></p>`})});
   const text=await r.text();let body;try{body=JSON.parse(text);}catch{body={};}
   // Provider error text can echo URLs/addresses; expose a specific safe code, never the capability.
   if(!r.ok) {const code=typeof body.name==='string'&&/^[a-z_]+$/.test(body.name)?body.name:'provider_error';throw new Error(`Resend (${r.status}, ${code}): envio recusado; nenhum acesso foi concedido.`);}
   if(typeof body.id!=='string'||!body.id)throw new Error('Resend: envio sem confirmação do provedor; nenhum acesso foi concedido.');
   return {id:body.id,newAccount:false};
  }
 };
}