import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const artworks = await prisma.artwork.findMany({
      where: { isFeatured: true },
      include: {
        gallery: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 6,
    });

    // Strip internal fields from public response
    const sanitized = artworks.map((a: any) => ({
      title: a.title,
      description: a.description,
      medium: a.medium,
      dimensions: a.dimensions,
      year: a.year,
      imageUrl: a.imageUrl,
      isFeatured: a.isFeatured,
      isAvailable: a.isAvailable,
      gallery: a.gallery ? { name: a.gallery.name, slug: a.gallery.slug } : null,
    }));

    return NextResponse.json({ artworks: sanitized });
  } catch (error) {
    console.error('Error fetching featured artworks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch featured artworks' },
      { status: 500 }
    );
  }
}