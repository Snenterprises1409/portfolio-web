import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-btn)] border-0 font-[CerebriSans-Regular,-apple-system,system-ui,Roboto,sans-serif] text-[16px] font-medium cursor-pointer select-none touch-manipulation transition-all duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "btn-plate btn-fx bg-[var(--btn-33-bg)] text-[var(--btn-33-color)]",
        destructive:
          "btn-fx bg-destructive text-destructive-foreground shadow-sm hover:brightness-110",
        outline:
          "btn-plate btn-fx border border-[#2cbb63]/35 bg-[#e6fced] text-[var(--btn-33-color)] hover:bg-[var(--btn-33-bg)]",
        secondary: "btn-plate btn-fx bg-[var(--btn-33-bg)] text-[var(--btn-33-color)]",
        ghost:
          "shadow-none bg-transparent hover:bg-[var(--btn-33-bg)]/60 hover:text-[var(--btn-33-color)]",
        link: "shadow-none bg-transparent text-primary underline-offset-4 hover:underline",
        accent: "btn-plate btn-fx bg-[var(--btn-33-bg)] text-[var(--btn-33-color)]",
      },
      size: {
        default: "px-5 py-[7px]",
        sm: "px-4 py-1.5 text-sm",
        lg: "px-7 py-2.5 text-base",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
