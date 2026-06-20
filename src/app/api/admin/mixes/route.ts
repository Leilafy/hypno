import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// GET all mixes
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const mixes = await prisma.mix.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(mixes);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// CREATE mix
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, platform, embedUrl } = body;

    if (!title || !platform || !embedUrl) {
      return NextResponse.json({ error: 'Missing title, platform or embedUrl' }, { status: 400 });
    }

    const newMix = await prisma.mix.create({
      data: {
        title,
        platform,
        embedUrl
      }
    });

    return NextResponse.json(newMix, { status: 201 });
  } catch (error) {
    console.error('Create Mix error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// UPDATE mix
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, title, platform, embedUrl } = body;

    if (!id || !title || !platform || !embedUrl) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const updated = await prisma.mix.update({
      where: { id },
      data: {
        title,
        platform,
        embedUrl
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Update Mix error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE mix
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

    await prisma.mix.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete Mix error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
