import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { signTicket } from '@/lib/crypto';
import { sendMail } from '@/lib/email';
import { getTicketEmailHtml } from '@/emails/templates';
import QRCode from 'qrcode';

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate Staff Session
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, status } = await req.json();

    if (!id || !['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    // 2. Fetch Whitelist Application
    const app = await prisma.whitelistApplication.findUnique({
      where: { id },
      include: {
        event: true
      }
    });

    if (!app) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    // 3. Handle REJECTION
    if (status === 'REJECTED') {
      const updated = await prisma.whitelistApplication.update({
        where: { id },
        data: { status: 'REJECTED', qrCodeToken: null }
      });
      return NextResponse.json(updated);
    }

    // 4. Handle APPROVAL
    // Cryptographically sign ticket
    const ticketToken = signTicket(app.id);

    // Update DB
    const updatedApp = await prisma.whitelistApplication.update({
      where: { id },
      data: {
        status: 'APPROVED',
        qrCodeToken: ticketToken
      }
    });

    // Generate Base64 QR Code
    let qrBase64 = '';
    try {
      // Create a data URL from the signed token string
      qrBase64 = await QRCode.toDataURL(ticketToken, {
        width: 400,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      });
    } catch (qrErr) {
      console.error('Failed to generate QR Code:', qrErr);
    }

    // Determine target URL for status lookup
    // E.g., http://localhost:3000/tr/whitelist/status
    const origin = req.nextUrl.origin || 'http://localhost:3000';
    const statusUrl = `${origin}/${app.locale}/whitelist/status?query=${app.code}`;

    // Get localized date string
    const dateObj = new Date(app.event.date);
    const formattedDate = dateObj.toLocaleDateString(
      app.locale === 'ru' ? 'ru-RU' : app.locale === 'en' ? 'en-US' : 'tr-TR',
      { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    );

    // Get event title and venue based on locale
    const capLocale = app.locale.charAt(0).toUpperCase() + app.locale.slice(1);
    const eventName = app.event[`title${capLocale as 'Tr' | 'En' | 'Ru'}`] || app.event.titleTr;
    const eventVenue = app.event[`venue${capLocale as 'Tr' | 'En' | 'Ru'}`] || app.event.venueTr;

    // Get Ticket Email Html Layout
    const { subject, html } = getTicketEmailHtml(app.locale, {
      name: `${app.firstName} ${app.lastName}`,
      eventName,
      eventDate: formattedDate,
      venue: `${eventVenue}, ${app.event.city}`,
      guestCount: app.guestCount,
      ticketCode: app.code,
      checkInUrl: statusUrl
    });

    // Format QR Code base64 image data into buffer for nodemailer inline attachments
    const qrBuffer = Buffer.from(qrBase64.split(',')[1], 'base64');

    // 5. Send confirmation Email (and output local preview fallback)
    await sendMail({
      to: app.email,
      subject,
      html,
      attachments: [
        {
          filename: 'qrcode.png',
          content: qrBuffer,
          contentType: 'image/png',
          cid: 'qrcode' // inline cid resource
        }
      ]
    });

    return NextResponse.json(updatedApp);

  } catch (error) {
    console.error('Admin Whitelist PUT API error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
