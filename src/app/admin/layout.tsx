export const dynamic = 'force-dynamic';

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import AdminNav from './_components/admin-nav';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth protection is handled by middleware.ts (no redirect here to avoid loops)
  // Only show admin nav if user is authenticated
  const session = await getServerSession(authOptions);
  const isAdmin = session && (session.user as any)?.role === 'admin';

  if (!isAdmin) {
    // Not authenticated — render login page without admin chrome
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}