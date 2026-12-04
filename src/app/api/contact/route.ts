/**
 * POST /api/contact: validates a contact form submission and emails it to the
 * business, with a confirmation to the customer.
 *
 * Spam protection:
 * - Honeypot: a hidden `website` field only bots fill in.
 * - Minimum fill time: submissions under 3 seconds after the form loaded.
 * - Rate limit: 5 per IP per 10 minutes. This is in memory, so on Vercel it is
 *   per serverless instance; add a Vercel Firewall rule for a global limit.
 *
 * Detected bots get a normal-looking success response and nothing is sent, so
 * they don't learn to adjust.
 */
import { NextRequest, NextResponse } from 'next/server';
import { sendContactFormEmails, EmailData } from '@/lib/sendgrid';

const HONEYPOT_FIELD = 'website';
const MIN_FILL_TIME_MS = 3_000;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_TRACKED_IPS = 5_000;

const MAX_LENGTHS: Record<string, number> = {
  firstName: 100,
  lastName: 100,
  email: 254,
  phone: 30,
  street: 200,
  city: 100,
  state: 50,
  zip: 20,
  vehicle: 150,
  description: 5_000,
};
const REQUIRED_FIELDS = ['firstName', 'lastName', 'email', 'street', 'city', 'state', 'zip', 'description'];
const MAX_AVAILABILITY_SLOTS = 14;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUCCESS_MESSAGE = 'Thank you for your inquiry! We will get back to you within 24 hours.';

const submissionsByIp = new Map<string, number[]>();

/**
 * Records a submission from `ip` and reports whether it is over the limit.
 * Prunes idle IPs once the map grows large so memory stays bounded.
 */
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (submissionsByIp.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  const limited = recent.length >= RATE_LIMIT_MAX;
  if (!limited) recent.push(now);
  submissionsByIp.set(ip, recent);

  if (submissionsByIp.size > RATE_LIMIT_MAX_TRACKED_IPS) {
    for (const [key, times] of submissionsByIp) {
      if (times.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) submissionsByIp.delete(key);
    }
  }
  return limited;
}

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

function looksLikeBot(body: Record<string, unknown>): boolean {
  const honeypot = body[HONEYPOT_FIELD];
  if (typeof honeypot === 'string' && honeypot !== '') return true;
  const startedAt = Number(body.startedAt);
  return !Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_TIME_MS;
}

/**
 * Checks field types, lengths, required fields and email format, and builds the
 * email payload from known fields only. Returns an error message on failure.
 */
function parseSubmission(body: Record<string, unknown>): EmailData | string {
  for (const [field, max] of Object.entries(MAX_LENGTHS)) {
    const value = body[field];
    if (value === undefined || value === null) continue;
    if (typeof value !== 'string') return `Invalid value for ${field}`;
    if (value.length > max) return `${field} is too long`;
  }

  const missing = REQUIRED_FIELDS.filter(
    (field) => typeof body[field] !== 'string' || (body[field] as string).trim() === ''
  );
  if (missing.length > 0) return `Missing required fields: ${missing.join(', ')}`;

  if (!EMAIL_PATTERN.test(body.email as string)) return 'Invalid email format';

  const rawAvailability = Array.isArray(body.availability) ? body.availability : [];
  if (rawAvailability.length > MAX_AVAILABILITY_SLOTS) return 'Too many availability slots';
  const availability = rawAvailability
    .filter(
      (slot): slot is { day: string; start: string; end: string } =>
        !!slot &&
        typeof slot === 'object' &&
        typeof slot.day === 'string' && slot.day.length <= 20 &&
        typeof slot.start === 'string' && slot.start.length <= 10 &&
        typeof slot.end === 'string' && slot.end.length <= 10
    )
    .map(({ day, start, end }) => ({ day, start, end }));

  return {
    firstName: body.firstName as string,
    lastName: body.lastName as string,
    email: body.email as string,
    phone: (body.phone as string | undefined) || undefined,
    street: body.street as string,
    city: body.city as string,
    state: body.state as string,
    zip: body.zip as string,
    vehicle: (body.vehicle as string | undefined) || undefined,
    description: body.description as string,
    availability,
  };
}

/**
 * Handles a submission. Responds 200 if at least one of the two emails was
 * sent. If the customer's confirmation failed, the message doesn't promise one.
 */
export async function POST(request: NextRequest) {
  try {
    if (isRateLimited(getClientIp(request))) {
      return NextResponse.json(
        { error: 'Too many submissions. Please try again later or call us at (925) 262-6058.', success: false },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    if (looksLikeBot(body)) {
      return NextResponse.json({ message: SUCCESS_MESSAGE, success: true });
    }

    const formData = parseSubmission(body);
    if (typeof formData === 'string') {
      return NextResponse.json({ error: formData }, { status: 400 });
    }

    console.log('Contact form submission received:', {
      timestamp: new Date().toISOString(),
      hasPhone: Boolean(formData.phone),
      availabilitySlots: formData.availability?.length ?? 0,
    });

    const { businessEmail, customerEmail } = await sendContactFormEmails(formData);

    console.log('Email sending results:', {
      businessEmail: businessEmail.success ? 'Sent' : `Failed: ${businessEmail.error}`,
      customerEmail: customerEmail.success ? 'Sent' : `Failed: ${customerEmail.error}`,
      businessMessageId: businessEmail.messageId,
      customerMessageId: customerEmail.messageId,
    });

    if (!businessEmail.success && !customerEmail.success) {
      return NextResponse.json(
        { error: 'Failed to send emails. Please try again or contact us directly.', success: false },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: customerEmail.success
        ? SUCCESS_MESSAGE
        : 'Thank you for your inquiry! We received your message and will respond soon.',
      success: true,
      emailsSent: { business: businessEmail.success, customer: customerEmail.success },
    });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Internal server error. Please try again later.', success: false },
      { status: 500 }
    );
  }
}
