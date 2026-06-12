import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const signups = await prisma.newsletterSignup.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ signups });
  } catch (error) {
    console.error('Error fetching newsletter signups:', error);
    return NextResponse.json(
      { error: 'Failed to fetch newsletter signups' },
      { status: 500 }
    );
  }
}