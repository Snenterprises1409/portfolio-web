import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { cardVariants, type GradientCardProps } from "@/components/ui/gradient-card";

type ServiceCardProps = {
  title: string;
  text: string;
  icon: LucideIcon;
  gradient?: GradientCardProps["gradient"];
};

export const serviceCardGradients: NonNullable<ServiceCardProps["gradient"]>[] = [
  "green",
  "orange",
  "gray",
  "purple",
  "blue",
  "green",
];

export function ServiceCard({ title, text, icon: Icon, gradient }: ServiceCardProps) {
  return (
    <article className={cn(cardVariants({ gradient }), "justify-start")}>
      <span aria-hidden="true" className="mb-7 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-background/65 text-primary shadow-sm backdrop-blur-sm transition-transform duration-500 ease-out group-hover:rotate-3 group-hover:scale-110">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="font-display text-xl font-black uppercase leading-tight text-foreground sm:text-2xl">{title}</h3>
      <p className="mt-3 max-w-sm leading-relaxed text-foreground/70">{text}</p>
    </article>
  );
}
