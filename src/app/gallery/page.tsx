export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import ArtworkCard from '../components/artwork-card';

export default async function GalleryPage() {
  const [galleries, pageContent] = await Promise.all([
    prisma.gallery.findMany({
      where: { isPublished: true },
      include: {
        artworks: {
          orderBy: { order: 'asc' },
          take: 4,
        },
        _count: {
          select: { artworks: true },
        },
      },
      orderBy: { order: 'asc' },
    }),
    prisma.pageContent.findUnique({ where: { page: 'gallery' } }),
  ]);

  const content = pageContent?.content
    ? JSON.parse(pageContent.content)
    : {
        title: 'Gallery Collections',
        subtitle: 'Explore our curated collections of fine art',
      };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-4">
            {content.title || 'Gallery Collections'}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {content.subtitle || 'Explore our curated collections of fine art'}
          </p>
        </div>

        {galleries && galleries.length > 0 ? (
          <div className="space-y-16">
            {galleries.map((gallery: any) => (
              <div key={gallery?.id} className="">
                <div className="mb-8">
                  <div className="flex items-baseline justify-between mb-2">
                    <h2 className="text-3xl font-serif font-bold text-gray-900">
                      {gallery?.name || 'Untitled Collection'}
                    </h2>
                    <Link
                      href={`/gallery/${gallery?.slug}`}
                      className="text-[#d4af37] hover:text-[#c09d2f] font-medium text-sm"
                    >
                      View All ({gallery?._count?.artworks || 0})
                    </Link>
                  </div>
                  {gallery?.description && (
                    <p className="text-gray-600">{gallery.description}</p>
                  )}
                </div>

                {gallery?.artworks && gallery.artworks.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {gallery.artworks.map((artwork: any) => (
                      <ArtworkCard
                        key={artwork?.id}
                        artwork={artwork}
                        gallerySlug={gallery?.slug}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    No artwork in this collection yet
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-600 text-lg">
              No galleries available at the moment. Please check back soon.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}