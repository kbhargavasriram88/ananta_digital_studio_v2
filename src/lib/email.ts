import "server-only";
import { Resend } from "resend";
import { escapeHtml, stripCrlf } from "@/lib/security";

export async function sendEnquiryNotification(params: {
  referenceCode: string;
  name: string;
  phone: string;
  email?: string;
  serviceKey: string;
  productName?: string;
  eventDate?: string;
  location?: string;
  notes?: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const toEmail = process.env.STUDIO_NOTIFICATION_EMAIL;
  if (!apiKey || !fromEmail || !toEmail) return;

  try {
    const resend = new Resend(apiKey);
    const safeSubject = stripCrlf(
      `New Studio Enquiry ${params.referenceCode} — ${params.serviceKey}`
    );
    const safeReplyTo = params.email ? stripCrlf(params.email) : undefined;

    const html = `
      <div style="font-family: Arial, sans-serif; color: #1E1A16; max-width: 600px;">
        <h2 style="margin-bottom: 8px;">New Studio Enquiry (${escapeHtml(params.referenceCode)})</h2>
        <p style="color: #6E6258; margin-top: 0;">Received from ananthadigitalstudio.in</p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;"><strong>Name</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;">${escapeHtml(params.name)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;"><strong>Phone</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;">${escapeHtml(params.phone)}</td></tr>
          ${params.email ? `<tr><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;"><strong>Email</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;">${escapeHtml(params.email)}</td></tr>` : ""}
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;"><strong>Service</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;">${escapeHtml(params.serviceKey)}</td></tr>
          ${params.productName ? `<tr><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;"><strong>Product</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;">${escapeHtml(params.productName)}</td></tr>` : ""}
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;"><strong>Event Date</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;">${escapeHtml(params.eventDate || "Not specified")}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;"><strong>Location</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;">${escapeHtml(params.location || "Not specified")}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;"><strong>Notes</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5ddd0;">${escapeHtml(params.notes || "None")}</td></tr>
        </table>
      </div>
    `;

    await resend.emails.send({
      from: stripCrlf(fromEmail),
      to: [stripCrlf(toEmail)],
      ...(safeReplyTo ? { replyTo: safeReplyTo } : {}),
      subject: safeSubject,
      html,
    });
  } catch {
    // Email notification failures are isolated so customer enquiry submission succeeds
  }
}
