// Notification dispatch. When RESEND_API_KEY is missing we log the intent
// instead of failing the originating request.
import { env } from './env.js';
import { prisma } from './prisma.js';

type Notify = { type: string; recipient: string; subject: string; html: string };

export async function sendNotification({ type, recipient, subject, html }: Notify) {
  if (!env.resendApiKey || !env.notificationFrom) {
    await safeLog({ type, recipient, subject, status: 'setup_required', provider: 'resend' });
    return { sent: false, reason: 'setup_required' as const };
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: env.notificationFrom, to: [recipient], subject, html }),
    });
    if (!res.ok) throw new Error(`Resend responded ${res.status}`);
    await safeLog({ type, recipient, subject, status: 'sent', provider: 'resend' });
    return { sent: true as const };
  } catch (e) {
    await safeLog({
      type,
      recipient,
      subject,
      status: 'failed',
      provider: 'resend',
      error: (e as Error).message,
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
