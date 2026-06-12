export const dynamic = 'force-dynamic';

import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import LayoutShell from './components/layout-shell';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  title: 'SMP Fine Art - Classical Oil Paintings by Susan M Pommrehn',
  description:
    'Explore classical oil paintings by Susan M Pommrehn. Specializing in portraiture and landscape painting, capturing moments and emotions through art.',
  openGraph: {
    title: 'SMP Fine Art - Classical Oil Paintings by Susan M Pommrehn',
    description:
      'Explore classical oil paintings by Susan M Pommrehn. Specializing in portraiture and landscape painting.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <script src="https://apps.abacus.ai/chatllm/appllm-lib.js"></script>
      </head>
      <body className="font-sans antialiased">
        <Providers>
          <LayoutShell>{children}</LayoutShell>
        </Providers>
      </body>
    </html>
  );
}