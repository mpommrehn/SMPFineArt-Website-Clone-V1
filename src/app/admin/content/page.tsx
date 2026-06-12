'use client';

import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';

const inputClass = 'w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#d4af37] focus:border-transparent';

export default function AdminContentPage() {
  const [selectedPage, setSelectedPage] = useState('home');
  const [homeContent, setHomeContent] = useState({
    hero: {
      title: 'Welcome to SMP Fine Art',
      subtitle: 'Classical Oil Paintings by Susan M Pommrehn',
      description: 'Capturing moments, emotions, and the essence of place through portraiture and landscape painting.',
    },
  });
  const [aboutContent, setAboutContent] = useState({
    title: 'About the Artist',
    subtitle: 'Susan M Pommrehn',
    bio: '',
  });
  const [galleryContent, setGalleryContent] = useState({
    title: 'Gallery Collections',
    subtitle: 'Explore our curated collections of fine art',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const [homeRes, aboutRes, galleryRes] = await Promise.all([
        fetch('/api/admin/page-content?page=home'),
        fetch('/api/admin/page-content?page=about'),
        fetch('/api/admin/page-content?page=gallery'),
      ]);

      const [homeData, aboutData, galleryData] = await Promise.all([
        homeRes.json(),
        aboutRes.json(),
        galleryRes.json(),
      ]);

      if (homeData?.content) setHomeContent(JSON.parse(homeData.content));
      if (aboutData?.content) setAboutContent(JSON.parse(aboutData.content));
      if (galleryData?.content) setGalleryContent(JSON.parse(galleryData.content));
    } catch (error) {
      console.error('Error fetching content:', error);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage('');

    try {
      const page = selectedPage;
      const content =
        selectedPage === 'home'
          ? homeContent
          : selectedPage === 'about'
          ? aboutContent
          : galleryContent;

      const response = await fetch('/api/admin/page-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page, content: JSON.stringify(content) }),
      });

      if (response.ok) {
        setSaveMessage('Content saved successfully!');
        setTimeout(() => setSaveMessage(''), 3000);
      } else {
        setSaveMessage('Failed to save content');
      }
    } catch (error) {
      setSaveMessage('An error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  const pages = [
    { key: 'home', label: 'Home Page' },
    { key: 'gallery', label: 'Gallery Page' },
    { key: 'about', label: 'About Page' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-gray-900">Content Editor</h1>
        <p className="mt-2 text-gray-600">Manage page content and text</p>
      </div>

      {/* Page Selector */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex space-x-2">
          {pages.map((p) => (
            <button
              key={p.key}
              onClick={() => setSelectedPage(p.key)}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                selectedPage === p.key
                  ? 'bg-[#1e3a5f] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Editor */}
      <div className="bg-white rounded-lg shadow-md p-6">
        {selectedPage === 'home' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Home Page Content</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hero Title</label>
              <input
                type="text"
                value={homeContent?.hero?.title || ''}
                onChange={(e) =>
                  setHomeContent({ ...homeContent, hero: { ...homeContent.hero, title: e.target.value } })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hero Subtitle</label>
              <input
                type="text"
                value={homeContent?.hero?.subtitle || ''}
                onChange={(e) =>
                  setHomeContent({ ...homeContent, hero: { ...homeContent.hero, subtitle: e.target.value } })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hero Description</label>
              <textarea
                value={homeContent?.hero?.description || ''}
                onChange={(e) =>
                  setHomeContent({ ...homeContent, hero: { ...homeContent.hero, description: e.target.value } })
                }
                rows={4}
                className={inputClass}
              />
            </div>
          </div>
        )}

        {selectedPage === 'gallery' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Gallery Page Content</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Page Title</label>
              <input
                type="text"
                value={galleryContent?.title || ''}
                onChange={(e) => setGalleryContent({ ...galleryContent, title: e.target.value })}
                className={inputClass}
                placeholder="Gallery Collections"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Page Subtitle</label>
              <input
                type="text"
                value={galleryContent?.subtitle || ''}
                onChange={(e) => setGalleryContent({ ...galleryContent, subtitle: e.target.value })}
                className={inputClass}
                placeholder="Explore our curated collections of fine art"
              />
            </div>
          </div>
        )}

        {selectedPage === 'about' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">About Page Content</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Page Title</label>
              <input
                type="text"
                value={aboutContent?.title || ''}
                onChange={(e) => setAboutContent({ ...aboutContent, title: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle</label>
              <input
                type="text"
                value={aboutContent?.subtitle || ''}
                onChange={(e) => setAboutContent({ ...aboutContent, subtitle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Artist Biography</label>
              <textarea
                value={aboutContent?.bio || ''}
                onChange={(e) => setAboutContent({ ...aboutContent, bio: e.target.value })}
                rows={12}
                className={inputClass}
                placeholder="Enter the artist's biography here. Use \n\n to separate paragraphs."
              />
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="mt-6 flex items-center space-x-4">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center space-x-2 bg-[#1e3a5f] text-white px-6 py-2 rounded-md hover:bg-[#15283f] transition-colors disabled:opacity-50"
          >
            <Save size={18} />
            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
          </button>
          {saveMessage && (
            <span
              className={`text-sm ${
                saveMessage.includes('success') ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {saveMessage}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}