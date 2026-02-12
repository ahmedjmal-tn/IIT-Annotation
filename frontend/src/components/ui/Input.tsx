import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      className={cn(
        "ring-focus h-10 w-full rounded-xl border border-border-soft/60 bg-surface-soft/85 px-3 text-sm text-main shadow-soft placeholder:text-faint/80 transition-colors duration-150 focus:border-primary/65",
        className
      )}
      {...props}
    />
  );
});
