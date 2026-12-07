import { randomUUID } from 'node:crypto';
import { sendSmtp } from '../src/lib/smtp.js';
import { env, smtpConfigured } from '../src/lib/env.js';

// Run only in an authorized environment with existing CO-WORK SMTP secrets.
// Explicit recipient and confirmation are mandatory; no default destination.
async function main() {
  const recipient = process.env['COWORK_SMTP_PROBE_RECIPIENT'];
  if (process.env['COWORK_SMTP_PROBE_APPROVED'] !== 'true' || !recipient || !smtpConfigured()) {
    console.error('SMTP probe blocked: approved recipient and SMTP configuration required');
    process.exitCode = 2;
    return;
  }
  const id = randomUUID();
  await sendSmtp({host:env.smtpHost,port:env.smtpPort,user:env.smtpUser,password:env.smtpPassword,secure:env.smtpSecure},
    env.notificationFrom,recipient,'CO-WORK SMTP verification '+id,'<p>Authorized SMTP verification '+id+'</p>');
  console.log(JSON.stringify({probeId:id,acceptedBySmtp:true,inboxReceiptVerified:false}));
}
main().catch(()=>{console.error('SMTP probe failed');process.exitCode=1;});
