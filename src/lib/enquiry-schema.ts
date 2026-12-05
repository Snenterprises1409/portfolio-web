import { z } from "zod";

export const enquiryWorkTypes = [
  "Home Wiring",
  "Shop or Office",
  "Industrial",
  "Repair & Maintenance",
  "Other",
] as const;
export const enquiryStatuses = ["new", "in_progress", "completed", "archived"] as const;
export const enquirySchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(160)
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+ -]{7,15}$/, "Please enter a valid phone number"),
  type: z.enum(enquiryWorkTypes),
  location: z.string().trim().max(120),
  message: z.string().trim().max(1000),
});
export const submissionSchema = enquirySchema.extend({
  id: z.string().uuid(),
  website: z
    .string()
    .max(100)
    .refine((value) => value === "", "Please try again"),
  // Human-check challenge fields (mirror submitTestimonial pattern)
  challengeId: z.string().uuid(),
  challenge: z.string().min(1, "Missing challenge token"),
  answer: z.string().min(1, "Missing challenge answer"),
});
export type Enquiry = z.infer<typeof enquirySchema>;

export function enquiryWhatsAppText(data: Enquiry) {
  return `Enquiry from ${data.name} (${data.phone})\nType of work: ${data.type}\nLocation: ${data.location}\n${data.message}`;
}
