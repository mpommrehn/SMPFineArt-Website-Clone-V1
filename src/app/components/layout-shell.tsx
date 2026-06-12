'use client';

import { usePathname } from 'next/navigation';
import Header from './header';
import Footer from './footer';

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith('/admin');

  if (isAdminPage) {
    // Admin pages have their own layout (AdminNav) — no public header/footer
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main className="pt-20 min-h-screen">{children}</main>
      <Footer />
    </>
  );
}
