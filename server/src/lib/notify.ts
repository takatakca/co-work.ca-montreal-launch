// SMTP-only notification dispatch; never log credentials or provider responses.
import { env, smtpConfigured } from './env.js';
import { sendSmtp } from './smtp.js';
import { prisma } from './prisma.js';

type Notify = { type: string; recipient: string; subject: string; html: string };

export async function sendNotification({ type, recipient, subject, html }: Notify) {
  if (!smtpConfigured()) {
    await safeLog({ type, recipient, subject, status: 'setup_required', provider: 'smtp' });
    return { sent: false, reason: 'setup_required' as const };
  }
  try {
    await sendSmtp({ host: env.smtpHost, port: env.smtpPort, user: env.smtpUser,
      password: env.smtpPassword, secure: env.smtpSecure }, env.notificationFrom, recipient, subject, html);
    await safeLog({ type, recipient, subject, status: 'sent', provider: 'smtp' });
    return { sent: true as const };
  } catch {
    await safeLog({
      type,
      recipient,
      subject,
      status: 'failed',
      provider: 'smtp',
      error: 'SMTP delivery failed',
    });
    return { sent: false, reason: 'failed' as const };
  }
}

export async function forwardToCrm(type: string, payload: unknown) {
  if (!env.crmWebhookUrl) return { sent: false, reason: 'setup_required' as const };
  try {
    await fetch(env.crmWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, payload }),
    });
    return { sent: true as const };
  } catch {
    return { sent: false, reason: 'failed' as const };
  }
}

async function safeLog(data: {
  type: string;
  recipient: string;
  subject: string;
  status: 'sent' | 'failed' | 'skipped' | 'setup_required';
  provider: string;
  error?: string;
}) {
  try {
    await prisma.notificationLog.create({ data });
  } catch {
    // Notification logging must never break the originating request.
  }
}

export function adminRecipient(): string {
  // No email is required for a workspace inquiry; absent admin recipient means
  // a notification is not sent while database lead storage still proceeds.
  return env.adminEmails[0] ?? '';
}
