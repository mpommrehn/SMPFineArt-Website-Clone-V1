import { NextResponse } from 'next/server';

// SECURITY: Public signup is permanently disabled.
// Admin accounts are created only via the database seed script.
// This endpoint exists only to return a clear error message.
export async function POST() {
  return NextResponse.json(
    { error: 'Registration is disabled. Contact the site administrator.' },
    { status: 403 }
  );
}
