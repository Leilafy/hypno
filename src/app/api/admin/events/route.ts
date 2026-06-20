import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// GET all events
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const events = await prisma.event.findMany({
      orderBy: { date: 'desc' }
    });
    return NextResponse.json(events);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// CREATE event
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      titleTr,
      titleEn,
      titleRu,
      descriptionTr,
      descriptionEn,
      descriptionRu,
      venueTr,
      venueEn,
      venueRu,
      address,
      city,
      date,
      imageUrl,
      lineUp,
      ticketUrl,
      capacity,
      isPublished
    } = body;

    if (!titleTr || !descriptionTr || !venueTr || !address || !city || !date || !imageUrl) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate unique slug from TR title
    let slug = titleTr
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
      
    // Verify slug uniqueness
    const existing = await prisma.event.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const newEvent = await prisma.event.create({
      data: {
        slug,
        titleTr,
        titleEn,
        titleRu,
        descriptionTr,
        descriptionEn,
        descriptionRu,
        venueTr,
        venueEn,
        venueRu,
        address,
        city,
        date: new Date(date),
        imageUrl,
        lineUp: lineUp || '',
        ticketUrl: ticketUrl || null,
        capacity: parseInt(capacity) || 500,
        isPublished: !!isPublished
      }
    });

    return NextResponse.json(newEvent, { status: 201 });
  } catch (error) {
    console.error('Create Event error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// UPDATE event
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      id,
      titleTr,
      titleEn,
      titleRu,
      descriptionTr,
      descriptionEn,
      descriptionRu,
      venueTr,
      venueEn,
      venueRu,
      address,
      city,
      date,
      imageUrl,
      lineUp,
      ticketUrl,
      capacity,
      isPublished
    } = body;

    if (!id || !titleTr || !descriptionTr || !venueTr || !address || !city || !date || !imageUrl) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const updated = await prisma.event.update({
      where: { id },
      data: {
        titleTr,
        titleEn,
        titleRu,
        descriptionTr,
        descriptionEn,
        descriptionRu,
        venueTr,
        venueEn,
        venueRu,
        address,
        city,
        date: new Date(date),
        imageUrl,
        lineUp: lineUp || '',
        ticketUrl: ticketUrl || null,
        capacity: parseInt(capacity) || 500,
        isPublished: !!isPublished
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Update Event error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE event
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || '';

    if (!id) {
      return NextResponse.json({ error: 'id parameter required' }, { status: 400 });
    }

    await prisma.event.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete Event error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
