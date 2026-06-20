import crypto from 'crypto';

const SECRET = process.env.TICKET_SECRET || 'hypno-event-secret-signature-for-qr-tickets-2026';

/**
 * Sign an application ID to create a secure, tamper-proof ticket token
 */
export function signTicket(applicationId: string): string {
  const hmac = crypto.createHmac('sha256', SECRET);
  hmac.update(applicationId);
  const signature = hmac.digest('hex');
  return `${applicationId}.${signature}`;
}

/**
 * Verify a ticket token and return the application ID if valid, or null if tampered with
 */
export function verifyTicket(token: string): string | null {
  if (!token) return null;
  
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [applicationId, signature] = parts;

  const hmac = crypto.createHmac('sha256', SECRET);
  hmac.update(applicationId);
  const expectedSignature = hmac.digest('hex');

  if (crypto.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expectedSignature, 'hex'))) {
    return applicationId;
  }

  return null;
}
