import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { ApiError } from '../lib/errors.js';
import { localSearch, type Lang } from '../lib/knowledgebase.js';
import { env, featureFlags } from '../lib/env.js';
import { adminRecipient, forwardToCrm, sendNotification } from '../lib/notify.js';

const honeypot = z.string().max(0).optional().or(z.literal(''));

const leadSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().nullable(),
  company: z.string().trim().max(150).optional().nullable(),
  teamSize: z.string().trim().max(50).optional().nullable(),
  workspaceInterest: z.string().trim().max(80).optional().nullable(),
  preferredNeighborhood: z.string().trim().max(80).optional().nullable(),
  message: z.string().trim().max(2000).optional().nullable(),
  language: z.enum(['en', 'fr']).default('en'),
  sourcePage: z.string().trim().max(300).optional().nullable(),
  website: honeypot,
});

const bookingSchema = z.object({
  requestType: z.enum([
    'day_pass',
    'meeting_room',
    'tour',
    'private_office',
    'event_space',
    'virtual_office',
    'membership',
  ]),
  locationId: z.string().max(60).optional().nullable(),
  productId: z.string().max(60).optional().nullable(),
  roomId: z.string().max(60).optional().nullable(),
  preferredDate: z.string().datetime().optional().nullable(),
  preferredStartTime: z.string().max(20).optional().nullable(),
  preferredEndTime: z.string().max(20).optional().nullable(),
  guests: z.number().int().min(1).max(500).optional().nullable(),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().nullable(),
  company: z.string().trim().max(150).optional().nullable(),
  message: z.string().trim().max(2000).optional().nullable(),
  language: z.enum(['en', 'fr']).default('en'),
  website: honeypot,
});

const aiSchema = z.object({
  query: z.string().trim().min(2).max(500),
  language: z.enum(['en', 'fr']).default('en'),
  sessionId: z.string().trim().max(80).optional(),
  pageContext: z.string().trim().max(200).optional(),
});

const contactSchema = z.object({
  name: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(255),
  message: z.string().trim().min(1).max(2000),
  language: z.enum(['en', 'fr']).default('en'),
  website: honeypot,
});

function parse<T extends z.ZodTypeAny>(schema: T, body: unknown): z.infer<T> {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(422, 'validation_error', 'Invalid request body', result.error.flatten());
  }
  return result.data;
}

