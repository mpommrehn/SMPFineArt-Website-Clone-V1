'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Plus, Trash2, Star, Pencil, Check, X, Upload, ImagePlus } from 'lucide-react';

interface ArtworkData {
  id: string;
  title: string;
  description: string | null;
  medium: string | null;
  dimensions: string | null;
  year: number | null;
  price: number | null;
  imageUrl: string;
  cloudStoragePath: string | null;
  isFeatured: boolean;
  isAvailable: boolean;
  isPublic: boolean;
}

interface EditableFields {
  title: string;
  description: string;
  medium: string;
  dimensions: string;
  year: string;
  price: string;
}

export default function AdminGalleryDetailPage({ params }: { params: { id: string } }) {
  const [gallery, setGallery] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddArtworkForm, setShowAddArtworkForm] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState<EditableFields>({
    title: '', description: '', medium: '', dimensions: '', year: '', price: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [replacingImageId, setReplacingImageId] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<{ id: string; type: 'success' | 'error'; text: string } | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [newArtwork, setNewArtwork] = useState({
    title: '', description: '', medium: '', dimensions: '', year: '', price: '', isFeatured: false,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchGallery();
  }, [params.id]);

  // Auto-clear save messages
  useEffect(() => {
    if (saveMessage) {
      const timer = setTimeout(() => setSaveMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveMessage]);

  const fetchGallery = async () => {
    try {
      const response = await fetch(`/api/admin/galleries/${params.id}`);
      const data = await response.json();
      setGallery(data?.gallery || null);
    } catch (error) {
      console.error('Error fetching gallery:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  // Upload a file to S3 and return { imageUrl, cloudStoragePath }
  const uploadFileToS3 = async (file: File): Promise<{ imageUrl: string; cloudStoragePath: string }> => {
    const presignedResponse = await fetch('/api/upload/presigned', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: file.name, contentType: file.type, isPublic: true }),
    });
    if (!presignedResponse.ok) throw new Error('Failed to get upload URL');
    const { uploadUrl, cloud_storage_path } = await presignedResponse.json();

    const urlObj = new URL(uploadUrl);
    const signedHeaders = urlObj.searchParams.get('X-Amz-SignedHeaders');
    const uploadHeaders: Record<string, string> = { 'Content-Type': file.type };
    if (signedHeaders?.includes('content-disposition')) {
      uploadHeaders['Content-Disposition'] = 'attachment';
    }

    const uploadResponse = await fetch(uploadUrl, { method: 'PUT', headers: uploadHeaders, body: file });
    if (!uploadResponse.ok) throw new Error('Failed to upload file');

    return { imageUrl: uploadUrl.split('?')[0], cloudStoragePath: cloud_storage_path };
  };

  const handleAddArtwork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) { alert('Please select an image'); return; }
    setIsUploading(true);
    try {
      const { imageUrl, cloudStoragePath } = await uploadFileToS3(selectedFile);
      const artworkResponse = await fetch('/api/admin/artworks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newArtwork, imageUrl, cloudStoragePath, isPublic: true, galleryId: params.id,
        }),
      });
      if (artworkResponse.ok) {
        setShowAddArtworkForm(false);
        setNewArtwork({ title: '', description: '', medium: '', dimensions: '', year: '', price: '', isFeatured: false });
        setSelectedFile(null);
        fetchGallery();
      } else {
        const data = await artworkResponse.json();
        alert(data.error || 'Failed to create artwork');
      }
    } catch (error) {
      console.error('Error adding artwork:', error);
      alert('An error occurred while uploading');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteArtwork = async (artworkId: string) => {
    if (!confirm('Are you sure you want to delete this artwork?')) return;
    try {
      const response = await fetch(`/api/admin/artworks/${artworkId}`, { method: 'DELETE' });
      if (response.ok) fetchGallery();
      else alert('Failed to delete artwork');
    } catch { alert('An error occurred'); }
  };

  const handleToggleFeatured = async (artworkId: string, currentFeatured: boolean) => {
    try {
      const response = await fetch(`/api/admin/artworks/${artworkId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !currentFeatured }),
      });
      if (response.ok) fetchGallery();
      else alert('Failed to update artwork');
    } catch { alert('An error occurred'); }
  };

  // --- Edit artwork details ---
  const startEditing = (artwork: ArtworkData) => {
    setEditingId(artwork.id);
    setEditFields({
      title: artwork.title || '',
      description: artwork.description || '',
      medium: artwork.medium || '',
      dimensions: artwork.dimensions || '',
      year: artwork.year?.toString() || '',
      price: artwork.price?.toString() || '',
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditFields({ title: '', description: '', medium: '', dimensions: '', year: '', price: '' });
  };

  const saveEditing = async (artworkId: string) => {
    if (!editFields.title.trim()) {
      setSaveMessage({ id: artworkId, type: 'error', text: 'Title is required' });
      return;
    }
    setIsSaving(true);
    try {
      const response = await fetch(`/api/admin/artworks/${artworkId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editFields.title.trim(),
          description: editFields.description.trim() || null,
          medium: editFields.medium.trim() || null,
          dimensions: editFields.dimensions.trim() || null,
          year: editFields.year.trim() || null,
          price: editFields.price.trim() || null,
        }),
      });
      if (response.ok) {
        setSaveMessage({ id: artworkId, type: 'success', text: 'Saved!' });
        setEditingId(null);
        fetchGallery();
      } else {
        const data = await response.json();
        setSaveMessage({ id: artworkId, type: 'error', text: data.error || 'Save failed' });
      }
    } catch {
      setSaveMessage({ id: artworkId, type: 'error', text: 'Network error' });
    } finally {
      setIsSaving(false);
    }
  };

  // --- Replace image ---
  const startImageReplace = (artworkId: string) => {
    setReplacingImageId(artworkId);
    // trigger hidden file input
    setTimeout(() => imageInputRef.current?.click(), 50);
  };

  const handleImageReplace = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replacingImageId) {
      setReplacingImageId(null);
      return;
    }
    setIsSaving(true);
    try {
      const { imageUrl, cloudStoragePath } = await uploadFileToS3(file);
      const response = await fetch(`/api/admin/artworks/${replacingImageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, cloudStoragePath, isPublic: true }),
      });
      if (response.ok) {
        setSaveMessage({ id: replacingImageId, type: 'success', text: 'Image replaced!' });
        fetchGallery();
      } else {
        setSaveMessage({ id: replacingImageId, type: 'error', text: 'Failed to update image' });
      }
    } catch {
      setSaveMessage({ id: replacingImageId!, type: 'error', text: 'Upload error' });
    } finally {
      setIsSaving(false);
      setReplacingImageId(null);
      // reset the file input
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!gallery) {
    return <div className="text-center py-12">Gallery not found</div>;
  }

  return (
    <div className="space-y-6">
      {/* Hidden file input for image replacement */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageReplace}
      />

      <div>
        <Link
          href="/admin/galleries"
          className="inline-flex items-center text-gray-600 hover:text-[#d4af37] mb-4 transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Galleries
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-900">
              {gallery?.name || 'Untitled Gallery'}
            </h1>
            <p className="mt-2 text-gray-600">
              {gallery?.artworks?.length || 0} artworks
            </p>
          </div>
          <button
            onClick={() => setShowAddArtworkForm(true)}
            className="flex items-center space-x-2 bg-[#1e3a5f] text-white px-4 py-2 rounded-md hover:bg-[#15283f] transition-colors"
          >
            <Plus size={20} />
            <span>Add Artwork</span>
          </button>
        </div>
      </div>

      {/* Add Artwork Form */}
      {showAddArtworkForm && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Add New Artwork</h2>
          <form onSubmit={handleAddArtwork} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                <input
                  type="text"
                  required
                  value={newArtwork.title}
                  onChange={(e) => setNewArtwork({ ...newArtwork, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Medium</label>
                <input
                  type="text"
                  value={newArtwork.medium}
                  onChange={(e) => setNewArtwork({ ...newArtwork, medium: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                  placeholder="Oil on canvas, Charcoal, etc."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dimensions</label>
                <input
                  type="text"
                  value={newArtwork.dimensions}
                  onChange={(e) => setNewArtwork({ ...newArtwork, dimensions: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                  placeholder='12x16"'
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                <input
                  type="text"
                  value={newArtwork.year}
                  onChange={(e) => setNewArtwork({ ...newArtwork, year: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                  placeholder="2024"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={newArtwork.description}
                onChange={(e) => setNewArtwork({ ...newArtwork, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Image *</label>
              <input
                type="file"
                accept="image/*"
                required
                onChange={handleFileChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="featured"
                checked={newArtwork.isFeatured}
                onChange={(e) => setNewArtwork({ ...newArtwork, isFeatured: e.target.checked })}
                className="h-4 w-4 text-[#d4af37] focus:ring-[#d4af37] border-gray-300 rounded"
              />
              <label htmlFor="featured" className="ml-2 text-sm text-gray-700">
                Feature on homepage
              </label>
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={isUploading}
                className="bg-[#1e3a5f] text-white px-4 py-2 rounded-md hover:bg-[#15283f] transition-colors disabled:opacity-50"
              >
                {isUploading ? 'Uploading...' : 'Add Artwork'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddArtworkForm(false)}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Artworks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {gallery?.artworks && gallery.artworks.length > 0 ? (
          gallery.artworks.map((artwork: ArtworkData) => {
            const isEditing = editingId === artwork.id;
            const msg = saveMessage?.id === artwork.id ? saveMessage : null;

            return (
              <div key={artwork.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                {/* Image with overlay actions */}
                <div className="relative aspect-[3/4] bg-gray-100 group">
                  <Image
                    src={artwork.imageUrl || '/placeholder.jpg'}
                    alt={artwork.title || 'Artwork'}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  {/* Featured star */}
                  <button
                    onClick={() => handleToggleFeatured(artwork.id, artwork.isFeatured)}
                    className={`absolute top-2 right-2 p-2 rounded-full z-10 ${
                      artwork.isFeatured ? 'bg-[#d4af37] text-white' : 'bg-white/80 text-gray-600'
                    } hover:scale-110 transition-transform`}
                    title={artwork.isFeatured ? 'Remove from featured' : 'Add to featured'}
                  >
                    <Star size={18} fill={artwork.isFeatured ? 'currentColor' : 'none'} />
                  </button>
                  {/* Replace image overlay */}
                  <button
                    onClick={() => startImageReplace(artwork.id)}
                    disabled={isSaving && replacingImageId === artwork.id}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-black/0 group-hover:bg-black/40 transition-colors z-[5] cursor-pointer"
                    title="Click to replace image"
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center text-white">
                      {isSaving && replacingImageId === artwork.id ? (
                        <span className="text-sm font-medium">Uploading…</span>
                      ) : (
                        <>
                          <ImagePlus size={28} />
                          <span className="text-sm font-medium mt-1">Replace Image</span>
                        </>
                      )}
                    </span>
                  </button>
                </div>

                {/* Details panel */}
                <div className="p-4">
                  {/* Save message toast */}
                  {msg && (
                    <div className={`mb-2 text-sm font-medium px-2 py-1 rounded ${
                      msg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {msg.text}
                    </div>
                  )}

                  {isEditing ? (
                    /* ---- EDIT MODE ---- */
                    <div className="space-y-2">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-0.5">Title *</label>
                        <input
                          type="text"
                          value={editFields.title}
                          onChange={(e) => setEditFields({ ...editFields, title: e.target.value })}
                          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-0.5">Medium</label>
                        <input
                          type="text"
                          value={editFields.medium}
                          onChange={(e) => setEditFields({ ...editFields, medium: e.target.value })}
                          placeholder="Oil on canvas, Charcoal…"
                          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-0.5">Dimensions</label>
                          <input
                            type="text"
                            value={editFields.dimensions}
                            onChange={(e) => setEditFields({ ...editFields, dimensions: e.target.value })}
                            placeholder='12x16"'
                            className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-0.5">Year</label>
                          <input
                            type="text"
                            value={editFields.year}
                            onChange={(e) => setEditFields({ ...editFields, year: e.target.value })}
                            placeholder="2024"
                            className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-0.5">Description</label>
                        <textarea
                          value={editFields.description}
                          onChange={(e) => setEditFields({ ...editFields, description: e.target.value })}
                          rows={2}
                          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-[#d4af37] focus:border-transparent"
                        />
                      </div>
                      {/* Save / Cancel row */}
                      <div className="flex items-center space-x-2 pt-1">
                        <button
                          onClick={() => saveEditing(artwork.id)}
                          disabled={isSaving}
                          className="flex items-center space-x-1 bg-[#1e3a5f] text-white text-sm px-3 py-1.5 rounded hover:bg-[#15283f] transition-colors disabled:opacity-50"
                        >
                          <Check size={14} />
                          <span>{isSaving ? 'Saving…' : 'Save'}</span>
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="flex items-center space-x-1 bg-gray-200 text-gray-700 text-sm px-3 py-1.5 rounded hover:bg-gray-300 transition-colors"
                        >
                          <X size={14} />
                          <span>Cancel</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* ---- VIEW MODE ---- */
                    <>
                      <h3 className="font-semibold text-gray-900 truncate">{artwork.title || 'Untitled'}</h3>
                      <p className="text-sm text-gray-600 mt-1">{artwork.medium || 'No medium specified'}</p>
                      {artwork.dimensions && <p className="text-sm text-gray-500">{artwork.dimensions}</p>}
                      {artwork.year && <p className="text-sm text-gray-500">Year: {artwork.year}</p>}
                      {artwork.description && (
                        <p className="text-sm text-gray-400 mt-1 line-clamp-2">{artwork.description}</p>
                      )}
                      <div className="mt-3 flex items-center justify-between">
                        <button
                          onClick={() => startEditing(artwork)}
                          className="flex items-center space-x-1 text-[#1e3a5f] hover:text-[#d4af37] text-sm font-medium transition-colors"
                        >
                          <Pencil size={14} />
                          <span>Edit Details</span>
                        </button>
                        <button
                          onClick={() => handleDeleteArtwork(artwork.id)}
                          className="flex items-center space-x-1 text-red-600 hover:text-red-700 text-sm"
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-600">No artworks yet. Add your first piece!</p>
          </div>
        )}
      </div>
    </div>
  );
}
