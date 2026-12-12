import { env, smtpConfigured } from './env.js';
import { sendSmtp } from './smtp.js';

type Delivery = (config: Parameters<typeof sendSmtp>[0], from: string, to: string, subject: string, html: string) => Promise<void>;
export type NotificationResult = 'sent' | 'skipped' | 'failed';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const mailbox = (value: string) => value.length <= 254 && /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+$/.test(value);

export function coworkSmtpConfigured(tenant: string): boolean {
  return env.coworkApiOnly && uuid.test(tenant) &&
    tenant.toLowerCase() === env.coworkTenantId.trim().toLowerCase() &&
    tenant.toLowerCase() === env.coworkSmtpTenantId.trim().toLowerCase() &&
    smtpConfigured() && mailbox(env.notificationFrom) && mailbox(env.coworkSmtpRecipient);
}

// No legacy admin mailbox fallback, request data, or external CRM.
// Destination is fixed by the operator for the same DB-bound tenant.
export async function sendNotification(tenant: string, duplicate: boolean, deliver: Delivery = sendSmtp): Promise<NotificationResult> {
  if (duplicate || !coworkSmtpConfigured(tenant)) return 'skipped';
  try {
    await deliver({host:env.smtpHost,port:env.smtpPort,user:env.smtpUser,password:env.smtpPassword,secure:env.smtpSecure},
      env.notificationFrom,env.coworkSmtpRecipient,'CO-WORK — Nouvelle demande / New inquiry',
      '<p>Une nouvelle demande est disponible dans votre espace administratif sécurisé.</p><p>A new inquiry is available in your secure administration area.</p>');
    return 'sent';
  } catch { return 'failed'; }
}