export async function publicRoutes(app: FastifyInstance) {
  app.get('/api/config/public', async () => {
    const f = featureFlags();
    return {
      aiSearchEnabled: f.aiSearchEnabled,
      voiceSearchEnabled: f.voiceSearchEnabled,
      bookingRequestsEnabled: f.bookingRequestsEnabled,
      paymentsEnabled: f.paymentsEnabled,
      calendarIntegrationEnabled: f.calendarIntegrationEnabled,
      crmIntegrationEnabled: f.crmIntegrationEnabled,
    };
  });

  app.get('/api/public/locations', async () =>
    prisma.location.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      include: { amenities: { include: { amenity: true } }, rooms: { where: { active: true } } },
    }),
  );

  app.get('/api/public/products', async () =>
    prisma.workspaceProduct.findMany({ where: { active: true }, orderBy: { nameEn: 'asc' } }),
  );

  app.get('/api/public/amenities', async () =>
    prisma.amenity.findMany({ where: { active: true }, orderBy: { key: 'asc' } }),
  );

  app.get('/api/public/knowledgebase', async () => {
    const [locations, products, amenities] = await Promise.all([
      prisma.location.findMany({ where: { active: true } }),
      prisma.workspaceProduct.findMany({ where: { active: true } }),
      prisma.amenity.findMany({ where: { active: true } }),
    ]);
    return { locations, products, amenities, generatedAt: new Date().toISOString() };
  });

  app.get('/api/public/integrations/status', async () => {
    const f = featureFlags();
    const item = (
      key: string,
      label: string,
      status: 'active' | 'setup_required' | 'disabled' | 'coming_soon',
      description: string,
    ) => ({ key, label, status, clientVisible: true, description });

    return {
      items: [
        item('ai', 'AI workspace matching', 'active', 'Plain-language matching for workspace type, team size, budget and neighborhood.'),
        item('voice', 'Voice search', 'active', 'Browser speech-to-text and read-aloud where supported.'),
        item('leadCapture', 'Lead capture', f.leadCaptureEnabled ? 'active' : 'setup_required', 'Enquiries are stored and routed to the Montreal team.'),
        item('bookingRequests', 'Booking requests', f.bookingRequestsEnabled ? 'active' : 'setup_required', 'Request-based workflow. Our team confirms availability manually.'),
        item('calendar', 'Calendar scheduling', f.calendarIntegrationEnabled ? 'active' : 'setup_required', 'Google Calendar sync for tours and meeting rooms.'),
        item('crm', 'CRM notifications', f.crmIntegrationEnabled ? 'active' : 'setup_required', 'Forward new leads and requests to your CRM webhook.'),
        item('emailNotifications', 'Email notifications', f.emailNotificationsEnabled ? 'active' : 'setup_required', 'Email alerts to staff for new leads and requests.'),
        item('payments', 'Online payments', 'coming_soon', 'Card payments are not enabled. Nothing is charged online today.'),
        item('adminDashboard', 'Admin pipeline', 'active', 'Staff-only lead and request pipeline with role checks.'),
      ],
    };
  });

  app.post('/api/leads', async (request, reply) => {
    const data = parse(leadSchema, request.body);
    if (data.website) return reply.status(202).send({ ok: true }); // honeypot

    const { website: _hp, ...fields } = data;
    const lead = await prisma.workspaceLead.create({ data: fields });

    await sendNotification({
      type: 'lead.created',
      recipient: adminRecipient(),
      subject: `New workspace lead — ${lead.firstName} ${lead.lastName}`,
      html: `<p>${lead.email} · ${lead.workspaceInterest ?? 'no interest set'} · ${lead.preferredNeighborhood ?? 'no neighborhood'}</p>`,
    });
    await forwardToCrm('lead.created', { id: lead.id, email: lead.email });

    return reply.status(201).send({ id: lead.id, status: lead.status });
  });

  app.post('/api/booking-requests', async (request, reply) => {
    const data = parse(bookingSchema, request.body);
    if (data.website) return reply.status(202).send({ ok: true });

    const { website: _hp, language: _lang, preferredDate, ...fields } = data;
    const booking = await prisma.bookingRequest.create({
      data: { ...fields, preferredDate: preferredDate ? new Date(preferredDate) : null },
    });

    await sendNotification({
      type: 'booking_request.created',
      recipient: adminRecipient(),
      subject: `New ${booking.requestType} request — ${booking.firstName} ${booking.lastName}`,
      html: `<p>${booking.email} · ${booking.preferredDate?.toISOString() ?? 'no date'} · ${booking.guests ?? '-'} guests</p>`,
    });

    return reply.status(201).send({
      id: booking.id,
      status: booking.status,
      // Request-based workflow: nothing is confirmed or reserved at this point.
      message: 'Request received. Our team reviews availability and follows up before anything is finalized.',
    });
  });

  app.post('/api/contact', async (request, reply) => {
    const data = parse(contactSchema, request.body);
    if (data.website) return reply.status(202).send({ ok: true });

    const [firstName, ...rest] = data.name.split(' ');
    const lead = await prisma.workspaceLead.create({
      data: {
        firstName: firstName || data.name,
        lastName: rest.join(' ') || '-',
        email: data.email,
        message: data.message,
        language: data.language,
        sourcePage: 'contact',
      },
    });
    return reply.status(201).send({ id: lead.id });
  });

  app.post('/api/ai/search', async (request) => {
    const data = parse(aiSchema, request.body);
    const language = data.language as Lang;
    const result = localSearch(data.query, language);

    // AI provider augmentation happens server-side only; the key never reaches the browser.
    let answer = result.answer;
    let source: string = result.source;
    if (env.openaiApiKey) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.openaiApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content:
                  'You are the CO WORK.CA Montreal workspace assistant. Be concise and honest: bookings are request-based and confirmed by staff. Never claim a reservation is confirmed or paid.',
              },
              {
                role: 'user',
                content: `Language: ${language}\nQuery: ${data.query}\nMatched options: ${result.recommendations
                  .map((r) => r.label)
                  .join(', ')}`,
              },
            ],
            max_tokens: 220,
          }),
        });
        if (res.ok) {
          const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
          const content = json.choices?.[0]?.message?.content?.trim();
          if (content) {
            answer = content;
            source = 'ai-backend';
          }
        }
      } catch {
        source = 'fallback-local';
      }
    }

    try {
      await prisma.aIConversation.create({
        data: {
          sessionId: data.sessionId ?? 'anonymous',
          language,
          query: data.query,
          detectedIntent: result.detectedIntent,
          recommendedProductType: result.recommendations.find((r) => r.kind === 'product')?.key ?? null,
          resultSummary: answer.slice(0, 500),
        },
      });
    } catch {
      // Analytics logging must not break the search response.
    }

    return {
      answer,
      detectedIntent: result.detectedIntent,
      recommendations: result.recommendations,
      nextActions: result.nextActions,
      confidence: result.confidence,
      source,
    };
  });
}
