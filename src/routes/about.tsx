import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { AboutSection, FinalCta } from "@/components/Sections";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — S.N Enterprises" },
      {
        name: "description",
        content:
          "S.N Enterprises is a trusted electrical contracting company serving homes, businesses, and industrial clients across the region since February 2022.",
      },
      { property: "og:title", content: "Who We Are — S.N Enterprises" },
      {
        property: "og:description",
        content: "Honest advice, clear pricing, and dependable electrical work for every project.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <AboutSection />
      <FinalCta />
    </SiteLayout>
  ),
});
