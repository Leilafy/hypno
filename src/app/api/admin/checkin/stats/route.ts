import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req: NextRequest) {
  try {
    // Session authorization check
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get('eventId') || '';

    if (!eventId) {
      return NextResponse.json({ error: 'eventId required' }, { status: 400 });
    }

    // Load APPROVED applications for event
    const approvedApps = await prisma.whitelistApplication.findMany({
      where: { eventId, status: 'APPROVED' }
    });

    const checkedInApps = await prisma.whitelistApplication.findMany({
      where: { eventId, checkedIn: true }
    });

    // Sum overall guests (+1 counts)
    const approvedSum = approvedApps.reduce((sum, a) => sum + 1 + a.guestCount, 0);
    const checkedInSum = checkedInApps.reduce((sum, a) => sum + 1 + a.guestCount, 0);

    return NextResponse.json({
      approved: approvedSum,
      checkedIn: checkedInSum
    });

  } catch (error) {
    console.error('Stats endpoint error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
