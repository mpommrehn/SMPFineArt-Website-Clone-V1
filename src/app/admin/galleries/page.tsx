'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminGalleriesPage() {
  const [galleries, setGalleries] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showNewGalleryForm, setShowNewGalleryForm] = useState(false);
  const [newGallery, setNewGallery] = useState({ name: '', description: '', slug: '' });
  const router = useRouter();

  useEffect(() => {
    fetchGalleries();
  }, []);

  const fetchGalleries = async () => {
    try {
      const response = await fetch('/api/admin/galleries');
      const data = await response.json();
      setGalleries(data?.galleries || []);
    } catch (error) {
      console.error('Error fetching galleries:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/admin/galleries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGallery),
      });

      if (response.ok) {
        setShowNewGalleryForm(false);
        setNewGallery({ name: '', description: '', slug: '' });
        fetchGalleries();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to create gallery');
      }
    } catch (error) {
      alert('An error occurred');
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (!confirm('Are you sure you want to delete this gallery? All artworks in this gallery will also be deleted.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/galleries/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchGalleries();
      } else {
        alert('Failed to delete gallery');
      }
    } catch (error) {
      alert('An error occurred');
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900">Galleries</h1>
          <p className="mt-2 text-gray-600">Manage your gallery collections</p>
        </div>
        <button
          onClick={() => setShowNewGalleryForm(true)}
          className="flex items-center space-x-2 bg-[#1e3a5f] text-white px-4 py-2 rounded-md hover:bg-[#15283f] transition-colors"
        >
          <Plus size={20} />
          <span>New Gallery</span>
        </button>
      </div>

      {/* New Gallery Form */}
      {showNewGalleryForm && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Create New Gallery</h2>
          <form onSubmit={handleCreateGallery} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name *
              </label>
              <input
                type="text"
                required
                value={newGallery.name}
                onChange={(e) => {
                  const name = e.target.value;
                  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                  setNewGallery({ ...newGallery, name, slug });
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                placeholder="Gallery name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Slug *
              </label>
              <input
                type="text"
                required
                value={newGallery.slug}
                onChange={(e) => setNewGallery({ ...newGallery, slug: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                placeholder="gallery-slug"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={newGallery.description}
                onChange={(e) => setNewGallery({ ...newGallery, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                placeholder="Gallery description"
              />
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-[#1e3a5f] text-white px-4 py-2 rounded-md hover:bg-[#15283f] transition-colors"
              >
                Create Gallery
              </button>
              <button
                type="button"
                onClick={() => setShowNewGalleryForm(false)}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Galleries List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {galleries?.length > 0 ? (
          galleries.map((gallery: any) => (
            <div key={gallery?.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {gallery?.name || 'Untitled'}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {gallery?._count?.artworks || 0} artworks
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Link
                    href={`/admin/galleries/${gallery?.id}`}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                  >
                    <Edit size={18} />
                  </Link>
                  <button
                    onClick={() => handleDeleteGallery(gallery?.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              {gallery?.description && (
                <p className="text-sm text-gray-600 line-clamp-2">
                  {gallery.description}
                </p>
              )}
              <Link
                href={`/admin/galleries/${gallery?.id}`}
                className="inline-block mt-4 text-sm text-[#d4af37] hover:text-[#c09d2f] font-medium"
              >
                Manage Artworks →
              </Link>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-600">No galleries yet. Create your first gallery!</p>
          </div>
        )}
      </div>
    </div>
  );
}