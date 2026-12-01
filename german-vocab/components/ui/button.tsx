import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { playTactileClick, triggerHaptic } from "@/lib/ui/feedback";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 font-bold select-none transition duration-150 hover:brightness-105 active:translate-y-1 active:border-b-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[var(--primary)]/40 disabled:cursor-not-allowed disabled:opacity-40",
  {
    variants: {
      size: {
        sm: "min-h-10 px-4 py-2 text-xs",
        md: "min-h-12 px-5 py-3 text-sm",
        lg: "min-h-14 px-7 py-3.5 text-base",
      },
      variant: {
        default: "bg-[#4F46E5] text-white border-[#3730A3]",
        primary3d: "bg-[#4F46E5] text-white border-[#3730A3]",
        accent3d: "bg-[#F7B42C] text-[#352302] border-[#B97610]",
        success3d: "bg-[#22C55E] text-[#073f1c] border-[#15803D]",
        danger3d: "bg-[#F43F5E] text-white border-[#BE123C]",
        secondary3d: "bg-[var(--card)] text-[var(--text)] border-[var(--line)]",
        der3d: "bg-[#3B82F6] text-white border-[#1D4ED8]",
        die3d: "bg-[#F43F5E] text-white border-[#BE123C]",
        das3d: "bg-[#22C55E] text-[#073f1c] border-[#15803D]",
        outline:
          "border-2 border-b-4 border-[var(--line)] bg-[var(--card)] text-[var(--text)] hover:bg-[var(--soft)]",
        secondary:
          "border-b-0 bg-[var(--indigo-soft)] text-[var(--indigo)] hover:opacity-90",
        danger: "bg-[#F43F5E] text-white border-[#BE123C]",
        ghost:
          "bg-[var(--card)] text-[var(--text)] border-[var(--line)]",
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
