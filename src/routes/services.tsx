import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import p1 from "@/assets/p1.webp";
import hero from "@/assets/hero.webp";
import p2 from "@/assets/p2.webp";
import p3 from "@/assets/p3.webp";
import { Button } from "@/components/ui/button";
import { Eyebrow, FinalCta } from "@/components/Sections";
import { SiteLayout } from "@/components/SiteLayout";
import { serviceAnchor, services } from "@/lib/content";
import { ServiceCard, serviceCardGradients } from "@/components/ServiceCard";

const serviceVisuals = [
  { src: p2, alt: "Electrical lighting in a home" },
  { src: hero, alt: "Electrician working at an electrical panel" },
  { src: p3, alt: "Industrial electrical installation" },
  { src: p1, alt: "Electrical control panel and wiring" },
  { src: hero, alt: "Electrician checking electrical equipment" },
  { src: p3, alt: "Industrial electrical panels and equipment" },
];

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Electrical Services — S.N Enterprises" },
      {
        name: "description",
        content:
          "Home wiring, shop and office fit-outs, industrial panels, repairs, AC points and CCTV installation.",
      },
      { property: "og:title", content: "Electrical Services — S.N Enterprises" },
      { property: "og:description", content: "One team for every electrical need." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Services,
});

function Services() {
  const [activeServiceIndex, setActiveServiceIndex] = useState(0);
  const activeVisual = serviceVisuals[activeServiceIndex] ?? serviceVisuals[0]!;

  return (
    <SiteLayout>
      <section
        aria-labelledby="services-title"
        className="overflow-hidden border-b border-border bg-secondary/60"
      >
        <div className="grid min-h-[calc(100svh-5rem)] lg:grid-cols-[1.08fr_0.92fr]">
          <div className="flex min-w-0 items-center px-5 py-12 sm:px-10 lg:px-14 xl:px-20">
            <div className="mx-auto w-full max-w-3xl min-w-0">
              <Eyebrow>Services</Eyebrow>
              <h1
                id="services-title"
                className="services-feature-title mt-5 text-3xl sm:text-4xl xl:text-5xl 2xl:text-6xl"
              >
                What We Do — Complete Electrical Solutions
              </h1>
              <ul
                aria-label="Service categories"
                className="mt-8 grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2 sm:gap-x-5"
              >
                {services.map((service, index) => (
                  <li key={service.title}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-pressed={activeServiceIndex === index}
                      onMouseEnter={() => setActiveServiceIndex(index)}
                      onFocus={() => setActiveServiceIndex(index)}
                      onClick={() => setActiveServiceIndex(index)}
                      className="services-category-link h-auto min-h-10 min-w-0 justify-start gap-2 rounded-none px-0 py-2 text-left text-xs font-bold uppercase tracking-wide text-primary hover:translate-y-0 hover:bg-transparent hover:text-primary sm:gap-3 sm:text-base"
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rotate-12 rounded-[1px] bg-primary transition-transform ${activeServiceIndex === index ? "scale-125" : ""}`}
                      />
                      {service.title}
                    </Button>
                  </li>
                ))}
              </ul>
              <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                One team for every electrical need. Whatever the job, we plan it properly, use
                certified materials, and leave your site clean.
              </p>
              <Button asChild size="lg" className="mt-8">
                <Link to="/contact">
                  Request a Free Quote <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative min-h-[22rem] border-t border-border lg:min-h-0 lg:border-l lg:border-t-0">
            <div className="absolute inset-0 overflow-hidden">
              <img
                key={activeServiceIndex}
                src={activeVisual.src}
                alt={activeVisual.alt}
                fetchPriority="high"
                width={1024}
                height={768}
                className="services-feature-image absolute inset-0 h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-foreground/25 via-transparent to-transparent"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute bottom-16 left-4 z-10 flex -translate-x-0 flex-col items-center gap-1 rounded-full border border-border bg-background/90 p-2 shadow-md backdrop-blur-sm lg:left-0 lg:-translate-x-1/2"
            >
              {services.map((service, index) => (
                <span
                  key={service.title}
                  className={`rounded-full transition-all duration-300 ${activeServiceIndex === index ? "h-6 w-1 rounded-sm bg-primary" : "h-1.5 w-1.5 bg-muted-foreground/40"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
      <section
        aria-label="Electrical services"
        className="mx-auto grid max-w-7xl gap-4 px-4 py-12 sm:gap-6 sm:py-16 md:grid-cols-2 lg:grid-cols-3"
      >
        {services.map((s, index) => (
          <div key={s.title} id={serviceAnchor(s.title)} className="scroll-mt-24">
            <ServiceCard
              {...s}
              gradient={serviceCardGradients[index % serviceCardGradients.length]}
            />
          </div>
        ))}
      </section>
      <FinalCta />
    </SiteLayout>
  );
}
