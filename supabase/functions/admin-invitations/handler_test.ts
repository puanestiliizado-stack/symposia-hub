import { assertEquals, assertNotEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { makeHandler, hashToken, type Dependencies } from './handler.ts';
const id='11111111-1111-4111-8111-111111111111';
const token='a'.repeat(64);
function fixture(overrides:Partial<Dependencies>={}) {
 const calls:string[]=[];
 const deps:Dependencies={user:async()=>({id,email:'synthetic@example.invalid',email_confirmed_at:'2026-10-23'}),admin:async()=>true,command:async(_,action)=>{calls.push(action);return action==='list'?{admins:[],invitations:[]}:{email:'synthetic@example.invalid'};},mailReady:async()=>({ready:true}),deliver:async()=>({id:'mock-provider',newAccount:false}),...overrides};
 const handler=makeHandler(deps);
 const request=async(body:unknown,auth=true)=>{
  const response=await handler(new Request('https://example.invalid',{method:'POST',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer mock-session'}:{})},body:JSON.stringify(body)}));
  return {status:response.status,body:await response.json()};
 };
 return {request,calls,handler};
}
Deno.test('unauthenticated denied without command',async()=>{const f=fixture();assertEquals((await f.request({action:'list'},false)).status,401);assertEquals(f.calls,[]);});
Deno.test('ordinary user denied',async()=>{const f=fixture({admin:async()=>false});assertEquals((await f.request({action:'list'})).status,403);assertEquals(f.calls,[]);});
Deno.test('admin list allowed and caller id not trusted',async()=>{const f=fixture({command:async(actor)=>{assertEquals(actor,id);return {admins:[],invitations:[]};}});assertEquals((await f.request({action:'list',callerId:'attacker'})).status,200);});
Deno.test('unconfirmed email denied',async()=>{const f=fixture({user:async()=>({id})});assertEquals((await f.request({action:'accept',token,confirmed:true})).status,403);assertEquals(f.calls,[]);});
Deno.test('recipient mismatch denied by transactional authority',async()=>{const f=fixture({command:async()=>{throw new Error('42501: Sign in with the confirmed invited email');}});assertEquals((await f.request({action:'accept',token,confirmed:true})).status,403);});
for(const reason of ['expired','already used','inviter revoked'])Deno.test(`${reason} acceptance rejected`,async()=>{const f=fixture({command:async()=>{throw new Error(`42501: ${reason}`);}});assertEquals((await f.request({action:'accept',token,confirmed:true})).status,403);});
Deno.test('acceptance requires explicit confirmation',async()=>{const f=fixture();assertEquals((await f.request({action:'accept',token})).status,400);assertEquals(f.calls,[]);});
Deno.test('provider failure never activates role or pending state',async()=>{const f=fixture({deliver:async()=>{throw new Error('provider unavailable');}});assertEquals((await f.request({action:'send',email:'synthetic@example.invalid',requestId:id,confirmed:true})).status,502);assertEquals(f.calls,['prepare','failed']);});
Deno.test('provider acceptance followed by persistent confirmation',async()=>{const f=fixture();const r=await f.request({action:'send',email:'synthetic@example.invalid',requestId:id,confirmed:true});assertEquals(r.body.sent,true);assertEquals(f.calls,['prepare','delivered']);});
Deno.test('idempotent request does not send email',async()=>{let sends=0;const f=fixture({command:async()=>({idempotent:true,status:'pending'}),deliver:async()=>{sends++;return {id:'mock',newAccount:false};}});const r=await f.request({action:'send',email:'synthetic@example.invalid',requestId:id,confirmed:true});assertEquals(sends,0);assertEquals(r.body.sent,undefined);});
for(const status of ['sending','failed'])Deno.test(`idempotent ${status} never confirms sent`,async()=>{const f=fixture({command:async()=>({idempotent:true,status}),deliver:async()=>{throw new Error('must not deliver');}});const r=await f.request({action:'send',email:'synthetic@example.invalid',requestId:id,confirmed:true});assertEquals(r.body.status,status);assertEquals(r.body.sent,undefined);});
Deno.test('provider unavailable blocks only sending',async()=>{const f=fixture({mailReady:async()=>({ready:false,reason:'not verified'})});assertEquals((await f.request({action:'send',email:'synthetic@example.invalid',requestId:id,confirmed:true})).status,503);assertEquals((await f.request({action:'cancel',id})).status,200);});
Deno.test('hash is one-way SHA256 and CORS preflight works',async()=>{assertEquals((await hashToken(token)).length,64);assertNotEquals(await hashToken(token),token);const f=fixture();const r=await f.handler(new Request('https://example.invalid',{method:'OPTIONS'}));assertEquals(r.status,200);await r.text();});