import { webcrypto } from "node:crypto";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { makeChallenge, verifyChallenge } from "@/lib/enquiry-challenge.server";

beforeAll(() => { vi.stubGlobal("crypto", webcrypto); vi.stubEnv("ENQUIRY_CHALLENGE_SECRET", "test-only-signing-secret-not-used-in-production"); });
describe("Signed enquiry security question", () => {
  it("accepts the correct answer", async () => {
    const challenge = await makeChallenge();
    const answer = challenge.question.split(" + ").map(Number).reduce((a, b) => a + b, 0);
    expect(await verifyChallenge(challenge.token, challenge.id, String(answer))).toBe(true);
  });
  it("rejects incorrect answers", async () => {
    const challenge = await makeChallenge();
    expect(await verifyChallenge(challenge.token, challenge.id, "99")).toBe(false);
  });
  it("rejects a changed submission identifier", async () => {
    const challenge = await makeChallenge();
    expect(await verifyChallenge(challenge.token, "00000000-0000-4000-8000-000000000000", "5")).toBe(false);
  });
  it("rejects altered signatures", async () => {
    const challenge = await makeChallenge();
    expect(await verifyChallenge(`${challenge.token}invalid`, challenge.id, "5")).toBe(false);
  });
});