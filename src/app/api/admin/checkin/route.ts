import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { verifyTicket } from '@/lib/crypto';

export async function POST(req: NextRequest) {
  try {
    // 1. Session check
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { token } = await req.json();

    if (!token) {
      return NextResponse.json({ error: 'token_required' }, { status: 400 });
    }

    // 2. Cryptographic signature check
    const applicationId = verifyTicket(token);
    if (!applicationId) {
      return NextResponse.json({ status: 'invalid', error: 'Geçersiz bilet imzası' }, { status: 200 });
    }

    // 3. Find Whitelist Record
    const application = await prisma.whitelistApplication.findUnique({
      where: { id: applicationId },
      include: {
        event: {
          select: { titleTr: true, venueTr: true, date: true }
        }
      }
    });

    if (!application) {
      return NextResponse.json({ status: 'invalid', error: 'Bilet veri tabanında bulunamadı' }, { status: 200 });
    }

    if (application.status !== 'APPROVED') {
      return NextResponse.json({ status: 'invalid', error: 'Bilet onaylanmamış whitelist kaydı' }, { status: 200 });
    }

    // 4. Double check-in verification
    if (application.checkedIn) {
      return NextResponse.json({
        status: 'already',
        checkedInAt: application.checkedInAt?.toISOString(),
        firstName: application.firstName,
        lastName: application.lastName,
        guestCount: application.guestCount,
        eventName: application.event.titleTr,
        code: application.code
      }, { status: 200 });
    }

    // 5. Success check-in registration
    const now = new Date();
    await prisma.whitelistApplication.update({
      where: { id: applicationId },
      data: {
        checkedIn: true,
        checkedInAt: now
      }
    });

    return NextResponse.json({
      status: 'success',
      checkedInAt: now.toISOString(),
      firstName: application.firstName,
      lastName: application.lastName,
      guestCount: application.guestCount,
      eventName: application.event.titleTr,
      code: application.code
    }, { status: 200 });

  } catch (error) {
    console.error('Checkin API error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
