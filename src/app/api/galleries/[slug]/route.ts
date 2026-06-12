import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    // Reject null bytes and other control characters in slug
    if (/[\x00-\x1f]/.test(params.slug)) {
      return NextResponse.json(
        { error: 'Gallery not found' },
        { status: 404 }
      );
    }

    const gallery = await prisma.gallery.findUnique({
      where: { slug: params.slug, isPublished: true },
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

    // Strip internal fields from public response
    const sanitized = {
      name: gallery.name,
      description: gallery.description,
      slug: gallery.slug,
      order: gallery.order,
      artworks: gallery.artworks.map((a: any) => ({
        title: a.title,
        description: a.description,
        medium: a.medium,
        dimensions: a.dimensions,
        year: a.year,
        imageUrl: a.imageUrl,
        isFeatured: a.isFeatured,
        isAvailable: a.isAvailable,
      })),
    };

    return NextResponse.json({ gallery: sanitized });
  } catch (error) {
    console.error('Error fetching gallery:', error);
    return NextResponse.json(
      { error: 'Failed to fetch gallery' },
      { status: 500 }
    );
  }
}