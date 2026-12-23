import type { Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { coworkSmtpConfigured, sendNotification, type NotificationResult } from './cowork-notify.js';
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
 return tx.$executeRaw`UPDATE cowork.smtp_outbox SET state=${state},lease_token=null,lease_until=null,next_attempt_at=now()+(${delay}::int * interval '1 second') WHERE tenant_id=${tenant}::uuid AND id=${lease.id}::uuid AND state='leased' AND lease_token=${lease.lease_token}::uuid AND lease_until>clock_timestamp()`;
}
export type ProcessResult = 'unconfigured' | 'idle' | 'sent' | 'retry' | 'dead' | 'stale_lease';
// Caller must supply transactions scoped to the owner-bound tenant; SMTP runs outside the transaction.
// Delivery is at-least-once: a crash after SMTP acceptance but before commit can duplicate a notification.
export async function processOne(
 tenant:string,
 transaction:<T>(fn:(tx:Tx)=>Promise<T>)=>Promise<T>,
 notify:(tenant:string,duplicate:boolean)=>Promise<NotificationResult> = sendNotification,
):Promise<ProcessResult> {
 if(!coworkSmtpConfigured(tenant))return 'unconfigured';
 const lease=await transaction(tx=>claim(tx,tenant));
 if(!lease)return 'idle';
 const result=await notify(tenant,false);
 const changed=await transaction(tx=>finish(tx,tenant,lease,result==='sent'));
 if(changed===0)return 'stale_lease';
 if(changed!==1)throw new Error('CO-WORK outbox unexpected completion count');
 return result==='sent'?'sent':lease.attempts>=8?'dead':'retry';
}
