import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { playTactileClick, triggerHaptic } from "@/lib/ui/feedback";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-2xl font-bold select-none transition-all duration-100 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[var(--primary)]/40 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      size: {
        sm: "min-h-10 px-4 py-2 text-xs",
        md: "min-h-12 px-5 py-3 text-sm",
        lg: "min-h-14 px-7 py-3.5 text-base",
      },
      variant: {
        default: "btn-3d btn-3d-primary",
        primary3d: "btn-3d btn-3d-primary",
        accent3d: "btn-3d btn-3d-accent",
        success3d: "btn-3d btn-3d-success",
        danger3d: "btn-3d btn-3d-danger",
        secondary3d: "btn-3d btn-3d-secondary",
        der3d: "btn-3d btn-3d-der",
        die3d: "btn-3d btn-3d-die",
        das3d: "btn-3d btn-3d-das",
        outline:
          "border-2 border-[var(--border)] bg-[var(--card)] text-[var(--text)] hover:bg-[var(--surface-blue)] active:scale-[0.98]",
        secondary:
          "bg-[var(--surface-blue)] text-[var(--primary)] hover:opacity-90 active:scale-[0.98]",
        danger: "btn-3d btn-3d-danger",
        ghost:
          "bg-transparent text-[var(--primary)] hover:bg-[var(--surface-blue)] active:scale-[0.98]",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  onClick,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    playTactileClick();
    triggerHaptic();
    onClick?.(e);
  };

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      onClick={asChild ? onClick : handleClick}
      {...props}
      disabled={props.disabled || loading}
      aria-busy={loading || undefined}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading ? <span className="ds-spinner" aria-hidden="true" /> : null}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
