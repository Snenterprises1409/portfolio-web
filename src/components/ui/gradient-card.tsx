import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const cardVariants = cva(
  "gradient-card group relative isolate flex min-h-72 h-full w-full flex-col justify-between overflow-hidden rounded-2xl p-6 shadow-sm transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-xl sm:p-8",
  {
    variants: {
      gradient: {
        orange: "bg-gradient-to-br from-orange-100 to-amber-200/50",
        gray: "bg-gradient-to-br from-slate-100 to-slate-200/60",
        purple: "bg-gradient-to-br from-purple-100 to-indigo-200/50",
        green: "bg-gradient-to-br from-emerald-100 to-teal-200/60",
        blue: "bg-gradient-to-br from-sky-100 to-blue-200/60",
      },
    },
    defaultVariants: { gradient: "gray" },
  },
);

export interface GradientCardProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof cardVariants> {
  badgeText: string;
  badgeColor?: string;
  title: string;
  description?: string;
  ctaText?: string;
  ctaHref?: string;
  imageUrl: string;
}

const GradientCard = React.forwardRef<HTMLElement, GradientCardProps>(
  (
    {
      className,
      gradient,
      badgeText,
      badgeColor = "var(--primary)",
      title,
      description,
      ctaText,
      ctaHref,
      imageUrl,
      ...props
    },
    ref,
  ) => (
    <article ref={ref} className={cn(cardVariants({ gradient }), className)} {...props}>
      <img
        src={imageUrl}
        alt=""
        aria-hidden="true"
        draggable="false"
        loading="lazy"
        width={320}
        height={240}
        className="gradient-card-image pointer-events-none absolute -bottom-12 -right-12 z-0 h-56 w-56 max-w-[75%] object-cover opacity-20 transition-all duration-700 ease-out group-hover:rotate-3 group-hover:scale-110 group-hover:opacity-25"
      />

      <div className="relative z-10 flex h-full flex-col">
        <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-background/65 px-3 py-1 text-xs font-semibold text-foreground/80 backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: badgeColor }} aria-hidden="true" />
          {badgeText}
        </div>

        <div className="flex-1">
          <h3 className="text-balance font-display text-xl font-black uppercase leading-tight text-foreground sm:text-2xl">
            {title}
          </h3>
          {description && <p className="mt-3 max-w-xs leading-relaxed text-foreground/70">{description}</p>}
        </div>

        {ctaText && ctaHref && (
          <a href={ctaHref} className="group/link mt-6 inline-flex w-fit items-center gap-2 text-sm font-semibold text-foreground">
            {ctaText}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1" />
          </a>
        )}
      </div>
    </article>
  ),
);

GradientCard.displayName = "GradientCard";

export { GradientCard, cardVariants };
