import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/prisma';
import {
  sanitizeText,
  sanitizeImageUrl,
  sanitizeId,
  sanitizeYear,
  sanitizePrice,
  sanitizeDimensions,
  sanitizeBoolean,
} from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Guard against oversized payloads
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 100000) {
      return NextResponse.json({ error: 'Request body too large' }, { status: 413 });
    }

    const data = await request.json();

    // Sanitize every field — nothing raw touches the database
    const title = sanitizeText(data.title, 200);
    const description = sanitizeText(data.description, 2000) || null;
    const medium = sanitizeText(data.medium, 100) || null;
    const dimensions = data.dimensions ? sanitizeDimensions(data.dimensions) : null;
    const year = data.year ? sanitizeYear(data.year) : null;
    const price = data.price ? sanitizePrice(data.price) : null;
    const imageUrl = sanitizeImageUrl(data.imageUrl);
    const cloudStoragePath = data.cloudStoragePath ? sanitizeText(data.cloudStoragePath, 500) : null;
    const galleryId = sanitizeId(data.galleryId);
    const isPublic = sanitizeBoolean(data.isPublic, true);
    const isFeatured = sanitizeBoolean(data.isFeatured, false);
    const isAvailable = sanitizeBoolean(data.isAvailable, true);

    if (!title) {
      return NextResponse.json({ error: 'Title is required (max 200 characters)' }, { status: 400 });
    }
    if (!imageUrl) {
      return NextResponse.json({ error: 'A valid image URL is required (HTTPS or relative path)' }, { status: 400 });
    }
    if (!galleryId) {
      return NextResponse.json({ error: 'A valid gallery ID is required' }, { status: 400 });
    }

    // Verify the gallery actually exists before creating the artwork
    const galleryExists = await prisma.gallery.findUnique({ where: { id: galleryId } });
    if (!galleryExists) {
      return NextResponse.json({ error: 'Gallery not found' }, { status: 404 });
    }

    const artwork = await prisma.artwork.create({
      data: {
        title,
        description,
        medium,
        dimensions,
        year,
        price,
        imageUrl,
        cloudStoragePath,
        isPublic,
        galleryId,
        isFeatured,
        isAvailable,
      },
    });

    return NextResponse.json({ artwork }, { status: 201 });
  } catch (error) {
    console.error('Error creating artwork:', error);
    return NextResponse.json(
      { error: 'Failed to create artwork' },
      { status: 500 }
    );
  }
}