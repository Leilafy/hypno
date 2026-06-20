import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get('eventId') || '';
    const query = searchParams.get('query')?.toLowerCase().trim() || '';

    if (!eventId || !query) {
      return NextResponse.json({ error: 'eventId and query required' }, { status: 400 });
    }

    const applications = await prisma.whitelistApplication.findMany({
      where: {
        eventId,
        OR: [
          { firstName: { contains: query } },
          { lastName: { contains: query } },
          { email: { contains: query } },
          { code: { contains: query } }
        ]
      },
      take: 15
    });

    return NextResponse.json(applications);

  } catch (error) {
    console.error('Checkin search error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
