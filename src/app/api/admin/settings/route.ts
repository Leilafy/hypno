import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/db/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  try {
    // 1. Session authorization check
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { action, currentPassword, newPassword, email } = body;

    // 2. Change password operation
    if (action === 'change-password') {
      if (!currentPassword || !newPassword) {
        return NextResponse.json({ error: 'Missing password fields' }, { status: 400 });
      }

      const admin = await prisma.admin.findUnique({
        where: { email: session.user?.email || '' }
      });

      if (!admin) {
        return NextResponse.json({ error: 'Admin account not found' }, { status: 404 });
      }

      // Check current password correctness
      const isValid = await bcrypt.compare(currentPassword, admin.passwordHash);
      if (!isValid) {
        return NextResponse.json({ error: 'invalid-current' }, { status: 400 });
      }

      // Hash and update
      const hashed = await bcrypt.hash(newPassword, 10);
      await prisma.admin.update({
        where: { id: admin.id },
        data: { passwordHash: hashed }
      });

      return NextResponse.json({ success: true });
    }

    // 3. Change credentials email operation
    if (action === 'update-profile') {
      if (!email) {
        return NextResponse.json({ error: 'Email is required' }, { status: 400 });
      }

      const admin = await prisma.admin.findUnique({
        where: { email: session.user?.email || '' }
      });

      if (!admin) {
        return NextResponse.json({ error: 'Admin account not found' }, { status: 404 });
      }

      // Check if email already taken
      const existing = await prisma.admin.findUnique({
        where: { email }
      });

      if (existing && existing.id !== admin.id) {
        return NextResponse.json({ error: 'email-taken' }, { status: 400 });
      }

      await prisma.admin.update({
        where: { id: admin.id },
        data: { email }
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });

  } catch (error) {
    console.error('Settings API error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
