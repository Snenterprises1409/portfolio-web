import { describe, expect, it } from "vitest";
import { extractUtmParams } from "@/lib/utm";

describe("UTM tracking extraction", () => {
  it("extracts UTM parameters along with landing path and referrer", () => {
    const result = extractUtmParams(
      "?utm_source=google&utm_medium=cpc&utm_campaign=vasai_wiring&utm_term=electrician",
      "/services",
      "https://www.google.com/",
    );

    expect(result).toEqual({
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "vasai_wiring",
      utm_term: "electrician",
      landing_path: "/services",
      referrer: "https://www.google.com/",
    });
  });

  it("returns an empty object when no UTM parameters are present", () => {
    expect(extractUtmParams("?foo=bar", "/")).toEqual({});
  });
});
