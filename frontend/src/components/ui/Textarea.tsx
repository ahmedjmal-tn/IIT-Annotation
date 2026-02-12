import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "ring-focus min-h-[180px] w-full resize-y rounded-2xl border border-border-soft/60 bg-surface-soft/85 px-4 py-3 text-sm text-main shadow-soft placeholder:text-faint/80 transition-colors duration-150 focus:border-primary/65",
        className
      )}
      {...props}
    />
  );
});
