import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const buttonVariants = cva(
  "ds-button inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[var(--shadow-action)] hover:bg-[var(--primary-hover)] active:shadow-none",
        outline: "border border-[var(--ds-controlBorder)] bg-[var(--ds-surface)] text-[var(--ds-ink)] hover:bg-[var(--ds-pale)]",
        secondary: "bg-[var(--ds-pale)] text-[var(--ds-blue)] hover:bg-[var(--ds-skeleton)]",
        ghost: "bg-transparent text-[var(--ds-blue)] hover:bg-[var(--ds-pale)]",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
function Button({
  className,
  variant,
  asChild = false,
  loading = false,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean; loading?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, className }))}
      {...props}
      disabled={props.disabled || loading}
      aria-busy={loading || undefined}
    >
      {asChild ? children : <>{loading ? <span className="ds-spinner" aria-hidden="true" /> : null}{children}</>}
    </Comp>
  );
}
export { Button, buttonVariants };
