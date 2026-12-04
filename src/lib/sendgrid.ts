/**
 * SendGrid email delivery for contact form submissions.
 *
 * Requires SENDGRID_API_KEY, BUSINESS_EMAIL and FROM_EMAIL. FROM_EMAIL must be
 * a sender verified in SendGrid, so there is deliberately no fallback.
 */
import sgMail, { MailDataRequired } from '@sendgrid/mail';
import { emailTemplates } from './emailTemplates';

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export interface EmailData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  vehicle?: string;
  description: string;
  availability?: Array<{
    day: string;
    start: string;
    end: string;
  }>;
}

interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/** Returns the named environment variable, or throws if it isn't set. */
function requireEnv(name: 'SENDGRID_API_KEY' | 'FROM_EMAIL'): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} not configured`);
  }
  return value;
}

/**
 * Sends one email from the business sender address. Never throws: failures
 * are logged and returned as `{ success: false }`.
 */
async function send(
  label: string,
  message: Omit<MailDataRequired, 'from'>
): Promise<SendEmailResult> {
  try {
    requireEnv('SENDGRID_API_KEY');
    const [response] = await sgMail.send({
      ...message,
      from: { email: requireEnv('FROM_EMAIL'), name: 'Tri-Valley Auto Detailing' },
    } as MailDataRequired);
    return { success: true, messageId: response.headers['x-message-id'] as string };
  } catch (error) {
    console.error(`Error sending ${label}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/** Emails the business owner the full submission, with reply-to set to the customer. */
async function sendBusinessNotification(formData: EmailData): Promise<SendEmailResult> {
  const to = process.env.BUSINESS_EMAIL;
  if (!to) {
    console.error('Error sending business notification: BUSINESS_EMAIL not configured');
    return { success: false, error: 'BUSINESS_EMAIL not configured' };
  }
  return send('business notification', {
    to,
    replyTo: formData.email,
    ...emailTemplates.businessNotification(formData),
  });
}

/** Emails the customer a confirmation that their request was received. */
function sendCustomerConfirmation(formData: EmailData): Promise<SendEmailResult> {
  return send('customer confirmation', {
    to: formData.email,
    ...emailTemplates.customerConfirmation(formData),
  });
}

/** Sends the business notification and customer confirmation in parallel. */
export async function sendContactFormEmails(formData: EmailData): Promise<{
  businessEmail: SendEmailResult;
  customerEmail: SendEmailResult;
}> {
  const [businessEmail, customerEmail] = await Promise.all([
    sendBusinessNotification(formData),
    sendCustomerConfirmation(formData),
  ]);
  return { businessEmail, customerEmail };
}
