export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Image as ImageIcon, Layers, Mail, Users } from 'lucide-react';

export default async function AdminDashboard() {
  const [galleryCount, artworkCount, submissionCount, newsletterCount] =
    await Promise.all([
      prisma.gallery.count(),
      prisma.artwork.count(),
      prisma.contactSubmission.count({ where: { status: 'new' } }),
      prisma.newsletterSignup.count({ where: { status: 'active' } }),
    ]);

  const recentSubmissions = await prisma.contactSubmission.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  const stats = [
    {
      name: 'Galleries',
      value: galleryCount,
      icon: Layers,
      href: '/admin/galleries',
      color: 'bg-blue-500',
    },
    {
      name: 'Artworks',
      value: artworkCount,
      icon: ImageIcon,
      href: '/admin/galleries',
      color: 'bg-green-500',
    },
    {
      name: 'New Submissions',
      value: submissionCount,
      icon: Mail,
      href: '/admin/submissions',
      color: 'bg-yellow-500',
    },
    {
      name: 'Newsletter Signups',
      value: newsletterCount,
      icon: Users,
      href: '/admin/newsletter',
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">Welcome to your gallery admin panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.name}
              href={stat.href}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${stat.color}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Submissions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Recent Contact Submissions
          </h2>
          <Link
            href="/admin/submissions"
            className="text-sm text-[#d4af37] hover:text-[#c09d2f] font-medium"
          >
            View All
          </Link>
        </div>
        {recentSubmissions && recentSubmissions.length > 0 ? (
          <div className="space-y-4">
            {recentSubmissions.map((submission: any) => (
              <div
                key={submission?.id}
                className="border-b border-gray-200 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {submission?.name || 'Unknown'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {submission?.email || 'No email'}
                    </p>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {submission?.message || 'No message'}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      submission?.status === 'new'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {submission?.status || 'unknown'}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {submission?.createdAt
                    ? new Date(submission.createdAt).toLocaleDateString()
                    : 'Unknown date'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No submissions yet</p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          href="/admin/galleries"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Manage Galleries
          </h3>
          <p className="text-gray-600 text-sm">
            Create, edit, and organize your gallery collections
          </p>
        </Link>
        <Link
          href="/admin/content"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Edit Content
          </h3>
          <p className="text-gray-600 text-sm">
            Update page content, artist bio, and site information
          </p>
        </Link>
      </div>
    </div>
  );
}