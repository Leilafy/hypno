import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// GET all artists
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const artists = await prisma.artist.findMany({
      orderBy: { order: 'asc' }
    });
    return NextResponse.json(artists);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// CREATE artist
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, imageUrl, bioTr, bioEn, bioRu, links, order } = body;

    if (!name || !imageUrl || !bioTr) {
      return NextResponse.json({ error: 'Missing name, imageUrl or bioTr' }, { status: 400 });
    }

    const newArtist = await prisma.artist.create({
      data: {
        name,
        imageUrl,
        bioTr,
        bioEn: bioEn || null,
        bioRu: bioRu || null,
        links: links || '{}',
        order: parseInt(order) || 0
      }
    });

    return NextResponse.json(newArtist, { status: 201 });
  } catch (error) {
    console.error('Create Artist error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// UPDATE artist
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, name, imageUrl, bioTr, bioEn, bioRu, links, order } = body;

    if (!id || !name || !imageUrl || !bioTr) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const updated = await prisma.artist.update({
      where: { id },
      data: {
        name,
        imageUrl,
        bioTr,
        bioEn: bioEn || null,
        bioRu: bioRu || null,
        links: links || '{}',
        order: parseInt(order) || 0
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Update Artist error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE artist
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || '';

    if (!id) {
      return NextResponse.json({ error: 'id required' }, { status: 400 });
    }

    await prisma.artist.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete Artist error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
