import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type PanelTone = "glass" | "soft" | "solid";

export type PanelProps = HTMLAttributes<HTMLDivElement> & {
  tone?: PanelTone;
  interactive?: boolean;
};

const toneStyles: Record<PanelTone, string> = {
  glass: "glass-card",
  soft: "panel-soft",
  solid: "bg-surface/95 border border-border-soft/60 shadow-soft",
};

export const Panel = forwardRef<HTMLDivElement, PanelProps>(function Panel(
  { className, tone = "glass", interactive = false, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        "rounded-3xl p-5 md:p-6",
        toneStyles[tone],
        interactive &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:border-border-soft/80 hover:shadow-panel",
        className
      )}
      {...props}
    />
  );
});
