import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utilities/cn";

export const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 text-sm font-semibold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
  {
    variants: { variant: { primary: "bg-primary text-primary-foreground hover:opacity-90", accent: "bg-accent text-accent-foreground hover:opacity-90", outline: "border bg-surface hover:bg-muted" } },
    defaultVariants: { variant: "primary" },
  },
);

export function Button({ className, variant, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button className={cn(buttonVariants({ variant }), className)} {...props} />;
}
