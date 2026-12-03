import { describe, expect, it } from "vitest";
import { enquirySchema, enquiryWhatsAppText, submissionSchema } from "@/lib/enquiry-schema";
import { SITE } from "@/lib/site";

const input = { name: "Test enquiry", phone: "+91 9000000000", type: "Home Wiring", location: "Test area", message: "Repair a switch" };
describe("Contact enquiry rules", () => {
  it("rejects an empty name", () => { expect(enquirySchema.safeParse({ ...input, name: "  " }).success).toBe(false); });
  it("rejects invalid phone characters", () => { expect(enquirySchema.safeParse({ ...input, phone: "<script>" }).success).toBe(false); });
  it("accepts only offered work types", () => { expect(enquirySchema.safeParse({ ...input, type: "Unexpected" }).success).toBe(false); });
  it("blocks a filled spam trap", () => { expect(submissionSchema.safeParse({ ...input, id: "12345678-1234-4234-8234-123456789abc", website: "spam" }).success).toBe(false); });
  it("preserves the WhatsApp enquiry details", () => { expect(enquiryWhatsAppText(enquirySchema.parse(input))).toBe("Enquiry from Test enquiry (+91 9000000000)\nType of work: Home Wiring\nLocation: Test area\nRepair a switch"); });
  it("shows the supplied completed project total", () => { expect(SITE.completedProjects).toBe(74); });
  it("shows the supplied ongoing project total", () => { expect(SITE.ongoingProjects).toBe(6); });
});
