import { debugLog, debugError } from './logger.js';

const DEFAULT_EMAIL_SERVICE_BASE_URL = process.env.EMAIL_SERVICE_URL;
const SUPPORTED_SERVICES = new Set(['brevo', 'nodemailer', 'resend']);

const resolveEmailService = () => {
  const service = (process.env.SEND_MAIL || 'brevo').toLowerCase();

  if (!SUPPORTED_SERVICES.has(service)) {
    throw new Error(`Unsupported SEND_MAIL service: ${service}`);
  }

  return service;
};

const resolveEndpoint = (service) => {
  const raw = process.env.EMAIL_SERVICE_URL || DEFAULT_EMAIL_SERVICE_BASE_URL || '';
  const baseUrl = String(raw).trim().replace(/\/+$/, '');
  return `${baseUrl}/${service}`;
};

const buildPayload = (toAddress, subject, text = '', htmlTemplate = '') => ({
  to: toAddress,
  subject,
  text,
  html: htmlTemplate || `<p>${text || ''}</p>`,
});

const sendViaHostedService = async (service, payload) => {
  const endpoint = resolveEndpoint(service);

  debugLog(`Preparing to send email using hosted ${service} service...`);
  debugLog('Sending email payload:', {
    ...payload,
    html: payload.html ? '[html content included]' : '',
  });

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const rawBody = await response.text();
  let data = null;

  if (rawBody) {
    try {
      data = JSON.parse(rawBody);
    } catch {
      data = { message: rawBody };
    }
  }

  if (!response.ok) {
    debugError(`Hosted ${service} send failed:`, response.status, data || rawBody);
    throw new Error(
      `Hosted ${service} send failed: ${response.status} ${data?.message || rawBody || 'Unknown error'}`
    );
  }

  debugLog(`Email sent successfully via hosted ${service} service:`, data);
  return data;
};

// imageUrl is kept in the signature to preserve existing call sites.
export const sendMail = async (toAddress, sub, msg = '', imageUrl = '', htmlTemplate = '') => {
  if (imageUrl) {
    debugLog('Hosted email service ignores imageUrl attachments in this implementation:', imageUrl);
  }

  const service = resolveEmailService();
  const payload = buildPayload(toAddress, sub, msg, htmlTemplate);
  return sendViaHostedService(service, payload);
};

export const testMail = async () => {
  const service = resolveEmailService();
  const payload = buildPayload(
    'jainethinm@gmail.com',
    'testing',
    'msg going',
    `<p>We're excited to have you!</p>
<p>Please present your QR code to enter</p>
<span>Registration Number QR Code:</span>
<br/>`
  );

  return sendViaHostedService(service, payload);
};
