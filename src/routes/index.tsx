import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Clock, ClipboardList, Flag, Zap } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import {
  AboutSection,
  FaqSection,
  FinalCta,
  GallerySection,
  SectionTitle,
  WhySection,
} from "@/components/Sections";
import { services } from "@/lib/content";
import { SITE } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { ServiceCard, serviceCardGradients } from "@/components/ServiceCard";
import { CountUp } from "@/components/CountUp";
import homeHeroSkyline from "@/assets/home-hero-skyline.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "S.N Enterprises — Complete Electrical Works, Done Right" },
      {
        name: "description",
        content:
          "Trusted electrical works for homes, shops and industries — wiring, panels, repairs, AC points and CCTV. Get a free quote.",
      },
      { property: "og:title", content: "S.N Enterprises — Powering Homes, Shops & Industries" },
      {
        property: "og:description",
        content: "Licensed electricians, quality materials, and work you can count on.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    // Performance: preload LCP hero background image so browser fetches it immediately
    links: [
      { rel: "preload", href: homeHeroSkyline, as: "image" },
    ],
  }),
  component: Index,
});

const stats = [
  { i: Flag, n: SITE.completedProjects, plus: true, l: "Completed Projects" },
  { i: Zap, n: SITE.ongoingProjects ?? 0, plus: false, l: "Ongoing Projects" },
  { i: ClipboardList, n: services.length, plus: false, l: "Service Categories" },
  { i: Clock, n: 6, plus: false, l: "Days a Week" },
];

function Index() {
  return (
    <SiteLayout flush>
      <section className="relative overflow-hidden border-b border-border bg-background pb-24 pt-28 text-center sm:pb-32 sm:pt-32 md:pb-44 md:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-[position:center_78%] bg-no-repeat opacity-45 mix-blend-multiply sm:opacity-55"
          style={{ backgroundImage: `url(${homeHeroSkyline})` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/85 via-background/45 to-transparent"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4">
          <h1 className="text-4xl sm:text-6xl md:text-8xl">S.N Enterprises</h1>
          <p className="headline-sub mx-auto mt-5 max-w-4xl text-xl sm:text-2xl md:text-5xl">
            Complete electrical works for homes, shops &amp; industries
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/contact">
                Get a Free Quote <ChevronRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section aria-label="Project totals" className="stats-strip bg-deep">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-8 sm:gap-10 sm:py-16 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="stat-item">
              <span aria-hidden="true" className="stat-icon-wrap">
                <s.i className="h-8 w-8 sm:h-10 sm:w-10" strokeWidth={1.6} />
              </span>
              <dd className="mt-4 font-display text-4xl font-black sm:mt-5 sm:text-5xl md:text-6xl">
                <CountUp value={s.n} />
                {s.plus && <span className="stat-plus">+</span>}
              </dd>
              <dt className="mt-2 text-xs font-bold uppercase text-muted-foreground sm:mt-3 sm:text-sm">{s.l}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-secondary">
        <div className="mx-auto max-w-7xl px-4 py-24">
          <SectionTitle
            title="Our Services"
            sub="From wiring to panels"
            text="One team for every electrical need. Whatever the job, we plan it properly, use certified materials, and leave your site clean."
          />
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s, index) => (
              <ServiceCard
                key={s.title}
                {...s}
                gradient={serviceCardGradients[index % serviceCardGradients.length]}
              />
            ))}
          </div>
        </div>
      </section>

      <AboutSection />
      <div className="bg-deep">
        <GallerySection limit={6} />
      </div>
      <WhySection />
      <FaqSection />
      <FinalCta />
    </SiteLayout>
  );
}
