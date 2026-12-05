import type { Enquiry } from "./enquiry-schema";
import { Resend } from "resend";
import { SITE } from "./site";

export type EnquiryNotificationStatus = "sent" | "not_configured" | "failed";

export async function sendEnquiryNotification(id: string, enquiry: Enquiry): Promise<EnquiryNotificationStatus> {
  const apiKey = process.env["RESEND_API_KEY"]?.trim();
  const from = process.env["ENQUIRY_FROM_EMAIL"]?.trim();
  const to = process.env["ENQUIRY_NOTIFICATION_EMAIL"]?.trim() || SITE.email;

  if (!apiKey || !from) {
    console.warn("[Email] Enquiry notification is not configured; the submission remains saved in Supabase.");
    return "not_configured";
  }

  // Hardening: strip CR/LF from interpolated fields to prevent plain-text line spoofing
  // in the notification email body. Fields come from user input (name, location, message).
  const sanitize = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

  const text = [
    "A new website enquiry was submitted.",
    "",
    `Name: ${sanitize(enquiry.name)}`,
    `Email: ${sanitize(enquiry.email || "Not provided")}`,
    `Phone: ${enquiry.phone}`,
    `Type of work: ${enquiry.type}`,
    `Area: ${sanitize(enquiry.location || "Not provided")}`,
    "",
    "Project details:",
    sanitize(enquiry.message || "Not provided"),
    "",
    "This enquiry is also available in the private S.N Enterprises admin dashboard.",
  ].join("\n");

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send(
      {
        from,
        to: [to],
        subject: "New website enquiry — S.N Enterprises",
        text,
        ...(enquiry.email ? { replyTo: enquiry.email } : {}),
      },
      { idempotencyKey: `contact-enquiry/${id}` },
    );

    if (error) {
      console.error("[Email] Enquiry notification failed.", { errorName: error.name });
      return "failed";
    }
    if (data?.id) console.info("[Email] Enquiry notification accepted by Resend.", { emailId: data.id });
    return "sent";
  } catch {
    console.error("[Email] Enquiry notification could not be sent.");
    return "failed";
  }
}
