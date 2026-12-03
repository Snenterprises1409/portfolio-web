import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Check, Quote, Star } from "lucide-react";
import snLogo from "@/assets/sn-enterprises-logo.png";
import enrichLogoTape from "@/assets/projects/enrich-salon/enrich-brand-logo-tape.png";
import sanjarLogo from "@/assets/projects/one-world-by-sanjar/sanjar-group-logo.jpg";
import {
  aboutPoints,
  faqs,
  projects,
  whyUs,
  type Project,
  type ProjectGradient,
} from "@/lib/content";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/ProjectCard";
import { initials, testimonialsQuery, useTestimonialsLive } from "@/lib/live-testimonials";

const trustedClients = [
  { name: "SRV Hospital", mark: "SRV", secondary: "HOSPITAL", style: "srv" },
  { name: "One World by Sanjar", image: sanjarLogo },
  { name: "Fortune Heights", mark: "FORTUNE", secondary: "HEIGHTS", style: "fortune" },
  { name: "Campion School", mark: "CAMPION", secondary: "SCHOOL", style: "campion" },
  { name: "Enrich Salon", image: enrichLogoTape },
];

function TrustedClientsTape() {
  return (
    <section className="trusted-clients" aria-label="Companies featured in our project portfolio">
      <div className="mx-auto max-w-7xl px-4">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Completed project work
          </p>
          <h2 className="trusted-clients-title mt-2 text-3xl sm:text-4xl">
            Companies we’ve worked with
          </h2>
        </div>
        <div
          className="trusted-client-window mt-8"
          role="region"
          aria-label="Client logos"
          tabIndex={0}
        >
          <div className="trusted-client-track">
            {[0, 1].map((copy) => (
              <div
                className="trusted-client-set"
                key={copy}
                aria-hidden={copy === 1 ? true : undefined}
              >
                {trustedClients.map((client) => (
                  <div className="trusted-client-card" key={client.name}>
                    {"image" in client ? (
                      <img src={client.image} alt={client.name} loading="lazy" />
                    ) : (
                      <span
                        className={`trusted-client-wordmark trusted-client-wordmark--${client.style}`}
                      >
                        <span>{client.mark}</span>
                        <span>{client.secondary}</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Eyebrow({ children }: { children: string }) {
  return (
    <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
      <span className="h-0.5 w-6 bg-primary" />
      {children}
    </p>
  );
}

/** Yellowslice-style split heading: huge outlined title + thin subtitle left, intro paragraph right. */
export function SectionTitle({
  title,
  sub,
  text,
  children,
}: {
  title: string;
  sub?: string;
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="grid gap-8 md:grid-cols-2 md:items-end">
      <div>
        <h2 className="text-4xl sm:text-5xl md:text-7xl">{title}</h2>
        {sub && <p className="headline-sub mt-3 text-2xl md:text-4xl">{sub}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
      {text && (
        <p className="max-w-xl text-lg leading-relaxed text-muted-foreground md:justify-self-end">
          {text}
        </p>
      )}
    </div>
  );
}

export function AboutSection() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-24 md:grid-cols-2">
      <div className="grid aspect-[4/3] place-items-center rounded-lg border border-border bg-secondary/30 p-8">
        <img
          src={snLogo}
          alt="S.N Enterprises logo"
          loading="lazy"
          width={742}
          height={425}
          className="w-full max-w-lg object-contain"
        />
      </div>
      <div>
        <h2 className="text-4xl sm:text-5xl md:text-7xl">About Us</h2>
        <p className="headline-sub mt-3 text-2xl md:text-4xl">Who we are</p>
        <p className="mt-6 text-lg text-muted-foreground">
          S.N Enterprises is a trusted electrical contracting company serving homes, businesses, and
          industrial clients across the region. Since our founding in February 2022, we have built
          our reputation on honest advice, clear pricing, and workmanship that stands the test of
          time.
        </p>
        <p className="mt-4 text-lg text-muted-foreground">
          For us, a finished job is only the beginning. Most of our work comes from returning
          customers and the people they recommend to us, and we work hard to earn that trust on
          every project, big or small.
        </p>
        <h3 className="mt-7 text-lg font-bold">What You Can Expect</h3>
        <ul className="mt-4 space-y-4">
          {aboutPoints.map((point) => (
            <li key={point.title} className="flex gap-3">
              <Check className="mt-1 h-5 w-5 shrink-0 text-primary" />
              <span>
                <strong>{point.title}:</strong> {point.description}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type ExtraProject = Pick<Project, "title" | "cat" | "img"> &
  Partial<Pick<Project, "location" | "year" | "description" | "images" | "gradient">>;

export function GallerySection({ extra = [], limit }: { extra?: ExtraProject[]; limit?: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [controlsVisible, setControlsVisible] = useState(false);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (typeof IntersectionObserver === "undefined") {
      setControlsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setControlsVisible(Boolean(entry?.isIntersecting));
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);
  const cardGradients: ProjectGradient[] = ["green", "orange", "gray", "purple", "blue"];
  const allProjects: Project[] = [
    ...extra.map((p, index) => ({
      ...p,
      images: p.images ?? [p.img],
      gradient: p.gradient ?? cardGradients[index % cardGradients.length],
    })),
    ...projects,
  ];
  const list = limit ? allProjects.slice(0, limit) : allProjects;
  return (
    <section className="mx-auto max-w-7xl px-4 py-24">
      <SectionTitle
        title="Our Projects"
        sub="Real-world work"
        text="Browse electrical work across homes, hospitals, schools, offices and retail locations."
      />
      <div className="mt-10">
        <div
          ref={trackRef}
          className="work-showcase-track"
          role="region"
          aria-label="Featured projects"
        >
          {list.map((p) => (
            <div
              className="work-showcase-slide"
              key={`${p.title}-${p.location ?? ""}-${p.year ?? ""}`}
            >
              <ProjectCard project={p} />
            </div>
          ))}
        </div>
        {controlsVisible &&
          typeof document !== "undefined" &&
          createPortal(
            <div className="work-showcase-controls" role="group" aria-label="Project navigation">
              <Button
                type="button"
                size="icon"
                variant="outline"
                aria-label="Show previous projects"
                onClick={() =>
                  trackRef.current?.scrollBy({
                    left: -trackRef.current.clientWidth * 0.76,
                    behavior: "smooth",
                  })
                }
              >
                <ArrowLeft />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="outline"
                aria-label="Show next projects"
                onClick={() =>
                  trackRef.current?.scrollBy({
                    left: trackRef.current.clientWidth * 0.76,
                    behavior: "smooth",
                  })
                }
              >
                <ArrowRight />
              </Button>
            </div>,
            document.body,
          )}
      </div>
      <TrustedClientsTape />
      {limit && (
        <div className="mt-10 flex justify-center">
          <Button asChild variant="outline">
            <Link to="/projects">
              View all projects <ArrowUpRight />
            </Link>
          </Button>
        </div>
      )}
    </section>
  );
}

export function WhySection() {
  return (
    <section className="grid-lines border-y border-border">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 md:py-24">
        <SectionTitle
          title="Why Choose Us"
          sub="Done right, first time"
          text="Customers come back to S.N Enterprises because we turn up on time, quote honestly and leave every site safe and tidy."
        />
        <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-3">
          {whyUs.map((f) => (
            <div key={f.t} className="reference-card p-5 sm:p-7">
              <span className="card-icon">
                <f.i className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-sans text-lg font-bold">{f.t}</h3>
              <p className="mt-2 text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export type TestimonialView = {
  id: string;
  q: string;
  n: string;
  m: string;
  r: number;
  date?: string;
  verified?: boolean;
  reply?: string | null;
};

export function Stars({ n, size = "h-4 w-4" }: { n: number; size?: string }) {
  return (
    <div className="flex gap-0.5" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${size} ${i <= n ? "fill-accent text-accent" : "text-border"}`} />
      ))}
    </div>
  );
}

export function TestimonialCard({ t }: { t: TestimonialView }) {
  return (
    <blockquote className="reference-card flex flex-col p-4 sm:p-7">
      <div className="flex items-center justify-between">
        <Stars n={t.r} />
        <Quote className="h-6 w-6 text-primary/30" />
      </div>
      <p className="mt-4 flex-1 leading-relaxed">"{t.q}"</p>
      <footer className="mt-6 flex items-center gap-3 border-t border-border pt-5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary font-bold text-primary">
          {initials(t.n)}
        </span>
        <div className="min-w-0 text-sm">
          <p className="flex items-center gap-1.5 font-bold text-foreground">
            {t.n}
            {t.verified && (
              <BadgeCheck className="h-4 w-4 text-primary" aria-label="Verified customer" />
            )}
          </p>
          <p className="truncate text-muted-foreground">
            {[t.m, t.date].filter(Boolean).join(" · ")}
          </p>
        </div>
      </footer>
      {t.reply && (
        <div className="mt-4 rounded-lg border-l-2 border-primary bg-secondary/60 p-4 text-sm">
          <p className="font-bold text-primary">Reply from S.N Enterprises</p>
          <p className="mt-1 text-muted-foreground">{t.reply}</p>
        </div>
      )}
    </blockquote>
  );
}

export function toViews(
  rows: {
    id: string;
    message: string;
    name: string;
    work_done: string | null;
    locality: string | null;
    rating: number;
    created_at: string;
    reply?: string | null;
  }[],
): TestimonialView[] {
  return rows.map((t) => ({
    id: t.id,
    q: t.message,
    n: t.name,
    m: [t.work_done, t.locality].filter(Boolean).join(" · "),
    r: t.rating,
    verified: true,
    reply: t.reply ?? null,
    date: new Date(t.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
  }));
}

export function TestimonialsSection() {
  const { data = [] } = useQuery(testimonialsQuery);
  useTestimonialsLive();
  const list = toViews(data).slice(0, 3);
  const avg = data.length
    ? (data.reduce((s, t) => s + t.rating, 0) / data.length).toFixed(1)
    : null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl sm:text-5xl md:text-7xl">Testimonials</h2>
          <p className="headline-sub mt-3 text-2xl md:text-4xl">What our customers say</p>
          {avg && (
            <p className="mt-3 flex items-center gap-2 text-muted-foreground">
              <Stars n={Math.round(Number(avg))} /> <b className="text-foreground">{avg}</b> from{" "}
              {data.length} review{data.length > 1 ? "s" : ""}
            </p>
          )}
        </div>
        <Button asChild variant="outline">
          <Link to="/testimonials">
            All reviews & write one <ArrowUpRight />
          </Link>
        </Button>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {list.length ? (
          list.map((t) => <TestimonialCard key={t.id} t={t} />)
        ) : (
          <p className="form-panel p-6 text-muted-foreground md:col-span-3">
            Customer reviews will appear here once they have been approved.
          </p>
        )}
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section aria-labelledby="faq-title" className="mx-auto max-w-5xl px-4 py-20">
      <div className="text-center">
        <Eyebrow>Frequently Asked Questions</Eyebrow>
        <h2 id="faq-title" className="mt-4 text-3xl sm:text-5xl">
          Common Questions
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Quick answers about quotes, materials, service areas, and electrical project support.
        </p>
      </div>
      <div className="form-panel mt-10 p-5 sm:p-8">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((item, index) => (
            <AccordionItem
              key={item.q}
              value={`faq-${index}`}
              className="border-border/70 last:border-b-0"
            >
              <AccordionTrigger className="py-4 text-left text-base font-bold text-foreground no-underline hover:text-primary hover:no-underline sm:text-lg">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="border-y border-border bg-secondary text-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-14">
        <div className="max-w-2xl">
          <h2 className="text-4xl md:text-6xl">Need an Electrician?</h2>
          <p className="headline-sub mt-2 text-xl md:text-3xl">You can trust</p>
          <p className="mt-2 font-medium opacity-80">
            Whether it's a small repair or a full installation, get an honest quote and expert work
            from S.N Enterprises. Most jobs can be quoted the same day.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/contact">
              Request a Free Quote <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
