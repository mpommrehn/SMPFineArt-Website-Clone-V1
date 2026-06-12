import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIP } from '@/lib/rate-limit';
import { escapeHtml, sanitizeEmail, sanitizeText } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    // Rate limit: 5 submissions per 15 minutes per IP
    const clientIP = getClientIP(request);
    const { limited } = rateLimit(`contact:${clientIP}`, 5, 15 * 60 * 1000);
    if (limited) {
      return NextResponse.json(
        { error: 'Too many submissions. Please try again later.' },
        { status: 429 }
      );
    }

    const data = await request.json();

    // Sanitize and validate all inputs
    const name = sanitizeText(data.name, 100);
    const email = sanitizeEmail(data.email);
    const message = sanitizeText(data.message, 5000);

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'All fields are required and must be valid' },
        { status: 400 }
      );
    }

    // Save to database (sanitized values)
    const submission = await prisma.contactSubmission.create({
      data: {
        name,
        email,
        message,
        status: 'new',
      },
    });

    // Send email notification with HTML-escaped user input to prevent XSS
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e3a5f; border-bottom: 2px solid #d4af37; padding-bottom: 10px;">
          New Contact Form Submission
        </h2>
        <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 10px 0;"><strong>Name:</strong> ${safeName}</p>
          <p style="margin: 10px 0;"><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
          <p style="margin: 10px 0;"><strong>Message:</strong></p>
          <div style="background: white; padding: 15px; border-radius: 4px; border-left: 4px solid #d4af37;">
            ${safeMessage}
          </div>
        </div>
        <p style="color: #666; font-size: 12px;">
          Submitted at: ${new Date().toISOString()}
        </p>
      </div>
    `;

    const appUrl = process.env.NEXTAUTH_URL || '';
    const appName = appUrl ? new URL(appUrl).hostname.split('.')[0] : 'SMP Fine Art';

    try {
      const response = await fetch('https://apps.abacus.ai/api/sendNotificationEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deployment_token: process.env.ABACUSAI_API_KEY,
          app_id: process.env.WEB_APP_ID,
          notification_id: process.env.NOTIF_ID_CONTACT_FORM_SUBMISSION,
          subject: `New Contact Form Submission from ${name}`,
          body: htmlBody,
          is_html: true,
          recipient_email: 'Susan@SMPFineArt.com',
          sender_email: `noreply@${new URL(appUrl).hostname}`,
          sender_alias: appName,
        }),
      });

      const result = await response.json();
      if (!result.success && !result.notification_disabled) {
        console.error('Email notification failed:', result.message);
      }
    } catch (emailError) {
      console.error('Error sending email:', emailError);
    }

    return NextResponse.json(
      { success: true, message: 'Message sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}