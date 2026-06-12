'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

interface ArtworkCardProps {
  artwork: {
    id: string;
    title: string;
    imageUrl: string;
    medium: string | null;
    dimensions: string | null;
    year: string | null;
  };
  gallerySlug?: string;
}

export default function ArtworkCard({ artwork, gallerySlug }: ArtworkCardProps) {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5 }}
      className="group cursor-pointer"
    >
      <div className="relative aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
        <Image
          src={artwork?.imageUrl || '/placeholder.jpg'}
          alt={artwork?.title || 'Artwork'}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
            <h3 className="font-semibold text-lg mb-1">{artwork?.title || 'Untitled'}</h3>
            {artwork?.medium && (
              <p className="text-sm text-gray-200">{artwork.medium}</p>
            )}
            {artwork?.year && (
              <p className="text-xs text-gray-300 mt-1">{artwork.year}</p>
            )}
          </div>
        </div>
      </div>
      <div className="mt-3">
        <h3 className="font-medium text-gray-900 truncate">{artwork?.title || 'Untitled'}</h3>
        {artwork?.dimensions && (
          <p className="text-sm text-gray-600 mt-1">{artwork.dimensions}</p>
        )}
      </div>
    </motion.div>
  );
}