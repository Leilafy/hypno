import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';
import { z } from 'zod';

const subscriberSchema = z.object({
  email: z.string().email('Geçersiz e-posta adresi / Invalid email')
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = subscriberSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email } = validation.data;

    // Check existing
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email }
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Email already subscribed' },
        { status: 409 }
      );
    }

    await prisma.newsletterSubscriber.create({
      data: { email }
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Newsletter error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
