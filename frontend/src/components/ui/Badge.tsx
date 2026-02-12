import { type HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type BadgeVariant = "default" | "success" | "warning";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const styleByVariant: Record<BadgeVariant, string> = {
  default: "border-primary/30 bg-primary/12 text-primary",
  success: "border-success/30 bg-success/14 text-success",
  warning: "border-warning/30 bg-warning/14 text-warning",
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.16em]",
        styleByVariant[variant],
        className
      )}
      {...props}
    />
  );
}
