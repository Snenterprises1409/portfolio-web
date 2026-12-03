import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { FinalCta, WhySection } from "@/components/Sections";

export const Route = createFileRoute("/why-choose-us")({
  head: () => ({
    meta: [
      { title: "Why Choose Us — S.N Enterprises" },
      {
        name: "description",
        content:
          "On-time work, licensed and insured electricians, transparent pricing, quality materials and after-job support.",
      },
      { property: "og:title", content: "Why Customers Choose S.N Enterprises" },
      { property: "og:description", content: "What we quote is what you pay." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <WhySection />
      <FinalCta />
    </SiteLayout>
  ),
});
