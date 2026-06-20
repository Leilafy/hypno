import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';
import { z } from 'zod';

const whitelistSchema = z.object({
  firstName: z.string().min(2, 'Ad en az 2 karakter olmalıdır / First name too short'),
  lastName: z.string().min(2, 'Soyad en az 2 karakter olmalıdır / Last name too short'),
  email: z.string().email('Geçersiz e-posta / Invalid email'),
  phone: z.string().min(7, 'Geçersiz telefon / Invalid phone'),
  instagram: z.string().min(2, 'Geçersiz Instagram / Invalid Instagram username'),
  guestCount: z.number().int().min(0).max(10),
  note: z.string().optional(),
  locale: z.string().optional(),
  eventId: z.string().uuid('Geçersiz etkinlik kimliği / Invalid event ID')
});

// Helper to generate a unique random ticket code
function generateReferenceCode() {
  const segment1 = Math.random().toString(36).substring(2, 6).toUpperCase();
  const segment2 = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `HYP-${segment1}-${segment2}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = whitelistSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Check if event exists
    const event = await prisma.event.findUnique({
      where: { id: data.eventId }
    });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    // Check if duplicate application exists
    const existing = await prisma.whitelistApplication.findFirst({
      where: {
        eventId: data.eventId,
        email: data.email
      }
    });

    if (existing) {
      return NextResponse.json(
        { error: 'duplicate' },
        { status: 409 }
      );
    }

    // Generate unique code
    let code = generateReferenceCode();
    let codeExists = true;
    while (codeExists) {
      const match = await prisma.whitelistApplication.findUnique({
        where: { code }
      });
      if (!match) {
        codeExists = false;
      } else {
        code = generateReferenceCode();
      }
    }

    // Create application
    const application = await prisma.whitelistApplication.create({
      data: {
        code,
        eventId: data.eventId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        instagram: data.instagram,
        locale: data.locale || 'tr',
        guestCount: data.guestCount,
        note: data.note,
        status: 'PENDING'
      }
    });

    return NextResponse.json({
      success: true,
      code: application.code,
      id: application.id
    }, { status: 201 });

  } catch (error) {
    console.error('Whitelist API error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
