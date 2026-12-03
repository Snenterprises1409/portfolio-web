import { z } from "zod";

export const workCategories = ["Residential Wiring", "Commercial Fit-Outs", "Industrial Panels", "Repairs & Upgrades"] as const;

export const testimonialSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  locality: z.string().trim().max(80),
  workDone: z.string().trim().max(80),
  rating: z.number().int().min(1).max(5),
  message: z.string().trim().min(10, "Please write at least 10 characters").max(800),
});
export const testimonialSubmissionSchema = testimonialSchema.extend({
  id: z.string().uuid(),
  challenge: z.string().max(500),
  answer: z.string().trim().regex(/^\d{1,2}$/, "Please answer the security question"),
  website: z.string().max(100).refine((v) => v === "", "Please try again"),
});
export type TestimonialInput = z.infer<typeof testimonialSchema>;
