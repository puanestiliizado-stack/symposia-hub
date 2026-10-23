import { expect, test } from 'bun:test';
// Isolated model of the singleton row lock used by both role mutations and invitations.
class RoleLock {
 roles=new Set(['first','second']); tail=Promise.resolve();
 async remove(id){let release;const next=new Promise(r=>release=r);const previous=this.tail;this.tail=next;await previous;try{if(this.roles.size<=1)throw Error('last admin');this.roles.delete(id);return true;}finally{release();}}
}
test('concurrent removal cannot remove both final admins',async()=>{const db=new RoleLock();const result=await Promise.allSettled([db.remove('first'),db.remove('second')]);expect(result.filter(r=>r.status==='fulfilled').length).toBe(1);expect(db.roles.size).toBe(1);});
class Invite {
 status='pending';expires=100;email='recipient@example.invalid';inviter=true;role=false;
 accept(email,confirmed,now){if(this.status!=='pending'||now>=this.expires||!this.inviter||!confirmed||email!==this.email)throw Error('denied');this.status='accepted';this.role=true;}
}
test('acceptance single use under simultaneous attempts',async()=>{const i=new Invite();const r=await Promise.allSettled([Promise.resolve().then(()=>i.accept(i.email,true,1)),Promise.resolve().then(()=>i.accept(i.email,true,1))]);expect(r.filter(x=>x.status==='fulfilled').length).toBe(1);expect(i.role).toBe(true);});
for(const kind of ['wrong-recipient','unconfirmed','expired','revoked','cancelled'])test(`isolated ${kind} never grants role`,()=>{const i=new Invite();if(kind==='revoked')i.inviter=false;if(kind==='cancelled')i.status='cancelled';expect(()=>i.accept(kind==='wrong-recipient'?'other@example.invalid':i.email,kind!=='unconfirmed',kind==='expired'?100:1)).toThrow();expect(i.role).toBe(false);});
