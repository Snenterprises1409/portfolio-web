import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

export async function suggestReplyText(review: { name: string; rating: number; message: string; work_done: string | null; locality: string | null }) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI is not configured.");
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
  });
  const result = streamText({
    model: provider.responses("openai/gpt-6-astra") as unknown as Parameters<typeof streamText>[0]["model"],
    system:
      "You write short public replies from the owner of S.N Enterprises, an electrical works company, to customer reviews. Warm, professional, specific to the review's details and work. 2-3 sentences, under 60 words. For low ratings, apologise sincerely and invite the customer to use the website enquiry form so we can make it right. No emojis, no hashtags, no placeholders, no signature. Output only the reply text.",
    prompt: `Customer: ${review.name}\nRating: ${review.rating}/5\nWork done: ${review.work_done || "not stated"}\nArea: ${review.locality || "not stated"}\nReview: ${review.message}`,
    maxRetries: 0,
    providerOptions: { openai: { forceReasoning: true, reasoningEffort: "low", store: false } },
  });
  return (await result.text).trim().slice(0, 800);
}
