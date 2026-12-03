import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Award, BadgeCheck, Clock, MessageSquareQuote, ShieldCheck, Users } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/SiteLayout";
import { Eyebrow, Stars, TestimonialCard, toViews } from "@/components/Sections";
import { ReviewForm } from "@/components/ReviewForm";
import { testimonialsQuery, useTestimonialsLive } from "@/lib/live-testimonials";
import { CountUp } from "@/components/CountUp";

export const Route = createFileRoute("/testimonials")({
  head: () => ({
    meta: [
      { title: "Customer Reviews — S.N Enterprises" },
      {
        name: "description",
        content:
          "Read verified customer reviews for S.N Enterprises electrical works, and share your own experience.",
      },
      { property: "og:title", content: "Customer Reviews — S.N Enterprises" },
      {
        property: "og:description",
        content: "Real reviews from homes, shops and factories we've worked with.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(testimonialsQuery),
  errorComponent: () => (
    <SiteLayout>
      <p role="alert" className="mx-auto max-w-7xl px-4 py-24">
        Testimonials could not be loaded. Please refresh.
      </p>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <p className="mx-auto max-w-7xl px-4 py-24">Not found.</p>
    </SiteLayout>
  ),
  component: TestimonialsPage,
});

const reviewValues = [
  {
    icon: ShieldCheck,
    title: "Direct Quality Accountability",
    text: "Your honest feedback helps us uphold master-electrician standards, strict site safety, and full ISI compliance on every single job.",
  },
  {
    icon: Users,
    title: "Community Guidance",
    text: "Sharing how a project went helps neighboring homeowners, shopkeepers, and local businesses choose reliable electrical contractors with confidence.",
  },
  {
    icon: Award,
    title: "Team Appreciation",
    text: "A kind word directly recognizes and motivates the licensed technicians and engineers who worked carefully on your site.",
  },
  {
    icon: Clock,
    title: "Transparency in 2 Minutes",
    text: "Every published testimonial reflects real, verified client work. It takes less than two minutes to tell us what stood out.",
  },
];

function TestimonialsPage() {
  const { data } = useSuspenseQuery(testimonialsQuery);
  useTestimonialsLive();
  const list = toViews(data);
  const avg = data.length ? data.reduce((s, t) => s + t.rating, 0) / data.length : 0;
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, c: data.filter((t) => t.rating === s).length }));

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Customer Reviews"
        title="What Our Customers Say"
        text="Honest words from the homes, shops and factories we've powered. Every review helps us serve our community better."
      />

      <section aria-labelledby="review-form-title" className="border-b border-border bg-deep">
        <div className="review-page-layout mx-auto grid max-w-7xl items-start gap-8 px-4 py-10 sm:gap-10 sm:py-14 lg:py-20">
          <div className="min-w-0 space-y-6">
            <Eyebrow>Why Your Review Matters</Eyebrow>
            <h2 className="text-3xl sm:text-4xl md:text-5xl">Your Feedback Powers Our Craft</h2>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              At S.N Enterprises, most of our work comes from returning customers and personal
              recommendations. Whether we rewired a home, fitted out a showroom, or resolved an
              urgent fault, your review is genuinely invaluable to our team.
            </p>

            <div className="review-benefit-grid pt-1">
              {reviewValues.map((item) => (
                <div key={item.title} className="reference-card p-4 sm:p-5">
                  <span className="card-icon">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3.5 font-sans text-base font-bold">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground">
              <BadgeCheck className="h-4 w-4 text-primary" />
              All reviews are checked for authenticity before publishing.
            </div>
          </div>

          <div className="review-form-column flex w-full justify-start md:justify-end">
            <ReviewForm />
          </div>
        </div>
      </section>

      <section aria-label="Published customer reviews" className="mx-auto max-w-7xl px-4 py-20">
        {data.length > 0 && (
          <div className="form-panel mb-8 grid gap-5 p-4 sm:mb-10 sm:gap-8 sm:p-8 md:grid-cols-[auto_1fr] md:items-center">
            <div className="text-center md:border-r md:border-border md:pr-10">
              <p className="text-5xl font-black text-primary sm:text-6xl">
                <CountUp value={avg} decimals={1} />
              </p>
              <div className="mt-2 flex justify-center">
                <Stars n={Math.round(avg)} size="h-5 w-5" />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                <CountUp value={data.length} /> verified review{data.length > 1 ? "s" : ""}
              </p>
            </div>
            <ul className="space-y-2">
              {dist.map((d) => (
                <li key={d.s} className="flex items-center gap-3 text-sm">
                  <span className="w-8 font-semibold">{d.s}★</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${(d.c / data.length) * 100}%` }}
                    />
                  </span>
                  <span className="w-6 text-right text-muted-foreground">
                    <CountUp value={d.c} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.length ? (
            list.map((t) => <TestimonialCard key={t.id} t={t} />)
          ) : (
            <div className="form-panel mx-auto flex w-full max-w-3xl flex-col items-center px-5 py-8 text-center sm:py-10 md:col-span-2 lg:col-span-3">
              <span className="card-icon"><MessageSquareQuote className="h-5 w-5" /></span>
              <h2 className="mt-4 text-xl font-bold [text-shadow:none]">Your story belongs here</h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">There are no published reviews yet. Share a few words about your project to help someone nearby choose their electrician with confidence.</p>
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
