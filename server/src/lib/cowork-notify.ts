import { env, smtpConfigured } from './env.js';
import { sendSmtp } from './smtp.js';

type Delivery = (config: Parameters<typeof sendSmtp>[0], from: string, to: string, subject: string, html: string) => Promise<void>;

// No legacy Prisma client, customer data, request category or external CRM.
export async function sendNotification(duplicate: boolean, deliver: Delivery = sendSmtp): Promise<'sent'|'skipped'|'failed'> {
  const recipient = env.adminEmails[0];
  if (duplicate || !recipient || !smtpConfigured()) return 'skipped';
  try {
    await deliver({host:env.smtpHost,port:env.smtpPort,user:env.smtpUser,password:env.smtpPassword,secure:env.smtpSecure},
      env.notificationFrom,recipient,'CO-WORK — Nouvelle demande / New inquiry',
      '<p>Une nouvelle demande est disponible dans votre espace administratif sécurisé.</p><p>A new inquiry is available in your secure administration area.</p>');
    return 'sent';
  } catch { return 'failed'; }
}
