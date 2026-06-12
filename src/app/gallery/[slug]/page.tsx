export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import ArtworkCard from '@/app/components/artwork-card';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export async function generateStaticParams() {
  const galleries = await prisma.gallery.findMany({
    where: { isPublished: true },
    select: { slug: true },
  });

  return galleries.map((gallery) => ({
    slug: gallery?.slug || '',
  }));
}

export default async function GalleryDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const gallery = await prisma.gallery.findUnique({
    where: { slug: params.slug, isPublished: true },
    include: {
      artworks: {
        orderBy: { order: 'asc' },
      },
    },
  });

  if (!gallery) {
    notFound();
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/gallery"
          className="inline-flex items-center text-gray-600 hover:text-[#d4af37] mb-8 transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Galleries
        </Link>

        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-4">
            {gallery?.name || 'Untitled Collection'}
          </h1>
          {gallery?.description && (
            <p className="text-lg text-gray-600 max-w-3xl">
              {gallery.description}
            </p>
          )}
        </div>

        {gallery?.artworks && gallery.artworks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {gallery.artworks.map((artwork: any) => (
              <ArtworkCard
                key={artwork?.id}
                artwork={artwork}
                gallerySlug={gallery?.slug}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg">
              No artwork in this collection yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}