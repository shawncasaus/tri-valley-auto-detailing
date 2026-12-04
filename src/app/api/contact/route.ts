import { NextRequest, NextResponse } from 'next/server';
import { sendContactFormEmails, EmailData } from '@/lib/sendgrid';

// --- Spam protection -------------------------------------------------------

// Hidden form field that real users never see or fill in. Bots that auto-fill
// every input will populate it.
const HONEYPOT_FIELD = 'website';

// Humans can't fill out this form in under a few seconds.
const MIN_FILL_TIME_MS = 3_000;

// Per-IP rate limit. Note: this lives in memory, so on Vercel it is per
// serverless instance rather than global. It stops simple floods; for a hard
// global limit, add a Vercel WAF rate-limit rule on /api/contact.
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const submissionsByIp = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (submissionsByIp.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );

  if (recent.length >= RATE_LIMIT_MAX) {
    submissionsByIp.set(ip, recent);
    return true;
  }

  recent.push(now);
  submissionsByIp.set(ip, recent);

  // Keep the map from growing without bound.
  if (submissionsByIp.size > 5_000) {
    for (const [key, times] of submissionsByIp) {
      if (times.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) {
        submissionsByIp.delete(key);
      }
    }
  }

  return false;
}

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

// Respond to detected bots as if the submission worked, so they don't learn
// to adjust. Nothing is sent.
function fakeSuccess() {
  return NextResponse.json(
    {
      message: 'Thank you for your inquiry! We will get back to you within 24 hours.',
      success: true,
    },
    { status: 200 }
  );
}

// --- Validation --------------------------------------------------------------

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

// -----------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  try {
    if (isRateLimited(getClientIp(request))) {
      return NextResponse.json(
        { error: 'Too many submissions. Please try again later or call us at (925) 262-6058.', success: false },
        { status: 429 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    // Bot checks
    if (typeof body[HONEYPOT_FIELD] === 'string' && body[HONEYPOT_FIELD] !== '') {
      return fakeSuccess();
    }
    const startedAt = Number(body.startedAt);
    if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_TIME_MS) {
      return fakeSuccess();
    }

    // Field type and length checks
    for (const [field, max] of Object.entries(MAX_LENGTHS)) {
      const value = body[field];
      if (value === undefined || value === null) continue;
      if (typeof value !== 'string') {
        return NextResponse.json({ error: `Invalid value for ${field}` }, { status: 400 });
      }
      if (value.length > max) {
        return NextResponse.json({ error: `${field} is too long` }, { status: 400 });
      }
    }

    const missingFields = REQUIRED_FIELDS.filter(
      (field) => typeof body[field] !== 'string' || (body[field] as string).trim() === ''
    );
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email as string)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    const rawAvailability = Array.isArray(body.availability) ? body.availability : [];
    if (rawAvailability.length > MAX_AVAILABILITY_SLOTS) {
      return NextResponse.json({ error: 'Too many availability slots' }, { status: 400 });
    }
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

    // Only pass known fields through to the email layer.
    const formData: EmailData = {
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

    // Log the submission for debugging
    console.log('Contact form submission:', {
      timestamp: new Date().toISOString(),
      customerInfo: {
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone || 'Not provided',
        location: `${formData.street}, ${formData.city}, ${formData.state} ${formData.zip}`,
        vehicle: formData.vehicle || 'Not specified',
        description: formData.description,
        availability: formData.availability
      }
    });

    // Send emails via SendGrid
    const emailResults = await sendContactFormEmails(formData);

    // Check if emails were sent successfully
    const businessEmailSent = emailResults.businessEmail.success;
    const customerEmailSent = emailResults.customerEmail.success;

    if (!businessEmailSent && !customerEmailSent) {
      console.error('Both emails failed to send:', {
        businessError: emailResults.businessEmail.error,
        customerError: emailResults.customerEmail.error
      });

      return NextResponse.json(
        {
          error: 'Failed to send emails. Please try again or contact us directly.',
          success: false
        },
        { status: 500 }
      );
    }

    // Log email results
    console.log('Email sending results:', {
      businessEmail: businessEmailSent ? 'Sent' : `Failed: ${emailResults.businessEmail.error}`,
      customerEmail: customerEmailSent ? 'Sent' : `Failed: ${emailResults.customerEmail.error}`,
      businessMessageId: emailResults.businessEmail.messageId,
      customerMessageId: emailResults.customerEmail.messageId
    });

    // Return success even if only one email was sent
    const message = businessEmailSent && customerEmailSent
      ? 'Thank you for your inquiry! We will get back to you within 24 hours.'
      : businessEmailSent
        ? 'Thank you for your inquiry! We received your message and will respond soon.'
        : 'Thank you for your inquiry! We will get back to you within 24 hours.';

    return NextResponse.json(
      {
        message,
        success: true,
        emailsSent: {
          business: businessEmailSent,
          customer: customerEmailSent
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Contact form error:', error);

    return NextResponse.json(
      {
        error: 'Internal server error. Please try again later.',
        success: false
      },
      { status: 500 }
    );
  }
}

// Handle other HTTP methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}
