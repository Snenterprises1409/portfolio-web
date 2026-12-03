import { z } from "zod";

const payloadSchema = z.object({
  id: z.string().uuid(),
  a: z.number().int().min(1).max(9),
  b: z.number().int().min(1).max(9),
  expires: z.number().int(),
});

let cachedFallbackSecret: string | null = null;
function getFallbackSecret() {
  if (cachedFallbackSecret) return cachedFallbackSecret;
  cachedFallbackSecret = Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return cachedFallbackSecret;
}

async function key() {
  const secret =
    process.env["ENQUIRY_CHALLENGE_SECRET"] ||
    process.env["SUPABASE_SECRET_KEY"] ||
    getFallbackSecret();
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function makeChallenge() {
  const values = crypto.getRandomValues(new Uint8Array(2));
  const payload = {
    id: crypto.randomUUID(),
    a: ((values[0] ?? 0) % 9) + 1,
    b: ((values[1] ?? 0) % 9) + 1,
    expires: Date.now() + 30 * 60 * 1000,
  };
  const text = JSON.stringify(payload);
  const signature = new Uint8Array(
    await crypto.subtle.sign("HMAC", await key(), new TextEncoder().encode(text)),
  );
  return {
    id: payload.id,
    question: `${payload.a} + ${payload.b}`,
    token: `${btoa(text)}.${btoa(String.fromCharCode(...signature))}`,
  };
}

export async function verifyChallenge(token: string, id: string, answer: string) {
  try {
    const [encoded, signature] = token.split(".");
    if (!encoded || !signature) return false;
    const text = atob(encoded);
    const valid = await crypto.subtle.verify(
      "HMAC",
      await key(),
      Uint8Array.from(atob(signature), (c) => c.charCodeAt(0)),
      new TextEncoder().encode(text),
    );
    if (!valid) return false;
    const payload = payloadSchema.parse(JSON.parse(text));
    return (
      payload.id === id && payload.expires >= Date.now() && Number(answer) === payload.a + payload.b
    );
  } catch {
    return false;
  }
}
