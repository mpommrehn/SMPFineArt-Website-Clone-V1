import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// Strip internal fields from public API responses
function sanitizeArtwork(artwork: any) {
  return {
    title: artwork.title,
    description: artwork.description,
    medium: artwork.medium,
    dimensions: artwork.dimensions,
    year: artwork.year,
    imageUrl: artwork.imageUrl,
    isFeatured: artwork.isFeatured,
    isAvailable: artwork.isAvailable,
  };
}

function sanitizeGallery(gallery: any) {
  return {
    name: gallery.name,
    description: gallery.description,
    slug: gallery.slug,
    order: gallery.order,
    artworks: gallery.artworks?.map(sanitizeArtwork) ?? [],
  };
}

export async function GET() {
  try {
    const galleries = await prisma.gallery.findMany({
      where: { isPublished: true },
      include: {
        artworks: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ galleries: galleries.map(sanitizeGallery) });
  } catch (error) {
    console.error('Error fetching galleries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch galleries' },
      { status: 500 }
    );
  }
}