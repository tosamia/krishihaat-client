import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

/**
 * KrishiHaat button. `default` is the forest primary; `harvest` is the gold
 * action reserved for dark surfaces; `outline` sits on cream/white.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-200 outline-none select-none focus-visible:ring-3 focus-visible:ring-brand-leaf/40 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-soft hover:bg-brand-forest-deep hover:shadow-[0_16px_30px_-16px_rgba(22,61,40,0.65)] active:translate-y-px",
        harvest:
          "bg-brand-gold text-brand-forest shadow-[0_12px_26px_-14px_rgba(244,185,66,0.9)] hover:bg-brand-gold-deep hover:text-brand-forest-deep active:translate-y-px",
        outline:
          "border-brand-line-strong bg-white/80 text-brand-forest shadow-soft hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60 hover:text-brand-forest-deep",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-brand-leaf-soft/75",
        ghost:
          "text-brand-forest hover:bg-brand-leaf-soft/70 hover:text-brand-forest-deep",
        destructive:
          "bg-destructive text-destructive-foreground shadow-[0_12px_24px_-14px_rgba(180,85,45,0.8)] hover:bg-destructive/90",
        link: "h-auto rounded-md px-0 text-brand-forest underline-offset-4 hover:underline",
        light:
          "bg-brand-cream text-brand-forest shadow-soft hover:bg-white active:translate-y-px",
      },
      size: {
        xs: "h-8 gap-1 rounded-lg px-3 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-1.5 rounded-lg px-3.5 text-sm",
        default: "h-11 px-5",
        lg: "h-13 gap-2.5 rounded-xl px-6 text-base",
        icon: "size-11",
        "icon-sm": "size-9 rounded-lg",
        "icon-xs": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
