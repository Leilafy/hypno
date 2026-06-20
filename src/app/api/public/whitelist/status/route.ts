import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('query')?.trim() || '';

    if (!query) {
      return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
    }

    // Search by code or email
    const application = await prisma.whitelistApplication.findFirst({
      where: {
        OR: [
          { code: query },
          { email: query.toLowerCase() }
        ]
      },
      include: {
        event: {
          select: {
            titleTr: true,
            titleEn: true,
            titleRu: true,
            date: true,
            venueTr: true,
            venueEn: true,
            venueRu: true,
            city: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc' // show latest application if duplicate email across historical events
      }
    });

    if (!application) {
      return NextResponse.json({ error: 'notfound' }, { status: 404 });
    }

    return NextResponse.json({
      firstName: application.firstName,
      lastName: application.lastName,
      email: application.email,
      code: application.code,
      status: application.status,
      guestCount: application.guestCount,
      checkedIn: application.checkedIn,
      checkedInAt: application.checkedInAt,
      event: application.event
    }, { status: 200 });

  } catch (error) {
    console.error('Status check API error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
