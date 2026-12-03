import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { testimonialSubmissionSchema } from "./showcase-schema";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const h = new Headers(init?.headers);
      if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
      h.set("apikey", key);
      return fetch(input, { ...init, headers: h });
    } },
  });
}

export const listApprovedTestimonials = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("testimonials").select("id, name, locality, work_done, rating, message, created_at, owner_reply, reply_published").eq("approved", true).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Testimonials could not be loaded.");
  return (data ?? []).map(({ owner_reply, reply_published, ...t }) => ({ ...t, reply: reply_published ? owner_reply : null }));
});

export const listWorkItems = createServerFn({ method: "GET" }).handler(async () => {
  const client = publicClient();
  const { data, error } = await client.from("work_items").select("id, title, category, image_path, created_at").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error("Work could not be loaded.");
  const rows = data ?? [];
  if (!rows.length) return [];
  const { data: signed } = await client.storage.from("work-images").createSignedUrls(rows.map((r) => r.image_path), 60 * 60 * 24);
  return rows.map((r, i) => ({ ...r, url: signed?.[i]?.signedUrl ?? "" }));
});

export const submitTestimonial = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => testimonialSubmissionSchema.parse(input))
  .handler(async ({ data }) => {
    const { verifyChallenge } = await import("./enquiry-challenge.server");
    if (!(await verifyChallenge(data.challenge, data.id, data.answer))) return { ok: false, error: "Please check your security answer, or refresh the question." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("testimonials").insert({ id: data.id, name: data.name, locality: data.locality, work_done: data.workDone, rating: data.rating, message: data.message, approved: false });
    if (error && error.code !== "23505") return { ok: false, error: "Your testimonial could not be saved. Please try again." };
    return { ok: true, error: null };
  });

export const listAllTestimonials = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: admin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!admin) return { allowed: false, rows: [] };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("testimonials").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error("Testimonials could not be loaded.");
  return { allowed: true, rows: data ?? [] };
});

export const manageTestimonial = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), action: z.enum(["approve", "hide", "delete"]) }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: admin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!admin) throw new Error("Administrator access required.");
    const table = context.supabase.from("testimonials");
    const result = data.action === "delete" ? await table.delete().eq("id", data.id) : await table.update({ approved: data.action === "approve" }).eq("id", data.id);
    if (result.error) throw new Error("Changes could not be saved.");
    return { ok: true };
  });

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data: admin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!admin) throw new Error("Administrator access required.");
}

export const suggestTestimonialReply = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { data: t, error } = await context.supabase.from("testimonials").select("name, rating, message, work_done, locality").eq("id", data.id).single();
    if (error || !t) throw new Error("Review not found.");
    const { suggestReplyText } = await import("./ai-reply.server");
    try { return { ok: true as const, reply: await suggestReplyText(t), error: null }; }
    catch (e) { console.error("reply suggestion failed", e); return { ok: false as const, reply: "", error: "A suggestion couldn't be created right now. Please try again shortly or write your own." }; }
  });

export const saveTestimonialReply = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), reply: z.string().trim().max(800), publish: z.boolean() }).parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("testimonials").update({ owner_reply: data.reply || null, reply_published: data.publish && !!data.reply }).eq("id", data.id);
    if (error) throw new Error("Reply could not be saved.");
    return { ok: true };
  });
