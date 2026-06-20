import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

const SMTP_HOST = process.env.SMTP_HOST || 'smtp.example.com';
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const SMTP_FROM = process.env.SMTP_FROM || 'HYPNO EVENT <noreply@hypnoevent.com>';

export async function sendMail({
  to,
  subject,
  html,
  attachments = []
}: {
  to: string;
  subject: string;
  html: string;
  attachments?: any[];
}) {
  // Always save a local preview of the email in the workspace for testing
  try {
    const previewDir = path.join(process.cwd(), 'src', 'emails', 'sent-previews');
    if (!fs.existsSync(previewDir)) {
      fs.mkdirSync(previewDir, { recursive: true });
    }
    
    // Replace cid attachments with inline base64 data URIs so the file opens fine offline
    let previewHtml = html;
    if (attachments.length > 0) {
      attachments.forEach((att) => {
        if (att.cid && att.content) {
          const base64Data = Buffer.isBuffer(att.content) 
            ? att.content.toString('base64') 
            : att.content;
          const mimeType = att.contentType || 'image/png';
          previewHtml = previewHtml.replace(`cid:${att.cid}`, `data:${mimeType};base64,${base64Data}`);
        }
      });
    }

    const previewFilename = `email-${to.replace(/[^a-zA-Z0-9]/g, '_')}-${Date.now()}.html`;
    const previewPath = path.join(previewDir, previewFilename);
    fs.writeFileSync(previewPath, previewHtml, 'utf-8');
    console.log(`[Email Preview Saved] ${previewPath}`);
  } catch (err) {
    console.error('Failed to save local email preview:', err);
  }

  // Attempt real SMTP dispatch
  try {
    if (!SMTP_USER || !SMTP_PASS || SMTP_HOST === 'smtp.example.com') {
      console.log(`[SMTP Skipped] Credentials not configured. Email preview saved locally.`);
      return { messageId: 'preview-only' };
    }

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS
      }
    });

    const info = await transporter.sendMail({
      from: SMTP_FROM,
      to,
      subject,
      html,
      attachments
    });

    console.log(`[Email Sent] Message ID: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('[SMTP Error] Failed to send SMTP email:', error);
    return { error };
  }
}
