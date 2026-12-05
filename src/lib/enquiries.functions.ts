import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { enquiryStatuses, submissionSchema } from "./enquiry-schema";

export const getEnquiryChallenge = createServerFn({ method: "GET" }).handler(async () => {
  const { makeChallenge } = await import("./enquiry-challenge.server");
  return makeChallenge();
});

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => submissionSchema.parse(input))
  .handler(async ({ data }) => {
    // NV-1 fix: verify signed human-check challenge before any privileged action
    // (mirrors the pattern enforced in submitTestimonial)
    const { verifyChallenge } = await import("./enquiry-challenge.server");
    const challengeOk = await verifyChallenge(data.challenge, data.challengeId, data.answer);
    if (!challengeOk) {
      return { ok: false, error: "Challenge verification failed. Please refresh and try again." };
    }

    // Public submission: schema, honeypot, and challenge are all checked before privileged insert.
    try {
      const { supabaseAdmin, SupabaseAdminConfigurationError } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.from("contact_enquiries").insert({ id: data.id, name: data.name, phone: data.phone, work_type: data.type, location: data.location, message: data.message });
      if (error && error.code !== "23505") {
        // Log diagnostic codes only; never log submitted personal details or raw database responses.
        console.error("[Enquiries] Supabase insert failed", { code: error.code });
        if (error.code === "42501") {
          return { ok: false, error: "The enquiry database permissions are not configured correctly. Please contact us by phone or email." };
        }
        if (error.code === "42P01") {
          return { ok: false, error: "The enquiry database table has not been set up yet. Please contact us by phone or email." };
        }
        return { ok: false, error: "We couldn't reach the enquiry database, so your details were not saved. Please try again shortly or use the phone or email links below." };
      }
    } catch (cause) {
      if (cause instanceof Error && cause.name === "SupabaseAdminConfigurationError") {
        return { ok: false, error: "The contact form is missing its Supabase server configuration, so your enquiry was not saved. Please contact us by phone or email." };
      }
      console.error("[Enquiries] Supabase insert could not complete", { errorType: cause instanceof Error ? cause.name : "unknown" });
      return { ok: false, error: "We couldn't reach the enquiry database, so your details were not saved. Please try again shortly or use the phone or email links below." };
    }
    // Reusing the same submission ID is a safe retry, never a second row.
    const { sendEnquiryNotification } = await import("./enquiry-notification.server");
    const emailNotification = await sendEnquiryNotification(data.id, data);
    return { ok: true, error: null, emailNotification };
  });

export const listEnquiries = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (roleError || !admin) return { allowed: false, rows: [] };
  const { data, error } = await context.supabase.from("contact_enquiries").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error("Enquiries could not be loaded. Please try again.");
  return { allowed: true, rows: data ?? [] };
});

export const manageEnquiry = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), action: z.enum(["status", "delete"]), status: z.enum(enquiryStatuses).optional() }).refine((v) => v.action !== "status" || Boolean(v.status)).parse(input))
  .handler(async ({ context, data }) => {
    const { data: admin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!admin) throw new Error("Administrator access required.");
    let result;
    if (data.action === "delete") {
      result = await context.supabase.from("contact_enquiries").delete().eq("id", data.id);
    } else {
      const status = data.status;
      if (!status) throw new Error("Please choose a status.");
      result = await context.supabase.from("contact_enquiries").update({ status }).eq("id", data.id);
    }
    if (result.error) throw new Error("Changes could not be saved. Please try again.");
    return { ok: true };
  });
