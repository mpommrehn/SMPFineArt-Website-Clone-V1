import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/prisma';
import { sanitizeText, sanitizeSlug } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const galleries = await prisma.gallery.findMany({
      include: {
        _count: {
          select: { artworks: true },
        },
      },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ galleries });
  } catch (error) {
    console.error('Error fetching galleries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch galleries' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Guard against oversized payloads
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 50000) {
      return NextResponse.json({ error: 'Request body too large' }, { status: 413 });
    }

    const data = await request.json();

    // Sanitize every field
    const name = sanitizeText(data.name, 200);
    const description = sanitizeText(data.description, 2000) || null;
    const slug = sanitizeSlug(data.slug);

    if (!name) {
      return NextResponse.json({ error: 'Gallery name is required (max 200 characters)' }, { status: 400 });
    }
    if (!slug) {
      return NextResponse.json(
        { error: 'A valid slug is required (lowercase letters, numbers, and hyphens only)' },
        { status: 400 }
      );
    }

    const gallery = await prisma.gallery.create({
      data: {
        name,
        description,
        slug,
        isPublished: true,
      },
    });

    return NextResponse.json({ gallery }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating gallery:', error);
    if (error?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A gallery with this slug already exists' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create gallery' },
      { status: 500 }
    );
  }
}