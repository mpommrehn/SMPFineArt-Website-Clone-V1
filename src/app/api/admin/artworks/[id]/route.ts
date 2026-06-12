import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/prisma';
import { deleteFile } from '@/lib/s3';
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

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const artworkId = sanitizeId(params.id);
    if (!artworkId) {
      return NextResponse.json({ error: 'Invalid artwork ID' }, { status: 400 });
    }

    // Guard against oversized payloads
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 100000) {
      return NextResponse.json({ error: 'Request body too large' }, { status: 413 });
    }

    const data = await request.json();

    // Build update object with sanitized values only for provided fields
    const updateData: Record<string, any> = {};

    if (data.title !== undefined) {
      const title = sanitizeText(data.title, 200);
      if (!title) return NextResponse.json({ error: 'Title cannot be empty' }, { status: 400 });
      updateData.title = title;
    }
    if (data.description !== undefined) updateData.description = sanitizeText(data.description, 2000) || null;
    if (data.medium !== undefined) updateData.medium = sanitizeText(data.medium, 100) || null;
    if (data.dimensions !== undefined) updateData.dimensions = data.dimensions ? sanitizeDimensions(data.dimensions) : null;
    if (data.year !== undefined) updateData.year = data.year ? sanitizeYear(data.year) : null;
    if (data.price !== undefined) updateData.price = data.price ? sanitizePrice(data.price) : null;
    if (data.imageUrl !== undefined) {
      const imageUrl = sanitizeImageUrl(data.imageUrl);
      if (!imageUrl) return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 });
      updateData.imageUrl = imageUrl;
    }
    if (data.cloudStoragePath !== undefined) updateData.cloudStoragePath = data.cloudStoragePath ? sanitizeText(data.cloudStoragePath, 500) : null;
    if (data.isPublic !== undefined) updateData.isPublic = sanitizeBoolean(data.isPublic, true);
    if (data.isFeatured !== undefined) updateData.isFeatured = sanitizeBoolean(data.isFeatured, false);
    if (data.isAvailable !== undefined) updateData.isAvailable = sanitizeBoolean(data.isAvailable, true);

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    const artwork = await prisma.artwork.update({
      where: { id: artworkId },
      data: updateData,
    });

    return NextResponse.json({ artwork });
  } catch (error) {
    console.error('Error updating artwork:', error);
    return NextResponse.json(
      { error: 'Failed to update artwork' },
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

    const artworkId = sanitizeId(params.id);
    if (!artworkId) {
      return NextResponse.json({ error: 'Invalid artwork ID' }, { status: 400 });
    }

    const artwork = await prisma.artwork.findUnique({
      where: { id: artworkId },
    });

    if (!artwork) {
      return NextResponse.json({ error: 'Artwork not found' }, { status: 404 });
    }

    if (artwork.cloudStoragePath) {
      try {
        await deleteFile(artwork.cloudStoragePath);
      } catch (error) {
        console.error('Error deleting file from S3:', error);
      }
    }

    await prisma.artwork.delete({
      where: { id: artworkId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting artwork:', error);
    return NextResponse.json(
      { error: 'Failed to delete artwork' },
      { status: 500 }
    );
  }
}