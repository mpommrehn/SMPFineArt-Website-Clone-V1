export const dynamic = 'force-dynamic';

import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import ArtworkCard from './components/artwork-card';
import { Palette, Award, Heart } from 'lucide-react';

export default async function HomePage() {
  const featuredArtworks = await prisma.artwork.findMany({
    where: { isFeatured: true },
    include: { gallery: true },
    orderBy: { createdAt: 'desc' },
    take: 6,
  });

  const pageContent = await prisma.pageContent.findUnique({
    where: { page: 'home' },
  });

  const aboutContent = pageContent?.content
    ? JSON.parse(pageContent.content)
    : {
        hero: {
          title: 'Welcome to SMP Fine Art',
          subtitle: 'Classical Oil Paintings by Susan M Pommrehn',
          description:
            'Capturing moments, emotions, and the essence of place through portraiture and landscape painting.',
        },
      };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center bg-gradient-to-br from-[#1e3a5f] to-[#2d5a7b] text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-serif font-bold mb-6 animate-fade-in">
            {aboutContent?.hero?.title || 'SMP Fine Art'}
          </h1>
          <p className="text-xl md:text-2xl mb-4 text-gray-100">
            {aboutContent?.hero?.subtitle ||
              'Classical Oil Paintings by Susan M Pommrehn'}
          </p>
          <p className="text-lg mb-8 text-gray-200 max-w-2xl mx-auto">
            {aboutContent?.hero?.description ||
              'Capturing moments, emotions, and the essence of place through portraiture and landscape painting.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/gallery"
              className="bg-[#d4af37] text-[#1e3a5f] px-8 py-3 rounded-md font-semibold hover:bg-[#c09d2f] transition-colors shadow-lg"
            >
              Explore Gallery
            </Link>
            <Link
              href="/contact"
              className="bg-white/10 backdrop-blur-sm border-2 border-white text-white px-8 py-3 rounded-md font-semibold hover:bg-white/20 transition-colors"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-[#d4af37] rounded-full mb-4">
                <Palette size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">
                Expressive Artistry
              </h3>
              <p className="text-gray-600">
                Each piece conveys intuition, impression, and feeling, inviting
                viewers to connect with the art on a personal level.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-[#d4af37] rounded-full mb-4">
                <Award size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">
                Recognized Excellence
              </h3>
              <p className="text-gray-600">
                Juried Artist with the Cape Cod Art Association in Oil,
                Charcoal, and Photography.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-[#d4af37] rounded-full mb-4">
                <Heart size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900">
                Capturing Play
              </h3>
              <p className="text-gray-600">
                Celebrating moments when people are most themselves, immersed in
                their own world of ideas and feelings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Artwork Section */}
      {featuredArtworks && featuredArtworks.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-serif font-bold text-gray-900 mb-4">
                Featured Artwork
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Explore a selection of featured pieces from our collection
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredArtworks.map((artwork: any) => (
                <ArtworkCard
                  key={artwork?.id}
                  artwork={artwork}
                  gallerySlug={artwork?.gallery?.slug}
                />
              ))}
            </div>
            <div className="text-center mt-12">
              <Link
                href="/gallery"
                className="inline-block bg-[#1e3a5f] text-white px-8 py-3 rounded-md font-semibold hover:bg-[#15283f] transition-colors"
              >
                View All Artwork
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Call to Action */}
      <section className="py-16 bg-[#1e3a5f] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
            Interested in a Commission?
          </h2>
          <p className="text-lg text-gray-200 mb-8">
            Create a unique piece that captures your vision and tells your
            story.
          </p>
          <Link
            href="/contact"
            className="inline-block bg-[#d4af37] text-[#1e3a5f] px-8 py-3 rounded-md font-semibold hover:bg-[#c09d2f] transition-colors shadow-lg"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}