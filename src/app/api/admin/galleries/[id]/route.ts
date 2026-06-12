import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/prisma';
import { sanitizeId, sanitizeText, sanitizeSlug, sanitizeBoolean } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const galleryId = sanitizeId(params.id);
    if (!galleryId) {
      return NextResponse.json({ error: 'Invalid gallery ID' }, { status: 400 });
    }

    const gallery = await prisma.gallery.findUnique({
      where: { id: galleryId },
      include: {
        artworks: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!gallery) {
      return NextResponse.json(
        { error: 'Gallery not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ gallery });
  } catch (error) {
    console.error('Error fetching gallery:', error);
    return NextResponse.json(
      { error: 'Failed to fetch gallery' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const galleryId = sanitizeId(params.id);
    if (!galleryId) {
      return NextResponse.json({ error: 'Invalid gallery ID' }, { status: 400 });
    }

    // Guard against oversized payloads
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 50000) {
      return NextResponse.json({ error: 'Request body too large' }, { status: 413 });
    }

    const data = await request.json();

    // Build update object with sanitized values only for provided fields
    const updateData: Record<string, any> = {};

    if (data.name !== undefined) {
      const name = sanitizeText(data.name, 200);
      if (!name) return NextResponse.json({ error: 'Gallery name cannot be empty' }, { status: 400 });
      updateData.name = name;
    }
    if (data.description !== undefined) {
      updateData.description = sanitizeText(data.description, 2000) || null;
    }
    if (data.slug !== undefined) {
      const slug = sanitizeSlug(data.slug);
      if (!slug) return NextResponse.json({ error: 'Invalid slug (lowercase letters, numbers, hyphens only)' }, { status: 400 });
      updateData.slug = slug;
    }
    if (data.isPublished !== undefined) {
      updateData.isPublished = sanitizeBoolean(data.isPublished, true);
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    const gallery = await prisma.gallery.update({
      where: { id: galleryId },
      data: updateData,
    });

    return NextResponse.json({ gallery });
  } catch (error: any) {
    console.error('Error updating gallery:', error);
    if (error?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A gallery with this slug already exists' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update gallery' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const galleryId = sanitizeId(params.id);
    if (!galleryId) {
      return NextResponse.json({ error: 'Invalid gallery ID' }, { status: 400 });
    }

    await prisma.gallery.delete({
      where: { id: galleryId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting gallery:', error);
    return NextResponse.json(
      { error: 'Failed to delete gallery' },
      { status: 500 }
    );
  }
}