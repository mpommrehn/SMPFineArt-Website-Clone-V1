import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/prisma';
import { sanitizeJsonContent } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

// STRICT ALLOWLIST — only these pages can have managed content.
// Adding a new CMS page requires explicitly adding it here.
const ALLOWED_PAGES = ['home', 'about'] as const;
type AllowedPage = typeof ALLOWED_PAGES[number];

function isAllowedPage(page: string): page is AllowedPage {
  return ALLOWED_PAGES.includes(page as AllowedPage);
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page');

    if (!page || !isAllowedPage(page)) {
      return NextResponse.json(
        { error: `Page must be one of: ${ALLOWED_PAGES.join(', ')}` },
        { status: 400 }
      );
    }

    const content = await prisma.pageContent.findUnique({
      where: { page },
    });

    return NextResponse.json({ content: content?.content || '' });
  } catch (error) {
    console.error('Error fetching page content:', error);
    return NextResponse.json(
      { error: 'Failed to fetch page content' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Guard against oversized payloads
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 100000) {
      return NextResponse.json({ error: 'Request body too large' }, { status: 413 });
    }

    const data = await request.json();
    const { page, content } = data;

    // Strict page allowlist
    if (!page || !isAllowedPage(page)) {
      return NextResponse.json(
        { error: `Page must be one of: ${ALLOWED_PAGES.join(', ')}` },
        { status: 400 }
      );
    }

    if (content === undefined || content === null) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    // Validate content is well-formed JSON object, capped at 50KB
    const sanitizedContent = sanitizeJsonContent(content, 50000);
    if (!sanitizedContent) {
      return NextResponse.json(
        { error: 'Content must be a valid JSON object (max 50KB)' },
        { status: 400 }
      );
    }

    const pageContent = await prisma.pageContent.upsert({
      where: { page },
      update: { content: sanitizedContent },
      create: { page, content: sanitizedContent },
    });

    return NextResponse.json({ pageContent });
  } catch (error) {
    console.error('Error updating page content:', error);
    return NextResponse.json(
      { error: 'Failed to update page content' },
      { status: 500 }
    );
  }
}