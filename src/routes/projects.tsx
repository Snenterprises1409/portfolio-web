import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/SiteLayout";
import { FinalCta, GallerySection } from "@/components/Sections";
import { listWorkItems } from "@/lib/showcase.functions";

const workQuery = queryOptions({ queryKey: ["work-items"], queryFn: () => listWorkItems() });

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Our Work — S.N Enterprises" },
      { name: "description", content: "Real projects, real results. Recent residential, commercial and industrial electrical works by S.N Enterprises." },
      { property: "og:title", content: "Work We're Proud Of — S.N Enterprises" },
      { property: "og:description", content: "Browse recent electrical works completed by our team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workQuery),
  errorComponent: () => <SiteLayout><GallerySection /></SiteLayout>,
  notFoundComponent: () => <SiteLayout><GallerySection /></SiteLayout>,
  component: ProjectsPage,
});

function ProjectsPage() {
  const { data } = useSuspenseQuery(workQuery);
  const indiaDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const todayInIndia = indiaDate.format(new Date());
  const extra = data
    .filter((w) => w.url && indiaDate.format(new Date(w.created_at)) === todayInIndia)
    .map((w) => ({ title: w.title, cat: w.category, img: w.url }));
  return (
    <SiteLayout>
      <GallerySection extra={extra} />
      <FinalCta />
    </SiteLayout>
  );
}
