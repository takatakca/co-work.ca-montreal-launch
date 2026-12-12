// Environment access + derived feature flags. Never expose secret values.
export const env = {
  nodeEnv: process.env['NODE_ENV'] ?? 'development',
  port: Number(process.env['PORT'] ?? 8787),
  databaseUrl: process.env['DATABASE_URL'] ?? '',
  // Opt-in, server-only, dedicated limited-privilege TAKATAK V1 CO-WORK role.
  coworkDatabaseUrl: process.env['COWORK_DATABASE_URL'] ?? '',
  coworkTenantId: process.env['COWORK_TENANT_ID'] ?? '',
  coworkAuthProjectRef: process.env['COWORK_AUTH_PROJECT_REF'] ?? '',
  // When true, expose ONLY isolated CO-WORK tenant API routes.
  coworkApiOnly: process.env['COWORK_API_ONLY'] === 'true',
  // Explicit reverse-proxy networks only, never trust arbitrary forwarded IPs.
  // Leave empty until the actual Coolify proxy IP/CIDRs are verified.
  coworkTrustedProxyCidrs: (process.env['COWORK_TRUSTED_PROXY_CIDRS'] ?? '')
    .split(',').map((x) => x.trim()).filter(Boolean),
  supabaseUrl: process.env['SUPABASE_URL'] ?? '',
  supabaseAnonKey: process.env['SUPABASE_ANON_KEY'] ?? '',
  supabaseJwt: process.env['SUPABASE_JWT_SECRET_OR_JWKS_URL'] ?? '',
  frontendUrl: process.env['FRONTEND_URL'] ?? 'https://co-work.ca',
  extraOrigins: (process.env['EXTRA_ALLOWED_ORIGINS'] ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  adminEmails: (process.env['ADMIN_EMAILS'] ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
  // Owner-approved notification destination for this dedicated tenant only.
  coworkSmtpTenantId: process.env['COWORK_SMTP_TENANT_ID'] ?? '',
  coworkSmtpRecipient: process.env['COWORK_SMTP_RECIPIENT'] ?? '',
  openaiApiKey: process.env['OPENAI_API_KEY'] ?? '',
  smtpHost: process.env['SMTP_HOST'] ?? '',
  smtpPort: Number(process.env['SMTP_PORT'] ?? 587),
  smtpUser: process.env['SMTP_USER'] ?? '',
  smtpPassword: process.env['SMTP_PASSWORD'] ?? '',
  smtpSecure: process.env['SMTP_SECURE'] === 'true',
  notificationFrom: process.env['NOTIFICATION_FROM_EMAIL'] ?? '',
  googleCalendarClientId: process.env['GOOGLE_CALENDAR_CLIENT_ID'] ?? '',
  crmWebhookUrl: process.env['CRM_WEBHOOK_URL'] ?? '',
  stripeSecretKey: process.env['STRIPE_SECRET_KEY'] ?? '',
};

export const isProd = env.nodeEnv === 'production';

export const smtpConfigured = () => Boolean(env.smtpHost && env.smtpUser && env.smtpPassword && env.notificationFrom && Number.isInteger(env.smtpPort) && env.smtpPort > 0 && env.smtpPort <= 65535);

export const featureFlags = () => ({
  aiSearchEnabled: true,
  voiceSearchEnabled: true,
  bookingRequestsEnabled: Boolean(env.databaseUrl),
  leadCaptureEnabled: Boolean(env.databaseUrl),
  emailNotificationsEnabled: smtpConfigured(),
  calendarIntegrationEnabled: Boolean(env.googleCalendarClientId),
  crmIntegrationEnabled: Boolean(env.crmWebhookUrl),
  paymentsEnabled: false,
  aiProviderConfigured: Boolean(env.openaiApiKey),
});

export const allowedOrigins = () => {
  const base = [env.frontendUrl, ...env.extraOrigins];
  if (!isProd) base.push('http://localhost:8080', 'http://localhost:3000');
  return base.filter(Boolean);
};
