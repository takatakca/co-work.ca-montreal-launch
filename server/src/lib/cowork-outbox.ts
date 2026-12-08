import type { Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { sendNotification } from './cowork-notify.js';
type Tx = Prisma.TransactionClient;
type Lease = { id:string; lease_token:string; attempts:number };
export async function enqueue(tx:Tx, tenant:string, lead:string) {
 await tx.$executeRaw`INSERT INTO cowork.smtp_outbox(tenant_id,lead_id) VALUES (${tenant}::uuid,${lead}::uuid) ON CONFLICT(tenant_id,lead_id) DO NOTHING`;
}
export async function claim(tx:Tx, tenant:string):Promise<Lease|undefined> {
 const token=randomUUID();
 await tx.$executeRaw`UPDATE cowork.smtp_outbox SET state='dead',lease_token=null,lease_until=null WHERE tenant_id=${tenant}::uuid AND state='leased' AND lease_until<=now() AND attempts>=8`;
 const rows=await tx.$queryRaw<Lease[]>`WITH candidate AS (
 SELECT id FROM cowork.smtp_outbox WHERE tenant_id=${tenant}::uuid AND attempts<8 AND
 ((state='pending' AND next_attempt_at<=now()) OR (state='leased' AND lease_until<=now()))
 ORDER BY next_attempt_at,id LIMIT 1 FOR UPDATE SKIP LOCKED
 ) UPDATE cowork.smtp_outbox o SET state='leased',attempts=o.attempts+1,lease_token=${token}::uuid,lease_until=now()+interval '2 minutes'
 FROM candidate WHERE o.id=candidate.id AND o.tenant_id=${tenant}::uuid RETURNING o.id,o.lease_token,o.attempts`;
 return rows[0];
}
export async function finish(tx:Tx,tenant:string,lease:Lease,sent:boolean) {
 const state=sent?'sent':lease.attempts>=8?'dead':'pending';
 const delay=Math.min(3600,30*2**(lease.attempts-1));
 return tx.$executeRaw`UPDATE cowork.smtp_outbox SET state=${state},lease_token=null,lease_until=null,next_attempt_at=now()+(${delay}::int * interval '1 second') WHERE tenant_id=${tenant}::uuid AND id=${lease.id}::uuid AND state='leased' AND lease_token=${lease.lease_token}::uuid`;
}
// Caller must supply transactions scoped to the owner-bound tenant; SMTP runs outside the transaction.
export async function processOne(tenant:string,transaction:<T>(fn:(tx:Tx)=>Promise<T>)=>Promise<T>) {
 const lease=await transaction(tx=>claim(tx,tenant));
 if(!lease)return false;
 const result=await sendNotification(false);
 await transaction(tx=>finish(tx,tenant,lease,result==='sent'));
 return true;
}
