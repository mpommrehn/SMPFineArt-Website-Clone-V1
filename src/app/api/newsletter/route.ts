import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIP } from '@/lib/rate-limit';
import { sanitizeEmail } from '@/lib/sanitize';

export async function POST(request: Request) {
  try {
    // Rate limit: 3 signups per 15 minutes per IP
    const clientIP = getClientIP(request);
    const { limited } = rateLimit(`newsletter:${clientIP}`, 3, 15 * 60 * 1000);
    if (limited) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const data = await request.json();
    const email = sanitizeEmail(data.email);

    if (!email) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      );
    }

    const existing = await prisma.newsletterSignup.findUnique({
      where: { email },
    });

    if (existing) {
      // Don't reveal whether an email exists — just return success
      return NextResponse.json(
        { success: true, message: 'Thank you for subscribing!' },
        { status: 200 }
      );
    }

    await prisma.newsletterSignup.create({
      data: {
        email,
        status: 'active',
      },
    });

    return NextResponse.json(
      { success: true, message: 'Successfully subscribed to newsletter' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Newsletter signup error:', error);
    return NextResponse.json(
      { error: 'Failed to subscribe' },
      { status: 500 }
    );
  }
}