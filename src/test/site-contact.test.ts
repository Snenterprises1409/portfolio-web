import { describe, expect, it } from "vitest";
import { SITE } from "@/lib/site";

describe("Business contact destinations", () => {
  it("formats the phone number for tap-to-call links", () => {
    expect(SITE.phoneHref).toBe("tel:+916261574903");
  });

  it("provides the email address for mail links", () => {
    expect(`mailto:${SITE.email}`).toBe("mailto:snenterprises0810@gmail.com");
  });
});
